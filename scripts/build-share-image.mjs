// Rebuilds assets/social/asme-osu-share.jpg (1200x630), the image shown when a
// site link is shared (Open Graph / Twitter tags in Share Preview Tags.html).
// Run: node scripts/build-share-image.mjs
import sharp from 'sharp';

const site = process.argv[2] || '.';
const photo = await sharp(`${site}/assets/optimized/home/career-fair-1920.webp`)
  .resize(1200, 630, { fit: 'cover', position: 'attention' }).toBuffer();
const shade = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#0b1220" stop-opacity="0.92"/>
    <stop offset="0.55" stop-color="#0b1220" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#0b1220" stop-opacity="0.05"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="64" y="470" width="96" height="6" rx="3" fill="#bb0000"/>
  <text x="64" y="345" font-family="Georgia, 'Times New Roman', serif" font-size="68" fill="#ffffff">ASME at Ohio State</text>
  <text x="64" y="420" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#e5e7eb">Mechanical engineering student chapter</text>
  <text x="64" y="545" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#cbd5e1">Company talks · Workshops · Socials · org.osu.edu/asme</text>
</svg>`);
const logo = await sharp(`${site}/assets/asme-osu-horizontal-white.png`).resize({ width: 260 }).toBuffer();
await sharp(photo)
  .composite([{ input: shade }, { input: logo, left: 64, top: 70 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(`${site}/assets/social/asme-osu-share.jpg`);
console.log('ok');
