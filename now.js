/* What suits a place at this month, weekday and hour. */
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const span=(a,b=a)=>{const r=[];for(let i=a;;i=i%12+1){r.push(i);if(i===b)break}return r};
const SLOTS={am:'Morning',lunch:'Lunchtime',day:'Daytime',light:'In daylight',rise:'Around sunrise',set:'Around sunset',dark:'After dark',eve:'Evening',night:'Late night',fair:'Afternoon to early evening',glow:'After sunset, before late evening',any:'Any time of day'};
function sunAt(y,x,date,off){const d=(Date.UTC(date.y,date.m-1,date.d)-Date.UTC(date.y,0,0))/864e5,R=Math.PI/180,B=2*Math.PI*(d-81)/364,eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),de=-23.44*Math.cos(2*Math.PI*(d+10)/365)*R,c=(Math.sin(-.833*R)-Math.sin(y*R)*Math.sin(de))/(Math.cos(y*R)*Math.cos(de)),n=12-x/15-eq/60+off;
  if(c>=1)return{r:n,s:n};if(c<=-1)return{r:0,s:24};const h=Math.acos(c)/R/15;return{r:n-h,s:n+h}}
function clock(ll,when=new Date()){let y=NaN,x=NaN,tz;if(/^-?[\d.]+,-?[\d.]+$/.test(ll||'')){[y,x]=ll.split(',').map(Number);try{tz=tzlookup(y,x)}catch{}}
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(when).map(q=>[q.type,+q.value]));
  const t={y:p.year,m:p.month,d:p.day,h:p.hour+p.minute/60},off=(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(when/1000)*1000)/36e5;
  t.w=new Date(Date.UTC(t.y,t.m-1,t.d)).getUTCDay();t.ym=t.y+'-'+t.m;t.lat=isNaN(y)?48:y;t.sun=isNaN(y)?{r:7,s:18}:sunAt(y,x,t,off);return t}
const inside=(s,h,u)=>{const b=(a,z)=>h>=a&&h<z;switch(s){case'am':return b(7,11);case'lunch':return b(11.5,15);case'day':return b(10,17.5);case'light':return b(u.r,u.s);case'rise':return b(u.r-.5,u.r+1.5);case'set':return b(u.s-1,u.s+.5);case'dark':return h>=u.s+.5||h<.5;case'eve':return b(17,23);case'fair':return b(13,20.75);case'glow':return b(u.s-.5,21);case'night':return h>=21||h<3;default:return b(8,22)}};
function tag(text,lat,cc){const t=text.replace(/\u00ad/g,'').toLowerCase(),is=r=>r.test(t);let s='day',m=null,w=null;
  if(is(/sunrise|dawn/))s='rise';else if(is(/christmas/))s='fair';else if(is(/before noon/))s='am';else if(is(/espresso at the bar/))s='any';else if(is(/east side gallery|photo.?booth/))s='light';else if(is(/sunset/))s='set';else if(is(/after midnight|late[- ]night|late at night|golden gai/))s='night';
  else if(is(/at night|by night|lit up|nightlife|night\b|photo at night|karaoke/)&&!is(/night market/))s='dark';
  else if(is(/breakfast|croissant|bagel|brunch|filter coffee|idli|poha|pastel de nata|fish market|playground/)&&!is(/fish market lunch/))s='am';
  else if(is(/lunch|weisswurst|banana leaf|menu/))s='lunch';
  else if(is(/evening|\bbars?\b|\bbeer\b|\bpubs?\b|brewery|taverna?\b|fado|\bshow\b|concert|live |folk music|izakaya|aperitivo|spritz|vermouth|tapas|\bwine\b|whisky|dinner|\bpint\b|kölsch|fondue|cocktail|hammam|opera\b|rooftop|dance |reeperbahn|temple bar|stout|feni|ginjinha|cinema/)&&!is(/opera house|duomo/))s='eve';
  else if(is(/curry|döner|späti|brötchen|coffee|café|pretzel|schmarrn|hahn|himmel un|waffle|wafel|herring|ballen|pie\b|cake|lángos|goulash|\bpav\b|chai|bhel|puri|biscuit|mastani|wadi$|falafel|food|chips|tea\b|carbonara|supplì|pizza|churros|tomàquet|bocadillo|tortilla|sardines|francesinha|bifana|torte|schnitzel|mozartkugel|nockerl|sausage|smørrebrød|\bbun\b|hot dog|fika|meatballs|chocolate|geschnetz|ekmek|baklava|simit|souvlaki|espresso|loukoumades|salad|stew|haggis|shortbread|fries|frites|obwarzanek|zapiekanka|pierogi|gelato|steak|sandwich|schiacciata|risotto|panzerotto|cotoletta|eierschecke|sauce|bethmännchen|bhature|kebab|golgappe|dosa|roll\b|rosogolla|phuchka|doi$|jigarthanda|biryani|haleem|meetha|churma|kachori|lassi|ghewar|bebinca|bread|chorizo|barfi|datshi|momos|rice|shawarma|toast|laksa|crab|pad thai|ramen|sushi|snack|matcha|yudofu|kaiseki|yatsuhashi|burrito|flat white|dumpling|pastrami|jamón|cinnamon|ice cream|sweet|\btram\b|bus\b|train|metro|public transport|cable car|tuk-tuk|massage|square$|sq\b|puerta del sol|gateway|shibuya|trevi|spanish steps|local words|local for|local drink|bakery|dessert|gift|souvenir|postcard/)&&!is(/science|museum|rose|walk/))s='any';
  else if(is(/museum|musée|gallery|galler|louvre|prado|uffizi|palace|cathedral|church|temple\b|basilica|library|mosque|mosteiro|monastery|market|bazaar|souk|shop|kunst|opera|miniatur|chocolate factory|factory|castle|tate|\bmet\b|elphi|bmw|reichstag|dome|vault|fort\b|dzong|science|book|zoo|wada|minar|cemetery|chapel|zwinger|kunsthaus|aquarium|studio/))s='day';
  else if(is(/park|garden|beach|lake|hike|trek|walk|hill|view|bridge|boat|ferry|river|island|cliff|swim|cycle|bike|lanes?\b|tower|berg\b|sea\b|harbour|picnic|\btrip|caves?\b|canal|street art|mural|square|plaza|stairs|steps|gate\b|pier|coast|peak|bath swim|treetops|grass|fountain|statue|forest|meadow|tekdi|pass\b|sightsee|scooter/))s='light';
  const L=Math.abs(lat),S=lat<0,flip=a=>S?a.map(i=>(i+5)%12+1):a;
  if(is(/christmas/))m=[11,12];
  else if(is(/swim|beach|lido|float down|splash in/)&&!is(/thermal|pool hall/)){if(cc==='IN')m=span(10,5);else if(cc==='AE')m=span(10,4);else if(L>=45)m=flip(span(6,8));else if(L>=28)m=flip(span(5,10));}
  else if(is(/picnic|beer garden|in vondelpark|sit by the isar|lie in|starnberg|on the grass|row in|elbe meadows/)&&L>=35)m=flip(span(4,9));
  else if(is(/desert/))m=span(10,4);else if(is(/chimney|snow|sledge/)&&is(/snow|sledge/))m=flip(span(12,3));
  if(is(/\bsunday\b/))w=[0];else if(is(/weekend/))w=[5,6,0];else if(is(/el rastro/))w=[0];
  return{s,m,w}}
const traits=(x,lat,cc)=>{const a=tag(x.t,lat,cc);return{s:SLOTS[x.s]?x.s:a.s,m:Array.isArray(x.m)&&x.m.length&&x.m.length<12?x.m:x.m?null:a.m,w:a.w,e:x.e||0}};
/* Christmas markets mostly run from late November to 23 December */
const season=(q,k)=>!(q.m&&!q.m.includes(k.m))&&!(q.s==='fair'&&(k.m===11?k.d<25:k.m===12?k.d>23:false))&&!(q.e>0&&k.d>q.e);
const hhmm=h=>{const q=Math.round(((h%24)+24)%24*60)%1440;return String(q/60|0).padStart(2,'0')+':'+String(q%60).padStart(2,'0')};
const months=m=>!m?'':m.length===1?MN[m[0]-1]:MN[m[0]-1]+' to '+MN[m[m.length-1]-1];
/* 0 = does not suit, higher = better */
function suits(q,k,h=k.h){if(!season(q,k)||q.e==='e'||q.e>0&&k.d!==q.e||q.w&&!q.w.includes(k.w))return 0;if(!inside(q.s,h,k.sun))return 0;return({any:1,day:2,light:2,eve:3}[q.s]||4)+(q.m?3:0)+(q.w?2:0)}
