/**
 * Driver GPS Route Simulator
 * Simulates a logged-in driver moving smoothly from Aroma Store (BKK1)
 * to Wat Phnom (ord-1001) without needing a real mobile phone.
 *
 * Usage:
 *   node simulate-driver.js              # sends GPS every 5 seconds
 *   node simulate-driver.js --fast       # sends GPS every 1.5 seconds
 *   node simulate-driver.js --complete   # marks order DELIVERED on arrival
 */

const API_URL = (process.env.API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const DRIVER_EMAIL = process.env.DRIVER_EMAIL || 'sokha@aroma.com';
const DRIVER_PASSWORD = process.env.DRIVER_PASSWORD || 'password123';
const ORDER_ID = process.env.ORDER_ID || 'ord-1001';

const args = new Set(process.argv.slice(2));
const INTERVAL_MS = args.has('--fast') ? 1500 : 5000;
const AUTO_COMPLETE = args.has('--complete');

// Fallback waypoints along Monivong / Norodom Blvd in Phnom Penh
const FALLBACK_WAYPOINTS = [
  [11.5514, 104.9255],
  [11.5535, 104.9252],
  [11.5562, 104.9248],
  [11.5590, 104.9245],
  [11.5618, 104.9241],
  [11.5646, 104.9238],
  [11.5675, 104.9235],
  [11.5704, 104.9233],
  [11.5733, 104.9231],
  [11.5761, 104.9230]
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function interpolateRoute(points, targetCount = 24) {
  if (points.length >= targetCount) return points;
  const result = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [lat1, lng1] = points[i];
    const [lat2, lng2] = points[i + 1];
    const subSteps = 3;
    for (let s = 0; s < subSteps; s++) {
      const t = s / subSteps;
      result.push([
        Number((lat1 + (lat2 - lat1) * t).toFixed(6)),
        Number((lng1 + (lng2 - lng1) * t).toFixed(6))
      ]);
    }
  }
  result.push(points[points.length - 1]);
  return result;
}

async function apiJson(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

async function buildRoutePoints(store, customer) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${store.lng},${store.lat};${customer.lng},${customer.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const coords = data?.routes?.[0]?.geometry?.coordinates;
      if (Array.isArray(coords) && coords.length > 2) {
        // Sample ~25 evenly spaced points along the real road geometry
        const step = Math.max(1, Math.floor(coords.length / 25));
        const sampled = coords
          .filter((_, idx) => idx % step === 0 || idx === coords.length - 1)
          .map(([lng, lat]) => [Number(lat.toFixed(6)), Number(lng.toFixed(6))]);
        return sampled;
      }
    }
  } catch {
    // Use fallback street waypoints when offline
  }
  return interpolateRoute(FALLBACK_WAYPOINTS);
}

async function main() {
  console.log(`[Simulator] Signing in as ${DRIVER_EMAIL} on ${API_URL}...`);
  const { token, user } = await apiJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: DRIVER_EMAIL, password: DRIVER_PASSWORD })
  });
  console.log(`[Simulator] Logged in: ${user.name} (${user.id})`);

  const { orders } = await apiJson('/api/driver/orders', {
    headers: { Authorization: `Bearer ${token}` }
  });

  const targetOrder = orders.find((o) => o.id === ORDER_ID) || orders.find((o) => o.status !== 'DELIVERED');
  if (!targetOrder) {
    console.error('[Simulator] No active order found for this driver. Re-seed DB or assign an order in /admin.');
    process.exit(1);
  }

  console.log(`[Simulator] Target order: ${targetOrder.orderNumber} (${targetOrder.id})`);
  console.log(
    `[Simulator] Customer link: http://localhost:5173/track/${targetOrder.id}?token=${targetOrder.trackingToken}`
  );

  if (targetOrder.status !== 'ON_THE_WAY') {
    await apiJson(`/api/driver/orders/${targetOrder.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'ON_THE_WAY' })
    });
    console.log('[Simulator] Order status updated -> ON_THE_WAY');
  }

  const routePoints = await buildRoutePoints(targetOrder.store, targetOrder.customer);
  console.log(`[Simulator] Streaming ${routePoints.length} GPS points (interval ${INTERVAL_MS}ms)...`);

  for (let i = 0; i < routePoints.length; i++) {
    const [lat, lng] = routePoints[i];
    const resp = await apiJson('/api/driver/location', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        driverId: user.id,
        orderId: targetOrder.id,
        lat,
        lng,
        speedKmh: 28,
        timestamp: new Date().toISOString()
      })
    });

    const metric = resp.broadcastedOrders?.[0];
    console.log(
      `[Tick ${i + 1}/${routePoints.length}] lat=${lat}, lng=${lng} | dist=${metric?.distanceKm ?? '?'} km | ETA=${metric?.etaMinutes ?? '?'} min`
    );

    if (i < routePoints.length - 1) {
      await sleep(INTERVAL_MS);
    }
  }

  if (AUTO_COMPLETE) {
    await apiJson(`/api/driver/orders/${targetOrder.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'DELIVERED' })
    });
    console.log('[Simulator] Marked order DELIVERED (customer live tracking stopped).');
  } else {
    console.log('[Simulator] Arrived at destination. Run with --complete to also mark DELIVERED.');
  }
}

main().catch((err) => {
  console.error('[Simulator] Fatal error:', err.message);
  process.exit(1);
});
