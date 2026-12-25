// A stationary device may produce no watch events before the server's 45s expiry.
export function isFreshDriverSnapshot(snapshot, now, error) {
  return !['DELIVERED', 'CANCELLED'].includes(snapshot?.status)
    && Number.isFinite(snapshot?.latitude)
    && Number.isFinite(snapshot?.longitude)
    && Number.isFinite(snapshot?.updatedAt)
    && now - snapshot.updatedAt <= 45000
    && error !== 'offline';
}

export function watchDriver(geo, send, fail) {
  const options = { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 };
  let active = true;
  let latest = 0;
  let timer;

  function receive(position) {
    if (!active || position.timestamp <= latest || Date.now() - position.timestamp > 20000) return;
    latest = position.timestamp;
    send(position);
  }

  function refresh() {
    if (!active) return;
    try {
      geo.getCurrentPosition(position => {
        receive(position);
        if (active) schedule();
      }, handleError, options);
    } catch {
      fail();
    }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(refresh, 15000);
  }

  function handleError(error) {
    if (!active) return;
    if (error.code === 1 || Date.now() - latest >= 45000) fail();
    else schedule();
  }

  const id = geo.watchPosition(position => {
    if (!active) return;
    receive(position);
    schedule();
  }, handleError, options);
  schedule();
  return () => {
    active = false;
    clearTimeout(timer);
    geo.clearWatch(id);
  };
}
