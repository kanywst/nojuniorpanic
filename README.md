<p align="center">
  <img src="src/img/logo.png" alt="A no-entry sign over a panicking face" width="160">
</p>

# No Junior Panic

Someone junior to you is better at something. That's normal. What you do next
is what matters.

A one-page site in the spirit of [No Hello](https://nohello.net/) and
[No Meat Proxy](https://nomeatproxy.com/), for engineers who get anxious when
a junior colleague outshines them. English at `/`, Japanese at `/ja/`.

Live at <https://kanywst.github.io/nojuniorpanic/>. Send the link, or grab
`:no_junior_panic:` from the page and add it to your Slack as a custom emoji.

There's also a hidden view. Engineers will find it.

## Running locally

Needs Node 24 (see `.nvmrc`).

```bash
npm install
npm run serve
```

Then open `http://localhost:8080`. `npm run build` writes a static build to
`_site/`, and `npm test` checks the translations against
`schema/translation.schema.json` and the page script.

Pushing to `main` runs the tests and deploys to GitHub Pages
(`.github/workflows/deploy.yml`).

## Translations

Copy `src/_data/translations/en.yaml` to `<code>.yaml`, translate the values,
add an entry to `src/_data/languages.json`, and run `npm test`.

## Art

The logo, social cards, favicons and Slack emoji are drawn as SVG in `art/`.
After editing one, run `art/render.sh` (needs `rsvg-convert`) to regenerate
the PNGs in `src/img/`.

The chat avatars (`src/img/you.jpg`, `src/img/junior.jpg`) are stock photos by
Vitaly Gariev on Unsplash ([you](https://unsplash.com/photos/w7gp6ON9UvM),
[junior](https://unsplash.com/photos/Xe-turIIQoE)), used under the
[Unsplash License](https://unsplash.com/license), cropped to the face and
resized to 256×256. `render.sh` doesn't regenerate them. The people in them
are models.

## Inspired by

- [No Meat Proxy](https://github.com/atomfinger/nomeatproxy) (MIT): the layout,
  stylesheet and build setup are adapted from it.
- [No Hello](https://nohello.net/)
- [Don't ask to ask, just ask](https://dontasktoask.com/)

## License

MIT. See [LICENSE](LICENSE). The avatar photos are under the Unsplash License,
not MIT.
