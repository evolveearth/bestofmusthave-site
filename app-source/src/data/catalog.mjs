// Best of Must Have: the 7 areas of life (chakras), the 2 audiences, and every filter.
// Edit here; the page, the 14 marketplace pages and the feeds all read this file.
export const CHAKRAS = [
  { id: 'root',     n: 1, name: 'Root',       life: 'Home, safety and money',      words: ['home','house','roof','leak','storm','safe','safety','money','budget','contractor','kitchen','repair','insurance','claim','ground'] },
  { id: 'sacral',   n: 2, name: 'Sacral',     life: 'Pleasure, play and creativity',words: ['date','romance','couple','partner','pleasure','creative','art','paint','dance','massage','sensual','fun','play'] },
  { id: 'solar',    n: 3, name: 'Solar plexus',life:'Work, power and confidence',   words: ['work','career','job','business','confidence','ai','tool','productivity','desk','strength','fitness','founder','sell'] },
  { id: 'heart',    n: 4, name: 'Heart',      life: 'Love, gifts and healing',      words: ['gift','love','mom','mother','dad','father','family','heal','healing','skin','skincare','rose','flowers','thank','grief','kind'] },
  { id: 'throat',   n: 5, name: 'Throat',     life: 'Voice and expression',         words: ['voice','speak','sing','podcast','write','writing','book','talk','story','tea','pen','letter','mic'] },
  { id: 'thirdeye', n: 6, name: 'Third eye',  life: 'Insight, focus and learning',  words: ['learn','focus','study','insight','intuition','dream','sleep','oracle','tarot','space','telescope','read','game','strategy','meditation headband'] },
  { id: 'crown',    n: 7, name: 'Crown',      life: 'Peace, meaning and spirit',    words: ['peace','spirit','spiritual','meditate','meditation','retreat','calm','stillness','breath','legacy','will','prayer','bowl','candle','nature'] },
];
export const AUDIENCES = [
  { id: 'her', label: 'Her' }, { id: 'him', label: 'Him' }, { id: 'any', label: 'Anyone' },
];
export const TIER_RANK = { 'Luxury': 5, '$$$': 4, '$$': 3, '$': 2, 'Free': 1, 'Amazon price': 3, 'Price soon': 2 };
export const KIND_LABEL = { luxury: 'Luxury', course: 'Course', eproduct: 'Digital', physical: 'Physical', service: 'Service', experience: 'Experience' };
export const SPEED_LABEL = { instant: 'Instant', today: 'Today', '2day': '2 days', week: 'This week' };

// field: tier | kind | speed  -> hard filters (a pick must match one chosen value)
// match: list of tags, occasions or signals -> soft filters (they raise the match)
export const GROUPS = [
  { id: 'occasion', label: 'Occasion', soft: true, opts: [
    ['birthday','Birthday'],['christmas','Christmas'],['hanukkah','Hanukkah'],['kwanzaa','Kwanzaa'],['diwali','Diwali'],['lunar','Lunar New Year'],['eid','Eid'],['passover','Passover'],['easter','Easter'],['thanksgiving','Thanksgiving'],['halloween','Halloween'],['newyear','New Year'],['valentines',"Valentine's"],['mothers',"Mother's Day"],['fathers',"Father's Day"],['anniversary','Anniversary'],['wedding','Wedding'],['bridal','Bridal shower'],['babyshower','Baby shower'],['graduation','Graduation'],['school','Back to school'],['teacher','Teacher thanks'],['housewarming','Housewarming'],['retirement','Retirement'],['getwell','Get well'],['sympathy','Sympathy'],['justbecause','Just because'],
  ].map(([id,l])=>({id,l,m:[id]})) },
  { id: 'tier', label: 'Budget', field: 'tier', opts: [
    {id:'Luxury',l:'Luxury'},{id:'$$$',l:'$$$'},{id:'$$',l:'$$'},{id:'$',l:'$'},{id:'Free',l:'Free'} ] },
  { id: 'kind', label: 'Type', field: 'kind', opts: [
    {id:'luxury',l:'Luxury goods'},{id:'course',l:'Courses'},{id:'eproduct',l:'Digital products'},{id:'physical',l:'Physical goods'},{id:'service',l:'Services'},{id:'experience',l:'Experiences'} ] },
  { id: 'speed', label: 'Speed', field: 'speed', opts: [
    {id:'instant',l:'Instant download'},{id:'today',l:'Today'},{id:'2day',l:'Within 2 days'},{id:'week',l:'This week'} ] },
  { id: 'signal', label: 'Signals', soft: true, opts: [
    {id:'viral',l:'Viral now',m:['viral']},{id:'voted',l:'Most voted',m:['voted']},{id:'helped',l:'Helped me',m:['helped']},{id:'giftable',l:'Most gifted',m:['giftable']},{id:'made',l:'Made by us',m:['made']},{id:'live',l:'Live on Amazon',m:['live']},{id:'aidir',l:'AI directory',m:['aidir']} ] },
  { id: 'need', label: 'Needs', soft: true, opts: [
    {id:'now',l:'Show up now',m:['now','emergency']},{id:'noobject',l:'Price is no object',m:['$tierhigh']},{id:'beginner',l:'Beginner friendly',m:['beginner','learn']},{id:'eco',l:'Earth friendly',m:['eco','nature']},{id:'local',l:'Local',m:['local']},{id:'handmade',l:'Handmade',m:['craft']},{id:'heirloom',l:'Heirloom',m:['heirloom']},{id:'couples',l:'For couples',m:['couples','date']},{id:'family',l:'For family',m:['family']},{id:'selfcare',l:'Self-care',m:['self-care','calm','healing']},{id:'free',l:'Free to start',m:['free']},{id:'calm',l:'Calm the mind',m:['calm','peace','meditation']} ] },
  { id: 'age', label: 'Age', soft: true, opts: [
    ['kid','Under 13'],['teen','Teens'],['20s','20s'],['30s','30s and 40s'],['50s','50s and 60s'],['70s','70 and up'],
  ].map(([id,l])=>({id,l,m:['age-'+id,'age-all']})) },
  { id: 'who', label: 'Recipient', soft: true, opts: [
    {id:'partner',l:'Partner',m:['couples','date','valentines','anniversary']},{id:'mom',l:'Mom',m:['mothers']},{id:'dad',l:'Dad',m:['fathers']},{id:'friend',l:'Friend',m:['giftable']},{id:'coworker',l:'Coworker',m:['work','career']},{id:'kid',l:'Kid',m:['family','games']},{id:'teen',l:'Teen',m:['games','creative']},{id:'grand',l:'Grandparent',m:['heirloom','family']},{id:'newparent',l:'New parent',m:['sleep','family']},{id:'host',l:'Host',m:['home','kitchen','candles']} ] },
  { id: 'interest', label: 'Interests', soft: true, opts: [
    ['cooking',['kitchen','food']],['coffee',['coffee']],['yoga',['yoga']],['meditation',['meditation']],['art',['art']],['music',['audio','sound','music']],['writing',['writing','letters','journal']],['AI',['ai']],['outdoors',['outdoor','nature','walk']],['games',['games']],['space',['space']],['sleep',['sleep']],['skincare',['skincare']],['home',['home']],['money',['money']],['career',['career']],['healing',['healing']],['dreams',['dreams']],['voice',['voice']],
  ].map(([l,m])=>({id:l.toLowerCase(),l:l[0].toUpperCase()+l.slice(1),m})) },
  { id: 'color', label: 'Color', soft: true, opts: [
    'Black','White','Indigo','Gold','Natural wood','Rose','Earth tones','Silver'].map(l=>({id:l.toLowerCase().replace(/\s+/g,'-'),l,m:['color-'+l.toLowerCase()]})) },
  { id: 'size', label: 'Size', soft: true, opts: [
    'Pocket','Desk','Room','Wearable'].map(l=>({id:l.toLowerCase(),l,m:['size-'+l.toLowerCase()]})) },
];
// Curated best-of lists: each is a saved filter.
export const LISTS = [
  { id: 'soul',     l: 'Soul Signature picks',   set: { signal: ['live'] } },
  { id: 'aidir',    l: 'AI directory: tools we built', set: { signal: ['aidir'] } },
  { id: 'gifts',    l: 'Best gifts this season', set: { signal: ['giftable'], occasion: ['christmas'] } },
  { id: 'luxury',   l: 'Luxury, no compromise',  set: { tier: ['Luxury','$$$'] } },
  { id: 'free',     l: 'Best free courses',      set: { tier: ['Free'], kind: ['course','eproduct'] } },
  { id: 'viral',    l: 'Viral right now',        set: { signal: ['viral'] } },
  { id: 'helped',   l: 'Helped me most',         set: { signal: ['helped'] } },
  { id: 'now',      l: 'Someone here today',     set: { speed: ['today'] } },
];
export const INTENTS = [
  { id: 'gift',  l: 'A gift for someone',   s: 'Birthdays, holidays, thank-yous', c: 'heart',    set: { signal: ['giftable'] }, icon: 'gift' },
  { id: 'me',    l: 'Something for me',     s: 'Comfort, care, upgrades',          c: 'crown',    set: { need: ['selfcare'] }, icon: 'me' },
  { id: 'learn', l: 'Learn something new',  s: 'Courses and guides',               c: 'thirdeye', set: { kind: ['course'] }, icon: 'learn' },
  { id: 'home',  l: 'Help with my home',    s: 'Contractors, appraisers, kits',    c: 'root',     set: { kind: ['service','physical'] }, icon: 'home' },
  { id: 'work',  l: 'Grow my work',         s: 'AI tools, coaching, gear',         c: 'solar',    set: {}, icon: 'work' },
  { id: 'love',  l: 'Closer with my person',s: 'Dates, couples, romance',          c: 'sacral',   set: { need: ['couples'] }, icon: 'love' },
];
export const MARKETS = CHAKRAS.flatMap(c => ['her','him'].map(g => ({ slug: `${c.id}-${g}`, c, g })));
