# Huayuan Song

[Portfolio and field notes](https://huayuansong.github.io/) · Copenhagen, Denmark

A static Astro site with nine project case studies and five field notes. The homepage lets readers inspect a two-day power forecast, rotate a labeled dental scan, trace migration routes, turn a storybook’s pages and explore an archived prediction interval.

Each case study has a diagram and an example readers can try. The Open Current page includes a weather ablation, 18 sets of ensemble weights and measured CPU worker timings.

## Local development

Use Node.js 26 and npm.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Pushes to `main` run type checks and build the site with GitHub Actions. Only `dist/` goes to GitHub Pages. Fonts, figures and videos are served locally. The video player requests an MP4 only after someone selects it.

To run the optional browser checks, install Python Playwright, start a preview and point the script at it. Use a Chrome installation with H.264 playback.

```sh
BROWSER_CHANNEL=chrome python3 scripts/smoke.py http://127.0.0.1:4321
```

## The forecasting exercise and link previews

- `/notes/would-you-ship-it/` replays the October 2026 decision. Ten candidates cover six forecasting tasks. Single-model mode excludes the ensemble and any original model that was itself a blend. The advice uses development errors and recorded CPU timings. October is scored separately. Each pick stays in the browser.
- `python3 scripts/decision.py` extracts the published development scores, October test scores and CPU measurements from a sibling Open Current checkout at `44fb4ba`. It checks the original saved selection against the evaluation log. The build reads the resulting snapshot from `src/data/decision.json`.
- Social images live in `public/share/`. Run `BROWSER_CHANNEL=chrome python3 scripts/social.py http://127.0.0.1:4321` against the Astro development server to regenerate them. The generator uses Python Playwright, the site’s fonts, original illustrations and project art.
- Visit `/share-previews/` on that local server to review the images. The gallery and rendering page are development routes only. The static build includes the 1200 × 630 JPEGs and page-specific Open Graph metadata.

## Editing

- Add a note in `src/pages/notes/` and list it in `src/data/work.ts`. The homepage features the first three distinct projects in that list.
- Project listings, video filenames and career entries live in `src/data/work.ts`. Each project ID also has an entry in `src/data/cases.ts`. The route template is `src/pages/work/[id].astro`. The interactive figures live in `src/components/labs/`.
- Data figures use checked-in snapshots. Neither the build nor the reader’s browser needs to access a model, API or private data. The December charts are historical.
- `scripts/snapshot.py` documents the data transformations. To reproduce them, keep the linked project snapshots alongside this repo and pass the archived 31 December 2026 Open Current forecast-state gzip as the first argument. The public state file rolls forward. Keep the existing extracts for the articles when newer observations appear.
- `python3 scripts/archive.py /path/to/forecast-state.json.gz` uses that same historical archive and the sibling checkouts `open-current` and `findsong` for the worker statistics, forecast issue, weights, weather comparison and nearest neighbors. `node scripts/season.mjs` uses the sibling `salmon-lab` checkout for the default and +2 °C scenarios. These are one-time extraction scripts. Normal builds use the stored results.
- Run `node scripts/illustrate.mjs` to redraw the wind, route and range covers.

## Data and media credits

- The 30-day power plot is adapted from [Energinet](https://www.energidataservice.dk/) via [Open Current](https://github.com/HuayuanSong/open-current/tree/44fb4ba), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The two bidding zones are summed, then rounded to MW. Times refer to the beginning of each UTC hour from 1 through 30 December 2026. Missing observations remain missing.
- The interactive forecast and intervals use the original 17 December 2026 issue for western and eastern Denmark. Here the timestamp is the **end** of the hour. The 699 timing records describe saved forecasts only. The site does not contact the live forecasting service.
- Model comparisons use [the October experiment](https://github.com/HuayuanSong/open-current/tree/44fb4ba/research/forecasting/v2), [the wind update](https://github.com/HuayuanSong/open-current/tree/44fb4ba/research/forecasting/fresh_wind) and [the December review](https://huayuansong.github.io/open-current/data/wind-model-review.json). See [full data and model credits](https://github.com/HuayuanSong/open-current#attribution-and-licences).
- Domestic moves © [Statistics Denmark, FLY66](https://www.statbank.dk/FLY66), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The routes and Louvain groups are based on [Denmark in Motion](https://github.com/HuayuanSong/denmark-in-motion/tree/c2a7f55). © EuroGeographics for the administrative boundaries, distributed by Eurostat GISCO, LAU 2024. The geometry is subject to [separate non-commercial terms](https://github.com/HuayuanSong/denmark-in-motion#sources-and-licences).
- The dental viewer uses 41 rendered angles with and without reference colors from an annotated [3DTeethSeg’22](https://arxiv.org/abs/2305.18277) sample from [TeethSegFront](https://github.com/HuayuanSong/TeethSegFront).
- The song comparison uses the [FindYourSong](https://github.com/HuayuanSong/findsong) snapshot of the [Spotify and Genius Track Dataset](https://www.kaggle.com/datasets/saurabhshahane/spotgen-music-dataset). The pizza, poem and narration duration examples come from the corresponding demo runs.
- StoryCut photography by Ahmet AZAKLI, Dave Meckler, Lennart Zellmer and Cenk Batuhan Özaltun. [Individual images and credits](https://github.com/HuayuanSong/storycut/blob/main/docs/morning-in-copenhagen.md). FindYourSong displays album artwork within its interface.
- The saved four-page example includes the original generated narration. Audio is requested after the reader presses play. The fox illustrations come from [Storybell](https://github.com/HuayuanSong/storybell). The project videos are the existing demos from the linked repositories. The portfolio reel has an original instrumental soundtrack generated with Sound.
- DM Sans, Instrument Serif and IBM Plex Mono are self-hosted through Fontsource under the SIL Open Font License.
