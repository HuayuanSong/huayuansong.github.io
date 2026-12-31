import {notes,projects} from './work';

export type Share={
  route:string;
  title:string;
  kind:'Portfolio'|'Field notes'|'Field note'|'Case study'|'Video';
  area:string;
  summary:string;
  art:string;
  accent?:string;
  alt:string;
};
const descriptions:Record<string,string>={
  'would-you-ship-it':'An illustrated chart of models changing places between two rankings.',
  'missing-tooth':'An upper arch with individual teeth in different colors.',
  'eight-extra-syllables':'A red lighthouse at dusk overlooking the water.',
  'one-weigh-in':'An illustrated salmon pen in a mountain fjord.',
  'forecasting-on-a-cpu':'Wind turbines off the Danish coast.',
  aarhus:'A map of domestic moves between Aarhus and other municipalities.',
  'the-red-jumper':'Finn the fox in a knitted red jumper in a snowy wood.',
  'wind-forecast':'A forecast curve alongside an uncertainty band.',
  'open-current':'A plot of thirty days of hourly wind generation in Denmark.',
  migration:'Routes from Aarhus overlaid on Denmark’s municipalities.',
  storybell:'Finn, the illustrated fox from a generated storybook.',
  teeth:'An annotated 3D scan with individual teeth in different colors.',
  fjord:'An illustrated salmon pen in a mountain fjord.',
  naermad:'A blue checked bag of groceries.',
  findsong:'An album cover and vinyl record.',
  storycut:'The waterfront at Nyhavn, from Morning in Copenhagen.',
  haikool:'An illustrated boat on a lake under cherry blossoms.'
};
const accents:Record<string,string>={
  'would-you-ship-it':'this model?', 'forecasting-on-a-cpu':'baseline',
  'missing-tooth':'accuracy', 'eight-extra-syllables':'too many', 'one-weigh-in':'the fish?',
  aarhus:'959 residents?', 'the-red-jumper':'red jumper', 'wind-forecast':'weather',
  'open-current':'Current',migration:'Motion',fjord:'Lab'
};
const customArt:Record<string,string>={'missing-tooth':'/scan/58.webp','open-current':'terrain',teeth:'/scan/64.webp',storybell:'/art/p3.webp'};
const artFor=(id:string,image:string)=>customArt[id]??'/art/'+image;
export const shares:Share[]=[
  {route:'/', title:'Huayuan Song', accent:'Song', kind:'Portfolio', area:'Copenhagen, Denmark',
    summary:'Senior Data Scientist', art:'wind-figure', alt:'Huayuan Song, Senior Data Scientist in Copenhagen. A wind farm above a power forecast.'},
  {route:'/intro/', title:'My work in machine learning', kind:'Video', area:'Huayuan Song',
    summary:'A 56-second introduction', art:'/art/intro.jpg', alt:'My work in machine learning. A portrait of Huayuan Song, Senior Data Scientist.'},
  {route:'/notes/',title:'Field notes',accent:'notes',kind:'Field notes',area:'Selected writing',
    summary:'How I choose models, test assumptions and handle failures.',art:'collection',alt:'Field notes by Huayuan Song, with a ranking chart, a storybook fox and offshore wind turbines.'},
  ...notes.map(n=>({
    route:'/notes/'+n.slug+'/',title:n.title,accent:accents[n.slug],area:n.area,kind:'Field note' as const,
    art:artFor(n.slug,n.image),summary:n.interactive?'Interactive':'',alt:n.title+' '+descriptions[n.slug]
  })),
  ...projects.map(p=>({
    route:'/work/'+p.id+'/',title:p.title,accent:accents[p.id],area:p.area,kind:'Case study' as const,
    art:artFor(p.id,p.image),summary:p.id==='open-current'?'How well can I predict two days of Danish power on a CPU?':p.question,alt:p.title+'. '+descriptions[p.id]
  }))
];
export const sharePath=(route:string)=>'/share/'+(route.split('/').filter(Boolean).join('-')||'home')+'.jpg';
export function shareFor(route:string){
  const card=shares.find(s=>s.route===route);
  if(!card)throw new Error('Missing social card for '+route);
  return card;
}
