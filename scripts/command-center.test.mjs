// Structural acceptance checks complement, not replace, Angular/browser tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = path => readFileSync(path,'utf8');
test('eight command-center modules retain stable section anchors in order',()=>{
 const root=read('src/app/app.component.html');
 const ids=[...root.matchAll(/<section[^>]*\bid="([\w-]+)"/g)].map(match=>match[1]);
 // Definitive mockup clarification supersedes the previous eight-module visual order.
 assert.deepEqual(ids,['hero', 'about', 'experience', 'projects', 'education', 'skills', 'capabilities', 'contact']);
});
test('hero uses exact professional identity and no image/avatar',()=>{
 const hero=read('src/app/components/hero/hero.component.html');
 assert.ok(hero.includes('Jorge Eduardo Gallo Zuluaga'));
 assert.doesNotMatch(hero,/<img|<picture|portrait|avatar/i);
 assert.ok(hero.includes('appTypewriter'));
 assert.ok(hero.includes('[href]="cvHref"'));
 assert.ok(hero.includes('[download]="cvFilename"'));
 assert.doesNotMatch(hero,/cv-note|CV pendiente de incorporar|aria-disabled/);
});
test('sidebar has technical monogram and eight destinations',()=>{
 const header=read('src/app/components/header/header.component.html');
 assert.match(header,/<aside\b/);
 assert.ok(header.includes('JG'));
 const logic=read('src/app/components/header/header.component.ts');
 for(const id of ['hero','about','skills','experience','capabilities','projects','education','contact']) assert.ok(logic.includes(`'${id}'`),id);
});
test('native reusable motion directives are wired without adding packages',()=>{
 for(const file of ['src/app/directives/reveal.directive.ts','src/app/directives/typewriter.directive.ts']) {
  assert.ok(existsSync(file),file); const code=read(file);
  assert.ok(code.includes('OnDestroy'));
  assert.ok(code.includes('prefers-reduced-motion'));
 }
});
test('original project modules have technical IDs and truthful conceptual labels',()=>{
 const projects=read('src/app/components/projects/projects.component.html');
 assert.match(projects, /project\.infrastructure!\.code/);
 assert.match(projects, /project\.id === 'shell' \? 'PRJ_002' : 'PRJ_003'/);
 const data=read('src/app/data/homelab.data.ts');
 assert.ok(data.includes('PRJ_001'));
 assert.ok(projects.includes('[attr.data-project-id]="project.id"'));
 assert.match(projects,/conceptual/i);
 assert.match(projects,/experimental/i);
});
test('new central palette and reduced motion are present',()=>{
 const css=read('src/styles.scss').toLowerCase();
 // The supplied image, not the previous exact hex palette, is now authoritative.
 for(const token of ['bg','surface','panel','border','primary','accent','text','muted','success','warning']) assert.match(css,new RegExp('--'+token+'\\s*:\\s*#[0-9a-f]{6}'),token);
 assert.ok(css.includes('prefers-reduced-motion'));
});
