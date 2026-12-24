import picks from '../../data/all-picks.mjs';
import { CHAKRAS, GROUPS, MARKETS } from '../../data/catalog.mjs';
// Open data feed so other sites and AI search can plug in. Read-only.
export function GET() {
  const body = { name: 'Best of Must Have', url: 'https://bestofmusthave.com/', policy: 'No paid placements. Affiliate links disclosed. Example picks are marked example:true until reviewed hands-on.',
    marketplaces: MARKETS.map(m => ({ slug: m.slug, area: m.c.name, life: m.c.life, for: m.g, url: `https://bestofmusthave.com/m/${m.slug}/` })),
    filters: GROUPS.map(g => ({ id: g.id, label: g.label, options: g.opts.map(o => o.l) })),
    picks };
  return new Response(JSON.stringify(body, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
