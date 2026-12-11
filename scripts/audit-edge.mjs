// Local audit via existing Windows Edge; requires explicit host executable authorization.
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { resolve, dirname, join } from 'node:path';

export function collectErrors(events) {
 return events.filter(e=>e.method==='Runtime.exceptionThrown'||(e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')||(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||(e.method==='Network.responseReceived'&&e.params.response.status>=400));
}
function localSocket(value) {
 const uri=new URL(value);
 if(uri.protocol!=='ws:' || !['localhost','127.0.0.1'].includes(uri.hostname) || !/^\/devtools\/page\/[a-zA-Z0-9_-]+$/.test(uri.pathname) || uri.username || uri.password || uri.search || uri.hash) throw Error('Unsafe local DevTools page socket');
 return uri.href;
}
async function main() {
const out = process.env.AUDIT_OUTPUT || 'evidence/phase2'; mkdirSync(out,{recursive:true});
const curl='/mnt/c/Windows/System32/curl.exe';
const target=JSON.parse(execFileSync(curl,['-sf','--max-time','5','-X','PUT','http://localhost:9223/json/new?about:blank'],{encoding:'utf8'}));
const socket=localSocket(target.webSocketDebuggerUrl);
const bridge=join(dirname(fileURLToPath(import.meta.url)),'edge-cdp-bridge.ps1');
const windowsBridge=execFileSync('wslpath',['-w',bridge],{encoding:'utf8'}).trim();
const ps=spawn('/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',['-NoProfile','-NonInteractive','-File',windowsBridge,'-SocketUrl',socket],{stdio:['pipe','pipe','pipe']});
ps.stderr.on('data',data=>process.stderr.write(data));
const lines=createInterface({input:ps.stdout}); const waiting=[]; let ready;
const connected=new Promise((resolve,reject)=>{ready=resolve;ps.once('exit',c=>{if(c)reject(new Error('PowerShell exit '+c));});});
const events=[];
lines.on('line',line=>{if(line==='READY')return ready();try{const value=JSON.parse(line);events.push(...(value.events||[]));waiting.shift()?.(value.response);}catch(error){console.error(line.slice(0,300));}});
let id=0;
async function cdp(method,params={}) {const response=await Promise.race([new Promise(resolve=>{waiting.push(resolve);ps.stdin.write(JSON.stringify({id:++id,method,params})+'\n');}),new Promise((_,reject)=>{const t=setTimeout(()=>reject(new Error('CDP timeout: '+method)),20000);t.unref();})]);if(response.error)throw Error(JSON.stringify(response.error));return response.result;}
async function evaluate(expression) {const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
try {
 await connected;
 const commandLine=(await cdp('Browser.getBrowserCommandLine')).arguments;
 const profile=commandLine.find(a=>a.startsWith('--user-data-dir='))?.slice('--user-data-dir='.length);
 if (!commandLine.includes('--enable-automation') || !profile || !(/^(?:[a-z]:\\[^\r\n]*\\(?:Temp|tmp)\\edge-audit-[^\\]+|\\\\wsl(?:\.localhost|\$)\\[^\\]+\\tmp\\edge-audit-[^\\]+)$/i.test(profile))) throw Error('Audit requires an isolated temporary Edge profile with --enable-automation');
 await cdp('Runtime.enable');await cdp('Log.enable');await cdp('Network.enable');await cdp('Page.enable');await cdp('Performance.enable');
 await cdp('Page.navigate',{url:'http://localhost:4173/'});
 await evaluate(`new Promise(resolve=>{if(document.readyState==='complete' && document.querySelector('h1'))resolve(true);else window.addEventListener('load',()=>resolve(true),{once:true});})`);
 const viewports=[[360,800],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]];
 const results=[];
 for(const [width,height] of viewports) {
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await evaluate(`new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
  const layout=await evaluate(`(()=>{const d=document.documentElement;return {width:innerWidth,height:innerHeight,scrollWidth:d.scrollWidth,scrollHeight:d.scrollHeight,overflow:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,class:e.className,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})).filter(e=>e.right>innerWidth+1&&e.left>=0).slice(0,15),h1:document.querySelector('h1').textContent,photo:document.querySelector('.portrait img').complete}})()`);
  const image=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:layout.scrollHeight,scale:1}});
  writeFileSync(`${out}/${width}x${height}-full.png`,Buffer.from(image.data,'base64'));results.push(layout);
 }
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 const functional=await evaluate(`(async()=>{const result={};const menu=document.querySelector('#menu-toggle');menu.click();await new Promise(r=>requestAnimationFrame(r));result.menuExpanded=menu.getAttribute('aria-expanded');result.menuVisible=getComputedStyle(document.querySelector('#main-navigation')).display;const links=[...document.querySelectorAll('#main-navigation a')];links.find(e=>e.hash==='#projects').click();await new Promise(r=>setTimeout(r,800));result.menuClosed=menu.getAttribute('aria-expanded');result.projectsReached=Math.abs(document.querySelector('#projects').getBoundingClientRect().top)<200;result.active=document.querySelector('#main-navigation [aria-current]')?.textContent;const details=document.querySelector('#projects details');details.querySelector('summary').click();result.detailsOpen=details.open;const submit=document.querySelector('form button[type=submit]');submit.click();await new Promise(r=>setTimeout(r,50));result.validationErrors=document.querySelectorAll('.field .error').length;result.cvDisabled=document.querySelector('button[aria-describedby="cv-note"]').disabled;result.external=[...document.querySelectorAll('a[href^="https:"]')].map(e=>({href:e.href,rel:e.rel}));result.landmarks={main:document.querySelectorAll('main').length,h1:document.querySelectorAll('h1').length,alt:[...document.images].every(i=>i.hasAttribute('alt')),labels:[...document.querySelectorAll('input,textarea')].every(e=>!!document.querySelector('label[for="'+e.id+'"]'))};return result;})()`);
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 functional.reducedMotion=await evaluate(`({matches:matchMedia('(prefers-reduced-motion:reduce)').matches,scroll:getComputedStyle(document.documentElement).scrollBehavior})`);
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 functional.keyboardFocus=await evaluate(`({tag:document.activeElement.tagName,id:document.activeElement.id,outline:getComputedStyle(document.activeElement).outlineStyle})`);
 // Real keyboard events, including Shift+Tab and native details activation.
 await evaluate(`document.querySelector('.skip-link').focus()`);
 functional.tabOrder=[];
 for(let i=0;i<10;i++) {
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  functional.tabOrder.push(await evaluate(`({tag:document.activeElement.tagName,id:document.activeElement.id,text:document.activeElement.textContent.trim().slice(0,50),visible:document.activeElement.getBoundingClientRect().width>0,outline:getComputedStyle(document.activeElement).outlineStyle})`));
 }
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
 functional.shiftTab=await evaluate(`document.activeElement.textContent.trim().slice(0,50)`);
 await evaluate(`document.querySelector('#menu-toggle').click();document.querySelector('#main-navigation a').focus()`);
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 functional.escape=await evaluate(`({expanded:document.querySelector('#menu-toggle').getAttribute('aria-expanded'),focus:document.activeElement.id})`);
 await evaluate(`document.querySelector('#projects summary').focus()`);
 const detailsBefore=await evaluate(`document.querySelector('#projects details').open`);
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 functional.detailsKeyboard=await evaluate(`document.querySelector('#projects details').open`)!==detailsBefore;
 functional.navigation=[];
 for(const section of ['hero','about','experience','projects','skills','contact']) {
  await evaluate(`(()=>{const menu=document.querySelector('#menu-toggle');if(getComputedStyle(menu).display!=='none' && menu.getAttribute('aria-expanded')!=='true')menu.click();const link=document.querySelector('#main-navigation a[href="#${section}"]');if(!link || !link.getClientRects().length)throw Error('Navigation link not visible: ${section}');link.focus();})()`);
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await evaluate(`new Promise(r=>setTimeout(r,80))`);
  functional.navigation.push(await evaluate(`({section:'${section}',top:document.querySelector('#${section}').getBoundingClientRect().top,active:document.querySelector('#main-navigation [aria-current]')?.getAttribute('href')})`));
 }
 // 200% desktop reflow equivalent: half the CSS viewport. This is not toolbar zoom.
 await cdp('Emulation.setDeviceMetricsOverride',{width:720,height:450,deviceScaleFactor:2,mobile:false});
 await evaluate(`window.scrollTo(0,0);new Promise(r=>requestAnimationFrame(r))`);
 functional.zoom200Equivalent=await evaluate(`({cssWidth:innerWidth,scrollWidth:document.documentElement.scrollWidth,devicePixelRatio,description:'200% desktop CSS reflow equivalent, not native browser toolbar zoom'})`);
 const zoom=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(`${out}/zoom200-equivalent.png`,Buffer.from(zoom.data,'base64'));
 functional.performance=await cdp('Performance.getMetrics');
 functional.resources=await evaluate(`performance.getEntriesByType('resource').map(e=>({name:e.name.split('/').pop(),size:e.transferSize,duration:e.duration}))`);
 const errors=collectErrors(events);
 writeFileSync(`${out}/browser-results.json`,JSON.stringify({browser:target.type,viewports:results,functional,errors,events:events.filter(e=>e.method==='Network.loadingFailed')},null,2));
 console.log(JSON.stringify({viewports:results.map(r=>({width:r.width,scrollWidth:r.scrollWidth,height:r.scrollHeight})),functional,errors},null,2));
 await cdp('Page.close');
} finally {ps.stdin.end();}
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) main().catch(error=>{ console.error(error); process.exitCode=1; });
