const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const root = 'src/app/components/contact/contact.component';
function fixture() {
  const exports = {}, writes = [], timers = [];
  let locale = 'es';
  const locales = { translate: text => locale === 'en' ? ({ Nombre: 'Name', Email: 'Email' }[text] ?? text) : text }; 
  const code = ts.transpileModule(fs.readFileSync(root + '.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
      experimentalDecorators: true, useDefineForClassFields: false }
  }).outputText;
  vm.runInNewContext(code, {
    exports, require: () => ({ Component: () => x => x }),
    window: { location: { set href(v) { writes.push(v); } } },
    setTimeout: f => { timers.push(f); return 1; }, clearTimeout() {}
  });
  const c = new exports.ContactComponent({ getContactInfo: () => ({ email: 'jorgegz1998@gmail.com' }) }, locales);
  const form = { invalid: false, control: { markAllAsTouched() {} } };
  return { c, form, writes, timers, setLocale: value => { locale = value; } };
}
test('English mailto translates labels only and locale switching cannot bypass duplicate guard', () => {
  const { c, form, writes, setLocale } = fixture();
  setLocale('en');
  c.formData = { name: ' Zoë +? ', email: 'zoe+tag@example.org', subject: 'Café +?', message: '¿Hola +? & ñ' };
  c.sendMessage(form);
  setLocale('es'); c.sendMessage(form);
  assert.equal(writes.length, 1);
  assert.equal(new URL(writes[0]).searchParams.get('body'), 'Name: Zoë +?\nEmail: zoe+tag@example.org\n\n¿Hola +? & ñ');
  assert.equal(new URL(writes[0]).searchParams.get('subject'), 'Café +?');
  assert.match(writes[0], /%C2%BFHola%20%2B%3F%20%26%20%C3%B1/);
});
test('Spanish mailto retains canonical labels after switching from English', () => {
  const { c, form, writes, setLocale } = fixture();
  setLocale('en'); setLocale('es');
  c.formData = { name: 'Ana', email: 'ana+1@example.org', subject: '¿Qué?', message: 'Hola' };
  c.sendMessage(form);
  assert.equal(new URL(writes[0]).searchParams.get('body'), 'Nombre: Ana\nEmail: ana+1@example.org\n\nHola');
});
test('preserve the existing telephone action', () => {
  assert.match(fs.readFileSync(root + '.html', 'utf8'), /tel:/);
});
test('reject whitespace without opening mail or resetting fields', () => {
  const { c, form, writes } = fixture();
  c.formData = { name: ' ', email: 'a@b.co', subject: ' ', message: ' ' };
  const before = JSON.stringify(c.formData);
  c.sendMessage(form);
  assert.equal(writes.length, 0);
  assert.equal(c.opening, false);
  assert.equal(JSON.stringify(c.formData), before);
});
test('reject invalid Angular form without side effects', () => {
  const { c, form, writes } = fixture();
  c.formData = { name:'Jorge', email:'invalid', subject:'Hola', message:'Mensaje' };
  form.invalid = true;
  c.sendMessage(form);
  assert.equal(writes.length, 0);
  assert.equal(c.opening, false);
});
test('truthful mailto, exact encoding and duplicate prevention', () => {
  const { c, form, writes, timers } = fixture();
  c.formData = { name:'Jorge', email:'a@b.co', subject:'API & café', message:'Hola & adiós' };
  c.sendMessage(form); c.sendMessage(form);
  assert.equal(writes.length, 1);
  const url = new URL(writes[0]);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, 'jorgegz1998@gmail.com');
  assert.equal(url.searchParams.get('subject'), 'API & café');
  assert.equal(url.searchParams.get('body'), 'Nombre: Jorge\nEmail: a@b.co\n\nHola & adiós');
  assert.match(c.feedback, /no se ha enviado/);
  assert.equal(c.opening, true);
  timers[0](); assert.equal(c.opening, false);
});
