import { copyFile, lstat, mkdir, readFile, rm } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(new URL('./publish-files.json', import.meta.url), 'utf8'));
const target = join(root, 'dist');

if (!Array.isArray(manifest) || !manifest.includes('index.html') || new Set(manifest).size !== manifest.length) {
  throw new Error('Invalid publication manifest.');
}
for (const file of manifest) {
  if (!/^(?:index\.html|demo-data\.js|(?:assets|src)\/[a-z0-9][a-z0-9/.-]*\.(?:css|m?js|svg|png|webp|woff2))$/.test(file)
      || file.split('/').some(segment => !segment || segment === '..' || segment.startsWith('.'))) {
    throw new Error('Unexpected publication path: ' + file);
  }
  let location = root;
  for (const segment of file.split('/')) {
    location = join(location, segment);
    if ((await lstat(location)).isSymbolicLink()) throw new Error('Symlink in publication manifest: ' + file);
  }
  if (!(await lstat(resolve(root, file))).isFile()) throw new Error('Publication path is not a file: ' + file);
}
if (basename(target) !== 'dist') throw new Error('Invalid output directory.');
await rm(target, { recursive: true, force: true });
for (const file of manifest) {
  const output = join(target, file);
  await mkdir(dirname(output), { recursive: true });
  await copyFile(join(root, file), output);
}
console.log('Built ' + manifest.length + ' reviewed files in dist/.');
