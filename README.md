# SmashPanel

Premiere Pro UXP extension panel — scripting console, audio workflow tools, and project reporter with optional remote backend sync.

## What it does

| Tab | Features |
|---|---|
| **Runner** | CodeMirror editor, run arbitrary ExtendScript, 35+ builtin snippets, save your own |
| **Audio** | Mute/solo toggle per track, bulk actions, save/apply channel presets |
| **Reporter** | Scan project bins/sequences/clips, push reports to remote DB |
| **Settings** | Backend URL, pairing code auth, connection health check |

---

## Requirements

- Adobe Premiere Pro **25.0+** (UXP support)
- [Adobe UXP Developer Tools](https://developer.adobe.com/photoshop/uxp/devtool/) — free download
- Node.js 18+ (for building the panel)
- Docker + Docker Compose (for the backend — optional if you only want the panel)

---

## 1. Build the panel

```bash
cd panel
npm install
npm run build
```

Output goes to `panel/dist/`. This is the folder you load in Premiere.

---

## 2. Load the panel in Premiere Pro

1. Open **Adobe UXP Developer Tools** (it's a separate app, not inside Premiere)
2. Click **Add Plugin**
3. Point it at `panel/dist/manifest.json`
4. Click **Load** — the panel appears in Premiere under **Window → Extensions → SmashPanel**

> **Re-loading after changes:** `npm run build` then click **Reload** in the UXP Developer Tool. No need to restart Premiere.

---

## 3. Verify the ExtendScript bridge (first launch only)

Open the panel's DevTools from the UXP Developer Tool → click the **⚙ DevTools** button next to your plugin.

In the console, run:

```js
const app = require('premierepro').Application.getInstance()
console.log(Object.keys(app).filter(k => k.toLowerCase().includes('script') || k.toLowerCase().includes('eval')))
```

- If it returns `["evalScript"]` → you're good, everything works.
- If it returns a different name → open `panel/src/lib/extendscript.ts` around line 39 and update:
  ```ts
  const fn = app.evalScript ?? app.executeScript;
  //                           ↑ change to whatever name appeared
  ```
  Then rebuild.
- If it returns `[]` → the bridge isn't available in your Premiere version yet. [See workarounds](#extendscript-bridge-not-available).

---

## 4. Backend (optional — needed for remote sync)

The backend stores project scan reports and synced snippets. Skip this if you only want the local panel features.

### Run locally

```bash
cp backend/.env.example backend/.env   # edit SECRET_KEY
docker compose up
```

Backend runs at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

### First-time database setup

```bash
cd backend
pip install -e .
alembic upgrade head
```

### Pair the panel with the backend

1. On the machine running the backend:
   ```bash
   cd backend
   python pair.py
   ```
   This prints a 6-digit pairing code (valid for 10 minutes).

2. In Premiere, open SmashPanel → click **⚙** (Settings) → enter the backend URL and the code → click **Pair**.

The panel stores a long-lived bearer token in UXP secure storage. You only pair once per machine.

### Expose to your work computer (Cloudflare Tunnel)

```bash
# Install cloudflared: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
cloudflared tunnel login
cloudflared tunnel create smashpanel
# Edit infra/cloudflared.yml — replace <TUNNEL_ID> and your domain
cloudflared tunnel --config infra/cloudflared.yml run
```

Then in the panel Settings, change the backend URL to `https://smashpanel.yourdomain.com`.

---

## Development workflow

```bash
# Panel — watch mode (rebuild on save)
cd panel && npm run build -- --watch

# Backend — hot reload
docker compose up
# or without Docker:
cd backend && uvicorn app.main:app --reload

# Backend tests (needs a running Postgres)
cd backend && pytest tests/ -v
```

---

## ExtendScript bridge not available

If `require('premierepro').Application.getInstance()` has no `evalScript`-like method:

**Option A — UXP native only:** The Audio and Reporter tabs can be rewritten to use the `premierepro` DOM API directly instead of routing through `.jsx` files. The Runner tab won't execute arbitrary code but the builtin snippets can become one-click actions. File an issue and we can implement this.

**Option B — CEP hybrid:** Run a companion CEP extension alongside the UXP panel. The UXP panel communicates with it via `require('uxp').ipc`, and CEP handles `evalScript`. More complex — file an issue if you need this path.

---

## Project structure

```
smashpanel/
├── panel/                  # UXP plugin (React + TypeScript + Vite)
│   ├── src/features/       # Runner / Audio / Reporter / Settings
│   ├── src/lib/            # extendscript.ts, ppro.ts, api.ts, storage.ts
│   ├── jsx/                # ES3 ExtendScript helpers (audio, reporter, runtime)
│   └── public/manifest.json
├── backend/                # FastAPI + SQLAlchemy 2.0 + Postgres
│   ├── app/                # models, schemas, api routes, auth
│   ├── alembic/            # database migrations
│   └── pair.py             # generate pairing code
├── infra/
│   ├── cloudflared.yml     # Cloudflare Tunnel config template
│   └── Caddyfile           # fallback reverse proxy
└── docker-compose.yml
```
