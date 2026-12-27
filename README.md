<img src="logo/glyphic-logo.png" alt="Glyphic" width="480">

# Glyphic

Type with pictures. Glyphic turns a set of letter images into a typeface you can type with, for posters, signs and graphics.

**Use it:** https://officerpiglet.github.io/glyphic/ in any modern browser. To use it without internet, click **Save for offline use** there: it downloads the app as one file, with Ransom Note inside. Nothing is uploaded: your typefaces and projects stay on your device.

## What it does

- **Typefaces from images.** Drop in letter images (`A_upper.png`, `a_lower.png`, `period.png`…) and they're matched to characters automatically. The Typefaces window has a file naming guide.
- **Alternates and ligatures.** Several versions of a character (Shuffle mixes them), and images for letter pairs like `th`.
- **Text on shapes.** Boxes, lines, arcs and splines, with kerning, spacing and recoloring.
- **Export** a transparent PNG.
- **Ransom Note** is built in: letters cut out of magazines, drawn from open-licensed fonts (see `builtin/CREDITS.md`).

## Where your work is kept

- **Typefaces** stay in your browser. In Chrome or Edge you can link a folder on your computer instead, so they're saved as `.GLtypeface` files. Use **Download** in the Typefaces window to keep a backup, and **Open typeface…** to restore it.
- **Projects** save as `.GLtext` files, which include the typefaces they use.

Browsers can clear stored site data (Safari does after 7 days without a visit), so keep backups of typefaces you care about.

## For developers

- `serve.ps1`: a small local web server (PowerShell, no other tools needed): `powershell -File serve.ps1`, then open http://localhost:8765.
- `tools/selftest.html`: checks the built-in typeface, browser storage and Download in any browser. It erases that site's stored typefaces.
- `tools/ransom-note-generator.js`: draws the Ransom Note typeface.
