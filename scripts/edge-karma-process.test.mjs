import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, symlinkSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EventEmitter } from 'node:events';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validate, cleanupCommand, run, matchesProfileCommandLine } from './edge-karma-process.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'edge-helper-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const profile = mkdtempSync(join(root, 'karma-'));
  const env = { TMPDIR: root, WSL_DISTRO_NAME: 'Ubuntu-24_04' };
  const win = `\\\\wsl.localhost\\${env.WSL_DISTRO_NAME}\\${profile.slice(1).replaceAll('/', '\\')}`;
  return { root, profile, win, env, args: [profile, win, '--headless', '--remote-debugging-port=0', 'http://localhost:9876/?id=abc_123'] };
}

test('rejects unsafe profile, translation, URL and flags without spawning', t => {
  const f = fixture(t);
  const foreign = mkdtempSync(join(f.root, 'karma-'));
  writeFileSync(join(foreign, 'Existing'), '');
  const alias = join(f.root, 'karma-alias');
  symlinkSync(f.profile, alias);
  const cases = [
    [[alias, ...f.args.slice(1)], f.env],
    [[foreign, ...f.args.slice(1)], f.env],
    [f.args, { ...f.env, TMPDIR: '/etc' }],
    [f.args, { ...f.env, WSL_DISTRO_NAME: 'Ubuntu;evil' }],
    [[f.profile, 'W:\\wrong', ...f.args.slice(2)], f.env],
    [[...f.args.slice(0, -1), 'https://example.com/'], f.env],
    [[...f.args, 'http://evil.example:9876/'], f.env],
    [[...f.args.slice(0, -1), '--load-extension=/tmp/a', f.args.at(-1)], f.env],
    [[...f.args.slice(0, -1), 'http://localhost:9876/', f.args.at(-1)], f.env],
    [[...f.args.slice(0, -2), '--remote-debugging-port=1234', f.args.at(-1)], f.env]
  ];
  for (const [args, env] of cases) {
    assert.throws(() => run(args, { env, spawn: () => assert.fail('spawned unsafe input') }));
  }
});

test('direct CLI refuses invalid inputs before any browser or cleanup launch', () => {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./edge-karma-process.mjs', import.meta.url)), '/tmp/not-karma', 'bad', 'https://evil.example/'], { encoding: 'utf8', timeout: 2000 });
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /isolated.*profile/i);
});

test('only one exact --user-data-dir argument identifies an Edge root', t => {
  const { win } = fixture(t);
  const yes = [
    `msedge.exe --user-data-dir=${win} --headless`,
    `msedge.exe --user-data-dir="${win}" --headless`,
    `msedge.exe "--user-data-dir=${win}" --headless`
  ];
  const no = [
    `msedge.exe --user-data-dir=${win}-other --headless`,
    `msedge.exe --user-data-dir=${win.slice(0, -1)} --headless`,
    `msedge.exe --user-data-dir=C:\\personal --file=${win}`,
    `msedge.exe --user-data-dir=C:\\personal "C:\\file ${win}"`,
    `msedge.exe --user-data-dir=C:\\personal --user-data-dir=${win}`,
    `msedge.exe --user-data-dir=${win} --user-data-dir=C:\\personal`,
    `msedge.exe --user-data-dir=${win} --user-data-dir=${win}`,
    `msedge.exe --user-data-dir=C:\\unrelated`,
    `msedge.exe "https://example.org/?note= --user-data-dir=${win} trailing"`,
    `msedge.exe "--user-data-dir=${win}`,
    `msedge.exe --user-data-dir=${win} "unbalanced`,
    `msedge.exe --user-data-dir=${win} "escaped\\\"quote"`
  ];
  for (const line of yes) assert.equal(matchesProfileCommandLine(line, win), true, line);
  for (const line of no) assert.equal(matchesProfileCommandLine(line, win), false, line);
});

test('cleanup script quotes profile and scopes roots to exact profile-bearing Edge command lines and descendants', t => {
  const f = fixture(t);
  assert.deepEqual(validate(f.args, f.env).args, [`--user-data-dir=${f.win}`, ...f.args.slice(2)]);
  const script = cleanupCommand("C:\\profile' ; Stop-Process -Id 1; '");
  assert.match(script, /'C:\\profile'' ; Stop-Process -Id 1; '''/);
  assert.match(script, /\.Name -eq 'msedge.exe'/);
  assert.match(script, /\$quoted/);
  assert.match(script, /\$tokens/);
  assert.match(script, /\$profile/);
  assert.doesNotMatch(script, /\[regex\]::IsMatch|\.Contains\(\$profile\)/);
  assert.match(script, /Wait-Process -Id .* -Timeout 4 -ErrorAction Stop/);
  assert.match(script, /Get-CimInstance Win32_Process.*\$ids\.Contains/);
  assert.match(script, /throw 'Scoped Edge processes remain'/);
  assert.match(script, /\$ids\.Contains\(\[int\]\$p\.ParentProcessId\)/);
  assert.match(script, /Stop-Process -Id \$p\.ProcessId -Force -ErrorAction Stop/);
  assert.doesNotMatch(script, /ExecutionPolicy|\.ps1|Get-Content/);
});

test('termination starts one mocked cleanup, waits for it, then reports failure; child exit cannot duplicate it', t => {
  const f = fixture(t);
  const signals = new EventEmitter();
  const calls = [];
  const completed = [];
  const browser = new EventEmitter();
  browser.killed = false;
  browser.kill = () => { browser.killed = true; return true; };
  const ps = new EventEmitter();
  ps.kill = () => true;
  run(f.args, { env: f.env, signals, finish: code => completed.push(code), spawn: (cmd, args, opts) => {
    calls.push({ cmd, args, opts });
    return calls.length === 1 ? browser : ps;
  } });
  assert.equal(calls.length, 1);
  signals.emit('SIGTERM');
  signals.emit('SIGINT');
  browser.emit('exit', 0, null);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].cmd, '/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe');
  assert.deepEqual(calls[1].args.slice(0, 3), ['-NoProfile', '-NonInteractive', '-Command']);
  assert.equal(completed.length, 0);
  ps.emit('exit', 0, null);
  assert.deepEqual(completed, [1]);
  assert.equal(browser.killed, true);
  assert.equal(signals.listenerCount('SIGTERM'), 0);
});

test('cleanup failure cannot produce a successful verdict', t => {
  const f = fixture(t);
  const browser = new EventEmitter();
  browser.killed = true;
  const ps = new EventEmitter();
  const result = [];
  const previous = console.error;
  const errors = [];
  console.error = message => errors.push(message);
  try {
    run(f.args, { env: f.env, signals: new EventEmitter(), finish: code => result.push(code), spawn: cmd => cmd.endsWith('/powershell.exe') ? ps : browser });
    browser.emit('exit', 0, null);
    ps.emit('exit', 1, null);
    assert.deepEqual(result, [1]);
    assert.match(errors.join(' '), /Scoped Edge cleanup failed/);
  } finally { console.error = previous; }
});

test('normal child exit retains its code only after mocked cleanup succeeds', t => {
  const f = fixture(t);
  const browser = new EventEmitter();
  browser.killed = true;
  const ps = new EventEmitter();
  const result = [];
  run(f.args, { env: f.env, signals: new EventEmitter(), finish: code => result.push(code), spawn: cmd => cmd.endsWith('/powershell.exe') ? ps : browser });
  browser.emit('exit', 0, null);
  assert.deepEqual(result, []);
  ps.emit('exit', 0, null);
  assert.deepEqual(result, [0]);
});
