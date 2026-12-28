// Local preview of the Join page celebration with this checkout's files.
// Serves the live Join page, swapping in the local celebration script, styles and
// calendar feed, plus a small preview panel. Nothing is submitted or published.
//   node scripts/preview-join.mjs   →   http://127.0.0.1:4180/
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 4180);
const LIVE = 'https://org.osu.edu/asme/join/';
const PAGES = 'https://asme-osu.github.io/ASME-OSU-Website/';
const files = new Map([
  ['/celebration.js', 'celebration.js'],
  ['/assets/celebration/experience.js', 'assets/celebration/experience.js'],
  ['/assets/celebration/chapter-logo.webp', 'assets/celebration/chapter-logo.webp'],
  ['/assets/celebration/join-full.mp3', 'assets/celebration/join-full.mp3'],
  ['/assets/celebration/join-short.mp3', 'assets/celebration/join-short.mp3'],
  ['/data/calendar-events.json', 'data/calendar-events.json']
]);
const types = { '.js': 'application/javascript', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.json': 'application/json' };

// Preview-only hooks: the panel's name font pickers and height slider set window.__pv, and these
// replacements make the served copy of the script read it. The file on disk is not changed.
const HOOKS = [
  ['function stageY(){return H*.485}', 'function stageY(){return H*(window.__pv?.stageY??.485)}'],
  ["c.font=`900 ${Math.floor(size)}px ${family}`;\n   if(named&&'letterSpacing' in c)c.letterSpacing=`${(-size*.03).toFixed(1)}px`;",
   "const pf=named?window.__pv?.lights:null;c.font=`${pf?pf.weight:900} ${Math.floor(size)}px ${pf?pf.family:family}`;\n   if('letterSpacing' in c)c.letterSpacing=pf?`${(size*pf.track).toFixed(1)}px`:named?`${(-size*.03).toFixed(1)}px`:'0px';"],
  ["name=displayName().toUpperCase(),track=Math.round(nameSize*.2);\n  dc.save();dc.font=`900 ${nameSize}px Montserrat,",
   "pl=window.__pv?.label,name=pl&&!pl.caps?displayName():displayName().toUpperCase(),track=Math.round(nameSize*(pl?pl.track:.2));\n  dc.save();dc.font=`${pl?pl.weight:900} ${Math.round(nameSize*(pl?pl.size:1))}px ${pl?pl.family+',':'Montserrat,'}"]
];
function withPreviewHooks(source) {
  for (const [from, to] of HOOKS) {
    if (!source.includes(from)) { console.warn('Preview hook not applied (code changed):', from.slice(0, 60)); continue; }
    source = source.replace(from, () => to);
  }
  return source;
}

let livePage = null;
async function page() {
  livePage ??= await fetch(LIVE).then(response => {
    if (!response.ok) throw new Error('Live Join page returned ' + response.status);
    return response.text();
  });
  const local = fs.readFileSync(path.join(root, 'Join Page.html'), 'utf8');
  const styles = local.match(/<style id="asme-join-page-styles">[\s\S]*?<\/style>/)[0];
  return livePage
    .replace(/<style id="asme-join-page-styles">[\s\S]*?<\/style>/, () => styles)
    .replace(/https:\/\/asme-osu\.github\.io\/ASME-OSU-Website\/celebration\.js\?v=[^"']*/g, '/celebration.js?v=preview-' + Date.now())
    .replace('</head>', () => `<script>window.asmeCelebrationOptions={nameInLights:localStorage.getItem('asme-preview-names')!=='off',buckeyeDot:localStorage.getItem('asme-preview-buckeye')!=='off'};</script></head>`)
    .replace('</body>', () => panel + '</body>');
}

const panel = `
<div id="asme-preview-panel" style="position:fixed;left:12px;bottom:12px;z-index:99999;background:#0b1626;color:#fff;font:13px/1.4 system-ui,sans-serif;padding:12px;border-radius:10px;box-shadow:0 8px 30px #0008;display:grid;gap:7px;width:250px;max-height:calc(100vh - 24px);overflow:auto">
  <strong>Celebration preview (local)</strong>
  <label>First name <input id="pv-first" style="width:100%"></label>
  <label>Last name <input id="pv-last" style="width:100%"></label>
  <label>Class year <input id="pv-year" style="width:100%"></label>
  <label><input type="checkbox" id="pv-names"> Name in lights</label>
  <label><input type="checkbox" id="pv-buckeye"> Buckeye dot (off = scarlet dot)</label>
  <details id="pv-type" open style="border-top:1px solid #29405c;padding-top:6px">
    <summary style="cursor:pointer;font-weight:700">Name fonts and height</summary>
    <div style="display:grid;gap:6px;margin-top:6px">
      <label>Name by the buckeye <select id="pv-font-label" style="width:100%"></select></label>
      <div style="display:flex;gap:8px;align-items:center"><label><input type="checkbox" id="pv-label-caps"> Capitals</label>
        <label style="flex:1">Spacing <input type="range" id="pv-label-track" min="-0.05" max="0.45" step="0.01" style="width:100%"></label></div>
      <label>Size <input type="range" id="pv-label-size" min="0.7" max="1.8" step="0.05" style="width:100%"></label>
      <label>Name in lights <select id="pv-font-lights" style="width:100%"></select></label>
      <label>Height of the formations <input type="range" id="pv-stage" min="0.42" max="0.56" step="0.005" style="width:100%"></label>
      <div id="pv-type-sample" style="background:#050a14;border-radius:6px;padding:6px;text-align:center"></div>
      <code id="pv-type-summary" style="font-size:11px;color:#9fd0ff;white-space:normal"></code>
      <button id="pv-type-reset" type="button" style="padding:4px;border-radius:6px;border:1px solid #53677d;background:transparent;color:#fff">Reset to current design</button>
    </div>
  </details>
  <button id="pv-play" type="button" style="padding:8px;border-radius:7px;border:0;background:#D71920;color:#fff;font-weight:700">Play celebration</button>
  <button id="pv-unlock" type="button" style="padding:6px;border-radius:7px;border:1px solid #53677d;background:transparent;color:#fff">Or unlock Step 3 to try the real flow</button>
  <small style="color:#9fb3c8">Nothing is submitted. Don't use the newsletter form here.</small>
</div>
<script>
(() => {
  const saved = JSON.parse(localStorage.getItem('asme-preview-profile') || '{"first":"Brutus","last":"Buckeye","year":"2028"}');
  const ids = { first: 'FIRSTNAME', last: 'LASTNAME', year: 'GRADUATION_YEAR' };
  const names = document.getElementById('pv-names');
  names.checked = localStorage.getItem('asme-preview-names') !== 'off';
  function apply() {
    const profile = {};
    for (const key of Object.keys(ids)) {
      profile[key] = document.getElementById('pv-' + key).value;
      const field = document.getElementById(ids[key]);
      if (field) field.value = profile[key];
    }
    localStorage.setItem('asme-preview-profile', JSON.stringify(profile));
    document.getElementById('asmeNewsletterForm')?.dispatchEvent(new Event('input', { bubbles: true }));
  }
  for (const key of Object.keys(ids)) {
    const input = document.getElementById('pv-' + key);
    input.value = saved[key] || '';
    input.addEventListener('input', apply);
  }
  const buckeye = document.getElementById('pv-buckeye');
  buckeye.checked = localStorage.getItem('asme-preview-buckeye') !== 'off';
  function options() {
    localStorage.setItem('asme-preview-names', names.checked ? 'on' : 'off');
    localStorage.setItem('asme-preview-buckeye', buckeye.checked ? 'on' : 'off');
    window.asmeCelebrationOptions = { nameInLights: names.checked, buckeyeDot: buckeye.checked };
  }
  names.addEventListener('change', options);
  buckeye.addEventListener('change', options);
  window.addEventListener('load', () => {
    apply();
    if (sessionStorage.getItem('asme-preview-scroll')) {
      sessionStorage.removeItem('asme-preview-scroll');
      setTimeout(() => document.querySelector('#asme-groupme-return')?.scrollIntoView({ block: 'center' }), 600);
    }
  });
  // Font picker. Each entry: label shown, CSS family, weight, default spacing (em) for the name in lights.
  const FONTS = [
    ['System sans', 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif', 900, -0.03],
    ['Arial', 'Arial,sans-serif', 900, 0],
    ['DM Sans (site font)', '"DM Sans",system-ui,sans-serif', 800, -0.02],
    ['Graduate (varsity)', 'Graduate,serif', 400, 0],
    ['Alfa Slab One (varsity slab)', '"Alfa Slab One",serif', 400, 0],
    ['Oswald (athletic condensed)', 'Oswald,sans-serif', 700, 0],
    ['Bebas Neue (scoreboard)', '"Bebas Neue",sans-serif', 400, 0.02],
    ['Anton (bold poster)', 'Anton,sans-serif', 400, 0],
    ['Archivo Black', '"Archivo Black",sans-serif', 400, -0.01],
    ['Teko (sporty)', 'Teko,sans-serif', 600, 0],
    ['Barlow Condensed', '"Barlow Condensed",sans-serif', 800, 0],
    ['Montserrat (current name tag)', 'Montserrat,sans-serif', 900, -0.02],
    ['Saira Extra Condensed', '"Saira Extra Condensed",sans-serif', 800, 0],
    ['Playfair Display (serif)', '"Playfair Display",serif', 900, -0.01],
    ['Lobster (script)', 'Lobster,cursive', 400, 0]
  ];
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Anton&family=Archivo+Black&family=Barlow+Condensed:wght@800&family=Bebas+Neue&family=DM+Sans:wght@700;800&family=Graduate&family=Lobster&family=Montserrat:wght@800;900&family=Oswald:wght@700&family=Playfair+Display:wght@900&family=Saira+Extra+Condensed:wght@800&family=Teko:wght@600&display=swap';
  document.head.appendChild(link);
  const DEFAULT = { label: 11, labelCaps: true, labelTrack: 0.2, labelSize: 1, lights: 0, stage: 0.485 };
  let type = Object.assign({}, DEFAULT, JSON.parse(localStorage.getItem('asme-preview-type') || '{}'));
  const sel = id => document.getElementById(id);
  for (const id of ['pv-font-label', 'pv-font-lights'])
    sel(id).innerHTML = FONTS.map((f, i) => '<option value="' + i + '">' + f[0] + '</option>').join('');
  function pushType() {
    const [lf, ll] = [FONTS[type.label], FONTS[type.lights]];
    const labelWeight = lf[2];
    window.__pv = {
      stageY: type.stage,
      label: { family: lf[1], weight: labelWeight, caps: type.labelCaps, track: type.labelTrack, size: type.labelSize },
      lights: type.lights === 0 ? null : { family: ll[1], weight: ll[2], track: ll[3] }
    };
    // Canvas text only uses a web font once it has loaded.
    for (const [f, w] of [[lf, labelWeight], [ll, ll[2]]]) document.fonts?.load(w + ' 40px ' + f[1]).catch(() => {});
    const sample = sel('pv-type-sample'), first = (sel('pv-first').value || 'Brutus');
    sample.innerHTML = '<div style="font:' + labelWeight + ' 15px ' + lf[1].replace(/"/g, "'") + ';letter-spacing:' + type.labelTrack + 'em;color:#fff">' + (type.labelCaps ? first.toUpperCase() : first) + '</div>'
      + '<div style="font:' + ll[2] + ' 26px ' + ll[1].replace(/"/g, "'") + ';letter-spacing:' + ll[3] + 'em;color:#e8eef6;margin-top:4px">' + first.toUpperCase() + '</div>';
    sel('pv-type-summary').textContent = 'Buckeye name: ' + lf[0] + (type.labelCaps ? ', capitals' : ', normal case') + ', spacing ' + type.labelTrack + ', size ' + type.labelSize
      + ' | Name in lights: ' + ll[0] + ' | Height: ' + type.stage;
    localStorage.setItem('asme-preview-type', JSON.stringify(type));
  }
  function showType() {
    sel('pv-font-label').value = type.label; sel('pv-label-caps').checked = type.labelCaps;
    sel('pv-label-track').value = type.labelTrack; sel('pv-label-size').value = type.labelSize;
    sel('pv-font-lights').value = type.lights; sel('pv-stage').value = type.stage;
    pushType();
  }
  const bind = (id, key, read) => sel(id).addEventListener('input', () => { type[key] = read(sel(id)); pushType(); });
  bind('pv-font-label', 'label', e => +e.value);
  bind('pv-label-caps', 'labelCaps', e => e.checked);
  bind('pv-label-track', 'labelTrack', e => +e.value);
  bind('pv-label-size', 'labelSize', e => +e.value);
  bind('pv-font-lights', 'lights', e => +e.value);
  bind('pv-stage', 'stage', e => +e.value);
  sel('pv-first').addEventListener('input', pushType);
  sel('pv-type-reset').addEventListener('click', () => { type = Object.assign({}, DEFAULT); showType(); });
  showType();

  document.getElementById('pv-play').addEventListener('click', async () => {
    apply();
    const trigger = document.getElementById('joinGroupMeButton');
    trigger?.dispatchEvent(new Event('pointerenter'));
    for (let i = 0; i < 50 && !document.getElementById('asme-celebration-again'); i++) await new Promise(r => setTimeout(r, 100));
    document.getElementById('asme-celebration-again')?.click();
  });
  document.getElementById('pv-unlock').addEventListener('click', () => {
    apply();
    sessionStorage.setItem('asme-groupme-pending-v1', String(Date.now()));
    sessionStorage.setItem('asme-preview-scroll', '1');
    location.reload();
  });
})();
</script>`;

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/' || url.pathname === '/asme/join/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(await page());
    }
    const file = files.get(url.pathname);
    if (!file) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    if (file === 'assets/celebration/experience.js') return res.end(withPreviewHooks(fs.readFileSync(path.join(root, file), 'utf8')));
    res.end(fs.readFileSync(path.join(root, file)));
  } catch (error) {
    res.writeHead(500); res.end(String(error.message || error));
  }
}).listen(port, '127.0.0.1', () => console.log(`Join celebration preview: http://127.0.0.1:${port}/ (pages origin ${PAGES} replaced locally)`));
