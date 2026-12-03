import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { product } from '../src/product.ts';

const require = createRequire(import.meta.url);
const { buildMaracaProjectBundleAsync } = require('@ccslabs/xtend/maraca');
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const out = 'dist';
await rm(out, { force: true, recursive: true });
await mkdir(out);
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const groups = await Promise.all(
    entries.map((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : path.join(dir, e.name)))
  );
  return groups.flat().sort();
}
const digest = createHash('sha256');
for (const name of [
  ...(await files('src')),
  ...(await files('public')),
  ...(await files('icons')),
  'scripts/build.mjs',
  'maraca.config.json',
  'logo.svg',
  'package-lock.json'
]) {
  digest.update(name).update(await readFile(name));
}
const version = digest.digest('hex').slice(0, 16);
const hook = 'offline-assets-' + version + '.js';
const result = await buildMaracaProjectBundleAsync(
  {
    config: 'maraca.config.json',
    pwa: {
      enabled: true,
      cacheMode: 'rezapp-' + version,
      businessLogicImport: './' + hook,
      manifest: {
        name: product.name,
        short_name: product.name,
        description: 'Wochenplan, Einkauf und Vorrat auf deinem Gerät.',
        theme_color: product.theme,
        background_color: product.background,
        start_url: './',
        scope: './',
        display: 'standalone'
      }
    }
  },
  { rootDir: root }
);
if (!result.ok) {
  console.error(result.status, result.diagnostics, result.build?.plan?.diagnostics);
  throw new Error('Maraca-Build fehlgeschlagen.');
}
await cp('public', out, { recursive: true });
await cp('logo.svg', out + '/logo.svg');
await build({
  entryPoints: ['src/ui/browser.mjs'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  external: ['./xtend.maraca.mjs', './runtime/xtend-maraca-native-view.mjs'],
  outfile: out + '/ui.mjs'
});
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const html = (await readFile('src/ui/index.html', 'utf8'))
  .replaceAll('{{name}}', escape(product.name))
  .replaceAll('{{theme}}', escape(product.theme));
await writeFile(out + '/index.html', html);
// The generated Maraca worker owns navigation and fetch. Its import hook only adds
// same-origin application assets, including the scope URL used for an offline restart.
const extras = [
  './',
  './ui.mjs',
  './logo.svg',
  ...(await files('public')).map((p) => './' + path.relative('public', p).split(path.sep).join('/'))
];
const hookSource = `const prefix = 'rezapp-assets-' + encodeURIComponent(self.registration.scope) + '-';
const name = prefix + ${JSON.stringify(version)};
self.addEventListener('install', event => event.waitUntil(caches.open(name).then(cache => cache.addAll(${JSON.stringify(extras)}))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(
  keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key))))));
`;
await writeFile(out + '/' + hook, hookSource);
const sdk = 'node_modules/@ccslabs/xtend';
await mkdir(out + '/licenses', { recursive: true });
await cp(sdk + '/LICENSE', out + '/licenses/XTend-LICENSE.txt');
await cp(sdk + '/xtendrmt/DOMPurify-LICENSE', out + '/licenses/DOMPurify-LICENSE.txt');
await cp(sdk + '/tools/xtensions/NOTICE', out + '/licenses/XTensions-NOTICE.txt');
console.log(
  product.name + ' gebaut · XTend ' + require('@ccslabs/xtend/package.json').version + ' · ' + out + '/'
);
