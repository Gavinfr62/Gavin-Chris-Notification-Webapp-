import { timingSafeEqual } from 'node:crypto';
import { hash, cleanTags, validateSubscription } from '../../lib/push-core.mjs';
import { store, settings, getItems, send, json } from '../../lib/push-server.mjs';
export function createHandler(deps = { store, settings, getItems, send }) {
return async request => {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (request.headers.get('origin') !== new URL(request.url).origin || !request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'Invalid request origin.' }, 403);
  try { deps.settings(); } catch { return json({ error: 'Phone notifications are not configured yet.' }, 503); }
  let data, subscription, tags;
  try {
    const text = await request.text();
    if (text.length > 8192) return json({ error: 'Request too large.' }, 413);
    data = JSON.parse(text);
    if (!/^[a-f0-9]{64}$/.test(data.token || '') || !['save','remove','test'].includes(data.action)) throw Error('Invalid request.');
    subscription = validateSubscription(data.subscription);
    tags = cleanTags(data.tags || []);
  } catch { return json({ error: 'Invalid notification settings.' }, 400); }
  const db = deps.store();
  const key = 'subscriptions/' + hash(subscription.endpoint);
  const existing = await db.getWithMetadata(key, { type: 'json' });
  const tokenHash = hash(data.token);
  if (existing && !timingSafeEqual(Buffer.from(existing.data.tokenHash), Buffer.from(tokenHash))) return json({ error: 'This subscription belongs to another registration. Disable it and try again.' }, 403);
  if (data.action === 'remove') { if (existing) await db.delete(key); return json({ ok: true }); }
  if (data.action === 'test') {
    if (!existing) return json({ error: 'Enable notifications first.' }, 409);
    if (Date.now() - (existing.data.lastTest || 0) < 60000) return json({ error: 'Wait one minute before another test.' }, 429);
    const claimed = await db.setJSON(key, { ...existing.data, lastTest: Date.now() }, { onlyIfMatch: existing.etag });
    if (!claimed.modified) return json({ error: 'Settings changed. Try again.' }, 409);
    try { await deps.send(subscription, JSON.stringify({ title: 'Campus Today notifications are working', body: 'You will receive General updates and your selected interests.', tag: 'campus-test', url: '/' })); }
    catch { return json({ error: 'The push service could not accept the test. Try re-enabling notifications.' }, 502); }
    return json({ ok: true });
  }
  let seen;
  try { seen = existing?.data.seen || (await deps.getItems()).map(item => item.id); }
  catch { return json({ error: 'Could not load the feed. Try enabling again shortly.' }, 503); }
  const result = await db.setJSON(key, { ...existing?.data, subscription, tags, tokenHash, seen, updatedAt: Date.now() }, existing ? { onlyIfMatch: existing.etag } : { onlyIfNew: true });
  if (!result.modified) return json({ error: 'Settings changed. Please try again.' }, 409);
  return json({ ok: true });
};
}
export default createHandler();
export const config = { rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
