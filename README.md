# FitForPortal

**FitForPortal** is a 100% client-side Next.js utility that compresses photos and PDFs to fit strict portal upload limits (KB/MB file size) with zero server uploads, no login, and no watermarks.

## Features (Phase 1)
- **Zero-Upload Privacy:** All processing runs locally in the browser using HTML5 `<canvas>`, `pdfjs-dist` (with a local worker in `public/pdf.worker.min.mjs`), `pdf-lib`, and `heic2any`.
- **Flexible Input:** Drag-and-drop, file picker, or `Ctrl+V` paste for `JPG`, `PNG`, `WebP`, `HEIC`/`HEIF`, and multi-page `PDF` files.
- **Editable Page Queue:** Drag-and-drop or button reordering, 90° clockwise rotation, and per-item deletion.
- **Binary-Search Size Targeting:** Searches JPEG quality (`0.15`–`0.95`) and steps down resolution (`150 → 110 → 85 DPI`) when needed to stay under your target `KB` or `MB` limit (with optional minimum size bounds).
- **Live Result & Preview:** Before/after size comparison, fill-level indicator, inline JPG/PDF preview, and one-click download.

## Tech Stack
- **Framework:** Next.js (App Router, TypeScript) + Tailwind CSS
- **Icons:** `lucide-react`
- **PDF Engine:** `pdf-lib` & `pdfjs-dist`
- **HEIC Conversion:** `heic2any`

## Project Structure
```text
src/
├── app/
│   ├── layout.tsx           # Root layout, metadata, JSON-LD
│   ├── page.tsx             # Single-screen app composition + disclaimer footer
│   ├── opengraph-image.tsx  # Dynamic 1200x630 OG image
│   ├── robots.ts            # /robots.txt
│   └── sitemap.ts           # /sitemap.xml
├── components/
│   ├── Header.tsx           # Branding + privacy badge
│   ├── Dropzone.tsx         # Drag/drop, picker, Ctrl+V, loader state
│   ├── PageQueue.tsx        # Reorder, rotate, delete queue items
│   ├── PortalRulesPanel.tsx # Output format, max/min size, Compress CTA
│   ├── ResultPanel.tsx      # Size comparison, preview, download
│   └── SeoInfoSection.tsx   # Overview & FAQ
├── hooks/
│   └── usePortalFit.ts      # Queue, ingestion, compression, and URL lifecycle state
├── lib/
│   ├── constants.ts         # Accepted file types, DPI/quality settings, UI copy
│   ├── ingest.ts            # Image, HEIC, and multi-page PDF extraction
│   ├── compress.ts          # Binary-search exact-size compressor
│   └── seo.ts               # Shared site URL, metadata, and WebApplication JSON-LD
└── types/
    └── portalfit.ts         # Shared TypeScript interfaces
```

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts
- `npm run dev` — Start development server (use `npx next dev --webpack` if Turbopack is restricted in your environment)
- `npm run build` — Production build (`npx next build --webpack` for webpack)
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript type checking
