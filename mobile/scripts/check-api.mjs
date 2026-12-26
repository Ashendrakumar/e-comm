// Checks that an address is a TechZone store the app can use. It only reads public endpoints.
// Usage: npm run check:api -- https://your-store.example.com
const input = (process.argv[2] ?? '').trim().replace(/\/+$/, '');
if (!/^https?:\/\//.test(input)) {
  console.error('Give the store address, starting with https://');
  process.exit(1);
}
const base = /\/api\/v\d+$/.test(input) ? input : `${input}/api/v1`;
if (base.startsWith('http://')) console.warn('Warning: phones block plain http in released apps. Use https.');
const checks = {
  'config/': (d) => d.store?.name && `store is "${d.store.name}"`,
  'products/': (d) => Array.isArray(d.results) && `${d.count} products`,
  'categories/tree/': (d) => Array.isArray(d) && `${d.length} main categories`,
  'home/': (d) => Array.isArray(d.featured_products) && 'home screen ready',
};
let failed = false;
for (const [path, read] of Object.entries(checks)) {
  try {
    const res = await fetch(`${base}/${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(60000), // a sleeping server needs time to wake
    });
    const found = res.ok && read(await res.json());
    if (!found) throw new Error(res.ok ? 'unexpected answer' : `HTTP ${res.status}`);
    console.log(`ok    ${path}  ${found}`);
  } catch (e) {
    failed = true;
    console.log(`FAIL  ${path}  ${e.cause?.code ?? e.message}`);
  }
}
console.log(failed ? '\nThe app cannot use this address yet.' : `\nReady. Set EXPO_PUBLIC_API_URL=${base}`);
process.exitCode = failed ? 1 : 0;
