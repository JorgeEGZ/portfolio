/* Runs in isolated Edge's own local audit page. No PowerShell or page-injected CDP bridge. */
(async () => {
 const {mode,url,socket,phase = 'all'} = window.AUDIT;
 const records = {mode,url,phase,status:'INCONCLUSIVE',viewports:[],functional:{},stages:[],errors:[],resources:[],performance:null};
 let ws, session, next = 0, target;
 const pending = new Map();
 const emit = (label, error) => {records.errors.push({source:label,message:String(error).slice(0,1000)});};
 async function post(name, body, type) {
  const response = await fetch('/evidence/' + name,{method:'POST',headers:{'Content-Type':type},body});
  if (!response.ok) throw Error('Evidence write failed: ' + name + ' HTTP ' + response.status);
 }
 function command(method, params = {}, scoped = true) {
  return new Promise((resolve,reject) => {
   const id = ++next, timeout = setTimeout(() => {pending.delete(id); reject(Error('CDP timeout ' + method));},8000);
   pending.set(id,{resolve,reject,timeout});
   ws.send(JSON.stringify({id,method,params,...(scoped && session ? {sessionId:session} : {})}));
  });
 }
 async function evaluate(expression) {
  const response = await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if (response.exceptionDetails) throw Error('Evaluation failed: ' + JSON.stringify(response.exceptionDetails).slice(0,500));
  return response.result?.value;
 }
 const pause = ms => new Promise(resolve => setTimeout(resolve,ms));
 async function screenshot(name, full = false) {
  const metrics = await command('Page.getLayoutMetrics');
  const content = metrics.cssContentSize || metrics.contentSize;
  const visual = metrics.cssVisualViewport || metrics.visualViewport;
  const width = Math.min(4096,Math.ceil(visual.clientWidth)), height = Math.min(16000,Math.ceil(full ? content.height : visual.clientHeight));
  if (!(width > 0 && height > 0)) throw Error('Invalid capture bounds');
  const result = await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:full,...(full ? {clip:{x:0,y:0,width,height,scale:1}} : {})});
  const binary = Uint8Array.from(atob(result.data),x => x.charCodeAt(0));
  await post(name,binary,'image/png');
  return {width,height,clipped:full && content.height > height};
 }
 async function key(key,code,vk,modifiers = 0) {
  for (const type of ['keyDown','keyUp']) await command('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,modifiers,...(type==='keyDown' && key==='Enter' ? {text:'\r',unmodifiedText:'\r'} : {})});
 }
 try {
  if (!/^ws:\/\/(?:127\.0\.0\.1|localhost):\d+\/devtools\/browser\/[\w-]+$/.test(socket)) throw Error('Unsafe socket');
  ws = new WebSocket(socket);
  await new Promise((resolve,reject) => {ws.onopen = resolve; ws.onerror = () => reject(Error('Local DevTools connection refused'));});
  ws.onmessage = ({data}) => {
   let message; try {message = JSON.parse(data);} catch {return;}
   if (message.id) {
    const job = pending.get(message.id); if (!job) return;
    pending.delete(message.id);clearTimeout(job.timeout);
    return message.error ? job.reject(Error(JSON.stringify(message.error))) : job.resolve(message.result || {});
   }
   if (message.sessionId !== session) return;
   const p = message.params || {};
   if (message.method === 'Runtime.exceptionThrown' || message.method === 'Runtime.consoleAPICalled' && p.type === 'error' || message.method === 'Log.entryAdded' && p.entry?.level === 'error' || message.method === 'Network.responseReceived' && p.response?.status >= 400 || message.method === 'Network.loadingFailed') {
    records.errors.push({method:message.method,detail:JSON.stringify(p).slice(0,1500)});
   }
  };
  // Verify command line before creating or navigating ANY audit target.
  const args = (await command('Browser.getBrowserCommandLine',{},false)).arguments || [];
  const profile = args.find(a => a.startsWith('--user-data-dir='))?.slice(16);
  if (!args.includes('--enable-automation') || !profile || !/^\\\\wsl(?:\.localhost|\$)\\[^\\]+\\(?:tmp|var\\tmp)\\edge-command-audit-[\w-]+$/i.test(profile) || !args.includes('--remote-debugging-port=0') || !args.includes('--remote-allow-origins=http://localhost:4174')) throw Error('Unverified isolated automation profile');
  records.browser = {automation:true,isolatedProfile:true};
  target = (await command('Target.createTarget',{url:'about:blank'},false)).targetId;
  session = (await command('Target.attachToTarget',{targetId:target,flatten:true},false)).sessionId;
  for (const domain of ['Page','Runtime','Network','Log','Performance']) await command(domain+'.enable');
  // Focus and emulate motion before loading: initial Angular listeners read this media state.
  await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await command('Emulation.setFocusEmulationEnabled',{enabled:true});
  await command('Page.bringToFront');
  await command('Page.navigate',{url});
  await evaluate(`new Promise((resolve,reject)=>{if(document.readyState==='complete')resolve(true);else window.addEventListener('load',()=>resolve(true),{once:true});setTimeout(()=>reject(Error('load timeout')),10000)})`);
  const frame = () => evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  // Public DOM only: no Angular model inspection, PDF body, or page-sized text dumps.
  const localeSnapshot = () => evaluate(`(()=>{
   const select=document.querySelector('#portfolio-language');
   const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
   const cv=document.querySelector('#hero .secondary-action a[download]');
   const form=document.querySelector('.contact-form');
   return {selectorCount:document.querySelectorAll('#portfolio-language').length,language:document.documentElement.lang,selected:select?.value??null,options:select?[...select.options].map(o=>({value:o.value,label:o.textContent.trim()})):[],selectorVisible:!!select?.getClientRects().length,selectorFocused:document.activeElement===select,
    headings:[...document.querySelectorAll('main > section h2')].map(e=>({section:e.closest('section[id]')?.id,text:e.textContent.trim().slice(0,160)})),sidebar:[...document.querySelectorAll('.rail-nav a')].map(e=>e.textContent.trim().slice(0,100)),tagline:document.querySelector('#hero .specialties')?.textContent.trim().slice(0,180),callout:{text:document.querySelector('.rail-end')?.textContent.trim().slice(0,180),rect:rect(document.querySelector('.rail-end')),prompt:document.querySelector('.rail-end .rail-prompt')?.textContent.trim()},
    cv:cv?{href:cv.getAttribute('href'),download:cv.getAttribute('download'),enabled:!cv.hasAttribute('disabled')&&cv.getAttribute('aria-disabled')!=='true',nativeAnchor:cv.tagName==='A',targetHash:cv.hash||'',pointer:getComputedStyle(cv).pointerEvents,focused:document.activeElement===cv}:null,
    metadata:{title:document.title,description:document.querySelector('meta[name="description"]')?.content??null,ogLocale:document.querySelector('meta[property="og:locale"]')?.content??null},hash:location.hash,
    form:form?{values:[...form.querySelectorAll('input,textarea')].map(e=>({id:e.id,value:e.value})),invalidIds:[...form.querySelectorAll('[aria-invalid="true"]')].map(e=>e.id),errors:[...form.querySelectorAll('.error')].map(e=>({id:e.id,text:e.textContent.trim()})),feedback:form.querySelector('[role="status"]')?.textContent.trim()??null}:null,
    disclosures:[...document.querySelectorAll('main details')].map((e,i)=>({section:e.closest('section[id]')?.id,index:i,open:e.open}))};
  })()`);
  async function localeKey(expected) {
   const before = await localeSnapshot();
   if (before.selectorCount !== 1 || before.selected !== (expected === 'es' ? 'en' : 'es') || before.language !== before.selected) throw Error('Locale transition precondition failed: ' + JSON.stringify({expected,count:before.selectorCount,selected:before.selected,language:before.language}));
   await evaluate(`document.querySelector('#portfolio-language').focus()`);
   const focused = await evaluate(`document.activeElement===document.querySelector('#portfolio-language')`);
   if (!focused) throw Error('Locale selector did not receive focus');
   await key(expected === 'es' ? 'ArrowDown' : 'ArrowUp',expected === 'es' ? 'ArrowDown' : 'ArrowUp',expected === 'es' ? 40 : 38);
   await frame();
   const after = await localeSnapshot();
   if (after.selectorCount !== 1 || after.selected !== expected || after.language !== expected) throw Error('Trusted locale transition failed: ' + JSON.stringify({expected,selected:after.selected,language:after.language}));
   return {focused,key:expected === 'es' ? 'ArrowDown' : 'ArrowUp',snapshot:after};
  }
  records.initialEnvironment = await evaluate(`({hasFocus:document.hasFocus(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,noPreference:matchMedia('(prefers-reduced-motion: no-preference)').matches,active:document.activeElement?.tagName})`);
  const stage = label => evaluate(`(()=>{const role=document.querySelector('.role span[appTypewriter]');const box=role?.getBoundingClientRect();return {stage:${JSON.stringify(label)},hasFocus:document.hasFocus(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,roleText:role?.textContent||null,roleBounds:box?{x:box.x,y:box.y,width:box.width,height:box.height}:null,heading:document.querySelector('h1')?.textContent,animations:document.getAnimations().slice(0,80).map(a=>({state:a.playState,time:a.currentTime}))}})()`);
  if (mode === 'portfolio') {
   await frame();
   records.locale = {initial:await localeSnapshot()};
   if (records.locale.initial.selectorCount !== 1 || records.locale.initial.selected !== 'en' || records.locale.initial.language !== 'en') throw Error('Initial English locale or unique selector missing');
  }
  if (mode === 'portfolio' && phase !== 'functional') {
   // Same viewport proportions as the supplied definitive reference image.
   await command('Emulation.setDeviceMetricsOverride',{width:1212,height:1297,deviceScaleFactor:1,mobile:false});
   records.referenceViewport = {width:1212,height:1297,capture:'portfolio-hero-later.png'};
   await frame();
   records.stages.push(await stage('entry-observed'));
   await screenshot('portfolio-hero-early.png');
   await pause(900);
   records.stages.push(await stage('entry-after-900ms'));
   await screenshot('portfolio-hero-later.png');
   records.referenceViewport.sections = await evaluate(`Array.from(document.querySelectorAll('main > section'),e=>{const r=e.getBoundingClientRect();return {id:e.id,top:r.top,bottom:r.bottom,height:r.height}})`);
   await pause(900);
   records.stages.push(await stage('entry-after-1800ms'));
  }
  const viewports = phase === 'functional' ? [] : [[360,800],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]];
  for (const [width,height] of viewports) {
   await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
   await frame();
   let reveal = null;
   if (mode === 'portfolio') {
    reveal = await evaluate(`(async()=>{const nodes=[...document.querySelectorAll('[appReveal]')];const previous=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior='auto';try{for(const node of nodes){node.scrollIntoView({behavior:'instant',block:'center'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}await new Promise(r=>setTimeout(r,160));return {total:nodes.length,revealed:nodes.filter(e=>e.classList.contains('has-revealed')).length,inView:nodes.filter(e=>e.classList.contains('is-in-view')).length};}finally{window.scrollTo({top:0,behavior:'instant'});document.documentElement.style.scrollBehavior=previous;}})()`);
    await frame(); await pause(250);
   }
   const layout = await evaluate(`(()=>{const box=e=>{const r=e.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height}};return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,title:document.title,heading:document.querySelector('h1')?.textContent?.trim()||null,heroHeight:document.querySelector('#hero')?.getBoundingClientRect().height,profileJson:document.querySelector('#hero .console')?.textContent.includes('PROFILE.JSON')||false,projectCards:[...document.querySelectorAll('#projects article.technical-file[data-project-id]')].map(e=>({id:e.dataset.projectId,title:e.querySelector('h3')?.textContent.trim(),box:box(e),open:e.querySelector('details').open,hardware:[...e.querySelectorAll('.hardware-tile')].map(t=>({text:t.textContent.trim(),box:box(t)})),chips:[...e.querySelectorAll('.file-meta .tags span')].map(t=>t.textContent.trim()),expandedVisible:!!e.querySelector('.expanded-project')?.getClientRects().length,diagramVisible:!!e.querySelector('.file-visual')?.getClientRects().length})),homelab:{featured:!!document.querySelector('#projects [data-project-id="homelab"].file-featured'),layers:[...document.querySelectorAll('#projects [data-project-id="homelab"] .diagram-layer')].map(e=>e.innerText.trim()),caption:document.querySelector('#projects .homelab-figure figcaption')?.innerText.trim()},skills:{preview:[...document.querySelectorAll('#skills .skills-grid .skill-row')].map(e=>e.querySelector('h3')?.innerText.trim()),groups:[...document.querySelectorAll('#skills .additional-groups section')].map(e=>e.querySelector('h3')?.innerText.trim())},capabilities:[...document.querySelectorAll('#capabilities .capability')].map(e=>({title:e.querySelector('h3')?.innerText.trim(),badge:e.querySelector('.category')?.innerText.trim()}))}})()`);
   const capture = await screenshot(`${mode}-${width}x${height}-full.png`,true);
   records.viewports.push({width,height,layout,capture,reveal,overflow:layout.scrollWidth > width});
   if (mode === 'portfolio' && (width === 390 || width === 1440)) {
    for (const id of ['experience','projects','education','contact']) {
     const position = await evaluate(`(()=>{const node=document.getElementById(${JSON.stringify(id)});if(!node)return null;node.scrollIntoView({behavior:'instant',block:'start'});return {top:node.getBoundingClientRect().top}})()`);
     if (position) {await frame(); await pause(750); records.stages.push({section:id,viewport:`${width}x${height}`,position,capture:await screenshot(`portfolio-${width}x${height}-${id}.png`)});}
     else records.stages.push({section:id,viewport:`${width}x${height}`,status:'INCONCLUSIVE',reason:'module missing'});
    }
   }
  }
  await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await evaluate(`window.scrollTo({top:0,behavior:'instant'})`);
  records.stages.push(await stage('after-viewports'));
  await pause(650);
  records.stages.push(await stage('after-additional-650ms'));
  if (mode === 'reference') {
   for (const section of ['about','stack','experience','capabilities','projects','credentials','contact']) {
    const match = await evaluate(`(()=>{const name=${JSON.stringify(section)};const node=document.getElementById(name)||[...document.querySelectorAll('section,[id]')].find(e=>e.id.toLowerCase().includes(name));if(!node)return null;node.scrollIntoView({behavior:'instant',block:'start'});return {id:node.id,text:node.textContent.trim().slice(0,350),top:node.getBoundingClientRect().top}})()`);
    if (match) {await pause(800); records.stages.push({section,...match,capture:await screenshot(`reference-${section}.png`)});}
    else records.stages.push({section,status:'INCONCLUSIVE',reason:'anchor not found'});
   }
  } else if (phase !== 'visual') {
   await evaluate(`document.querySelector('#hero .secondary-action a[download]')?.focus()`);
   records.locale.cvFocus = (await localeSnapshot()).cv;
   if (!records.locale.cvFocus?.focused || !records.locale.cvFocus.enabled || !records.locale.cvFocus.nativeAnchor) throw Error('Enabled CV anchor cannot receive focus');
   records.locale.toSpanish = await localeKey('es');
   records.functional.svgPaths = await evaluate(`(()=>{const paths=[...document.querySelectorAll('svg path[d]')],invalid=[];for(const p of paths){try{new Path2D(p.getAttribute('d'))}catch(e){invalid.push({path:p.getAttribute('d'),error:String(e)})}}return {total:paths.length,invalid}})()`);
   records.functional.landmarks = await evaluate(`({main:document.querySelectorAll('main').length,h1:document.querySelectorAll('h1').length,role:document.querySelector('h1')?.textContent,labels:[...document.querySelectorAll('input,textarea')].map(e=>({id:e.id,label:!!document.querySelector('label[for="'+e.id+'"]')}))})`);
   const menuState = () => evaluate(`(()=>{const e=document.querySelector('#menu-toggle');return e?{visible:!!e.getClientRects().length,expanded:e.getAttribute('aria-expanded'),focus:document.activeElement===e,hasFocus:document.hasFocus(),active:document.activeElement?.outerHTML?.slice(0,220),menuPresent:!!document.querySelector('#main-navigation')}:null})()`);
   records.functional.menu = {before:await menuState()};
   if (records.functional.menu.before?.visible) {
    await evaluate(`document.querySelector('#menu-toggle').focus()`);
    records.functional.menu.beforeEnter = await menuState();
    await key('Enter','Enter',13); await frame(); await pause(100);
    records.functional.menu.afterEnter = await menuState();
    if (records.functional.menu.afterEnter?.expanded === 'true') {
     await key('Escape','Escape',27); await frame(); await pause(100);
     records.functional.menu.afterEscape = await menuState();
    } else records.functional.menu.afterEscape = {status:'INCONCLUSIVE',reason:'menu did not expand with trusted Enter'};
   }
   records.functional.navigation = [];
   for (const id of ['hero','about','experience','projects','education','skills','capabilities','contact']) {
    let found = await evaluate(`(()=>{const id=${JSON.stringify(id)};const links=[...document.querySelectorAll('a[href="#'+id+'"]')];const a=links.find(e=>e.getClientRects().length);return {id,visibleLink:!!a,menuExpanded:document.querySelector('#menu-toggle')?.getAttribute('aria-expanded')}})()`);
    if (!found.visibleLink && (await menuState())?.visible) {
     await evaluate(`document.querySelector('#menu-toggle').focus()`); await key('Enter','Enter',13); await frame(); await pause(100);
     found = await evaluate(`(()=>({id:${JSON.stringify(id)},visibleLink:[...document.querySelectorAll('a[href="#'+${JSON.stringify(id)}+'"]')].some(e=>e.getClientRects().length),menuExpanded:document.querySelector('#menu-toggle')?.getAttribute('aria-expanded'),hasFocus:document.hasFocus(),active:document.activeElement?.outerHTML?.slice(0,220)}))()`);
    }
    if (found.visibleLink) {
     Object.assign(found,await evaluate(`(()=>{const a=[...document.querySelectorAll('a[href="#'+${JSON.stringify(id)}+'"]')].find(e=>e.getClientRects().length);a.focus();return {focused:document.activeElement===a,hasFocus:document.hasFocus(),active:document.activeElement?.outerHTML?.slice(0,220)}})()`));
     await key('Enter','Enter',13); await frame(); await pause(650);
     Object.assign(found,await evaluate(`({expectedHash:${JSON.stringify('#'+id)},hash:location.hash,top:document.getElementById(${JSON.stringify(id)})?.getBoundingClientRect().top??null,ariaCurrent:[...document.querySelectorAll('a[aria-current]')].map(e=>({href:e.getAttribute('href'),value:e.getAttribute('aria-current')})),menuExpanded:document.querySelector('#menu-toggle')?.getAttribute('aria-expanded'),hasFocus:document.hasFocus(),active:document.activeElement?.outerHTML?.slice(0,220)})`));
    } else found.status = 'INCONCLUSIVE';
    records.functional.navigation.push(found);
   }
   // Exercise header links explicitly as well as the plain anchors above:
   // layout-visible footer links are a distinct native-navigation path.
   records.functional.headerNavigation = [];
   for (const width of [1440,390]) {
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    for (const id of ['hero','about','experience','projects','education','skills','capabilities','contact']) {
     if (width === 390) {
      await evaluate(`document.querySelector('#menu-toggle').focus()`);
      await key('Enter','Enter',13); await frame();
     }
     const selector = (width === 390 ? '#main-navigation' : '.rail-nav') + ' a[href="#'+id+'"]';
     await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);
     await key('Enter','Enter',13); await frame(); await pause(650);
     records.functional.headerNavigation.push(await evaluate(`({width:${width},id:${JSON.stringify(id)},hash:location.hash,ariaCurrent:[...document.querySelectorAll('a[aria-current="location"]')].map(a=>a.getAttribute('href')),menuExpanded:document.querySelector('#menu-toggle')?.getAttribute('aria-expanded')})`));
    }
   }
   records.functional.experienceDisclosures = [];
   for (let index=0; index<3; index++) {
    const before=await evaluate(`(()=>{const d=document.querySelectorAll('#experience details')[${index}],s=d?.querySelector('summary');if(!s)return {index:${index},status:'MISSING'};s.scrollIntoView({behavior:'instant',block:'center'});s.focus();return {index:${index},before:d.open,focused:document.activeElement===s,visibleLabel:s.textContent.trim(),accessibleLabel:s.getAttribute('aria-label')}})()`);
    if(before.focused){await key('Enter','Enter',13);await frame();Object.assign(before,await evaluate(`(()=>{const d=document.querySelectorAll('#experience details')[${index}];return {after:d.open,fullText:d.textContent.trim()}})()`));await key('Enter','Enter',13);await frame();before.closedAgain=await evaluate(`!document.querySelectorAll('#experience details')[${index}].open`);}
    records.functional.experienceDisclosures.push(before);
   }
   records.functional.collapsedPair = await evaluate(`(()=>({width:innerWidth,panels:['education','skills'].map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return {id,open:e.querySelector('details')?.open??null,height:r.height,top:r.top,alignSelf:getComputedStyle(e).alignSelf}})}))()`);
   records.functional.educationMobile = await evaluate(`(()=>{const e=document.querySelector('#education');return {cards:e.querySelectorAll('article').length,noDisclosure:!e.querySelector('details,summary,button'),text:e.innerText.trim()}})()`);
   records.functional.moduleOrder = await evaluate(`(()=>({main:[...document.querySelectorAll('main > section')].map(e=>({id:e.id,label:e.querySelector('.module-label')?.textContent.trim()||null})),desktop:[...document.querySelectorAll('.rail-nav a')].map(a=>a.getAttribute('href'))}))()`);
   records.functional.supplementalDisclosures = [];
   await evaluate(`document.querySelector('#menu-toggle')?.click()`);
   records.functional.mobileSidebar = await evaluate(`([...document.querySelectorAll('#main-navigation a')].map(a=>a.getAttribute('href')))`);
   await evaluate(`document.querySelector('#menu-toggle')?.click()`);
   for (const id of ['skills','capabilities']) {
    const before = await evaluate(`(()=>{const section=document.getElementById(${JSON.stringify(id)});const d=section?.querySelector('details');const s=d?.querySelector('summary');if(!s)return {id:${JSON.stringify(id)},status:'MISSING'};s.scrollIntoView({behavior:'instant',block:'center'});s.focus();return {id:${JSON.stringify(id)},before:d.open,focused:document.activeElement===s,heading:s.textContent.trim(),previewVisible:!!section.querySelector('.education-preview')?.getClientRects().length,sectionHeight:section.getBoundingClientRect().height}})()`);
    if(before.focused) {
     await key('Enter','Enter',13); await frame();
     Object.assign(before,await evaluate(`(()=>{const section=document.getElementById(${JSON.stringify(id)});const d=section.querySelector('details');return {after:d.open,expandedHeight:section.getBoundingClientRect().height,text:d.textContent.trim(),visibleLabel:d.querySelector('summary').innerText.trim(),previewVisible:!!section.querySelector('.education-preview')?.getClientRects().length}})()`));
     await key('Enter','Enter',13); await frame();
     before.restoredInitialState = await evaluate(`document.getElementById(${JSON.stringify(id)}).querySelector('details').open === ${before.before}`);
     before.closedAgain = await evaluate(`!document.getElementById(${JSON.stringify(id)}).querySelector('details').open`);
    }
    records.functional.supplementalDisclosures.push(before);
   }
   records.functional.details = await evaluate(`(()=>{const d=document.querySelector('#projects [data-project-id="homelab"] details');if(!d)return {status:'INCONCLUSIVE'};const s=d.querySelector('summary');s.scrollIntoView({behavior:'instant',block:'center'});s.focus();return {before:d.open,focused:document.activeElement===s,visible:!!s.getClientRects().length,hasFocus:document.hasFocus(),active:document.activeElement?.outerHTML?.slice(0,220)}})()`);
   if (records.functional.details.focused && records.functional.details.visible) {await key('Enter','Enter',13); await frame(); await pause(100); Object.assign(records.functional.details,await evaluate(`({after:document.querySelector('#projects [data-project-id="homelab"] details').open,hasFocus:document.hasFocus(),active:document.activeElement?.outerHTML?.slice(0,220)})`));}
   records.functional.hover = await evaluate(`(()=>{const e=document.querySelector('#projects article');if(!e)return null;e.scrollIntoView({behavior:'instant',block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:Math.max(0,Math.min(innerHeight-1,r.top+r.height/2)),before:{transform:getComputedStyle(e).transform,borderColor:getComputedStyle(e).borderColor}}})()`);
   if (records.functional.hover) {
    const {x,y} = records.functional.hover;
    await command('Input.dispatchMouseEvent',{type:'mouseMoved',x,y}); await pause(220);
    records.functional.hover.after = await evaluate(`(()=>{const e=document.querySelector('#projects article');return {hovered:e.matches(':hover'),transform:getComputedStyle(e).transform,borderColor:getComputedStyle(e).borderColor}})()`);
   }
   const projectMotion = `({classes:[...document.querySelectorAll('#projects article.technical-file[data-project-id]')].map(e=>({id:e.dataset.projectId,className:e.className})),animations:document.getAnimations().filter(a=>a.effect?.target?.closest?.('#projects')).map(a=>({state:a.playState,time:a.currentTime,target:a.effect.target.className?.toString().slice(0,100),name:a.animationName||null,pseudo:a.effect?.pseudoElement||null,duration:a.effect?.getTiming().duration,project:a.effect.target.closest('article')?.getAttribute('data-project-id')})),homelab:[...document.querySelectorAll('#projects [data-project-id="homelab"] .diagram-layer, #projects [data-project-id="homelab"] svg, #projects [data-project-id="homelab"] .diagram-heading')].map(e=>({className:e.className?.baseVal??e.className,animations:getComputedStyle(e).animationName,playState:getComputedStyle(e).animationPlayState,visible:!!e.getClientRects().length})),connectors:[...document.querySelectorAll('#projects [data-project-id="homelab"] .diagram-layer:not(:last-child)')].map(e=>{const s=getComputedStyle(e,'::after');const a=e.getAnimations({subtree:true}).find(a=>a.animationName?.includes('connector-flow')&&a.effect?.pseudoElement==='::after'&&a.effect?.target===e);return {content:s.content,name:s.animationName,playState:s.animationPlayState,pseudo:a?.effect?.pseudoElement||null,target:a?.effect?.target===e,state:a?.playState||null,time:a?.currentTime??null}})})`;
   async function projectDisclosure(id, open) {
    const current = await evaluate(`document.querySelector('#projects [data-project-id="${id}"] details').open`);
    if (current === open) return;
    await evaluate(`document.querySelector('#projects [data-project-id="${id}"] summary').focus()`);
    await key('Enter','Enter',13); await frame();
    if (await evaluate(`document.querySelector('#projects [data-project-id="${id}"] details').open`) !== open) throw Error('Native project disclosure failed: ' + id);
   }
   records.functional.projectMotion = {onscreen:await evaluate(projectMotion)};
   await evaluate(`document.querySelector('#hero').scrollIntoView({behavior:'instant'})`); await pause(150);
   records.functional.projectMotion.offscreen = await evaluate(projectMotion);
   await command('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
   records.functional.projectMotion.desktop = {};
   await evaluate(`document.querySelector('#projects [data-project-id="homelab"] .homelab-figure').scrollIntoView({behavior:'instant',block:'center'})`);
   await frame();
   records.functional.projectMotion.desktop.homelab = await evaluate(projectMotion);
   await frame();
   records.functional.projectMotion.desktop.homelab.nextFrame = await evaluate(projectMotion);
   const normalConnectors = records.functional.projectMotion.desktop.homelab.connectors;
   const advancedConnectors = records.functional.projectMotion.desktop.homelab.nextFrame.connectors;
   if (normalConnectors.length !== 8 || advancedConnectors.length !== normalConnectors.length || !normalConnectors.every((c,i)=>c.content!=='none'&&c.name.includes('connector-flow')&&c.playState==='running'&&c.pseudo==='::after'&&c.target&&c.state==='running'&&typeof c.time==='number'&&advancedConnectors[i].time>c.time)) throw Error('Homelab conceptual connector flow missing or not advancing in-view on desktop');
   for (const name of ['habitflow','shell']) {
    await projectDisclosure(name,true);
    await evaluate(`document.querySelector('#projects [data-project-id="${name}"] .file-visual').scrollIntoView({behavior:'instant',block:'center'})`);
    await pause(80);
    records.functional.projectMotion.desktop[name] = await evaluate(projectMotion);
    await pause(700);
    records.functional.projectMotion.desktop[name].settled = await evaluate(projectMotion);
    await screenshot(`portfolio-${name}-active.png`);
    await projectDisclosure(name,false);
   }
   records.functional.projectFlow = [];
   const projectLayout = () => evaluate(`(()=>[...document.querySelectorAll('#projects article.technical-file[data-project-id]')].map(card=>{const d=card.querySelector('details'),r=card.getBoundingClientRect(),grid=d.querySelector('.detail-grid'),p=grid?.querySelector('p');return {id:card.dataset.projectId,title:card.querySelector('h3')?.innerText.trim(),code:card.querySelector('.file-index')?.innerText.trim(),featured:card.classList.contains('file-featured'),open:d.open,summary:d.querySelector('summary').innerText.trim(),height:r.height,width:r.width,x:r.x,y:r.y,columns:grid?getComputedStyle(grid).gridTemplateColumns:null,fontSize:p?getComputedStyle(p).fontSize:null,fileStateText:card.querySelector('.file-state')?.textContent.trim()??null,detailsText:d.textContent.trim(),blocks:d.open&&grid?[...grid.children].map(e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,bottom:b.bottom,width:b.width}}):[]}}))()`);
   // Only read the DOM to reset an already-open disclosure; all three user open/close actions use trusted keys.
   await evaluate(`document.querySelectorAll('#projects article.technical-file[data-project-id] details').forEach(d=>d.open=false)`);
   for (const id of ['homelab','shell','habitflow']) {
    const before = await projectLayout();
    const focused = await evaluate(`(()=>{const s=document.querySelector('#projects [data-project-id="${id}"] summary');s.scrollIntoView({behavior:'instant',block:'start'});s.focus();return document.activeElement===s})()`);
    if (!focused) throw Error('Project summary cannot receive focus: ' + id);
    await key('Enter','Enter',13); await frame();
    const after = await projectLayout();
    await key('Enter','Enter',13); await frame();
    const restored = await projectLayout();
    records.functional.projectFlow.push({id,focused,before,after,restored,siblingsClosed:after.filter(c=>c.id!==id).every(c=>!c.open),siblingHeightsUnchanged:after.filter(c=>c.id!==id).every(c=>Math.abs(c.height-before.find(b=>b.id===c.id).height)<2)});
   }
   records.functional.homelab = await evaluate(`(()=>{const cards=[...document.querySelectorAll('#projects article.technical-file[data-project-id]')],card=cards.find(e=>e.dataset.projectId==='homelab');if(!card)return {status:'MISSING'};const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};const detail=card.querySelector('.homelab-details'),figure=card.querySelector('.homelab-figure');const list=selector=>[...card.querySelectorAll(selector)].map(e=>e.textContent.trim());const links=[...card.querySelectorAll('a[href]')].map(e=>e.getAttribute('href'));const text=card.textContent;return {orderedIds:cards.map(e=>e.dataset.projectId),titles:cards.map(e=>e.querySelector('h3')?.innerText.trim()),codes:cards.map(e=>e.querySelector('.file-index')?.innerText.trim()),featuredBox:box(card),cardBoxes:cards.map(e=>({id:e.dataset.projectId,box:box(e)})),state:card.querySelector('.file-state')?.innerText.trim(),date:detail?.querySelector('p strong')?.parentElement?.textContent.trim(),subtitle:card.querySelector('.file-type')?.innerText.trim(),description:card.querySelector('.file-description')?.innerText.trim(),summary:card.querySelector('summary')?.innerText.trim(),aria:{figure:figure?.getAttribute('aria-label'),card:card.getAttribute('aria-labelledby'),details:card.querySelector('details')?.open},diagram:{heading:figure?.querySelector('.diagram-heading')?.textContent.trim(),caption:figure?.querySelector('figcaption')?.textContent.trim(),layers:list('.diagram-layer')},cardTech:list('.file-meta .tags span'),overview:list('.homelab-overview p'),hardware:list('.hardware-list div'),components:list('.homelab-details > .component-list:not(.detail-cards) > section'),features:list('.key-features li'),planned:list('.planned-work li'),plannedHeading:card.querySelector('.planned-work h5')?.textContent.trim(),projectLinks:links,privateLinks:links.filter(h=>!h.startsWith('#')&&!h.startsWith('/assets/')&&!h.startsWith('assets/')),ipv4:(text.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g)||[]),internalDomains:(text.match(/\\b[\\w-]+\\.(?:internal|local|lan)\\b/gi)||[]),credentialLabels:(text.match(/(?:password|contraseña|secret|token|api[_ -]?key)\\s*[:=]\\s*\\S+/gi)||[]),privatePaths:(text.match(/(?:\\/home\\/|\\/etc\\/|\\/var\\/|[A-Z]:\\\\Users\\\\)\\S+/g)||[]),enterpriseCards:cards.filter(e=>/enterprise|empresarial/i.test(e.className)).length,filterControls:document.querySelectorAll('#projects select,#projects input[type="checkbox"],#projects input[type="radio"]').length}})()`);
   records.functional.homelab.disclosures = records.functional.projectFlow.map(({id,focused,before,after,restored,siblingsClosed,siblingHeightsUnchanged})=>({id,focused,opened:after.find(c=>c.id===id)?.open,closed:!restored.find(c=>c.id===id)?.open,siblingsClosed,siblingHeightsUnchanged,beforeHeight:before.find(c=>c.id===id)?.height,openHeight:after.find(c=>c.id===id)?.height,restoredHeight:restored.find(c=>c.id===id)?.height}));
   const lab = records.functional.homelab;
   if (JSON.stringify(lab.orderedIds)!==JSON.stringify(['homelab','shell','habitflow']) || lab.titles[0]!=='Homelab Infrastructure' || lab.codes[0]!=='PRJ_001' || !lab.cardBoxes.every(c=>c.box.width>0&&c.box.height>0) || !lab.featuredBox.width || lab.diagram.layers.length!==9 || lab.cardTech.length!==7 || lab.hardware.length!==8 || lab.components.length!==8 || lab.features.length!==13 || lab.planned.length!==6 || !lab.state || !lab.date || !lab.diagram.heading || !lab.diagram.caption || !lab.aria.figure || lab.projectLinks.length || lab.ipv4.length || lab.internalDomains.length || lab.credentialLabels.length || lab.privatePaths.length || lab.enterpriseCards || lab.filterControls || !lab.disclosures.every(d=>d.focused&&d.opened&&d.closed&&d.siblingsClosed&&d.siblingHeightsUnchanged)) throw Error('Homelab project public DOM or three native disclosures differ from specification');
   await evaluate(`document.querySelector('#projects').scrollIntoView({behavior:'instant',block:'start'})`);
   await pause(100); await screenshot('portfolio-1440x900-projects.png');
   const educationRowSnapshot = `(()=>{const e=document.querySelector('#education');return {width:innerWidth,panels:['education','skills','capabilities','contact'].map(id=>{const n=document.getElementById(id),r=n.getBoundingClientRect();return {id,open:n.querySelector('details')?.open??null,height:r.height,width:r.width,top:r.top,bottom:r.bottom,alignSelf:getComputedStyle(n).alignSelf}}),cards:e.querySelectorAll('article').length,noDisclosure:!e.querySelector('details,summary,button'),fullText:e.innerText.trim()}})()`;
   records.functional.educationDesktop = {before:await evaluate(educationRowSnapshot)};
   if(records.functional.educationDesktop.before.width!==1440) throw Error('Desktop Education measurement requires the 1440 viewport');
   await evaluate(`(()=>{const s=document.querySelector('#skills details summary');s.scrollIntoView({behavior:'instant',block:'center'});s.focus()})()`);
   await key('Enter','Enter',13); await frame();
   records.functional.educationDesktop.skillsOpen = await evaluate(educationRowSnapshot);
   await key('Enter','Enter',13); await frame();
   records.functional.educationDesktop.restored = await evaluate(educationRowSnapshot);
   records.functional.iconPolish = await evaluate(`(()=>{const d=document.querySelector('#skills details');d.open=false;const snapshot=selector=>[...document.querySelectorAll(selector)].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {title:e.querySelector('h3')?.textContent.trim(),x:r.x,y:r.y,bottom:r.bottom,width:r.width,borderWidth:s.borderRightWidth,borderStyle:s.borderRightStyle,borderColor:s.borderRightColor,borders:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],paddingTop:s.paddingTop,background:s.backgroundColor,titleDivider:getComputedStyle(e.querySelector('h3')).borderBottomWidth}});const closed=snapshot('#skills .skills-grid .skill-row');const control=d.querySelector('summary'),preview=document.querySelector('#skills .skills-grid'),heading=document.querySelector('#skills h2');const skillControl={headingOutsideDetails:!heading.closest('details'),label:control.innerText.trim(),summaryTop:control.getBoundingClientRect().top,previewBottom:preview.getBoundingClientRect().bottom,devops:[...preview.querySelectorAll('.skill-row')].find(e=>e.querySelector('h3').textContent.trim()==='DevOps').querySelector('.skill-list').textContent.trim()};d.open=true;const expanded=snapshot('#skills .additional-groups > section');document.querySelector('#skills').scrollIntoView({behavior:'instant',block:'start'});return {closed,expanded,skillControl,flow:{ids:[...document.querySelectorAll('main > section')].map(e=>e.id),sections:[...document.querySelectorAll('main > section')].map(e=>{const r=e.getBoundingClientRect();return {id:e.id,x:r.x,top:r.top,bottom:r.bottom,width:r.width,height:r.height}}),education:{text:document.querySelector('#education').innerText.trim(),cards:document.querySelectorAll('#education article').length,noDisclosure:!document.querySelector('#education details,#education summary,#education button')},projectHeading:document.querySelector('#projects h2').textContent.trim(),detailedDevops:[...d.querySelectorAll('.additional-groups section')].find(e=>e.querySelector('h3').textContent==='DevOps e infraestructura').textContent.trim()},panels:['skills','contact'].map(id=>{const e=document.getElementById(id);return {id,height:e.getBoundingClientRect().height,alignSelf:getComputedStyle(e).alignSelf}}),indicators:[...document.querySelectorAll('#capabilities .disclosure-symbol')].map(e=>({transform:getComputedStyle(e).transform,symbol:getComputedStyle(e,'::before').content})),defaults:[...document.querySelectorAll('#capabilities details')].map(e=>({id:e.closest('section[id]').id,open:e.open})),technologyImages:[...document.querySelectorAll('app-technology-icon img')].map(e=>({technology:e.dataset.technology,source:e.getAttribute('src'),loaded:e.complete&&e.naturalWidth>0,decorative:e.alt===''&&e.parentElement.getAttribute('aria-hidden')==='true'})),socialImages:[...document.querySelectorAll('.contact-links img')].map(e=>({source:e.getAttribute('src'),loaded:e.complete&&e.naturalWidth>0,name:e.closest('a').getAttribute('aria-label')}))}})()`);
   records.functional.iconPolish.capture = 'portfolio-1440x900-full.png';
   records.functional.iconPolish.captureContext = 'Spanish full page with expanded Skills; all three projects collapsed; contact is last';
   records.functional.iconPolish.groupingCapture = 'portfolio-1440x900-education.png';
   records.functional.iconPolish.groupingCaptureContext = 'Later Spanish normal viewport Education and expanded Skills capture (see records.locale.spanishReference); geometry here was measured in Spanish before later reduced-motion checks';
   await pause(100);
   await screenshot('portfolio-1440x900-full.png',true);
   await evaluate(`document.querySelector('#skills details').open=false`);
   await evaluate(`document.querySelector('#contact').scrollIntoView({behavior:'instant',block:'start'})`);
   await pause(100); await screenshot('portfolio-1440x900-contact.png');
   await projectDisclosure('homelab',true);
   await evaluate(`document.querySelector('#hero').scrollIntoView({behavior:'instant'})`); await pause(250);
   records.functional.projectMotion.desktop.offscreen = await evaluate(projectMotion);
   if (records.functional.projectMotion.desktop.offscreen.connectors.some(c=>c.name!=='none'||c.state==='running')) throw Error('Homelab conceptual flow still active offscreen');
   await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
   records.functional.contactDisclosure = await evaluate(`(()=>{const form=document.querySelector('.contact-form');const d=form?.closest('details');if(!d)return null;const s=d.querySelector('summary');s.scrollIntoView({behavior:'instant',block:'center'});s.focus();return {before:d.open,focused:document.activeElement===s}})()`);
   if(records.functional.contactDisclosure) {
    if (records.functional.contactDisclosure.before) {
     await key('Enter','Enter',13); await frame();
     records.functional.contactDisclosure.closed = await evaluate(`!document.querySelector('.contact-form').closest('details').open`);
     if (!records.functional.contactDisclosure.closed) throw Error('Contact composer did not close with keyboard');
    }
    await key('Enter','Enter',13); await frame();
    records.functional.contactDisclosure.after = await evaluate(`document.querySelector('.contact-form').closest('details').open`);
    if(!records.functional.contactDisclosure.after) throw Error('Contact composer did not open with keyboard');
   }
   records.functional.mockupGeometry = await evaluate(`(()=>{const box=e=>{const r=e.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height}};return {viewport:innerWidth,hero:box(document.querySelector('#hero')),profileJson:document.querySelector('#hero .console')?.textContent.includes('PROFILE.JSON'),projectCards:[...document.querySelectorAll('#projects article')].map(box)}})()`);
   records.functional.validation = {empty:await evaluate(`(()=>{const form=document.querySelector('form');if(!form)return {status:'INCONCLUSIVE'};form.querySelector('button[type=submit]')?.click();return {valid:form.checkValidity(),errors:document.querySelectorAll('.contact-form .error').length}})()`)};
   await frame(); records.functional.validation.emptyAfterAngular = await evaluate(`({errors:document.querySelectorAll('.contact-form .error').length,invalid:[...document.querySelectorAll('.contact-form [aria-invalid="true"]')].map(e=>e.id)})`);
   await evaluate(`document.querySelector('#email')?.focus()`); await command('Input.insertText',{text:'not-an-email'}); await frame();
   records.functional.validation.malformedEmail = await evaluate(`({value:document.querySelector('#email')?.value,valid:document.querySelector('#email')?.checkValidity(),errors:document.querySelectorAll('.contact-form .error').length})`);
   const personalSnapshot = () => evaluate(`(()=>{const card=document.querySelector('#projects [data-project-id="homelab"]');return {title:card?.querySelector('h3')?.innerText.trim(),description:card?.querySelector('.file-description')?.innerText.trim(),state:card?.querySelector('.file-state')?.innerText.trim(),summary:card?.querySelector('summary')?.innerText.trim(),aria:card?.querySelector('.homelab-figure')?.getAttribute('aria-label'),diagram:card?.querySelector('.diagram-heading')?.innerText.trim(),caption:card?.querySelector('figcaption')?.innerText.trim(),layers:[...card.querySelectorAll('.diagram-layer')].map(e=>e.innerText.trim()),details:card?.querySelector('.homelab-details')?.textContent.trim(),skills:[...document.querySelectorAll('#skills .additional-groups section')].map(e=>e.textContent.trim()),badges:[...document.querySelectorAll('#capabilities .category')].map(e=>e.innerText.trim())}})()`);
   records.locale.personalBaseline = await personalSnapshot();
   records.locale.formBaseline = await localeSnapshot();
   records.locale.formTransitions = [];
   for (const language of ['en','es','en']) {
    const transition = await localeKey(language);
    const a=records.locale.formBaseline,b=transition.snapshot;
    if (JSON.stringify({values:a.form?.values,invalidIds:a.form?.invalidIds,hash:a.hash,disclosures:a.disclosures}) !== JSON.stringify({values:b.form?.values,invalidIds:b.form?.invalidIds,hash:b.hash,disclosures:b.disclosures})) throw Error('Locale change altered form, hash or disclosure state');
    const path=language==='en'?'CV_EN.pdf':'CV_ES.pdf';
    if (b.cv?.href!==`assets/cv/${path}` && b.cv?.href!==`/assets/cv/${path}`) throw Error('CV path did not follow locale');
    if (b.cv?.download!==path || !b.cv.enabled || !b.cv.nativeAnchor || b.cv.targetHash) throw Error('CV download anchor did not follow locale');
    if (!b.metadata.title || !b.metadata.description || !b.metadata.ogLocale || !b.form?.feedback || !b.form?.errors.length) throw Error('Locale metadata or form feedback missing');
    const spanish=language==='es';
    const reference=spanish?a:records.locale.formTransitions[0]?.snapshot;
    if (reference && (b.headings[0]?.text!==reference.headings[0]?.text || b.form.feedback!==reference.form.feedback || b.metadata.title!==reference.metadata.title || b.metadata.description!==reference.metadata.description || b.metadata.ogLocale!==reference.metadata.ogLocale)) throw Error('Locale presentation did not match previous same-language snapshot');
    if (!spanish && (b.headings[0]?.text===a.headings[0]?.text || b.form.feedback===a.form.feedback || b.metadata.description===a.metadata.description || b.metadata.ogLocale===a.metadata.ogLocale)) throw Error('Locale presentation or metadata did not change');
    transition.personal = await personalSnapshot();
    const personal = transition.personal;
    const prior = language==='es' ? records.locale.personalBaseline : records.locale.formTransitions[0]?.personal;
    if (!personal.title || !personal.description || !personal.aria || personal.layers.length!==9 || !personal.details || !personal.badges.length || !personal.skills.length || (prior && JSON.stringify(personal)!==JSON.stringify(prior)) || (language==='en' && (personal.description===records.locale.personalBaseline.description || personal.aria===records.locale.personalBaseline.aria || personal.details===records.locale.personalBaseline.details))) throw Error('Homelab or personal skills/capabilities locale roundtrip differs');
    records.locale.formTransitions.push(transition);
   }
   records.functional.keyboard = [];
   await evaluate(`([...document.querySelectorAll('a[href="#hero"]')].find(e=>e.getClientRects().length))?.focus()`);
   for (let i=0;i<6;i++) {await key('Tab','Tab',9);records.functional.keyboard.push(await evaluate(`({direction:'Tab',tag:document.activeElement.tagName,id:document.activeElement.id,visible:!!document.activeElement.getClientRects().length,outline:getComputedStyle(document.activeElement).outlineStyle})`));}
   await key('Tab','Tab',9,8);records.functional.keyboard.push(await evaluate(`({direction:'Shift+Tab',tag:document.activeElement.tagName,id:document.activeElement.id,visible:!!document.activeElement.getClientRects().length,outline:getComputedStyle(document.activeElement).outlineStyle})`));
   await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await frame();
   records.functional.reducedMotion = await evaluate(`({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,roleText:document.querySelector('.role span[appTypewriter]')?.textContent,animations:document.getAnimations().map(a=>({state:a.playState,duration:a.effect?.getTiming().duration}))})`);
   records.functional.projectMotion.reduced = await evaluate(projectMotion);
   await command('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
   await evaluate(`document.querySelector('#projects [data-project-id="homelab"] .homelab-figure').scrollIntoView({behavior:'instant',block:'center'})`);
   await frame();
   records.functional.projectMotion.desktopReduced = await evaluate(projectMotion);
   await projectDisclosure('homelab',false);
   await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
   const layerNames = snapshot => snapshot.homelab.filter(e=>e.className==='diagram-layer').map(e=>e.animations);
   const motion = records.functional.projectMotion;
   if ([motion.onscreen,motion.reduced,motion.desktopReduced].some(snapshot=>snapshot.connectors.some(c=>c.name!=='none'||c.state==='running')) || motion.desktop.homelab.animations.filter(a=>a.project==='homelab' && /layer-enter/.test(a.name) && a.duration===650).length!==9 || layerNames(motion.desktop.homelab).filter(n=>/layer-enter/.test(n)).length!==9 || layerNames(motion.desktop.offscreen).some(n=>n!=='none') || layerNames(motion.reduced).some(n=>n!=='none') || layerNames(motion.desktopReduced).some(n=>n!=='none')) throw Error('Homelab CSS animation names do not match desktop in-view, offscreen and reduced states');
   await pause(150);
   records.functional.reducedMotion.after = await evaluate(`({roleText:document.querySelector('.role span[appTypewriter]')?.textContent,animations:document.getAnimations().map(a=>({state:a.playState,duration:a.effect?.getTiming().duration}))})`);
   // CSS viewport reflow equivalent only, NOT native toolbar zoom.
   await command('Emulation.setDeviceMetricsOverride',{width:720,height:450,deviceScaleFactor:2,mobile:false});
   records.functional.zoom200Equivalent = await evaluate(`({description:'200% CSS reflow equivalent, not native zoom',cssWidth:innerWidth,scrollWidth:document.documentElement.scrollWidth,devicePixelRatio})`);
   await screenshot('portfolio-zoom200-equivalent.png');
   await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await frame();
   records.locale.backToSpanish = await localeKey('es');
   await command('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
   await evaluate(`(()=>{const d=document.querySelector('#skills details');if(d)d.open=true;document.querySelector('#education').scrollIntoView({behavior:'instant',block:'start'})})()`);
   await frame();
   records.locale.spanishReference = {capture:'portfolio-1440x900-education.png',context:'Spanish 1440x900 normal viewport, Education and expanded Skills',snapshot:await localeSnapshot()};
   await screenshot('portfolio-1440x900-education.png');
   records.locale.spanishResponsive = [];
   for (const [width,height] of [[360,800],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]]) {
    await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await frame();
    records.locale.spanishResponsive.push(await evaluate(`(()=>({width:${width},height:${height},scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>${width},heading:document.querySelector('#hero h1')?.textContent.trim(),headingVisible:!!document.querySelector('#hero h1')?.getClientRects().length,selectorVisible:!!document.querySelector('#portfolio-language')?.getClientRects().length,language:document.documentElement.lang,projects:[...document.querySelectorAll('#projects article.technical-file[data-project-id]')].map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.projectId,title:e.querySelector('h3')?.textContent.trim(),open:e.querySelector('details').open,expandedVisible:!!e.querySelector('.expanded-project')?.getClientRects().length,hardwareCount:e.querySelectorAll('.hardware-tile').length,x:r.x,y:r.y,width:r.width,height:r.height}}),homelabLayers:[...document.querySelectorAll('#projects [data-project-id="homelab"] .diagram-layer')].map(e=>e.textContent.trim()),skillsPreview:[...document.querySelectorAll('#skills .skills-grid .skill-row')].map(e=>e.textContent.trim()),capabilities:[...document.querySelectorAll('#capabilities .capability')].map(e=>({title:e.querySelector('h3')?.textContent.trim(),badge:e.querySelector('.category')?.textContent.trim()}))}))()`));
   }
   // Preserve actual compact Spanish section screenshots without changing artifact guards.
   for (const [width,height] of [[390,844],[1440,900]]) {
    await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await evaluate(`document.querySelector('#projects').scrollIntoView({behavior:'instant',block:'start'})`);
    await frame(); await screenshot(`portfolio-${width}x${height}-projects.png`);
   }
   // The functional phase has no visual viewports. Capabilities include six preserved professional and six personal cards.
   if (records.viewports.some(v=>v.layout.projectCards.map(c=>c.id).join(',')!=='homelab,shell,habitflow' || v.layout.homelab.layers.length!==9 || v.layout.skills.preview.length!==4 || v.layout.skills.groups.length!==12 || v.layout.capabilities.length!==12) || records.locale.spanishResponsive.some(v=>v.projects.map(c=>c.id).join(',')!=='homelab,shell,habitflow' || v.homelabLayers.length!==9 || v.skillsPreview.length!==4 || v.capabilities.length!==12 || v.overflow)) throw Error('Responsive personal projects, skills or capabilities missing at an observed width');
   records.locale.restoredEnglish = await localeKey('en');
   await command('Emulation.setDeviceMetricsOverride',{width:720,height:450,deviceScaleFactor:2,mobile:false});
   // Fixed same-origin assets only; return metadata and digests, never PDF bodies.
   records.locale.cvAssets = await evaluate(`(async()=>{const paths=['/assets/cv/CV_EN.pdf','/assets/cv/CV_ES.pdf'];const result=[];for(const path of paths){const requested=new URL(path,location.origin);if(location.origin!=='http://localhost:4173'||requested.origin!==location.origin)throw Error('Unsafe CV asset origin');const response=await fetch(requested.href);const actual=new URL(response.url);if(actual.origin!==location.origin||actual.href!==requested.href)throw Error('CV asset redirected');const bytes=await response.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);result.push({path,url:response.url,status:response.status,contentType:response.headers.get('content-type'),bytes:bytes.byteLength,sha256:[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('')});}return result})()`);
  }
  records.resources = await evaluate(`performance.getEntriesByType('resource').slice(0,200).map(e=>({name:e.name.split('/').pop(),transferSize:e.transferSize,duration:e.duration}))`);
  records.performance = (await command('Performance.getMetrics')).metrics;
  records.status = 'CAPTURED_UNASSESSED';
 } catch (error) {emit('audit-blocker',error);records.status='BLOCKED';}
 finally {
  try {if (target) await command('Target.closeTarget',{targetId:target},false);} catch (error) {emit('cleanup',error);}
  try {await post(`${mode}-results.json`,JSON.stringify(records),'application/json');} catch (error) {console.error('Evidence delivery failed',error);}
  try {if (ws?.readyState === WebSocket.OPEN) await command('Browser.close',{},false);} catch (error) {console.error('Browser close:',error);}
  ws?.close();
 }
})();
