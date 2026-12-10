import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  broadcastOrderStatus,
  notifyDriverOrderAssigned
} from '../services/socketService.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

// GET /api/admin/overview — Returns stores, all active drivers, and all orders
router.get('/overview', async (_req, res) => {
  try {
    const [storesRes, driversRes, ordersRes] = await Promise.all([
      query(`SELECT id, name, name_km, address, lat, lng, phone FROM stores ORDER BY created_at ASC`),
      query(
        `SELECT id, name, email, phone, photo_url, vehicle_type, vehicle_plate,
                is_active, current_lat, current_lng, last_location_at
         FROM users
         WHERE role = 'DRIVER' AND is_active = TRUE
         ORDER BY name ASC`
      ),
      query(
        `SELECT
           o.id, o.order_number, o.status, o.tracking_token,
           o.customer_name, o.customer_phone, o.customer_address, o.customer_lat, o.customer_lng,
           o.items_summary, o.total_amount, o.driver_id, o.picked_up_at, o.delivered_at, o.created_at,
           u.name AS driver_name, u.phone AS driver_phone, u.photo_url AS driver_photo_url,
           s.name AS store_name, s.lat AS store_lat, s.lng AS store_lng
         FROM orders o
         JOIN stores s ON s.id = o.store_id
         LEFT JOIN users u ON u.id = o.driver_id
         ORDER BY o.created_at DESC`
      )
    ]);

    const activeOrderMap = new Map();
    for (const o of ordersRes.rows) {
      if (o.driver_id && o.status !== 'DELIVERED') {
        const list = activeOrderMap.get(o.driver_id) || [];
        list.push(o.id);
        activeOrderMap.set(o.driver_id, list);
      }
    }

    const drivers = driversRes.rows.map((d) => ({
      id: d.id,
      name: d.name,
      email: d.email,
      phone: d.phone,
      photoUrl: d.photo_url,
      vehicleType: d.vehicle_type,
      vehiclePlate: d.vehicle_plate,
      lat: d.current_lat,
      lng: d.current_lng,
      lastLocationAt: d.last_location_at,
      activeOrderIds: activeOrderMap.get(d.id) || []
    }));

    const orders = ordersRes.rows.map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      status: o.status,
      trackingToken: o.tracking_token,
      trackingUrl: `/track/${o.id}?token=${o.tracking_token}`,
      itemsSummary: o.items_summary,
      totalAmount: Number(o.total_amount),
      customerName: o.customer_name,
      customerPhone: o.customer_phone,
      customerAddress: o.customer_address,
      customerLat: o.customer_lat,
      customerLng: o.customer_lng,
      driverId: o.driver_id,
      driverName: o.driver_name,
      driverPhone: o.driver_phone,
      driverPhotoUrl: o.driver_photo_url,
      storeName: o.store_name,
      storeLat: o.store_lat,
      storeLng: o.store_lng,
      pickedUpAt: o.picked_up_at,
      deliveredAt: o.delivered_at,
      createdAt: o.created_at
    }));

    return res.json({
      stores: storesRes.rows,
      drivers,
      orders
    });
  } catch (err) {
    console.error('[Admin] Overview error:', err.message);
    return res.status(500).json({ error: 'Failed to load admin dashboard data.' });
  }
});

// POST /api/admin/orders/:orderId/assign — Assign order to a driver
router.post('/orders/:orderId/assign', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { driverId, status } = req.body || {};

    if (!driverId) {
      return res.status(400).json({ error: 'driverId is required.' });
    }

    const driverRes = await query(
      `SELECT id, name, phone, photo_url, vehicle_type, vehicle_plate
       FROM users WHERE id = $1 AND role = 'DRIVER' AND is_active = TRUE LIMIT 1`,
      [driverId]
    );
    if (driverRes.rowCount === 0) {
      return res.status(404).json({ error: 'Active driver not found.' });
    }
    const driver = driverRes.rows[0];

    const orderCheck = await query(`SELECT id, status FROM orders WHERE id = $1 LIMIT 1`, [orderId]);
    if (orderCheck.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (orderCheck.rows[0].status === 'DELIVERED') {
      return res.status(400).json({ error: 'Cannot reassign a delivered order.' });
    }

    const nextStatus =
      status && ['ORDER_PLACED', 'PREPARING', 'PICKED_UP', 'ON_THE_WAY'].includes(status)
        ? status
        : orderCheck.rows[0].status === 'ORDER_PLACED'
          ? 'PREPARING'
          : orderCheck.rows[0].status;

    const updatedRes = await query(
      `UPDATE orders
       SET driver_id = $1, status = $2
       WHERE id = $3
       RETURNING id, order_number, status, driver_id, customer_name, customer_phone, customer_address, customer_lat, customer_lng, items_summary, total_amount`,
      [driverId, nextStatus, orderId]
    );

    const updated = updatedRes.rows[0];
    notifyDriverOrderAssigned(driverId, {
      orderId: updated.id,
      orderNumber: updated.order_number,
      status: updated.status,
      driverId: driver.id,
      driverName: driver.name,
      driverPhone: driver.phone,
      driverPhotoUrl: driver.photo_url
    });

    broadcastOrderStatus(orderId, {
      orderId: updated.id,
      orderNumber: updated.order_number,
      status: updated.status,
      driver: {
        id: driver.id,
        name: driver.name,
        phone: driver.phone,
        photoUrl: driver.photo_url,
        vehicleType: driver.vehicle_type,
        vehiclePlate: driver.vehicle_plate
      },
      trackingStopped: false
    });

    return res.json({
      ok: true,
      order: updated,
      driver
    });
  } catch (err) {
    console.error('[Admin] Assign driver error:', err.message);
    return res.status(500).json({ error: 'Failed to assign driver.' });
  }
});

// PATCH /api/admin/orders/:orderId/status — Admin can advance status (e.g. ORDER_PLACED -> PREPARING)
router.patch('/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body || {};
    const allowed = ['ORDER_PLACED', 'PREPARING', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${allowed.join(', ')}` });
    }

    const updatedRes = await query(
      `UPDATE orders
       SET status = $1,
           picked_up_at = CASE WHEN $1 IN ('PICKED_UP', 'ON_THE_WAY') AND picked_up_at IS NULL THEN NOW() ELSE picked_up_at END,
           delivered_at = CASE WHEN $1 = 'DELIVERED' THEN NOW() ELSE delivered_at END
       WHERE id = $2
       RETURNING id, order_number, status, picked_up_at, delivered_at`,
      [status, orderId]
    );
    if (updatedRes.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const updated = updatedRes.rows[0];
    broadcastOrderStatus(orderId, {
      orderId: updated.id,
      orderNumber: updated.order_number,
      status: updated.status,
      pickedUpAt: updated.picked_up_at,
      deliveredAt: updated.delivered_at,
      trackingStopped: updated.status === 'DELIVERED'
    });

    return res.json({ ok: true, order: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update order status.' });
  }
});

export default router;
