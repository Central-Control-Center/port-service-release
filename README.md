# Port Controller

Releases and the public landing page of Port Controller. Downloads are under [Releases](https://github.com/Central-Control-Center/port-service-release/releases).

## Landing page

Served with GitHub Pages.

The source lives in the private development repository under `site/`. This repository is a published copy: do not edit it by hand. Run `npm run site:release -- <path to this checkout>` in the development repository, then commit and push here.

Pushing to `main` builds `site/` for https://port-controller.project-hh.com (override with the repository variable `SITE_URL`) and deploys it (`.github/workflows/pages.yml`). Settings → Pages → Source must be "GitHub Actions".

## App releases

The workflow "Release app" (`.github/workflows/app.yml`) builds the app from the private development repository and publishes it here. It is started by hand and never runs for pull requests.
