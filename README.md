# Huayuan Song

[Portfolio and field notes](https://huayuansong.github.io/) · Copenhagen, Denmark

This is a static Astro site. The homepage plots 30 days of Danish power readings and collects selected project demos. The notes let readers change the baseline in a forecasting experiment, compare two wind models, regroup Danish municipalities by age at move and inspect how a storybook character changes between pages.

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

## Editing

- Add a note in `src/pages/notes/` and list it in `src/data/work.ts`. The two Open Current posts link to each other.
- Project text, links, video filenames and career entries live in `src/data/work.ts`.
- Data figures use checked-in snapshots. Neither the build nor the reader’s browser needs to access a model, API or private data. The December charts are historical.
- `scripts/snapshot.py` documents the data transformations. To reproduce them, keep the linked project snapshots alongside this repo and pass the archived 31 December 2026 Open Current forecast-state gzip as the first argument. The public state file rolls forward. Keep the existing extracts for the articles when newer observations appear.
- Run `node scripts/illustrate.mjs` to redraw the wind, route and range covers.

## Data and media credits

- Power plot adapted from [Energinet](https://www.energidataservice.dk/) via [Open Current](https://github.com/HuayuanSong/open-current/tree/44fb4ba), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The two bidding zones are summed, then rounded to MW. Times refer to the beginning of each UTC hour from 1 through 30 December 2026. Missing observations remain missing.
- Model comparisons use [the October experiment](https://github.com/HuayuanSong/open-current/tree/44fb4ba/research/forecasting/v2), [the wind update](https://github.com/HuayuanSong/open-current/tree/44fb4ba/research/forecasting/fresh_wind) and [the December review](https://huayuansong.github.io/open-current/data/wind-model-review.json). See [full data and model credits](https://github.com/HuayuanSong/open-current#attribution-and-licences).
- Domestic moves © [Statistics Denmark, FLY66](https://www.statbank.dk/FLY66), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The routes and Louvain groups are based on [Denmark in Motion](https://github.com/HuayuanSong/denmark-in-motion/tree/c2a7f55). © EuroGeographics for the administrative boundaries, distributed by Eurostat GISCO, LAU 2024. The geometry is subject to [separate non-commercial terms](https://github.com/HuayuanSong/denmark-in-motion#sources-and-licences).
- The dental illustration uses an annotated [3DTeethSeg’22](https://arxiv.org/abs/2305.18277) sample from [TeethSegFront](https://github.com/HuayuanSong/TeethSegFront).
- StoryCut photography by Ahmet AZAKLI, Dave Meckler, Lennart Zellmer and Cenk Batuhan Özaltun. [Individual images and credits](https://github.com/HuayuanSong/storycut/blob/main/docs/morning-in-copenhagen.md). FindYourSong displays album artwork within its interface.
- The fox illustrations come from [Storybell](https://github.com/HuayuanSong/storybell). The project videos are the existing demos from the linked repositories. The portfolio reel has an original instrumental soundtrack generated with Sound.
- DM Sans, Instrument Serif and IBM Plex Mono are self-hosted through Fontsource under the SIL Open Font License.
