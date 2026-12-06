// Builds the site into static files GitHub Pages can serve as they are:
//   index.html        the page, rendered with React (so it works without JS and for crawlers)
//   assets/app.js     React + Glisse, which hydrate the page in the browser
//   assets/glisse.css Glisse's stylesheet, linked so the glass is styled on first paint
//   assets/site.css   the site's own layout and typography
import * as esbuild from "esbuild";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const watch = process.argv.includes("--watch");
const production = { "process.env.NODE_ENV": '"production"' };
const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 10);

async function build() {
  const started = Date.now();
  await mkdir("assets", { recursive: true });
  await mkdir(".build", { recursive: true });

  await Promise.all([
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
      outfile: "assets/site.css",
      bundle: true,
      minify: true,
      target: ["chrome100", "safari15", "firefox100"],
      logLevel: "warning",
    }),
    copyFile("node_modules/glisse/dist/styles.css", "assets/glisse.css"),
  ]);

  const { render } = await import(`${pathToFileURL(".build/render.mjs").href}?t=${Date.now()}`);
  const [template, app, site, glisse] = await Promise.all(
    ["src/template.html", "assets/app.js", "assets/site.css", "assets/glisse.css"].map((file) => readFile(file, "utf8")),
  );
  const html = template
    .replace("<!--app-->", render())
    .replace("%APP_JS_HASH%", hash(app))
    .replace("%SITE_CSS_HASH%", hash(site))
    .replace("%GLISSE_CSS_HASH%", hash(glisse));
  await writeFile("index.html", html);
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
