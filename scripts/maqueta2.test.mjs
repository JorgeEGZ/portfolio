// New visual contracts follow the user's definitive attached-image clarification.
// Structural checks complement actual browser geometry and visual comparison.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = p => readFileSync(p,'utf8');
test('public locale CV assets retain the supplied PDF bytes',()=>{
 const inputs=[
  {path:'CV_EN.pdf',bytes:77691,sha256:'8cd980373b6d0b8484bd4e5c7aab52b6c6808c6b5ae93dec67b41679c1fcbd83'},
  {path:'CV_ES.pdf',bytes:81222,sha256:'5475f07039380a34235bdf22db30ee674f241fd63d0f459da954be85b1c20ad1'}
 ];
 for(const {path,bytes,sha256} of inputs){
  const asset=readFileSync(`src/assets/cv/${path}`);
  assert.equal(asset.length,bytes);
  assert.equal(asset.subarray(0,5).toString('ascii'),'%PDF-');
  assert.match(asset.subarray(-1024).toString('latin1'),/%%EOF\s*$/);
  assert.equal(createHash('sha256').update(asset).digest('hex'),sha256);
 }
});
test('hero provides the requested PROFILE.JSON panel without a portrait',()=>{
 const hero=read('src/app/components/hero/hero.component.html');
 assert.match(hero,/PROFILE\.JSON/);
 assert.doesNotMatch(hero,/<img|<picture|avatar/i);
 assert.ok(hero.includes('appTypewriter'));
});
test('reference composition places experience and projects before the technology overview',()=>{
 const root=read('src/app/app.component.html');
 const ids=[...root.matchAll(/<section[^>]*\bid="([\w-]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids,['hero', 'about', 'experience', 'projects', 'education', 'skills', 'capabilities', 'contact']);
});
test('definitive sidebar and contextual bar are retained, not replaced by horizontal navigation',()=>{
 const header=read('src/app/components/header/header.component.html');
 assert.match(header,/<aside\b/);assert.ok(header.includes('JORGE'));
 assert.ok(read('src/app/app.component.html').includes('context-bar'));
});
test('professional data and truthful contact behavior remain available',()=>{
 const data=read('src/app/services/portfolio.service.ts');
 for(const text of ['HabitFlow','Project Shell','Proforest','Universidad Autónoma de Manizales'])assert.ok(data.includes(text));
 const contact=read('src/app/components/contact/contact.component.ts');
 assert.ok(contact.includes('mailto:'));assert.ok(contact.includes('this.opening'));assert.ok(contact.includes('no se ha enviado'));
});
