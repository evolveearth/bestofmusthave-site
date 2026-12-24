// Marketplace wiring: what an agent or client sends when they post a product, and how it becomes a pick.
// Flow: "Sell here" form -> info@bestofmusthave.com (marked "Marketplace listing") -> review -> add the
// listing to listings.json with status "live" -> it shows in every marketplace, feed and API.
// Nobody can pay to rank: listings are ranked by the same rules as every pick.
export const LISTING_FIELDS = {
  id: 'short-id-with-dashes', status: 'review | live | paused', title: 'Product name', why: 'Why it is worth owning, one line',
  kind: 'luxury | course | eproduct | physical | service | experience', price: 'US dollars as a number, set by the seller',
  url: 'Product page link', image: 'Picture link (optional)', chakra: 'root | sacral | solar | heart | throat | thirdeye | crown',
  for: 'her | him | all', ages: ['kid', 'teen', '20s', '30s', '50s', '70s'], tags: ['keywords'],
  seller: { name: 'Seller name', role: 'maker | agent | client' }, commission: 'Percent offered to sharers (optional)',
  site: 'Which website sells it, e.g. poweryogadiet.com (optional; empty = Best of Must Have)', category: 'Seller category on that site (optional)',
};
export const tierFromPrice = p => (typeof p !== 'number' || isNaN(p)) ? '$$' : p === 0 ? 'Free' : p < 25 ? '$' : p < 100 ? '$$' : p < 500 ? '$$$' : 'Luxury';
export function toPick(l) {
  return {
    id: l.id, chakra: l.chakra, kind: l.kind, tier: tierFromPrice(l.price), title: l.title, why: l.why,
    buy: l.buy || 'You want what the seller describes.', skip: l.skip || 'It does not match what you told us.',
    occasions: l.occasions || [], speed: l.speed || 'week', signals: [], owned_by_us: false, example: false,
    tags: l.tags || [], url: l.url || null, for: l.for || 'all', ages: l.ages || [], price: l.price, image: l.image || null,
    seller: l.seller || null, listing: true, site: l.site || null, category: l.category || null, review: l.status === 'review' || undefined,
  };
}
