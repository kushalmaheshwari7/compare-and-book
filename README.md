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

## Live fares on an iPhone

`scriptable.js` runs in the free [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) app. It opens the page, and when a trip is chosen it loads Uber, Ola and Rapido's public fare page in hidden web windows on the phone, reads the fares shown to the signed-in user, and lists them on the page. Careem needs the trip typed on its own site. It never sees passwords, clicks or books, and stops at human checks. `laptop/read.js` holds the reader; `scriptable.js` and `live-fares.user.js` carry the same copy.

Places missing from the search can be pasted as a Google Maps or Apple Maps link. Short links are followed by the script on the phone, which passes the full link back to the page.

`groceries.html` compares one item across Blinkit, Zepto, Instamart, BigBasket, DMart, JioMart and Flipkart Minutes. The script opens each store search once in the user's own session and passes back the text of the product cards. The page matches items by name and pack size. It was built against stand-in pages, not the real stores.

The other way uses Safari alone. `live-fares.user.js` runs in Safari through the free [Userscripts](https://github.com/quoid/userscripts) app. “Get live fares” on the page opens Uber, Ola and Rapido (Uber and Careem in Dubai) one after another, reads the fares they show you, and returns to the page with them. Setup steps are on the page. It only acts while a search you started is running, and it never clicks, books or sees passwords.

## Live fares on a laptop

`laptop/` is a Chrome extension with its own page. You enter a trip once; it opens Uber, Ola and Rapido (Uber and Careem in Dubai) in your own Chrome, reads the fares those sites show you, and lists them cheapest first.

1. Download this repository as a ZIP and unzip it.
2. In Chrome, open `chrome://extensions` and turn on Developer mode.
3. Choose Load unpacked and select the `laptop` folder.
4. Sign in to m.uber.com, book.olacabs.com and m.rapido.bike yourself, then click the extension's icon.

It never sees passwords, and never clicks, types or books on those sites. Each search opens each site once. If a site asks for a human check, it stops. The sites' own terms apply to your account.
