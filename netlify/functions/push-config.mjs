import { settings, json } from '../../lib/push-server.mjs';
export default async () => {
  try { return json({ enabled: true, publicKey: settings().publicKey }); }
  catch { return json({ enabled: false }); }
};
