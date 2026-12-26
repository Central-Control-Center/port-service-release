#!/usr/bin/env node
// Builds the static landing page into site/dist.
//
//   SITE_URL=https://example.com CONTACT_URL=mailto:hi@example.com node site/build.mjs
//
// SITE_URL          public origin, used for canonical, og:url, og:image, sitemap (no trailing slash)
// CONTACT_URL       footer "문의하기" link; defaults to mailto:dahee@project-hh.com
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "dist");
const siteUrl = (process.env.SITE_URL || "http://localhost:4173").replace(/\/+$/, "");
// Released app version the download buttons point to. Raise it only after that release is public:
// the file names contain the version, so an unreleased number gives broken links.
const version = "0.1.0";
const releases = "https://github.com/Central-Control-Center/port-service-release/releases";
const vars = {
  SITE_URL: siteUrl,
  VERSION: version,
  DOWNLOAD_MAC: `${releases}/download/v${version}/Port-Controller-${version}-mac.dmg`,
  DOWNLOAD_WINDOWS: `${releases}/download/v${version}/Port-Controller-${version}-windows-setup.exe`,
  INSTALL_COMMAND: `npm install -g ${releases}/latest/download/port-controller.tgz`,
  CONTACT_URL: process.env.CONTACT_URL || "mailto:dahee@project-hh.com",
  BUILD_DATE: new Date().toISOString().slice(0, 10),
};

const SKIP = new Set(["dist", "build.mjs", "release", "release.mjs", "README.md"]);
const TEXT = new Set([".html", ".css", ".js", ".txt", ".xml", ".json", ".webmanifest"]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

function copy(dir, rel = "") {
  for (const name of readdirSync(join(dir, rel))) {
    if (!rel && SKIP.has(name)) continue;
    const src = join(dir, rel, name);
    const dst = join(out, rel, name);
    if (statSync(src).isDirectory()) {
      mkdirSync(dst, { recursive: true });
      copy(dir, join(rel, name));
    } else if (TEXT.has(extname(name))) {
      let text = readFileSync(src, "utf8").replace(/%([A-Z_]+)%/g, (m, k) => (k in vars ? vars[k] : m));
      if (name === "index.html") text = injectFaqLd(text);
      writeFileSync(dst, text);
    } else {
      cpSync(src, dst);
    }
  }
}

// Fill the FAQPage JSON-LD from the visible FAQ markup so crawlers see it without running JS.
function injectFaqLd(html) {
  const strip = (s) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const items = [...html.matchAll(/<summary>([\s\S]*?)<\/summary><div class="faq__a">([\s\S]*?)<\/div>/g)].map(
    ([, q, a]) => ({ "@type": "Question", name: strip(q), acceptedAnswer: { "@type": "Answer", text: strip(a) } }),
  );
  const json = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items });
  return html.replace('<script type="application/ld+json" id="faq-ld"></script>', `<script type="application/ld+json" id="faq-ld">${json}</script>`);
}

copy(root);
const leftovers = readFileSync(join(out, "index.html"), "utf8").match(/%[A-Z_]+%/g);
if (leftovers) throw new Error("Unreplaced placeholders: " + leftovers.join(", "));
console.log(`Built ${out} for ${siteUrl} (downloads: v${version})`);
