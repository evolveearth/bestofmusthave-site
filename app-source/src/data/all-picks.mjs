// Every pick the site shows: the curated picks (plus the AI directory, Dec 6), the live homepage's Amazon picks, and live seller listings.
import basePicks from './picks.json';
import listings from './listings.json';
import livePicks from './live-picks.mjs';
import { toPick } from './listing-schema.mjs';
import { withDirectory } from './ai-directory.mjs';
export const picks = livePicks.concat(withDirectory(basePicks), listings.filter(l => l.status === 'live').map(toPick));
// Listings still in review: sent to the page separately and shown only on a preview with ?review=1.
export const reviewPicks = listings.filter(l => l.status === 'review').map(toPick);
export default picks;
