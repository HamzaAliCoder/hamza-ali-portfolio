# Hamza Ali: portfolio

Source for [hamza-ali-portfolio.vercel.app](https://hamza-ali-portfolio.vercel.app/).

React, TypeScript and Vite with plain CSS. The build prerenders the page to HTML, so it can be read without JavaScript, then React takes over for the three interactive figures.

```sh
npm install
npm run dev      # local development
npm run build    # type-check, build and prerender into dist/
npm run lint
```

- `src/content.ts`: links, jobs, education, skills and courses
- `src/App.tsx`: page layout and project text
- `src/figures.tsx`: interactive figures for the two papers and VeriLeak
- `scripts/prerender.mjs`: writes the rendered page into `dist/index.html`

Pushes to `main` deploy to Vercel.
