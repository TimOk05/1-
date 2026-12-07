# Sadie G Tattoos — website concept

Client: Sadie G Tattoos / @sadiegtattoos. Brief EN-009-30 (batch 009).

Static HTML, CSS and vanilla JavaScript. No runtime framework, third-party client scripts, analytics or backend. All fonts and photographs are local. Playwright is the only development dependency.

## Local development

```sh
npm ci
npx playwright install chromium
npm run build
npm run dev
```

Open http://127.0.0.1:4387/1-/ . The server intentionally serves the GitHub Pages base path. Rebuild after source changes. The port can be changed through `PORT`; update Playwright configuration if testing another port. Tests use an exclusive server and must run after stopping the manual preview.

```sh
npm run check
npm run build
npm test
```

Screenshots, traces and results are stored in the OS temporary directory under `sadie-g-tattoos-qa/`, outside the source and build.

## Deployment

Repository: https://github.com/TimOk05/1-

Live demo: https://timok05.github.io/1-/ . GitHub Pages is enabled with build type `workflow`. `.github/workflows/pages.yml` checks the source, builds `dist/`, runs Chromium tests and deploys only the static output. Documentation-only commits do not trigger deployment. Verification details are recorded in DEMO-HANDOFF.md.

## Demo behaviour

- Filterable portfolio with image dialogs, Escape and focus restoration.
- Mobile menu, anchor navigation, FAQ disclosures.
- Project links preselect a size in the idea builder.
- Validated enquiry draft, clipboard copy and manual copy fallback.
- No form requests, storage, booking integration or real messages. Existing Get Ink and Instagram links are explicit external destinations.
- Without JavaScript, the main content, navigation and booking links remain available; the idea builder is hidden.
- Reduced motion, keyboard focus, readable form text and descriptive image alternatives.
- `noindex, nofollow` deliberately prevents this preliminary concept competing with the artist’s real pages. It is not access control. `robots.txt` allows crawlers to read the directive.

Read DESIGN.md, ASSETS.md and DEMO-HANDOFF.md before adapting for production. Confirm original image rights and current business details before an official launch; choose a real canonical URL and reassess indexing then. No search rankings or AI citations are promised.
