const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');

const launcher = path.join(__dirname, 'edge-karma-launcher.sh');
// Shadow Bash exec even if the launcher regresses: safety tests must never launch Edge.
function probe(args, env = {}) {
  return spawnSync('bash', ['-c', 'exec() { printf __EDGE_LAUNCH__; }; wslpath() { printf "W:\\\\isolated"; }; source "$1" "${@:2}"', 'mock-edge', launcher, ...args], { encoding: 'utf8', timeout: 1500, env: { ...process.env, ...env } });
}
function scratch(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-launch-test-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  return base;
}
test('launcher rejects missing isolated profile before invoking Edge', () => {
  const result = probe(['--headless', 'http://localhost:9876/']);
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /isolated.*profile/i);
});

test('launcher rejects external URL and unapproved flags without a profile', () => {
  for (const arg of ['https://example.com/', '--load-extension=/tmp/unsafe', 'http://evil.example:9876/']) {
    const result = probe([arg]);
    assert.equal(result.status, 2, arg);
    assert.equal(result.stdout, '');
  }
});

test('accepts only a fresh empty Karma leaf under nested runtime TMPDIR (mocked exec)', t => {
  const base = scratch(t);
  const root = fs.mkdtempSync(path.join(base, 'runtime-'));
  const profile = fs.mkdtempSync(path.join(root, 'karma-'));
  const result = probe([`--user-data-dir=${profile}`, '--headless', '--remote-debugging-port=0', 'http://127.0.0.1:9876/?id=abc_123'], { TMPDIR: root });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '__EDGE_LAUNCH__');
  assert.equal(result.stderr, '');
});

test('rejects other roots, nonempty profiles, and symlink leaves (mocked exec)', t => {
  const base = scratch(t);
  const root = fs.mkdtempSync(path.join(base, 'runtime-'));
  const other = fs.mkdtempSync(path.join(base, 'other-'));
  const outside = fs.mkdtempSync(path.join(other, 'karma-'));
  const nonempty = fs.mkdtempSync(path.join(root, 'karma-'));
  fs.writeFileSync(path.join(nonempty, 'Existing'), '');
  const stale = fs.mkdtempSync(path.join(root, 'karma-'));
  const old = new Date(Date.now() - 600_000);
  fs.utimesSync(stale, old, old);
  const alias = path.join(root, 'karma-alias');
  fs.symlinkSync(outside, alias);
  for (const profile of [outside, nonempty, stale, alias, '/tmp/normal-browser-profile']) {
    const result = probe([`--user-data-dir=${profile}`, 'http://localhost:9876/'], { TMPDIR: root });
    assert.equal(result.status, 2, profile);
    assert.equal(result.stdout, '', profile);
    assert.match(result.stderr, /isolated.*profile/i, profile);
  }
});

test('Karma requests an ephemeral debugging port from ChromeHeadless', () => {
  let settings;
  require('../karma.conf.cjs')({ set(value) { settings = value; } });
  assert.deepEqual(settings.browsers, ['IsolatedChromeHeadless']);
  assert.equal(settings.retryLimit, 0);
  assert.equal(settings.processKillTimeout, 10000);
  assert.deepEqual(settings.customLaunchers.IsolatedChromeHeadless, { base: 'ChromeHeadless', flags: ['--remote-debugging-port=0'] });
});

test('audit collects console.error alongside runtime, log and HTTP failures', async () => {
  const { collectErrors } = await import(pathToFileURL(path.join(__dirname, 'audit-edge.mjs')).href);
  const events = [
    { method: 'Runtime.consoleAPICalled', params: { type: 'error', args: [{ value: 'bad' }] } },
    { method: 'Runtime.exceptionThrown', params: {} },
    { method: 'Log.entryAdded', params: { entry: { level: 'error' } } },
    { method: 'Network.responseReceived', params: { response: { status: 404 } } },
    { method: 'Runtime.consoleAPICalled', params: { type: 'log' } }
  ];
  assert.deepEqual(collectErrors(events), events.slice(0, 4));
});
