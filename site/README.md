# Landing page

Static landing page for Port Controller. Design source: Figma file "Port control center", page `v0.1.1`, section `landing` (desktop 1440, mobile 390, OG image 1200×630).

## Build

```bash
SITE_URL=https://your-domain \
npm run site:build      # writes site/dist
npm run site:preview    # build + serve on http://localhost:4173
```

- `SITE_URL`: public origin for canonical, Open Graph, sitemap. Defaults to `http://localhost:4173`.
- `version` in `site/build.mjs`: the released app version that the download buttons, badge and footer use. After a new release is public, raise it and redeploy the page.
- `CONTACT_URL`: footer "문의하기" link. Defaults to `mailto:dahee@project-hh.com`.

Deploy `site/dist` to any static host. Serve `404.html` for missing paths.

GitHub Pages: this repository is private, so the page is published from the public repository `Central-Control-Center/port-service-release`. Run `npm run site:release -- ../port-service-release` to copy `site/`, the Pages workflow (`site/release/pages.yml`) and its README into a checkout of that repository, then commit and push there. Its workflow builds with `SITE_URL=https://port-controller.project-hh.com` (custom domain; repository variable `SITE_URL` overrides it). Pages needs Settings → Pages → Source set to "GitHub Actions".

## Notes

- Line breaks follow the Figma frames: `<br class="d">` desktop only, `<br class="m">` mobile only (below 768px), plain `<br>` both.
- Text uses `word-break: keep-all` and `overflow-wrap: anywhere`. In Figma the same wrapping is shown with U+2060 word joiners, so strip those if you copy text out of Figma.
- Only the terminal windows, screen visuals and the comparison table clip their content, matching the Figma frames.
- FAQ accordion uses ease-out 0.3s, the same value as the Figma prototype, and turns off for `prefers-reduced-motion`.
- `assets/dashboard.webp` and `assets/menubar.webp` are exports of the v0.1.0 app screens; re-export them when those screens change.
- `google*.html` and `naver*.html` prove site ownership to Google Search Console and Naver Search Advisor. Keep them unchanged at the site root; removing them ends the verification.
