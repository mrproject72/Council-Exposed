# HOSTING

Hosting strategy for CouncilWatch UK. The app builds to static files in `dist/`, so any
static host works.

## Strategy

- **Primary: the existing VPS.** Already paid for, full control, no build or bandwidth
  limits, UK/EU residency if the VPS is there. Serve `dist/` with nginx and a TLS cert.
- **Backup: statichost.eu** (Stockholm, Sweden). Free tier: 1 site, 10 GB traffic,
  100 build minutes/month. European company, privacy-focused, no visit logging.

The VPS is the main deployment. statichost.eu is a second copy so the site survives a VPS
outage and gives a clean EU-hosted mirror.

## statichost.eu site

- Site name: `councilwatch`
- Live URL: `https://councilwatch.statichost.page`
- Build config lives in `statichost.yml` at the repo root:
  ```yaml
  image: node:22-bookworm
  command: npm ci && npm run build
  public: dist
  ```
  statichost reads this file automatically; the dashboard fields can be left at defaults.

### Git builder workflow (auto-deploy)

The repo is pushed to GitHub: `https://github.com/mrproject72/Council-Exposed.git`
(branch `main`).

1. In the statichost builder, connect that repo.
2. Set build command `npm run build` and output directory `dist`.
3. Enable the webhook so every push rebuilds and republishes to
   `https://councilwatch.statichost.page`.

### Direct upload workflow (manual backup)

Use the CLI deploy script. It builds, zips `dist/`, and POSTs to the statichost drop
endpoint. The API key is read from the environment or `.env` and is never printed.

```bash
# .env (gitignored): STATICHOST_APIKEY=<token>, STATICHOST_SITE=councilwatch
./scripts/deploy-statichost.sh
```

The token is created at `https://builder.statichost.eu/account` and used as a Bearer
token against `https://builder.statichost.eu/councilwatch/drop`.

### Deploy on every push (git hook)

A `pre-push` hook runs the direct-upload deploy on each push, as a second copy alongside
the Git builder. It reads `.env` and is best-effort: a failed deploy warns but does not
block the push.

One-time setup per clone (git does not auto-enable hooks from a tracked dir):

```bash
git config core.hooksPath .githooks
```

The hook lives at `.githooks/pre-push`. To skip a deploy on a given push, temporarily
unset the hook or remove `.env`.

## SPA routing

Client-side routes (`/map`, `/council/:id`, etc.) need a fallback to `index.html` or a
hard refresh returns 404. `public/_redirects` contains:

```
/*  /index.html  200
```

Vite copies `public/` into `dist/`, so the rule ships with every build. The same rule is
needed on the VPS nginx config (`try_files $uri $uri/ /index.html;`).

## Security

- The statichost API key lives only in `.env` (gitignored). `.env.example` is the tracked
  template with no secret.
- Rotate any key that has been shared in plaintext.
- Never commit `.env`, tokens, or Supabase keys.

## VPS primary setup (to do)

- nginx server block serving `/var/www/councilwatch/dist` with the SPA fallback.
- `certbot --nginx` for TLS.
- Deploy step: `git pull && npm ci && npm run build && rsync -a --delete dist/ /var/www/councilwatch/dist/`.