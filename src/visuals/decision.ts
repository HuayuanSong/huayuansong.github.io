import snapshot from '../data/decision.json';
import {costNote,details,hints,names,rank,type Family,type Task} from '../data/decision';

const root=document.querySelector<HTMLElement>('#decision')!;
const select=root.querySelector('select')!;
const heading=root.querySelector<HTMLElement>('#step')!;
const form=root.querySelector('form')!;
const candidates=form.querySelector<HTMLElement>('.candidates')!;
const submit=form.querySelector<HTMLButtonElement>('[type=submit]')!;
const hint=form.querySelector<HTMLElement>('.hint')!;
const result=root.querySelector<HTMLElement>('.reveal')!;
const article=document.querySelector<HTMLElement>('#after-pick')!;
const task=()=>select.value as Task;
const chart=result.querySelector('svg')!;
const traces=Array.from(chart.querySelectorAll('path'));
const choices=new Map(Array.from(form.querySelectorAll('input'),input=>[input.value as Family,input]));

function moveToStart(){
  heading.focus({preventScroll:true});
  if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
}

function prepare(){
  const scores=snapshot.tasks[task()].scores;
  const order=rank(task(),'dev');
  const max=scores[order[order.length-1]].dev;
  for(const name of order){
    const radio=choices.get(name)!;
    radio.checked=false;
    const row=radio.closest('label')!;
    row.querySelector('b')!.textContent=scores[name].dev.toFixed(2);
    row.querySelector('i')!.style.width=(scores[name].dev/max*100)+'%';
    candidates.append(row);
  }
  hint.textContent='Select a model to see how it works.';
  heading.textContent='Choose a model';
  submit.disabled=true;
  form.hidden=false;
  result.hidden=article.hidden=true;
}

function compare(key:Task,pick:Family){
  const {scores,selected}=snapshot.tasks[key];
  const dev=rank(key,'dev'),test=rank(key,'test');
  const score=(m:Family)=>scores[m].test.toFixed(2);
  const best=test[0],mine=selected as Family;
  const display=(family:Family)=>family==='ttm'?'Unscaled TinyTimeMixer':family==='ttm_scaled'?'Scaled TinyTimeMixer':names[family];
  const start='You chose '+display(pick)+'. ';
  const gap=Math.abs(scores[mine].test-scores[pick].test).toFixed(2);
  const difference=pick===mine?'I made the same call. We averaged '+score(pick)+' MW of error.':
    'I chose the ensemble. Your error was '+score(pick)+' MW, '+gap+' MW '+(scores[pick].test<scores[mine].test?'below':'above')+' mine.';
  const winner=best===pick?'Your pick had October’s lowest error.':(best===mine?'The ensemble':display(best))+' came first at '+score(best)+' MW.';
  result.querySelector('.verdict')!.textContent=start+difference+' '+winner;
  const side=(period:'dev'|'test',order:Family[])=>{
    const col=result.querySelector(period==='dev'?'.before':'.after')!;
    col.replaceChildren();
    return order.map((name,i)=>{
      const button=document.createElement('button');
      const value=document.createElement('b');
      const label=document.createElement('span');
      value.textContent=scores[name][period].toFixed(2);
      label.textContent=names[name];
      button.type='button';
      button.append(label,value);
      button.dataset.family=name;
      button.className=name===pick?'chosen':name===mine?'mine':'';
      const role=(name===pick?', your pick':'')+(name===mine?', my pick':'');
      button.setAttribute('aria-label',(period==='dev'?'Development':'October')+' rank '+(i+1)+', '+names[name]+role+', '+value.textContent+' MW');
      button.onclick=()=>trace(name);
      col.append(button);
      return button;
    });
  };
  const labels=[...side('dev',dev),...side('test',test)];
  dev.forEach((name,i)=>{
    const y1=20+40*i,y2=20+40*test.indexOf(name);
    traces[i].setAttribute('d','M0 '+y1+' C48 '+y1+',52 '+y2+',100 '+y2);
  });
  function trace(name:Family){
    labels.forEach(button=>button.setAttribute('aria-pressed',String(name===button.dataset.family)));
    traces.forEach((path,i)=>{
      const model=dev[i];
      path.setAttribute('class',model===pick?'chosen':model===mine?'mine':model===name?'traced':'');
    });
    for(const key of [mine,pick,name])chart.append(traces[dev.indexOf(key)]);
    const message=names[name]+' ranked #'+(dev.indexOf(name)+1)+' in development and #'+(test.indexOf(name)+1)+' in October.';
    result.querySelector('.inspect')!.textContent=message;
  }
  trace(pick);
  article.querySelector('[data-finding]')!.textContent=details[key];
  article.querySelector('[data-cost]')!.textContent=costNote(pick);
  article.querySelectorAll<HTMLElement>('[data-timing]').forEach(row=>row.classList.toggle('picked',row.dataset.timing===pick));
}

form.onchange=()=>{
  const selected=new FormData(form).get('model') as Family;
  hint.textContent=hints[selected];
  submit.disabled=false;
};
form.onsubmit=event=>{
  event.preventDefault();
  const pick=new FormData(form).get('model') as Family;
  if(!choices.has(pick))return;
  compare(task(),pick);
  form.hidden=true;
  result.hidden=article.hidden=false;
  heading.textContent='October results';
  moveToStart();
};
select.onchange=prepare;
result.querySelector<HTMLButtonElement>('.reset')!.onclick=()=>{prepare();moveToStart()};
result.querySelector<HTMLButtonElement>('.another')!.onclick=()=>{
  select.selectedIndex=(select.selectedIndex+1)%select.options.length;
  prepare();
  moveToStart();
};
prepare();
