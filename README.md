# No Junior Panic

Your junior is brilliant. So what?

A one-page site for mid-career engineers who feel outpaced by sharp new grads: stop the rigged
comparison, get mad at the scoreboard instead of the junior, and trade your context for their
tools. Every number on the page links to its source.

English at `/`, Japanese at `/ja/`.

## Running locally

```bash
npm install
npm run serve
```

Then open `http://localhost:8080`. `npm run build` writes a static build to `_site/`, and
`npm test` checks every translation against `schema/translation.schema.json`.

## Translations

Copy `src/_data/translations/en.yaml` to `<code>.yaml`, translate the values, add an entry to
`src/_data/languages.json`, and run `npm test`. The tests require every locale to keep the same
number and order of checker items, inventory items and evidence entries, because the page saves
choices by position.

## Deploy

`.github/workflows/deploy.yml` builds with the Pages base path and deploys to GitHub Pages on every
push to `main`.

## Inspired by

- [No Meat Proxy](https://github.com/atomfinger/nomeatproxy) (MIT): the layout, stylesheet and
  build setup are adapted from it.
- [Don't ask to ask, just ask](https://dontasktoask.com/)
- [No Hello](https://nohello.net/)
