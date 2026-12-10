// Browser opt-in and server registration are separate: both must succeed.
(() => {
  const enable = document.querySelector('#enablePush');
  const disable = document.querySelector('#disablePush');
  const test = document.querySelector('#testPush');
  const status = document.querySelector('#pushStatus');
  const tokenKey = 'campus-push-token-v1';
  let registration, publicKey, subscription, busy = false, syncPending = false, currentTags;
  const interests = () => {
    try { return JSON.parse(localStorage.getItem('campus-today-preferences-v1')) || ['general']; }
    catch { return ['general']; }
  };
  currentTags = interests();
  function token() {
    let value = localStorage.getItem(tokenKey);
    if (!value) {
      value = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(tokenKey, value);
    }
    return value;
  }
  function controls(active) {
    enable.hidden = active;
    disable.hidden = !active;
    test.hidden = !active;
    enable.disabled = busy || !publicKey;
    disable.disabled = busy;
    test.disabled = busy;
  }
  async function api(action, sub = subscription) {
    const response = await fetch('/.netlify/functions/push-subscription', {
      method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, subscription: sub.toJSON(), tags: currentTags, token: token() }),
      signal: AbortSignal.timeout(12000),
    });
    let result;
    try { result = await response.json(); } catch { throw Error('Notification service is unavailable. Please try again.'); }
    if (!response.ok) throw Error(result.error || 'Could not save notification settings.');
  }
  async function task(action) {
    if (busy) return;
    busy = true; controls(Boolean(subscription));
    try { await action(); }
    catch (error) { status.textContent = error.message || 'Could not update notifications. Try again.'; }
    finally {
      busy = false; controls(Boolean(subscription));
      if (syncPending) { syncPending = false; syncInterests(); }
    }
  }
  enable.addEventListener('click', () => task(async () => {
    // Call permission directly from the user's click, before waiting for network work.
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw Error('Notifications are off. You can change permission in your browser or phone settings.');
    token(); // Verify storage works before creating a subscription.
    const raw = atob(publicKey.replace(/-/g, '+').replace(/_/g, '/'));
    const key = Uint8Array.from(raw, c => c.charCodeAt(0));
    const candidate = await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    try { await api('save', candidate); subscription = candidate; }
    catch (error) { await candidate.unsubscribe(); throw error; }
    status.textContent = 'Notifications are on for General and your saved interests. New posts are checked about every five minutes.';
  }));
  disable.addEventListener('click', () => task(async () => {
    const old = subscription;
    // Stop browser delivery even when the server is temporarily unavailable.
    const stopped = await old.unsubscribe();
    if (!stopped && await registration.pushManager.getSubscription()) throw Error('Could not disable alerts. Please try again.');
    subscription = null;
    try { await api('remove', old); } catch { /* Expired endpoints are removed by the sender. */ }
    status.textContent = 'Notifications are off on this device.';
  }));
  test.addEventListener('click', () => task(async () => {
    await api('test');
    status.textContent = 'Test accepted by the push service. Check your notifications, including while the app is closed.';
  }));
  function syncInterests() {
    if (busy) { syncPending = true; return; }
    return task(async () => {
    if (!subscription) return;
    await api('save');
    status.textContent = 'Phone notification interests updated. General is always included.';
    });
  }
  window.addEventListener('campus-preferences-changed', event => {
    currentTags = Array.isArray(event.detail) ? event.detail : interests();
    syncInterests();
  });
  async function init() {
    controls(false);
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && !window.matchMedia('(display-mode: standalone)').matches && !navigator.standalone) {
      status.textContent = 'On iPhone or iPad: open in Safari, tap Share, then Add to Home Screen. Open that app to enable notifications (iOS 16.4 or later).';
      return;
    }
    if (!window.isSecureContext || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      status.textContent = 'This browser does not support phone alerts here. Open the secure live site in a supported browser.'; return;
    }
    try {
      const response = await fetch('/.netlify/functions/push-config', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw Error();
      const config = await response.json();
      if (!config.enabled) throw Error();
      publicKey = config.publicKey;
      await navigator.serviceWorker.register('/sw.js');
      registration = await navigator.serviceWorker.ready;
      subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await api('save');
        status.textContent = 'Notifications are on for General and your saved interests.';
      } else status.textContent = 'Enable alerts on this device for General and your saved interests, even when the app is closed.';
      controls(Boolean(subscription));
    } catch {
      status.textContent = 'Phone notification setup is not available right now. Your announcement board still works.';
      // Keep disabling available if a prior subscription was found.
      controls(Boolean(subscription));
    }
  }
  init();
})();
