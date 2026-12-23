# December 2026 audit: WordPress steps

Do these in order, after the pull request is merged. Keep a copy of each box
or page before changing it. Merging alone publishes the new styles and scripts;
the current pages were checked against them and still look right until pasted.

## 1. Wait for GitHub Pages

Open <https://asme-osu.github.io/ASME-OSU-Website/assets/gearly/gearly-content.js>
and search it for `officer-name`. When it is there, the new files are live.
**Do this before pasting Leadership**: the older copy would read names as roles.

## 2. Settings → Advanced Settings → Additional code

Change only the `?v=` values, all to `20261222-audit1`:

- Header Tag box: `ASME Custom CSS.min.css`, `Footer Integration.js`, and the
  preload lines for `Header.css` and `Header Integration.js`
- Footer box: `Header.css`, `Header Integration.js`,
  `Member Points Integration.js`, `Calendar Integration.js`, `gearly.css`,
  `gearly-bootstrap.js`

In the Footer box, also copy these from `Footer.html`:

- the main interactions script (the `<script>` under `V11 interactions script`),
  which adds the slideshow pause buttons
- `role="contentinfo"` on the footer block
- the address link, its focus style, and the logo's width and height

Save, then check the homepage in a private window.

## 3. Paste the pages

Replace the whole page with the file from the repository: Home, Join, Calendar,
Gallery, About Us, Leadership, Member Resources, Member Points, Sponsor ASME,
Current Sponsors, Privacy Policy. Check each one on a phone afterward. On
Calendar, tap "Open the full calendar" and make sure the calendar appears.

## 4. Cleanup (done December 23, 2026)

- Blog sidebar: Recent Comments, Archives and Meta moved to Inactive Widgets.
- Gallery: the 10 large PNGs replaced with JPGs, same order. The originals are
  still in the Media Library.
- Privacy Policy has a search description. The Blog's is filled in, but the SEO
  plugin does not print it on the posts page.
- Still open: the February 3 "ASME hot chocolate event" has the description
  "Ice Skating" in Google Calendar, which looks like a copy mistake.
