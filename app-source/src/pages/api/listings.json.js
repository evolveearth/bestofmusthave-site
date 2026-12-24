import listings from '../../data/listings.json';
import { LISTING_FIELDS } from '../../data/listing-schema.mjs';
// Open feed of seller listings, plus the shape a listing takes, so agents and other sites can plug in.
export function GET() {
  const body = { name: 'Best of Must Have seller listings', how_to_list: 'https://bestofmusthave.com/?sell=1', policy: 'Every listing is reviewed. Nobody can pay to rank.',
    fields: LISTING_FIELDS, listings: listings.filter(l => l.status === 'live') };
  return new Response(JSON.stringify(body, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
