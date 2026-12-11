// Run explicitly with AUDIT_MODE=reference|portfolio. Never starts a browser on import.
import { createServer } from 'node:http';
import { spawn as nodeSpawn } from 'node:child_process';
import { mkdtempSync, lstatSync, readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(import.meta.url);
const edge = '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sizes = ['360x800','390x844','768x1024','1024x768','1440x900','1920x1080'];
const MAX_JSON = 1_000_000, MAX_IMAGE = 12_000_000;
export function selectUrl(mode) {
 if (mode === 'reference') return 'https://esgomezhe.vercel.app/';
 if (mode === 'portfolio') return 'http://localhost:4173/';
 throw Error('AUDIT_MODE must be reference or portfolio');
}
export function selectPhase(value) {
 if (value === undefined) return 'all';
 if (['all','visual','functional'].includes(value)) return value;
 throw Error('AUDIT_PHASE must be all, visual or functional');
}
export function validateSocket(value) {
 const url = new URL(value);
 if (url.protocol !== 'ws:' || !['127.0.0.1','localhost'].includes(url.hostname) || !/^\/devtools\/browser\/[A-Za-z0-9_-]+$/.test(url.pathname) || !url.port || url.username || url.password || url.search || url.hash) throw Error('Unsafe browser DevTools URI');
 return url.href;
}
export function validateProfile(profile, root = tmpdir()) {
 const base = resolve(root), path = resolve(profile), stat = lstatSync(path);
 if (!['/tmp','/var/tmp'].some(p => base === p || base.startsWith(p + '/')) || resolve(path, '..') !== base || !/^edge-command-audit-[A-Za-z0-9_-]+$/.test(basename(path)) || !stat.isDirectory() || stat.isSymbolicLink() || stat.uid !== process.getuid() || Date.now() - stat.mtimeMs > 300000 || readdirSync(path).length) throw Error('Requires owned fresh empty isolated profile under system temp');
 return path;
}
export function edgeArguments(profile, windowsProfile) {
 if (!/^\\\\wsl(?:\.localhost|\$)\\[^\\]+\\(?:tmp|var\\tmp)\\edge-command-audit-[A-Za-z0-9_-]+$/i.test(windowsProfile)) throw Error('Unsafe Windows profile translation');
 return ['--headless','--enable-automation','--no-first-run','--no-default-browser-check',`--user-data-dir=${windowsProfile}`,'--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--remote-allow-origins=http://localhost:4174','http://localhost:4174/'];
}
export function allowedArtifact(name, type, length) {
 if (name === 'portfolio-results.json' || name === 'reference-results.json') return type === 'application/json' && length <= MAX_JSON;
 const mode = name.startsWith('portfolio-') ? 'portfolio' : 'reference';
 const accepted = sizes.map(size => `${mode}-${size}-full.png`);
 accepted.push(`${mode}-zoom200-equivalent.png`);
 if (mode === 'portfolio') {
  accepted.push('portfolio-hero-early.png','portfolio-hero-later.png','portfolio-habitflow-active.png','portfolio-shell-active.png');
  for (const size of ['390x844','1440x900']) for (const section of ['education','projects','experience','contact']) accepted.push(`portfolio-${size}-${section}.png`);
 }
 if (mode === 'reference') for (const anchor of ['about','stack','experience','capabilities','projects','credentials','contact']) accepted.push(`reference-${anchor}.png`);
 return accepted.includes(name) && type === 'image/png' && length <= MAX_IMAGE;
}
export function createHarness({profile, root = tmpdir(), spawn = nodeSpawn, windowsProfile}) {
 validateProfile(profile, root);
 return { launch() { validateProfile(profile, root); return spawn(edge, edgeArguments(profile, windowsProfile), {stdio:['ignore','ignore','pipe']}); } };
}
const client = join(resolve(here, '..'), 'browser-harness-client.js');
function windowsPath(profile) {
 const distro = process.env.WSL_DISTRO_NAME;
 if (!distro || !/^[A-Za-z0-9_.-]+$/.test(distro)) throw Error('WSL_DISTRO_NAME required to address isolated profile');
 return `\\\\wsl.localhost\\${distro}\\${profile.slice(1).replaceAll('/', '\\')}`;
}
async function main() {
 const mode = process.env.AUDIT_MODE;
 const url = selectUrl(mode);
 const phase = mode === 'portfolio' ? selectPhase(process.env.AUDIT_PHASE) : 'all';
 const root = '/tmp';
 const profile = mkdtempSync(join(root, 'edge-command-audit-'));
 let child, server, timer, completed = false, socket, stdout = '';
 const output = join(resolve(here, '..', '..'), 'evidence', 'command-center', mode);
 try {
  const winProfile = windowsPath(profile);
  const harness = createHarness({profile, root, spawn: nodeSpawn, windowsProfile:winProfile});
  const done = new Promise((finish, fail) => {
   server = createServer((req, res) => {
    const respond = (status, body = '') => {res.writeHead(status, {'Content-Type':'text/plain','Cache-Control':'no-store'}); res.end(body);};
    if (req.headers.host !== 'localhost:4174' || req.headers.origin && req.headers.origin !== 'http://localhost:4174') return respond(403);
    if (req.method === 'GET' && req.url === '/') {
     console.log(`Driver page requested (${phase})`);
     const started = Date.now();
     const serve = () => {
      if (!socket && Date.now() - started < 8000) return setTimeout(serve,50);
      if (!socket) return respond(503,'DevTools URI unavailable');
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
      res.end(`<meta charset="utf-8"><title>Local CDP audit</title><script>window.AUDIT=${JSON.stringify({mode,url,socket,phase})}</script><script src="/client.js"></script>`);
     };
     return serve();
    }
    if (req.method === 'GET' && req.url === '/client.js') {console.log('Audit client requested'); res.writeHead(200, {'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store'}); return res.end(readFileSync(client));}
    if (req.method !== 'POST' || !req.url?.startsWith('/evidence/') || !socket || completed) return respond(404);
    const name = req.url.slice('/evidence/'.length), type = req.headers['content-type'];
    const limit = type === 'application/json' ? MAX_JSON : MAX_IMAGE;
    if (!allowedArtifact(name, type, Number(req.headers['content-length'] || 0))) return respond(400);
    let size = 0, chunks = [];
    req.on('data', part => {size += part.length; if (size > limit) {respond(413); req.destroy();} else chunks.push(part);});
    req.on('end', () => {
     if (size > limit || !allowedArtifact(name,type,size)) return;
     try {
      const body = Buffer.concat(chunks);
      const result = type === 'application/json' ? JSON.parse(body.toString('utf8')) : null;
      mkdirSync(output,{recursive:true}); writeFileSync(join(output,name),body,{flag:'w'});
      console.log(`Captured ${name} (${size} bytes)`);
      respond(200,'saved');
      if (name === `${mode}-results.json`) {completed = true; result.status === 'BLOCKED' ? fail(Error('Browser audit reported BLOCKED; inspect result evidence')) : finish();}
     } catch (error) {respond(400,String(error)); fail(error);}
    });
   });
   server.on('error',fail);
  });
  await new Promise((ok,bad) => {server.once('error',bad); server.listen(4174,'127.0.0.1',ok);});
  // Server is ready before Edge is spawned; the initial blank page cannot navigate to the target.
  child = harness.launch();
  child.once('error',error => {console.error(error);});
  child.once('exit',code => {if (!completed) console.error('Edge exited before results:',code);});
  child.stderr.setEncoding('utf8');
  child.stderr.on('data',chunk => {
   stdout = (stdout + chunk).slice(-8192);
   const match = stdout.match(/DevTools listening on (ws:\/\/[^\s]+)/);
   if (match && !socket) {try {socket = validateSocket(match[1]); console.log('Local browser DevTools ready');} catch (error) {console.error(error);}}
  });
  await Promise.race([done,new Promise((_,reject) => {timer = setTimeout(() => reject(Error('Audit exceeded 120 seconds or DevTools URI unavailable')),120000);})]);
  console.log(`Evidence: ${output}`);
 } finally {
  clearTimeout(timer);
  if (child && child.exitCode === null) child.kill();
  if (server) await new Promise(ok => server.close(ok));
  console.error(`Isolated profile retained for owner cleanup: ${profile}`);
 }
}
if (process.argv[1] && resolve(process.argv[1]) === here) main().catch(error => {console.error('Audit blocker:',error);process.exitCode = 1;});
