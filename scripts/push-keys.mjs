import { generateVAPIDKeys } from 'web-push';
import { writeFile, readFile } from 'node:fs/promises';
import vm from 'node:vm';
const keys = generateVAPIDKeys();
const context = { window: {} };
vm.runInNewContext(await readFile('config.js', 'utf8'), context);
const content = `VAPID_PUBLIC_KEY=${keys.publicKey}\nVAPID_PRIVATE_KEY=${keys.privateKey}\nVAPID_SUBJECT=https://celebrated-marigold-561838.netlify.app\nANNOUNCEMENTS_FEED_URL=${context.window.CAMPUS_CONFIG.announcementsFeedUrl}\n`;
await writeFile('.env.push', content, { mode: 0o600, flag: 'wx' });
console.log('Created private .env.push for Netlify environment settings. Do not commit or share this file. Existing keys are never overwritten.');
