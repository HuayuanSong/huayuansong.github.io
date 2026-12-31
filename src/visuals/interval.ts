import issue from '../data/issue.json';

export const labels={
  DK1load:'West Denmark · Demand',DK2load:'East Denmark · Demand',
  DK1wind:'West Denmark · Wind',DK2wind:'East Denmark · Wind'
};
export type Series=keyof typeof labels;
export const x=(i:number)=>Math.round(i*610/47)+15;
export const format=(mw:number)=>Math.round(mw).toLocaleString('en-US');
export const time=(i:number)=>issue.times[i].slice(8,10)+' Dec '+issue.times[i].slice(11,13)+' UTC';

export function plot(key:Series){
  const values=issue.data[key];
  const {lower,upper,forecast,actual}=values;
  const min=Math.min(...lower,...actual,...forecast);
  const max=Math.max(...upper,...actual,...forecast);
  const y=(v:number)=>Math.round(310-(v-min)*286/(max-min));
  const line=(data:number[])=>data.map((v,i)=>x(i)+','+y(v));
  const missed=actual.map((w,i)=>w<lower[i]||w>upper[i]);
  const count=missed.filter(Boolean).length;
  const first=missed.slice(0,24).filter(Boolean).length;
  return {
    ...values,y,missed,
    interval:[...line(upper),...line(lower).reverse()].join(' '),
    observed:line(actual).join(' '),expected:line(forecast).join(' '),
    summary:count+' of 48 outside',
    breakdown:'Hours inside the band · Day 1  '+(24-first)+'/24  ·  Day 2  '+(24-count+first)+'/24'
  };
}
