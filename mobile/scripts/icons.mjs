// Copies the outlines of the Tabler icons the app uses into src/components/common/iconPaths.json.
// Usage: npm i --no-save @tabler/icons && node scripts/icons.mjs [path to icons/outline]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
const dir = process.argv[2] ?? 'node_modules/@tabler/icons/icons/outline';
const files = d => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(`${d}/${f.name}`) : [`${d}/${f.name}`]);
const names = new Set(['circle-check']);
for (const f of files('src').filter(f => /\.(tsx?|json)$/.test(f) && !f.includes('iconPaths')))
  for (const m of readFileSync(f, 'utf8').matchAll(/["'](?:ti ti-|ti-)([a-z0-9-]+)["']/g)) names.add(m[1]);
const out = {};
for (const n of [...names].sort()) {
  if (!existsSync(`${dir}/${n}.svg`)) { console.warn('No icon called', n); continue; }
  out[n] = [...readFileSync(`${dir}/${n}.svg`, 'utf8').matchAll(/ d="([^"]+)"/g)].map(m => m[1]).filter(d => d !== 'M0 0h24v24H0z');
}
writeFileSync('src/components/common/iconPaths.json', JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length, 'icons');
