import { createHash } from 'node:crypto';
import { parse } from 'csv-parse/sync';
export const hash = value => createHash('sha256').update(value).digest('hex');
export const slug = value => String(value || '').trim().toLowerCase().replace(/[_\s]+/g, '-');
export function tagsFor(value) {
  return [...new Set((Array.isArray(value) ? value : String(value || 'general').split(/[,;|]/)).map(slug).filter(Boolean).map(t => t === 'services' ? 'student-services' : t))];
}
export function cleanTags(tags) {
  if (!Array.isArray(tags) || tags.length > 60 || tags.some(t => typeof t !== 'string' || t.length > 80)) throw Error('Choose valid interests.');
  return [...new Set(['general', ...tagsFor(tags)])];
}
export function validateSubscription(value) {
  const url = new URL(value?.endpoint);
  const host = url.hostname;
  const allowed = host === 'fcm.googleapis.com' || host === 'updates.push.services.mozilla.com' || host.endsWith('.push.services.mozilla.com') || host === 'web.push.apple.com' || host.endsWith('.push.apple.com');
  if (url.protocol !== 'https:' || url.port || url.username || url.password || !allowed || value.endpoint.length > 2048) throw Error('Unsupported push endpoint.');
  for (const [key, length] of [['p256dh', 65], ['auth', 16]]) {
    const text = value.keys?.[key];
    if (typeof text !== 'string' || !/^[\w-]+={0,2}$/.test(text) || Buffer.from(text, 'base64url').length !== length) throw Error('Invalid subscription key.');
  }
  return { endpoint: url.href, keys: { p256dh: value.keys.p256dh, auth: value.keys.auth } };
}
export function feedItems(csv, now = new Date()) {
  const rows = parse(csv, { bom: true, skip_empty_lines: true, relax_column_count: true });
  const headers = (rows.shift() || []).map(slug);
  if (!headers.includes('title') || !headers.includes('status')) throw Error('Feed must contain title and status columns.');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const items = rows.flatMap(row => {
    const r = Object.fromEntries(headers.map((h, i) => [h, String(row[i] || '').trim()]));
    if (!r.title || ['meta','metadata'].includes(slug(r.type)) || !['approved','published','live'].includes(slug(r.status)) || ['archive','past'].includes(slug(r.board))) return [];
    const date = r.date || r['event-date'];
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date < today) return [];
    // Require a real ISO date when a date is supplied, to avoid locale-dependent delivery.
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date)) return [];
    const expires = r['expires-at'] || r.expires;
    if (expires && (!Number.isFinite(Date.parse(expires)) || Date.parse(expires) <= now.getTime())) return [];
    const item = { title: r.title.slice(0,120), body: (r.body || 'Open Campus Today for details.').slice(0,240), tags: tagsFor(r.tags || r.category || r.tag), date, priority: slug(r.priority) };
    // Stable across row reordering. Editing content creates a new notification version.
    item.id = hash(JSON.stringify([r.id || '', r.title, r.body, date, r.time || r.label, item.tags, item.priority]));
    return [item];
  });
  if (items.length > 1000) throw Error("Keep the active push feed under 1000 announcements.");
  return items;
}
export const matches = (item, tags) => item.tags.some(tag => tag === 'general' || tags.includes(tag));
export const payloadFor = item => JSON.stringify({ title: item.title, body: item.body, tag: 'campus-' + item.id, url: '/' });
