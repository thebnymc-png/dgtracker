# DG Warehouse Tracker

A lightweight, no-login internal tool for tracking **dangerous goods (DG)**
movements in a warehouse and monitoring on-hand volumes against **manifest
capacity limits** — for example, 100,000 L of Class 8 (Corrosives) or
50,000 L of Class 6.1 (Toxic substances).

It runs entirely in the browser as a static site (no server, no database,
no sign-in) and is designed to deploy to **Cloudflare Pages**.

## What it does

- **Dashboard** — a capacity meter per DG class showing current on-hand
  volume vs. its manifest limit, with a colour-coded status
  (OK → High → Near limit → Over limit) and at-a-glance counts of how many
  classes are near or over their limits.
- **Movements** — log goods coming **in** or going **out** by DG class, with
  volume, an optional reference (UN number / product / order) and notes.
  On-hand for a class = total in − total out. Full, filterable history.
- **Daily Snapshot** — pick a date and download a one-page **PDF** of that
  day's capacity status and the movements logged on it — ready to print or
  file.
- **Settings** — enable the classes you handle, set each limit and unit
  (L or kg), rename the warehouse, and **export/import** all data as a JSON
  backup.

The standard DG classes/divisions (1–9) are pre-loaded. Class 8, Class 6.1,
Class 3, Class 5.1 and Class 9 are enabled by default; Class 8 and 6.1 ship
with the example limits above. Everything is editable in **Settings**.

## Data & privacy

All data is stored in the browser's `localStorage` on the device that
entered it — nothing is sent anywhere. Because it's per-browser, use
**Settings → Export backup** to move data between machines or keep an
off-device copy. This suits a single shared warehouse terminal; for
multi-device shared state you'd need a backend (not included by design).

## Develop

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

## Deploy to Cloudflare Pages

1. Push this repository to GitHub (or connect it directly).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages →
   Connect to Git**, and select the repo.
3. Set the build configuration:
   - **Framework preset:** `None` (or `Vite`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Deploy. No environment variables or bindings are required.

To publish without Git, run `npm run build` and drag the `dist/` folder into
**Pages → Upload assets**, or use Wrangler:

```bash
npx wrangler pages deploy dist
```

## Tech

Vite · React · TypeScript · jsPDF (client-side PDF). No backend.
