// Dec 15: every product has its own page address (/p/<id>/).
const fs=require('fs'),path=require('path');const {JSDOM}=require(process.env.JSDOM);
const dist=process.argv[2];
let fails=0; const ok=(k,c,v)=>{console.log((c?'PASS ':'FAIL ')+k.padEnd(50),v??'');if(!c)fails++;};
function load(file,url){
  const html=fs.readFileSync(path.join(dist,file),'utf8');
  const m=html.match(/<script type="module" src="([^"]+)"/); const js=fs.readFileSync(path.join(dist,m[1].replace(/^\//,'')),'utf8');
  const dom=new JSDOM(html,{url,runScripts:'outside-only',pretendToBeVisual:true}); const w=dom.window;
  w.matchMedia=q=>({matches:false,addEventListener(){},media:q}); w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.AudioContext=function(){return{currentTime:0,destination:{},createOscillator(){return{type:'',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(g){return g},start(){},stop(){}}},createGain(){return{gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(x){return x}}}}};
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return this.id==='grid'?900:0}});
  Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return this.id==='grid'?560:0}});
  w.eval(js); const d=w.document; return {w,d,html,$:s=>d.querySelector(s),$$:s=>[...d.querySelectorAll(s)],click:el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const ids=fs.readdirSync(path.join(dist,'p'));
const data=JSON.parse(fs.readFileSync(path.join(dist,'index.html'),'utf8').match(/id="bm-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
ok('a page for every product',ids.length===data.picks.length+data.reviewPicks.length,ids.length+' pages, '+(data.picks.length+data.reviewPicks.length)+' products');
const sm=fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8');
ok('sitemap lists the live products',data.picks.filter(p=>!p.site).every(p=>sm.includes('/p/'+p.id+'/')));
ok('sitemap leaves out listings in review',!/\/p\/pyd-/.test(sm));
let P=load('p/amz-b0cfpjyx7p/index.html','https://bestofmusthave.com/p/amz-b0cfpjyx7p/'); await wait(50);
ok('own title for search engines',/^Kindle Paperwhite.*\| Best of Must Have$/.test(P.d.title),P.d.title);
ok('canonical is its own address',P.$('link[rel=canonical]').href==='https://bestofmusthave.com/p/amz-b0cfpjyx7p/');
ok('product details for search engines',/"@type":"Product"/.test(P.html));
ok('opens on its full page',P.$('#v-market').dataset.z==='3'&&/Kindle/.test((P.$('.sq-h')||{}).textContent||''),P.$('#v-market').dataset.z);
ok('address stays clean',P.w.location.pathname==='/p/amz-b0cfpjyx7p/'&&P.w.location.search==='',P.w.location.href);
P.click(P.$('[data-sqout]')); await wait(80);
ok('way out goes back to the main address',P.w.location.pathname==='/'&&P.$('#v-market').dataset.z!=='3',P.w.location.href);
P=load('index.html','https://bestofmusthave.com/?v=m&p=amz-b00i8g9y9s&z=3'); await wait(50);
ok('old ad link moves to the product page',P.w.location.pathname==='/p/amz-b00i8g9y9s/'&&P.w.location.search==='',P.w.location.href);
P=load('p/pyd-coaching/index.html','https://bestofmusthave.com/p/pyd-coaching/'); await wait(50);
ok('in-review page hidden from search engines',/<meta name="robots" content="noindex">/.test(P.html));
ok('wears its own website look',P.d.documentElement.getAttribute('data-chakra')==='solar'&&P.$('#home b').textContent==='Power Yoga Diet');
ok('shows the listing in review',/Element Coaching with Joseph/.test((P.$('.sq-h')||{}).textContent||''));
ok('canonical on its own website',P.$('link[rel=canonical]').href==='https://poweryogadiet.com/p/pyd-coaching/');
P.click(P.$('[data-sqout]')); await wait(80);
ok('way out keeps the website and review',/site=poweryogadiet/.test(P.w.location.search)&&/review=1/.test(P.w.location.search)&&P.$$('.card').length===8,P.w.location.href+' '+P.$$('.card').length);
console.log(fails+' failures'); process.exit(0);
})();
