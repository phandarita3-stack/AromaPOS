import L from 'leaflet';

/**
 * Smoothly animates a Leaflet marker from its current LatLng to a target LatLng
 * using requestAnimationFrame so the driver glides instead of jumping.
 */
export function animateMarkerTo(marker, targetLat, targetLng, durationMs = 1200) {
  if (!marker) return () => {};
  const start = marker.getLatLng();
  const startLat = start.lat;
  const startLng = start.lng;

  if (Math.abs(startLat - targetLat) < 1e-7 && Math.abs(startLng - targetLng) < 1e-7) {
    return () => {};
  }

  let frameId = null;
  const startTime = performance.now();

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = easeInOutCubic(progress);

    const lat = startLat + (targetLat - startLat) * eased;
    const lng = startLng + (targetLng - startLng) * eased;
    marker.setLatLng([lat, lng]);

    if (progress < 1) {
      frameId = requestAnimationFrame(step);
    }
  };

  frameId = requestAnimationFrame(step);
  return () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
  };
}

export function createStoreIcon() {
  return L.divIcon({
    className: 'custom-map-pin',
    iconSize: [38, 38],
    iconAnchor: [19, 36],
    popupAnchor: [0, -34],
    html: `
      <div style="width:38px;height:38px;border-radius:12px;background:#0f172a;border:3px solid #ffffff;box-shadow:0 6px 14px rgba(15,23,42,0.3);display:flex;align-items:center;justify-content:center;color:#fbbf24;">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/>
        </svg>
      </div>
    `
  });
}

export function createCustomerIcon() {
  return L.divIcon({
    className: 'custom-map-pin',
    iconSize: [38, 38],
    iconAnchor: [19, 36],
    popupAnchor: [0, -34],
    html: `
      <div style="width:38px;height:38px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#10b981;border:3px solid #ffffff;box-shadow:0 6px 14px rgba(16,185,129,0.35);display:flex;align-items:center;justify-content:center;">
        <div style="transform:rotate(45deg);color:#ffffff;">
          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
      </div>
    `
  });
}

export function createDriverIcon(label = '') {
  const badge = label
    ? `<div style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:9999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">${label}</div>`
    : '';
  return L.divIcon({
    className: 'custom-map-pin',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -24],
    html: `
      <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
        ${badge}
        <span class="driver-pulse-ring" style="position:absolute;width:40px;height:40px;border-radius:9999px;background:rgba(217,119,6,0.35);"></span>
        <div style="position:relative;width:36px;height:36px;border-radius:9999px;background:#d97706;border:3px solid #ffffff;box-shadow:0 6px 14px rgba(217,119,6,0.45);display:flex;align-items:center;justify-content:center;color:#ffffff;">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>
          </svg>
        </div>
      </div>
    `
  });
}
