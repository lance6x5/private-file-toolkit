# Changelog

All notable changes to Fileward (repo: `private-file-toolkit`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-11

### Changed
- A new look: Fileward now feels like a mid-century Italian office showroom. Cream paper, signal red, ink black and a muted sky blue, used as big flat colour fields; Instrument Serif for headings and Instrument Sans for everything else (both self-hosted, nothing is fetched from a font service). Designed light and dark themes follow your system setting.
- Every tool has its own abstract composition that acts out what it does: two half-discs close into one circle for Merge PDF, a block slides apart for Split PDF, a red sun is pressed flat for Compress image. The shapes move a little when you point at a tool.
- The home page presents the tools like products on a showroom floor, in large tiles of varied width, followed by a "Why Fileward?" band.
- Tool pages open with the tool's composition beside the title, and the drop zone is a large colour field that turns red when a file is dragged over it.
- Help and FAQ sit side by side; each question now opens and closes, so answers are easier to scan.
- Buttons in file lists, the page grid and on redaction boxes use drawn icons instead of text symbols, with 44 px touch targets throughout.
- New logo mark and app icon in the new palette.

### Added
- **Fit under a size** in Compress image: pick 100 KB, 200 KB, 500 KB, 1 MB or 2 MB and Fileward finds the highest quality that fits, shrinking the image only if it must. Handy for upload forms with a size cap. Your choice is remembered with your other settings.
- **Pick up where you left off**: the home page lists the tools you opened recently (only tool names are kept, never your files or file names). "Forget recent tools" clears the list, and Reset all data removes it too.
- **Stop after this file** in the image tools: end a long batch early without losing the finished files; the rest stay in the list.

### Fixed
- An empty notification bubble no longer peeks out at the bottom of every page.
- The Install app button now sits in the header bar instead of on a row of its own.
- Hidden buttons (such as Clear before any file is added) no longer show up.

## [1.1.2] - 2026-12-02

### Security
- Fixed [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) in minimatch (vulnerable >=7.0.0 <11.0.1), which reached the build through vite-plugin-pwa > workbox-build > glob. An npm `overrides` entry moves workbox-build's glob to ^14.0.7 (glob 14.0.7, which uses minimatch 11.0.10). This also fixes [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) (glob 9.0.0 to 13.0.6). `npm audit` reports 0 vulnerabilities. Build tooling only; nothing in the shipped app changed.
- Raised the dev tooling floor to vite ^7.3.8 and vite-plugin-pwa ^1.3.0, and refreshed `package-lock.json`.

## [1.1.1] - 2026-11-30

### Security
- Upgraded pdf.js (pdfjs-dist) from 5.7.284 to 6.5.438 to fix [GHSA-hq66-cqwq-w95j](https://github.com/advisories/GHSA-hq66-cqwq-w95j) / CVE-2026-16633 (high: arbitrary JavaScript execution when opening a malicious PDF; affects pdfjs-dist 5.6.83 up to, but not including, 6.2.108). Reorder pages and Redact PDF open untrusted PDFs with pdf.js. Fileward's strict Content-Security-Policy (no inline scripts, no eval) already limited the impact; the upgrade removes the vulnerable code.
- pdf.js 6's optional extra renderer worker is kept off, so pages still render on the main thread and the only pdf.js worker is the CSP-guarded blob: worker. The build now fails if that renderer worker is ever bundled.

## [1.1.0] - 2026-11-27

### Added
- "Install app" button in the header. It appears only when the browser can install the app and it isn't installed yet (Chrome, Edge, Android), shows "Share > Add to Home Screen" steps on iPhone/iPad, and disappears once installed.

## [1.0.1] - 2026-11-27

### Changed
- Footer studio credit now uses the Silverlight DevTech company mark (the "47 Ag" periodic-table tile), replacing the interim crescent mark.

## [1.0.0] - 2026-11-27

### Added
- Fileward, "Your files stay yours.": eight private file tools that run entirely in the browser, each on its own static page: Merge PDF, Split PDF, Reorder/Rotate/Delete PDF pages, Redact PDF, Compress image, Resize/Convert image (JPG, PNG, WebP, AVIF where supported), HEIC to JPG, and Remove photo metadata.
- Real PDF redaction: redacted pages are rasterized with the boxes burned in and rebuilt from the image only; pages sharing hidden content with a redacted page are flattened too; the output is re-opened and verified (no text layer on flattened pages, no searched term extractable) before download. "Find and redact" boxes every text match.
- Lossless metadata removal for JPG, PNG and WebP (EXIF, GPS, XMP, IPTC, comments, trailing data), keeping only the rotation flag, with a prominent "This photo contains your location" warning and re-read verification.
- "How do I know?" page with a live count of requests to other websites, the page's Content-Security-Policy, offline status, and Export / Import / Reset for settings.
- Privacy enforcement: strict production CSP (`connect-src 'self' blob: data:`) on every page, CSP-inheriting blob-started Web Workers, self-hosted libraries and pdf.js assets, no analytics, no visit counter, no cookies.
- Offline PWA: pages and app shell precached; heavy libraries (pdf.js, libheif WASM) cached on first use so the Merge page never downloads the HEIC decoder.
- SEO: unique titles, descriptions and H1s, help text and FAQ with FAQPage JSON-LD, Open Graph/Twitter preview image per tool, canonical URLs, generated `sitemap.xml` and `robots.txt`, and a `404.html` that links to every tool.
- Shared UX: drag-and-drop plus file picker, multi-file, clipboard paste for images, progress bars, Web Workers, device-memory-based size limits, ZIP downloads for batches, related tools.
- Branding: Fileward logo (document with a shield) and raspberry palette in light and dark mode, favicon and PWA icons.
- Version shown in every page footer; in-app Feedback menu (bug report / feature request GitHub issue forms pre-filled with version, tool and browser only); `CONTRIBUTING.md`.
- Studio credit in every page footer: Silverlight DevTech mark, "© 2026 Silverlight DevTech", "Noncommercial license" link and "More apps" link to https://lance6x5.github.io/; `author` and `copyright` meta tags.
- `LICENSE.md`: PolyForm Noncommercial License 1.0.0 with the `Required Notice: Copyright 2026 Silverlight DevTech` line; README License and Trademarks sections.
- Tests (Vitest) for page ranges, limits, image geometry, settings, feedback URLs, site layout on every page, PDF operations, real redaction (text extraction and full-file scan of redacted output), metadata stripping and HEIC decoding; post-build checks in `scripts/check-dist.mjs`.
- GitHub Pages deployment via GitHub Actions.

[Unreleased]: https://github.com/lance6x5/private-file-toolkit/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/lance6x5/private-file-toolkit/compare/v1.1.2...v1.2.0
[1.1.2]: https://github.com/lance6x5/private-file-toolkit/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/lance6x5/private-file-toolkit/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/lance6x5/private-file-toolkit/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/lance6x5/private-file-toolkit/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/lance6x5/private-file-toolkit/releases/tag/v1.0.0
