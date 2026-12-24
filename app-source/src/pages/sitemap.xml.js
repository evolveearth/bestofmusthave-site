import { MARKETS } from '../data/catalog.mjs';
import picks from '../data/all-picks.mjs';
export function GET() {
  // Dec 15: every live product's own page. Other websites' products and listings in review stay out.
  const urls = ['/', ...MARKETS.map(m => `/m/${m.slug}/`), ...picks.filter(p => !p.site && /^[a-z0-9-]+$/.test(p.id || '')).map(p => `/p/${p.id}/`), '/newsletter', '/privacy/', '/returns/'];
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>https://bestofmusthave.com${u}</loc></url>`).join('')}</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
