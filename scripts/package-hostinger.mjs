import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const out = path.join(root, 'hostinger-public_html');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run npm run build first.');
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const name of ['index.html', 'assets', '.htaccess', '_redirects']) {
  const fromDist = path.join(dist, name);
  const fromPublic = path.join(root, 'public', name);
  const source = fs.existsSync(fromDist) ? fromDist : fromPublic;
  if (!fs.existsSync(source)) {
    console.error(`Missing ${name}. Expected ${fromDist} or ${fromPublic}.`);
    process.exit(1);
  }
  fs.cpSync(source, path.join(out, name), { recursive: true });
}

const unexpected = ['server', 'client', 'nitro.json', 'package.json', 'package-lock.json'];
const found = unexpected.filter((name) => fs.existsSync(path.join(out, name)));
if (found.length) {
  console.error(`Unexpected server build files in Hostinger package: ${found.join(', ')}`);
  process.exit(1);
}

console.log('Hostinger package ready: hostinger-public_html/');
console.log('Upload the contents of this folder to Hostinger public_html/.');
