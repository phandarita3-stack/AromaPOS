const prefix = 'delivery:';
const name = (owner, id) => prefix + owner + ':' + id;

export function saveDeliveryKey(owner, id, key) {
  if (!owner || !id || !key) return;
  const slot = name(owner, id);
  try {
    localStorage.setItem(slot, JSON.stringify({ key, expires: Date.now() + 43200000 }));
  } catch {
    try { sessionStorage.setItem(slot, key); } catch { /* Private links still work. */ }
  }
}

export function deliveryKey(owner, id) {
  if (!owner || !id) return null;
  const slot = name(owner, id);
  try {
    const entry = JSON.parse(localStorage.getItem(slot));
    if (entry?.expires > Date.now()) return entry.key;
    if (entry) localStorage.removeItem(slot);
  } catch { /* Check legacy tab storage. */ }
  try {
    const key = sessionStorage.getItem(slot);
    if (key) saveDeliveryKey(owner, id, key);
    return key;
  } catch { return null; }
}

export function clearDeliveryKeys() {
  for (const type of ['localStorage', 'sessionStorage']) {
    try {
      const store = window[type];
      for (const key of Object.keys(store)) {
        if (key.startsWith(prefix)) store.removeItem(key);
      }
    } catch { /* Storage unavailable. */ }
  }
}
