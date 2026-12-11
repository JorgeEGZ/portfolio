// Keep Karma's disposable profile alive until the Windows browser tree has closed.
import { spawn } from 'node:child_process';
import { lstatSync, realpathSync, readdirSync } from 'node:fs';
import { basename, posix } from 'node:path';
import { pathToFileURL } from 'node:url';

const edge = '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const powershell = '/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const allowed = new Set(['--enable-automation', '--no-default-browser-check', '--no-first-run', '--disable-default-apps', '--disable-popup-blocking', '--disable-translate', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-device-discovery-notifications', '--headless', '--disable-gpu', '--disable-dev-shm-usage']);
const profileError = 'Explicit isolated fresh empty Karma profile required';
function check(condition, message) { if (!condition) throw new Error(message); }

export function validate(argv, env = process.env, fs = { lstatSync, realpathSync, readdirSync }, now = Date.now()) {
  check(argv.length >= 3, 'Profile, Windows translation and local Karma URL required');
  const [profile, windowsProfile, ...args] = argv;
  const root = fs.realpathSync(env.TMPDIR || '/tmp');
  check((root === '/tmp' || root.startsWith('/tmp/') || root === '/var/tmp' || root.startsWith('/var/tmp/')) &&
    posix.isAbsolute(profile) && profile === `${root}/${basename(profile)}` && /^karma-[A-Za-z0-9_-]+$/.test(basename(profile)), profileError);
  const stat = fs.lstatSync(profile);
  check(stat.isDirectory() && !stat.isSymbolicLink() && stat.uid === process.getuid() &&
    now >= stat.mtimeMs && now - stat.mtimeMs <= 300000 && fs.readdirSync(profile).length === 0, profileError);
  check(/^[A-Za-z0-9_-]+$/.test(env.WSL_DISTRO_NAME || ''), 'Safe WSL distro required');
  const expected = `\\\\wsl.localhost\\${env.WSL_DISTRO_NAME}\\${profile.slice(1).replaceAll('/', '\\')}`;
  check(windowsProfile === expected, 'Invalid Windows profile translation');
  let urlCount = 0;
  for (const arg of args) {
    if (/^http:\/\/(localhost|127\.0\.0\.1):[0-9]{1,5}\/(\?id=[A-Za-z0-9_-]+)?$/.test(arg)) {
      const port = Number(new URL(arg).port);
      check(port > 0 && port <= 65535 && ++urlCount === 1, 'Only one local Karma URL is allowed');
    } else if (arg.startsWith('--remote-debugging-port=')) {
      check(arg === '--remote-debugging-port=0', 'Only ephemeral debugging port is allowed');
    } else check(allowed.has(arg), 'Unapproved Edge argument or external URL');
  }
  check(urlCount === 1, 'Local Karma URL required');
  return { windowsProfile, args: [`--user-data-dir=${windowsProfile}`, ...args] };
}

// Conservative tokenization: structural quotes group whitespace; ambiguous escaped
// quotes and unbalanced quotes invalidate the entire command line.
export function matchesProfileCommandLine(commandLine, profile) {
  const tokens = [];
  let part = '', quoted = false, started = false;
  for (let i = 0; i < commandLine.length; i++) {
    const c = commandLine[i];
    if (c === '"') {
      if (i > 0 && commandLine[i - 1] === '\\') return false;
      quoted = !quoted;
      started = true;
    } else if (/\s/.test(c) && !quoted) {
      if (started) tokens.push(part);
      part = '';
      started = false;
    } else {
      part += c;
      started = true;
    }
  }
  if (quoted) return false;
  if (started) tokens.push(part);
  const flags = tokens.filter(token => token.startsWith('--user-data-dir='));
  return flags.length === 1 && flags[0] === `--user-data-dir=${profile}`;
}

// A single-quoted PowerShell literal cannot interpolate; double the only escape character.
export function cleanupCommand(windowsProfile) {
  const literal = `'${windowsProfile.replaceAll("'", "''")}'`;
  return `$ErrorActionPreference = 'Stop'; $profile = ${literal}; ` +
    "function Test-ProfileArgs([string]$line, [string]$profile) { " +
    "$tokens = [System.Collections.Generic.List[string]]::new(); $part = [System.Text.StringBuilder]::new(); $quoted = $false; $started = $false; " +
    "for ($i = 0; $i -lt $line.Length; $i++) { $c = $line[$i]; " +
    "if ($c -eq '\"') { if ($i -gt 0 -and $line[$i-1] -eq '\\') { return $false }; $quoted = -not $quoted; $started = $true } " +
    "elseif ([char]::IsWhiteSpace($c) -and -not $quoted) { if ($started) { $tokens.Add($part.ToString()); [void]$part.Clear(); $started = $false } } " +
    "else { [void]$part.Append($c); $started = $true } }; " +
    "if ($quoted) { return $false }; if ($started) { $tokens.Add($part.ToString()) }; " +
    "$flags = @($tokens | Where-Object { $_.StartsWith('--user-data-dir=', [StringComparison]::Ordinal) }); " +
    "return ($flags.Count -eq 1 -and $flags[0] -ceq ('--user-data-dir=' + $profile)) }; " +
    "$all = @(Get-CimInstance Win32_Process); " +
    "$roots = @($all | Where-Object { $_.Name -eq 'msedge.exe' -and $_.CommandLine -and (Test-ProfileArgs $_.CommandLine $profile) }); " +
    "$ids = [System.Collections.Generic.HashSet[int]]::new(); " +
    "foreach ($p in $roots) { [void]$ids.Add([int]$p.ProcessId) }; " +
    "do { $added = $false; foreach ($p in $all) { if ($ids.Contains([int]$p.ParentProcessId) -and $ids.Add([int]$p.ProcessId)) { $added = $true } } } while ($added); " +
    "$children = @($all | Where-Object { $ids.Contains([int]$_.ProcessId) } | Sort-Object CreationDate -Descending); " +
    "foreach ($p in $children) { if (Get-Process -Id $p.ProcessId -ErrorAction SilentlyContinue) { Stop-Process -Id $p.ProcessId -Force -ErrorAction Stop } }; " +
    "$live = @($ids | Where-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue }); " +
    "if ($live.Count -gt 0) { Wait-Process -Id $live -Timeout 4 -ErrorAction Stop }; " +
    "$remaining = @(Get-CimInstance Win32_Process | Where-Object { $ids.Contains([int]$_.ProcessId) }); " +
    "if ($remaining.Count -gt 0) { throw 'Scoped Edge processes remain' }";
}

export function run(argv, deps = {}) {
  const launch = deps.spawn || spawn;
  const signals = deps.signals || process;
  const finish = deps.finish || (code => process.exit(code));
  const config = validate(argv, deps.env || process.env, deps.fs, deps.now ?? Date.now());
  let child;
  let cleaning = false;
  let ended = false;
  let signalReceived = false;
  const complete = code => {
    if (ended) return;
    ended = true;
    signals.removeListener('SIGTERM', terminate);
    signals.removeListener('SIGINT', terminate);
    finish(code);
  };
  const cleanup = (code = 1) => {
    if (cleaning) return;
    cleaning = true;
    const ps = launch(powershell, ['-NoProfile', '-NonInteractive', '-Command', cleanupCommand(config.windowsProfile)], { stdio: 'ignore', windowsHide: true });
    let done = false;
    const settle = (ok, detail) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (!ok) console.error(`Scoped Edge cleanup failed: ${detail}`);
      if (child && !child.killed) child.kill('SIGTERM');
      complete(ok && !signalReceived ? code : 1);
    };
    const timer = setTimeout(() => { ps.kill('SIGKILL'); settle(false, 'timeout after 7000ms'); }, 7000);
    ps.once('error', err => settle(false, err.message));
    ps.once('exit', (status, sig) => settle(status === 0 && !sig, `exit ${status}, signal ${sig}`));
  };
  const terminate = () => { signalReceived = true; cleanup(); };
  signals.on('SIGTERM', terminate);
  signals.on('SIGINT', terminate);
  try {
    child = launch(edge, config.args, { stdio: 'inherit', windowsHide: true });
    child.once('error', err => { console.error(`Edge launch failed: ${err.message}`); cleanup(); });
    child.once('exit', (code, sig) => cleanup(sig ? 1 : (code ?? 1)));
  } catch (err) {
    signals.removeListener('SIGTERM', terminate);
    signals.removeListener('SIGINT', terminate);
    throw err;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { run(process.argv.slice(2)); } catch (err) { console.error(err.message); process.exitCode = 2; }
}
