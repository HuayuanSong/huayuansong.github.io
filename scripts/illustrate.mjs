// Vector covers for the three technical notes. All geometry is made here or
// taken from the same credited snapshot as the migration figure.
import { readFileSync, writeFileSync } from 'node:fs';
const moves=JSON.parse(readFileSync('src/data/moves.json'));
const file=(key,svg)=>writeFileSync('public/art/'+key+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="800" height="490" viewBox="0 0 800 490">'+svg+'</svg>');
let seed=68798;
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const num=x=>Math.round(x*10)/10;
const path=(d,stroke,w=1,opacity=1)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+opacity+'" fill="none"/>';
function turbine(x,y,s,r){
  const blades=repeat(3,i=>'<g transform="rotate('+(r+120*i)+')"><path d="M-3 0L-8-35 Q-6-61 0-168 Q7-102 5-49 L2-2Z" fill="#fffcf0"/><path d="M0-168 Q7-102 5-49 L2-2H0Z" fill="#b3d5eb"/></g>');
  return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-4 0H4L8 222H-8Z" fill="#fffcf2"/><path d="M1 0H4L8 222H2Z" fill="#82afce"/><path d="M-9 212H9V224H-9Z" fill="#e29d32"/>'+blades+'<circle r="8" fill="#f3f1e7"/><circle r="4" fill="#a5c9e0"/></g>';
}
file('wind','<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#2372af"/><stop offset=".74" stop-color="#82c5df"/><stop offset="1" stop-color="#ffeacb"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#4184a5"/><stop offset="1" stop-color="#0e375d"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H800V383H0Z"/><circle fill="#fff2b6" cx="622" cy="199" r="85"/>'+
 repeat(23,i=>path('M-80 '+(i*5+170)+'C230 '+(i*4+63)+' 470 '+(i*1.3+200)+' 860 '+(i*5-80),'#e3f7f8',.8,.47))+
 '<path fill="url(#water)" d="M0 378H800V490H0Z"/>'+
 repeat(600,i=>{let y=random(),x=random()*885-80;return path('M'+num(x)+' '+num(380+110*y)+'h'+num(6+55*random()),Math.abs(x-609)<45+55*y?'#ffde87':i%3?'#bce3ed':'#183d7d',num(.35+1.5*y),num(.12+.44*random()))})+
 [[757,329,.23,34],[659,322,.29,-15],[540,314,.34,12],[386,301,.43,-26],[63,284,.52,30],[460,247,.71,34],[224,180,1.16,-12]].map(a=>turbine(...a)).join(''));
const areas=moves.areas;
const route=(b,rank)=>{
 let a=areas[moves.origin];
 return path('M'+a.x+' '+a.y+' Q'+num((a.x+b.x)/2)+' '+num((b.y+a.y)/2-Math.abs(a.x-b.x)*.36)+' '+b.x+' '+b.y,rank===0?'#ab2a15':'#af4124',rank===0?2.45:.85,rank===0?1:.75);
};
const targets=moves.age[0].links.map((v,i)=>[v,i]).sort(([a],[b])=>b-a).slice(0,29);
file('map','<rect width="800" height="490" fill="#ffb584"/>'+
 repeat(45,i=>path('M'+(i*25)+' 0v490M0 '+i*25+'h800','#d56745',.65,.42))+
 '<g transform="scale(1.86) translate(-157 -269)">'+
 areas.map((a,i)=>'<path d="'+a.path+'" fill="'+(i===moves.origin||i===moves.city?'#a4321b':'#fbe4b7')+'" stroke="#c6724c" stroke-width=".58"/>').join('')+
 targets.map(([,i],r)=>route(areas[i],r)).join('')+
 targets.map(([,i],r)=>'<circle cx="'+areas[i].x+'" cy="'+areas[i].y+'" r="'+(r===0?4:1.75)+'" fill="#853322"/>').join('')+
 [moves.city,moves.origin].map(i=>'<circle cx="'+areas[i].x+'" cy="'+areas[i].y+'" r="5.6" fill="#502315" stroke="#fff9dc" stroke-width="2"/>').join('')+
 '</g><rect x="0" y="459" width="800" height="31" fill="#ffe4ba"/><text x="16" y="480" font-size="16" fill="#582c22" font-family="sans-serif">© Statistics Denmark, CC BY 4.0 · © EuroGeographics for the administrative boundaries</text>');
file('ranges','<rect width="800" height="490" fill="#143a39"/>'+repeat(48,i=>path('M-10 '+(272+i*2)+'C184 '+(310-i*4)+' 270 650 448 '+(167+i*4)+'S740 '+(249-i*4)+' 850 '+(122+i*4),'#ccff9f',1.8))+
 repeat(20,i=>path('M-10 '+(200+i*3)+'Q148 '+(22+i*3)+' 299 '+(280+i*3)+'T650 '+(243+i*2)+'T830 '+(80+i*2),'#68b7db',1.6)));

// An abstract rank chart. The article keeps the actual October ordering hidden.
const inks=['#2c50d6','#5b7de2','#152c81','#7f9ced','#ec6837','#2d54e6','#19316e','#6486da'];
const cross=[5,4,0,6,1,7,3,2];
const linework=repeat(8,i=>{
 const start=61+53*i,end=61+53*cross[i],tint=inks[i];
 const curve='M104 '+start+'C370 '+start+' 411 '+end+' 696 '+end;
 return path(curve,'#e1eaff',18)+path(curve,tint,10)+
   [[104,start],[696,end]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="14" fill="#ecf1ff" stroke="'+tint+'" stroke-width="7"/>').join('');
});
file('picks','<defs><pattern id="grid" width="27" height="27" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#879ed8"/></pattern></defs><rect width="800" height="490" fill="#dbe6ff"/><rect width="800" height="490" fill="url(#grid)"/>'+linework);
