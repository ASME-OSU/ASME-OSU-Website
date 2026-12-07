import assert from 'node:assert/strict';
import test from 'node:test';
import { makeSummary, makeTitle } from '../scripts/instagram-caption.mjs';

const flyer = 'ASME Study Tables\nStudy tables for upcoming finals!\nSee flyer for more details. Thursday, December 10, 2026 at 5:30 PM Scott Laboratory E141 #osu https://example.com';

test('a caption whose first line is the event name uses only that line as the title', () => {
  assert.equal(makeTitle(flyer, 'Latest from ASME OSU'), 'ASME Study Tables');
  assert.equal(makeSummary(flyer), 'Study tables for upcoming finals! See flyer for more details. Thursday, December 10, 2026 at 5:30 PM Scott Laboratory E141');
});

test('single-line captions still use the first sentence', () => {
  const caption = 'Join us for bridge building! Bring a friend and your best design.';
  assert.equal(makeTitle(caption, 'fallback'), 'Join us for bridge building!');
  assert.equal(makeSummary(caption), 'Bring a friend and your best design.');
});

test('a very long first line falls back to the first sentence, truncated', () => {
  const long = `${'Mechanical engineering students '.repeat(4)}gathered. More text follows.\nSecond line`;
  const title = makeTitle(long, 'fallback');
  assert.ok(title.length <= 76);
  assert.ok(title.endsWith('…'));
});

test('empty, hashtag-only, and blank-line captions use the fallback', () => {
  assert.equal(makeTitle('', 'Latest from ASME OSU'), 'Latest from ASME OSU');
  assert.equal(makeTitle('#asme #osu', 'More from the chapter'), 'More from the chapter');
  assert.equal(makeTitle('\n\n  \nFriendsgiving\nFood and friends', 'x'), 'Friendsgiving');
  assert.match(makeSummary(''), /Follow ASME OSU/);
});
