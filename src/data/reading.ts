import {notes, projects} from './work';

function note(slug:string) {
  const item=notes.find(n=>n.slug===slug);
  if(!item) throw new Error('Unknown field note '+slug);
  return {...item, href:'/notes/'+slug+'/', detail:(item.interactive?'Interactive · ':'')+item.minutes+' min read'};
}

function passage(project:string, section:string, title:string, summary:string, image?:string) {
  const item=projects.find(p=>p.id===project);
  if(!item) throw new Error('Unknown project '+project);
  return {area:item.title, href:'/work/'+project+'/#'+section, title, summary, image:image??item.image, detail:'Case study'};
}

export const topics=[
  {
    id:'reliability', label:'Reliability', question:'What slipped through my checks?',
    entries:[
      passage('open-current','incident','Why fresh readings never reached the map',
        'I asked for the same power readings twice in two seconds. A rate limit on the second request exposed a mistake in my recovery job.','requests.svg'),
      note('eight-extra-syllables'),
      note('the-red-jumper')
    ]
  },
  {
    id:'selection', label:'Model selection', question:'When is a more complex model worth it?',
    entries:[note('would-you-ship-it'),note('forecasting-on-a-cpu'),note('wind-forecast')]
  },
  {
    id:'hardware', label:'Hardware and deployment', question:'What can I run with the hardware I have?',
    entries:[
      passage('storybell','memory','Fitting the book in memory',
        'I can fit the illustrator on my Mac if I let it read the whole book before it draws a single page.','p3.webp'),
      passage('storycut','timing','How long does a 30-second script take to read?',
        'I check the narration on a CPU before animating a scene on a GPU. Try a script that’s eight seconds short.'),
      passage('open-current','workers','Timing three workers on GitHub Actions',
        'Chronos took 356 milliseconds on my Mac once loaded. What did I have to budget for a fresh process every half hour?','workers.svg')
    ]
  },
  {
    id:'measurement', label:'Modeling assumptions', question:'What does a single number hide?',
    entries:[note('missing-tooth'),note('one-weigh-in'),note('aarhus')]
  }
];

// Follow the reading order of the index, including relevant passages in case studies.
const readingOrder=topics.flatMap(t=>t.entries);
export function readNext(slug:string){
  const i=readingOrder.findIndex(item=>item.href==='/notes/'+slug+'/');
  if(i<0) throw new Error('Unlisted field note '+slug);
  return readingOrder[(i+1)%readingOrder.length];
}
