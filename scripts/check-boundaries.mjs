/** Fails when a module imports something it is not allowed to know about. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const allowed = {
  'packages/contracts': [], 'packages/ui-theme': ['react', 'lucide-react', '@fontsource'],
  'packages/providers': ['@openheygen/contracts'], 'packages/studio-core': ['@openheygen/contracts'],
  'apps/web': ['@openheygen/contracts', '@openheygen/providers', '@openheygen/studio-core', '@openheygen/ui-theme', 'react', 'react-dom', 'lucide-react', '@mediapipe/tasks-vision'],
  // Plain JavaScript with nothing to install. It meets the page only through its web protocol.
  'apps/runner': ['node:'],
};
/** Tests follow the same rules, plus these tools. */
const testOnly = ['vitest', 'fake-indexeddb', 'node:buffer', 'node:fs'];
const isTest = (f) => /\.(test|spec)\.[cm]?tsx?$|[\\/]src[\\/]test[\\/]/.test(f);
const files = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? files(p) : /\.([cm]?tsx?|[cm]?js|css)$/.test(n) ? [p] : []; });
const problems = [];
for (const group of ['packages', 'apps']) for (const n of readdirSync(group)) if (statSync(join(group, n)).isDirectory() && !allowed[`${group}/${n}`]) problems.push(`${group}/${n}: has no import rules. Add it to scripts/check-boundaries.mjs`);
for (const [mod, ok] of Object.entries(allowed)) for (const f of files(join(mod, 'src'))) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(?:from\s+|import\s*\(?\s*|@import\s+)['"]([^'"]+)['"]/g)) {
    const spec = m[1];
    if (spec.startsWith('.')) { if (relative(mod, join(f, '..', spec)).startsWith('..')) problems.push(`${f}: reaches outside its module (${spec})`); continue; }
    if (/^@openheygen\/[^/]+\/.+/.test(spec) && spec !== '@openheygen/ui-theme/theme.css') problems.push(`${f}: deep import ${spec}`);
    if (!(isTest(f) ? [...ok, ...testOnly] : ok).some((o) => spec === o || spec.startsWith(`${o}/`) || ((o === '@fontsource' || o === 'node:') && spec.startsWith(o)))) problems.push(`${f}: ${mod} may not import ${spec}`);
  }
}
// Page, theme and core must not name a vendor: features work with any provider.
for (const f of ['apps/web/src', 'packages/studio-core/src', 'packages/ui-theme/src'].flatMap(files))
  if (/imagineart|elevenlabs|openai|replicate\b|kokoro|echomimic|fal\.run|fal-ai/i.test(readFileSync(f, 'utf8'))) problems.push(`${f}: names a vendor; use the provider contract`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Module boundaries OK');
