const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

test('typewriter emits all four roles, pauses offscreen, honors reduced motion and cleans up', () => {
  const timers = new Map(); let serial = 0, observer;
  const media = { matches: false,
    addEventListener(_, listener) { this.listener = listener; },
    removeEventListener(_, listener) { assert.equal(listener, this.listener); this.removed = true; }
  };
  class Observer {
    constructor(callback) { this.callback = callback; observer = this; }
    observe() {}
    disconnect() { this.disconnected = true; }
    emit(isIntersecting) { this.callback([{ isIntersecting }]); }
  }
  const code = ts.transpileModule(fs.readFileSync('src/app/directives/typewriter.directive.ts', 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, experimentalDecorators: true }
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports, require(name) { assert.equal(name, '@angular/core'); return { Directive: () => value => value, Input: () => () => {} }; },
    IntersectionObserver: Observer, matchMedia: () => media,
    setTimeout(callback) { timers.set(++serial, callback); return serial; },
    clearTimeout(id) { timers.delete(id); }
  });
  const element = {}, observed = new Set();
  const renderer = {
    setAttribute(el, key, value) { el[key] = value; },
    setProperty(el, key, value) { el[key] = value; if (key === 'textContent') observed.add(value); }
  };
  const directive = new exports.TypewriterDirective({ nativeElement: element }, renderer);
  const roles = ['Full Stack Developer.', 'Software Developer.', 'Infrastructure & Automation.', 'Systems Engineering Student.'];
  directive.typewriterWords = roles;
  directive.ngAfterViewInit();
  assert.equal(element['aria-hidden'], 'true');
  assert.equal(timers.size, 0);
  observer.emit(true);
  for (let count = 0; count < 1000 && !roles.every(role => observed.has(role)); count++) {
    const [id, callback] = timers.entries().next().value;
    timers.delete(id); callback();
  }
  assert.deepEqual(roles.filter(role => !observed.has(role)), []);
  observer.emit(false);
  assert.equal(timers.size, 0);
  media.matches = true; media.listener();
  assert.equal(element.textContent, roles[0]); assert.equal(timers.size, 0);
  media.matches = false; media.listener(); assert.equal(timers.size, 0);
  observer.emit(true); assert.equal(timers.size, 1);
  directive.ngOnDestroy(); assert.equal(timers.size, 0);
  assert.equal(observer.disconnected, true); assert.equal(media.removed, true);
  observer.emit(true); assert.equal(timers.size, 0);
});
