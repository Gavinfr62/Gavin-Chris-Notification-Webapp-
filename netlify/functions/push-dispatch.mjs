import { matches, payloadFor } from '../../lib/push-core.mjs';
import { store, settings, getItems, send } from '../../lib/push-server.mjs';
export async function dispatch(db, items, deliver = send) {
  const started = Date.now();
  const { blobs } = await db.list({ prefix: 'subscriptions/' });
  const cursor = await db.get('dispatch-cursor', { type: 'json' });
  const keys = blobs.map(b => b.key).sort();
  const ordered = [...keys.filter(k => k > (cursor || '')), ...keys.filter(k => k <= (cursor || ''))];
  for (const key of ordered) {
    if (Date.now() - started > 17000) break;
    const current = await db.getWithMetadata(key, { type: 'json' });
    if (!current) continue;
    const record = current.data;
    if (Date.now() - record.updatedAt > 90 * 86400000) { await db.delete(key); continue; }
    const seen = new Set(record.seen || []);
    let sent = 0, gone = false;
    for (const item of items) {
      if (seen.has(item.id)) continue;
      if (!matches(item, record.tags)) { seen.add(item.id); continue; }
      if (sent >= 3 || Date.now() - started > 22000) break;
      try { await deliver(record.subscription, payloadFor(item)); seen.add(item.id); sent++; }
      catch (error) {
        if ([404,410].includes(error.statusCode)) { await db.delete(key); gone = true; }
        // Retain unsent items for a later scheduled retry, without logging endpoints/keys.
        break;
      }
    }
    if (!gone) await db.setJSON(key, { ...record, seen: [...seen].slice(-2000) }, { onlyIfMatch: current.etag });
    await db.setJSON('dispatch-cursor', key);
  }
  return new Response(null, { status: 204 });
};
export default async () => {
  settings();
  const db = store();
  const lease = await db.getWithMetadata('dispatch-lease', { type: 'json' });
  if (lease && lease.data > Date.now()) return new Response(null, { status: 204 });
  const claimed = await db.setJSON('dispatch-lease', Date.now() + 60000, lease ? { onlyIfMatch: lease.etag } : { onlyIfNew: true });
  if (!claimed.modified) return new Response(null, { status: 204 });
  const items = await getItems(); // A failed feed never advances delivery history.
  return dispatch(db, items);
};
export const config = { schedule: '*/5 * * * *' };
