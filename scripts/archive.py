"""Regenerate small public-data examples for the case studies, offline only."""
import csv
import gzip
import json
import statistics
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
lab = root.parent / 'open-current/research/forecasting'
out = root / 'src/data'


def write(name, data):
    (out / (name+'.json')).write_text(json.dumps(data, separators=(',', ':'), allow_nan=False)+'\n')


def extract(statefile):
    with gzip.open(statefile) as file:
        state = json.load(file)
    runs = state['forecasts']
    chosen = next(z for z in runs if z['origin'].startswith('2026-12-17T12'))
    obs = {(r['time'], r['area']): r for r in state['hourly']}
    assert len({z['origin'] for z in runs}) == len(runs) == 699
    assert {z['modelVersion'] for z in runs} == {'ensemble-v2-2026-10-27'}
    workers = {}
    for family in ['trees', 'neural', 'ttm']:
        timings = [w for run in runs for w in run['runtime'] if w['worker'] == family]
        assert len(timings) == len(runs)
        seconds = [w['seconds'] for w in timings]
        workers[family] = dict(median=round(statistics.median(seconds),2),
                               p95=round(statistics.quantiles(seconds,n=100,method='inclusive')[94],2),
                               rss=round(statistics.median(w['peakRssBytes'] for w in timings) / 1e6))
    summary = dict(workers=workers, count=len(runs), start=runs[0]['issuedAt'], end=runs[-1]['issuedAt'])
    write('workers', summary)
    def rounded(values):
        assert len(values)==48
        return [round(x,2) for x in values]
    data={}
    for area in ('DK1', 'DK2'):
        for target in ('wind', 'load'):
            r=chosen['ranges']['areas'][area][target]
            observed = [obs[t,area][target] for t in chosen['times']]
            assert all(x is not None for x in observed)
            data[area+target] = dict(forecast=rounded(chosen['areas'][area][target]), actual=rounded(observed),
                                     lower=rounded(r['lower']), upper=rounded(r['upper']))
    write('issue',dict(data=data, times=chosen['times'],issued=chosen['issuedAt'], version=chosen['modelVersion']))


def analysis():
    policy = json.loads((lab/'v2/final_selection.json').read_text())
    weights,score,ablate = {}, {}, {}
    for entry in policy['selection']:
        label=entry['area']+entry['target']
        assert entry['selected']=='blend'
        assert all(abs(sum(w)-1)<1e-6 for w in entry['weights'])
        weights[label]=[[round(x,6) for x in w] for w in entry['weights']]
    for r in csv.DictReader((lab/'v2/lead_metrics.csv').open()):
        if r['family'] in policy['families']+['blend']:
            label=r['area']+r['target']
            score.setdefault(label,{}).setdefault(r['family'],{})[r['lead_start']]=round(float(r['mae_mw']),2)
    for r in csv.DictReader((lab/'metrics.csv').open()):
        if r['split']=='test' and r['slice']=='all' and r['horizon']=='1–48' and r['model'] in ['lightgbm','lightgbm_no_weather']:
            ablate.setdefault(r['area']+r['target'],{})[r['model']]=float(r['mae_mw'])
    assert len(ablate)==6
    write('experiment',dict(families=policy['families'],weights=weights,score=score,ablate=ablate))


def songs():
    csv.field_size_limit(4_000_000)
    columns=['acousticness','danceability','energy','instrumentalness','liveness','speechiness','valence','tempo']
    rows={}
    with (root.parent/'findsong/data/clean_data.csv').open() as f:
        for record in csv.DictReader(f):
            if record['id'] not in rows:
                rows[record['id']]=[record['name'],record['artists_name'],[float(record[k]) for k in columns]]
    assert len(rows)==10675
    tracks=list(rows.values())
    start=next(t for t in tracks if t[0]=='Somebody Else' and t[1]=='The 1975')
    deviation=[statistics.pstdev(t[2][k] for t in tracks) for k in range(8)]
    def nearest(standard):
        def distance(t):
            return sum(((x-y)/(s if standard else 1))**2 for x,y,s in zip(start[2],t[2],deviation))**0.5
        ranked=sorted((t for t in tracks if t[:2]!=start[:2]),key=distance)
        return [dict(name=t[0], artist=t[1], bpm=t[2][-1], distance=round(distance(t),3)) for t in ranked[:4]]
    write('neighbors',dict(raw=nearest(False), scaled=nearest(True),tempo=start[2][-1]))


if __name__=='__main__':
    extract(Path(sys.argv[1]))
    analysis()
    songs()
