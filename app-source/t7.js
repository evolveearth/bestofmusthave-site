// Dec 6 AI directory checks: 3 tools, list, demo, why-buy, rail, CTA, nothing else changed.
const fs=require('fs'),path=require('path');const {JSDOM}=require(process.env.JSDOM);
const dist=process.argv[2];
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const dom=new JSDOM(html,{url:'https://bestofmusthave.com/?signal=aidir&v=m&price='+(process.env.ARM||'a'),runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window; const reduce=process.env.REDUCE==='1'; const A=process.env.ARM||'a'; const P={a:{pt:'$39',sc:'$29',ee:'$49',bu:'$99',se:'$500',mo:'$500 a month'},b:{pt:'$49',sc:'$39',ee:'$39',bu:'$109',se:'$750',mo:'$750 a month'}}[A];
w.matchMedia=q=>({matches:reduce&&/reduce/.test(q),addEventListener(){},media:q}); w.HTMLElement.prototype.scrollIntoView=()=>{};
let tones=0; w.AudioContext=function(){return{currentTime:0,destination:{},createOscillator(){return{type:'',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(g){return g},start(){tones++},stop(){}}},createGain(){return{gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(x){return x}}}}};
const m=html.match(/<script type="module" src="([^"]+)"/); const js=fs.readFileSync(path.join(dist,m[1].replace(/^\//,'')),'utf8');
Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return this.id==='grid'?900:0}});
Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return this.id==='grid'?560:0}});
w.eval(js); const d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)],click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
let fails=0; const ok=(k,c,v)=>{console.log((c?'PASS ':'FAIL ')+k.padEnd(32),v??'');if(!c)fails++;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const D=JSON.parse($('#bm-data').textContent), dir=D.picks.filter(p=>p.dir);
ok('4 directory entries',dir.length===4,dir.map(p=>p.id).join(' | '));
ok('no duplicate ids',new Set(D.picks.map(p=>p.id)).size===D.picks.length,D.picks.length+' picks');
ok('PowerToys enriched, not added',D.picks.filter(p=>p.id==='ai-powertoys').length===1);
ok('20 live Amazon picks kept',D.picks.filter(p=>p.live).length===20);
ok('only approved price ranges',dir.every(p=>(JSON.stringify(p).match(/\$[\d,]+/g)||[]).every(x=>['$29','$39','$49','$500','$750','$2,000'].includes(x))),dir.map(p=>p.dir.short).join(' | '));
ok('no claims words',!/claim|supplement/i.test(JSON.stringify(dir)));
ok('deep link opens market',$('#v-market').classList.contains('on'),$('#m-eyebrow').textContent);
const cards=$$('.card'); const titles=cards.map(c=>c.querySelector('.ctitle').textContent);
ok('grid shows only the 4 entries',cards.length===4,titles.join(' | '));
ok('cards say AI directory',cards.every(c=>/AI directory/.test(c.textContent)));
const card=t=>cards.find(c=>c.querySelector('.ctitle').textContent===t).textContent;
ok('cards show exact prices',card('AI PowerToys').includes('· '+P.pt)&&card('One-click shortcuts').includes('· '+P.sc)&&card('AI trend consulting').includes('From '+P.mo),card('AI PowerToys').slice(0,60));
ok('no price ranges left on cards',!cards.some(c=>/ to \$/.test(c.textContent)));
const why=$('#why');
ok('why shows a demo',!!why.querySelector('.demo[data-demo]'),why.querySelector('.demo')&&why.querySelector('.demo').dataset.demo);
ok('why buy has 4 lines',$$('#why ul.reasons li').length===4);
ok('honest fine print',/illustration/.test(why.textContent)&&/nothing is charged/.test(why.textContent));
const rail=$$('#why .rail .opt'); ok('rail has 4',rail.length===4,rail.map(r=>r.textContent).join(' | '));
click(rail[0]); ok('PowerToys: drag demo',$('#why .demo').dataset.demo==='drag'&&/01 \/ 04/.test($('#why .cmeta').textContent),$('#why .cmeta').textContent);
ok('PowerToys: subscribe CTA',$('#why [data-act="sub"]').textContent==='Get it free: subscribe');
ok('PowerToys: price '+P.pt,$('#why .offers>div').textContent.includes(P.pt),$('#why .offers>div').textContent);
if(!reduce){await wait(2100); ok('drag demo moves',$('#why .demo').dataset.step==='2',$('#why .demo').dataset.step);}
else ok('reduced motion: still frame',$('#why .demo').dataset.step==='3');
click($$('#why .rail .opt')[1]); ok('Shortcuts: type demo',$('#why .demo').dataset.demo==='type',$('#why h3').textContent);
if(!reduce){await wait(2000); ok('shortcut expands',/Keep my voice/.test($('#why .d-typed').textContent));}
ok('Shortcuts: tell-me CTA',$('#why [data-act="sub"]').textContent==='Tell me when it opens');
click($$('#why .rail .opt')[2]); ok('offers: tool, bundle, setup',$$('#why .offers>div').length===3&&$('#why .offers>div').textContent.includes(P.ee)&&$$('#why .offers>div')[1].textContent.includes(P.bu)&&$$('#why .offers>div')[2].textContent.includes(P.se),$('#why .offers').textContent);
ok('Harness: agent demo',$('#why .demo').dataset.demo==='agent',$('#why h3').textContent);
if(!reduce){await wait(1300); ok('agent steps tick',$$('#why .d-steps li.ok').length>=1);}
click($$('#why .rail .opt')[3]); ok('Consulting: briefing demo',$('#why .demo').dataset.demo==='brief',$('#why h3').textContent);
ok('Consulting: two monthly tiers',$$('#why .offers>div').length===2&&$('#why .offers').textContent.includes(P.mo)&&/2,000/.test($('#why .offers').textContent));
const ask=$('#why [data-act="sub"]'); ok('Consulting: ask CTA',ask.textContent==='Ask about a spot');
click(ask); ok('intake tagged',$('#subform').elements.interest.value==='AI trend consulting (AI directory, price test '+A.toUpperCase()+' '+P.mo+')',$('#subform').elements.interest.value);
await wait(20); ok('intake says what it is about',/AI trend consulting/.test($('#sub-view').textContent),$('#sub-view').textContent);
const before=tones; await wait(reduce?50:3000); ok('demos stay silent',tones===before,'tones='+(tones-before));
console.log(fails?fails+' FAILED':'0 failures'); w.close(); process.exit(0);
})();
