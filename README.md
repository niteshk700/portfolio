# Nitesh Kumar — Academic & Engineering Portfolio

Personal academic and engineering portfolio for **Nitesh Kumar** (M.Tech Scholar in CSE, UGC-NET Qualified, Assistant Programmer at NITRA Technical Campus) showcasing research in **TinyML, Edge AI, IoT, and Predictive AI**, peer-reviewed publications, and software engineering projects.

- **Live (GitHub Pages):** https://niteshk700.github.io/portfolio/
- **Live (Custom Domain):** https://nitesh.yourdev.in
- **Google Scholar:** https://scholar.google.com/citations?user=TnQZsqkAAAAJ
- **LinkedIn:** https://linkedin.com/in/niteshk700

## Tech Stack

- **Framework:** Next.js 16 (App Router, Static Export via `output: "export"`)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 & shadcn/ui components
- **Deployment:** GitHub Pages via GitHub Actions (`.github/workflows/deploy-pages.yml`) & Hostinger static hosting

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Static Build

```bash
# Root-domain static export (out/)
npm run build

# Subpath static export for GitHub Pages (/portfolio)
NEXT_PUBLIC_BASE_PATH=/portfolio npm run build
```

## Project Structure

- `src/data/portfolio.ts` — Profile metadata, publications, experience, education, skills, and venture projects
- `src/app/page.tsx` — Main portfolio page layout
- `src/components/` — Navbar, publications filter, tech stack, venture showcase, and UI primitives
- `public/papers/` — Hosted conference/abstract PDFs
- `.github/workflows/deploy-pages.yml` — Automated GitHub Pages build & deployment workflow
