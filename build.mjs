// Builds the site into static files GitHub Pages can serve as they are:
//   index.html                 the page, rendered with React (so it works without JS and for crawlers),
//                              with Glisse's and the site's CSS inlined so it paints without more requests
//   assets/app.js              React + Glisse, which hydrate the page in the browser
//   assets/wallpaper-*.webp    the wallpapers, rendered from src/wallpaper-*.svg
//   assets/fonts/inter-latin.woff2  Inter, so no font comes from a third party
//   sitemap.xml                for search engines, dated the last day a build changed the page
import * as esbuild from "esbuild";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const watch = process.argv.includes("--watch");
const production = { "process.env.NODE_ENV": '"production"' };
const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 10);
const SITE_URL = "https://esmaeil1377.github.io/";

// Search engines read <lastmod> to know when to come back, so it moves only
// when a build actually changes the page.
async function writeSitemap(pageChanged) {
  const today = new Date().toISOString().slice(0, 10);
  const previous = await readFile("sitemap.xml", "utf8").catch(() => "");
  const lastmod = pageChanged ? today : (previous.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? today);
  await writeFile(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>
</urlset>
`,
  );
}

// Glisse puts a copy of its stylesheet in its JavaScript and adds it to the page
// unless an element with id="glisse-styles" is there. The page inlines that
// stylesheet with that id, so the copy in the bundle is dead weight: drop it.
const dropGlisseStyles = {
  name: "drop-glisse-styles",
  setup(build) {
    build.onLoad({ filter: /[\\/]glisse[\\/]dist[\\/]index\.js$/ }, async ({ path }) => {
      const source = await readFile(path, "utf8");
      const pattern = /^var styles_default = ".*";$/m;
      if (!pattern.test(source)) {
        return { contents: source, loader: "js", warnings: [{ text: "Glisse's inlined stylesheet not found; kept the bundle as is." }] };
      }
      return { contents: source.replace(pattern, 'var styles_default = "";'), loader: "js" };
    });
  },
};

const renderWallpapers = () =>
  ["light", "dark"].map((theme) =>
    sharp(`src/wallpaper-${theme}.svg`, { density: 144 })
      .resize(2400, 1500)
      .webp({ quality: 78 })
      .toFile(`assets/wallpaper-${theme}.webp`),
  );

async function build() {
  const started = Date.now();
  await mkdir("assets/fonts", { recursive: true });
  await mkdir(".build", { recursive: true });

  const [client, , siteCss] = await Promise.all([
    esbuild.build({
      entryPoints: ["src/client.jsx"],
      outfile: "assets/app.js",
      bundle: true,
      minify: true,
      format: "esm",
      target: ["es2020", "safari15"],
      jsx: "automatic",
      define: production,
      legalComments: "none",
      plugins: [dropGlisseStyles],
      logLevel: "warning",
    }),
    esbuild.build({
      entryPoints: ["src/render.jsx"],
      outfile: ".build/render.mjs",
      bundle: true,
      platform: "node",
      format: "esm",
      jsx: "automatic",
      packages: "external",
      define: production,
      logLevel: "warning",
    }),
    esbuild.build({
      entryPoints: ["src/site.css"],
      bundle: true,
      minify: true,
      write: false,
      external: ["*.webp", "*.woff2"],
      target: ["chrome100", "safari15", "firefox100"],
      logLevel: "warning",
    }),
    ...renderWallpapers(),
    copyFile("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "assets/fonts/inter-latin.woff2"),
    copyFile("node_modules/@fontsource-variable/inter/LICENSE", "assets/fonts/LICENSE-inter.txt"),
  ]);
  if (client.warnings.length) console.warn(client.warnings.map((w) => w.text).join("\n"));

  const { render } = await import(`${pathToFileURL(".build/render.mjs").href}?t=${Date.now()}`);
  const [template, app, glisseCss] = await Promise.all(
    ["src/template.html", "assets/app.js", "node_modules/glisse/dist/styles.css"].map((file) => readFile(file, "utf8")),
  );
  const site = siteCss.outputFiles[0].text;
  // The template's comments are notes for whoever edits it: visitors don't get them.
  // Functions as replacements, so "$" in the CSS is never read as a pattern.
  const html = template
    .replace(/<!--(?!app-->)[\s\S]*?-->\s*/g, "")
    .replace("<!--app-->", () => render())
    .replace("%APP_JS_HASH%", () => hash(app))
    .replace("%GLISSE_CSS%", () => glisseCss.trim())
    .replace("%SITE_CSS%", () => site.trim());
  // Git may check files out with CRLF line endings: compare without them.
  const lf = (text) => text.replace(/\r\n/g, "\n");
  const previous = await readFile("index.html", "utf8").catch(() => "");
  await writeFile("index.html", html);
  await writeSitemap(lf(previous) !== lf(html));
  console.log(`built in ${Date.now() - started} ms`);
}

await build();

if (watch) {
  const { watch: watchFiles } = await import("node:fs");
  let pending = null;
  watchFiles("src", { recursive: true }, () => {
    clearTimeout(pending);
    pending = setTimeout(() => build().catch((error) => console.error(error)), 80);
  });
  console.log("watching src/ …");
}
