import fs from 'node:fs';
function lineKey(item, tolerance = 6) { return Math.round(item.y / tolerance) * tolerance; }
function clean(text) { return String(text || '').replace(/\s+/g, ' ').trim(); }
export function loadLiteParsePage(filePath, pageNumber = 1) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const page = raw.pages.find((p) => Number(p.page) === Number(pageNumber));
  if (!page) throw new Error(`Page ${pageNumber} not found in ${filePath}`);
  const items = (page.textItems || []).map((item, index) => ({
    id: index, text: clean(item.text), x: +item.x, y: +item.y, width: +item.width, height: +item.height,
    right: +item.x + +item.width, bottom: +item.y + +item.height, fontSize: +(item.fontSize || 0), lineKey: lineKey(item)
  })).filter((item) => item.text);
  return { page: page.page, width: page.width, height: page.height, items };
}
export function findMatches(page, phrase) {
  const q = clean(phrase).toLowerCase();
  const direct = page.items.filter((item) => item.text.toLowerCase().includes(q));
  if (direct.length) return direct;

  const byLine = new Map();
  for (const item of page.items) {
    const key = item.lineKey;
    if (!byLine.has(key)) byLine.set(key, []);
    byLine.get(key).push(item);
  }

  const spanMatches = [];
  for (const items of byLine.values()) {
    items.sort((a, b) => a.x - b.x);
    for (let i = 0; i < items.length; i++) {
      let text = '';
      let right = items[i].right;
      let bottom = items[i].bottom;
      let fontSize = items[i].fontSize;
      for (let j = i; j < items.length && j < i + 10; j++) {
        text = clean(`${text} ${items[j].text}`);
        right = Math.max(right, items[j].right);
        bottom = Math.max(bottom, items[j].bottom);
        fontSize = Math.max(fontSize, items[j].fontSize);
        if (text.toLowerCase().includes(q)) {
          spanMatches.push({
            id: `${items[i].id}-${items[j].id}`,
            text,
            x: items[i].x,
            y: items[i].y,
            width: right - items[i].x,
            height: bottom - items[i].y,
            right,
            bottom,
            fontSize,
            lineKey: items[i].lineKey
          });
          break;
        }
      }
    }
  }
  return spanMatches;
}
function sameLine(a, b, tolerance = 8) { return Math.abs(a.y - b.y) <= tolerance; }
function nearest(items, target, predicate, distance) {
  const candidates = items.filter((item) => item.id !== target.id && predicate(item));
  candidates.sort((a, b) => distance(a) - distance(b));
  return candidates[0] || null;
}
function snippet(item) { return item ? item.text : null; }
function escapeText(text) { return String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
export function buildRecipes(page, target) {
  const left = nearest(page.items, target, (item) => sameLine(item, target) && item.right <= target.x, (item) => target.x - item.right);
  const right = nearest(page.items, target, (item) => sameLine(item, target) && item.x >= target.right, (item) => item.x - target.right);
  const above = nearest(page.items, target, (item) => item.bottom <= target.y, (item) => target.y - item.bottom + Math.abs(item.x - target.x));
  const below = nearest(page.items, target, (item) => item.y >= target.bottom, (item) => item.y - target.bottom + Math.abs(item.x - target.x));
  const biggerAbove = page.items.filter((item) => item.bottom <= target.y && item.fontSize >= target.fontSize && clean(item.text).length > 2)
    .sort((a, b) => (target.y - a.bottom) - (target.y - b.bottom))[0] || null;
  const recipes = [];
  recipes.push({ name: 'exact-text', why: 'Fastest path when the phrase itself is stable.', code: `page.text('${escapeText(target.text)}')` });
  if (left) recipes.push({ name: 'right-of-left-anchor', why: 'Useful when the value changes but the label to the left is stable.', code: `page.all().rightOf(page.text('${escapeText(left.text)}')).sameLineAs(page.text('${escapeText(left.text)}'))` });
  if (above) recipes.push({ name: 'below-anchor', why: 'Useful for body sections or paragraphs under a stable heading.', code: `page.all().below(page.text('${escapeText(above.text)}'))` });
  if (left && right) recipes.push({ name: 'between-anchors', why: 'Good for fields bounded by stable text on both sides.', code: `page.all().rightOf(page.text('${escapeText(left.text)}')).leftOf(page.text('${escapeText(right.text)}')).sameLineAs(page.text('${escapeText(left.text)}'))` });
  if (biggerAbove) recipes.push({ name: 'section-relative', why: 'Matches a region relative to the nearest strong heading.', code: `page.all().below(page.text('${escapeText(biggerAbove.text)}')).near(page.text('${escapeText(target.text)}'))` });
  return { target: { text: target.text, x: target.x, y: target.y, width: target.width, height: target.height }, anchors: { left: snippet(left), right: snippet(right), above: snippet(above), below: snippet(below), biggerAbove: snippet(biggerAbove) }, recipes };
}
export function suggestFromPhrase(filePath, pageNumber, phrase) {
  const page = loadLiteParsePage(filePath, pageNumber);
  const matches = findMatches(page, phrase);
  if (!matches.length) throw new Error(`No OCR box matched phrase: ${phrase}`);
  const target = matches.sort((a, b) => (b.text.length - a.text.length))[0];
  return buildRecipes(page, target);
}
