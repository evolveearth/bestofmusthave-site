// The 20 real Amazon picks from the live Soul Signature homepage (bestofmusthave.com/), so both looks sell the same products.
// Source: live-home.json, read from the live page on 2026-11-25. When the live picks change, refresh that file; nothing else.
import live from './live-home.json';
const OCC = { heart: ['christmas', 'justbecause', 'birthday'], sacral: ['housewarming', 'christmas'], thirdeye: ['getwell', 'christmas'], solar: ['graduation', 'christmas'], root: ['housewarming'] };
const SIG = { heart: ['giftable'] };
const words = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 3);
export const ENERGIES = live.listen.options.map(o => ({ id: o.next.replace('feed_', ''), label: o.label, sub: o.sub, save: o.save, img: o.img }));
export const LIVE = live;
export const livePicks = Object.entries(live.feeds).flatMap(([c, f]) => f.items.map(([short, badge, title, asin, img, verdict]) => ({
  id: 'amz-' + asin.toLowerCase(), chakra: c, kind: 'physical', tier: 'Amazon price', title, short, badge, why: verdict,
  buy: null, skip: null, occasions: OCC[c] || [], speed: '2day', signals: ['live', ...(SIG[c] || [])],
  owned_by_us: false, example: false, live: true, feed: f.kicker.replace(/^02 · /, ''),
  tags: [...new Set([...words(title), ...words(badge), 'amazon', 'live'])],
  url: `https://www.amazon.com/dp/${asin}?tag=${live.tag}`, image: `https://bestofmusthave.com/img/${img}`, for: 'all', ages: [],
})));
export default livePicks;
