const { test } = require('node:test');
const assert = require('node:assert/strict');
function memoryStore() {
  const data = new Map(); let revision = 0;
  return {
    data,
    async get(key) { return data.get(key)?.data || null; },
    async getWithMetadata(key) { const value = data.get(key); return value ? structuredClone(value) : null; },
    async setJSON(key, value, options = {}) {
      const old = data.get(key);
      if (options.onlyIfNew && old || options.onlyIfMatch && old?.etag !== options.onlyIfMatch) return { modified: false };
      data.set(key, { data: structuredClone(value), etag: String(++revision) }); return { modified: true };
    },
    async delete(key) { data.delete(key); },
    async list({ prefix }) { return { blobs: [...data.keys()].filter(key => key.startsWith(prefix)).map(key => ({ key })) }; },
  };
}
const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/example', keys: { p256dh: Buffer.alloc(65,4).toString('base64url'), auth: Buffer.alloc(16,1).toString('base64url') } };
const token = 'a'.repeat(64);
function request(action, extras = {}, origin = 'https://campus.example') {
  return new Request('https://campus.example/.netlify/functions/push-subscription', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ action, subscription: sub, token, tags: ['visual-arts'], ...extras }) });
}
test('push feed excludes unapproved, metadata, archived, past, expired and blank rows', async () => {
  const { feedItems, matches } = await import('../lib/push-core.mjs');
  const csv='status,title,body,board,date,tags,expires,type\nApproved,Art,Hello,Daily,2026-12-09,visual arts,,\nApproved,General,Hi,Daily,,general,,\nPending,Draft,,Daily,,,,\nApproved,Old,,Daily,2026-12-08,,,\nApproved,Archive,,Past,,,,\nApproved,Expired,,Daily,,,2026-12-08T12:00:00Z,\nApproved,,,Daily,,,,\nApproved,Meta,,,,,,meta\n';
  const items = feedItems(csv,new Date('2026-12-09T15:00:00Z'));
  assert.deepEqual(items.map(x=>x.title),['Art','General']);
  assert.equal(matches(items[0],['athletics']),false); assert.equal(matches(items[1],[]),true);
  assert.equal(feedItems(csv,new Date('2026-12-09T15:00:00Z'))[0].id,items[0].id);
  assert.throws(()=>feedItems('<html>error</html>'));
});
test('push endpoints reject localhost and lookalike hosts', async () => {
  const { validateSubscription, cleanTags } = await import('../lib/push-core.mjs');
  for (const endpoint of ['https://127.0.0.1/','https://fcm.googleapis.com.attacker.com/','http://fcm.googleapis.com/','https://fcm.googleapis.com:444/']) assert.throws(()=>validateSubscription({...sub,endpoint}));
  assert.equal(validateSubscription(sub).endpoint,sub.endpoint);
  assert.deepEqual(cleanTags(['visual arts','general']),['general','visual-arts']);
});
test('subscription requires ownership, seeds existing posts, syncs interests and removes', async () => {
  const { createHandler } = await import('../netlify/functions/push-subscription.mjs');
  const db=memoryStore(); let sends=0;
  const handler=createHandler({store:()=>db,settings:()=>{},getItems:async()=>[{id:'old'}],send:async()=>{sends++;}});
  assert.equal((await handler(request('save',{},'https://other.example'))).status,403);
  assert.equal((await handler(request('save'))).status,200);
  const key=[...db.data.keys()][0]; assert.deepEqual(db.data.get(key).data.seen,['old']);
  assert.equal((await handler(request('save',{token:'b'.repeat(64)}))).status,403);
  assert.equal((await handler(request('save',{tags:['athletics']}))).status,200);
  assert.deepEqual(db.data.get(key).data.tags,['general','athletics']);
  assert.equal((await handler(request('test'))).status,200);
  assert.equal((await handler(request('test'))).status,429); assert.equal(sends,1);
  assert.equal((await handler(request('remove'))).status,200); assert.equal(db.data.size,0);
});
test('failed initial feed does not create subscription',async()=>{
 const {createHandler}=await import('../netlify/functions/push-subscription.mjs'); const db=memoryStore();
 const handler=createHandler({store:()=>db,settings:()=>{},getItems:async()=>{throw Error('offline');}});
 assert.equal((await handler(request('save'))).status,503);assert.equal(db.data.size,0);
});
test('dispatch filters interests, sends General, deduplicates and retries transient failures', async () => {
  const { dispatch }=await import('../netlify/functions/push-dispatch.mjs'); const db=memoryStore();
  await db.setJSON('subscriptions/a',{subscription:sub,tags:['visual-arts'],seen:['old'],updatedAt:Date.now()});
  const items=[{id:'old',tags:['general']},{id:'sport',tags:['athletics']},{id:'art',tags:['visual-arts'],title:'Art'},{id:'general',tags:['general'],title:'General'}];
  let attempt=0; const sent=[];
  const send=async(_s,payload)=>{if(++attempt===1)throw Error('temporary');sent.push(JSON.parse(payload).title);};
  await dispatch(db,items,send); assert.equal(sent.length,0);
  await dispatch(db,items,send); assert.deepEqual(sent,['Art','General']);
  await dispatch(db,items,send); assert.equal(sent.length,2);
});
test('dispatch removes expired subscriptions',async()=>{
 const {dispatch}=await import('../netlify/functions/push-dispatch.mjs');const db=memoryStore();
 await db.setJSON('subscriptions/a',{subscription:sub,tags:['general'],seen:[],updatedAt:Date.now()});
 await dispatch(db,[{id:'new',tags:['general']}],async()=>{throw {statusCode:410};});
 assert.equal(await db.get('subscriptions/a'),null);
});

test('public configuration only exposes public key and feed requests validate response',async()=>{
 const webpush=await import('web-push'); const {getItems,settings}=await import('../lib/push-server.mjs');
 const {default:config}=await import('../netlify/functions/push-config.mjs');
 const old={...process.env}; const oldFetch=globalThis.fetch;
 try {
  delete process.env.VAPID_PUBLIC_KEY;assert.equal((await (await config()).json()).enabled,false);
  const keys=webpush.generateVAPIDKeys();
  Object.assign(process.env,{VAPID_PUBLIC_KEY:keys.publicKey,VAPID_PRIVATE_KEY:keys.privateKey,VAPID_SUBJECT:'https://campus.example',ANNOUNCEMENTS_FEED_URL:'https://example.org/feed.csv'});
  assert.equal(settings().publicKey,keys.publicKey);
  assert.deepEqual(await (await config()).json(),{enabled:true,publicKey:keys.publicKey});
  globalThis.fetch=async()=>({ok:true,text:async()=> 'status,title\nApproved,Hello'});
  assert.equal((await getItems())[0].title,'Hello');
  globalThis.fetch=async()=>({ok:false});await assert.rejects(getItems());
 } finally { process.env=old;globalThis.fetch=oldFetch; }
});
