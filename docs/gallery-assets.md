# Gallery assets in page HTML

Page HTML must never link directly to files under `assets/gallery/google-photos-auto/`. The [Google Photos sync](../scripts/sync-google-photos.mjs) publishes versioned filenames and removes files that the current feed no longer references. The Gallery integration reads those URLs from the feed.

For a photo embedded in a page, copy the image to a stable path outside the sync directory. The About page uses `assets/optimized/about/chapter-photo.webp`. Keep descriptive alt text and the image dimensions when updating the page.

## Home page video

The Home page's About section holds a still picture (`.ah-promo`) whose `data-promo-video` names the chapter video, `assets/video/asme-promo-720.mp4`. `Footer Integration.js` adds the muted video and its play and sound buttons over that picture, and `styles/pages/home.css` styles them. Large screens on a good connection get the sharper `asme-promo-1440.mp4` from the same folder; phones and slow connections get the 720p file. To replace the video with a new cut, overwrite both files under the same names; visitors get it within about 10 minutes and WordPress needs no change. If the still picture changes too, publish both under new names and update them in `Home Page.html`. The still (`asme-promo-poster-*.webp`) must be the video's exact first frame, so the video starts without a jump: replace it whenever the opening changes. Visitors whose video does not start by itself see the finished title card (`asme-promo-card-*.webp`) instead.
