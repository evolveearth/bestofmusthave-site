// Best of Must Have marketplace: listen first, then show only what fits.
// No sign-in. Nothing is bought or charged here except real Amazon picks, which open Amazon itself. Forms post to the site's existing contact endpoint.
import { createZoom, zoomControls } from './zoom.js';
const D = JSON.parse(document.getElementById('bm-data').textContent);
const { picks, CHAKRAS, GROUPS, LISTS, INTENTS, TIER_RANK, KIND_LABEL, SPEED_LABEL, ENERGIES } = D;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = Object.fromEntries(GROUPS.map(g => [g.id, g]));
const CH = Object.fromEntries(CHAKRAS.map(c => [c.id, c]));
const small = matchMedia('(max-width:860px)');

// ---------- state ----------
const S = { c: null, g: 'any', sel: {}, q: '', view: 'listen', pick: null, z: 1 };
GROUPS.forEach(g => (S.sel[g.id] = new Set()));

function readURL() {
  const u = new URLSearchParams(location.search);
  if (D.preset) { if (D.preset.c) S.c = D.preset.c; if (D.preset.g) S.g = D.preset.g; S.view = 'market'; if (D.preset.p) { S.pick = D.preset.p; S.z = 3; } }
  if (u.get('c') && CH[u.get('c')]) S.c = u.get('c');
  if (['her', 'him', 'any'].includes(u.get('g'))) S.g = u.get('g');
  GROUPS.forEach(g => { const v = u.get(g.id); if (v) v.split(',').forEach(x => g.opts.some(o => o.id === x) && S.sel[g.id].add(x)); });
  if (u.get('q')) S.q = u.get('q').slice(0, 200);
  if (u.get('v') === 'm') S.view = 'market';
  if (u.get('p')) S.pick = u.get('p');
  if (/^[0-3]$/.test(u.get('z') || '')) S.z = +u.get('z');
  siteInit(); testsInit(); skinInit();
}
// Dec 15: every product has its own page at /p/<id>/. A product's full page (zoom 3) shows that address;
// everything else goes back to the main address with its filters.
function viewURL(withPick) {
  const onProd = !!(D.preset && D.preset.p), pre = onProd ? null : D.preset, root = (D.base || '') + '/';
  const tail = u => { if (SITE && SITE_FROM_URL && !(D.preset && D.preset.site)) u.set('site', SITE.key); if (SHOW_REVIEW && !(D.preset && D.preset.review)) u.set('review', '1'); const s = u.toString(); return s ? '?' + s : ''; };
  if (withPick && S.view === 'market' && S.z === 3 && S.pick && (D.pages || []).includes(S.pick)) return root + 'p/' + S.pick + '/' + tail(new URLSearchParams());
  const u = new URLSearchParams();
  if (!pre || S.c !== pre.c) S.c && u.set('c', S.c);
  if (!pre || S.g !== pre.g) S.g !== 'any' && u.set('g', S.g);
  GROUPS.forEach(g => S.sel[g.id].size && u.set(g.id, [...S.sel[g.id]].join(',')));
  if (S.q) u.set('q', S.q);
  if (S.view === 'market' && !pre) u.set('v', 'm');
  if (withPick && S.pick) u.set('p', S.pick);
  if (S.view === 'market' && S.z !== 1) u.set('z', S.z);
  if (onProd && D.preset.site && SITE) u.set('site', SITE.key);
  if (onProd && D.preset.review && SHOW_REVIEW) u.set('review', '1');
  return (onProd ? root : location.pathname) + tail(u);
}
const sync = () => history.replaceState(null, '', viewURL(true));

// ---------- listening: turn plain words into filters ----------
const HER = /\b(her|she|mom|mother|mum|wife|girlfriend|sister|daughter|grandma|grandmother|aunt|woman|women|bride|fiancee)\b/;
const HIM = /\b(him|he|dad|father|husband|boyfriend|brother|son|grandpa|grandfather|uncle|man|men|groom|fiance)\b/;
const WHO = { mom: /\b(mom|mother|mum)\b/, dad: /\b(dad|father)\b/, partner: /\b(wife|husband|partner|girlfriend|boyfriend)\b/, grand: /\bgrand(ma|pa|mother|father|parent)/, kid: /\b(kid|child|son|daughter)\b/, teen: /\bteen/, coworker: /\b(coworker|colleague|boss)\b/, host: /\bhost\b/, friend: /\bfriend\b/ };
const OCC = { birthday: /birthday|bday/, christmas: /christmas|xmas|holiday gift/, hanukkah: /hanukkah|chanukah/, diwali: /diwali/, valentines: /valentine/, anniversary: /anniversary/, wedding: /wedding|married/, graduation: /graduat/, housewarming: /housewarming|new home|moved/, retirement: /retire/, getwell: /get well|sick|recover/, mothers: /mother'?s day/, fathers: /father'?s day/, newyear: /new year|resolution/, babyshower: /baby shower|new baby/, thanksgiving: /thanksgiving/ };
function hear(q) {
  const t = ' ' + q.toLowerCase() + ' ';
  const out = { g: null, c: null, occ: [], tier: [], kind: [], speed: [], who: [], interest: [], words: [] };
  if (HER.test(t)) out.g = 'her'; else if (HIM.test(t)) out.g = 'him';
  for (const [k, re] of Object.entries(OCC)) if (re.test(t)) out.occ.push(k);
  if (/\bfree\b/.test(t)) out.tier.push('Free');
  if (/luxur|no object|high[- ]end|the best|splurge/.test(t)) out.tier.push('Luxury', '$$$');
  if (/cheap|under \$?\d|budget|afford/.test(t)) out.tier.push('$', '$$');
  if (/course|class|lesson|learn/.test(t)) out.kind.push('course');
  if (/contractor|hire|someone to|service|repair|roofer|appraiser|coach/.test(t)) out.kind.push('service');
  if (/today|right now|asap|urgent|emergency|leak/.test(t)) out.speed.push('today');
  for (const [id, re] of Object.entries(WHO)) if (re.test(t)) out.who.push(id);
  for (const o of G.interest.opts) if (new RegExp('\\b' + o.id + '\\b').test(t)) out.interest.push(o.id);
  let best = null, bestN = 0;
  for (const c of CHAKRAS) { const n = c.words.filter(w => t.includes(w)).length; if (n > bestN) { best = c.id; bestN = n; } }
  out.c = best;
  out.words = [...new Set(t.match(/[a-z]{3,}/g) || [])].filter(w => !/^(the|and|for|who|with|that|this|she|her|him|his|loves|love|want|need|something|some|gift|from|you|your|our|are|has|have|like|likes|really|very|just|into)$/.test(w));
  return out;
}
let heard = hear('');

// ---------- matching ----------
const kt = p => p.listing && typeof p.price !== 'number' ? KIND_LABEL[p.kind] + ' · price coming' : p.dir ? 'AI directory · ' + dirShort(p.dir) : p.live ? 'Amazon · ' + p.badge.split(' · ').pop() : KIND_LABEL[p.kind] === p.tier ? p.tier : KIND_LABEL[p.kind] + ' · ' + p.tier;
const tokensOf = p => new Set([...(p.ages && p.ages.length ? p.ages.map(a => 'age-' + a) : ['age-all']), ...p.tags, ...p.occasions, ...p.signals, p.owned_by_us ? 'made' : '', (p.tier === 'Luxury' || p.tier === '$$$') ? '$tierhigh' : '', p.tier === 'Free' ? 'free' : ''].filter(Boolean));
// listings this visitor sent, shown only on their device until reviewed
const tierFromPrice = v => (typeof v !== 'number' || isNaN(v)) ? '$$' : v === 0 ? 'Free' : v < 25 ? '$' : v < 100 ? '$$' : v < 500 ? '$$$' : 'Luxury';
const myListings = (() => { try { return JSON.parse(localStorage.getItem('bomh-my-listings') || '[]'); } catch (e) { return []; } })();
myListings.forEach(l => { if (!picks.some(p => p.id === l.id)) picks.push({ id: l.id, chakra: l.chakra, kind: l.kind, tier: tierFromPrice(l.price), title: l.title, why: l.why, buy: 'You want what the seller describes.', skip: 'It does not match what you told us.', occasions: [], speed: 'week', signals: [], owned_by_us: false, example: false, tags: l.tags || [], url: l.url || null, for: l.for || 'all', ages: l.ages || [], price: l.price, listing: true, review: true }); });
picks.forEach(p => { p._t = tokensOf(p); p._text = (p.title + ' ' + p.why + ' ' + p.tags.join(' ')).toLowerCase(); });

function passHard(p, st, skip) {
  if (st.c && p.chakra !== st.c) return false;
  if (st.g === 'her' && p.for === 'him') return false;
  if (st.g === 'him' && p.for === 'her') return false;
  for (const g of GROUPS) if (g.field && g.id !== skip && st.sel[g.id].size && !st.sel[g.id].has(p[g.field])) return false;
  return true;
}
function softHits(p, st, skip) {
  let want = 0, hit = 0;
  for (const g of GROUPS) if (g.soft && g.id !== skip && st.sel[g.id].size) {
    for (const id of st.sel[g.id]) { want++; const o = g.opts.find(x => x.id === id); if (o && o.m.some(m => p._t.has(m))) hit++; }
  }
  return { want, hit };
}
function results(st = S) {
  const words = heard.words;
  const out = [];
  for (const p of picks) {
    if (!passHard(p, st)) continue;
    const { want, hit } = softHits(p, st);
    const th = words.filter(w => p._text.includes(w)).length;
    if (want && !hit && !th) continue;
    const ratio = (hit + Math.min(th, 3)) / Math.max(1, want + Math.min(words.length, 3));
    const fit = Math.round(62 + 37 * Math.min(1, ratio));
    out.push({ p, hit, th, fit, score: hit * 10 + th * 6 + TIER_RANK[p.tier] + (p.live ? 3 : 0) + (p.dir ? 3 : 0) });
  }
  out.sort((a, b) => b.score - a.score || TIER_RANK[b.p.tier] - TIER_RANK[a.p.tier]);
  return out;
}
function countWith(gid, oid) {
  const st = { ...S, sel: { ...S.sel, [gid]: new Set([oid]) } };
  return picks.filter(p => passHard(p, st) && (!G[gid].soft || softHits(p, { ...st, sel: Object.fromEntries(GROUPS.map(g => [g.id, g.id === gid ? st.sel[gid] : new Set()])) }).hit)).length;
}

// ---------- art: the lens and one glyph per pick ----------
function lensSVG() {
  const C = 500, P = [];
  const circ = (x, y, r, cls) => `<circle class="ln ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
  P.push('<g class="spin rev">', circ(C, C, 482, 'faint'), circ(C, C, 470, 'faint'));
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, r1 = i % 8 ? 462 : 450; P.push(`<line class="ln ${i % 8 ? 'faint' : 'mid'}" x1="${(C + Math.cos(a) * r1).toFixed(1)}" y1="${(C + Math.sin(a) * r1).toFixed(1)}" x2="${(C + Math.cos(a) * 470).toFixed(1)}" y2="${(C + Math.sin(a) * 470).toFixed(1)}"/>`); }
  P.push('</g><g class="spin">');
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; P.push(circ(C + Math.cos(a) * 404, C + Math.sin(a) * 404, 40, 'faint')); }
  P.push(circ(C, C, 364, 'mid'), '</g><g class="spin fast">');
  const R = 92; const pts = [[0, 0]];
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; pts.push([Math.cos(a) * R, Math.sin(a) * R], [Math.cos(a) * R * 2, Math.sin(a) * R * 2], [Math.cos(a + Math.PI / 6) * R * Math.sqrt(3), Math.sin(a + Math.PI / 6) * R * Math.sqrt(3)]); }
  pts.forEach(([x, y]) => P.push(circ(C + x, C + y, R, 'faint')));
  P.push(circ(C, C, R * 3, 'mid'), '</g><g class="spin rev">');
  const tri = (r, up, k) => { const o = up ? -Math.PI / 2 : Math.PI / 2; return `<polygon class="ln ${k}" points="${[0, 1, 2].map(i => { const a = o + i * 2 * Math.PI / 3; return (C + Math.cos(a) * r).toFixed(1) + ',' + (C + Math.sin(a) * r + (up ? r * .08 : -r * .08)).toFixed(1); }).join(' ')}"/>`; };
  [[250, 1], [196, 0], [168, 1], [128, 0], [96, 1], [230, 0], [140, 1], [70, 0], [52, 1]].forEach(([r, u], i) => P.push(tri(r, u, i < 2 ? 'bold' : 'mid')));
  P.push('</g>');
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, x = C + Math.cos(a) * 364, y = C + Math.sin(a) * 364; P.push(`<circle class="halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18"/><circle class="bead" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/>`); }
  P.push('<g class="iris">', circ(C, C, 150, 'bold'), circ(C, C, 56, 'mid'), `<circle class="glow" cx="${C}" cy="${C}" r="64"/><circle class="core" cx="${C}" cy="${C}" r="13"/>`, '</g>');
  return `<svg viewBox="0 0 1000 1000" role="img" aria-label="">${P.join('')}</svg>`;
}
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function glyph(p) {
  const h = hash(p.id), n = 5 + (h % 8), d = 14 + (h >> 3) % 10, r = 12 + (h >> 7) % 12, rot = (h >> 11) % 360, P = [];
  P.push(`<circle class="g" cx="50" cy="50" r="${(d + r).toFixed(1)}"/>`);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; P.push(`<circle class="g" cx="${(50 + Math.cos(a) * d).toFixed(2)}" cy="${(50 + Math.sin(a) * d).toFixed(2)}" r="${r}"/>`); }
  const poly = [...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2; return (50 + Math.cos(a) * (d + r)).toFixed(1) + ',' + (50 + Math.sin(a) * (d + r)).toFixed(1); }).join(' ');
  P.push(`<polygon class="g" points="${poly}"/>`, `<circle class="gc" cx="50" cy="50" r="2.6"/>`);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${rot} 50 50)">${P.join('')}</g></svg>`;
}
const ccVar = id => id ? `var(--chakra-c${CH[id].n})` : 'var(--link)';

// ---------- header ----------
function label(gid) { const s = S.sel[gid]; if (!s.size) return 'Any'; const o = G[gid].opts.find(x => x.id === [...s][0]); return (o ? o.l : '') + (s.size > 1 ? ' +' + (s.size - 1) : ''); }
function paintHeader() {
  document.getElementById('bm').style.setProperty('--cc', ccVar(S.c));
  const name = S.c ? CH[S.c].name : 'All of life';
  $('#p-chakra-v').textContent = name;
  $$('[data-v]').forEach(el => (el.textContent = label(el.dataset.v)));
  $$('[data-group]').forEach(b => b.classList.toggle('on', S.sel[b.dataset.group].size > 0));
  $$('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === S.g)));
  const n = GROUPS.reduce((a, g) => a + S.sel[g.id].size, 0);
  $('#p-all-n').hidden = !n; $('#p-all-n').textContent = n;
  $('#p-small-v').textContent = S.c ? CH[S.c].name : 'Filters';
  $('#p-small-n').hidden = !n; $('#p-small-n').textContent = n;
}

// ---------- views ----------
function show(view) {
  S.view = view;
  $('#v-listen').classList.toggle('on', view === 'listen');
  $('#v-market').classList.toggle('on', view === 'market');
  if (view === 'market') renderMarket();
  sync();
}
function renderHeard() {
  const bits = [];
  if (heard.c) bits.push(`<span class="opt" style="--cc:${ccVar(heard.c)}"><i class="dot"></i>${esc(CH[heard.c].name)} · ${esc(CH[heard.c].life.toLowerCase())}</span>`);
  if (heard.g) bits.push(`<span class="opt">for ${heard.g}</span>`);
  heard.occ.forEach(o => bits.push(`<span class="opt">${esc(G.occasion.opts.find(x => x.id === o)?.l || o)}</span>`));
  [...new Set(heard.tier)].forEach(t => bits.push(`<span class="opt">${esc(t)}</span>`));
  heard.kind.forEach(k => bits.push(`<span class="opt">${esc(KIND_LABEL[k])}</span>`));
  heard.speed.forEach(s => bits.push(`<span class="opt">${esc(SPEED_LABEL[s])}</span>`));
  heard.who.forEach(s => bits.push(`<span class="opt">${esc(G.who.opts.find(x => x.id === s)?.l)}</span>`));
  heard.interest.forEach(s => bits.push(`<span class="opt">${esc(G.interest.opts.find(x => x.id === s)?.l)}</span>`));
  $('#heard').innerHTML = bits.length ? '<span>I hear</span>' + bits.join('') : '';
  const lensC = heard.c || S.c;
  $('#lens').style.setProperty('--cc', ccVar(lensC));
  if (lensC) { $('#cap-t').textContent = CH[lensC].name + ': ' + CH[lensC].life.toLowerCase() + '.'; $('#cap-s').textContent = 'Press Find it and we will open that marketplace.'; }
}
function applyHeard() {
  if (heard.c) S.c = heard.c;
  if (heard.g) S.g = heard.g;
  heard.occ.forEach(o => S.sel.occasion.add(o));
  [...new Set(heard.tier)].forEach(t => S.sel.tier.add(t));
  heard.kind.forEach(k => S.sel.kind.add(k));
  heard.speed.forEach(s => S.sel.speed.add(s));
  heard.who.forEach(s => S.sel.who.add(s));
  heard.interest.forEach(s => S.sel.interest.add(s));
}
const fresh = () => GROUPS.forEach(g => S.sel[g.id].clear());

let lastRes = [];
function fitCount(n) {
  const grid = $('#grid'); const w = grid.clientWidth, h = grid.clientHeight;
  const mob = small.matches, gap = parseFloat(getComputedStyle(grid).rowGap) || 12;
  const zl = S.z === 0 ? [56, 64, 150, 180] : S.z === 2 ? [150, 200, 300, 360] : [80, h > 640 ? 118 : 108, 260, 300];
  const ch = mob ? zl[0] : zl[1], cmin = mob ? zl[2] : zl[3];
  const cols = Math.max(1, Math.floor((w + gap) / (cmin + gap)));
  const rows = Math.max(1, Math.floor((h + gap) / (ch + gap)));
  grid.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  grid.style.gridAutoRows = ch + 'px';
  grid.style.setProperty('--gs', (ch - 22) + 'px');
  return Math.min(n, cols * rows);
}
function renderMarket() {
  paintHeader();
  $('#v-market').dataset.z = S.z; zoomPaint();
  const res = results(); lastRes = res;
  const c = S.c ? CH[S.c] : null;
  const who = S.g === 'any' ? 'Anyone' : 'For ' + S.g;
  $('#m-eyebrow').textContent = (c ? `${c.name} · ${c.life}` : 'All of life') + ' · ' + who;
  const occ = [...S.sel.occasion].map(o => G.occasion.opts.find(x => x.id === o)?.l).filter(Boolean);
  $('#m-title').textContent = res.length ? (res.length === 1 ? 'One pick fits' : `${res.length} picks fit`) + (occ.length ? ` for ${occ[0]}` : '') : 'Still searching';
  const k = fitCount(res.length);
  const target = c ? '20 to 40' : 'hundreds of';
  $('#m-sub').textContent = res.length ? SITE ? `${k} offers on ${SITE.name}. Every listing is reviewed before it goes live, and nobody can pay to rank.` : `Showing the best ${k}. ${res.slice(0, k).some(r => r.p.live) ? 'Real products you can buy on Amazon today come first, then the rest by how well they fit.' : 'Luxury first, then courses and digital, then everything else.'} Curation is ongoing: we aim for ${target} picks per marketplace.` : 'Nothing curated fits all of that yet. Subscribe and the agents keep looking for you, or loosen a filter.';
  const grid = $('#grid');
  if (!res.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="display" style="font-size:28px">We are still finding the best for this.</div><button class="btn" id="empty-sub">Tell me when it is found</button></div>`;
    $('#empty-sub').onclick = e => openPop('pop-sub', $('#t-sub'));
    $('#why').innerHTML = whyEmpty(); renderRefine(res, 0); sync(); return;
  }
  if (S.z === 3 && picks.some(x => x.id === S.pick)) {} else if (!res.some(r => r.p.id === S.pick) || res.findIndex(r => r.p.id === S.pick) >= k) S.pick = res[0].p.id;
  grid.innerHTML = res.slice(0, k).map((r, i) => card(r, i)).join('');
  $$('.card', grid).forEach(el => el.addEventListener('click', () => { S.pick = el.dataset.id; if (S.z !== 1) { zoomTo(S.z === 0 ? 1 : 3, 'card'); return; } $$('.card', grid).forEach(x => x.setAttribute('aria-current', String(x === el))); renderWhy(); if (small.matches) $('#why').classList.add('open'); sync(); }));
  if (S.z === 3) { const sp = picks.find(x => x.id === S.pick) || res[0].p; S.pick = sp.id; renderSqueeze(sp); renderRefine(res, k); sync(); return; }
  renderWhy(); renderRefine(res, k); sync();
}
function card(r, i) {
  const p = r.p, cur = p.id === S.pick;
  const badge = p.live ? '<span class="tag live">On Amazon</span>' : p.review ? `<span class="tag rv">${p.seller && p.seller.name && !myListings.some(l => l.id === p.id) ? 'In review' : 'Your listing · in review'}</span>` : p.listing ? '<span class="tag rv">Seller listing</span>' : p.owned_by_us ? '<span class="tag us">Made by us</span>' : '<span class="tag ex">Example pick</span>';
  const sig = p.signals.filter(s => s !== 'live' && s !== 'aidir').slice(0, 2).map(s => `<span class="tag">${esc({ viral: 'Viral', voted: 'Voted', helped: 'Helped me', giftable: 'Gifted' }[s])}</span>`).join('');
  return `<button class="card" role="listitem" data-id="${esc(p.id)}" aria-current="${cur}" style="--cc:${ccVar(p.chakra)};animation-delay:${i * 35}ms">
    <span class="glyph">${glyph(p)}</span>
    <span class="cbody"><span class="cmeta"><span class="kt">${esc(kt(p))}</span><span class="fit" title="How well it fits what you told us">${r.fit}%</span></span>
    <span class="ctitle">${esc(p.live ? p.short : p.title)}</span><span class="cwhy">${esc(p.why)}</span><span class="cdeep">${cardDeep(p)}</span><span class="tags">${badge}${sig}</span></span></button>`;
}
function reasons(p) {
  const out = [];
  if (S.c) out.push(`It sits in ${CH[S.c].name.toLowerCase()}, ${CH[S.c].life.toLowerCase()}.`);
  if (S.g !== 'any') out.push(p.for === 'all' ? `Works for ${S.g === 'her' ? 'her' : 'him'} and anyone else.` : `Chosen for ${p.for}.`);
  for (const g of GROUPS) for (const id of S.sel[g.id]) {
    const o = g.opts.find(x => x.id === id); if (!o) continue;
    if (g.field ? p[g.field] === id : o.m.some(m => p._t.has(m))) out.push(`${g.label}: ${o.l}.`);
  }
  const th = heard.words.filter(w => p._text.includes(w));
  if (th.length) out.push(`You said “${th.slice(0, 3).join(', ')}”.`);
  if (!out.length) out.push(TIER_RANK[p.tier] >= 4 ? 'Among the finest in its area of life.' : 'A strong pick that earns its place.');
  return out.slice(0, 4);
}
function renderWhy() {
  const p = picks.find(x => x.id === S.pick); if (!p) return;
  const why = $('#why');
  why.style.setProperty('--cc', ccVar(p.chakra));
  const own = p.owned_by_us;
  stopDemo(); why.classList.remove('tight', 'tighter');
  if (p.live) return renderLive(p, why);
  if (p.dir) return renderDir(p, why);
  const cta = p.id === 'ai-powertoys' ? `<button class="btn" data-act="sub">Get it free: subscribe</button>`
    : own ? `<button class="btn add" data-kadd="${esc(p.id)}">${inCart(p.id) ? 'In cart · add again' : 'Add to cart'}</button>`
    : `<button class="btn add" data-kadd="${esc(p.id)}">${inCart(p.id) ? 'In cart · add again' : 'Add to cart'}</button>`;
  why.innerHTML = `<button class="ico closewhy" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <span class="glyph">${glyph(p)}</span>
    <div class="cmeta">${esc(CH[p.chakra].name)} · ${esc(kt(p))} · ${esc(SPEED_LABEL[p.speed])}</div>
    <h3 class="display">${esc(p.title)}</h3>
    <p>${esc(p.why)}</p>
    <ul class="reasons">${reasons(p).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="bs"><div><b>Buy it if</b>${esc(p.buy)}</div><div><b>Skip it if</b>${esc(p.skip)}</div></div>
    <p class="fine">${p.listing ? `Listed by a seller${p.review ? ', in review' : ''}${typeof p.price === 'number' ? ' at $' + p.price : ''}. Ranked by the same rules as everything else.` : own ? 'Made by us, the same team that curates this site. Ranked by the same rules as everything else.' : 'Example pick: this shows the kind of thing we curate here. The reviewed product and its link appear only after hands-on use.'} Checkout is a sample for now: nothing is charged. Affiliate links are always disclosed; verdicts are never for sale.</p>
    <div class="acts">${cta}<button class="ico" data-act="sub" aria-label="Get this view monthly" title="Get this view monthly"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg></button><button class="ico" data-act="share" aria-label="Share this pick" title="Share this pick"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg></button></div>`;
}
// The live homepage's real Amazon picks: same verdict, photo and Buy button as the classic look.
function renderLive(p, why) {
  const sib = picks.filter(x => x.live && x.chakra === p.chakra), i = sib.indexOf(p);
  why.innerHTML = `<button class="ico closewhy" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <img class="shot" src="${esc(p.image)}" alt="" loading="lazy">
    <div class="cmeta">${esc(p.badge)} · ${String(i + 1).padStart(2, '0')} / ${String(sib.length).padStart(2, '0')}</div>
    <h3 class="display">${esc(p.title)}</h3>
    <p>${esc(p.why)}</p>
    <ul class="reasons">${reasons(p).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="rail" role="group" aria-label="More from ${esc(p.feed)}">${sib.map((x, k) => `<button class="opt" data-live="${esc(x.id)}" aria-pressed="${x === p}">${String(k + 1).padStart(2, '0')} · ${esc(x.short)}</button>`).join('')}</div>
    <p class="fine">A real product, sold and shipped by Amazon. As an Amazon Associate, we earn from qualifying purchases. Verdicts are never for sale.</p>
    <div class="acts"><a class="btn" href="${esc(p.url)}" target="_blank" rel="sponsored noopener">Buy now on Amazon</a><button class="ico" data-act="sub" aria-label="Get this view monthly" title="Get this view monthly"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg></button><button class="ico" data-act="share" aria-label="Share this pick" title="Share this pick"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg></button></div>`;
}
function whyEmpty() {
  return `<div class="eyebrow">Listening</div><h3 class="display">Your wish is noted.</h3><p>We only list what earns its place. Subscribe to this exact view and the first matches come to you on the first weekday of the month.</p><div class="acts"><button class="btn" data-act="sub">Subscribe to this view</button></div>`;
}
function renderRefine(res, k) {
  const el = $('#refine'); const more = res.length - k; const sugg = [];
  if (res.length > k) {
    const freq = {};
    res.forEach(r => { r.p.occasions.forEach(o => { if (!S.sel.occasion.has(o)) freq['occasion:' + o] = (freq['occasion:' + o] || 0) + 1; }); if (!S.sel.tier.has(r.p.tier)) freq['tier:' + r.p.tier] = (freq['tier:' + r.p.tier] || 0) + 1; if (!S.sel.kind.has(r.p.kind)) freq['kind:' + r.p.kind] = (freq['kind:' + r.p.kind] || 0) + 1; });
    Object.entries(freq).filter(([, n]) => n < res.length).sort((a, b) => b[1] - a[1]).slice(0, small.matches ? 2 : 5).forEach(([key]) => sugg.push(key));
  }
  const active = GROUPS.flatMap(g => [...S.sel[g.id]].map(id => ({ g: g.id, id, l: g.opts.find(o => o.id === id)?.l })));
  el.innerHTML = (more > 0 ? `<span>${more} more fit. Narrow by</span>` + sugg.map(s => { const [g, id] = s.split(':'); return `<button class="opt" data-add="${esc(s)}">${esc(G[g].opts.find(o => o.id === id)?.l || id)}</button>`; }).join('') : '')
    + (active.length ? `<span>${more > 0 ? '· ' : ''}Active:</span>` + active.slice(0, small.matches ? 2 : 6).map(a => `<button class="opt" aria-pressed="true" data-del="${esc(a.g + ':' + a.id)}">${esc(a.l)} ×</button>`).join('') : '');
}

// ---------- popovers & sheets ----------
let openId = null;
function closePops() { $$('.pop.open').forEach(p => p.classList.remove('open')); $$('[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); openId = null; }
function place(pop, anchor) {
  const r = anchor.getBoundingClientRect(), pw = Math.min(pop.offsetWidth || 320, innerWidth - 16);
  pop.style.top = (r.bottom + 8) + 'px';
  pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pw - 8)) + 'px';
}
function openPop(id, anchor) {
  if (openId === id) { closePops(); return; }
  closePops(); const pop = $('#' + id); pop.classList.add('open'); openId = id;
  anchor.setAttribute('aria-expanded', 'true'); place(pop, anchor);
  if (id === 'pop-sub') { $('#sub-view').textContent = 'This view: ' + describe() + '.'; $('#subform').hidden = false; $('#sub-done').hidden = true; setTimeout(() => $('#subform [name=email]').focus(), 30); }
}
function describe() {
  const bits = [S.c ? CH[S.c].name : 'All of life', S.g === 'any' ? 'anyone' : 'for ' + S.g];
  GROUPS.forEach(g => S.sel[g.id].forEach(id => bits.push(g.opts.find(o => o.id === id)?.l)));
  if (S.q) bits.push('“' + S.q + '”');
  return bits.filter(Boolean).join(' · ');
}
function chakraList() {
  $('#clist').innerHTML = [`<button class="citem" data-c="" aria-pressed="${!S.c}"><i class="dot" style="--cc:var(--link)"></i><span><b>All of life</b><br><span>Every marketplace at once</span></span></button>`]
    .concat(CHAKRAS.map(c => `<button class="citem" data-c="${c.id}" aria-pressed="${S.c === c.id}" style="--cc:${ccVar(c.id)}"><i class="dot"></i><span><b>${esc(c.name)}</b><br><span>${esc(c.life)}</span></span></button>`)).join('');
}
function groupOpts(gid, host) {
  const g = G[gid];
  host.innerHTML = g.opts.map(o => { const n = countWith(gid, o.id); return `<button class="opt${n ? '' : ' zero'}" data-g="${gid}" data-o="${esc(o.id)}" aria-pressed="${S.sel[gid].has(o.id)}">${esc(o.l)} <small>${n || 'searching'}</small></button>`; }).join('');
}
let tab = 'occasion';
function renderSheet() {
  const extra = small.matches ? [{ id: '_c', label: 'Area of life' }, { id: '_g', label: 'Who it is for' }] : [];
  const tabs = extra.concat(GROUPS.map(g => ({ id: g.id, label: g.label })));
  if (!tabs.some(t => t.id === tab)) tab = tabs[0].id;
  $('#fs-tabs').innerHTML = tabs.map(t => { const n = G[t.id] ? S.sel[t.id].size : 0; return `<button role="tab" data-tab="${t.id}" aria-selected="${t.id === tab}">${esc(t.label)}${n ? `<em>${n}</em>` : ''}</button>`; }).join('');
  const body = $('#fs-body');
  if (tab === '_c') { body.innerHTML = '<div class="clist" id="clist2"></div>'; chakraList(); $('#clist2').innerHTML = $('#clist').innerHTML; }
  else if (tab === '_g') { body.innerHTML = `<div class="opts">${['her', 'him', 'any'].map(g => `<button class="opt" data-gg="${g}" aria-pressed="${S.g === g}">${g === 'any' ? 'Anyone' : g === 'her' ? 'Her' : 'Him'}</button>`).join('')}</div>`; }
  else { body.innerHTML = `<p>${G[tab].soft ? 'Picks matching any of your choices rise to the top.' : 'Show only picks that match one of these.'} “Searching” means the agents are still finding the best for it; subscribe and you get them first.</p><div class="opts" id="fs-opts"></div>`; groupOpts(tab, $('#fs-opts')); }
  const n = results().length; $('#fs-count').textContent = n + (n === 1 ? ' pick fits' : ' picks fit');
}
function openSheet(id) { closePops(); $('#scrim').classList.add('open'); $('#' + id).classList.add('open'); if (id === 'sheet-f') renderSheet(); }
function closeSheets() { $('#scrim').classList.remove('open'); $$('.sheet.open').forEach(s => s.classList.remove('open')); }

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
async function share(withPick) {
  const url = location.origin + viewURL(withPick);
  const title = 'Best of Must Have: ' + describe();
  try { if (navigator.share && small.matches) { await navigator.share({ title, url }); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(url); toast('Link copied. Share it anywhere.'); } catch (e) { prompt('Copy this link', url); }
}
function toggle(gid, oid) { const s = S.sel[gid]; s.has(oid) ? s.delete(oid) : s.add(oid); }
function refresh() { paintHeader(); if (S.view === 'market') renderMarket(); else sync(); }

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-close]'); if (!t) { if (!e.target.closest('.pop')) closePops(); return; }
  if (t.closest('.pop') && t.dataset.c === undefined && !t.dataset.o) return;
  if (t.id === 'home' || t.id === 'again') { closePops(); show('listen'); $('#q').focus(); return; }
  if (t.id === 'p-chakra') { chakraList(); openPop('pop-chakra', t); return; }
  if (t.dataset.group) { const gid = t.dataset.group; $('#pop-group-h').textContent = G[gid].label; groupOpts(gid, $('#pop-group-o')); $('#pop-group').dataset.gid = gid; openPop('pop-group', t); return; }
  if (t.dataset.c !== undefined && t.classList.contains('citem')) { S.c = t.dataset.c || null; closePops(); if (S.view !== 'market') show('market'); else refresh(); if ($('#sheet-f').classList.contains('open')) renderSheet(); return; }
  if (t.dataset.o) { toggle(t.dataset.g, t.dataset.o); t.setAttribute('aria-pressed', String(S.sel[t.dataset.g].has(t.dataset.o))); if ($('#sheet-f').classList.contains('open')) renderSheet(); else groupOpts(t.dataset.g, $('#pop-group-o')); if (S.view !== 'market' && !$('#sheet-f').classList.contains('open')) { closePops(); show('market'); } else refresh(); return; }
  if (t.dataset.gg) { S.g = t.dataset.gg; renderSheet(); refresh(); return; }
  if (t.closest('.seg') && t.dataset.g) { S.g = t.dataset.g; refresh(); return; }
  if (t.id === 'p-all' || t.id === 'p-small') { openSheet('sheet-f'); return; }
  if (t.dataset.tab) { tab = t.dataset.tab; renderSheet(); return; }
  if (t.id === 'f-clear') { GROUPS.forEach(g => S.sel[g.id].clear()); renderSheet(); refresh(); return; }
  if (t.id === 'f-show') { closeSheets(); show('market'); return; }
  if (t.hasAttribute('data-close')) { closeSheets(); return; }
  if (t.id === 't-sub' || t.dataset.act === 'sub') { openPop('pop-sub', t.id === 't-sub' ? t : $('#t-sub')); return; }
  if (t.id === 't-share') { share(false); return; }
  if (t.dataset.act === 'share') { share(true); return; }
  if (t.dataset.act === 'ask') { openSheet('sheet-c'); const p = picks.find(x => x.id === S.pick); $('#cform [name=message]').value = p ? `I'd like to know more about ${p.title}.` : ''; $('#cform [name=interest]').value = 'Something else'; return; }
  if (t.dataset.act === 'close') { $('#why').classList.remove('open'); return; }
  if (t.id === 't-mode') { const m = document.documentElement.getAttribute('data-mode') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-mode', m); try { localStorage.setItem('bomh-mode', m); } catch (er) {} return; }
  if (t.id === 'f-contact') { openSheet('sheet-c'); return; }
  if (t.dataset.live) { S.pick = t.dataset.live; $$('#grid .card').forEach(x => x.setAttribute('aria-current', String(x.dataset.id === S.pick))); chime(1); renderWhy(); sync(); return; }
  if (t.id === 'soul-load') { const e = soulGet(); if (e) glideTo(e.id, true); return; }
  if (t.id === 't-sound') { setSound(!soundOn); if (soundOn) chime(0); return; }
  if (t.dataset.intent) { const it = INTENTS.find(x => x.id === t.dataset.intent); soulSave(it.c); chime(0); fresh(); S.q = ''; heard = hear(''); S.c = it.c; Object.entries(it.set).forEach(([g, v]) => v.forEach(x => S.sel[g].add(x))); show('market'); return; }
  if (t.dataset.list) { const l = LISTS.find(x => x.id === t.dataset.list); fresh(); S.q = ''; heard = hear(''); S.c = null; Object.entries(l.set).forEach(([g, v]) => v.forEach(x => S.sel[g].add(x))); show('market'); return; }
  if (t.dataset.add) { const [g, id] = t.dataset.add.split(':'); S.sel[g].add(id); renderMarket(); return; }
  if (t.dataset.del) { const [g, id] = t.dataset.del.split(':'); S.sel[g].delete(id); renderMarket(); return; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePops(); closeSheets(); $('#why').classList.remove('open'); } });
$('#scrim').addEventListener('click', closeSheets);
let hearT;
$('#q').addEventListener('input', e => { S.q = e.target.value.trim(); heard = hear(S.q); renderHeard(); $('#lens').classList.add('hearing'); clearTimeout(hearT); hearT = setTimeout(() => $('#lens').classList.remove('hearing'), 900); });
$('#say').addEventListener('submit', e => { e.preventDefault(); S.q = $('#q').value.trim(); heard = hear(S.q); fresh(); S.c = null; applyHeard(); show('market'); });
let sent = null;
$('#subform').addEventListener('submit', () => { $('#sub-msg').value = `Subscribe to monthly matches for this view: ${describe()}\nLink: ${location.origin + viewURL(false)}`; sent = 'sub'; });
$('#cform').addEventListener('submit', () => { sent = 'contact'; });
$('#bm-sink').addEventListener('load', () => {
  if (sent === 'sub') { $('#subform').hidden = true; $('#sub-done').hidden = false; toast('Subscribed. First matches arrive December 1.'); }
  if (sent === 'contact') { $('#cform').reset(); $('#c-done').textContent = 'Sent. It goes straight to info@bestofmusthave.com.'; toast('Message sent.'); }
  sent = null;
});
addEventListener('resize', () => { closePops(); if (S.view === 'market') renderMarket(); });

// ---------- Nov 23: find mine in 5 taps, sell here, cart and sample checkout ----------
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const dots = (host, n, i) => { host.innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join(''); };

// 1. The questionnaire: who, age, area of life, what they love, budget. Answers become filters.
const Q = { i: 0, a: store.get('bomh-me', { g: 'any', age: '', c: '', love: [], tier: [] }) };
Q.a.love = Q.a.love || []; Q.a.tier = Q.a.tier || [];
const QSTEPS = [
  { t: 'Who is it for?', note: 'Pick one', multi: false, key: 'g', opts: [['her', 'For her', 'A woman in your life, or you'], ['him', 'For him', 'A man in your life, or you'], ['any', 'For anyone', 'Show me everything']] },
  { t: 'How old are they?', note: 'Pick one, or skip', multi: false, key: 'age', opts: G.age.opts.map(o => [o.id, o.l, '']) },
  { t: 'Which part of life?', note: 'Pick one, or skip', multi: false, key: 'c', opts: CHAKRAS.map(c => [c.id, c.name, c.life]) },
  { t: 'What do they love?', note: 'Pick any', multi: true, key: 'love', opts: G.interest.opts.map(o => [o.id, o.l, '']) },
  { t: 'What budget feels right?', note: 'Pick any, or skip', multi: true, key: 'tier', opts: G.tier.opts.map(o => [o.id, o.l, { Luxury: 'No compromise', '$$$': 'Premium', '$$': 'Mid range', $: 'Small treat', Free: 'Free to start' }[o.id] || '']) },
];
function renderQuiz() {
  const st = QSTEPS[Q.i];
  $('#q-step').textContent = `Step ${Q.i + 1} of ${QSTEPS.length}`; $('#q-title').textContent = st.t; $('#q-note').textContent = st.note;
  dots($('#q-dots'), QSTEPS.length, Q.i);
  const on = id => st.multi ? Q.a[st.key].includes(id) : Q.a[st.key] === id;
  $('#q-body').innerHTML = `<div class="choice-grid">${st.opts.map(([id, l, sub]) => `<button class="choice" data-qv="${esc(id)}" aria-pressed="${on(id)}"${st.key === 'c' ? ` style="--cc:${ccVar(id)}"` : ''}>${st.key === 'c' ? '<i class="dot"></i>' : ''}<b>${esc(l)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</button>`).join('')}</div>`;
  $('#q-back').style.visibility = Q.i ? 'visible' : 'hidden';
  $('#q-next').textContent = Q.i === QSTEPS.length - 1 ? 'Show my picks' : (st.multi || !Q.a[st.key]) ? (st.multi && Q.a[st.key].length ? 'Next' : 'Skip') : 'Next';
}
function finishQuiz() {
  store.set('bomh-me', Q.a);
  fresh(); S.q = ''; heard = hear(''); $('#q').value = '';
  S.g = Q.a.g || 'any'; S.c = Q.a.c || null;
  if (Q.a.age) S.sel.age.add(Q.a.age);
  Q.a.love.forEach(x => S.sel.interest.add(x)); Q.a.tier.forEach(x => S.sel.tier.add(x));
  closeSheets(); show('market'); toast('Here is what fits you. Change anything in the bar above.');
}

// 2. Sell here: agents, makers and clients post a product. It goes to review, then live for everyone.
let sI = 0;
function renderSell() {
  $$('#sform .sstep').forEach(f => (f.hidden = Number(f.dataset.s) !== sI + 1));
  const done = !$('#s-done').hidden;
  $('#s-step').textContent = done ? 'Sent' : `Step ${sI + 1} of 3`;
  $('#s-title').textContent = done ? 'In review' : ['Your product', 'Who it is for', 'About you'][sI];
  dots($('#s-dots'), 3, done ? 2 : sI);
  $('#s-back').style.visibility = sI && !done ? 'visible' : 'hidden';
  $('#s-next').textContent = done ? 'See it in the marketplace' : sI === 2 ? 'Send for review' : 'Next';
  $('#s-note').textContent = '';
}
function sellCheck() {
  const need = [['#s-title-in', 'the product name'], ['#s-why', 'one line on why'], ['#s-name', 'your name'], ['#s-email', 'your email']].filter(([id]) => $(id).closest('.sstep').dataset.s == sI + 1);
  for (const [id, what] of need) if (!$(id).value.trim() || !$(id).checkValidity()) { $('#s-note').textContent = 'Please add ' + what + '.'; $(id).focus(); return false; }
  const url = $('#s-url'); if (sI === 0 && url.value && !url.checkValidity()) { $('#s-note').textContent = 'That link does not look right.'; url.focus(); return false; }
  if (SITE && sI === 2 && !$('#s-proof').value.trim()) { $('#s-note').textContent = 'Please add your training, or a lab test for herbs and oils.'; $('#s-proof').focus(); return false; }
  if (sI === 2 && !($('#s-ok1').checked && $('#s-ok2').checked)) { $('#s-note').textContent = 'Please tick both boxes.'; return false; }
  return true;
}
function sendListing() {
  const num = v => { const n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n; };
  const title = $('#s-title-in').value.trim();
  const l = { id: 'l-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '-' + Date.now().toString(36), status: 'review',
    title, why: $('#s-why').value.trim(), kind: $('#s-kind').value, price: num($('#s-price').value), url: $('#s-url').value.trim() || null,
    image: $('#s-img').value.trim() || null, chakra: $('#s-chakra').value, for: $('#s-for').value,
    ages: $$('#s-ages input:checked').map(x => x.value), tags: $('#s-tags').value.split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, 8),
    seller: { name: $('#s-name').value.trim(), role: $('#s-role').value }, commission: num($('#s-comm').value) };
  if (SITE) { l.site = SITE.host; l.category = $('#s-cat').value; l.element = $('#s-el').value; l.proof = $('#s-proof').value.trim() || null; }
  $('#s-msg').value = `New marketplace listing for review\n\n${l.title}\n${l.why}\nType: ${KIND_LABEL[l.kind]} · Price: ${l.price ?? 'not given'} · Link: ${l.url || 'none'}\nArea: ${CH[l.chakra].name} · For: ${l.for} · Ages: ${l.ages.join(', ') || 'all'}\nSeller: ${l.seller.name} (${l.seller.role}) · Commission for sharers: ${l.commission ?? 'none'}%\nKeywords: ${l.tags.join(', ')}${SITE ? `\nWebsite: ${SITE.host} · Category: ${l.category} · Element: ${l.element} · Proof: ${l.proof || 'not given'}` : ''}\n\nListing data (paste into listings.json, set status to live):\n${JSON.stringify(l)}`;
  sent = 'sell'; $('#sform').submit();
  const mine = store.get('bomh-my-listings', []); mine.push(l); store.set('bomh-my-listings', mine);
  if (!picks.some(p => p.id === l.id)) { const p = { id: l.id, chakra: l.chakra, kind: l.kind, tier: tierFromPrice(l.price), title: l.title, why: l.why, buy: 'You want what the seller describes.', skip: 'It does not match what you told us.', occasions: [], speed: 'week', signals: [], owned_by_us: false, example: false, tags: l.tags, url: l.url, for: l.for, ages: l.ages, price: l.price, listing: true, review: true, site: l.site || null }; p._t = tokensOf(p); p._text = (p.title + ' ' + p.why + ' ' + p.tags.join(' ')).toLowerCase(); picks.unshift(p); S.pick = p.id; }
  $$('#sform .sstep').forEach(f => (f.hidden = true)); $('#s-done').hidden = false; renderSell();
}

// 3. Cart and sample checkout. No card is ever asked for; nothing is charged.
let cart = store.get('bomh-cart', []);
function inCart(id) { return cart.some(x => x.id === id); }
const priceOf = p => typeof p.price === 'number' ? p.price : null;
function paintCart() { const n = cart.reduce((a, x) => a + x.n, 0); $('#cart-n').hidden = !n; $('#cart-n').textContent = n; }
function addToCart(id) {
  const it = cart.find(x => x.id === id); it ? it.n++ : cart.push({ id, n: 1 }); store.set('bomh-cart', cart); paintCart();
  const b = $('#t-cart'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  const p = picks.find(x => x.id === id); toast((p ? p.title : 'It') + ' is in your cart.'); renderWhy();
}
let kStage = 'cart';
function renderCart() {
  const rows = cart.map(x => ({ x, p: picks.find(p => p.id === x.id) })).filter(r => r.p);
  const body = $('#k-body'); const form = $('#kform');
  if (kStage === 'done') return;
  $('#k-step').textContent = kStage === 'pay' ? 'Checkout' : 'Your cart'; $('#k-title').textContent = kStage === 'pay' ? 'Almost yours' : rows.length ? (rows.length === 1 ? 'One pick' : rows.length + ' picks') : 'Your cart is empty';
  form.hidden = kStage !== 'pay';
  if (!rows.length) { body.innerHTML = `<div class="kempty"><div class="display" style="font-size:26px">Nothing here yet.</div><p>Tell us what you want and add the picks you love.</p><button class="btn" id="k-quiz">Find mine in 5 taps</button></div>`; $('#k-next').hidden = true; $('#k-note').textContent = ''; return; }
  $('#k-next').hidden = false;
  const show = kStage === 'pay' ? rows.slice(0, 2) : rows.slice(0, small.matches ? 4 : 5);
  const more = rows.length - show.length;
  const priced = rows.filter(r => priceOf(r.p) !== null), total = priced.reduce((a, r) => a + priceOf(r.p) * r.x.n, 0);
  body.innerHTML = show.map(({ x, p }) => `<div class="krow" style="--cc:${ccVar(p.chakra)}"><span class="glyph">${glyph(p)}</span><span><b>${esc(p.title)}</b><small>${esc(kt(p))} · ${x.n > 1 ? x.n + ' × ' : ''}${p.listing ? 'seller listing' : 'sample'}</small></span><span class="px">${priceOf(p) !== null ? '$' + priceOf(p) : 'Sample'}</span>${kStage === 'pay' ? '' : `<button class="link rm" data-krm="${esc(p.id)}">Remove</button>`}</div>`).join('')
    + (more > 0 ? `<div class="fine">and ${more} more</div>` : '')
    + `<div class="ktot"><span>${priced.length ? 'Seller prices add up to $' + total.toFixed(2).replace(/\.00$/, '') + '. ' : ''}Charged today</span><b>$0</b></div>`;
  $('#k-next').textContent = kStage === 'pay' ? 'Place sample order' : 'Checkout';
  $('#k-back').textContent = kStage === 'pay' ? 'Back to cart' : 'Keep shopping';
  $('#k-note').textContent = kStage === 'pay' ? 'Nothing is charged' : 'Sample checkout';
}
function placeOrder() {
  const f = $('#kform'); const name = f.elements.name, email = f.elements.email;
  if (!name.value.trim()) { $('#k-note').textContent = 'Please add your name.'; name.focus(); return; }
  if (!email.value.trim() || !email.checkValidity()) { $('#k-note').textContent = 'Please add your email.'; email.focus(); return; }
  const id = 'BMH-' + Date.now().toString(36).toUpperCase().slice(-6);
  const lines = cart.map(x => { const p = picks.find(q => q.id === x.id); return p ? `${x.n} × ${p.title} (${p.id})${priceOf(p) !== null ? ' $' + priceOf(p) : ' sample'}` : ''; }).filter(Boolean);
  $('#k-msg').value = `Sample order ${id} (nothing charged)\n\n${lines.join('\n')}\n\nView they shopped: ${describe()}\nLink: ${location.origin + viewURL(false)}`;
  sent = 'order'; f.submit();
  const orders = store.get('bomh-orders', []); orders.push({ id, at: new Date().toISOString(), lines }); store.set('bomh-orders', orders);
  cart = []; store.set('bomh-cart', cart); paintCart();
  kStage = 'done'; f.hidden = true; $('#k-next').hidden = true; $('#k-back').textContent = 'Keep shopping'; $('#k-note').textContent = '';
  $('#k-step').textContent = 'Order ' + id; $('#k-title').textContent = 'Thank you, ' + name.value.trim().split(' ')[0] + '.';
  $('#k-body').innerHTML = `<div class="kdone"><div class="display">Your sample order is in.</div><p>Order ${id}. Nothing was charged. We email ${esc(email.value.trim())} when these picks can be bought for real.</p></div>`;
  f.reset();
}

// wiring
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'quiz-go' || t.id === 'k-quiz') { Q.i = 0; closeSheets(); openSheet('sheet-q'); renderQuiz(); return; }
  if (t.dataset.qv !== undefined) {
    const st = QSTEPS[Q.i], v = t.dataset.qv;
    if (st.multi) { const a = Q.a[st.key]; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); renderQuiz(); }
    else { Q.a[st.key] = Q.a[st.key] === v && st.key !== 'g' ? '' : v; renderQuiz(); if (Q.a[st.key]) setTimeout(() => { if (Q.i < QSTEPS.length - 1) { Q.i++; renderQuiz(); } }, 220); }
    return;
  }
  if (t.id === 'q-next') { if (Q.i < QSTEPS.length - 1) { Q.i++; renderQuiz(); } else finishQuiz(); return; }
  if (t.id === 'q-back') { if (Q.i) { Q.i--; renderQuiz(); } return; }
  if (t.id === 'sell-go' || t.id === 'f-sell') { sI = 0; $('#s-done').hidden = true; openSheet('sheet-s'); renderSell(); setTimeout(() => $('#s-title-in').focus(), 40); return; }
  if (t.id === 's-next') {
    if (!$('#s-done').hidden) { const mine = store.get('bomh-my-listings', []), l = mine[mine.length - 1]; closeSheets(); fresh(); S.c = l ? l.chakra : null; S.g = 'any'; S.q = ''; heard = hear(l ? l.title : ''); if (l) S.pick = l.id; show('market'); return; }
    if (!sellCheck()) return; if (sI < 2) { sI++; renderSell(); } else sendListing(); return;
  }
  if (t.id === 's-back') { if (sI) { sI--; renderSell(); } return; }
  if (t.dataset.kadd) { addToCart(t.dataset.kadd); return; }
  if (t.id === 't-cart') { kStage = 'cart'; openSheet('sheet-k'); renderCart(); return; }
  if (t.dataset.krm) { cart = cart.filter(x => x.id !== t.dataset.krm); store.set('bomh-cart', cart); paintCart(); renderCart(); return; }
  if (t.id === 'k-next') { if (kStage === 'cart') { kStage = 'pay'; renderCart(); setTimeout(() => $('#kform [name=name]').focus(), 40); } else if (kStage === 'pay') placeOrder(); return; }
  if (t.id === 'k-back') { if (kStage === 'pay') { kStage = 'cart'; renderCart(); } else closeSheets(); return; }
});
$('#sform').addEventListener('submit', e => e.preventDefault());
$('#kform').addEventListener('submit', e => { e.preventDefault(); placeOrder(); });
$('#s-ages').insertAdjacentHTML('beforeend', G.age.opts.map(o => `<label class="opt chk"><input type="checkbox" value="${o.id}"> ${esc(o.l)}</label>`).join(''));
paintCart();

// ---------- start ----------
readURL();
$('#lens').innerHTML = lensSVG();
$('#q').value = S.q; heard = hear(S.q); renderHeard();
paintHeader();
show(S.view);
{ const u = new URLSearchParams(location.search); if (u.get('quiz')) $('#quiz-go').click(); else if (u.get('sell')) $('#sell-go').click(); }
// tilt the lens toward the pointer (desktop only, respects reduced motion)
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const lz = $('#lens');
  $('#v-listen').addEventListener('pointermove', e => {
    const r = lz.getBoundingClientRect(); if (!r.width) return;
    const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
    lz.style.setProperty('--ry', (Math.max(-1, Math.min(1, x)) * 9).toFixed(2) + 'deg');
    lz.style.setProperty('--rx', (Math.max(-1, Math.min(1, -y)) * 9).toFixed(2) + 'deg');
  });
  $('#v-listen').addEventListener('pointerleave', () => { lz.style.setProperty('--rx', '0deg'); lz.style.setProperty('--ry', '0deg'); });
}

// ---------- Nov 25: merged from the live classic look (sound, Soul Signature, glide on hover) ----------
// Sound: a soft chime on each choice, on by default like the classic look, remembered per visitor.
let soundOn = store.get('bomh-sound', true) !== false, actx = null;
function setSound(on) { soundOn = on; store.set('bomh-sound', on); const b = $('#t-sound'); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); b.title = on ? 'Sound on' : 'Sound off'; }
function chime(k) {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const f = [528, 660, 792][k] || 528, t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .18);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .6);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .62);
  } catch (e) {}
}
setSound(soundOn);
// Soul Signature: shared with the classic look. We read its saved signature (never change it) and keep our own copy.
function soulGet() {
  const find = v => {
    if (!v) return null;
    const s = String(typeof v === 'string' ? v : (v.node || v.label || v.chakra || ''));
    return ENERGIES.find(e => s === 'feed_' + e.id || s === e.save || s === e.id || s.toLowerCase().startsWith(e.label.split(' · ')[0].toLowerCase())) || null;
  };
  let classic = null;
  try { const raw = localStorage.getItem('ee_soul_signature_v1'); try { classic = JSON.parse(raw); } catch (e) { classic = raw; } } catch (e) {}
  return find(store.get('bomh-soul', null)) || find(classic);
}
function soulSave(c) { const e = ENERGIES.find(x => x.id === c); if (e) { store.set('bomh-soul', { label: e.save, node: 'feed_' + e.id }); paintSoul(); } }
function paintSoul() { const e = soulGet(), b = $('#soul-load'); b.hidden = !e; if (e) $('#soul-name').textContent = e.save; }
function glideTo(c, live) { fresh(); S.q = ''; heard = hear(''); S.c = c; if (live) S.sel.signal.add('live'); chime(2); show('market'); }
paintSoul();
// Glide: resting the pointer on a choice for a moment opens it, as on the classic look. Taps and clicks still work.
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  let gt = null;
  $$('.intent').forEach(b => {
    b.addEventListener('pointerenter', () => { clearTimeout(gt); b.classList.add('gliding'); gt = setTimeout(() => { b.classList.remove('gliding'); if (S.view === 'listen') b.click(); }, 900); });
    b.addEventListener('pointerleave', () => { clearTimeout(gt); b.classList.remove('gliding'); });
  });
}

// ---------- Dec 6: AI directory (AI PowerToys, One-click shortcuts, Coworker Harness): a short demo and why to buy each ----------
// Declared as hoisted functions so a page that opens straight into the shop can show a demo before this part of the file has run.
var demoT;
function stopDemo() { if (demoT) demoT.forEach(clearTimeout); demoT = []; }
function later(ms, f) { if (!demoT) demoT = []; demoT.push(setTimeout(f, ms)); }
function still() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
function demoKit() { return {
  type: {
    label: 'Demo: type a short code, get the whole prompt',
    html: `<div class="d-screen"><div class="d-bar"><i></i><i></i><i></i><span>Any app</span></div><div class="d-text"><span class="d-typed"></span><span class="d-caret"></span></div></div><div class="d-cap">Example shortcut. Type <kbd>;yy</kbd> and the full prompt appears.</div>`,
    run(el) {
      const box = $('.d-typed', el), code = ';yy', full = 'Read my draft below. Keep my voice, cut it by a third, and list the three changes you made.';
      if (still()) { box.textContent = full; return; }
      const loop = () => {
        box.textContent = ''; el.classList.remove('d-done');
        [...code].forEach((ch, i) => later(500 + i * 260, () => { box.textContent += ch; }));
        later(500 + code.length * 260 + 450, () => { box.textContent = full; el.classList.add("d-done"); });
        later(500 + code.length * 260 + 4200, loop);
      };
      loop();
    },
  },
  drag: {
    label: 'Demo: save a drop spot, then drag a file to it',
    html: `<div class="d-screen d-drag"><div class="d-file">notes.pdf</div><div class="d-zone">App window<small>drop spot</small></div></div><div class="d-cap"><kbd class="d-k">Ctrl Alt Shift 1</kbd> <span class="d-say">saves the drop spot</span></div>`,
    run(el) {
      const k = $('.d-k', el), say = $('.d-say', el);
      const step = (n) => {
        el.dataset.step = n;
        if (n === 1) { k.textContent = 'Ctrl Alt Shift 1'; say.textContent = 'saves the drop spot'; }
        if (n === 2) { k.textContent = 'Ctrl Alt Shift 2'; say.textContent = 'drags the file there'; }
        if (n === 3) { k.textContent = 'Done'; say.textContent = 'the app accepted the drop'; }
      };
      const f = $('.d-file', el), z = $('.d-zone', el);
      const aim = () => { const a = f.getBoundingClientRect(), b = z.getBoundingClientRect(); if (a.width) el.style.setProperty('--dx', Math.round(b.left + b.width / 2 - (a.left + a.width / 2)) + 'px'); };
      aim();
      if (still()) { step(3); return; }
      const loop = () => { aim(); step(0); later(400, () => step(1)); later(1900, () => step(2)); later(3300, () => step(3)); later(5600, loop); };
      loop();
    },
  },
  brief: {
    label: 'Demo: a monthly trend briefing arrives',
    html: `<div class="d-screen d-agent"><div class="d-goal"><b>Example briefing</b> What changed in AI this month, for your business</div><ol class="d-steps"><li>New tools worth trying</li><li>What to stop paying for</li><li>One thing to build next</li><li>Your call is booked</li></ol></div>`,
    run(el) { return demoKit().agent.run(el); },
  },
  agent: {
    label: 'Demo: give it a goal, watch it work',
    html: `<div class="d-screen d-agent"><div class="d-goal"><b>Example goal</b> Put this week's photos in one folder, named by date.</div><ol class="d-steps"><li>Look at the screen</li><li>Decide which button to press</li><li>Click, then check the result</li><li>Write down what it did</li></ol></div>`,
    run(el) {
      const li = $$('.d-steps li', el);
      if (still()) { li.forEach(x => x.classList.add('ok')); return; }
      const loop = () => {
        li.forEach(x => x.classList.remove('ok', 'now'));
        li.forEach((x, i) => { later(500 + i * 900, () => x.classList.add('now')); later(1100 + i * 900, () => { x.classList.remove('now'); x.classList.add('ok'); }); });
        later(1100 + li.length * 900 + 2600, loop);
      };
      loop();
    },
  },
}; }
function renderDir(p, why) {
  const sib = picks.filter(x => x.dir).sort((a, b) => a.dir.n - b.dir.n), i = sib.indexOf(p), d = p.dir, dm = demoKit()[d.demo];
  const it = esc(d.interest || p.title), pt = esc(priceArm().toUpperCase() + ' ' + dirPrice(d));
  const cta = d.service ? `<button class="btn" data-act="sub" data-interest="${it}" data-price="${pt}">Ask about a spot</button>` : p.id === 'ai-powertoys' ? `<button class="btn" data-act="sub" data-interest="${it}" data-price="${pt}">Get it free: subscribe</button>` : `<button class="btn" data-act="sub" data-interest="${it}" data-price="${pt}">Tell me when it opens</button>`;
  const offers = (d.offers ? d.offers.map(o => o.map(x => x.replace('{price}', dirPrice(d)))) : dirOffers(d)).map(o => `<div><b>${esc(o[0])}</b><span>${esc(o[1])}</span><small>${esc(o[2])}</small></div>`).join('');
  why.innerHTML = `<button class="ico closewhy" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="demo" data-demo="${esc(d.demo)}" role="img" aria-label="${esc(dm.label)}">${dm.html}</div>
    <div class="cmeta">AI directory · ${String(i + 1).padStart(2, '0')} / ${String(sib.length).padStart(2, '0')} · ${esc(d.status)}</div>
    <h3 class="display">${esc(p.title)}</h3>
    <p>${esc(p.why)}</p>
    <div class="eyebrow">Why buy it</div>
    <ul class="reasons">${d.whyBuy.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="offers">${offers}</div>
    <div class="bs"><div><b>Buy it if</b>${esc(p.buy)}</div><div><b>Skip it if</b>${esc(p.skip)}</div></div>
    <div class="rail" role="group" aria-label="More tools we built">${sib.map((x, k) => `<button class="opt" data-live="${esc(x.id)}" aria-pressed="${x === p}">${String(k + 1).padStart(2, '0')} · ${esc(x.dir.rail)}</button>`).join('')}</div>
    <p class="fine">${d.service ? 'Run by us, the team that curates this site. The demo is an illustration. Early prices; nothing is charged here.' : 'Made by us, the same team that curates this site. The demo is an illustration of how it works. Checkout opens soon; nothing is charged here.'}</p>
    <div class="acts">${cta}<button class="ico" data-act="share" aria-label="Share this tool" title="Share this tool"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg></button></div>`;
  dm.run($('.demo', why));
  fitWhy(why);
}
// Tells the signup form which tool or service the person asked about.
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act="sub"], #t-sub'); const f = document.getElementById('subform'); if (!t || !f) return;
  f.elements.interest.value = t.dataset.interest ? t.dataset.interest + ' (AI directory' + (t.dataset.price ? ', price test ' + t.dataset.price : '') + (t.dataset.tests ? ', page test ' + t.dataset.tests : '') + ')' : 'Monthly matches';
  if (t.dataset.interest) setTimeout(() => { const v = document.getElementById('sub-view'); if (v) v.textContent = 'About: ' + t.dataset.interest + '. We reply by email, and you can book a time from that email.'; }, 0);
}, true);
// Keeps the panel free of scrolling: on a short screen, drop the buy/skip boxes first, then the fine print.
function fitWhy(why) {
  const go = () => {
    why.classList.remove('tight', 'tighter');
    if (why.scrollHeight > why.clientHeight + 1) why.classList.add('tight');
    if (why.scrollHeight > why.clientHeight + 1) why.classList.add('tighter');
  };
  go();
  // Measure again once the page has laid out and its fonts have loaded, so nothing is hidden that would fit.
  if (window.requestAnimationFrame) requestAnimationFrame(go);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
}
// Dec 7: price test. Half of visitors see price A and half see price B; the sign-up records which one they saw,
// so the pricing agent can keep the price that brings more sign-ups times price. Add ?price=a or ?price=b to check either.
function priceArm() {
  // The arm is fixed on first use, because the page later tidies its address and drops ?price.
  if (window.__bmArm) return window.__bmArm;
  try { const q = new URLSearchParams(location.search).get('price'); if (q === 'a' || q === 'b') return (window.__bmArm = q); } catch (e) {}
  {
    let s = null; try { s = localStorage.getItem('bmh-price-arm'); } catch (e) {}
    if (s !== 'a' && s !== 'b') { s = Math.random() < 0.5 ? 'a' : 'b'; try { localStorage.setItem('bmh-price-arm', s); } catch (e) {} }
    window.__bmArm = s;
  }
  return window.__bmArm;
}
function dirPrice(d) { return d.price ? d.price[priceArm()] : d.short; }
function dirShort(d) { return d.service ? 'From ' + dirPrice(d) : dirPrice(d); }
function dirShared() { return { bundle: { a: '$99', b: '$109' }, setup: { a: '$500', b: '$750' } }; }
function dirOffers(d) { const s = dirShared(), a = priceArm(); return [['This tool', dirPrice(d), 'One app, yours to keep'], ['All three', s.bundle[a], 'Shortcuts, PowerToys, Harness'], ['Set up for you', s.setup[a], 'We install and tune it']]; }

// ---------- Dec 7: semantic zoom and the full product page ----------
// Zoom levels: 0 map of title boxes, 1 summary (the look as it was), 2 key details, 3 the product's full one-screen page.
// Every level has its own address (?z=0..3, with ?p= for the product), so search engines, AI and screen readers get real text.
// An ad links straight to level 3 (?v=m&p=<product>&z=3). From there the wheel, pinch and keys don't pull people out;
// one quiet link goes to every product in that category. Each site wears its own look: the marketplace takes the host page's
// chakras.css chakra and strength, and ?skin=<chakra> previews another one. Functions are hoisted: the page renders before this runs.
var ZNAMES = ['Map', 'Summary', 'Details', 'Full page'];
function zoomPaint() { const h = document.getElementById('zm-top'); if (h) h.innerHTML = zoomControls(S.z, ZNAMES, 0, 3); }
function zoomTo(n, how) {
  if (n === S.z) return;
  const m = document.getElementById('v-market');
  if (m) { m.dataset.zdir = n > S.z ? 'in' : 'out'; clearTimeout(zoomTo.t); zoomTo.t = setTimeout(() => { delete m.dataset.zdir; }, 520); }
  S.z = n; stopDemo(); $('#why').classList.remove('open');
  try { history.pushState(null, '', viewURL(true)); } catch (e) {}
  chime(n > 2 ? 2 : 1); renderMarket();
}
// Level 2 adds the price or price band and the two strongest reasons to each card.
function cardDeep(p) {
  const lines = p.dir ? p.dir.whyBuy.slice(0, 2) : [p.buy ? 'Buy it if: ' + p.buy : '', p.skip ? 'Skip it if: ' + p.skip : ''].filter(Boolean);
  const price = p.dir ? dirShort(p.dir) : p.live ? 'On Amazon' : typeof p.price === 'number' ? '$' + p.price : p.listing ? 'Price coming' : p.tier;
  return `<b class="cd-p">${esc(price)}</b>` + lines.map(x => `<span class="cd-l">${esc(x)}</span>`).join('');
}
// Tests on the full product page. Each visitor keeps one version of each; ?ab=h-b.c-a.l-b shows an exact mix.
function testsInit() {
  if (window.__bmAB) return; window.__bmAB = {};
  let q = ''; try { q = new URLSearchParams(location.search).get('ab') || ''; } catch (e) {}
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('bmh-ab') || '{}') || {}; } catch (e) {}
  Object.keys(D.SQ_TESTS || {}).forEach(k => {
    const m = q.match(new RegExp('(^|\\.)' + k + '-([ab])'));
    let v = m ? m[2] : saved[k];
    if (v !== 'a' && v !== 'b') { v = Math.random() < D.SQ_TESTS[k].share.a ? 'a' : 'b'; saved[k] = v; }
    window.__bmAB[k] = v;
  });
  try { localStorage.setItem('bmh-ab', JSON.stringify(saved)); } catch (e) {}
  priceArm();
}
function ab(k) { testsInit(); return window.__bmAB[k] || 'a'; }
// The full product page: one screen, one promise, one button. Built on the 12 principles in sq-tests.mjs; honest only.
function renderSqueeze(p) {
  const sq = $('#sq'); stopDemo(); sq.classList.remove('tight', 'tighter', 'tightest');
  const d = p.dir, H = ab('h'), C = ab('c'), L = ab('l');
  sq.dataset.layout = L; sq.style.setProperty('--cc', ccVar(p.chakra));
  const used = ['l-' + L];
  let vis, head = p.title, bul, offers = '', limit = '', trust, risk, cta, dm = null;
  if (d) {
    dm = demoKit()[d.demo]; used.unshift('h-' + H, 'c-' + C);
    vis = `<div class="demo" data-demo="${esc(d.demo)}" role="img" aria-label="${esc(dm.label)}">${dm.html}</div>`;
    head = d.promise ? d.promise[H] : p.title; bul = d.whyBuy.slice(0, 3);
    offers = (d.offers ? d.offers.map(o => o.map(x => x.replace('{price}', dirPrice(d)))) : dirOffers(d)).map(o => `<div><b>${esc(o[0])}</b><span>${esc(o[1])}</span><small>${esc(o[2])}</small></div>`).join('');
    limit = d.status;
    trust = d.service ? 'Run by the team that curates this site, with a real person on every call.' : 'Made by the team that curates this site.';
    risk = 'Nothing is charged here: you get an email, not a bill.';
    const it = esc(d.interest || p.title), pt = esc(priceArm().toUpperCase() + ' ' + dirPrice(d));
    cta = `<button class="btn" data-act="sub" data-interest="${it}" data-price="${pt}" data-tests="${used.join('.')}">${esc(d.cta ? d.cta[C] : 'Tell me when it opens')}</button>`;
  } else if (p.live) {
    used.unshift('c-' + C);
    vis = `<img class="shot" src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy">`;
    bul = reasons(p).slice(0, 3);
    trust = 'A real product, sold and shipped by Amazon. As an Amazon Associate, we earn from qualifying purchases.';
    risk = "Amazon's own returns apply.";
    cta = `<a class="btn" href="${esc(p.url)}" target="_blank" rel="sponsored noopener" data-tests="${used.join('.')}">${C === 'a' ? 'Buy now on Amazon' : 'See today’s price on Amazon'}</a>`;
  } else {
    used.unshift('c-' + C);
    vis = `<span class="glyph">${glyph(p)}</span>`;
    bul = reasons(p).slice(0, 3);
    trust = p.owned_by_us ? 'Made by us, the same team that curates this site.' : p.listing ? 'Listed by a seller and ranked by the same rules as everything else.' : 'Example pick: the reviewed product and its link appear only after hands-on use.';
    risk = 'Checkout is a sample for now: nothing is charged.';
    cta = `<button class="btn add" data-kadd="${esc(p.id)}" data-tests="${used.join('.')}">${inCart(p.id) ? 'In cart · add again' : C === 'a' ? 'Add to cart' : 'Add it to my cart'}</button>`;
  }
  const cat = p.dir ? 'every AI tool we built' : SITE ? 'every ' + SITE.name + ' offer' : 'every ' + CH[p.chakra].name.toLowerCase() + ' pick';
  sq.innerHTML = `<div class="sq-body">
      <div class="sq-vis" data-principle="show">${vis}</div>
      <div class="sq-copy">
        <div class="eyebrow">${esc(CH[p.chakra].name)} · ${esc(kt(p))}</div>
        <h2 class="display sq-h" data-principle="promise">${esc(head)}</h2>
        <p class="sq-sub">${esc(p.why)}</p>
        <ul class="reasons sq-ben" data-principle="benefits">${bul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${offers ? `<div class="offers sq-off" data-principle="anchor">${offers}</div>` : ''}
        <div class="bs sq-fit" data-principle="fit"><div><b>Buy it if</b>${esc(p.buy)}</div><div><b>Skip it if</b>${esc(p.skip)}</div></div>
        <div class="sq-act" data-principle="one-action">${cta}<button class="ico" data-act="share" aria-label="Share this page" title="Share this page"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg></button></div>
        <p class="fine sq-fine">${limit ? `<b data-principle="real-limit">${esc(limit)}.</b> ` : ''}<span data-principle="risk">${esc(risk)}</span> <span data-principle="authority">${esc(trust)}</span></p>
      </div>
    </div>
    <button class="link sq-out" data-sqout="1">See ${esc(cat)} →</button>`;
  if (dm) dm.run($('.demo', sq));
  fitSq(sq);
}
// One screen, never a scroll bar: on a short screen drop the fit check, then the subline, then the third benefit.
function fitSq(sq) {
  const over = () => { const b = $('.sq-copy', sq); return b && b.scrollHeight > b.clientHeight + 1; };
  const go = () => { sq.classList.remove('tight', 'tighter', 'tightest'); for (const c of ['tight', 'tighter', 'tightest']) { if (!over()) break; sq.classList.add(c); } };
  go(); if (window.requestAnimationFrame) requestAnimationFrame(go); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
}
// The one way out of a product page: every product in its category, as a map.
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-sqout]'); if (!t) return;
  const p = picks.find(x => x.id === S.pick); fresh(); S.q = ''; heard = hear('');
  if (p && p.dir) { S.c = null; S.sel.signal.add('aidir'); } else if (p) S.c = p.chakra;
  zoomTo(0, 'out-link');
});
// Wheel, pinch, keys and the +/- buttons. On the product page only the link above leads out.
createZoom({
  area: () => document.getElementById('v-market'),
  get: () => S.z, set: (n, how) => zoomTo(n, how), min: 0, max: 3,
  active: () => S.view === 'market' && !document.querySelector('.sheet.open, .pop.open'),
  canGo: (n) => !(S.z === 3 && n < 3) && results().length > 0,
});
addEventListener('popstate', () => { const u = new URLSearchParams(location.search); const z = /^[0-3]$/.test(u.get('z') || '') ? +u.get('z') : 1; if (u.get('p')) S.pick = u.get('p'); if (z !== S.z && S.view === 'market') { S.z = z; renderMarket(); } });
// Each site's own look: inherit the host page's chakra, or preview one with ?skin=heart (light and dark still follow the visitor).
// Read at start-up, before the page tidies its address.
function skinInit() {
  let k = null; try { k = new URLSearchParams(location.search).get('skin'); } catch (e) {}
  const ok = ['root', 'sacral', 'solar', 'heart', 'throat', 'thirdeye', 'crown'];
  if (!ok.includes(k)) return;
  document.documentElement.setAttribute('data-chakra', k);
  const sk = document.querySelector('.skin'); if (sk) sk.setAttribute('data-chakra', k);
}

// ---------- Dec 7: one master marketplace, many websites (src/data/sites.mjs) ----------
// The site turns on by its own address, or on a preview with ?site=<key>. It shows only that site's listings,
// wears that site's chakra look, and its "Sell here" form becomes the sign-up for its sellers.
// Listings still in review show only on a preview with ?review=1.
var SITE, SITE_FROM_URL, SHOW_REVIEW;
function siteInit() {
  if (SITE !== undefined) return;
  let u; try { u = new URLSearchParams(location.search); } catch (e) { u = new URLSearchParams(); }
  const host = (location.hostname || '').replace(/^www\./, '');
  const sites = D.SITES || {};
  let key = Object.keys(sites).find(k => sites[k].host === host) || null;
  SITE_FROM_URL = false;
  if (!key && u.get('site') && sites[u.get('site')]) { key = u.get('site'); SITE_FROM_URL = true; }
  if (!key && D.preset && D.preset.site && sites[D.preset.site]) { key = D.preset.site; SITE_FROM_URL = true; }
  SITE = key ? Object.assign({ key }, sites[key]) : null;
  SHOW_REVIEW = u.get('review') === '1' || !!(D.preset && D.preset.review);
  if (SHOW_REVIEW) (D.reviewPicks || []).forEach(p => { if (!picks.some(x => x.id === p.id)) { p._t = tokensOf(p); p._text = (p.title + ' ' + p.why + ' ' + p.tags.join(' ')).toLowerCase(); picks.push(p); } });
  if (!SITE) return;   // the master site shows every live listing, other sites' included
  for (let i = picks.length - 1; i >= 0; i--) if (picks[i].site !== SITE.host) picks.splice(i, 1);
  if (!u.get('v') && !u.get('quiz') && !u.get('sell')) S.view = 'market';
  const html = document.documentElement, sk = document.querySelector('.skin');
  html.setAttribute('data-chakra', SITE.chakra); html.setAttribute('data-strength', SITE.strength || 'bright');
  if (sk) { sk.setAttribute('data-chakra', SITE.chakra); sk.setAttribute('data-strength', SITE.strength || 'bright'); }
  const bm = document.getElementById('bm'); if (bm) bm.classList.add('is-site');
  const b = document.querySelector('#home b'); if (b) b.textContent = SITE.name;
  const hb = document.getElementById('home'); if (hb) hb.setAttribute('aria-label', SITE.name + ', listen again');
  document.title = SITE.name + ': ' + SITE.tagline;
  const fn = document.getElementById('f-name'); if (fn) fn.textContent = SITE.name;
  const fw = document.getElementById('f-wide'); if (fw) fw.textContent = ' · Every listing is reviewed · Nobody can pay to rank';
  document.querySelectorAll('.bm-foot nav a').forEach(a => { if (/bestofmusthave\.com/.test(a.getAttribute('href') || '')) a.hidden = true; });
  document.querySelectorAll('form input[name="site"]').forEach(x => (x.value = SITE.host));
  const fill = (id, list) => { const el = document.getElementById(id); if (el) el.innerHTML = list.map(x => `<option>${esc(x)}</option>`).join(''); };
  fill('s-cat', SITE.categories || []); fill('s-el', SITE.elements || []);
  const ch = document.getElementById('s-chakra'); if (ch) { ch.value = SITE.chakra; const lb = ch.closest('label'); if (lb) lb.hidden = true; }
  const pl = document.getElementById('s-proof-l'); if (pl && SITE.proofNote) pl.textContent = SITE.proofNote;
  const kd = document.getElementById('s-kind'); if (kd) kd.value = 'service';
  const pn = document.getElementById('s-title-in'); if (pn) pn.placeholder = 'Element coaching, 4 sessions';
  const pw = document.getElementById('s-why'); if (pw) pw.placeholder = 'One line on what changes for the person you help.';
}
