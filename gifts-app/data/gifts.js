/* Best of Must Have · Christmas Chakra Gift Finder · gift catalogue (2026-12-19, claude-opus-5-5, 6-insight task).
   One shelf per center and per imbalance: "low" = the center needs building up, "high" = the center needs calming down.
   kind: product (curated, opens a shop search with our affiliate tag) | ours (our own product) | experience | digital.
   No prices are invented here. Our own items show a price only when it already lives in Stripe (cart id), else "See price".
   Agents grow this list: add rows, never delete; CFO sets our prices in Stripe, not in this file. */
window.BOMH_GIFTS = (function(){
  var AMZ = function(q){ return 'https://www.amazon.com/s?k=' + encodeURIComponent(q) + '&tag=bestofmusthav-20'; };
  var C = {
    root:    {n:'Root',         el:'Earth',  hue:'#B4413A', theme:'safety, home and the body',
              low:'Unsettled, worried about money or home, hard to rest', high:'Stuck in routine, heavy, holding on too tight', ok:'Steady and at home in their life',
              q:'Lately, how settled does {s} seem?'},
    sacral:  {n:'Sacral',       el:'Water',  hue:'#C8702E', theme:'play, pleasure and feeling',
              low:'Flat, all work, no fun or creative spark', high:'Restless, overdoing treats, chasing the next thrill', ok:'Playful and easy to enjoy life with',
              q:'How much play and pleasure is in {p} life right now?'},
    solar:   {n:'Solar plexus', el:'Fire',   hue:'#B8901F', theme:'confidence, drive and getting things done',
              low:'Doubting themselves, putting things off', high:'Driven, tense, hard to switch off from work', ok:'Confident and moving forward',
              q:'How is {p} drive and confidence?'},
    heart:   {n:'Heart',        el:'Air',    hue:'#3F8A5C', theme:'love, care and connection',
              low:'Lonely, closed off, giving more than they get', high:'Worn out from caring for everyone else', ok:'Warm, open and well loved',
              q:'How connected and cared for does {s} feel?'},
    throat:  {n:'Throat',       el:'Sound',  hue:'#2F7FA8', theme:'voice, sharing and being heard',
              low:'Quiet, holding things in, not feeling heard', high:'Talking over, always on the phone or screen', ok:'Says what they mean, kindly',
              q:'How easily does {s} speak up and share?'},
    thirdeye:{n:'Third eye',    el:'Light',  hue:'#4E4BB8', theme:'wonder, ideas and seeing clearly',
              low:'Foggy, stuck on screens, missing wonder', high:'Overthinking, mind racing at night', ok:'Curious and clear',
              q:'How clear and curious is {p} mind lately?'},
    crown:   {n:'Crown',        el:'Spirit', hue:'#7A4BA8', theme:'peace, meaning and quiet',
              low:'Searching for meaning, feeling disconnected', high:'Floating, hard to stay present and grounded', ok:'Peaceful and present',
              q:'How peaceful and present does {s} feel?'}
  };
  // [name, why it helps, kind, link-or-search, optional extras]
  var S = {
   root:{low:[
    ['Weighted blanket','Even, gentle weight tells the body it is safe to rest.','product','cotton knit weighted blanket'],
    ['Heated neck and shoulder wrap','Warmth on the neck settles a worried body fast.','product','heated neck shoulder wrap'],
    ['Grounding mat for the desk or bed','A quiet daily ritual of feeling held by the earth.','product','grounding mat'],
    ['Cast iron skillet set','Slow, warm home cooking is the oldest kind of safety.','product','cast iron skillet set'],
    ['Wool house slippers','Warm feet, settled mind, every single evening.','product','wool house slippers'],
    ['Day and date clock','Big, clear and calming for an elder who feels unsure.','product','day date clock large display'],
    ['Motion sensor night lights','No more dark hallways. Safety you can feel.','product','motion sensor night lights stick on'],
    ['Emergency car and home kit','Peace of mind for the person who worries about "what if".','product','emergency car kit winter'],
    ['Herbal root tea sampler','A warm cup that slows the day down.','product','herbal root tea sampler gift'],
    ['Soul Signature reading, as a gift','Shows their elemental signature and how to feel settled again.','ours','https://evolveearth.com/soul-signature/']
   ],high:[
    ['Hiking day pack','Gets a stuck routine moving outside again.','product','hiking daypack 20l'],
    ['Resistance band set','Easy daily movement to shake off heaviness.','product','resistance band set'],
    ['Declutter label maker','Letting go feels lighter when it is fun.','product','label maker portable'],
    ['Trail running socks and a map','A gentle push toward a new path.','product','trail running socks merino'],
    ['Cold plunge or contrast shower kit','Wakes up a heavy body in two minutes.','product','shower filter vitamin c'],
    ['Dance class or ecstatic movement pass','Moves stuck energy through the body.','experience','dance class gift card'],
    ['Travel journal','For the person ready to go somewhere new.','product','travel journal'],
    ['Power Yoga Diet plan','Elemental meals and movement for a body that feels heavy.','ours','https://poweryogadiet.com/']
   ]},
   sacral:{low:[
    ['Watercolor starter set','Play with color, no talent needed.','product','watercolor paint set beginner'],
    ['Instant print camera','Makes every moment playful and real again.','product','instant print camera'],
    ['Rocket bubble gun','Pure joy for kids and grown ups.','product','rocket bubble gun'],
    ['Cooking class for two','Pleasure, taste and laughter shared.','experience','cooking class gift card'],
    ['Silk sleep mask and pillowcase','Small daily pleasure that feels luxurious.','product','mulberry silk pillowcase and sleep mask'],
    ['Ukulele beginner kit','Four strings, instant fun, real music in a week.','product','ukulele beginner kit'],
    ['Cocktail smoker kit','A playful ritual for the evening.','product','cocktail smoker kit'],
    ['Pottery at home kit','Hands in clay, mind at play.','product','air dry clay pottery kit'],
    ['7-Room Couples Breakthrough Box','Laughter and connection for a couple who forgot to play.','ours','https://tantricunity.com/']
   ],high:[
    ['Herbal calm tea','A soothing ritual in place of one more treat.','product','chamomile lavender tea gift'],
    ['Journal with prompts','Feelings land on paper instead of in impulses.','product','guided feelings journal'],
    ['Water bottle with time marks','Water for the water center. Simple and kind.','product','water bottle time marker'],
    ['Bath soak salts','Slow, warm water to settle restless feelings.','product','epsom bath soak gift set'],
    ['Swim or float spa pass','Floating quiets an overstimulated body.','experience','float spa gift card'],
    ['Slow cooker','Comfort food without the rush.','product','slow cooker 6 quart'],
    ['Power Yoga Diet plan','Elemental meals that calm cravings.','ours','https://poweryogadiet.com/']
   ]},
   solar:{low:[
    ['Habit tracker board','Small wins they can see, every day.','product','habit tracker board'],
    ['Smart desk lamp','A bright, focused place to get things done.','product','led desk lamp eye caring'],
    ['3-in-1 charging stand','Ready for the day, no hunting for cables.','product','3 in 1 charging station'],
    ['Magnetic tool wristband','The fixer in the family feels capable again.','product','magnetic wristband tools'],
    ['Wireless meat thermometer','Grill like a pro. Confidence in every cook.','product','wireless meat thermometer'],
    ['Universal AI Drag Bridge','Lets an AI helper click and drag like a person, for the builder who loves tech.','ours','cart:ai-drag-bridge'],
    ['One-Click Shortcuts for Windows','Saves hours at the desk with one-key actions.','ours','https://bestofmusthave.com/digital-products/'],
    ['Free "Can AI find you?" check','For the business owner: see if AI search can find their business.','ours','https://seowebandvideo.com/tools/ai-visibility-check/']
   ],high:[
    ['Desk sand garden','One calm minute between meetings.','product','zen sand garden desk'],
    ['Posture reminder','A gentle buzz to unclench and breathe.','product','posture corrector reminder wearable'],
    ['Massage gun','Releases the tension a driven body stores.','product','mini massage gun'],
    ['Phone lock box','Turns off work at dinner. Kindly enforced.','product','phone lock box timer'],
    ['Cooling eye mask','Cool, quiet eyes after a long screen day.','product','cooling gel eye mask'],
    ['Spa day pass','Permission to stop doing for a few hours.','experience','spa day gift card'],
    ['Visual timer','Work in calm blocks instead of endless push.','product','visual countdown timer']
   ]},
   heart:{low:[
    ['Wi-Fi photo frame','Family sends photos straight to it. Love on the wall daily.','product','wifi digital photo frame'],
    ['Long-distance friendship lamps','Touch yours and theirs lights up far away.','product','long distance friendship lamp'],
    ['Letters to open when...','A pack of notes from you for hard days.','product','open when letters kit'],
    ['Rose quartz bracelet','A soft daily reminder that they are loved.','product','rose quartz bracelet'],
    ['Plant and pot for their window','Something green to care for and be cheered by.','product','pothos plant gift pot'],
    ['Heated throw blanket','A warm hug for cold evenings.','product','heated throw blanket'],
    ['Conscious online speed dating','Heart-to-heart video dates, no small talk.','ours','https://tantricunity.com/'],
    ['Soul Signature reading, as a gift','Shows how their heart affects every other center.','ours','https://evolveearth.com/soul-signature/']
   ],high:[
    ['Self-care subscription box','Care that comes back to the person who gives it all away.','product','self care gift box for her'],
    ['Massage voucher','Someone finally takes care of them.','experience','massage gift card'],
    ['Do-not-disturb sleep set','Earplugs, eye mask, and a night off from caring.','product','sleep mask earplugs set'],
    ['Bath and body spa set','An hour that belongs only to them.','product','spa gift set bath'],
    ['Meal delivery for a week','Someone else cooks this time.','experience','meal delivery gift card'],
    ['Boundaries journal','Gentle prompts for saying yes to themselves.','product','boundaries journal']
   ]},
   throat:{low:[
    ['Clip-on wireless mic','Their voice, clear and confident, on every video.','product','clip on wireless microphone phone'],
    ['Karaoke microphone','Singing out loud is the fastest way to open up.','product','bluetooth karaoke microphone'],
    ['Guided memoir journal','Their stories, finally told and kept.','product','tell me your story journal'],
    ['Podcast starter kit','For the person with something to say.','product','podcast microphone kit usb'],
    ['Viral SEO Media Package','Turns their videos into ready-to-post, easy-to-find posts.','ours','https://seowebandvideo.com/tools/viral-media-package/'],
    ['Voice or singing lesson','A teacher who helps their voice come out.','experience','singing lesson gift card'],
    ['Sticker printer','Say it with stickers, labels and little notes.','product','portable sticker printer'],
    ['Throat soothing honey and tea','Warm comfort for the voice.','product','manuka honey tea gift']
   ],high:[
    ['Noise-cancelling headphones','A quiet world for a busy mouth and mind.','product','noise cancelling headphones'],
    ['Phone-free alarm clock','Mornings without scrolling.','product','phone free alarm clock sunrise'],
    ['Silent retreat book','Listening as a practice.','product','book on silence listening'],
    ['Paper notebook and fountain pen','Slow writing instead of fast talking.','product','fountain pen notebook set'],
    ['Sound bath or singing bowl','Listen to one pure tone. Mind goes quiet.','product','tibetan singing bowl set']
   ]},
   thirdeye:{low:[
    ['Pocket projector','Movie nights under the stars, anywhere.','product','mini portable projector'],
    ['Star projector','Turns any room into a night sky.','product','galaxy star projector'],
    ['Book nook kit','A tiny glowing world they build by hand.','product','book nook kit'],
    ['Drawing robot','Wonder in a box for curious kids.','product','drawing robot kids'],
    ['Magnetic shape cube','A thinking toy for restless hands.','product','magnetic fidget cube'],
    ['Lighted magnifier','Small print and small wonders, clear again.','product','lighted magnifier handheld'],
    ['Telescope for beginners','The universe, up close.','product','beginner telescope'],
    ['21 Sanctuary Rooms','Guided rooms to see their life more clearly.','ours','https://bestofmusthave.com/sanctuary-rooms/']
   ],high:[
    ['Sunrise alarm clock','Wakes them gently, not with a racing mind.','product','sunrise alarm clock'],
    ['White noise machine','Quiets a busy mind at night.','product','white noise machine non looping'],
    ['Lavender pillow mist','A scent that tells the mind it is bedtime.','product','lavender pillow spray'],
    ['Brain dump notepad','Empty the mind onto paper before sleep.','product','to do notepad desk'],
    ['Blue light glasses','Easier evenings for tired eyes.','product','blue light blocking glasses'],
    ['Soul Signature reading, as a gift','Turns overthinking into a clear map of where they are.','ours','https://evolveearth.com/soul-signature/']
   ]},
   crown:{low:[
    ['Meditation cushion','A place to sit and simply be.','product','meditation cushion zafu'],
    ['Sunset lamp','A warm glow that slows the evening down.','product','sunset projection lamp'],
    ['Gratitude journal','Three good things a day, and meaning returns.','product','five minute gratitude journal'],
    ['Singing bowl','One tone, and the room becomes sacred.','product','singing bowl'],
    ['Retreat or quiet day away','Time to remember what matters.','experience','retreat gift card'],
    ['Soul Signature reading, as a gift','Shows where they are in their evolution and where they can go.','ours','https://evolveearth.com/soul-signature/']
   ],high:[
    ['Gardening kit','Hands in soil. Present and grounded.','product','indoor herb garden kit'],
    ['Walking shoes','Daily walks bring a floating mind back to earth.','product','walking shoes comfortable'],
    ['Heated neck massager','Brings awareness back into the body.','product','heated neck massager'],
    ['Weighted lap pad','Gentle weight that says "you are here".','product','weighted lap pad'],
    ['Cookbook of warm meals','Grounding food, made with love.','product','comfort food cookbook']
   ]}
  };
  var all = [], id = 0;
  Object.keys(S).forEach(function(c){ ['low','high'].forEach(function(lv){ S[c][lv].forEach(function(r){
    id++; var link = r[3], cart = null, out = null;
    if(/^cart:/.test(link)) cart = link.slice(5);
    else if(/^https?:/.test(link)) out = link;
    else out = AMZ(link);
    all.push({id:'g'+id, name:r[0], why:r[1], kind:r[2], center:c, level:lv, url:out, cart:cart});
  }); }); });
  // Our own items that are already priced in Stripe (price lives in Stripe; amount shown here is read-only, copied from Stripe).
  var PRICED = {'ai-drag-bridge':{name:'Universal AI Drag Bridge', usd:19}};
  return {centers:C, gifts:all, priced:PRICED};
})();
