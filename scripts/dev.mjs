#!/usr/bin/env node
/**
 * Runs the whole stack for development: the Next.js frontend plus, when one
 * exists, the backend service.
 *
 *   node scripts/dev.mjs                 # frontend (:3000) + backend if present
 *   node scripts/dev.mjs --port 3001     # custom frontend port
 *   node scripts/dev.mjs --backend ../api  # explicit backend directory
 *   node scripts/dev.mjs --prod          # build, then serve both
 *   node scripts/dev.mjs --web-only      # skip backend detection
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const option = (name) => {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
};

const root = process.cwd();
const prod = flag('--prod');
const port = option('--port') ?? process.env.FRONTEND_PORT ?? '3000';
const isWindows = process.platform === 'win32';
const npm = isWindows ? 'npm.cmd' : 'npm';

const palette = { web: '\u001b[36m', api: '\u001b[35m', dim: '\u001b[2m', off: '\u001b[0m' };

function readScripts(dir) {
  const file = path.join(dir, 'package.json');
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8')).scripts ?? {};
  } catch {
    return null;
  }
}

function findBackend() {
  if (flag('--web-only')) return null;
  const explicit = option('--backend') ?? process.env.BACKEND_DIR;
  const candidates = explicit
    ? [path.resolve(root, explicit)]
    : ['backend', 'server', 'api', '../backend', '../server'].map((dir) => path.resolve(root, dir));

  for (const dir of candidates) {
    const scripts = readScripts(dir);
    if (scripts && (scripts.dev || scripts.start)) return { dir, scripts };
  }
  return null;
}

const services = [];
const backend = findBackend();

if (backend) {
  const script = prod && backend.scripts.start ? 'start' : 'dev';
  services.push({
    name: 'api',
    cwd: backend.dir,
    command: npm,
    args: ['run', script],
    url: null,
  });
}

services.push(
  prod
    ? { name: 'web', cwd: root, command: npm, args: ['run', 'build'], then: ['run', 'start', '--', '-p', port], url: `http://localhost:${port}` }
    : { name: 'web', cwd: root, command: npm, args: ['run', 'dev', '--', '-p', port], url: `http://localhost:${port}` },
);

const children = new Set();
let shuttingDown = false;

function prefix(name, line) {
  const color = palette[name] ?? palette.dim;
  return `${color}${name.padEnd(3)}${palette.off} ${palette.dim}|${palette.off} ${line}`;
}

function pipe(child, name) {
  for (const stream of [child.stdout, child.stderr]) {
    let buffer = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      for (const line of lines) process.stdout.write(`${prefix(name, line)}\n`);
    });
  }
}

function killTree(child) {
  if (!child || child.killed) return;
  if (isWindows) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) killTree(child);
  process.exit(code);
}

function commandLine(command, args) {
  // shell form keeps npm.cmd/.cmd resolution working on Windows without
  // tripping Node's shell:true + args deprecation.
  const quote = (value) => (/[\s"]/.test(value) ? `"${value.replace(/"/g, '\\"')}"` : value);
  return [command, ...args].map(quote).join(' ');
}

function launch(service) {
  const child = spawn(commandLine(service.command, service.args), {
    cwd: service.cwd,
    shell: true,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  children.add(child);
  pipe(child, service.name);
  child.on('exit', (code) => {
    children.delete(child);
    if (!shuttingDown && code !== 0) {
      process.stdout.write(`${prefix(service.name, `exited with code ${code}`)}\n`);
    }
    if (!shuttingDown) shutdown(code ?? 0);
  });
  return child;
}

async function waitFor(url, timeoutMs = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (response.ok || response.status < 500) return true;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 700));
  }
  return false;
}

async function main() {
  const web = services.find((service) => service.name === 'web');
  console.log(`${palette.web}web${palette.off} ${web.url}`);
  if (backend) {
    console.log(`${palette.api}api${palette.off} ${path.relative(root, backend.dir) || '.'} (${prod ? 'start' : 'dev'})`);
  } else {
    console.log(`${palette.dim}api  no backend configured - frontend only. Add backend/package.json or pass --backend <dir>.${palette.off}`);
  }
  console.log(`${palette.dim}ctrl+c stops everything${palette.off}\n`);

  if (prod) {
    const build = spawn(commandLine(npm, ['run', 'build']), { cwd: root, shell: true, stdio: 'inherit' });
    const code = await new Promise((resolve) => build.on('exit', resolve));
    if (code !== 0) shutdown(code ?? 1);
    services[services.length - 1] = { ...web, args: ['run', 'start', '--', '-p', port] };
  }

  for (const service of services) launch(service);

  if (await waitFor(web.url)) console.log(`\n${palette.web}ready${palette.off} ${web.url}\n`);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
process.on('exit', () => { for (const child of children) killTree(child); });

main().catch((error) => {
  console.error(error);
  shutdown(1);
});