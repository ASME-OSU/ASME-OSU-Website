// Caption helpers for the public Instagram feed (scripts/scrape-instagram-feed.mjs).
//
// Chapter captions usually put the event name on its own first line, e.g.
// "ASME Study Tables\nStudy tables for upcoming finals!\nSee flyer…". The
// title is that first line; the summary is what follows. Captions without
// line breaks fall back to the first sentence.

export function cleanCaption(value = '') {
  return String(value)
    .replace(/https?:\/\/\S+/g, '')
    .replace(/(?:^|\s)#[\p{L}\p{N}_]+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncate(value, limit) {
  if (value.length <= limit) return value;
  const shortened = value.slice(0, limit - 1).replace(/\s+\S*$/, '').trim();
  return `${shortened || value.slice(0, limit - 1)}…`;
}

function splitTitle(caption) {
  const lines = String(caption || '').split(/\r?\n/).map(cleanCaption).filter(Boolean);
  const clean = lines.join(' ');
  if (!clean) return { title: '', rest: '' };
  if (lines.length > 1 && lines[0].length <= 76) {
    return { title: lines[0], rest: lines.slice(1).join(' ') };
  }
  const firstSentence = clean.split(/(?<=[.!?])\s+/)[0];
  return { title: firstSentence, rest: clean.slice(firstSentence.length).trim() };
}

export function makeTitle(caption, fallback) {
  const { title } = splitTitle(caption);
  return title ? truncate(title, 76) : fallback;
}

export function makeSummary(caption) {
  const { title, rest } = splitTitle(caption);
  if (!title) return 'Follow ASME OSU for chapter updates, upcoming events, workshops, and student opportunities.';
  return rest
    ? truncate(rest, 240)
    : 'See the full update on Instagram and follow ASME OSU for upcoming events and chapter news.';
}
