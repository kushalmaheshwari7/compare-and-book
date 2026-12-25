# Compare and book

A single-page tool that lists cab options with estimated fares and published offer codes, and compares food delivery totals and restaurant discounts.

- `index.html` is the whole app. It has no build step and no server.
- `codes.json` holds the offer codes. `updated` is the date they were last searched.
- `places-dubai.json` and `places-mumbai.json` hold the restaurants and places shown while typing. They are © OpenStreetMap contributors, under the [ODbL](https://opendatacommons.org/licenses/odbl/).
- Road distances and toll gates on the route come from the public OSRM server. Places missing from the lists are searched on Photon, then Nominatim.
- Fares are estimates from published rates, not live quotes. Codes are published ones and are not tested.

This project is not connected with any of the companies it names.
