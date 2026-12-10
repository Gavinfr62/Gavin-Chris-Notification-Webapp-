import { cp, mkdir, rm } from 'node:fs/promises';
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const name of ['index.html','styles.css','config.js','announcements.js','app.js','push.js','sw.js','manifest.webmanifest','icons']) await cp(name, 'dist/' + name, { recursive: true });
