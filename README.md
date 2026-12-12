# Ohio State ASME Website

Working on this repository with an AI tool (Codex, Claude Code) or by hand? Start with [AGENTS.md](AGENTS.md): how changes reach the live site, how to change styles safely, and which checks to run. `npm run check` includes the repository guardrails (`scripts/check-guardrails.mjs`), and every pull request lists the WordPress steps it needs after merging.

## Reusable header component

`Header.html` provides the semantic template, `Header.css` contains scoped desktop/tablet/mobile styles, and `Header Integration.js` populates the component from the existing WordPress logo and primary menu. Run `npm run build:header` to generate `Header Embed.html`, `Header Bootstrap.html`, and update only the marked component block at the end of `Footer.html`. Run `npm run check` and `npm test` before deployment.

The header shows Home, About, Join, Events, Gallery, Leadership, and Members in that order. It reads their destinations from the CMS menu and preserves Members' submenu links. Events points to the CMS Calendar child. Corporate is omitted from the new top bar to follow this seven-item layout; existing sponsor pages and footer links remain available. Keep these primary menu labels when managing links in WordPress. Missing source markup or unavailable component CSS leaves the original theme header visible.

Desktop navigation fits on one row; below 980px it becomes a disclosure menu. Search matches the chapter's public pages, events, and resources without exposing legacy WordPress posts. Keyboard controls support Tab, Enter, Arrow Down for Members, and Escape with focus return. Current-page states use WordPress metadata and the actual page URL.

The component uses a fixed bar plus a measured header spacer because the theme's existing overflow containers prevent native sticky positioning. It accounts for the signed-in WordPress toolbar and resizes its reserved space without changing page content or global overflow rules.

To deploy, push the component assets to GitHub Pages, wait for deployment, then append `Header Bootstrap.html` to **Settings → Advanced Settings → Additional code → Header Tag (high priority)** and append `Header Embed.html` to **Footer code** (inside the `ASME HEADER COMPONENT START/END` comments). Preserve all existing shared code and the original stylesheet link. The bootstrap prevents the original WordPress header flashing during fast navigation and restores it after 3.5 seconds if the component cannot load. No page editor changes are needed. To revert the header alone, remove both marked blocks; the native WordPress header remains available as its fallback.

For a local visual preview, save the public homepage to `/private/tmp/asme-header-live.html`, then run `npm run preview:header`. The preview uses that saved page with the component appended; it does not modify WordPress.

## Newsletter confirmation

The existing custom Join form submits in place to its Brevo action with `?isAjax=1`, matching Brevo's HTML embed protocol. `Join Page Integration.js` completes Step 1 only after an HTTP-successful JSON response containing `success: true`. Rejections, malformed responses, and timeouts keep entered values and show an inline error. The integration does not navigate to the provider response or follow provider redirects.

Run `npm ci`, `npm run check`, and `npm test` when changing this flow. The behavioral tests mock acceptance and failures; they do not create subscribers. On September 5, 2026, an empty-field request to the live provider returned `success: false` and allowed the `https://org.osu.edu` origin. Successful newsletter delivery was not tested with a real address.

The focused September 5 update preserves the stylesheet and signup wrapper, moves the existing featured event directly after the homepage hero, and renames both sponsor email links to “Open email draft.” Publish only Home (527), Join (69), and Sponsor ASME (660), preserving their existing WordPress formatting settings. No shared footer or stylesheet update is needed.

This repository is the source of truth for the custom HTML and CSS used on the Ohio State ASME WordPress site:

https://org.osu.edu/asme/

The live site runs on WordPress with GeneratePress. CSS is loaded from this GitHub repository. Page HTML files are still copy/paste blocks that must be pasted into the matching WordPress page editor.

## Live CSS

See the [asset caching guide](docs/caching.md) for measured cache headers and the optional jsDelivr release process.

WordPress loads the minified stylesheet from GitHub Pages. The link is in
**Settings → Advanced Settings → Additional code → Header Tag (high priority)**:

```html
<link rel="stylesheet" href="https://asme-osu.github.io/ASME-OSU-Website/ASME%20Custom%20CSS.min.css?v=20261210-italic1">
```

Merging to `main` publishes the new file within about 10 minutes. The `v=` value
is only a cache-buster: change it in that WordPress box (same date-label pattern)
so returning visitors fetch the new file right away. Gearly's `gearly.css` and
`gearly-bootstrap.js` links in the **Footer** box carry their own `v=`; bump them
when Gearly files change (Gearly loads its other files with the same value).
Keep `Footer.html` and `Gearly Embed.html` in sync with what WordPress has.

### How the stylesheet is built

Never edit `ASME Custom CSS.css` or `.min.css` by hand outside the legacy block.
`npm run build:styles` assembles them in this order:

1. **Foundation**: `styles/tokens.css` (colors, type, spacing as `--asme-*`
   variables with dark-mode values) and `styles/foundation.css`.
2. **Legacy**: the remaining hand-written rules (theme header fallback, Blog,
   theme states). These shrink as pages are rebuilt.
3. **Shared design system**: `styles/design-system.css`, `widescreen.css`,
   `home-hero.css`, `tablet.css`, `home-event.css`.
4. **Pages**: one file per page in `styles/pages/` (plus `footer.css`).

The page files were generated by `scripts/css-compile-page.mjs`, which renders
each page at ten widths in light and dark mode and writes only the rules that
page needs. Rules for parts that scripts change while the page is used (slides
and tabs with `is-active`, the leaderboard and its loading skeleton, calendar
cards, gallery photos) are copied unchanged into each file's "Carried over"
section, because the compiler only sees one state. Small fixes can be made
directly in a page file. See [Rebuilding page styles](docs/css-page-rebuild.md)
and [Stylesheet foundation](docs/css-foundation.md).

Before and after any CSS change, run the [visual regression suite](docs/visual-regression.md)
(`npm run visual:baseline`, edit, `npm run build:styles`, `npm run visual:compare`). Screenshots run with reduced motion; for animation or transition changes also run `node tests/visual/motion-check.mjs` (see that guide).

## Files

| File | WordPress location | Purpose |
| --- | --- | --- |
| `ASME Custom CSS.css` / `.min.css` | Header Tag stylesheet link (GitHub Pages, minified) | Site-wide styling, built in layers by `npm run build:styles` from `styles/` (see [Live CSS](#live-css)). |
| `styles/pages/*.css` | Built into the stylesheet | One file per page and the shared footer. |
| `Home Page.html` | Home page custom HTML block | Home hero, stats, quick links, and event preview content. |
| `About Us Page.html` | About page custom HTML block | About ASME OSU content, mission, and pillars. |
| `Join Page.html` | Join page custom HTML block | Join/signup content, GroupMe connection step, and FAQ. |
| `Join Page Integration.js` | Loaded by the Join page from GitHub Pages | Keeps newsletter submissions on-page and renders a clear confirmation instead of the provider's raw response. |
| `Sponsor ASME Page.html` | Sponsor ASME page custom HTML block | Corporate sponsorship information and calls to action. |
| `Member Resources Page.html` | Member Resources page custom HTML block | Member resource hub, SVG resource cards, jump links, career links, forms, and chapter resources. |
| `Member Points Page.html` | Member Points page custom HTML block | Live Google Sheets-backed point values, system status, privacy-safe leaderboard, and member explanation. |
| `Footer.html` | GeneratePress footer element/snippet | Custom footer markup and client-side scripts, if used on the WordPress site. |
| `Calendar Integration.js` | Loaded site-wide by `Footer.html` | Renders the fast homepage featured event, the homepage “What's Next” event cards, Calendar page upcoming-event cards and view switch, per-event “Add to calendar” (Google link and `.ics` for Apple/Outlook) on cards without a Social Hub event page, the Apple/Outlook (`webcal://`) subscribe link, and schema.org `Event` data for search engines. Also removes the stale Blog link from the primary navigation. Older Home/Calendar page copies in WordPress are upgraded in place, so these work before the page HTML is re-pasted. |
| `Footer Integration.js` | Loaded site-wide from the WordPress **Header Tag (high priority)** box | Footer upgrade and page polish, including the scroll-reveal timing (see AGENTS.md). On “page not found” (`body.error404`) it redirects common guessed addresses (`/gallery/`, `/events/`, `/sponsors/` …) to the real page and otherwise shows a branded panel of popular pages. |
| `Share Preview Tags.html` | **Header Tag (high priority)** box, after the stylesheet link | Open Graph/Twitter tags so shared links show a title, description, and `assets/social/asme-osu-share.jpg` (rebuild with `node scripts/build-share-image.mjs`). |
| `data/calendar-events.json` | Public GitHub Pages data file | Cached, recurrence-aware calendar data used by the homepage and Calendar page. |
| `Member Points Integration.js` | Loaded by `Footer.html` from GitHub Pages | Reads only the sanitized Website Export Google Sheet and renders point values/status/leaderboard on the Member Points page. |
| `Leadership Page.html` | Leadership page custom HTML block | Officer/leadership layout, if maintained in WordPress. |
| `Gallery Page.html` | Gallery page custom HTML block | Gallery layout, if maintained in WordPress. |
| `Gallery Integration.js` | Loaded by the Gallery page from GitHub Pages | Renders the latest Instagram feed, labels archive photos, and powers gallery filters. |
| `data/instagram-feed.json` | Public GitHub Pages data file | Cached Instagram media used by the Gallery page, with static fallback content when Instagram is unavailable. |
| `Current Sponsors Page.html` | Sponsors page custom HTML block | Sponsor listing layout, if maintained in WordPress. |

## Update Workflow

Before saving a CampusPress page, follow the [page publishing guide](docs/campuspress-publishing.md). **Click Update in the Publish panel (`#publish`), not the profile/header area.** Use a fresh accessibility target, confirm **Page updated**, and verify the saved source and public page. A previous Update click opened Profile without saving; the guide documents the recovery.

1. Edit the file in this repo. For CSS changes, run `npm run visual:baseline` first and `npm run visual:compare` after; see [Visual regression suite](docs/visual-regression.md).
2. Commit the change.
3. Push to `main`.
4. If CSS, a script or Gearly changed, wait for GitHub Pages to deploy, then bump the matching `v=` value in WordPress Advanced Settings. The [caching guide's table](docs/caching.md#optional-campuspress-switch) lists every versioned file and where it appears.
5. If HTML changed, paste the updated HTML file into the matching WordPress page editor.
6. Hard refresh the browser.

Example:

```bash
git add "ASME Custom CSS.css" "Member Resources Page.html"
git commit -m "Update member resources page"
git push origin main
```

## Mobile Gutters

Custom pages should use one consistent mobile page gutter: `16px` on each side.

The final CSS block labeled `MOBILE GUTTER STANDARD` enforces this with:

```css
width: calc(100vw - 32px);
max-width: calc(100vw - 32px);
```

Use the existing page wrapper classes, such as `asme-home`, `asme-about-page`, `asme-join-page`, `asme-member-resources-page`, and `asme-members-page`, instead of adding one-off width rules. If a page looks edge-to-edge on mobile, fix it in the shared gutter rule rather than adding a separate page-specific patch.

## Automatic Instagram Gallery

The Gallery page reads `data/instagram-feed.json` through `Gallery Integration.js`. When the featured post is a carousel, its public images rotate every six seconds and remain manually navigable; reduced-motion preferences disable automatic rotation. The static Instagram cards in `Gallery Page.html` remain as a resilient fallback, so the Gallery never becomes empty when Instagram or the network is unavailable.

The `Refresh public Instagram gallery` GitHub Actions workflow checks the public `@asmeohiostate` profile every six hours. It does not use an Instagram access token, repository secret, or browser session. The collector reads Instagram's official public profile embed first and keeps the two public web hosts as backup sources. It ignores pinned ordering when choosing the featured post and copies the current post thumbnails into `assets/gallery/instagram-auto` so the live Gallery does not depend on expiring Instagram CDN URLs.

A profile HTTP 429 stops further requests immediately. The collector retries the profile once after at least two minutes, honoring longer Retry-After values up to four minutes. Longer cooldowns skip the retry so other feed jobs can use the shared publication queue. Persistent failures stay visible in Actions.

The workflow commits only when post data or locally stored thumbnails change. If Instagram blocks or changes its public response, the workflow fails without replacing `data/instagram-feed.json`; WordPress continues rendering the last successful feed and its static fallback content.

## Google Photos gallery

### Photo order

Google Photos imports sort newest first by the photo date displayed in Google Photos, not the time added to the shared album. The collector exposes this value as `imageUpdateDate`; the feed persists it as ISO `takenAt`. This mapping was verified against all four public album photo dates on September 12, 2026. Equal dates retain their source order; missing/invalid dates go after dated imports. The manually curated WordPress archive remains after the imports. The browser also sorts dated feed items defensively, and the grid uses normal row placement so older items cannot backfill gaps above newer ones. The daily gallery sync applies the same ordering to future additions.

The album-list collector returns photo IDs, dimensions, dates, and image URLs but not descriptions. The sync therefore reads each photo's public detail page and extracts the description displayed in Google Photos' info panel. A nonempty public description takes precedence over `data/google-photos-titles.json`, which maps stable photo IDs to fallback titles for photos without descriptions. If a detail page fails or Google changes its undocumented page format, the last published title is retained where possible. The generated `alt` field feeds the gallery hover label and lightbox. The footer's image-orientation classifier remains in place; the browser packs adjacent photos into variable-height, 12-column justified rows according to their dimensions, filling each row without changing date order. Thumbnails crop to their cells; the lightbox retains the full image.

The delayed-insertion test loads the real shared-footer event listener. Gallery Integration dispatches `asme:gallery-items-added`; it does not directly call a stubbed initializer. Regression coverage verifies delayed arrival, correct wrappers, one-time reveal initialization, chronology, date ties, missing dates, and filter stability.

`Gallery Integration.js` merges `data/google-photos-feed.json` into the existing WordPress archive grid. Imported photos use locally hosted WebP thumbnail and large variants, work with the archive filters/lightbox, and never alter the 13 WordPress attachments or the Instagram section.

The intended daily workflow is **Refresh public Google Photos gallery** at 09:37 UTC, with manual dispatch available in GitHub Actions. This repository's Pages site is verified as the legacy `main` branch/root source; after a changed snapshot is pushed, the workflow explicitly requests a Pages source build instead of relying on a bot commit to trigger another workflow. Officers should inspect the workflow result after any Google Photos UI change or GitHub inactivity; GitHub can delay schedules and disables scheduled workflows on inactive public repositories. A successful run and a public `data/google-photos-feed.json` check are required before calling this integration live.

Run `npm run sync:google-photos -- --dry-run` to test anonymous collection. The collector parses only the public page's structured bootstrap data—without evaluating Google code—and checks its resolved album ID, title, share key, and advertised total media count. It then uses the pinned maintained collector to follow the documented-by-observation `snAcKc` continuation requests until their server-issued next-page token ends. Publication is allowed only when unique returned stable media IDs exactly equal the bootstrap total. A login page, malformed bootstrap, repeated/broken continuation, parse failure, or count mismatch fails the run and preserves the prior manifest/assets; zero is treated as empty only when the trusted bootstrap total is explicitly zero. Videos are skipped after complete enumeration and reported in the workflow log.

The protocol was locally verified anonymously on September 8, 2026: the intended album returned four stable still-photo IDs with bootstrap total `4`; an unrelated public validation album returned 722 stable IDs while its initial bootstrap page contained 300. This validates real multi-page traversal without mutating the ASME source album. It remains an undocumented Google Photos web protocol, not a supported Library API; officers must treat a collection failure as a safe no-op and investigate before rerunning.

After a successful complete read, removals apply only to this integration's generated assets after a second matching read for an empty or unusually large deletion. Removing an item from Google Photos removes its hosted gallery copy after the next successful sync; it does not erase WordPress/Instagram copies, Git history, third-party caches, or the Google original. Roll back by reverting the generated manifest/assets commit and disabling the workflow.

Installation order: (1) merge/push this repository change; (2) replace the GeneratePress footer element with the complete current `Footer.html` so its delegated lightbox can see asynchronously added photos; (3) keep the existing Gallery page script tag exactly as it is—`Gallery Page.html` already loads `Gallery Integration.js`; (4) use **Run workflow** for the Google Photos workflow; and (5) after a successful run, open `https://asme-osu.github.io/ASME-OSU-Website/data/google-photos-feed.json` and `https://org.osu.edu/asme/pictures/` in a signed-out browser to verify the manifest and gallery. Do not paste a second gallery widget, iframe, or shortcode into WordPress.

## Automatic Calendar Feed

The Calendar page defaults to a readable upcoming-events agenda and offers an optional month view. `Calendar Integration.js` also renders the next three events above the embed and the next event on the homepage.

Upcoming calendar cards read the Social Hub’s published `data/archive-index.json`. A unique active campaign with the same calendar occurrence ID and start time links the entire card to its public `event.html` page in a new tab and shows “Click on the event to find out more.” Manual campaigns require an exact title and start-time match. Demo, cancelled, deleted, ambiguous, or unavailable campaigns leave the card informational. Matching repeats on each page load as campaigns are published; recurring events never inherit another occurrence’s link.

The `Refresh public calendar feed` GitHub Actions workflow reads the public Google Calendar hourly and writes recurrence-aware event data to `data/calendar-events.json`. The browser reads this same-origin static feed instead of waiting on public CORS proxies. A local cached copy is rendered immediately on repeat visits, and the page keeps useful static fallback content when the feed is unavailable.

The old Blog posts remain available by their direct URLs as an archive, but Blog is intentionally removed from the primary Events navigation and current-event buttons now point to the Calendar.

## WordPress Auto-Formatting (`wpautop`)

WordPress can automatically insert `<p>` and `<br>` elements when custom page HTML is saved in the Classic Editor. This is a recurring source of layout bugs on this site. The repository HTML may look correct locally while the live WordPress DOM contains additional elements.

This is especially disruptive inside CSS grid and flex components. A direct `<br>` can become an unintended grid row, making a card taller or pushing its real content toward the top. Empty paragraphs can also create unexplained gaps between cards or sections.

Typical symptoms include:

- content that is vertically off-center only on the live site;
- unexplained space below cards or sections;
- grid rows that are taller than their configured minimum height;
- a local preview that does not match WordPress.

When diagnosing one of these issues, inspect the live DOM—not only the HTML file—and check for direct `BR` or empty `P` children. Also compare their computed `display`, height, grid row, and margins.

Use narrowly scoped defensive rules such as:

```css
/* WordPress may insert paragraphs between grid children. */
.component-grid > p {
  display: none !important;
}

/* A direct break inside a grid card becomes a phantom grid row. */
.component-card > br {
  display: none !important;
}
```

Do not use a broad rule such as `.component-card p { display: none; }`; legitimate descriptions are also paragraphs. Scope cleanup selectors to a specific page and direct-child relationship. If an empty paragraph has no measurable height, leave it alone rather than risking real content.

For the Current Sponsors page, the relevant protection is near the end of `ASME Custom CSS.css` and hides direct WordPress-inserted breaks inside `.sponsor-card-primary`. After any sponsor-card markup change, verify both the local preview and the live WordPress DOM before adjusting card heights or padding.

## Member Pages

The member pages are sensitive to GeneratePress heading defaults. Member Resources uses semantic `h2` section headings with the scoped `.asme-resource-group-title` reset:

```html
<h2 class="asme-resource-group-title" id="getting-started-title">Getting Started</h2>
```

Do not add unclassed headings inside compact member components. GeneratePress applies heading margins that can push labels out of line.

For Member Resources:

- Keep resource card icons as inline SVG inside `.asme-resource-svg-icon`; do not depend on Flaticon, emoji, or an external icon CDN.
- Keep the resource jump links in `.asme-jump-nav`.
- Keep anchor-based card content in inline `span` elements. Block children inside a card link cause WordPress to generate duplicate empty links and keyboard tab stops.
- Use `.asme-member-grid--2col` for two-card groups so the cards do not stretch awkwardly across a three-column grid.

For Member Points:

- Annual source selection is shared in `data/points-source.json`. The Member Points browser integration and rank publisher both use its sanitized export ID. The workflow also regenerates Gearly’s public sheet setting from this manifest, keeping the public assistant on the same approved year. The public page URL and calendar remain unchanged.
- The hourly **Publish public leaderboard rank snapshot** workflow first reads the production Control Center's `Hub_Settings_Public` selection. Exactly one year must be current and active. Draft/practice rows stay inactive/noncurrent and cannot switch the website. Multiple historical years may remain active.
- After the authorized owner sets the reviewed new-year export LIVE and makes its Control Center row active/current (retiring the old current flag), the workflow validates the new export's three public tabs, then publishes the new identity and a source-scoped rank snapshot together. Run the workflow manually at handoff to avoid waiting for its hourly schedule. Check the workflow, Pages deployment, direct points-source JSON and public Member Points page before declaring launch complete.
- Invalid flags, duplicate years, inaccessible exports, non-LIVE targets or malformed responses preserve the last published source. The selection step reports an error while the snapshot step still refreshes/suppresses the previously approved source according to its own status. Never resolve this by activating a draft. A same-year export-ID replacement requires maintainer review; edit the manifest deliberately after validating that replacement.
- The browser waits for a valid manifest before making public-sheet requests. If the manifest is unavailable, it displays the existing unavailable state; it never silently reverts to an old year's hardcoded workbook. Rank comparisons require a matching export ID and restart when the annual source changes.
- One-time deployment: publish the manifest, source-tagged existing rank snapshot, integration script and workflow together through the repository/Pages release path, verify the manifest is reachable, then purge the Member Points Integration.js jsDelivr cache. No WordPress HTML edit is required for this source-selection change.

- Keep the leaderboard title as `.asme-leaderboard-title` on a paragraph tag.
- Keep the dark footer transition rule near the bottom of `ASME Custom CSS.css`; it prevents the WordPress footer shell from showing a light band between the page and footer in dark mode.
- The page reads only the sanitized Website Export Sheet: `Leaderboard_Public!A:G`, `Point_Values_Public!A:F`, and `System_Status!A:B`. The private master workbook, roster, form responses, emails, and name.number values must never be linked from the website.
- The export must be status-gated so it contains headers/blank rows while `System_Status` is `TESTING` or `PAUSED`. The page also hides names unless status is `LIVE`.
- Rank trend arrows compare the current export with the prior distinct, same-semester snapshot in `data/leaderboard-rank-snapshots.json`. The scheduled **Publish public leaderboard rank snapshot** workflow reads only the sanitized Website Export, publishes only public display-name/rank pairs, and never advances a baseline for a request-time change alone. On the first published snapshot, a period rollover, a duplicate display name, or a stale/mismatched snapshot, movement is deliberately unavailable rather than inferred from browser history. Do not put emails, OSU name.numbers, or private workbook data in this file.
- A successful non-LIVE status read clears both current and previous rank baselines in the published snapshot. After changing status to TESTING or PAUSED, run the snapshot workflow, verify Pages deployment, and inspect the direct JSON URL as well as the member page. Missing, ambiguous, or failed source reads fail the workflow and preserve the last artifact; record suppression as unverified until a successful read/deployment. Clearing the current file does not remove earlier Git history or previously downloaded copies. Returning to LIVE starts with no previous comparison baseline.
- Before launch, make only the sanitized Website Export Sheet viewable by link, paste the updated `Member Points Page.html` into WordPress, paste the updated `Footer.html` into the GeneratePress footer element, push the JS/CSS files, purge jsDelivr, and hard refresh.

If a Claude/Codex handoff includes a full CSS dump, do not paste it over the live stylesheet. Cherry-pick the specific rules needed, then run the CSS checks and verify the affected page.

## Notes

- CSS updates go live from GitHub Pages after merging to `main`; bump the stylesheet `v=` in WordPress Advanced Settings (see Live CSS).
- HTML updates do not automatically deploy to WordPress.
- The Member Resources page uses inline SVG icons. If the live site shows letter badges instead of icons, the WordPress HTML is stale and needs the latest `Member Resources Page.html` pasted into the editor.
- The Member Resources page includes links for ASME student membership, ASME OSU chapter signup, the ASME OSU Career Packet, ECS advising, co-ops/internships, Handshake, LinkedIn, events, and board contact.

Header validation: the bar uses the same responsive container on every page, with a 5% inset at mobile widths, so page-specific wrappers cannot change its size. Scroll direction uses accumulated movement to avoid jitter and handles elastic overscroll; keyboard focus and open panels keep navigation available. The header follows the system dark-mode preference with contrasting text, logo, controls, and panels. Preview `/?light` or `/?dark` forces the matching CSS media rules locally for visual comparison.

## Sponsor integration maintenance

Maintain sponsor inquiry and modal behavior in `Sponsor Integration.js`. Run
`npm run build:sponsor` to regenerate its marked inline blocks in `Footer.html`
and `Sponsor ASME Page.html`. These generated copies preserve WordPress's existing
script timing and do not require an additional asset request. Do not edit the
marked blocks directly. `npm run check` verifies JavaScript syntax and confirms
that both embeds match their source. The obsolete single-form `Sponsor Inquiry Footer Script.html` was retired after
checking WordPress Advanced Settings and Footer Content on September 6, 2026.
Both locations use the current shared implementation or defer to Advanced Settings.

## Mobile navigation maintenance and automated validation

Maintain the original WordPress menu dismissal behavior in `Mobile Navigation.js`.
Run `npm run build:navigation` to regenerate the marked blocks in `Footer.html`
and `Member Points Integration.js`. Both existing delivery paths remain
self-contained; the shared readiness guard prevents duplicate listeners in
either load order. Do not edit the generated navigation blocks directly.

`npm run build` refreshes the header, sponsor, and navigation embeds.
The `Validate website source` workflow runs on pull requests, pushes to main,
and manual dispatch. It installs the locked dependencies, runs syntax and
behavior checks, and fails if rebuilding changes a tracked generated file.

`Footer Integration.js` remains active: WordPress's high-priority header setting
loads it to upgrade the older footer HTML stored in Advanced Settings. Its use
was verified on September 6, 2026. Removing it before migrating the live footer
markup would change the site's appearance.

The same entrypoint normalizes page endings for footer spacing. The shared
`--asme-footer-gap` in `styles/design-system.css` is 48px above 768px and 32px
at smaller widths. It removes empty theme-footer space and trailing WordPress
whitespace while preserving card padding, dialogs, visible widgets, and status
placeholders. The Blog sidebar is included when it stacks below posts. Verified
on all 11 public pages at 390, 768, 1280, 1920, and 3440px (55 browser checks).

## Shared visual system and performance build

Edit `styles/design-system.css` for shared typography, card shapes, action sizes,
focus indicators, and motion preferences. It preserves the existing expressive
scarlet/navy theme and serif headings. `npm run build:styles` updates the marked
block in `ASME Custom CSS.css` and generates `ASME Custom CSS.min.css`. Do not edit
the generated block or minified asset directly. The minifier preserves rule order;
it does not remove or reorder legacy overrides. `npm run check` verifies both
outputs, and CI checks generated files after a rebuild.

For deployment, see [Live CSS](#live-css) (keep only one main stylesheet link). Update the existing shared footer interaction
script from `Footer.html` and the homepage HTML from `Home Page.html`, preserving
unrelated WordPress settings. The footer adds pause/play controls, keyboard focus
containment for the gallery viewer, and deferred background slideshow images.
The homepage adds native lazy loading for its below-fold calendar embed.
Repository HTML changes do not automatically publish to WordPress.

Verification: run `npm run build`, `npm run check`, and `npm test`; inspect Home,
Join, Calendar, Gallery, and member pages on phone/tablet/desktop in light and dark
mode. Confirm visible focus, Escape/Tab behavior in the gallery, and reduced-motion
playback defaults. The local preview checks do not replace testing the published
WordPress DOM, which can insert extra paragraphs and line breaks.

## Calendar year preview and isolated rehearsal

The Calendar source block now offers **Academic year (August–July)**, **Preview year**, **Upcoming dates**, **Refresh chapter snapshot**, **Load fictional Fall/Spring** and **Remove fictional events**. Year filtering uses Eastern calendar dates and source all-day dates. The chapter iframe is a separate live Google view; year preview adjusts its display dates only. Fictional mode hides that iframe and renders two TEST ONLY/DO NOT PUBLISH browser records without Google events or network writes. Refresh chapter snapshot restores the chapter JSON source.

The hourly `update-calendar-feed.yml` job reads the same approved chapter public iCal ID. `data/calendar-events.json` now records `calendarId`, `windowStart`, `windowEnd` and `checkedAt`; `generatedAt` retains the last event-list change when only a successful check occurs. Refresh rereads generated JSON and never triggers that Google fetch. The generated future horizon covers the next complete academic year. Status distinguishes unavailable/cached sources, read time and coverage. Hub annual settings do not change this source.

Publish source JavaScript/CSS through the repository's normal release, then update the Calendar WordPress HTML block through an authorized unpublished draft → reload → Preview → approval/publish workflow. A Git push does not replace CMS HTML. Test a fictional Fall/Spring preview and removal locally before publishing; real calendar edits use Google Calendar, with calendar selection verified before Save and rehearsal guests empty.

Chapter count changes remain pending content-owner verification. Matching numbers in repository source do not prove current WordPress pages have matching values or approved definitions. The separate remediation drafts label 2027–2028 counts under review; do not publish them as approved facts.

## Practice calendar cleanup

The preview accepts either a starting year such as `2027` or its complete academic year, `2027-2028`. **Remove fictional events** leaves fictional mode immediately, restores the chapter source and refreshes its generated JSON. Loading and failure messages remain visible; a failed refresh keeps any available chapter snapshot. Choose **Upcoming dates** in the generated event list afterward to clear the year filter. The embedded Google calendar has a separate **Upcoming** button; it is restored when fictional mode ends. These controls do not add or remove Google events.

## Gearly website guide

Gearly is a rule-based, free browser assistant. Its answers and page directory live in `assets/gearly/gearly-data.json`, its named character artwork lives in `assets/gearly/sprites/`, and its live adapter reuses the existing public calendar, Instagram, Google Photos, and sanitized member-points exports. It displays source freshness; scheduled feeds are snapshots and are not instant updates. It never accesses the private member workbook or uses an AI service.

Run `npm run test:gearly`, `npm run check`, and `npm test` before reviewing changes. Run `npm run preview:gearly` for a local page preview. See `docs/repository-cleanup.md` for the current cleanup, compatibility, and publishing notes, `docs/gearly-recon.md` for source details and `docs/gearly-content-guide.md` for content editing and limitations.

The student acceptance dialogue freezes time at October 15, 2026 and uses `tests/gearly/student-calendar.json`. Keep its event scenarios independent of the hourly production calendar. The calendar-update regression supplies changed dates and a newly published location to verify that answers follow the supplied feed while unknown age requirements remain unknown.

The closed guide is a compact square sprite. First-time visitors receive a small optional tour invitation. The tour uses varied sprites and visits eight verified chapter pages, with Skip, Back, Next, and destination cues. When a step or a "Show me" card opens another page, `gearly-bootstrap.js` sees the tour note in sessionStorage and loads the guide at once, so the section is highlighted and the tour continues without a scroll or click. Replay is inside the Gearly header. Page-specific quick prompts and Clear chat keep the guide useful across visits. Unknown questions can search an index of ten approved public page sources; run `npm run build:gearly` after editing those pages. Set `meta.enabled` to `false` in the data file to disable the guide. The frozen regression corpus and separate holdout corpus report accuracy and wrong confident answers independently.

After the PR is merged and GitHub Pages has deployed, append `Gearly Embed.html` to the CampusPress shared Footer code, or replace the existing shared Footer with the updated `Footer.html` while preserving any site-only customizations. Repository HTML changes require a manual WordPress paste; a PR alone does not activate Gearly on WordPress. Remove only the `ASME GEARLY START/END` block to disable it. The pinned Fuse.js dependency is optional: blocked CDN access falls back to deterministic keyword matching. Bump all Gearly asset version strings in the embed and footer when deploying a new engine or stylesheet.

### Gearly v2 development

Version 2.0.0 adds query-selected inline public photos and LIVE-gated public member-name lookup. Names and image payloads are not stored in session history. See `docs/gearly-v2.md` for staged PRs and quality measurements. The production WordPress embed remains unchanged until the chapter reviews and merges the v2 PRs.

Gearly v2 also routes registered sections, reads current and historical officers from the live Leadership page, and offers a prefilled team email draft on uncertain answers. It discovers public pages and derives sponsors/FAQ copy with offline snapshots. Four stacked PRs separate these changes; none deploys to WordPress automatically. Run all required checks with `npm ci`, `npm run build`, `npm run check`, `npm test`, and `npm run test:gearly`. The corpus runner reports frozen, independent holdout, and v2 suites; `--no-idf` disables optional weighting for measurement. Use `npm run preview:gearly` with `?qa=member` for a clearly marked fabricated candidate-choice fixture.


## Audit repairs and compatibility assets (November 2026)

See [repository cleanup](docs/repository-cleanup.md) and the complete [file review inventory](docs/repository-inventory-2026-11-01.csv). `celebration.js` is the stable, lightweight Join loader; maintain the full experience in `assets/celebration/experience.js`. PNG pose paths remain as optimized compatibility copies for cached clients; new runtime references use WebP. Feed workflows share `scripts/publish-feed.mjs` and publish Pages only after changed data. Use Node 24 for current tooling.


## CSS cascade audits

Run `npm run audit:css` to report exact-selector declarations superseded by later rules. See [the November 2026 CSS cleanup](docs/css-cascade-cleanup.md) and its declaration-by-declaration removal log. The helper preserves fallback, conditional, and generated-style boundaries; rendered regression comparisons are required before publishing another cleanup.

## Wide-screen layout (November 2026)

Join's light-mode palette is maintained in `styles/design-system.css`: a pale
blue statistics banner with opaque navy/slate text, a white progress track,
scarlet current-step markers, and green completed-step markers. These overrides
apply only to light mode and outrank the older embedded Join CSS. The targeted
text/background contrast ratios range from 5.57:1 to 11.23:1; dark-mode palette
comparison was unchanged. Check the embedded stylesheet as well as shared CSS
when simulating themes in a local preview.

`styles/widescreen.css` defines the layouts at 1800 CSS pixels and above. The
existing 2100px shared frame is preserved; extra space is used by related
content, larger type and photographs, and useful columns. The stylesheet is
included after `styles/design-system.css` by `scripts/build-styles.mjs` and is
bundled into both main CSS assets. It does not add a browser request.

- Gallery places its featured post beside a column of recent posts. Portrait
  artwork stays proportional and uncropped; the archive remains full width.
- Home has a larger hero and parallel featured-event/chapter-introduction panels.
- About uses larger introductory type and two-column section introductions.
- Join balances its introduction with the existing signup steps and uses two
  FAQ columns. Selectors account for the embedded legacy Join stylesheet.
- Calendar places upcoming events and help beside the interactive calendar.
- Leadership scales officer photos/names and lets the cards fill the frame.
- Member Resources distributes its actual cards instead of reserving empty grid
  tracks; both member headers balance their titles and introductory copy.
- Member Points retains its two-panel workflow with roomier rows; public-data
  gating and requests are unchanged.
- Sponsorship fits all six tiers in one row and pairs the donation and inquiry
  sections side by side; the partners grid uses evenly sized logo cards.

Homepage header/hero refinements are scoped with `.asme-home-header` and
`.asme-home-refined`; `styles/home-hero.css` preserves the original liquid-glass
spotlight surfaces. The existing external header/footer integrations also update
legacy Home markup in WordPress without replacing carousel nodes or controls.

Run `npm run build:styles` after editing any style source. Publish the two
main CSS assets through GitHub Pages. Existing WordPress page HTML and shared
snippets remain compatible; no CMS content replacement is required. Bump the
existing main stylesheet query version if immediate cache invalidation is needed.

Validation uses saved public WordPress markup, including formatting artifacts.
All ten main pages were checked at 1800, 1920, 2560 and 3440px, with no horizontal
overflow or clipped headings/controls. Before/after comparisons at 390, 1024 and
1440px preserved the original frame and heading metrics. Normal desktop/mobile
rules are unchanged. Local previews do not establish production publication.

Build and source checks plus all 352 behavior tests passed. Browser checks also
covered FAQ expansion, Gallery filter selection, calendar mode switching, and
light/dark presentation. No signup, external message, calendar edit, or member
record mutation was performed.

The shared header uses “ASME at Ohio State” in DM Serif Display across all pages, with no subtitle. `Header Integration.js` upgrades older installed WordPress templates to match `Header.html`; page titles and active navigation remain page-specific.
