# Prince George Outdoor Ice Oval

Source for the [Prince George Oval website preview](https://projects.1stform.ca/pg-oval/), built with Astro.

This `source` branch holds the editable project. The `main` branch holds only the built pages that GitHub Pages serves, so keep the two apart.

## Run locally

Use Node 24. Run `npm ci`, then `npm run dev`, and open the address Astro prints.

The design follows one striped lane. On the home page it starts as plain ice around the notice, warms through peach and orange as it runs down beside the hours and prices, and ends dark red as the last letter of the word oval. The five colours of each band, by day and night, are the `--lane-` lines in global.css. Inside pages carry the same lane around their photo. Headings use Besley and text uses Overpass, both served from `public/fonts`. The colours that are not in the brand palette sit at the top of [global.css](src/styles/global.css). See [sources and photo credits](ARTWORK.md).

## Everyday updates

| To change | Edit |
| --- | --- |
| Weather closures and opening notices | Set `state` and the `updated` date in the first block of [oval.ts](src/data/oval.ts), then rebuild. The states are waiting, making, open, check, thaw, snow, event and over. The headline, message, colours and drawing follow on the home, visit and hours pages. |
| Prices, timetable, membership links, social accounts | [oval.ts](src/data/oval.ts). The weekly chart and today’s hours are drawn from `schedule`. Check the Wednesday maintenance text in [hours.astro](src/components/pages/hours.astro) and weekend rental copy when hours change. |
| Homepage text and photos | [index.astro](src/pages/index.astro) |
| What the site says hour by hour while open | [clock.ts](src/lib/clock.ts). It reads `schedule`, so a change of hours needs no change here. |
| Days open and hours in past winters | [history.ts](src/data/history.ts). Add a line each spring from the President’s report. |
| The track plan, lane and trees | [Track.astro](src/components/Track.astro) and [track.ts](src/lib/track.ts) |
| Events or membership season | [events.astro](src/components/pages/events.astro), [membership.astro](src/components/pages/membership.astro) and the season, prices and external links in [oval.ts](src/data/oval.ts) |
| Page text, titles and navigation | [Page bodies](src/components/pages/), [site.ts](src/lib/site.ts) and [Header.astro](src/components/Header.astro) |
| Redirects and sitemap | [routes.mjs](scripts/routes.mjs) and [Astro config](astro.config.mjs) |

After an edit, rebuild, review and redeploy the static files. The ice notice is a dated editorial update. The site never declares the track open by itself. Once the crew posts `open`, the notice follows the weekly hours: opening soon, open, long blades, club practice, crew on the ice, last laps and closed for the night. Notices that depend on the day show their age after three days and send visitors to Facebook. The calculator compares cash or online admission to one pass and excludes rentals. It stores no visitor information.

To see every notice, run `npm run build:states`, then `python3 -m http.server 4338 --directory .work/states` and open http://localhost:4338/. The index links to each posted notice and to nine moments in the week while open.

## Check and publish

- `npm run check` checks types.
- `npm run build:pages` writes the preview to `dist-pages/pg-oval/`. Publish only the contents of that folder, including `.nojekyll`, to the root of `main`.
- `npm run build` writes the version for the Society’s own domain to `dist/`. It needs local copies of the four Society documents in `public/documents/`, which are not in this repository. Download them from the [Society records page](https://www.pgoval.ca/outdoor-ice-oval-society.html) and the Chill the Oval page.
- `npm test` needs those documents too. Run `npx playwright install chromium firefox webkit` once first.

The brand kit, its scripts and the review images are kept elsewhere. The `brand` and `package` commands do not work from this branch alone.

The photos and logo belong to their owners and are not licensed for reuse.
