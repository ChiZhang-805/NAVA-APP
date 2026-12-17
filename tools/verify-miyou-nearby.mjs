// Real isolated SQL, simulated native bridge. Radio discovery is compiled on macOS.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';
import { createMiyouTestDb, testUsers } from './miyou-test-db.mjs';
applyProjectPublicEnv(process.cwd());
const { db, rpc, nearby } = await createMiyouTestDb();
const [a,b] = testUsers;
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/miyou-nearby';
await mkdir(out,{recursive:true});
await rpc(a,'join',{name:'我的咪友'});
await rpc(b,'join',{name:'附近的朋友'});
const peer = await nearby(b,'start');
const server = await createServer({ logLevel:'silent', server:{host:'127.0.0.1',port:0}, plugins:[{
 name:'nearby-fixture', resolveId(id){if(id==='virtual:nearby')return '\0nearby';},
 load(id){if(id==='\0nearby')return `
 import React from 'react';import{createRoot}from'react-dom/client';import{registerPlugin,Capacitor}from'@capacitor/core';
 import '/src/styles/global.css';import '/src/styles/product-ui.css';import '/src/styles/app-skins.css';
 import {LocaleProvider} from '/src/i18n.tsx';import {AppSkinContext} from '/src/services/appSkinContext.ts';
 let MiyouSpace;
 Capacitor.getPlatform=()=> 'ios';
 window.enableNativeShare=()=>{Capacitor.isNativePlatform=()=>true;};
 function Space(){const [skin,changeSkin]=React.useState('violet-dusk');return React.createElement(LocaleProvider,null,React.createElement(AppSkinContext.Provider,{value:{skin,changeSkin}},React.createElement('div',{className:'phone-frame', 'data-app-skin':skin,style:{height:'100dvh',paddingTop:59,boxSizing:'border-box'}},React.createElement(MiyouSpace,{userId:'${a}',locale:localStorage.getItem('nava.locale')||'zh',onBack:()=>{}}))));}
 window.showSpace=()=>{window.root=createRoot(document.getElementById('root'));window.root.render(React.createElement(Space));};
 const listeners={};window.calls={watch:0,stop:0};
 window.emit=(event,data={})=>(listeners[event]||[]).forEach(fn=>fn(data));
 registerPlugin('Filesystem',{web:()=>({writeFile:async()=>{window.shareWritten=true;return{uri:'file:///cache/invite.png'}},rmdir:async()=>{window.shareCleaned=true}})});
 registerPlugin('Share',{web:()=>({share:async(options)=>{window.shareOptions=options;return{}}})});
 registerPlugin('NavaNearby',{web:()=>({
   watchShake:async()=>{window.calls.watch++;return{available:true}},
   start:async({token})=>{window.activeToken=token;return{started:true}},
   stop:async()=>{window.calls.stop++},
   addListener:async(event,fn)=>{(listeners[event]??=[]).push(fn);return{remove:async()=>{listeners[event]=listeners[event].filter(f=>f!==fn)}}}
 })});
 MiyouSpace=(await import('/src/features/social/MiyouSpace.tsx')).default;
 const {default:Nearby}=await import('/src/features/social/MiyouNearby.tsx');
 window.root=createRoot(document.getElementById('root'));
 window.root.render(React.createElement(React.StrictMode,null,React.createElement(Nearby,{zh:true,onInvited:()=>{window.invited=true;window.root.unmount()}})));
 `;},
 configureServer(vite){vite.middlewares.use('/__nearby',async(req,res)=>{
  res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__nearby','<!doctype html><html><body><div id="root"></div><script type="module" src="/@id/virtual:nearby"></script></body></html>'));
 });}
}]});
await server.listen();
const browser=await chromium.launch();
try {
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/rest/v1/rpc/nava_miyou_nearby',async route=>{
  const {action,payload}=route.request().postDataJSON();
  try{await route.fulfill({json:await nearby(a,action,payload)});}
  catch(e){await route.fulfill({status:400,json:{message:e.message}});}
 });
 await page.route('**/rest/v1/rpc/nava_miyou',async route=>{const {action,payload}=route.request().postDataJSON();await route.fulfill({json:await rpc(a,action,payload)});});
 await page.goto(`${server.resolvedUrls.local[0]}__nearby`);
 await expect.poll(()=>page.evaluate(()=>window.calls?.watch)).toBeGreaterThan(0);
 await expect(page.locator('h2')).toHaveText('一起摇一摇');
 await page.evaluate(()=>window.emit('shake'));
 await expect(page.getByRole('button',{name:'停止查找'})).toBeVisible();
 await expect(page.locator('h2')).toHaveText('正在发现附近咪友…');
 await expect(page.getByText('正在发现附近咪友…',{exact:true})).toHaveCount(1);
 await page.evaluate(token=>window.emit('peers',{tokens:[token]}),peer.token);
 await expect(page.getByText('附近的朋友',{exact:true})).toBeVisible();
 // A failed first session is not remembered as permanent refusal.
 await page.evaluate(()=>window.emit('failed'));
 await expect(page.getByRole('button',{name:'开始查找'})).toBeEnabled();
 await expect.poll(async()=>(await db.query('select count(*)::int n from public.miyou_nearby where user_id=$1',[a])).rows[0].n).toBe(0);
 await page.getByRole('button',{name:'开始查找'}).click();
 await expect(page.getByRole('button',{name:'停止查找'})).toBeVisible();
 await page.evaluate(token=>window.emit('peers',{tokens:[token]}),peer.token);
 await expect(page.getByText('附近的朋友',{exact:true})).toBeVisible();
 // Background stops discovery; foreground re-arms shake instead of auto-advertising.
 const before=await page.evaluate(()=>window.calls.watch);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.getByRole('button',{name:'开始查找'})).toBeVisible();
 await expect.poll(async()=>(await db.query('select count(*)::int n from public.miyou_nearby where user_id=$1',[a])).rows[0].n).toBe(0);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
 await expect.poll(()=>page.evaluate(()=>window.calls.watch)).toBeGreaterThan(before);
 await page.evaluate(()=>window.emit('shake'));
 await expect(page.getByRole('button',{name:'停止查找'})).toBeVisible();
 await page.evaluate(token=>window.emit('peers',{tokens:[token]}),peer.token);
 await page.getByRole('button',{name:'加好友',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.invited)).toBe(true);
 const request=(await rpc(b,'state')).friends[0];
 assert.equal(request.status,'pending');assert.equal(request.incoming,true);assert.equal(request.pet,null);
 await expect.poll(async()=>(await db.query('select count(*)::int n from public.miyou_nearby where user_id=$1',[a])).rows[0].n).toBe(0);

 await page.evaluate(()=>{localStorage.setItem('nava.locale','zh');window.showSpace();});
 await page.getByRole('button',{name:'添加好友',exact:true}).click();
 await page.getByRole('button',{name:'面对面',exact:true}).click();
 for(const [width,height] of [[320,568],[360,740],[375,812],[390,844],[430,932]]) {
  await page.setViewportSize({width,height});
  await expect(page.locator('h2')).toHaveText('一起摇一摇');
  await page.screenshot({path:`${out}/${width}-idle.png`});
  const icon=await page.locator('.miyou-nearby-intro>svg').boundingBox();
  const action=await page.locator('.miyou-nearby-action').boundingBox();
  const center=(icon.y+action.y+action.height)/2;
  assert(center>height*.3&&center<height*.5,`Intro center ${center}/${height}`);
  await page.getByRole('button',{name:'更多',exact:true}).click();
  await expect(page.getByRole('menuitem',{name:/语言/})).toBeVisible();
  await expect(page.getByRole('menuitem',{name:'界面皮肤',exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.evaluate(()=>window.emit('shake'));
  await expect(page.locator('h2')).toHaveText('正在发现附近咪友…');
  const style=await page.locator('.miyou-nearby-action').evaluate(el=>({background:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderWidth,height:el.getBoundingClientRect().height}));
  assert.equal(style.background,'rgba(0, 0, 0, 0)');assert.equal(style.border,'0px');assert(style.height>=44);
  await page.evaluate(()=>document.activeElement?.blur());
  await page.screenshot({path:`${out}/${width}-finding.png`});
  await page.getByRole('button',{name:'停止查找',exact:true}).click();
 }
 const png=await page.evaluate(async()=>{
  const {createMiyouInviteCard}=await import('/src/services/miyouInvite.ts');
  const blob=await createMiyouInviteCard('NAVA-TEST-CODE',true);
  const bitmap=await createImageBitmap(blob);
  if(blob.type!=='image/png'||bitmap.width!==1080||bitmap.height!==1080)throw Error('Invalid share card');
  return Array.from(new Uint8Array(await blob.arrayBuffer()));
 });
 await writeFile(`${out}/invite-card.png`,Buffer.from(png));
 const share=await page.evaluate(async()=>{
  window.enableNativeShare();
  const {shareMiyouInvite}=await import('/src/services/miyouInvite.ts');
  await shareMiyouInvite('NAVA-TEST-CODE',true);
  return {options:window.shareOptions,written:window.shareWritten,cleaned:window.shareCleaned};
 });
 assert.deepEqual(share.options,{title:'咪友空间',files:['file:///cache/invite.png']});
 assert.equal(share.written,true);assert.equal(share.cleaned,true);
 await writeFile(`${out}/receipt.json`,JSON.stringify({passed:true,nativeRadio:'mocked',roleChanges:'isolated SQL',layouts:5,shareCard:'PNG 1080x1080; WeChat delivery not device-tested'},null,2));
 assert.deepEqual(errors,[]);
 console.log('Nearby: shake, discovery, refusal retry, background/resume, explicit invitation and cleanup passed. Native radio mocked.');
} finally {await browser.close();await server.close();await db.close();}
