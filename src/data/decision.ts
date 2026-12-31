import snapshot from './decision.json';

export type Task = keyof typeof snapshot.tasks;
export type Family = keyof typeof snapshot.tasks.DK1wind.scores;
export const names: Record<Family, string> = {
  frozen: 'Original model', tree_control: 'Refitted tree', ridge: 'Ridge',
  lightgbm: 'LightGBM', xgboost: 'XGBoost', chronos_zero: 'Chronos-2 · zero-shot',
  chronos: 'Chronos-2 · LoRA', ttm: 'TTM · raw', ttm_scaled: 'TTM · scaled',
  blend: 'Ensemble'
};
export const scenarios: Record<Task, string> = {
  DK2load:'East Denmark · Demand', DK1wind:'West Denmark · Wind',
  DK1solar:'West Denmark · Solar', DK2solar:'East Denmark · Solar',
  DK1load:'West Denmark · Demand', DK2wind:'East Denmark · Wind'
};
export const hints: Record<Exclude<Family, 'frozen'>, string> = {
  tree_control:'Refit LightGBM on newer data using the original input features.',
  ridge:'Ridge regression penalizes large coefficients. Refitting all six series took 0.1 seconds on my Mac.',
  lightgbm:'Boosted trees with additional features that relate recent weather to power generation.',
  xgboost:'A second boosted tree model, tuned to minimize the same absolute error as LightGBM.',
  chronos_zero:'Use the pretrained Chronos-2 model with local weather forecasts. No fine-tuning.',
  chronos:'Adapt Chronos-2 to Danish power data by training about 1.2 million parameters.',
  ttm:'TinyTimeMixer with 512 hours of history. Keep the backbone frozen and train the prediction head.',
  ttm_scaled:'TinyTimeMixer with scaled inputs. I tuned the two versions separately.',
  blend:'I ran three workers in two Python environments. Their forecasts get different weights for hours 1–6, 7–24 and 25–48.'
};
export const details: Record<Task, string> = {
  DK2load:'Scaling the inputs reduced TinyTimeMixer’s error for eastern demand from June through September. In October the unscaled version had the lowest error of all ten candidates.',
  DK1wind:'For western wind, Chronos-2 with LoRA rose from eighth place in development to second in October. Its error was less than a megawatt above the ensemble’s.',
  DK1solar:'XGBoost ranked fifth in development and first in October for western solar. Its average error was about one megawatt lower than the ensemble’s, including nighttime hours.',
  DK2solar:'For eastern solar, the ensemble reduced the refitted LightGBM model’s error by just 0.1 MW. The refit took 13 seconds across all six series.',
  DK1load:'For western demand, Ridge ranked seventh in development. Only the ensemble had a lower error in October.',
  DK2wind:'For eastern wind, fine-tuning Chronos-2 reduced its October error by about 2.6 MW. The original forecast still had a lower error than either version.'
};

type Timed = keyof typeof snapshot.cost;
const measured=(model:Family):model is Timed=>Object.hasOwn(snapshot.cost,model);

export function originalBlend(key:Task){
  return snapshot.tasks[key].original==='blend';
}

export function eligible(key:Task, name:Family, single:boolean) {
  return !single || (name!=='blend' && !(name==='frozen' && originalBlend(key)));
}

export function rank(key:Task, period:'dev'|'test', single=false) {
  const values=snapshot.tasks[key].scores;
  return (Object.keys(values) as Family[])
    .filter(name=>eligible(key,name,single))
    .sort((a,b)=>values[a][period]-values[b][period]);
}

export function labelFor(key:Task, name:Family) {
  if(name!=='frozen')return names[name];
  switch(snapshot.tasks[key].original){
    case 'blend': return 'Original blend';
    case 'lightgbm': return 'Original LightGBM';
    default: return 'Original Ridge';
  }
}

export function describe(key:Task, name:Family) {
  if(name!=='frozen')return hints[name];
  const old=originalBlend(key)?'a 50/50 mix of LightGBM and a neural network':labelFor(key,name).replace('Original ','');
  return 'Keep the earlier forecast, '+old+', with its existing weights.';
}

export function timing(name:Family) {
  if(measured(name)){
    const c=snapshot.cost[name];
    return {fit:c.fitSeconds.toFixed(1)+' s',warm:c.warmMs+' ms'};
  }
  return {fit:name==='blend'?'—':'None',warm:'—'};
}

// This assessment only uses the two development folds and the recorded Mac
// timings. A missing measurement must never win a comparison by acting as zero.
export function assess(key:Task, pick:Family) {
  const {scores}=snapshot.tasks[key];
  const dev=(m:Family)=>scores[m].dev;
  const delta=(a:Family,b:Family)=>Math.abs(dev(a)-dev(b)).toFixed(2)+' MW';
  const solo=rank(key,'dev',true);
  const measuredModels=solo.filter(measured);
  const leader=measuredModels[0];
  const best=solo[0];

  if(pick==='blend')return {
    heading:'What the ensemble gained in validation',
    text:'The ensemble’s error was '+delta(pick,best)+' lower than '+labelFor(key,best)+'’s on the data I used to fit the weights. Maintaining three workers seemed worthwhile to me, though I couldn’t assume the gain would carry over to October.'
  };
  if(pick==='frozen')return {
    heading:'Keeping the existing model',
    text:(pick===best?'It already had the lowest validation error of any single model.':
      'Its validation error was '+delta(pick,best)+' higher than that of '+labelFor(key,best)+'.')+
      ' Keeping it avoids retraining and deployment. I didn’t time its predictions separately.'
  };
  if(pick==='chronos_zero')return {
    heading:'Skipping fine-tuning',
    text:'Adapting Chronos-2 took '+timing('chronos').fit+' and reduced validation error by '+delta('chronos',pick)+'. The zero-shot model avoids that training cost. I didn’t time its predictions separately.'
  };

  const cost=snapshot.cost[pick];
  const rival=measuredModels.find(m=>dev(m)<dev(pick) &&
    snapshot.cost[m].fitSeconds<=cost.fitSeconds && snapshot.cost[m].warmMs<=cost.warmMs);
  if(rival){
    const c=timing(rival);
    return {
      heading:'Why I’d have tried '+names[rival]+' first',
      text:'Its validation error was '+delta(rival,pick)+' lower than your model’s. Training took '+c.fit+' versus '+timing(pick).fit+
        (cost.warmMs===snapshot.cost[rival].warmMs?', with both models taking '+c.warm+' once loaded.':
        ', and a warm forecast took '+c.warm+' versus '+timing(pick).warm+'.')
    };
  }
  if(pick===leader){
    const alternative=measuredModels.find(m=>snapshot.cost[m].fitSeconds<cost.fitSeconds);
    const tradeoff=alternative
      ? 'Compared with '+names[alternative]+', you cut validation error by '+delta(pick,alternative)+
        ' for '+(cost.fitSeconds-snapshot.cost[alternative].fitSeconds).toFixed(1)+' extra seconds per fit. You only pay that cost when you retrain.'
      : 'It also had the quickest fit.';
    return {
      heading:'Why I’d consider this model',
      text:names[pick]+' had the lowest validation error of the seven models I timed. '+tradeoff
    };
  }
  return {
    heading:'The trade-off for a faster refit',
    text:'Your validation error was '+delta(pick,leader)+' higher than '+names[leader]+'’s. Fitting took '+
      timing(pick).fit+' instead of '+timing(leader).fit+'. '+
      (cost.warmMs===snapshot.cost[leader].warmMs?'Both produced a warm forecast in '+timing(pick).warm+'.':
        'I’d weigh that saving more heavily than the difference between '+timing(pick).warm+' and '+timing(leader).warm+' every half hour.')
  };
}
