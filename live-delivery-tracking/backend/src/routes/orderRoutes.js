import crypto from 'node:crypto';
import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth, requireRole, timingSafeTokenEquals } from '../middleware/auth.js';
import {
  fetchRoadRoute,
  formatCustomerTrackingPayload
} from '../services/trackingService.js';

const router = Router();

const TRACKING_QUERY = `
  SELECT
    o.id, o.order_number, o.status, o.tracking_token,
    o.customer_name, o.customer_phone, o.customer_address, o.customer_lat, o.customer_lng,
    o.items_summary, o.total_amount, o.picked_up_at, o.delivered_at, o.created_at,
    o.store_id,
    s.name AS store_name, s.name_km AS store_name_km, s.address AS store_address,
    s.lat AS store_lat, s.lng AS store_lng, s.phone AS store_phone,
    o.driver_id,
    u.name AS driver_name, u.phone AS driver_phone, u.photo_url AS driver_photo_url,
    u.vehicle_type AS driver_vehicle_type, u.vehicle_plate AS driver_vehicle_plate,
    u.current_lat AS driver_lat, u.current_lng AS driver_lng, u.last_location_at AS driver_last_location_at
  FROM orders o
  JOIN stores s ON s.id = o.store_id
  LEFT JOIN users u ON u.id = o.driver_id
  WHERE o.id = $1
  LIMIT 1
`;

// GET /api/track/:orderId?token=...
// Loads order state + last known driver position (unless DELIVERED)
router.get('/track/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const token = String(req.query.token || '');

    const result = await query(TRACKING_QUERY, [orderId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const row = result.rows[0];
    if (!timingSafeTokenEquals(row.tracking_token, token)) {
      return res.status(403).json({ error: 'Invalid or missing tracking token.' });
    }

    return res.json(formatCustomerTrackingPayload(row));
  } catch (err) {
    console.error('[Track] Error fetching order:', err.message);
    return res.status(500).json({ error: 'Failed to load tracking details.' });
  }
});

// GET /api/track/:orderId/route?token=...&fromLat=...&fromLng=...
// Server-side route proxy (hides routing service URL/keys from frontend and stops after DELIVERED)
router.get('/track/:orderId/route', async (req, res) => {
  try {
    const { orderId } = req.params;
    const token = String(req.query.token || '');

    const result = await query(TRACKING_QUERY, [orderId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const row = result.rows[0];
    if (!timingSafeTokenEquals(row.tracking_token, token)) {
      return res.status(403).json({ error: 'Invalid or missing tracking token.' });
    }

    if (row.status === 'DELIVERED') {
      return res.json({
        coordinates: [],
        distanceKm: 0,
        durationMinutes: 0,
        trackingStopped: true
      });
    }

    const qLat = req.query.fromLat !== undefined ? Number(req.query.fromLat) : null;
    const qLng = req.query.fromLng !== undefined ? Number(req.query.fromLng) : null;

    const fromLat = Number.isFinite(qLat)
      ? qLat
      : typeof row.driver_lat === 'number'
        ? row.driver_lat
        : row.store_lat;
    const fromLng = Number.isFinite(qLng)
      ? qLng
      : typeof row.driver_lng === 'number'
        ? row.driver_lng
        : row.store_lng;

    const route = await fetchRoadRoute(fromLat, fromLng, row.customer_lat, row.customer_lng);
    return res.json({
      ...route,
      trackingStopped: false
    });
  } catch (err) {
    console.error('[Track] Route error:', err.message);
    return res.status(500).json({ error: 'Failed to compute delivery route.' });
  }
});

// POST /api/orders — Admin creates a new delivery order with a secure tracking token
router.post('/orders', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const {
      storeId = '11111111-1111-1111-1111-111111111111',
      customerName,
      customerPhone,
      customerAddress,
      customerLat,
      customerLng,
      itemsSummary = 'Specialty Coffee Order',
      totalAmount = 0,
      driverId = null
    } = req.body || {};

    if (!customerName || !customerPhone || !customerAddress) {
      return res.status(400).json({ error: 'customerName, customerPhone, and customerAddress are required.' });
    }

    const lat = Number(customerLat);
    const lng = Number(customerLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ error: 'Valid customerLat and customerLng are required.' });
    }

    const id = `ord-${Date.now()}`;
    const orderNumber = `#ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const trackingToken = crypto.randomBytes(24).toString('hex');

    await query(
      `INSERT INTO orders (
         id, order_number, store_id, driver_id, tracking_token,
         customer_name, customer_phone, customer_address, customer_lat, customer_lng,
         items_summary, total_amount, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'ORDER_PLACED')`,
      [
        id,
        orderNumber,
        storeId,
        driverId || null,
        trackingToken,
        customerName.trim(),
        customerPhone.trim(),
        customerAddress.trim(),
        lat,
        lng,
        itemsSummary,
        Number(totalAmount) || 0
      ]
    );

    return res.status(201).json({
      id,
      orderNumber,
      trackingToken,
      trackingPath: `/track/${id}?token=${trackingToken}`
    });
  } catch (err) {
    console.error('[Orders] Create error:', err.message);
    return res.status(500).json({ error: 'Failed to create order.' });
  }
});

export default router;
