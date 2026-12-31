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
export const hints: Record<Family, string> = {
  frozen:'Keep the original forecast as it was. No new training run.',
  tree_control:'Refit LightGBM on newer data with exactly the original inputs.',
  ridge:'A linear model with a penalty on large coefficients. Cheap to refit.',
  lightgbm:'Boosted trees with extra features, including recent weather and generation together.',
  xgboost:'A second tree implementation, tuned against the same absolute-error objective.',
  chronos_zero:'Use the pretrained Chronos-2 model with local weather forecasts. No fine-tuning.',
  chronos:'Adapt Chronos-2 to Danish power data by training about 1.2 million parameters.',
  ttm:'TinyTimeMixer with 512 hours of history. Keep the backbone frozen and train the prediction head.',
  ttm_scaled:'The same TinyTimeMixer experiment with scaled inputs. The two versions were tuned separately.',
  blend:'Combine the candidates with different weights for hours 1–6, 7–24 and 25–48.'
};
export const details: Record<Task, string> = {
  DK2load:'Raw TinyTimeMixer jumped from sixth to first. If I’d dropped it because the scaled version looked better in development, I’d have missed the best October result here.',
  DK1wind:'Chronos-2 with LoRA climbed from eighth to second. It finished less than a megawatt behind the ensemble. I wouldn’t have guessed that from the summer scores.',
  DK1solar:'XGBoost finished fifth in development. It beat the ensemble in October by about one megawatt, averaged over day and night. A daylight-only test asks a different question.',
  DK2solar:'I could have stopped after refitting one tree. The gap between that tree and the ensemble was about a tenth of a megawatt. The refit took 13 seconds across all six series.',
  DK1load:'Ridge came second in October. It beat both of the tuned tree models, and its final fit across all six series took about a tenth of a second.',
  DK2wind:'The original forecast beat both versions of Chronos-2. Even with the local weather inputs, adapting the pretrained model was only a small improvement over leaving its weights alone.'
};

export function rank(key:Task, period:'dev'|'test') {
  const values=snapshot.tasks[key].scores;
  return (Object.keys(values) as Family[]).sort((a,b)=>values[a][period]-values[b][period]);
}

export function costNote(family:Family){
  if (family==='blend') return 'The ensemble needed three Python workers. I didn’t measure an isolated warm pass for the whole blend.';
  if (family==='frozen') return 'Keeping the old models would have cost me no refit. I didn’t time that mix separately.';
  if (family==='chronos_zero') return 'The zero-shot run needed no fine-tuning. I don’t have a separate warm timing for it.';
  const cost=snapshot.cost[family];
  return names[family]+' took '+cost.fitSeconds.toFixed(1)+' s to fit and '+cost.warmMs+' ms for a warm forecast across all six series.';
}
