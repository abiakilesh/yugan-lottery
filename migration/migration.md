# Shivam Lottery Agency — Vite SPA Migration Pack

This folder contains a one-shot migration script that converts the Lovable
(TanStack Start + SSR + Cloudflare Worker) project into a plain
**Vite + React + React Router DOM SPA** that deploys to **Hostinger Shared Hosting**.

> ⚠️ **Do not run this inside Lovable.** It will permanently break the Lovable
> preview for this checkout. Run it on a local clone or a separate branch.

---

## Purpose

- Strip TanStack Start, SSR, Nitro, Cloudflare Worker, `wrangler.jsonc`, and
  `@lovable.dev/vite-tanstack-config`.
- Replace TanStack Router with **React Router DOM** (`BrowserRouter`).
- Keep every page, component, style, Supabase auth, admin dashboard, results,
  uploads, search/filter, CSV export, and responsive layout.
- Produce a clean static build:

  ```
  dist/
  ├── index.html
  ├── assets/
  ├── .htaccess
  └── _redirects
  ```

  No `dist/server`, no `dist/client`, no Nitro, no Workers.

---

## Requirements

- Node.js **20+**
- npm 10+ (or pnpm / bun)
- Linux or macOS shell. On Windows use **WSL** or **Git Bash**.

---

## 1. Clone the repo

```bash
git clone <your-repo-url> shivam-lottery
cd shivam-lottery
git checkout -b migrate/vite-spa
```

Working on a branch lets you discard the migration if anything goes wrong.

---

## 2. Run the migration

```bash
bash migration/apply.sh
npm install
npm run build
npm run package:hostinger
```

### Expected output

```
dist/
├── index.html
├── assets/
│   ├── index-XXXXXXXX.js
│   ├── index-XXXXXXXX.css
│   └── ... (images, fonts, chunks)
├── .htaccess
└── _redirects
```

Verify:

```bash
ls -la dist
# index.html  assets/  .htaccess  _redirects
```

Create the upload-ready folder:

```bash
npm run package:hostinger
ls -la hostinger-public_html
# index.html  assets/  .htaccess  _redirects
```

`hostinger-public_html/` contains only the files Hostinger needs and is safe to
upload directly into `public_html/`.

There must be **no** `dist/server/`, `dist/client/`, `nitro.json`, or
`package.json` inside `dist/`.

---

## 3. Configure environment variables

Create a `.env` file in the project root **before** `npm run build`:

```
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-anon-key>
```

Use the publishable / anon key only — never the service role key.

---

## 4. Deploy to Hostinger

1. Log in to **Hostinger → hPanel → File Manager**.
2. Open `public_html/`.
3. Back up and delete any old files.
4. Run `npm run package:hostinger`.
5. Upload **the contents of `hostinger-public_html/`** (or `dist/`) into
   `public_html/`. Drag-and-drop, or upload a zip and extract.
6. Confirm `public_html/.htaccess` and `public_html/_redirects` are present
   (enable "Show Hidden Files" in File Manager if `.htaccess` is hidden).
7. Visit your domain. Refresh a deep link such as `/results` to confirm SPA
   routing works.

### HTTPS

Hostinger provisions free Let's Encrypt SSL under **Hosting → SSL**. The
included `.htaccess` does NOT force HTTPS — uncomment the redirect block if
you want a 301 to HTTPS.

---

## Rollback

`apply.sh` backs up the originals into `.migration-backup/` before changing
anything.

```bash
# Discard everything and return to the pre-migration branch
git checkout main
git branch -D migrate/vite-spa

# Or restore individual files from the backup
cp .migration-backup/package.json package.json
cp .migration-backup/vite.config.ts vite.config.ts
```

If you already committed, revert with:

```bash
git reset --hard <commit-before-migration>
```

---

## Troubleshooting

### Blank page on Hostinger
Open DevTools console. Most likely cause: missing `.env` at build time →
Supabase client throws on load. Add `.env`, rebuild, re-upload `dist/`.

### 404 on refresh / deep links
`.htaccess` is missing from `public_html/`. Enable "Show Hidden Files" in
Hostinger File Manager and re-upload. `mod_rewrite` is on by default at
Hostinger.

### `Cannot find module '@tanstack/react-router'`
The migration now fails fast if any source file still contains TanStack Router
APIs. Re-run `bash migration/apply.sh` on a fresh clone. If you added custom
routes after this pack was created, search for `@tanstack/react-router`,
`createFileRoute`, `useRouterState`, `Route.use`, and `preload="intent"`, then
replace them with React Router DOM equivalents.

### `useRouterState is not exported by react-router-dom`
Replace `useRouterState` with `useLocation`:

```tsx
import { Link, useLocation } from "react-router-dom";

const path = useLocation().pathname;
```

The migration script applies this replacement automatically for the bundled
Shivam Lottery routes and components.

### Links with `params={{ ... }}`
TanStack `<Link to="/x/$id" params={{ id }}>` becomes
`<Link to={\`/x/${id}\`}>` in React Router DOM. The script does **not**
rewrite these — search for `params=` after migration and fix manually.

### Hostinger package fails
Run `npm run build` first, or use `npm run package:hostinger` which runs the
build automatically. The package script expects `dist/index.html`, `dist/assets`,
`.htaccess`, and `_redirects`; it exits if any required file is missing.

### TypeScript errors after migration
Run `npx tsc --noEmit`. Most are import-path fixes (TanStack Router types
that no longer exist). Use the React Router DOM equivalents: `useNavigate`,
`useParams`, `useLocation`, `Link`, `Outlet`, `NavLink`.

### Admin page redirects in a loop
Supabase session restoration is async. Ensure the admin guard waits for
`supabase.auth.getSession()` to resolve before redirecting to `/auth`.

### Images / PDFs not loading from Supabase Storage
The `results` bucket is private. `src/lib/results.ts` already mints 7-day
signed URLs — no change needed. If signed URLs 400, re-check the bucket
name and the RLS policy on `storage.objects`.

---

## What this pack does NOT do

- Does **not** modify the current Lovable project. It only adds this folder.
- Does **not** run automatically — you must execute `apply.sh` yourself.
- Does **not** migrate server functions (none exist in the public-facing
  Shivam Lottery codebase; all data access already runs in the browser).
- Does **not** publish for you. Upload to Hostinger manually after `npm run build`.
