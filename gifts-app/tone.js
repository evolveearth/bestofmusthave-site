/* Adaptive tone engine for the gift finder. Walks window.BOMH_TONE_TREE: element -> center imbalances -> the moment
   -> learned weights (share/buy/bounce feedback), then picks a tone. 10% of visits try the runner-up (self A/B).
   Feedback goes to /api/tone (saved when the cloud store is on) and to the shared lead store as an event. 2026-12-19. */
window.BOMH_TONE = (function(){
  var T = window.BOMH_TONE_TREE, learned = {};
  try{ learned = JSON.parse(localStorage.getItem('bomh_tone_learned') || '{}'); }catch(e){}
  fetch('/api/tone').then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if(j && j.weights) learned = j.weights; }).catch(function(){});
  function pick(ctx){
    var s = {}, path = []; T.index.tones.forEach(function(t){ s[t] = 0; });
    function add(w, label){ if(!w) return; path.push(label); Object.keys(w).forEach(function(t){ if(t in s) s[t] += w[t]; }); }
    var el = T.element[(ctx.element || 'unknown').toLowerCase()] || T.element.unknown; add(el.weights, 'element/' + el.id);
    Object.keys(ctx.read || {}).forEach(function(k){ var lv = ctx.read[k]; if(lv === 'low' || lv === 'high'){ var n = T.center[k]; if(n) add(n[lv], 'center/' + k + '.' + lv); } });
    var h = new Date().getHours(); if(h >= 22 || h < 5) add(T.moment['late-night'].weights, 'moment/late-night');
    if(ctx.pace && ctx.pace < 1500) add(T.moment['fast-clicker'].weights, 'moment/fast-clicker');
    if(ctx.pace && ctx.pace > 6000) add(T.moment['slow-reader'].weights, 'moment/slow-reader');
    add(T.moment[ctx.who === 'me' ? 'for-me' : 'for-someone-else'].weights, 'moment/' + (ctx.who === 'me' ? 'for-me' : 'for-someone-else'));
    var key = (el.id) + '|' + Object.keys(ctx.read || {}).filter(function(k){ return ctx.read[k] !== 'ok'; }).slice(0, 2).join('+');
    var lw = learned[key] || learned['*'] || {}; Object.keys(lw).forEach(function(t){ if(t in s) s[t] += Math.max(-3, Math.min(3, lw[t])); });
    var ranked = Object.keys(s).sort(function(a, b){ return s[b] - s[a]; });
    var explore = Math.random() < (T.index.explore || 0), tone = explore ? ranked[1] : ranked[0];
    return {tone: tone, explore: explore, key: key, scores: s, path: path, leaf: T.leaf[tone], pace: el.pace};
  }
  function feedback(choice, event){
    if(!choice) return; var d = {share: 1, buy: 2, list: .5, bounce: -1, override: -1}[event] || 0;
    var k = choice.key; learned[k] = learned[k] || {}; learned[k][choice.tone] = Math.max(-3, Math.min(3, (learned[k][choice.tone] || 0) + d * .1));
    try{ localStorage.setItem('bomh_tone_learned', JSON.stringify(learned)); }catch(e){}
    try{ fetch('/api/tone', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({key: k, tone: choice.tone, event: event, explore: choice.explore}), keepalive: true}).catch(function(){}); }catch(e){}
  }
  return {pick: pick, feedback: feedback};
})();
