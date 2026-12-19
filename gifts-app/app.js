/* Christmas Chakra Gift Finder · Best of Must Have (gifts.bestofmusthave.com). 2026-12-19, claude-opus-5-5 (6-insight task).
   Flow (step by step, allowed for shop/intake pages): who -> way to read them -> reading -> wide view of 7 centers
   -> zoom into a center's shelf -> zoom into one gift. Depth is a zoom (wheel, pinch, + / -, Enter / Escape, tap), never a scroll.
   Listens first, then responds with a viral product shelf per center imbalance. Voice adapts to the person's element and the
   tone the visitor picks. Cart: our own Stripe-priced items check out on this page (/api/checkout, embedded Stripe); curated
   products open the shop with our affiliate tag. Share: a gift reveal link for the person receiving, plus per-platform buttons
   that the share-rewards build can hook (window.BOMH_ON_SHARE). */
(function(){
  var D = window.BOMH_GIFTS, C = D.centers, KEYS = Object.keys(C);
  var LEAD = 'https://chat.evolveearth.com/api/lead', SITE = 'bestofmusthave-gifts';
  var $ = function(q, r){ return (r || document).querySelector(q); };
  var esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var st = {who:'', name:'', way:'', qi:0, read:{}, element:'', tone:'warm', center:'', level:'', page:0, gift:'', list:[]};
  try{ st.list = JSON.parse(localStorage.getItem('bomh_gift_list') || '[]'); }catch(e){}
  var ref = ''; try{ var q0 = new URLSearchParams(location.search); ref = q0.get('ref') || ''; }catch(e){}

  /* ---------- voice: adapts to the tone picked and the person's element ---------- */
  var TONES = {}; if(window.BOMH_TONE_TREE){ window.BOMH_TONE_TREE.index.tones.filter(function(k){ return window.BOMH_TONE_TREE.leaf[k]; }).forEach(function(k){ TONES[k] = window.BOMH_TONE_TREE.leaf[k]; }); }
  var TONES_FALLBACK = {
    warm:   {label:'Warm and playful', map:'Here is {who} map. Tap a center to see gifts that help it.', shelf:'Gifts that help {who} {verb}', reveal:'Merry Christmas. These were chosen for your centers, with love.'},
    sacred: {label:'Sacred', map:'Each center of {who} life is speaking. Listen, then give.', shelf:'Offerings to help {who} {verb}', reveal:'A Christmas offering, chosen for the light in each of your centers.'},
    funny:  {label:'Funny', map:'Good news: {who} life is a work of art. Slightly unbalanced art. Tap a center to fix it with presents.', shelf:'Presents that help {who} {verb} (results not guaranteed, joy is)', reveal:'Merry Christmas. Science (sort of) says these are exactly your vibe.'},
    quick:  {label:'Just the gifts', map:'Tap a center for gift ideas.', shelf:'Gifts to help {who} {verb}', reveal:'Merry Christmas. Picked for you.'}
  };
  if(!Object.keys(TONES).length) TONES = TONES_FALLBACK;
  var choice = null, picked = false, acted = false, lastTap = 0, gaps = [];
  function autoTone(){ if(picked || !window.BOMH_TONE) return; var pace = gaps.length ? gaps.reduce(function(a, b){ return a + b; }, 0) / gaps.length : 0;
    choice = window.BOMH_TONE.pick({element: st.element, read: st.read, who: st.who, pace: pace}); st.tone = choice.tone; paintTone(); track('tone:' + choice.tone + (choice.explore ? ':explore' : '') + ':' + choice.path.join(',')); }
  function fb(ev){ if(ev !== 'bounce') acted = true; if(window.BOMH_TONE && choice) window.BOMH_TONE.feedback(choice, ev); }
  window.addEventListener('pagehide', function(){ if(!acted && choice) fb('bounce'); });
  var VERB = {low:{root:'feel safe and settled',sacral:'play and enjoy life',solar:'feel capable',heart:'feel loved',throat:'speak up and be heard',thirdeye:'wonder again',crown:'find peace and meaning'},
              high:{root:'let go and move',sacral:'slow down and feel',solar:'switch off and rest',heart:'be cared for too',throat:'enjoy quiet',thirdeye:'quiet a busy mind',crown:'come back down to earth'}};
  function whoWord(possessive){
    if(st.who === 'me') return possessive ? 'your' : 'you';
    var n = st.name || ({dad:'Dad',mom:'Mom',partner:'your partner',kid:'your kid',friend:'your friend',grand:'your grandparent',cowork:'your coworker'}[st.who] || 'them');
    return possessive ? (/^your /.test(n) ? n + "'s" : n + "'s") : n;
  }
  function T(key, extra){ var s = TONES[st.tone][key]; return s.replace('{who}', whoWord(key !== 'shelf')).replace('{verb}', extra || ''); }

  /* ---------- reading: four ways ---------- */
  var ANS = [['low','{low}'],['ok','{ok}'],['high','{high}']];
  // Element (from the Soul Signature): which centers usually need building up or calming down.
  var ELEMENT = {Wind:{root:'low',crown:'high',thirdeye:'high',heart:'low'}, Fire:{solar:'high',heart:'high',throat:'high',crown:'low'}, Earth:{root:'high',sacral:'low',solar:'low',thirdeye:'low'}};
  var LIKES = {home:['root','low'],money:['root','low'],work:['solar','high'],gadgets:['thirdeye','low'],cooking:['sacral','low'],music:['throat','low'],sports:['root','high'],reading:['thirdeye','low'],travel:['sacral','low'],family:['heart','low'],spiritual:['crown','low'],screens:['thirdeye','high'],talking:['throat','high'],caring:['heart','high'],stress:['solar','high']};
  var MONTH_EL = ['Earth','Wind','Wind','Fire','Fire','Fire','Fire','Wind','Wind','Earth','Earth','Earth']; // a playful season guess, labelled as a guess

  /* ---------- zoom engine ---------- */
  var order = ['who','way','read','map','shelf','gift'], cur = 'who';
  function show(id){
    var i = order.indexOf(id);
    document.querySelectorAll('.layer').forEach(function(l){ var j = order.indexOf(l.dataset.layer); l.classList.toggle('now', l.dataset.layer === id); l.classList.toggle('past', j > -1 && j < i); });
    cur = id; var f = $('.layer.now [autofocus], .layer.now button, .layer.now a'); if(f && matchMedia('(pointer:fine)').matches) f.focus({preventScroll:true});
    $('#crumb').textContent = {who:'Who is it for?',way:'How to read them',read:'Their centers',map:'Wide view',shelf:(C[st.center]||{}).n || '',gift:'One gift'}[id] || '';
  }
  function zoomIn(){ if(cur === 'map'){ var t = firstOut(); if(t){ openShelf(t); } } else if(cur === 'shelf'){ var g = shelfGifts()[0]; if(g) openGift(g.id); } }
  function zoomOut(){ if(cur === 'gift') show('shelf'); else if(cur === 'shelf') show('map'); else if(cur === 'read') show('way'); else if(cur === 'way') show('who'); }
  var lock = 0;
  $('#stage').addEventListener('wheel', function(e){ e.preventDefault(); var now = Date.now(); if(now - lock < 520 || Math.abs(e.deltaY) < 8) return; lock = now; if(e.deltaY > 0) zoomIn(); else zoomOut(); }, {passive:false});
  var pinch = 0;
  $('#stage').addEventListener('touchstart', function(e){ if(e.touches.length === 2) pinch = dist(e); }, {passive:true});
  $('#stage').addEventListener('touchmove', function(e){ if(e.touches.length === 2 && pinch){ var d = dist(e); if(d / pinch > 1.35){ pinch = 0; zoomIn(); } else if(d / pinch < .72){ pinch = 0; zoomOut(); } } }, {passive:true});
  function dist(e){ var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
  document.addEventListener('keydown', function(e){ if(e.target && e.target.matches && e.target.matches('input,textarea,select')) return; if(e.key === '+' || e.key === '=') zoomIn(); if(e.key === '-' || e.key === 'Escape' || e.key === 'Backspace'){ if(document.querySelector('.sheet.open')) return closeSheets(); zoomOut(); } });

  /* ---------- layer: who ---------- */
  var WHO = [['me','Me','Make my own wish list'],['dad','Dad',''],['mom','Mom',''],['partner','Partner',''],['kid','A kid',''],['friend','A friend',''],['grand','Grandparent',''],['cowork','Coworker','']];
  $('#who-grid').innerHTML = WHO.map(function(w){ return '<button class="card" data-who="' + w[0] + '"><strong>' + w[1] + '</strong>' + (w[2] ? '<small>' + w[2] + '</small>' : '') + '</button>'; }).join('');
  $('#who-grid').addEventListener('click', function(e){ var b = e.target.closest('[data-who]'); if(!b) return; st.who = b.dataset.who; st.name = ($('#who-name').value || '').trim().slice(0, 30); track('who:' + st.who); paintWays(); show('way'); });
  function paintTone(){ $('#tone').innerHTML = Object.keys(TONES).map(function(k){ return '<button class="pill" data-tone="' + k + '" aria-pressed="' + (k === st.tone) + '">' + TONES[k].label + '</button>'; }).join(''); if(cur === 'map') paintMap(); if(cur === 'shelf') paintShelf(); }
  paintTone();
  $('#tone').addEventListener('click', function(e){ var b = e.target.closest('[data-tone]'); if(!b) return; if(choice && b.dataset.tone !== choice.tone) fb('override'); picked = true; st.tone = b.dataset.tone; paintTone(); });

  /* ---------- layer: way ---------- */
  function paintWays(){
    var w = whoWord(false);
    $('#way-h').textContent = st.who === 'me' ? 'How should we read your centers?' : 'How should we read ' + whoWord(true) + ' centers?';
    $('#way-grid').innerHTML = [
      ['quiz','Quick quiz','Seven easy questions, one per center. About two minutes.'],
      ['soul','Soul Signature','Use their element from the Soul Signature: Wind, Fire or Earth.'],
      ['likes','Birthday and likes','Tap what they love. We read the pattern.'],
      ['pick','I already know','Tap the centers that feel stuck, and how.']
    ].map(function(x){ return '<button class="card" data-way="' + x[0] + '"><span class="k">' + x[1] + '</span><small>' + x[2] + '</small></button>'; }).join('');
  }
  $('#way-grid').addEventListener('click', function(e){ var b = e.target.closest('[data-way]'); if(!b) return; st.way = b.dataset.way; st.read = {}; st.qi = 0; track('way:' + st.way); paintRead(); show('read'); });

  /* ---------- layer: read ---------- */
  function paintRead(){
    var box = $('#read-box'), w = st.who === 'me' ? 'your' : whoWord(true);
    if(st.way === 'quiz'){
      var k = KEYS[st.qi], c = C[k];
      box.innerHTML = '<div class="progress">' + KEYS.map(function(_, i){ return '<i class="' + (i < st.qi ? 'done' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="q"><span class="eyebrow">' + c.n + ' · ' + c.el + ' · ' + c.theme + '</span><h2>' + esc(c.q.replace('{s}', st.who === 'me' ? 'you' : whoWord(false)).replace('{p}', w)) + '</h2>' +
        '<div class="grid answers">' + ANS.map(function(a){ return '<button class="card" data-a="' + a[0] + '"><strong>' + esc(a[1].replace('{low}', c.low).replace('{ok}', c.ok).replace('{high}', c.high)) + '</strong></button>'; }).join('') + '</div></div>';
    } else if(st.way === 'soul'){
      box.innerHTML = '<div class="q"><h2>Which element came up in ' + esc(w) + ' Soul Signature?</h2><p class="lead">No reading yet? Pick the one that sounds most like them, or gift the full Soul Signature on the next screen.</p>' +
        '<div class="grid answers">' + [['Wind','Quick, creative, light on their feet, sometimes scattered'],['Fire','Driven, sharp, warm, sometimes overheated'],['Earth','Steady, loyal, calm, sometimes stuck']].map(function(x){ return '<button class="card" data-el="' + x[0] + '"><strong>' + x[0] + '</strong><small>' + x[1] + '</small></button>'; }).join('') + '</div>' +
        '<a class="btn ghost" href="https://evolveearth.com/soul-signature/" target="_blank" rel="noopener">Take the Soul Signature</a></div>';
    } else if(st.way === 'likes'){
      box.innerHTML = '<div class="q"><h2>What fills ' + esc(w) + ' days?</h2><div class="row"><label class="hint" for="bm">Birthday month</label><select id="bm" class="field"><option value="">Skip</option>' +
        ['January','February','March','April','May','June','July','August','September','October','November','December'].map(function(m, i){ return '<option value="' + i + '">' + m + '</option>'; }).join('') + '</select></div>' +
        '<div class="row" id="likes">' + Object.keys(LIKES).map(function(l){ return '<button class="pill" data-like="' + l + '" aria-pressed="false">' + l + '</button>'; }).join('') + '</div>' +
        '<button class="btn" id="likes-go">See ' + esc(w) + ' gift map</button></div>';
    } else {
      box.innerHTML = '<div class="q"><h2>Tap each center that feels off</h2><div class="grid map" id="pick">' + KEYS.map(function(k){ return '<button class="card ctr ok" data-pick="' + k + '" style="--c:' + C[k].hue + '"><span class="dot"></span><span class="n">' + C[k].n + '</span><span class="state"></span></button>'; }).join('') + '</div>' +
        '<p class="hint">Tap once: needs building up. Twice: needs calming down. Three times: in balance.</p><button class="btn" id="pick-go">See the gift map</button></div>';
    }
  }
  $('#read-box').addEventListener('click', function(e){
    var a = e.target.closest('[data-a]'), el = e.target.closest('[data-el]'), lk = e.target.closest('[data-like]'), pk = e.target.closest('[data-pick]');
    var now = Date.now(); if(lastTap) gaps.push(now - lastTap); lastTap = now;
    if(a){ st.read[KEYS[st.qi]] = a.dataset.a; st.qi++; if(st.qi >= KEYS.length) return finishRead(); return paintRead(); }
    if(el){ st.element = el.dataset.el; st.read = Object.assign({}, ELEMENT[st.element]); return finishRead(); }
    if(lk){ lk.setAttribute('aria-pressed', lk.getAttribute('aria-pressed') !== 'true'); return; }
    if(e.target.id === 'likes-go'){ var r = {}; document.querySelectorAll('[data-like][aria-pressed=true]').forEach(function(b){ var m = LIKES[b.dataset.like]; r[m[0]] = m[1]; });
      var bm = $('#bm').value; if(bm !== ''){ st.element = MONTH_EL[+bm]; var ex = ELEMENT[st.element]; Object.keys(ex).forEach(function(k){ if(!r[k]) r[k] = ex[k]; }); }
      st.read = r; return finishRead(); }
    if(pk){ var cyc = {ok:'low', low:'high', high:'ok'}, now = pk.classList.contains('low') ? 'low' : pk.classList.contains('high') ? 'high' : 'ok', nx = cyc[now]; pk.classList.remove(now); pk.classList.add(nx); return; }
    if(e.target.id === 'pick-go'){ var p = {}; document.querySelectorAll('[data-pick]').forEach(function(b){ if(!b.classList.contains('ok')) p[b.dataset.pick] = b.classList.contains('low') ? 'low' : 'high'; }); st.read = p; finishRead(); }
  });
  function finishRead(){ KEYS.forEach(function(k){ if(!st.read[k]) st.read[k] = 'ok'; }); if(!firstOut()){ st.read.heart = 'low'; } track('read:' + st.way + ':' + KEYS.map(function(k){ return k[0] + st.read[k][0]; }).join('')); autoTone(); paintMap(); show('map'); }
  function firstOut(){ return KEYS.filter(function(k){ return st.read[k] && st.read[k] !== 'ok'; })[0]; }

  /* ---------- layer: wide view ---------- */
  function paintMap(){
    var mh = st.who === 'me' ? 'Your Christmas gift map' : whoWord(true) + ' Christmas gift map'; $('#map-h').textContent = mh.charAt(0).toUpperCase() + mh.slice(1);
    $('#map-lead').textContent = T('map') + (st.element ? ' Element: ' + st.element + (st.way === 'likes' ? ' (a playful guess from the birthday month).' : '.') : '');
    $('#map-grid').innerHTML = KEYS.map(function(k){ var s = st.read[k] || 'ok', n = s === 'ok' ? 0 : D.gifts.filter(function(g){ return g.center === k && g.level === s; }).length;
      return '<button class="card ctr ' + s + '" data-ctr="' + k + '" style="--c:' + C[k].hue + '"><span class="dot"></span><span class="n">' + C[k].n + '</span><small>' + C[k].el + ' · ' + C[k].theme + '</small><span class="state"></span>' + (n ? '<span class="gifts">' + n + ' gifts ›</span>' : '<span class="gifts">Gifts for joy ›</span>') + '</button>'; }).join('');
  }
  $('#map-grid').addEventListener('click', function(e){ var b = e.target.closest('[data-ctr]'); if(b) openShelf(b.dataset.ctr); });
  $('#redo').addEventListener('click', function(){ show('who'); });

  /* ---------- layer: shelf ---------- */
  function perPage(){ return matchMedia('(min-width:860px)').matches ? (innerHeight > 760 ? 6 : 3) : (innerHeight > 600 ? 4 : 2); }
  function shelfGifts(){ var lv = st.level, ko = (TONES[st.tone] && TONES[st.tone].kindOrder) || ['ours','product','experience','digital'];
    return D.gifts.filter(function(g){ return g.center === st.center && g.level === lv; }).map(function(g, i){ return {g: g, i: i}; })
      .sort(function(a, b){ return (ko.indexOf(a.g.kind) - ko.indexOf(b.g.kind)) || (a.i - b.i); }).map(function(x){ return x.g; }); }
  function openShelf(k){ st.center = k; st.level = st.read[k] === 'high' ? 'high' : 'low'; st.page = 0; paintShelf(); show('shelf'); track('shelf:' + k + ':' + st.level); }
  function paintShelf(){
    var c = C[st.center], all = shelfGifts(), n = perPage(), pages = Math.max(1, Math.ceil(all.length / n)); st.page = Math.min(st.page, pages - 1);
    var slice = all.slice(st.page * n, st.page * n + n);
    var bal = (st.read[st.center] || 'ok') === 'ok';
    $('#shelf-eye').textContent = c.n + ' · ' + c.el + ' · ' + (bal ? 'in balance, gifts for joy' : st.level === 'low' ? 'needs building up' : 'needs calming down');
    var sh = T('shelf', VERB[st.level][st.center]); $('#shelf-h').textContent = sh.charAt(0).toUpperCase() + sh.slice(1);
    $('#shelf-grid').style.setProperty('--c', c.hue);
    $('#shelf-grid').innerHTML = slice.map(function(g){ var mine = st.list.indexOf(g.id) > -1;
      return '<button class="card" data-gift="' + g.id + '"><span class="row"><span class="tag' + (g.kind === 'ours' ? ' ours' : '') + '">' + ({product:'Curated', ours:'Ours', experience:'Experience', digital:'Digital'}[g.kind]) + '</span>' + (mine ? '<span class="tag">On your list</span>' : '') + '</span><strong>' + esc(g.name) + '</strong><small>' + esc(g.why) + '</small></button>'; }).join('');
    $('#shelf-page').textContent = 'Set ' + (st.page + 1) + ' of ' + pages;
    $('#shelf-prev').disabled = st.page === 0; $('#shelf-next').disabled = st.page >= pages - 1;
    $('#shelf-flip').textContent = st.level === 'low' ? 'Show calming gifts' : 'Show building-up gifts';
  }
  $('#shelf-grid').addEventListener('click', function(e){ var b = e.target.closest('[data-gift]'); if(b) openGift(b.dataset.gift); });
  $('#shelf-prev').addEventListener('click', function(){ st.page--; paintShelf(); });
  $('#shelf-next').addEventListener('click', function(){ st.page++; paintShelf(); });
  $('#shelf-flip').addEventListener('click', function(){ st.level = st.level === 'low' ? 'high' : 'low'; st.page = 0; paintShelf(); });

  /* ---------- layer: one gift ---------- */
  function byId(id){ return D.gifts.filter(function(g){ return g.id === id; })[0]; }
  function openGift(id){
    var g = byId(id), c = C[g.center]; st.gift = id; var priced = g.cart && D.priced[g.cart];
    $('#gift-eye').textContent = c.n + ' · ' + c.el + ' · ' + (g.level === 'low' ? 'builds it up' : 'calms it down'); $('#gift-h').style.borderLeft = '4px solid ' + c.hue; $('#gift-h').style.paddingLeft = '12px';
    $('#gift-h').textContent = g.name;
    $('#gift-why').textContent = g.why;
    $('#gift-fit').textContent = (st.who === 'me' ? 'Your ' : whoWord(true) + ' ') + c.n.toLowerCase() + ' center (' + c.theme + ') ' + (g.level === 'low' ? 'reads as needing more. This gift helps it ' : 'reads as running hot. This gift helps it ') + VERB[g.level][g.center].replace(/^/, '') + '.';
    var acts = '';
    if(priced) acts += '<button class="btn" data-buy="' + g.cart + '">Add to cart · $' + priced.usd + '</button>';
    else if(g.url) acts += '<a class="btn" href="' + esc(g.url) + '" target="_blank" rel="' + (g.kind === 'ours' ? 'noopener' : 'sponsored nofollow noopener') + '" data-out="' + g.id + '">' + (g.kind === 'ours' ? 'Open it' : 'See it in the shop') + '</a>';
    acts += '<button class="btn ghost" data-keep="' + g.id + '">' + (st.list.indexOf(g.id) > -1 ? 'On your list' : 'Add to gift list') + '</button>';
    $('#gift-acts').innerHTML = acts;
    $('#gift-note').textContent = g.kind === 'product' ? 'Opens the shop with our affiliate link. We may earn a small fee at no cost to you. Price shows in the shop.' : g.kind === 'ours' && !priced ? 'Our own offering. The price shows on its page.' : priced ? 'You pay here on this site. Card payments are processed by Stripe.' : '';
    show('gift'); track('gift:' + g.id);
  }
  $('#gift-acts').addEventListener('click', function(e){
    var k = e.target.closest('[data-keep]'), b = e.target.closest('[data-buy]'), o = e.target.closest('[data-out]');
    if(k){ if(st.list.indexOf(k.dataset.keep) < 0) st.list.push(k.dataset.keep); saveList(); k.textContent = 'On your list'; fb('list'); }
    if(b){ if(st.list.indexOf(st.gift) < 0) st.list.push(st.gift); saveList(); openList(); }
    if(o){ track('out:' + o.dataset.out); fb('buy'); }
  });
  function saveList(){ try{ localStorage.setItem('bomh_gift_list', JSON.stringify(st.list)); }catch(e){} $('#list-n').textContent = st.list.length; }

  /* ---------- sheets: gift list + cart, share, reveal ---------- */
  function closeSheets(){ document.querySelectorAll('.sheet').forEach(function(s){ s.classList.remove('open'); }); }
  document.querySelectorAll('.sheet-x').forEach(function(x){ x.addEventListener('click', closeSheets); });
  $('#list-btn').addEventListener('click', openList);
  function openList(){
    var rows = st.list.map(byId).filter(Boolean), buy = rows.filter(function(g){ return g.cart && D.priced[g.cart]; });
    var total = buy.reduce(function(s, g){ return s + D.priced[g.cart].usd; }, 0), max = innerHeight > 700 ? 7 : 4;
    $('#list-body').innerHTML = rows.length ? rows.slice(0, max).map(function(g){ var p = g.cart && D.priced[g.cart];
        return '<div class="list-row"><span>' + esc(g.name) + (p ? ' · $' + p.usd : '') + '</span><button data-rm="' + g.id + '">Remove</button></div>'; }).join('') + (rows.length > max ? '<p class="hint">+' + (rows.length - max) + ' more on your list</p>' : '') +
      (buy.length ? '<form id="pay" class="row"><input class="field" id="pay-em" type="email" autocomplete="email" required placeholder="Email for your receipt" style="flex:1"><button class="btn" type="submit">Check out · $' + total + '</button></form><p class="msg" id="pay-msg" role="status"></p>' : '<p class="hint">Curated gifts open in their shop. Our own priced gifts check out right here.</p>') +
      '<button class="btn ghost" id="to-share">Send the gift reveal</button>'
      : '<p class="hint">Your list is empty. Zoom into a center and add gifts.</p>';
    closeSheets(); $('#list-sheet').classList.add('open');
  }
  $('#list-body').addEventListener('click', function(e){ var r = e.target.closest('[data-rm]'); if(r){ st.list = st.list.filter(function(i){ return i !== r.dataset.rm; }); saveList(); openList(); } if(e.target.id === 'to-share') openShare(); });
  $('#list-body').addEventListener('submit', function(e){
    if(e.target.id !== 'pay') return; e.preventDefault();
    var em = $('#pay-em').value.trim(), msg = $('#pay-msg'), items = st.list.map(byId).filter(function(g){ return g && g.cart && D.priced[g.cart]; }).map(function(g){ return g.cart; });
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ msg.textContent = 'Please enter a valid email.'; return; }
    msg.textContent = 'One moment…';
    fetch('/api/checkout', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(Object.assign({email: em, items: items, ref: ref}, (window.EEShare && window.EEShare.checkoutFields) ? window.EEShare.checkoutFields() : {}))})
      .then(function(r){ return r.json(); }).then(function(j){ if(!(j && j.mount)) throw 0; fb('buy'); mountStripe(j); })
      .catch(function(){ lead({email: em, intent: 'order:' + items.join('+'), message: 'Gift finder order request: ' + items.join(', ')}).then(function(){ msg.textContent = 'Your order is saved. Card checkout on this page opens very soon, and we email you the moment it does.'; }).catch(function(){ msg.textContent = 'That did not go through. Please try again.'; }); });
  });
  function mountStripe(j){ var go = function(){ $('#list-body').innerHTML = '<div id="stripe-box"></div>'; Stripe(j.publishable_key).initEmbeddedCheckout({clientSecret: j.client_secret}).then(function(c){ c.mount('#stripe-box'); }); };
    if(window.Stripe) return go(); var s = document.createElement('script'); s.src = 'https://js.stripe.com/v3/'; s.onload = go; document.head.appendChild(s); }

  function revealUrl(via){ var pay = {n: st.who === 'me' ? '' : (st.name || whoWord(false)), t: st.tone, r: KEYS.map(function(k){ return (st.read[k] || 'ok')[0]; }).join(''), p: st.list.slice(0, 8)};
    var u = location.origin + location.pathname + '?gift=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(pay)))));
    return u + (via ? '&via=' + via : '') + (ref ? '&ref=' + encodeURIComponent(ref) : ''); }
  function openShare(){
    var url = revealUrl(''), txt = st.who === 'me' ? 'My Christmas wish list, read from my seven centers' : 'I read ' + whoWord(true) + ' seven centers and found the perfect Christmas gifts';
    $('#share-body').innerHTML = '<p class="hint">' + (st.who === 'me' ? 'Send your wish list. They see why each gift fits you.' : 'Send this to ' + esc(whoWord(false)) + ' on Christmas morning. They see why each gift fits their centers.') + '</p>' +
      '<button class="btn" data-share="send">' + (st.who === 'me' ? 'Send my wish list' : 'Send the gift reveal') + '</button>' +
      '<button class="btn ghost" data-share="link">Copy the gift reveal link</button>' +
      (window.EEShare ? '<button class="btn ghost" data-share="save">Share and save: ' + (window.EEShare.percent() ? window.EEShare.percent() + '% off unlocked' : 'a little off for each app you share to') + '</button>' : '') +
      '<p class="msg" id="share-msg" role="status"></p>';
    $('#share-body').dataset.txt = txt; closeSheets(); $('#share-sheet').classList.add('open');
  }
  $('#share-btn').addEventListener('click', openShare);
  $('#share-body').addEventListener('click', function(e){
    var b = e.target.closest('[data-share]'); if(!b) return; var how = b.dataset.share, url = revealUrl(how), txt = $('#share-body').dataset.txt, m = $('#share-msg');
    if(how === 'save'){ closeSheets(); try{ window.EEShare.open(); }catch(err){} track('share:save'); fb('share'); return; }
    var copy = function(){ (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function(){ m.textContent = 'Link copied. Paste it in a message, a card or a story.'; }).catch(function(){ m.textContent = url; }); };
    if(how === 'send' && navigator.share) navigator.share({title: 'Christmas gift map', text: txt, url: url}).catch(function(){}); else copy();
    track('share:' + how); fb('share');
  });

  /* ---------- reveal: what the person receiving sees ---------- */
  function openReveal(code){
    var p; try{ p = JSON.parse(decodeURIComponent(escape(atob(code)))); }catch(e){ return false; }
    st.tone = TONES[p.t] ? p.t : 'warm'; picked = true; var r = {}; KEYS.forEach(function(k, i){ r[k] = {l:'low',h:'high'}[String(p.r || '')[i]] || 'ok'; });
    var gifts = (p.p || []).map(byId).filter(Boolean).slice(0, innerHeight > 700 ? 6 : 3);
    $('#reveal-h').textContent = p.n ? 'For ' + p.n + ', with love' : 'A Christmas wish list';
    $('#reveal-lead').textContent = TONES[st.tone].reveal;
    $('#reveal-grid').innerHTML = gifts.length ? gifts.map(function(g){ return '<div class="card"><span class="k">' + C[g.center].n + ' · ' + C[g.center].el + '</span><strong>' + esc(g.name) + '</strong><small>' + esc(g.why) + '</small></div>'; }).join('')
      : KEYS.filter(function(k){ return r[k] !== 'ok'; }).map(function(k){ return '<div class="card"><span class="k">' + C[k].n + ' · ' + C[k].el + '</span><strong>' + (r[k] === 'low' ? 'Ready to grow' : 'Ready to rest') + '</strong><small>' + C[k].theme + '</small></div>'; }).join('');
    track('reveal:open:' + (new URLSearchParams(location.search).get('via') || 'direct'));
    return true;
  }

  function lead(body){ body.site = SITE; body.page = location.href.slice(0, 300); if(ref) body.message = (body.message || '') + ' · ref=' + ref;
    return fetch(LEAD, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)}).then(function(r){ return r.json().catch(function(){ return {ok: r.ok}; }); }); }
  function track(ev){ try{ if(window.zaraz) zaraz.track('gift_finder', {step: ev}); }catch(e){} }

  /* ---------- Christmas countdown + start ---------- */
  var xmas = new Date(new Date().getFullYear(), 11, 25), days = Math.ceil((xmas - new Date()) / 864e5);
  $('#count').textContent = days > 0 ? days + (days === 1 ? ' day' : ' days') + ' to Christmas' : 'Merry Christmas';
  saveList();
  var gift = new URLSearchParams(location.search).get('gift');
  if(gift && openReveal(gift)){ order.unshift('reveal'); show('reveal'); } else show('who');
  $('#reveal-go').addEventListener('click', function(){ history.replaceState(null, '', location.pathname); show('who'); });
  window.addEventListener('resize', function(){ if(cur === 'shelf') paintShelf(); });
})();
