const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');
const { webcrypto } = require('node:crypto');
async function browser(options={}) {
 const dom=new JSDOM('<button id="enablePush"></button><button id="disablePush"></button><button id="testPush"></button><p id="pushStatus"></p>',{url:'https://campus.example',runScripts:'outside-only'});
 const w=dom.window; const calls=[]; let active=options.active ? {} : null;
 const subscription={toJSON:()=>({endpoint:'test'}),unsubscribe:async()=>{active=null;return true;}};
 Object.defineProperty(w,'isSecureContext',{value:true});Object.defineProperty(w,'crypto',{value:webcrypto});
 w.AbortSignal=AbortSignal;w.PushManager=function(){};w.matchMedia=()=>({matches:!options.ios});
 if(options.ios)Object.defineProperty(w.navigator,'userAgent',{value:'iPhone'});
 w.Notification={requestPermission:async()=>options.denied?'denied':'granted'};
 const manager={getSubscription:async()=>active?subscription:null,subscribe:async()=>{active=subscription;return subscription;}};
 Object.defineProperty(w.navigator,'serviceWorker',{value:{register:async()=>{},ready:Promise.resolve({pushManager:manager})}});
 w.fetch=async(url,init)=>{calls.push({url,init}); if(url.endsWith('push-config'))return {ok:true,json:async()=>({enabled:!options.unconfigured,publicKey:Buffer.alloc(65,4).toString('base64url')})};return {ok:!options.fail,json:async()=>({error:'Server failed'})};};
 require('node:vm').runInContext(readFileSync(require.resolve('../push.js'),'utf8'), dom.getInternalVMContext(), {filename:require.resolve('../push.js')});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));await flush();
 return {w,calls,flush,click:async id=>{w.document.querySelector('#'+id).click();await flush();},status:()=>w.document.querySelector('#pushStatus').textContent,close:()=>w.close()};
}
test('enable registers interests, test calls server, changed preferences sync and disable unsubscribes',async()=>{
 const b=await browser();
 b.w.localStorage.setItem('campus-today-preferences-v1','["visual-arts"]');
 b.w.dispatchEvent(new b.w.CustomEvent('campus-preferences-changed',{detail:['visual-arts']}));await b.flush();
 await b.click('enablePush');assert.match(b.status(),/Notifications are on/);
 assert.deepEqual(JSON.parse(b.calls.at(-1).init.body).tags,['visual-arts']);
 await b.click('testPush');assert.match(b.status(),/Test accepted/);
 b.w.dispatchEvent(new b.w.Event('campus-preferences-changed'));await b.flush();assert.match(b.status(),/interests updated/);
 await b.click('disablePush');assert.match(b.status(),/are off/);b.close();
});
test('iPhone tab explains installation and unavailable configuration leaves enable disabled',async()=>{
 const ios=await browser({ios:true});assert.match(ios.status(),/Add to Home Screen/);assert.equal(ios.calls.length,0);ios.close();
 const off=await browser({unconfigured:true});assert.match(off.status(),/not available/);assert.equal(off.w.document.querySelector('#enablePush').disabled,true);off.close();
});
test('denied permission and server registration failure never report enabled',async()=>{
 const denied=await browser({denied:true});await denied.click('enablePush');assert.match(denied.status(),/permission/);denied.close();
 const failed=await browser({fail:true});await failed.click('enablePush');assert.match(failed.status(),/Server failed/);assert.equal(failed.w.document.querySelector('#enablePush').hidden,false);failed.close();
});
test('existing subscriptions sync saved settings on launch',async()=>{
 const b=await browser({active:true});assert.match(b.status(),/Notifications are on/);assert.equal(JSON.parse(b.calls.at(-1).init.body).action,'save');b.close();
});
