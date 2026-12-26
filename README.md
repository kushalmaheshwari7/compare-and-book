# Compare and book

A single-page tool that lists cab options with estimated fares and published offer codes, and compares food delivery totals and restaurant discounts.

- `index.html` is the whole app. It has no build step and no server.
- `codes.json` holds the offer codes. `updated` is the date they were last searched.
- `places-dubai.json` and `places-mumbai.json` hold the restaurants and places shown while typing. They combine data © OpenStreetMap contributors, under the [ODbL](https://opendatacommons.org/licenses/odbl/), with © Overture Maps Foundation places (release 2026-12-16), under [CDLA-Permissive-2.0](https://cdla.dev/permissive-2-0/) and, for records from Foursquare, [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0), Copyright 2024 Foursquare Labs, Inc.
- Google Maps suggestions are optional. The key is typed into the page and kept in that browser only, never in this repository.
- `reader/` holds [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0 (Apache-2.0) and its English data. It reads fares from screenshots in the browser, without uploading them.
- Road distances and toll gates on the route come from the public OSRM server. Places missing from the lists are searched on Photon, then Nominatim.
- Fares are estimates from published rates, not live quotes. Codes are published ones and are not tested.

This project is not connected with any of the companies it names.
