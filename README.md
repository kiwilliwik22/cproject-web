# PROJECT C: Chronicles

A minimal, editorial 3D interactive Next.js website built on a pure `#000000` canvas with pointer-reactive Three.js spatial depth and multi-plane 3D typography.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Three.js** (pure-black interactive WebGL spatial depth field)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `src/app/layout.tsx` — Root layout with Inter typography and metadata
- `src/app/globals.css` — Pure `#000000` editorial styling and 3D perspective utilities
- `src/app/page.tsx` — Main page orchestrating the 3D stage, navigation, and interactive panels
- `src/components/Navbar.tsx` — Editorial top navigation bar with active amber underline and primary CTA
- `src/components/SpatialCanvas3D.tsx` — Pure-black Three.js WebGL interactive spatial depth particles & camera parallax
- `src/components/HeroStage.tsx` — Oversized 3D layered typography (`- PROJECT C: -` / `Chronicles`), supporting copy, bottom description, and CTAs
- `src/components/EditorialModal.tsx` — Minimal interactive panels for Download, Features, Worlds, About, and Contact
