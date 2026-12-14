# Port Controller landing page

Public landing page for Port Controller, served with GitHub Pages.

The source lives in the private development repository under `site/`. This repository is a published copy: do not edit it by hand. Run `npm run site:release -- <path to this checkout>` in the development repository, then commit and push here.

Pushing to `main` builds `site/` for https://port-controller.project-hh.com (override with the repository variable `SITE_URL`) and deploys it (`.github/workflows/pages.yml`). Settings → Pages → Source must be "GitHub Actions". Set the repository variable `WAITLIST_ENDPOINT` to turn on sign-ups.
