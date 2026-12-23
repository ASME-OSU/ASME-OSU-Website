# Working on the ASME OSU website

Instructions for AI coding tools (Codex, Claude Code and others) and for people.
The live site is https://org.osu.edu/asme/ (WordPress on CampusPress). This
repository holds its stylesheet, scripts and page HTML. See `README.md` for the
full map of files.

## How changes reach the live site

See the [asset caching guide](docs/caching.md) for the optional switch to commit-pinned jsDelivr URLs.

| What changed | How it goes live |
| --- | --- |
| CSS (`styles/**`), scripts (`*.js`), `assets/**`, `data/**` | Merge to `main`; GitHub Pages serves them within about 10 minutes. Then bump the `?v=` value in WordPress (below). |
| Page HTML (`* Page.html`) | Not automatic. Paste into the page's editor in WordPress ([publishing guide](docs/campuspress-publishing.md)). |
| `Footer.html`, `Gearly Embed.html`, `Header Bootstrap.html`, `Header Embed.html` | Not automatic. They mirror code in WordPress **Settings → Advanced Settings** (Header Tag and Footer boxes). Change only the lines you changed; the WordPress copy differs slightly from the file, so never replace the whole box. |

Every file WordPress loads from GitHub Pages carries its own `?v=` value: the
stylesheet, `Header.css`, `Header Integration.js`, `Footer Integration.js`,
`Calendar Integration.js`, `Member Points Integration.js` and Gearly's
`gearly.css` / `gearly-bootstrap.js`. Some appear in both the Header Tag and
Footer boxes. After a change goes live on GitHub Pages, set a new date-label
value (for example `20261121-buttons1`) for each file that changed, so
returning visitors get it.

- The table in [docs/caching.md](docs/caching.md#optional-campuspress-switch)
  is the checklist: it lists every versioned file, the box and line it sits
  in, and its current value. Update it with every bump.
- Keep the repository copies in step too: `README.md` (stylesheet),
  `Footer.html`, `Gearly Embed.html`, `Header Bootstrap.html`,
  `Header Embed.html` and `scripts/build-header.mjs`. A search for the old
  value finds them all.
- The boxes are at
  `https://org.osu.edu/asme/wp-admin/options-general.php?page=wpmu-dev-advanced-settings.php`
  (Header Tag is `#header_tag_code`, Footer is `#footer-code`).

Never merge, push to `main` or change WordPress without the maintainer's go-ahead
for that change. Never type passwords; when a sign-in page appears, ask the
maintainer to sign in.

Merge pull requests with squash and delete the branch (`gh pr merge --squash
--delete-branch`), so merged branches do not pile up.

## Changing styles

The stylesheet is built from layers by `npm run build:styles`:
`styles/tokens.css` + `styles/foundation.css` → legacy block in
`ASME Custom CSS.css` → `styles/design-system.css` and siblings →
`styles/pages/*.css` (one file per page, plus `footer.css`).

- **To change how one page looks, edit `styles/pages/<page>.css` by hand**, then
  run `npm run build:styles`. For colors, type and spacing used site-wide, edit
  `styles/tokens.css`.
- **Never edit `ASME Custom CSS.min.css`**, or the generated blocks of
  `ASME Custom CSS.css` (between the `ASME … START/END` markers). CI rebuilds them
  and fails if they differ from the sources.
- **Do not run the page compiler** (`scripts/css-compile-page.mjs`,
  `scripts/css-rebuild.mjs`) for ordinary changes. It regenerates a page file
  from scratch and discards hand edits. `css-rebuild.mjs` refuses to overwrite a
  page file that was edited after it was compiled (`styles/pages/.compiled.json`
  records the compiled version); pass `--force` only if you intend to lose those
  edits. Full rebuilds take about an hour: ask the maintainer first.
- Script-driven states need their own care. The compiler only ever saw one
  state, so rules for slides (`.active`, `is-active`), Join steps
  (`is-current`), the leaderboard and its loading skeleton, calendar cards and
  gallery photos must cover every state, not only the one on screen.
- Keep animations and transitions working with motion on, and honour
  `prefers-reduced-motion` (no animation for visitors who ask for less motion).
- Text only for screen readers uses the site-wide `.asme-sr-only` class.
- `Header.css` is not part of the build: edit it directly. It loads after the
  stylesheet, so a stylesheet rule with the same specificity loses to it.
- The WordPress Footer box holds its own `<style id="asme-footer-refinement-styles">`
  (copied in `Footer.html`), which loads after the stylesheet and uses
  `!important`. It centers the footer address and logo from 981px up; below
  that `styles/pages/footer.css` lines them up on the left. A
  footer fix in `styles/pages/footer.css` must include the
  `.asme-footer-v2.asme-footer-refined` classes to win.
- Scroll reveals (the fade-and-rise as sections come into view) are tagged in
  two places: the list in `Footer.html` (WordPress Footer box) and
  `motionExtraTargets` in `Footer Integration.js`. Add new ones to
  `Footer Integration.js`, which goes live without a WordPress edit. It also
  sets the delays, so do not set `--asme-delay` by hand: cards of one grid
  that enter together ripple 70 ms apart, and a section and the cards inside
  it never both animate (list a section in `motionDemotedBlocks` to let its
  cards animate instead).

### Checking a style change

The screenshot suite (`docs/visual-regression.md`) is local only; its folders are
git-ignored. Before editing CSS:

```bash
npm run visual:capture && npm run visual:baseline   # record the live site, take references (~10–15 min)
```

After editing and `npm run build:styles`:

```bash
npm run visual:compare                 # every page, light and dark; report in tests/visual/.output/report.html
node tests/visual/run.mjs --only=join  # or just one page
node tests/visual/motion-check.mjs     # animations/transitions with motion on (save a reference first with --save)
npm run test:browser                   # sign-up, slides, calendar retry and other flows screenshots cannot see
```

Screenshots run with reduced motion and a frozen clock, so they never show
motion, hover or later states. Check those with `motion-check.mjs`, the browser
tests, or the live site.

## Before every pull request

```bash
npm run check        # syntax, generated embeds, build freshness, guardrails
npm test             # behavior tests
npm run test:browser # browser flows (needs: npx playwright install chromium)
```

CI runs all of these on every pull request. If you changed CSS or Gearly files,
the pull request gets a reminder to bump the WordPress `?v=` values after merging.

## Things that look wrong but are intended

- Home hero photos rotate every 5 s and zoom 3.5% over 8 s; the highlight card
  rotates every 6.5 s. Both pause on hover or focus and stay still for reduced
  motion.
- `styles/live/*.json` lists rules the compiler deliberately left in the shared
  layers for script-driven widgets. Do not delete them.
- Feed workflows (calendar, Instagram, Google Photos, leaderboard) commit to
  `main` on their own schedule.

## Explaining work to the maintainer

The maintainer runs the chapter website and is not a full-time programmer.
Explain what changed and what visitors will notice in plain words, say what was
and was not checked, and ask before anything slow (full rebuilds) or anything
that publishes.
