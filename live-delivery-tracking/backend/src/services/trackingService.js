import { env } from '../config/env.js';

const EARTH_RADIUS_KM = 6371;

export function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number'
  ) {
    return null;
  }

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

export function estimateEtaMinutes(distanceKm, speedKmh = env.driverAvgSpeedKmh) {
  if (distanceKm === null || distanceKm === undefined) return null;
  if (distanceKm <= 0.05) return 1;
  const effectiveSpeed = speedKmh && speedKmh >= 8 ? speedKmh : env.driverAvgSpeedKmh;
  return Math.max(1, Math.ceil((distanceKm / effectiveSpeed) * 60));
}

export async function fetchRoadRoute(fromLat, fromLng, toLat, toLng) {
  const fallback = {
    coordinates: [
      [fromLat, fromLng],
      [toLat, toLng]
    ],
    distanceKm: haversineDistanceKm(fromLat, fromLng, toLat, toLng),
    durationMinutes: estimateEtaMinutes(haversineDistanceKm(fromLat, fromLng, toLat, toLng)),
    source: 'direct'
  };

  if (
    typeof fromLat !== 'number' ||
    typeof fromLng !== 'number' ||
    typeof toLat !== 'number' ||
    typeof toLng !== 'number'
  ) {
    return fallback;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const url = `${env.osrmApiUrl}/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return fallback;

    const data = await response.json();
    const route = data?.routes?.[0];
    const coords = route?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length === 0) return fallback;

    const latLngCoordinates = coords.map(([lng, lat]) => [lat, lng]);
    const distanceKm = Math.round((route.distance / 1000) * 100) / 100;
    const durationMinutes = Math.max(1, Math.ceil(route.duration / 60));

    return {
      coordinates: latLngCoordinates,
      distanceKm,
      durationMinutes,
      source: 'osrm'
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}

export function formatCustomerTrackingPayload(row) {
  const isDelivered = row.status === 'DELIVERED';
  const hasDriverCoords =
    !isDelivered &&
    row.driver_id &&
    typeof row.driver_lat === 'number' &&
    typeof row.driver_lng === 'number';

  const originLat = hasDriverCoords ? row.driver_lat : row.store_lat;
  const originLng = hasDriverCoords ? row.driver_lng : row.store_lng;
  const distanceKm = isDelivered
    ? 0
    : haversineDistanceKm(originLat, originLng, row.customer_lat, row.customer_lng);
  const etaMinutes = isDelivered ? 0 : estimateEtaMinutes(distanceKm);

  return {
    orderId: row.id,
    orderNumber: row.order_number,
    status: row.status,
    trackingStopped: isDelivered,
    itemsSummary: row.items_summary,
    totalAmount: Number(row.total_amount),
    pickedUpAt: row.picked_up_at,
    deliveredAt: row.delivered_at,
    createdAt: row.created_at,
    store: {
      id: row.store_id,
      name: row.store_name,
      nameKm: row.store_name_km,
      address: row.store_address,
      lat: row.store_lat,
      lng: row.store_lng,
      phone: row.store_phone
    },
    customer: {
      name: row.customer_name,
      address: row.customer_address,
      lat: row.customer_lat,
      lng: row.customer_lng
    },
    driver: row.driver_id
      ? {
          id: row.driver_id,
          name: row.driver_name,
          phone: row.driver_phone,
          photoUrl: row.driver_photo_url,
          vehicleType: row.driver_vehicle_type,
          vehiclePlate: row.driver_vehicle_plate
        }
      : null,
    // Privacy rule: never expose driver coordinates after delivery is finished
    driverLocation: hasDriverCoords
      ? {
          lat: row.driver_lat,
          lng: row.driver_lng,
          updatedAt: row.driver_last_location_at
        }
      : null,
    metrics: {
      distanceKm,
      etaMinutes
    }
  };
}
