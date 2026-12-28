/* Real places for any city, from OpenStreetMap. Works where the page may reach other sites. */
const OSM=(()=>{
const HOSTS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'],mem={};
async function ask(q){let err;for(const h of HOSTS){const c=new AbortController(),t=setTimeout(()=>c.abort(),28000);try{const r=await fetch(h,{method:'POST',body:new URLSearchParams({data:q}),signal:c.signal});if(!r.ok)throw Error('http '+r.status);const j=await r.json();if(!Array.isArray(j.elements)||!j.elements.length&&j.remark)throw Error('empty');return j.elements}catch(e){err=e}finally{clearTimeout(t)}}throw err}
const sights=a=>`(nwr(${a})[tourism~"^(attraction|museum|gallery|viewpoint|zoo|theme_park|aquarium)$"][name][!attraction];nwr(${a})[historic~"^(castle|fort|palace|ruins|archaeological_site|city_gate|tower|manor|monument)$"][name];nwr(${a})[historic=memorial][name][wikidata];nwr(${a})[leisure~"^(park|garden|water_park|nature_reserve)$"][name];nwr(${a})[natural~"^(beach|waterfall|peak|cave_entrance)$"][name];nwr(${a})[waterway=waterfall][name];nwr(${a})[amenity~"^(marketplace|theatre|arts_centre|planetarium)$"][name];nwr(${a})[amenity=place_of_worship][name][wikidata];nwr(${a})[amenity=place_of_worship][name][tourism];);out tags center 500;`;
const foods=a=>`(nwr(${a})[amenity~"^(restaurant|cafe|fast_food|pub|bar|biergarten|ice_cream)$"][name][!"brand:wikidata"][!brand];nwr(${a})[shop~"^(bakery|confectionery|pastry)$"][name][!"brand:wikidata"][!brand];);out tags center 500;`;
async function load(b,ll){if(mem[b])return mem[b];const at=r=>`around:${r},${ll}`,H='[out:json][timeout:25];';
  let e=await ask(H+sights(at(7000))+foods(at(3000)));const seen=new Set(e.map(x=>x.type+x.id));
  if(e.filter(x=>x.tags&&!food(x.tags)).length<14){try{for(const x of await ask(H+sights(at(25000))))if(!seen.has(x.type+x.id))e.push(x)}catch{}}
  if(e.filter(x=>x.tags&&food(x.tags)).length<8){try{for(const x of await ask(H+foods(at(12000))))if(!e.some(y=>y.id===x.id&&y.type===x.type))e.push(x)}catch{}}
  return mem[b]=e}
const food=t=>/^(restaurant|cafe|fast_food|pub|bar|biergarten|ice_cream)$/.test(t.amenity||'')||/^(bakery|confectionery|pastry)$/.test(t.shop||'');
const latin=s=>s&&/\p{Script=Latin}/u.test(s)&&!/[^\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{M}\p{S}]/u.test(s);
const nameOf=t=>[t['name:en'],t.int_name,t.name,t['name:latin'],t['name:de']].find(latin)||t.name;
const EAT={cafe:['Coffee at ','day'],restaurant:['Dinner at ','eve'],fast_food:['Quick bite at ','any'],pub:['Drink at ','eve'],bar:['Evening at ','eve'],biergarten:['Beer garden ','light'],ice_cream:['Ice cream at ','day'],bakery:['Fresh from ','am'],confectionery:['Sweets from ','day'],pastry:['Sweets from ','day']};
function item(e,k,seed){const t=e.tags;if(!t||t.disused==='yes'||t.access==='private'||t.memorial==='stolperstein'||/closed/i.test(t.opening_hours||''  )&&t.opening_hours.length<10)return null;const n=(nameOf(t)||'').replace(/\s+/g,' ').trim();if(n.length<3||n.length>44)return null;
  const num=t['addr:housenumber'],st=t['addr:street'],area=st?st+(num?' '+num:''):t['addr:suburb']||t['addr:place']||'';let q=(t.wikidata?5:0)+(t.wikipedia?3:0)+(t.website||t['contact:website']?2:0)+(t.opening_hours?2:0)+Math.min(3,Object.keys(t).length/7);
  const o={d:0};if(t.opening_hours)o.o=t.opening_hours.slice(0,90);let g,kind;
  if(food(t)){g='food';kind=t.shop||t.amenity;const E=EAT[kind],c=t.cuisine||'';o.s=E[1];let p=E[0];if(kind==='restaurant'&&hash(n+seed)%3===0){p='Lunch at ';o.s='lunch'}o.t=p+n;o.v=n+(area?', '+area:'');
    if(/regional|local|traditional|german|indian|italian_|austrian|french|spanish|polish|czech/.test(c))q+=2;if(area)q+=1;if(kind==='fast_food')q-=1.5;if(/^(biergarten|ice_cream)$/.test(kind)&&Math.abs(k.lat)>30)o.m=k.lat>0?[4,5,6,7,8,9]:[10,11,12,1,2,3]}
  else{g='see';kind=t.tourism&&t.tourism!=='attraction'?t.tourism:t.natural||t.waterway||(t.amenity!=='place_of_worship'&&t.amenity)||t.leisure||t.historic||(t.amenity?'worship':'')||t.tourism;o.t=n;o.v=area?n+', '+area:'';if(!o.v)delete o.v;
    o.s=/museum|gallery|aquarium|arts|planet|marketplace|worship|castle|palace|manor/.test(kind)?'day':kind==='theatre'?'eve':kind==='viewpoint'?'set':'light';if(t.tourism)q+=2.5;if(kind==='park'&&!t.wikidata)q-=2;if(kind==='peak')q-=1;
    if(/beach|water_park/.test(kind)&&Math.abs(k.lat)>30)o.m=k.lat>0?[6,7,8]:[12,1,2]}
  return{o,g,kind,q:q+hash(n+seed)%100/60,n:n.toLowerCase()}}
const TH={all:()=>1,food:x=>x.g==='food',rain:x=>/museum|gallery|aquarium|arts|planet|theatre|cafe|bakery|castle|palace/.test(x.kind),free:x=>/park|garden|viewpoint|monument|memorial|ruins|beach|peak|market|worship|reserve|gate|waterfall/.test(x.kind),kids:x=>/zoo|theme|aquarium|water_park|park|ice_cream|planet|beach|museum|castle/.test(x.kind),date:x=>/viewpoint|restaurant|bar|theatre|garden|cafe|castle|palace/.test(x.kind),hidden:x=>x.g==='see'?x.q<9:/cafe|pub|bakery|restaurant/.test(x.kind)};
function pick(els,th,k,seed){const names=new Set(),L=els.map(e=>item(e,k,seed)).filter(x=>x&&TH[th](x)&&season({m:x.o.m||null,s:x.o.s},k)).sort((a,b)=>b.q-a.q).filter(x=>!names.has(x.n)&&names.add(x.n));
  const cap=(A,m,lim)=>{const c={},r=[],late=[];for(const x of A){c[x.kind]=(c[x.kind]||0)+1;(c[x.kind]<=(x.kind in lim?lim[x.kind]:m)?r:late).push(x)}return[...r,...late]};
  const see=cap(L.filter(x=>x.g==='see'),4,{worship:3,park:3,memorial:2,peak:2}),eat=cap(L.filter(x=>x.g==='food'),2,{restaurant:3,cafe:2,fast_food:1}),out=[];
  while(out.length<25&&(see.length||eat.length)){if(th==='food'||!see.length)out.push(eat.shift());else{out.push(...see.splice(0,2));if(eat.length)out.push(eat.shift())}}
  return out.slice(0,25).map(x=>x.o)}
const spot=async q=>{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(q));const j=await r.json();return j[0]?(+j[0].lat).toFixed(2)+','+(+j[0].lon).toFixed(2):''};
const hash=(s,a=7)=>[...s].reduce((a,x)=>(a*31+x.charCodeAt(0))>>>0,a);
return{load,pick,spot}})();
