# esmaeil1377.github.io

Personal site of Esmaeil Pahang, served by GitHub Pages from the repository root.

The page is built with React and [Glisse](https://glisse.kelvinzhang.com/), a Liquid Glass component library, and pre-rendered to static HTML. Crawlers and visitors without JavaScript get the full content; in the browser, React hydrates it and the glass comes alive.

## Editing

Sources live in `src/`:

- `src/data.js`: all the text (experience, skills, stats, contact details)
- `src/App.jsx`: the page: Glisse components for the controls and bars, plain CSS glass (`Pane`) for the big content cards
- `src/site.css`: layout, type and colour (the glass is themed with `--lg-*` custom properties)
- `src/template.html`: `<head>`, meta tags and structured data
- `src/wallpaper-*.svg`: the wallpapers behind the glass (the build renders them to WebP)

## Building

```sh
npm install
npm run build   # writes index.html (with the CSS inlined), assets/app.js, the wallpapers and the font
npm run dev     # rebuilds on every change in src/
```

Commit the built files with your changes: GitHub Pages serves them as they are. To preview locally, serve the folder, for example with `python -m http.server`.

## Keeping it fast

- Glisse's bending (refraction) is switched off for the whole page with `data-glisse-refraction="off"` on `<html>`. It is computed in JavaScript for every glass surface and cost several seconds on phones; the glass keeps its frost, tint and lit rim without it.
- Use Glisse for controls (buttons, fields, bars) and `Pane` for large static cards: every Glisse surface costs JavaScript, a `Pane` costs none.
- Don't mark images with `data-glisse-backdrop`: Glisse would read and process their pixels.
- The CSS is inlined in `index.html` and the font is served from `assets/fonts/`, so the first paint needs no extra requests.
