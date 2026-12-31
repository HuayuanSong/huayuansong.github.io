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
  tree_control:'Refit LightGBM on newer data with exactly the original inputs.',
  ridge:'A linear model with a penalty on large coefficients. Cheap to refit.',
  lightgbm:'Boosted trees with extra features, including recent weather and generation together.',
  xgboost:'A second tree implementation, tuned against the same absolute-error objective.',
  chronos_zero:'Use the pretrained Chronos-2 model with local weather forecasts. No fine-tuning.',
  chronos:'Adapt Chronos-2 to Danish power data by training about 1.2 million parameters.',
  ttm:'TinyTimeMixer with 512 hours of history. Keep the backbone frozen and train the prediction head.',
  ttm_scaled:'The same TinyTimeMixer experiment with scaled inputs. The two versions were tuned separately.',
  blend:'I ran three workers in two Python environments. Their forecasts get different weights for hours 1–6, 7–24 and 25–48.'
};
export const details: Record<Task, string> = {
  DK2load:'In June through September, scaling the inputs helped TinyTimeMixer predict eastern demand. In October the unscaled version beat every other candidate.',
  DK1wind:'Chronos-2 with LoRA had the lowest October error of any single model for western wind. It finished less than a megawatt behind the ensemble. I wouldn’t have guessed that from the summer scores.',
  DK1solar:'Four candidates beat XGBoost in development. It beat the ensemble in October by about one megawatt, averaged over day and night. A daylight-only test asks a different question.',
  DK2solar:'I could have stopped after refitting one tree. The gap between that tree and the ensemble was about a tenth of a megawatt. The refit took 13 seconds across all six series.',
  DK1load:'Ridge took a tenth of a second to fit across all six series. In October it beat both tuned tree models on western demand. Only the ensemble did better.',
  DK2wind:'The original forecast beat both versions of Chronos-2. Even with the local weather inputs, adapting the pretrained model was only a small improvement over leaving its weights alone.'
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
    heading:'A case for the extra work',
    text:'The ensemble led '+labelFor(key,best)+' by '+delta(pick,best)+' on the data used to fit its weights. I was willing to maintain three workers for a chance at that gain. I couldn’t assume it would carry over to October.'
  };
  if(pick==='frozen')return {
    heading:'What keeping the old forecast buys you',
    text:(pick===best?'It already had the lowest validation error of any single model.':
      'Keeping it meant accepting '+delta(pick,best)+' more validation error than '+labelFor(key,best)+'.')+
      ' You avoid a new fit and a model rollout. I didn’t measure its warm runtime separately.'
  };
  if(pick==='chronos_zero')return {
    heading:'A shortcut for training',
    text:'Skipping fine-tuning saves the '+timing('chronos').fit+' I spent adapting Chronos-2. The trade-off was '+delta('chronos',pick)+' more validation error. I didn’t time the zero-shot pass separately, so I can’t claim a speedup at prediction time.'
  };

  const cost=snapshot.cost[pick];
  const rival=measuredModels.find(m=>dev(m)<dev(pick) &&
    snapshot.cost[m].fitSeconds<=cost.fitSeconds && snapshot.cost[m].warmMs<=cost.warmMs);
  if(rival){
    const c=timing(rival);
    return {
      heading:'Why I’d have tried '+names[rival]+' first',
      text:'Its validation error was '+delta(rival,pick)+' lower than your pick’s. Its final fit took '+c.fit+' versus '+timing(pick).fit+
        (cost.warmMs===snapshot.cost[rival].warmMs?', with the same '+c.warm+' warm time.':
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
      heading:'A strong choice on accuracy',
      text:names[pick]+' had the lowest validation error of the seven models I timed. '+tradeoff
    };
  }
  return {
    heading:'A case for a faster refit',
    text:'Your validation error was '+delta(pick,leader)+' higher than '+names[leader]+'’s. Fitting took '+
      timing(pick).fit+' instead of '+timing(leader).fit+'. '+
      (cost.warmMs===snapshot.cost[leader].warmMs?'Both produced a warm forecast in '+timing(pick).warm+'.':
        'I’d weigh that saving more heavily than the difference between '+timing(pick).warm+' and '+timing(leader).warm+' every half hour.')
  };
}
