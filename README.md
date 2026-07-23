# Viraj Travels — Admin Console

A modern, single-role (Admin only) tours & travels management dashboard —
Passenger management, Calendar view, Bus & Route management, Trip sessions,
and a Bus Gallery, built as a React + Vite frontend prototype.

## What this is

This is a **frontend prototype** that saves data in the browser's local
storage — so add/edit/delete of passengers, buses, routes, and trips all
persist across refreshes **on the same device and browser**. There is no
central server or database yet, so data isn't shared across multiple
computers/phones, and clearing browser data will erase it. Use the "reset"
icon in the top bar any time to wipe back to the original demo data.

If you want this backed by a real Node.js + Express + MongoDB API (so data
is centralized, backed up, and accessible from any device), that's a
separate build — happy to help with that next.

## Giving this to the business owner (no coding needed)

The owner doesn't need Node.js, npm, or any code editor — they just need a
link. The easiest no-cost way to get one:

1. On your own machine, run `npm install` then `npm run build` (see below).
   This creates a `dist/` folder with the finished static site.
2. Go to **https://app.netlify.com/drop** in your browser.
3. Drag the `dist` folder onto the page. Netlify hosts it instantly and
   gives you a public URL (e.g. `https://random-name-123.netlify.app`).
4. Send that URL to the owner — they open it in any browser like any other
   website, log in with the demo credentials below, and start using it.

No terminal, no VS Code, no installs on their end. (A free Netlify account
lets you keep the link permanently and update it later — without one, the
drop-in link is temporary.)

## Requirements

- Node.js 18 or newer (https://nodejs.org)
- npm (comes with Node.js)

## Run it locally

```bash
# 1. Unzip this folder, then open a terminal inside it
cd viraj-travels

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Vite will print a local URL, usually **http://localhost:5173** — open it in
your browser. It should also open automatically.

## Demo login

- **Username:** `admin`
- **Password:** `viraj@123`

## Build for production

```bash
npm run build
npm run preview   # serves the production build locally to test it
```

The production-ready static files land in `dist/` — you can deploy that
folder to any static host (Netlify, Vercel, S3, etc.).

## Tech used

- React 18 + Vite
- Framer Motion (animations)
- Recharts (dashboard charts)
- Lucide React (icons)
- SheetJS `xlsx` (Excel export from the Passengers page)
- Hand-written CSS with light/dark theme variables (glassmorphism, gradients)

## Notable feature notes

- **Calendar view** is a custom-built interactive calendar (not FullCalendar) —
  click any date to see the passenger list, bus, route, and seat numbers for
  that day.
- **Excel export** on the Passengers page produces a real `.xlsx` file.
- **PDF export / printing** uses the browser's print dialog (styled for
  print) — choose "Save as PDF" as the destination for a PDF file.
- **Bus images** can be uploaded from your device (stored in memory as a
  data URL) or use the bundled sample photos.
- Data resets on page refresh since there's no database yet — see the note
  above about connecting a real backend.
