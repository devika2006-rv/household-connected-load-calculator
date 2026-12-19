# Household Connected Load Calculator

Mobile-first electrical connected load calculator built for **Vasudha Foundation's Household Energy Survey**.

## Features

- Zero-friction utility interface (no login, no landing page, no navigation menus)
- Exact centralized appliance database with all 12 survey categories in required order
- Expandable single-type and multi-type appliance cards with independent non-negative `[ − ] qty [ + ]` controls
- **Show More Appliances / Show Less** toggle showing the first 5 categories by default without erasing selections
- **Add Custom Device** form with strict validation (no empty names, no zero/negative/non-numeric wattage, duplicate-name prevention, inline edit, quantity controls, and remove)
- Accurate full-precision calculation engine separated cleanly from UI components
- Detailed breakdown table excluding zero-quantity items, showing total in **Watts** and **kW**
- Confirmation dialog before resetting all data

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Lucide Icons
- Vitest + React Testing Library

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm test
npm run build
npm run lint
```

## Deployment

This is a static frontend application with no backend or database dependencies. Run `npm run build` to produce the `dist/` folder, then deploy to any static host:

- **Vercel**: Import the repo (auto-detects Vite, build command `npm run build`, output directory `dist`), or run `npx vercel --prod`.
- **Netlify**: Connect the repo or drag-and-drop the `dist/` folder in Netlify Drop (`npm run build`, publish directory `dist`).
- **Cloudflare Pages**: Build command `npm run build`, output directory `dist`.
