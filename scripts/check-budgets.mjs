import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = resolve(process.cwd(), 'dist');
const ASSETS = join(DIST, 'assets');

const LIMITS_KB = {
  initialJs: 110,
  engineJs: 20,
  labsJs: 20,
  css: 12,
};

function gzBytes(filePath) {
  return gzipSync(readFileSync(filePath), { level: 9 }).length;
}

function kb(bytes) {
  return bytes / 1024;
}

const indexHtml = readFileSync(join(DIST, 'index.html'), 'utf-8');
const initialRefs = new Set();
for (const match of indexHtml.matchAll(/["']\/assets\/([^"']+\.(?:js|css))["']/g)) {
  initialRefs.add(match[1]);
}

const files = readdirSync(ASSETS);

let initialJsBytes = 0;
let engineJsBytes = 0;
let labsJsBytes = 0;
let cssBytes = 0;

for (const file of files) {
  const full = join(ASSETS, file);
  if (file.endsWith('.css')) {
    cssBytes += gzBytes(full);
    continue;
  }
  if (!file.endsWith('.js')) continue;

  const size = gzBytes(full);
  if (/latentField/i.test(file)) {
    engineJsBytes += size;
  } else if (/KeywordVsMeaning|CouncilCost|SeazeraStepper/i.test(file)) {
    labsJsBytes += size;
  } else if (initialRefs.has(file) || /^(index|entry-client|react-vendor)-/.test(file)) {
    initialJsBytes += size;
  }
}

const rows = [
  { name: 'Initial JS (entry + vendor)', actual: kb(initialJsBytes), limit: LIMITS_KB.initialJs },
  { name: 'WebGL engine chunk', actual: kb(engineJsBytes), limit: LIMITS_KB.engineJs },
  { name: 'Proof Labs total', actual: kb(labsJsBytes), limit: LIMITS_KB.labsJs },
  { name: 'CSS total', actual: kb(cssBytes), limit: LIMITS_KB.css },
];

let failed = false;
console.log('Bundle budgets (gzip):');
for (const row of rows) {
  const ok = row.actual <= row.limit;
  if (!ok) failed = true;
  const tag = ok ? 'PASS' : 'FAIL';
  console.log(`  [${tag}] ${row.name}: ${row.actual.toFixed(2)} KB / ${row.limit} KB`);
}

if (failed) {
  process.exit(1);
}
