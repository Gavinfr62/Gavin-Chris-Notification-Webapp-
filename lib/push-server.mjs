import { getStore } from '@netlify/blobs';
import * as webpush from 'web-push';
import { feedItems } from './push-core.mjs';
export const store = () => getStore({ name: 'campus-push-v1', consistency: 'strong' });
export function settings() {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT: subject, ANNOUNCEMENTS_FEED_URL: feed } = process.env;
  if (!publicKey || !privateKey || !subject || !feed) throw Error('Push is not configured yet.');
  webpush.setVapidDetails(subject, publicKey, privateKey);
  return { publicKey, feed };
}
export async function getItems() {
  const { feed } = settings();
  const response = await fetch(feed, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw Error('Announcement feed is unavailable.');
  const csv = await response.text();
  if (csv.length > 1000000) throw Error('Announcement feed is too large.');
  return feedItems(csv);
}
export const send = (subscription, payload) => webpush.sendNotification(subscription, payload, { TTL: 3600, timeout: 5000, urgency: 'normal' });
export const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
