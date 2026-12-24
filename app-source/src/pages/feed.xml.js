import picks from '../data/all-picks.mjs';
import { CHAKRAS } from '../data/catalog.mjs';
const x = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
export function GET() {
  const name = Object.fromEntries(CHAKRAS.map(c => [c.id, c.name]));
  const items = picks.map(p => `<item><title>${x(p.title)}</title><link>https://bestofmusthave.com/?c=${p.chakra}&amp;p=${p.id}&amp;v=m</link><guid isPermaLink="false">bomh-${p.id}</guid><category>${x(name[p.chakra])}</category><description>${x(p.why + ' Buy it if: ' + p.buy + ' Skip it if: ' + p.skip + (p.example ? ' (Example pick; reviewed product follows hands-on use.)' : ' (Made by us.)'))}</description></item>`).join('');
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Best of Must Have picks</title><link>https://bestofmusthave.com/</link><description>Hand-curated picks across 14 marketplaces. No paid placements.</description><language>en</language>${items}</channel></rss>`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
