# esmaeil1377.github.io

Personal site of Esmaeil Pahang, served by GitHub Pages from the repository root.

The page is built with React and [Glisse](https://glisse.kelvinzhang.com/), a Liquid Glass component library, and pre-rendered to static HTML. Crawlers and visitors without JavaScript get the full content; in the browser, React hydrates it and the glass comes alive.

## Editing

Sources live in `src/`:

- `src/data.js`: all the text (experience, skills, stats, contact details)
- `src/App.jsx`: the page, built from Glisse components
- `src/site.css`: layout, type and colour (the glass is themed with `--lg-*` custom properties)
- `src/template.html`: `<head>`, meta tags and structured data
- `assets/wallpaper-*.svg`: the backdrop the glass bends

## Building

```sh
npm install
npm run build   # writes index.html, assets/app.js, assets/site.css, assets/glisse.css
npm run dev     # rebuilds on every change in src/
```

Commit the built files with your changes: GitHub Pages serves them as they are. To preview locally, serve the folder, for example with `python -m http.server`.
