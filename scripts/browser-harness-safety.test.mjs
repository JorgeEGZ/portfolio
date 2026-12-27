import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdtempSync, readdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script } from 'node:vm';
import ts from 'typescript';
import { validateProfile, validateSocket, edgeArguments, createHarness, allowedArtifact, selectUrl, selectPhase } from './browser-harness-server.mjs';

test('audit phases preserve the default and reject unknown values without a browser',()=>{
 assert.equal(selectPhase(undefined),'all');
 assert.equal(selectPhase('visual'),'visual');
 assert.equal(selectPhase('functional'),'functional');
 for(const value of ['','other','../visual','VISUAL']) assert.throws(()=>selectPhase(value));
});

function scratch(t) { const dir = mkdtempSync(join(tmpdir(), 'edge-command-test-')); t.after(() => rmSync(dir, { recursive: true, force: true })); return dir; }
test('isolated owned empty fresh profile required before mocked spawn', t => {
 const root = scratch(t), profile = mkdtempSync(join(root, 'edge-command-audit-'));
 validateProfile(profile, root);
 const calls = [];
 const mock = (...args) => { calls.push(args); return new EventEmitter(); };
 const args = edgeArguments(profile, '\\\\wsl.localhost\\Ubuntu\\tmp\\edge-command-audit-abc');
 assert.deepEqual(args.filter(a => a.startsWith('--remote-allow-origins=')), ['--remote-allow-origins=http://localhost:4174']);
 assert.ok(args.includes('--remote-debugging-port=0'));
 assert.equal(args.at(-1), 'http://localhost:4174/');
 writeFileSync(join(profile, 'Existing'), '');
 assert.throws(() => createHarness({ profile, root, spawn: mock }), /empty/);
 assert.equal(calls.length, 0);
 assert.throws(() => validateProfile('/tmp/personal-profile', root), /profile/);
});
test('only exact local browser websocket, CLI URL, and bounded fixed artifacts', () => {
 assert.equal(validateSocket('ws://127.0.0.1:56211/devtools/browser/Ab_12'), 'ws://127.0.0.1:56211/devtools/browser/Ab_12');
 for (const uri of ['wss://127.0.0.1/devtools/browser/a', 'ws://evil.test/devtools/browser/a', 'ws://localhost:9222/devtools/page/a', 'ws://127.0.0.1:2/devtools/browser/a?x=1']) assert.throws(() => validateSocket(uri));
 assert.equal(selectUrl('reference'), 'https://esgomezhe.vercel.app/');
 assert.equal(selectUrl('portfolio'), 'http://localhost:4173/');
 assert.throws(() => selectUrl('https://example.org/'));
 assert.equal(allowedArtifact('portfolio-360x800-full.png', 'image/png', 100), true);
 for (const name of ['portfolio-hero-early.png','portfolio-hero-later.png','portfolio-390x844-education.png','portfolio-1440x900-projects.png','portfolio-390x844-experience.png','portfolio-1440x900-contact.png']) assert.equal(allowedArtifact(name, 'image/png', 100), true, name);
 for (const name of ['../secret', 'portfolio-123x800-full.png', 'reference-360x800-full.png/other','portfolio-768x1024-education.png','portfolio-390x844-skills.png','portfolio-hero-other.png']) assert.equal(allowedArtifact(name, 'image/png', 100), false, name);
 assert.equal(allowedArtifact('portfolio-hero-early.png', 'image/png', 12_000_001), false);
 assert.equal(allowedArtifact('portfolio-hero-early.png', 'application/json', 100), false);
 assert.equal(allowedArtifact('portfolio-results.json', 'application/json', 2_000_001), false);
});
test('client configures normal motion and target focus before navigation (source-only, no browser)', () => {
 const client = readFileSync(new URL('./browser-harness-client.js', import.meta.url), 'utf8');
 const subscriptions = client.indexOf("for (const domain of ['Page','Runtime','Network','Log','Performance'])");
 const media = client.indexOf("'no-preference'");
 const focus = client.indexOf("'Emulation.setFocusEmulationEnabled'");
 const bring = client.indexOf("'Page.bringToFront'");
 const navigation = client.indexOf("await command('Page.navigate',{url})");
 assert.ok(subscriptions >= 0 && subscriptions < navigation);
 assert.ok(media > subscriptions && media < navigation);
 assert.ok(focus > subscriptions && focus < navigation);
 assert.ok(bring > subscriptions && bring < navigation);
 assert.match(client, /document\.hasFocus\(\)/);
 assert.match(client, /await pause\(650\)/);
});
test('locale observation uses trusted keys and only fixed same-origin CV fetches (source-only)', () => {
 const client = readFileSync(new URL('./browser-harness-client.js', import.meta.url), 'utf8');
 assert.match(client, /selectorCount:document\.querySelectorAll\('#portfolio-language'\)\.length/);
 assert.match(client, /await key\(expected === 'es' \? 'ArrowDown' : 'ArrowUp'/);
 assert.match(client, /records\.locale\.initial\.selected !== 'en'/);
 assert.match(client, /const paths=\['\/assets\/cv\/CV_EN\.pdf','\/assets\/cv\/CV_ES\.pdf'\]/);
 assert.match(client, /actual\.origin!==location\.origin\|\|actual\.href!==requested\.href/);
 assert.match(client, /crypto\.subtle\.digest\('SHA-256',bytes\)/);
 assert.doesNotMatch(client, /document\.querySelector\('#portfolio-language'\)\.value\s*=/);
 assert.match(client, /records\.status = 'CAPTURED_UNASSESSED'/);
});
test('locale observer permits a stable canonical title but retains translated presentation checks (source-only)', () => {
 const client = readFileSync(new URL('./browser-harness-client.js', import.meta.url), 'utf8');
 const same = client.slice(client.indexOf('if (reference && (b.headings'), client.indexOf('records.locale.formTransitions.push(transition)'));
 assert.match(client, /if \(!b\.metadata\.title \|\| !b\.metadata\.description/); // Nonempty title remains required before comparison.
 assert.match(same, /b\.metadata\.title!==reference\.metadata\.title/);
 assert.match(same, /b\.headings\[0\]\?\.text===a\.headings\[0\]\?\.text/);
 assert.match(same, /b\.form\.feedback===a\.form\.feedback/);
 assert.match(same, /b\.metadata\.description===a\.metadata\.description/);
 assert.match(same, /b\.metadata\.ogLocale===a\.metadata\.ogLocale/);
 assert.doesNotMatch(same, /b\.metadata\.title===a\.metadata\.title/);
});
test('static Runtime.evaluate expressions compile as JavaScript without executing the DOM', () => {
 const client = readFileSync(new URL('./browser-harness-client.js', import.meta.url), 'utf8');
 const source = ts.createSourceFile('browser-harness-client.js',client,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 let checked = 0;
 const walk = node => {
  if (ts.isCallExpression(node) && node.expression.getText(source)==='evaluate' && node.arguments.length && ts.isNoSubstitutionTemplateLiteral(node.arguments[0])) {
   const expression = node.arguments[0].text;
   assert.doesNotThrow(() => new Script(expression), `Runtime.evaluate expression near source line ${source.getLineAndCharacterOfPosition(node.getStart(source)).line+1}`);
   checked++;
  }
  ts.forEachChild(node,walk);
 };
 walk(source);
 assert.ok(checked >= 30, `Expected static DOM projections, found ${checked}`);
});
test('three stable project IDs, nine-layer and bilingual observations retain legacy captures (source-only; no browser)', () => {
 const client = readFileSync(new URL('./browser-harness-client.js', import.meta.url), 'utf8');
 assert.match(client, /article\.technical-file\[data-project-id\]/);
 assert.match(client, /for \(const id of \['homelab','shell','habitflow'\]\)/);
 assert.match(client, /orderedIds:cards\.map\(e=>e\.dataset\.projectId\)/);
 assert.match(client, /layers:list\('\.diagram-layer'\)/);
 assert.match(client, /cardTech:list\('\.file-meta \.tags span'\)/);
 assert.match(client, /siblingsClosed:after\.filter/);
 assert.match(client, /await key\('Enter','Enter',13\); await frame\(\);\s*const after = await projectLayout/);
 assert.match(client, /records\.locale\.formTransitions\.push\(transition\)/);
 assert.match(client, /transition\.personal = await personalSnapshot\(\)/);
 assert.match(client, /records\.functional\.projectMotion\.reduced = await evaluate\(projectMotion\)/);
 assert.match(client, /for \(const name of \['habitflow','shell'\]\)/);
 assert.match(client, /portfolio-\$\{name\}-active\.png/);
 assert.match(client, /records\.status = 'CAPTURED_UNASSESSED'/);
});
test('conceptual connector observation requires real pseudo-element animation progress and offscreen/reduced suppression (source-only)', () => {
 const client = readFileSync(new URL('./browser-harness-client.js', import.meta.url), 'utf8');
 assert.match(client, /getComputedStyle\(e,'::after'\)/);
 assert.match(client, /getAnimations\(\{subtree:true\}\)/);
 assert.match(client, /a\.animationName\?\.includes\('connector-flow'\)&&a\.effect\?\.pseudoElement==='::after'/);
 assert.match(client, /advancedConnectors\[i\]\.time>c\.time/);
 assert.match(client, /normalConnectors\.length !== 8/);
 assert.match(client, /projectMotion\.desktop\.offscreen\.connectors\.some/);
 assert.match(client, /\[motion\.onscreen,motion\.reduced,motion\.desktopReduced\]\.some/);
 assert.match(client, /motion\.desktop\.homelab\.animations\.filter\(a=>a\.project==='homelab'/);
});

test('mocked spawn only: no executable starts even on successful configuration', t => {
 const root = scratch(t), profile = mkdtempSync(join(root, 'edge-command-audit-'));
 let spawned = 0;
 const mock = () => { spawned++; const child = new EventEmitter(); child.stderr = new EventEmitter(); child.kill = () => {}; return child; };
 const harness = createHarness({ profile, root, spawn: mock, windowsProfile: '\\\\wsl.localhost\\Ubuntu\\tmp\\edge-command-audit-abc' });
 assert.equal(spawned, 0);
 harness.launch();
 assert.equal(spawned, 1);
 assert.equal(readdirSync(profile).length, 0);
});
