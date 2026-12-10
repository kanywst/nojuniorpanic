# No Junior Panic

Someone junior to you is better at something. That's normal. What you do next
is what matters.

A one-page site in the spirit of [No Hello](https://nohello.net/) and
[No Meat Proxy](https://nomeatproxy.com/), for engineers who get anxious when
a junior colleague outshines them. English at `/`, Japanese at `/ja/`.

There's also a hidden view. Engineers will find it.

## Running locally

```bash
npm install
npm run serve
```

Then open `http://localhost:8080`. `npm run build` writes a static build to
`_site/`, and `npm test` checks the translations against
`schema/translation.schema.json` and the page script.

## Translations

Copy `src/_data/translations/en.yaml` to `<code>.yaml`, translate the values,
add an entry to `src/_data/languages.json`, and run `npm test`.

## Art

The logo, avatars, social cards, favicons and Slack emoji are drawn as SVG in
`art/`. After editing one, run `art/render.sh` (needs `rsvg-convert`) to
regenerate the PNGs in `src/img/`.

## Inspired by

- [No Meat Proxy](https://github.com/atomfinger/nomeatproxy) (MIT): the layout,
  stylesheet and build setup are adapted from it.
- [No Hello](https://nohello.net/)
- [Don't ask to ask, just ask](https://dontasktoask.com/)
