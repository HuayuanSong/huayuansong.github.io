import snapshot from '../data/decision.json';
import {assess,describe,details,eligible,labelFor,originalBlend,rank,timing,type Family,type Task} from '../data/decision';

const root=document.querySelector<HTMLElement>('#decision')!;
const select=root.querySelector('select')!;
const single=root.querySelector<HTMLInputElement>('#single')!;
const heading=root.querySelector<HTMLElement>('#step')!;
const form=root.querySelector('form')!;
const candidates=form.querySelector<HTMLElement>('.candidates')!;
const submit=form.querySelector<HTMLButtonElement>('[type=submit]')!;
const hint=form.querySelector<HTMLElement>('.hint')!;
const result=root.querySelector<HTMLElement>('.reveal')!;
const reasoning=document.querySelector<HTMLDetailsElement>('#reasoning')!;
const task=()=>select.value as Task;
const chart=result.querySelector('svg')!;
const traces=Array.from(chart.querySelectorAll('path'));
const choices=new Map(Array.from(candidates.querySelectorAll('input'),input=>[input.value as Family,input]));

function moveToStart(){
  heading.focus({preventScroll:true});
  if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
}

function selection(){
  const name=new FormData(form).get('model') as Family;
  return choices.has(name) && eligible(task(),name,single.checked) ? name : undefined;
}

function updateHint(){
  const name=selection();
  hint.textContent=name ? describe(task(),name) : 'Select a model to see how it works.';
  submit.disabled=!name;
}

function prepare(preserve=false){
  const key=task();
  const scores=snapshot.tasks[key].scores;
  const order=rank(key,'dev');
  const max=scores[order[order.length-1]].dev;
  let count=0;
  for(const name of order){
    const radio=choices.get(name)!;
    const row=radio.closest('label')!;
    const allowed=eligible(key,name,single.checked);
    row.hidden=radio.disabled=!allowed;
    if(!preserve || !allowed)radio.checked=false;
    if(allowed)count++;
    const label=labelFor(key,name);
    const error=scores[name].dev.toFixed(2);
    const {fit,warm}=timing(name);
    radio.setAttribute('aria-label',label+', validation error '+error+' MW, fit '+(fit==='—'?'untimed':fit)+', warm run '+(warm==='—'?'untimed':warm));
    row.querySelector('.name')!.textContent=label;
    row.querySelector('b')!.textContent=error;
    row.querySelector('i')!.style.width=(scores[name].dev/max*100)+'%';
    if(!preserve)candidates.append(row);
  }
  form.querySelector('#scope')!.textContent=count+' candidates · '+(single.checked?'No blends':'Blends allowed');
  form.querySelector('#rule')!.textContent=single.checked
    ? (originalBlend(key)?'I’ve left out both the ensemble and the original forecast, which combined a tree and a neural network.':'I’ve left out the ensemble. The original forecast here used one model, so you can still choose it.')
    : 'The ensemble runs three workers in two Python environments. I fitted its weights on these same forecasts, which gives it an advantage here.';
  heading.textContent='Choose a model';
  form.hidden=false;
  result.hidden=true;
  updateHint();
}

function verdict(key:Task,pick:Family,best:Family,mine:Family){
  const {scores}=snapshot.tasks[key];
  const score=(m:Family)=>scores[m].test.toFixed(2);
  const gap=Math.abs(scores[mine].test-scores[pick].test).toFixed(2);
  const display=(m:Family)=>m==='ttm'?'Unscaled TinyTimeMixer':m==='ttm_scaled'?'Scaled TinyTimeMixer':labelFor(key,m);
  const pickText=pick===mine?'We both chose the ensemble. Its October error was '+score(pick)+' MW.':
    'You chose '+display(pick)+'. Its October error was '+score(pick)+' MW, '+gap+' MW '+
    (scores[pick].test<scores[mine].test?'below':'above')+' my ensemble’s '+score(mine)+' MW.';
  const group=single.checked?' among single models':'';
  const winner=best===pick?'Your model had the lowest error'+group+'.':
    (best===mine?'The ensemble':display(best))+' had the lowest error'+group+' at '+score(best)+' MW.';
  return pickText+' '+winner;
}

function compare(key:Task,pick:Family){
  const {scores,selected}=snapshot.tasks[key];
  const dev=rank(key,'dev',single.checked),test=rank(key,'test',single.checked);
  const mine=selected as Family;
  const feedback=assess(key,pick);
  result.querySelector('.judgment strong')!.textContent=feedback.heading;
  result.querySelector('.judgment p')!.textContent=feedback.text;
  result.querySelector('.verdict')!.textContent=verdict(key,pick,test[0],mine);

  const side=(period:'dev'|'test',order:Family[])=>{
    const col=result.querySelector(period==='dev'?'.before':'.after')!;
    col.replaceChildren();
    return order.map((name,i)=>{
      const button=document.createElement('button');
      const value=document.createElement('b');
      const label=document.createElement('span');
      value.textContent=scores[name][period].toFixed(2);
      label.textContent=labelFor(key,name);
      button.type='button';
      button.append(label,value);
      button.dataset.family=name;
      button.className=name===pick?'chosen':name===mine?'mine':'';
      const role=(name===pick?', your pick':'')+(name===mine?', my pick':'');
      button.setAttribute('aria-label',(period==='dev'?'Development':'October')+' rank '+(i+1)+', '+label.textContent+role+', '+value.textContent+' MW');
      button.onclick=()=>trace(name);
      col.append(button);
      return button;
    });
  };
  const labels=[...side('dev',dev),...side('test',test)];
  chart.setAttribute('viewBox','0 0 100 '+(dev.length*40));
  chart.replaceChildren(...traces.slice(0,dev.length));
  dev.forEach((name,i)=>{
    const y1=20+40*i,y2=20+40*test.indexOf(name);
    traces[i].setAttribute('d','M0 '+y1+' C48 '+y1+',52 '+y2+',100 '+y2);
  });
  function trace(name:Family){
    labels.forEach(button=>button.setAttribute('aria-pressed',String(name===button.dataset.family)));
    dev.forEach((model,i)=>{
      traces[i].setAttribute('class',model===pick?'chosen':model===mine?'mine':model===name?'traced':'');
    });
    for(const family of [mine,pick,name]){
      const index=dev.indexOf(family);
      if(index>=0) chart.append(traces[index]);
    }
    const message=labelFor(key,name)+' ranked #'+(dev.indexOf(name)+1)+' in development and #'+(test.indexOf(name)+1)+' in October.';
    result.querySelector('.inspect')!.textContent=message;
  }
  trace(pick);
  result.querySelector('[data-finding]')!.textContent=details[key];
}

// Reveal the target before the browser follows the link, without submitting a pick.
document.querySelector('a[href="#my-decision"]')!.addEventListener('click',()=>{reasoning.open=true});
if(location.hash==='#my-decision')reasoning.open=true;

single.onchange=()=>prepare(true);
candidates.onchange=updateHint;
form.onsubmit=event=>{
  event.preventDefault();
  const pick=selection();
  if(!pick)return;
  compare(task(),pick);
  form.hidden=true;
  result.hidden=false;
  reasoning.open=true;
  heading.textContent=single.checked?'October · Single models':'October results';
  moveToStart();
};
select.onchange=()=>prepare();
result.querySelector<HTMLButtonElement>('.reset')!.onclick=()=>{prepare();moveToStart()};
result.querySelector<HTMLButtonElement>('.another')!.onclick=()=>{
  select.selectedIndex=(select.selectedIndex+1)%select.options.length;
  prepare();
  moveToStart();
};
prepare();
