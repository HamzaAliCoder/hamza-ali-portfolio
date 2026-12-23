# Hamza Ali: portfolio

Source for [hamza-ali-portfolio.vercel.app](https://hamza-ali-portfolio.vercel.app/).

React, TypeScript and Vite with plain CSS. The build prerenders the page to HTML, so it can be read without JavaScript, then React takes over for the terminal, code editor and research figures.

```sh
npm install
npm run dev      # local development
npm run build    # type-check, build and prerender into dist/
npm run lint
```

- `src/content.ts`: links, jobs, education, skills and courses
- `src/App.tsx`: page layout and project text
- `src/Hero.tsx`: code background and the portrait drawn in source code
- `src/Terminal.tsx`: the interactive terminal
- `src/Editor.tsx`, `src/snippets.ts`: code editor, with VeriLeak's matcher traced line by line
- `src/Research.tsx`, `src/roc.ts`: interactive figures for the two papers
- `src/motion.ts`: one on/off switch for all animation, following the system setting
- `scripts/prerender.mjs`: writes the rendered page into `dist/index.html`

Pushes to `main` deploy to Vercel.
