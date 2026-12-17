import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';

const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/voice-caption-scroll';
await mkdir(output, { recursive: true });
const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;background:#dcf0f6;font-family:system-ui}#root{height:100dvh;padding-top:54px;container-type:size}</style></head><body><div id="root"></div><script type="module">
import React from 'react'; import {createRoot} from 'react-dom/client';
import Voice from '/src/features/chat/AiVoiceCallPage.tsx';
import {LocaleProvider} from '/src/i18n.tsx';
import '/src/styles/global.css'; import '/src/styles/product-ui.css'; import '/src/styles/shared-overlays.css'; import '/src/styles/app-skins.css'; import '/src/styles/apple-motion.css'; import '/src/styles/mobile-viewport.css';
const root=createRoot(document.getElementById('root'));
window.turns=Array.from({length:20},(_,i)=>({id:String(i),role:i%2?'assistant':'user',text:'这是一条用来验证自动滚动和历史阅读的消息 '+i}));
window.renderVoice=()=>root.render(React.createElement(LocaleProvider,null,React.createElement(Voice,{locale:'zh',phase:'speaking',transcript:'',turns:[...window.turns],error:null,muted:false,speechEnabled:false,onToggleMicrophone:()=>{},onClearTranscript:()=>{},onRetry:()=>{},onEnd:()=>{}})));
window.addVoiceText=()=>{window.turns.push({id:crypto.randomUUID(),role:'assistant',text:'新回复继续生成 读历史时不应该跳走'});window.renderVoice()};window.renderVoice();
</script></body></html>`;
const server = await createServer({ server: { host: '127.0.0.1', port: 5329, strictPort: true }, logLevel: 'silent', plugins: [{ name: 'voice-test-fixture', configureServer(server) {
  server.middlewares.use('/voice-audit', async (request, response, next) => {
    if (request.url?.includes('html-proxy')) return next();
    try { response.setHeader('Content-Type', 'text/html'); response.end(await server.transformIndexHtml('/voice-audit', html)); }
    catch (error) { next(error); }
  });
} }] });
await server.listen();
const results = [];
try {
  for (const [engine, type] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await type.launch();
    try {
      for (const [width, height] of [[360,740],[375,812],[390,844],[430,932]]) {
        const page = await browser.newPage({ viewport: {width,height}, isMobile:true, hasTouch:true });
        page.on('pageerror', error=>console.error(error.message));
        await page.goto('http://127.0.0.1:5329/voice-audit');
        const list = page.locator('.voice-call-transcript');
        await expect(list).toBeVisible();
        const gap = () => list.evaluate(node => node.scrollHeight-node.scrollTop-node.clientHeight);
        await expect.poll(gap).toBeLessThan(2);
        for(let i=0;i<8;i++) { await page.evaluate(()=>window.addVoiceText()); await expect.poll(gap).toBeLessThan(2); }
        await list.evaluate(node=>{node.scrollTop=0;node.dispatchEvent(new Event('scroll'));});
        await page.evaluate(()=>window.addVoiceText());
        await expect(page.locator('.voice-call-bubble')).toHaveCount(29);
        assert.equal(await list.evaluate(node=>node.scrollTop),0,'new text stole user history scroll');
        await list.evaluate(node=>{node.scrollTop=node.scrollHeight;node.dispatchEvent(new Event('scroll'));});
        await page.evaluate(()=>window.addVoiceText());
        await expect.poll(gap).toBeLessThan(2);
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
        assert.equal(overflow,false);
        await page.screenshot({path:`${output}/${engine}-${width}.png`});
        results.push({engine,width,height,followLatest:true,historyPreserved:true,resumeFollowing:true});
        await page.close();
      }
    } finally { await browser.close(); }
  }
  await writeFile(`${output}/report.json`,JSON.stringify({passed:true,fixture:'actual Voice component; simulated 54px safe top; no real microphone or provider',results},null,2));
  console.log(`Voice caption scrolling passed ${results.length} browser/viewport cases.`);
} finally { await server.close(); }
