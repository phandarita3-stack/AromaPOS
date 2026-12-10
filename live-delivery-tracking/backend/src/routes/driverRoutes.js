import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  estimateEtaMinutes,
  haversineDistanceKm
} from '../services/trackingService.js';
import {
  broadcastAdminDriverLocation,
  broadcastOrderLocation,
  broadcastOrderStatus
} from '../services/socketService.js';

const router = Router();

// All routes in this file require an authenticated DRIVER
router.use(requireAuth, requireRole('DRIVER'));

// GET /api/driver/orders — List assigned orders (active first, then recent delivered)
router.get('/orders', async (req, res) => {
  try {
    const result = await query(
      `SELECT
         o.id, o.order_number, o.status, o.items_summary, o.total_amount,
         o.customer_name, o.customer_phone, o.customer_address, o.customer_lat, o.customer_lng,
         o.picked_up_at, o.delivered_at, o.created_at, o.tracking_token,
         s.name AS store_name, s.name_km AS store_name_km, s.address AS store_address, s.lat AS store_lat, s.lng AS store_lng
       FROM orders o
       JOIN stores s ON s.id = o.store_id
       WHERE o.driver_id = $1
       ORDER BY
         CASE WHEN o.status = 'DELIVERED' THEN 1 ELSE 0 END ASC,
         o.created_at DESC`,
      [req.user.id]
    );

    const orders = result.rows.map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      status: row.status,
      itemsSummary: row.items_summary,
      totalAmount: Number(row.total_amount),
      trackingToken: row.tracking_token,
      customer: {
        name: row.customer_name,
        phone: row.customer_phone,
        address: row.customer_address,
        lat: row.customer_lat,
        lng: row.customer_lng
      },
      store: {
        name: row.store_name,
        nameKm: row.store_name_km,
        address: row.store_address,
        lat: row.store_lat,
        lng: row.store_lng
      },
      pickedUpAt: row.picked_up_at,
      deliveredAt: row.delivered_at,
      createdAt: row.created_at
    }));

    return res.json({ orders });
  } catch (err) {
    console.error('[Driver] Failed to list orders:', err.message);
    return res.status(500).json({ error: 'Failed to load assigned orders.' });
  }
});

// POST /api/driver/location
// Body: { driverId, lat, lng, timestamp, heading?, speedKmh?, orderId? }
router.post('/location', async (req, res) => {
  try {
    const {
      driverId,
      lat,
      lng,
      timestamp,
      heading = null,
      speedKmh = null,
      orderId = null
    } = req.body || {};

    const resolvedDriverId = driverId || req.user.id;
    if (resolvedDriverId !== req.user.id) {
      return res.status(403).json({ error: 'Cannot submit GPS coordinates for another driver.' });
    }

    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (
      !Number.isFinite(parsedLat) ||
      !Number.isFinite(parsedLng) ||
      parsedLat < -90 ||
      parsedLat > 90 ||
      parsedLng < -180 ||
      parsedLng > 180
    ) {
      return res.status(400).json({ error: 'Valid lat and lng coordinates are required.' });
    }

    const recordedAt = timestamp ? new Date(timestamp) : new Date();
    if (Number.isNaN(recordedAt.getTime())) {
      return res.status(400).json({ error: 'Invalid timestamp format.' });
    }

    // 1. Update driver's latest position
    const driverUpdate = await query(
      `UPDATE users
       SET current_lat = $1, current_lng = $2, last_location_at = $3
       WHERE id = $4
       RETURNING id, name, phone, photo_url, vehicle_type, vehicle_plate`,
      [parsedLat, parsedLng, recordedAt.toISOString(), resolvedDriverId]
    );

    if (driverUpdate.rowCount === 0) {
      return res.status(404).json({ error: 'Driver not found.' });
    }
    const driver = driverUpdate.rows[0];

    // 2. Find active (non-DELIVERED) in-transit orders for this driver
    const activeOrdersRes = await query(
      `SELECT id, order_number, status, customer_lat, customer_lng
       FROM orders
       WHERE driver_id = $1
         AND status IN ('PICKED_UP', 'ON_THE_WAY')
         AND ($2::VARCHAR IS NULL OR id = $2)`,
      [resolvedDriverId, orderId]
    );

    const primaryOrderId = activeOrdersRes.rows[0]?.id || null;

    // 3. Persist breadcrumb history
    await query(
      `INSERT INTO driver_locations (driver_id, order_id, lat, lng, heading, speed_kmh, recorded_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        resolvedDriverId,
        primaryOrderId,
        parsedLat,
        parsedLng,
        heading !== null ? Number(heading) : null,
        speedKmh !== null ? Number(speedKmh) : null,
        recordedAt.toISOString()
      ]
    );

    // 4. Broadcast ONLY to customers watching those specific active orders (room per orderId)
    const broadcastedOrders = [];
    for (const order of activeOrdersRes.rows) {
      const distanceKm = haversineDistanceKm(
        parsedLat,
        parsedLng,
        order.customer_lat,
        order.customer_lng
      );
      const etaMinutes = estimateEtaMinutes(
        distanceKm,
        speedKmh !== null ? Number(speedKmh) : undefined
      );

      broadcastOrderLocation(order.id, {
        orderId: order.id,
        driverId: driver.id,
        lat: parsedLat,
        lng: parsedLng,
        heading: heading !== null ? Number(heading) : null,
        speedKmh: speedKmh !== null ? Number(speedKmh) : null,
        distanceKm,
        etaMinutes,
        timestamp: recordedAt.toISOString()
      });

      broadcastedOrders.push({
        orderId: order.id,
        distanceKm,
        etaMinutes
      });
    }

    // 5. Broadcast live fleet position to authenticated Admin dashboard
    broadcastAdminDriverLocation({
      driverId: driver.id,
      name: driver.name,
      phone: driver.phone,
      photoUrl: driver.photo_url,
      vehicleType: driver.vehicle_type,
      vehiclePlate: driver.vehicle_plate,
      lat: parsedLat,
      lng: parsedLng,
      activeOrderIds: activeOrdersRes.rows.map((o) => o.id),
      timestamp: recordedAt.toISOString()
    });

    return res.json({
      ok: true,
      driverId: resolvedDriverId,
      lat: parsedLat,
      lng: parsedLng,
      timestamp: recordedAt.toISOString(),
      broadcastedOrders
    });
  } catch (err) {
    console.error('[Driver] Location update error:', err.message);
    return res.status(500).json({ error: 'Failed to save driver location.' });
  }
});

// PATCH /api/driver/orders/:orderId/status
// Body: { status: 'PICKED_UP' | 'ON_THE_WAY' | 'DELIVERED' }
router.patch('/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body || {};

    const allowed = ['PICKED_UP', 'ON_THE_WAY', 'DELIVERED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${allowed.join(', ')}` });
    }

    const existing = await query(
      `SELECT id, driver_id, status FROM orders WHERE id = $1 LIMIT 1`,
      [orderId]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    const order = existing.rows[0];
    if (order.driver_id !== req.user.id) {
      return res.status(403).json({ error: 'Order is not assigned to you.' });
    }
    if (order.status === 'DELIVERED') {
      return res.status(400).json({ error: 'Order is already delivered.' });
    }

    const updatedRes = await query(
      `UPDATE orders
       SET status = $1,
           picked_up_at = CASE
             WHEN $1 IN ('PICKED_UP', 'ON_THE_WAY') AND picked_up_at IS NULL THEN NOW()
             ELSE picked_up_at
           END,
           delivered_at = CASE
             WHEN $1 = 'DELIVERED' THEN NOW()
             ELSE delivered_at
           END
       WHERE id = $2
       RETURNING id, order_number, status, picked_up_at, delivered_at`,
      [status, orderId]
    );

    const updated = updatedRes.rows[0];
    const isDelivered = updated.status === 'DELIVERED';

    broadcastOrderStatus(orderId, {
      orderId: updated.id,
      orderNumber: updated.order_number,
      status: updated.status,
      pickedUpAt: updated.picked_up_at,
      deliveredAt: updated.delivered_at,
      trackingStopped: isDelivered
    });

    return res.json({
      ok: true,
      order: {
        id: updated.id,
        orderNumber: updated.order_number,
        status: updated.status,
        pickedUpAt: updated.picked_up_at,
        deliveredAt: updated.delivered_at,
        trackingStopped: isDelivered
      }
    });
  } catch (err) {
    console.error('[Driver] Status update error:', err.message);
    return res.status(500).json({ error: 'Failed to update order status.' });
  }
});

export default router;
