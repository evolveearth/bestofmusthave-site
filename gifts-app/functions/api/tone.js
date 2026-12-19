// DOES: the tone tree's feedback loop. POST {key, tone, event} from the page (share +1, buy +2, list +0.5, bounce -1, override -1)
//       nudges that branch's learned weight; GET returns all learned weights so every visitor benefits (self A/B).
// IN:  optional KV binding TONE_KV (Cloudflare KV). Without it the page keeps learning per browser only and this answers {weights:{}}.
// OUT: {weights:{ "<element>|<centers>": {warm,sacred,funny,quick} }}. 2026-12-19 claude-opus-5-5.
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const D = { share: 1, buy: 2, list: 0.5, bounce: -1, override: -1 };
export async function onRequestGet({ env }) { if (!env.TONE_KV) return json({ weights: {} }); return json({ weights: (await env.TONE_KV.get('weights', 'json')) || {} }); }
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch {}
  const key = String(b.key || '').slice(0, 80), tone = String(b.tone || ''), d = D[b.event];
  if (!key || !['warm', 'sacred', 'funny', 'quick'].includes(tone) || d === undefined) return json({ ok: false }, 400);
  if (!env.TONE_KV) return json({ ok: true, stored: false });
  const w = (await env.TONE_KV.get('weights', 'json')) || {}; w[key] = w[key] || {};
  w[key][tone] = Math.max(-3, Math.min(3, (w[key][tone] || 0) + d * 0.05));
  await env.TONE_KV.put('weights', JSON.stringify(w)); return json({ ok: true, stored: true });
}
