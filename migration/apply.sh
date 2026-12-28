#!/usr/bin/env bash
# Shivam Lottery Agency — TanStack Start → Vite + React SPA migration
#
# Run ONCE on a fresh clone of the repo (outside Lovable):
#   bash migration/apply.sh
#   npm install
#   npm run build
#
# After this runs, the Lovable preview will NO LONGER work for this checkout.
# Commit a backup branch before running.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

say() { printf "\033[1;35m[migrate]\033[0m %s\n" "$*"; }

if [ ! -f package.json ] || [ ! -d src ]; then
  echo "Run this from the project root." >&2
  exit 1
fi

say "Backing up originals to .migration-backup/"
mkdir -p .migration-backup
for f in package.json vite.config.ts tsconfig.json index.html src/main.tsx src/App.tsx src/router.tsx src/start.ts src/server.ts src/routeTree.gen.ts wrangler.jsonc; do
  [ -e "$f" ] && cp -r "$f" ".migration-backup/$(echo "$f" | tr '/' '_')" 2>/dev/null || true
done

say "Removing TanStack Start / SSR / Cloudflare Worker files"
rm -f  wrangler.jsonc nitro.json
rm -f  src/server.ts src/start.ts src/router.tsx src/routeTree.gen.ts
rm -f  src/lib/error-capture.ts src/lib/error-page.ts src/lib/lovable-error-reporting.ts
rm -f  src/integrations/supabase/auth-attacher.ts src/integrations/supabase/auth-middleware.ts src/integrations/supabase/client.server.ts
rm -rf .lovable .output dist .nitro .wrangler

say "Rewriting package.json"
node - <<'NODE'
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

const drop = [
  '@tanstack/react-router', '@tanstack/router-devtools',
  '@tanstack/router-plugin', '@tanstack/router-vite-plugin',
  '@lovable.dev/vite-tanstack-config', 'nitropack', 'h3', 'wrangler', 'vinxi'
];
for (const section of ['dependencies', 'devDependencies']) {
  if (!pkg[section]) continue;
  for (const name of Object.keys(pkg[section])) {
    if (drop.includes(name)
        || name.startsWith('@tanstack/start')
        || name.startsWith('@tanstack/react-start')
        || name.startsWith('@cloudflare/')) {
      delete pkg[section][name];
    }
  }
}

pkg.scripts = {
  dev: 'vite',
  build: 'vite build',
  preview: 'vite preview',
  lint: (pkg.scripts && pkg.scripts.lint) || 'eslint .'
};

pkg.dependencies = Object.assign({}, pkg.dependencies, {
  react: (pkg.dependencies && pkg.dependencies.react) || '^19.0.0',
  'react-dom': (pkg.dependencies && pkg.dependencies['react-dom']) || '^19.0.0',
  'react-router-dom': '^7.1.1',
  '@supabase/supabase-js': (pkg.dependencies && pkg.dependencies['@supabase/supabase-js']) || '^2.45.0',
  '@tanstack/react-query': (pkg.dependencies && pkg.dependencies['@tanstack/react-query']) || '^5.59.0'
});

pkg.devDependencies = Object.assign({}, pkg.devDependencies, {
  vite: '^7.0.0',
  '@vitejs/plugin-react': '^4.3.4',
  typescript: (pkg.devDependencies && pkg.devDependencies.typescript) || '^5.6.3',
  '@types/react': (pkg.devDependencies && pkg.devDependencies['@types/react']) || '^19.0.0',
  '@types/react-dom': (pkg.devDependencies && pkg.devDependencies['@types/react-dom']) || '^19.0.0',
  tailwindcss: (pkg.devDependencies && pkg.devDependencies.tailwindcss) || '^4.0.0',
  '@tailwindcss/vite': (pkg.devDependencies && pkg.devDependencies['@tailwindcss/vite']) || '^4.0.0'
});

pkg.type = 'module';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
NODE

say "Writing vite.config.ts"
cat > vite.config.ts <<'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false
  },
  server: { port: 8080, host: true }
});
EOF

say "Writing index.html"
cat > index.html <<'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#5B2A86" />
    <title>Shivam Lottery Agency — Kerala Government Authorized Lottery Distributor</title>
    <meta name="description" content="Kerala Government Authorized lottery distributor in Chittur, Palakkad. Daily Kerala lottery result updates, trusted ticket booking and prize claim assistance." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF

say "Writing src/main.tsx"
cat > src/main.tsx <<'EOF'
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import App from './App';
import './styles.css';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster richColors position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);
EOF

say "Writing src/App.tsx"
cat > src/App.tsx <<'EOF'
import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';

const Home          = lazy(() => import('./pages/Home'));
const Today         = lazy(() => import('./pages/Today'));
const Results       = lazy(() => import('./pages/Results'));
const LiveDraw      = lazy(() => import('./pages/LiveDraw'));
const Winners       = lazy(() => import('./pages/Winners'));
const Gallery       = lazy(() => import('./pages/Gallery'));
const About         = lazy(() => import('./pages/About'));
const Contact       = lazy(() => import('./pages/Contact'));
const Auth          = lazy(() => import('./pages/Auth'));
const Admin         = lazy(() => import('./pages/Admin'));
const Dashboard     = lazy(() => import('./pages/admin/Dashboard'));
const AdminResults  = lazy(() => import('./pages/admin/Results'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const NotFound      = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Loading…</div>}>
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/today"   element={<Today />} />
        <Route path="/results" element={<Results />} />
        <Route path="/live-draw" element={<LiveDraw />} />
        <Route path="/winners" element={<Winners />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/about"   element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/auth"    element={<Auth />} />
        <Route path="/admin"   element={<Admin />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="results"   element={<AdminResults />} />
          <Route path="settings"  element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
EOF

say "Converting src/routes/* into src/pages/*"
mkdir -p src/pages src/pages/admin
node - <<'NODE'
const fs = require('fs');
const path = require('path');

const map = {
  'index.tsx':           'pages/Home.tsx',
  'today.tsx':           'pages/Today.tsx',
  'results.tsx':         'pages/Results.tsx',
  'about.tsx':           'pages/About.tsx',
  'contact.tsx':         'pages/Contact.tsx',
  'auth.tsx':            'pages/Auth.tsx',
  'live-draw.tsx':       'pages/LiveDraw.tsx',
  'winners.tsx':         'pages/Winners.tsx',
  'gallery.tsx':         'pages/Gallery.tsx',
  'admin.tsx':           'pages/Admin.tsx',
  'admin.dashboard.tsx': 'pages/admin/Dashboard.tsx',
  'admin.results.tsx':   'pages/admin/Results.tsx',
  'admin.settings.tsx':  'pages/admin/Settings.tsx'
};

function removeRouteExport(source) {
  const marker = 'export const Route = createFileRoute';
  const start = source.indexOf(marker);
  if (start === -1) return source;

  const objectStart = source.indexOf('{', source.indexOf(')(', start));
  if (objectStart === -1) return source.slice(0, start) + source.slice(source.indexOf('\n', start) + 1);

  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = objectStart; i < source.length; i++) {
    const ch = source[i];
    const prev = source[i - 1];

    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quote && !(quote === '`' && prev === '\\')) {
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '{') depth++;
    if (ch === '}') {
      depth--;
      if (depth === 0) {
        const semi = source.indexOf(';', i);
        const end = semi === -1 ? i + 1 : semi + 1;
        return source.slice(0, start) + source.slice(end).replace(/^\s*\n/, '');
      }
    }
  }
  return source;
}

function convert(src) {
  let s = fs.readFileSync(src, 'utf8');
  const routerImports = new Set();
  s = s.replace(/import\s+\{([^}]*)\}\s+from\s+["']@tanstack\/react-router["'];?\n?/g, (_match, names) => {
    for (const raw of names.split(',')) {
      const name = raw.trim().split(/\s+as\s+/)[0];
      if (['Link', 'Outlet', 'Navigate', 'useNavigate', 'useParams', 'useLocation', 'NavLink'].includes(name)) {
        routerImports.add(name);
      }
      if (name === 'useRouterState') routerImports.add('useLocation');
    }
    return '';
  });
  s = removeRouteExport(s);
  s = s.replace(/useRouterState\s*\(\s*\{\s*select\s*:\s*\(?\s*(?:state|s)\s*\)?\s*=>\s*(?:state|s)\.location\.pathname\s*,?\s*\}\s*\)/g, 'useLocation().pathname');
  s = s.replace(/\b([A-Za-z_$][\w$]*)\s*\(\s*\{\s*to\s*:\s*([^,}]+)\s*\}\s*\)/g, '$1($2)');
  s = s.replace(/\s+preload=(?:"intent"|'intent'|\{["']intent["']\})/g, '');
  s = s.replace(/\s+activeProps=\{[^}]*\}/g, '');
  s = s.replace(/\s+inactiveProps=\{[^}]*\}/g, '');
  s = s.replace(/\s+activeOptions=\{[^}]*\}/g, '');

  if (/(<Link\b|<Outlet\b|<Navigate\b|<NavLink\b|useNavigate|useParams|useLocation)/.test(s)) {
    if (/<Link\b/.test(s)) routerImports.add('Link');
    if (/<Outlet\b/.test(s)) routerImports.add('Outlet');
    if (/<Navigate\b/.test(s)) routerImports.add('Navigate');
    if (/<NavLink\b/.test(s)) routerImports.add('NavLink');
    if (/useNavigate/.test(s)) routerImports.add('useNavigate');
    if (/useParams/.test(s)) routerImports.add('useParams');
    if (/useLocation/.test(s)) routerImports.add('useLocation');
  }
  s = s.replace(/import\s+\{([^}]*)\}\s+from\s+["']react-router-dom["'];?\n?/g, (_match, names) => {
    for (const raw of names.split(',')) {
      const name = raw.trim().split(/\s+as\s+/)[0];
      if (name) routerImports.add(name);
    }
    return '';
  });
  if (routerImports.size > 0) {
    s = `import { ${Array.from(routerImports).sort().join(', ')} } from 'react-router-dom';\n` + s;
  }
  if (!/export\s+default\s+/.test(s)) {
    const m = s.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(/);
    if (m) s += `\nexport default ${m[1]};\n`;
  }
  return s;
}

for (const [from, to] of Object.entries(map)) {
  const src = path.join('src/routes', from);
  const dst = path.join('src', to);
  if (!fs.existsSync(src)) { console.log('  skip (missing):', src); continue; }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, convert(src));
  console.log('  converted:', src, '->', dst);
}

fs.writeFileSync('src/pages/NotFound.tsx', `import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center text-center px-4">
      <div>
        <h1 className="text-6xl font-bold">404</h1>
        <p className="mt-2 text-muted-foreground">Page not found</p>
        <Link to="/" className="mt-6 inline-block underline">Go home</Link>
      </div>
    </div>
  );
}
`);

for (const [file, label] of [
  ['src/pages/LiveDraw.tsx', 'Live Draw'],
  ['src/pages/Winners.tsx', 'Winners'],
  ['src/pages/Gallery.tsx', 'Gallery'],
]) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, `import { PublicLayout } from '@/components/public-layout';
export default function ${label.replace(/\s+/g, '')}Page() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <h1 className="text-4xl font-bold">${label}</h1>
        <p className="mt-2 text-muted-foreground">This section will be updated soon.</p>
      </section>
    </PublicLayout>
  );
}
`);
  }
}
NODE

say "Removing old src/routes/ and sitemap server route"
rm -rf src/routes

say "Rewriting Supabase client (browser-only)"
cat > src/integrations/supabase/client.ts <<'EOF'
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

if (!url || !key) {
  throw new Error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY in .env');
}

export const supabase = createClient<Database>(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, storage: localStorage }
});
EOF

say "Patching remaining TanStack Router APIs project-wide"
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -print0 | while IFS= read -r -d '' f; do
  sed -i.bak -E "s#from ['\"]@tanstack/react-router['\"]#from 'react-router-dom'#g" "$f"
  sed -i.bak -E "s/useRouterState/useLocation/g" "$f"
  sed -i.bak -E "s/[[:space:]]+preload=\"intent\"//g" "$f"
  rm -f "$f.bak"
done

node - <<'NODE'
const fs = require('fs');
const path = require('path');

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : file;
  });
}

const offenders = [];
for (const file of walk('src')) {
  if (!/\.[cm]?[tj]sx?$/.test(file)) continue;
  const s = fs.readFileSync(file, 'utf8');
  if (/@tanstack\/react-router|createFileRoute|useRouterState|preload=["']intent["']|Route\.use/.test(s)) {
    offenders.push(file);
  }
}

if (offenders.length) {
  console.error('TanStack Router migration incomplete. Remaining references:');
  for (const file of offenders) console.error(`  - ${file}`);
  process.exit(1);
}
NODE

say "Writing scripts/package-hostinger.mjs"
mkdir -p scripts
cat > scripts/package-hostinger.mjs <<'EOF'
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
EOF

node - <<'NODE'
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.scripts = Object.assign({}, pkg.scripts, {
  'package:hostinger': 'npm run build && node scripts/package-hostinger.mjs'
});
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
NODE

say "Writing public/.htaccess"
mkdir -p public
cat > public/.htaccess <<'EOF'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

<IfModule mod_headers.c>
  <FilesMatch "\.(?:js|css|woff2?|ttf|otf|svg|png|jpe?g|gif|webp|avif|ico)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set X-Frame-Options "SAMEORIGIN"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json image/svg+xml
</IfModule>

ErrorDocument 404 /index.html
EOF

say "Writing public/_redirects"
echo "/*    /index.html   200" > public/_redirects

say "Done."
echo
echo "Next:"
echo "  1) npm install"
echo "  2) npm run build"
echo "  3) Upload contents of dist/ to Hostinger public_html/"
echo
echo "Originals are in .migration-backup/ if you need to roll back."
