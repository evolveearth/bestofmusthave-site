// DOES: on-site checkout for the gift finder. POST {email, items:[ids], ref} -> Stripe embedded Checkout session; buyer stays on the site.
// IN:  Pages secrets STRIPE_SECRET_KEY + STRIPE_PUBLISHABLE_KEY (test keys first, then live). Share and save discount comes from the shared
//      share-rewards module (percent per app set in its settings).
// OUT: {mount:true, client_secret, publishable_key} or {ok:false,error}. 2026-12-19 claude-opus-5-5, pattern from seowebandvideo-site.
import { CATALOG } from '../_catalog.js';
import { applyShareRewards } from '../_share-rewards.js';
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_PUBLISHABLE_KEY) return json({ ok: false, error: 'checkout_not_configured' }, 503);
  let b = {}; try { b = await request.json(); } catch {}
  const ids = [...new Set((b.items || []).filter(i => CATALOG[i]))].slice(0, 10);
  if (!ids.length) return json({ ok: false, error: 'Nothing in this cart can be bought here yet.' }, 400);
  const test = env.STRIPE_SECRET_KEY.startsWith('sk_test_');
  const origin = new URL(request.url).origin, f = new URLSearchParams();
  f.set('mode', 'payment'); f.set('ui_mode', 'embedded');
  f.set('return_url', origin + '/thanks/?session_id={CHECKOUT_SESSION_ID}');
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || '')) f.set('customer_email', b.email);
  ids.forEach((id, i) => {
    if (test) { f.set(`line_items[${i}][price_data][currency]`, 'usd'); f.set(`line_items[${i}][price_data][unit_amount]`, String(CATALOG[id].amount)); f.set(`line_items[${i}][price_data][product_data][name]`, CATALOG[id].name); }
    else f.set(`line_items[${i}][price]`, CATALOG[id].price);
    f.set(`line_items[${i}][quantity]`, '1');
  });
  f.set('metadata[site]', 'bestofmusthave-gifts'); f.set('metadata[items]', ids.join(','));
  await applyShareRewards(f, b, env, 'bestofmusthave.com'); // Share and save (shared module, honor system per Joseph Dec 19)
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'content-type': 'application/x-www-form-urlencoded' }, body: f });
  const s = await r.json();
  if (!r.ok) return json({ ok: false, error: 'Checkout could not start. Please try again.' }, 502);
  return json({ mount: true, client_secret: s.client_secret, publishable_key: env.STRIPE_PUBLISHABLE_KEY });
}
