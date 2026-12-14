#!/usr/bin/env node
// Builds the static landing page into site/dist.
//
//   SITE_URL=https://example.com WAITLIST_ENDPOINT=https://... CONTACT_URL=mailto:hi@example.com node site/build.mjs
//
// SITE_URL          public origin, used for canonical, og:url, og:image, sitemap (no trailing slash)
// WAITLIST_ENDPOINT https URL for sign-ups. Defaults to the Google Form's formResponse URL. Any other URL
//                   gets POST {email, source} as JSON. Empty keeps the form in "not ready" mode.
// WAITLIST_EMAIL_FIELD Google Form field for the email; defaults to the project form's entry.1787165615
// CONTACT_URL       footer "문의하기" link; defaults to mailto:dahee@project-hh.com
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "dist");
const siteUrl = (process.env.SITE_URL || "http://localhost:4173").replace(/\/+$/, "");
const vars = {
  SITE_URL: siteUrl,
  WAITLIST_ENDPOINT:
    process.env.WAITLIST_ENDPOINT ||
    "https://docs.google.com/forms/d/e/1FAIpQLSebYqEts-KwV4qBXLbUfFUlaYhaHGCinZjs08rRoqWq1u2w7g/formResponse",
  WAITLIST_EMAIL_FIELD: process.env.WAITLIST_EMAIL_FIELD || "entry.1787165615",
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
console.log(`Built ${out} for ${siteUrl}${vars.WAITLIST_ENDPOINT ? "" : " (waitlist endpoint not set)"}`);
