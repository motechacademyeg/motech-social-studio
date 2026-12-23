# Mo Tech Social Studio

A free Arabic-first social image editor that runs in the browser. Pick a size, type Arabic text, choose a gradient, photo or logo, and export PNG or JPG.

No sign-up, and no image ever leaves your device. Everything runs in the browser, offline included.

**[Live demo](https://motechacademyeg.github.io/motech-social-studio/)** — or download the repo and open `index.html`.

---

## The problem

A small business owner or Arabic content creator needs a post image every day. The alternatives are a heavy design app, English-first templates that break Arabic text (wrong letter joining, flipped direction, lines split mid-word), or paying a designer.

This tool opens in a second on a phone, understands that the text is Arabic and right-to-left, and exports the exact pixel size the platform wants.

## Sizes

| Size | Pixels | Where |
| --- | --- | --- |
| Square 1:1 | 1080×1080 | Instagram, Facebook |
| Portrait 4:5 | 1080×1350 | Instagram, Facebook (largest feed area) |
| Story 9:16 | 1080×1920 | TikTok, Reels, Stories |
| Landscape 16:9 | 1280×720 | YouTube, LinkedIn |

## Features

- **Correct Arabic text**: RTL direction, word-aware line wrapping, and right/center/left alignment.
- **Flexible background**: solid colour, two-colour gradient with an angle, or your own photo with adjustable darkening.
- **Logo**: upload one, set its size and corner.
- **Safe zones**: a dashed outline of the areas TikTok and Instagram overlays cover, so text never hides behind their UI. Preview only, never exported.
- **Export**: full-resolution PNG or JPG, plus a copy-to-clipboard button.
- **Presets** for Mo Tech colours and four palettes, with automatic readable text colour.

## Usage

1. Open `index.html` or the live link.
2. Pick a size.
3. Type the headline (and an optional subline), adjust size, colour and position.
4. Optionally add a background photo or a logo.
5. Download PNG or JPG.

## Tests

```bash
node --test
```

15 tests on Node's built-in runner, no dependencies: sizes, safe zones, colour parsing and normalisation, readable text colour, gradient angle geometry, Arabic-aware text wrapping (including words longer than a line), export file names, and text anchoring and scaling per format.

## Project layout

```
index.html      UI (HTML + CSS, no libraries)
app.js          Canvas drawing and UI wiring
editor.js       Pure logic: sizes, colours, gradients, text wrapping
editor.test.js  Tests
```

## Privacy

No network requests, no uploads, no tracking. Loaded images stay in page memory and disappear when you close it.

## Notes

- Fonts are the system stack (Segoe UI / Tahoma / Noto Naskh) so the tool opens instantly with nothing to download. For a specific font, upload it as a logo image or change `font-family` in `app.js`.
- Export happens at full resolution; the preview is a scaled-down copy.

## License

MIT — use it, change it, ship it, commercially or not, with attribution.

## Contributing

Issues and suggestions are welcome. Run `node --test` before sending a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- Ready-made layouts (quote, announcement, stat) in one click.
- Drag the text on the image.
- Multiple text layers.

**All tools in one place:** [Mo Tech tools hub](https://motechacademyeg.github.io/motech-tools/)

---

Part of the [Mo Tech tools program](https://github.com/motechacademyeg) — free, open-source tools built for Arabic-speaking developers and content people.

**العربية:** [README.md](README.md)
