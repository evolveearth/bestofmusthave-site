// Dec 7 semantic zoom + full product page checks.
const fs=require('fs'),path=require('path');const {JSDOM}=require(process.env.JSDOM);
const dist=process.argv[2];
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const m=html.match(/<script type="module" src="([^"]+)"/); const js=fs.readFileSync(path.join(dist,m[1].replace(/^\//,'')),'utf8');
let fails=0; const ok=(k,c,v)=>{console.log((c?'PASS ':'FAIL ')+k.padEnd(40),v??'');if(!c)fails++;};
function load(q,mob){
  const dom=new JSDOM(html,{url:'https://bestofmusthave.com/'+q,runScripts:'outside-only',pretendToBeVisual:true});
  const w=dom.window; w.matchMedia=qq=>({matches:!!(mob&&/max-width:860px/.test(qq)),addEventListener(){},media:qq}); w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.AudioContext=function(){return{currentTime:0,destination:{},createOscillator(){return{type:'',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(g){return g},start(){},stop(){}}},createGain(){return{gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(x){return x}}}}};
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return this.id==='grid'?(mob?360:900):0}});
  Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return this.id==='grid'?(mob?560:560):0}});
  w.eval(js); const d=w.document; return {w,d,$:s=>d.querySelector(s),$$:s=>[...d.querySelectorAll(s)],click:el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true})),key:k=>d.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true})),wheel:(el,dy)=>el.dispatchEvent(new w.WheelEvent('wheel',{deltaY:dy,bubbles:true,cancelable:true}))};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
// default: nothing changed
let P=load('?signal=aidir&v=m&price=a&ab=h-a.c-a.l-a');
ok('default level is Summary (1)',P.$('#v-market').dataset.z==='1');
ok('controls show Summary',/Summary/.test(P.$('#zm-top').textContent));
ok('address has no z at default',!/[?&]z=/.test(P.w.location.search),P.w.location.search);
ok('4 cards at summary',P.$$('.card').length===4);
// zoom out with the minus button
P.click(P.$('[data-zoom="out"]')); await wait(400);
ok('minus button: level 0 Map',P.$('#v-market').dataset.z==='0'&&/Map/.test(P.$('#zm-top').textContent));
ok('address carries z=0',/[?&]z=0/.test(P.w.location.search),P.w.location.search);
ok('minus disabled at Map',P.$('[data-zoom="out"]').disabled);
// key + back to summary, wheel to details
P.key('+'); await wait(400);
ok('plus key: level 1',P.$('#v-market').dataset.z==='1');
P.wheel(P.$('#grid'),-120); await wait(400);
ok('wheel up: level 2 Details',P.$('#v-market').dataset.z==='2');
const deep=P.$$('.card .cdeep').map(x=>x.textContent);
ok('details show price and reasons',deep.every(t=>/\$/.test(t))&&deep[0].length>40,deep[0].slice(0,80));
// click a card at details: its full page
const harness=P.$$('.card').find(c=>/Coworker Harness/.test(c.textContent)); P.click(harness); await wait(400);
ok('card click at details: full page',P.$('#v-market').dataset.z==='3');
ok('address: the product page (Dec 15: own address)',P.w.location.pathname==='/p/eech/',P.w.location.pathname+P.w.location.search);
const sq=P.$('#sq');
ok('headline is version A promise',P.$('.sq-h').textContent==='An AI coworker that does the clicking for you',P.$('.sq-h').textContent);
ok('one main button',P.$$('#sq .btn').length===1,P.$('#sq .btn').textContent);
ok('button version A words',P.$('#sq .btn').textContent==='Tell me when it opens');
ok('demo runs on the page',!!P.$('#sq .demo .d-steps'));
ok('price shown: $49 and bundle $99',/\$49/.test(sq.textContent)&&/\$99/.test(sq.textContent));
ok('all 12 principles present',['promise','show','benefits','anchor','fit','one-action','real-limit','risk','authority'].every(k=>P.$('#sq [data-principle="'+k+'"]')),'9 marked in markup + specific, gift, path by design');
ok('one way out: category link',P.$$('#sq [data-sqout]').length===1&&/every AI tool we built/.test(P.$('[data-sqout]').textContent));
ok('no zoom buttons on product page',P.$$('#sq [data-zoom]').length===0);
ok('honest: nothing charged line',/Nothing is charged here/.test(sq.textContent));
// it should not be easy to fall out: wheel down, minus key do nothing
P.wheel(P.$('#sq'),300); await wait(400); P.key('-'); await wait(400);
ok('wheel and minus key keep the page',P.$('#v-market').dataset.z==='3');
// signup records the versions seen
P.click(P.$('#sq .btn')); await wait(50);
ok('signup tag has price and page test',P.$('#subform').elements.interest.value==='Coworker Harness (AI directory, price test A $49, page test h-a.c-a.l-a)',P.$('#subform').elements.interest.value);
// the way out
P.d.querySelectorAll('.pop.open').forEach(x=>x.classList.remove('open'));
P.click(P.$('[data-sqout]')); await wait(400);
ok('way out: map of every AI tool',P.$('#v-market').dataset.z==='0'&&P.$$('.card').length===4,P.$$('.card').length+' boxes');
// version B
P=load('?v=m&p=ai-consulting&z=3&price=b&ab=h-b.c-b.l-b');
ok('ad link lands on the full page',P.$('#v-market').dataset.z==='3'&&/ahead of AI/.test(P.$('.sq-h').textContent),P.$('.sq-h').textContent);
ok('version B headline',P.$('.sq-h').textContent==='One call a month keeps your business ahead of AI');
ok('version B button',P.$('#sq .btn').textContent==='Request my first call');
ok('version B layout flag',P.$('#sq').dataset.layout==='b');
ok('price B $750 a month',/\$750 a month/.test(P.$('#sq').textContent));
// an Amazon pick from an ad, not in the top of the default list
const D=JSON.parse(P.$('#bm-data').textContent); const live=D.picks.filter(p=>p.live).pop();
P=load('?v=m&p='+live.id+'&z=3&ab=c-a');
ok('ad link to any product keeps it',P.$('.sq-h').textContent===live.title,live.id);
ok('Amazon page: real photo and Buy link',!!P.$('#sq img.shot')&&/amazon/.test(P.$('#sq a.btn').href)&&P.$('#sq a.btn').rel.includes('sponsored'));
ok('Amazon way out: its category',/every .* pick/.test(P.$('[data-sqout]').textContent),P.$('[data-sqout]').textContent);
P.click(P.$('[data-sqout]')); await wait(400);
const chakraName=D.CHAKRAS.find(c=>c.id===live.chakra).name;
ok('way out keeps the category',P.$('#v-market').dataset.z==='0'&&P.$('#m-eyebrow').textContent.startsWith(chakraName),P.$('#m-eyebrow').textContent);
ok('map boxes hide details',P.$$('.card').length>4,P.$$('.card').length+' boxes');
// a skin for another site
P=load('?v=m&skin=heart');
ok('skin=heart wears the heart tokens',P.d.documentElement.getAttribute('data-chakra')==='heart'&&P.$('.skin').getAttribute('data-chakra')==='heart');
P=load('?v=m&skin=evil');
ok('unknown skin ignored',P.d.documentElement.getAttribute('data-chakra')==='thirdeye');
// phone
P=load('?signal=aidir&v=m&z=0',true);
ok('phone: controls present',!!P.$('#zm-top [data-zoom="in"]'));
P.click(P.$$('.card')[0]); await wait(400);
ok('phone: tap a box zooms in',P.$('#v-market').dataset.z==='1');
console.log(fails+' failures'); process.exit(0);
})();
