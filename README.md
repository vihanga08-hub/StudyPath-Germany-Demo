# StudyPath Germany — Public portfolio demo

An independent,  educational planner intended to help Sri Lankan students research German bachelor's programmes, plan application deadlines, estimate grade ranges and study costs, and organise personal application progress.

This is a browser-only public demonstration of the frontend of the full-stack StudyPath Germany private project. It uses HTML, CSS, JavaScript, a bundled source-linked catalogue, and browser-local storage. There is no server or login in this demo. The original private project's TypeScript backend, database, live deadline-monitoring functions, and verification history are not published here. The public package excludes personal portraits, real individual grade examples, credentials, and private planner state.

## Run locally

Serve the folder using a static HTTP server, for example:

```sh
python -m http.server 8000
```

Open [http://localhost:8000](https://vihanga08-hub.github.io/StudyPath-Germany-Demo/). This site uses relative URLs and can be served from a GitHub Pages project subpath. Publish from the main branch root using GitHub Pages.

## Features

- Source-linked catalogue of 32 programme records (including two archived ones), search, filtering and comparison
- Smart university finder, indicative German grade calculation, fictional grade example, and EUR/LKR cost calculator
- University map, deadline calendar, calendar exports and browser-local reminders
- Scholarship sources, student roadmap and document checklist
- Browser-local shortlist, notes, stage tracking and progress reports
- English / Sinhala navigation and key interface labels, light/dark mode, responsive layout
- Read-only source catalogue with dated review snapshot

## Project background and limitations

The project was inspired by challenges in finding and organising German study information, including the December 2026 disruption to DAAD's information platforms. The original development and this public demonstration were learning work.

The catalogue snapshot was reviewed 25 December 2026. It is incomplete, not an official live database, and historical workbook estimates are explicitly labelled as unverified. A/L grade estimates, eligibility screens, cost examples and reminders are illustrative, not official admissions assessments or visa advice. Confirm all requirements with the relevant institution. No admission, scholarship or visa decision is guaranteed.

Do not enter passwords, passport numbers, financial details or other confidential information. Your local planning data is not sent to any database in this demonstration; it may be lost if browser storage is cleared. Calendar and report exports should be handled privately.

Sources include official university programme pages, [DAAD's December 2026 announcement](https://www.presseportal.de/pm/59097/6414769), [DAAD's interim website](https://www.daad-interim.de/), and [uni-assist](https://www.uni-assist.de/en/). Map geometry is Natural Earth public-domain Admin-1 data, generalized in QGIS. Icons are attributed in `assets/icons/LICENSE.txt`.

This site is not affiliated with or endorsed by DAAD, uni-assist, German universities or immigration authorities.
