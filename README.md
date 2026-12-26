# 🌾 Farm Road Trip

> An interactive map that shows what crops are being grown around you as you drive through the US.

## What It Does

Point your phone at any road in America and see a live overlay of what's growing in the surrounding fields — corn, soybeans, almonds, vineyards, wheat, and 100+ other crop types — powered by USDA satellite data.

---

## Data Sources

### USDA Cropland Data Layer (CDL) via CropScape
- **What it is:** Annual, satellite-derived crop map of the entire continental US
- **Resolution:** 10 meters (as of 2024)
- **Coverage:** 100+ crop types, updated every year
- **API:** Free, no auth key required
- **Docs:** https://nassgeodata.gmu.edu/CropScape/devhelp/help.html

Query example (returns crop type at a lat/lng):
```
GET https://nassgeodata.gmu.edu/axis2/services/CDLService/GetCDLValue?year=2025&x=-93.5&y=41.8
```

### California DWR Statewide Crop Mapping
- **What it is:** Field-by-field crop map of California, used there ahead of the CDL
- **Year:** 2024 (provisional). The service URL is in `netlify/functions/dwr.js` and `server.py`
- **Codes:** [DWR's Standard Land Use Legend](https://data.cnra.ca.gov/dataset/statewide-crop-mapping)
- **Mixed classes:** where DWR only names a group, such as miscellaneous field crops, the app shows the CDL's crop if it belongs to that group
- **API:** Free, no auth key required

### CARTO Basemaps (map background)
- Dark vector map, displayed with MapLibre GL JS. Vector maps keep labels upright when the map rotates.
- Uses a free API key: see [API keys](#api-keys)

### OpenFarm API (optional enrichment)
- Crop descriptions, growing info, images
- https://openfarm.cc/api/v1/crops?q={crop_name}

---

## Architecture

```
Browser (GPS) → Current lat/lng
      ↓
CropScape REST API → Crop type at location
      ↓
Crop name + code
      ↓
MapLibre map → Marker / info panel
      ↓
(optional) OpenFarm API → Crop description + image
```

### Key Flow
1. On page load, ask for location permission (if not already decided) and center on the user, same as tapping the 📍 button. If location is denied or unavailable, the map stays on the US overview
2. As location updates (road trip mode), query CropScape for crop at current coords
3. Also query a bounding box around current location to show nearby crops
4. Render results as map markers or a color-coded overlay on the map
5. Tap a marker to see crop name, description, and fun facts

### Map direction
In road trip mode the map turns so your direction of travel points up, using the heading from GPS. GPS has no direction when you're stopped, so the map holds the last one. The compass button switches between direction up and north up. Outside road trip mode, it points the map north.

### Nearby crop callouts
In road trip mode the app looks 75 m to the left and right of your direction of travel, then 200 m if there's no crop closer. It shows what it finds at the top of the map and says it aloud when a side changes, for example "Corn on your left, Soybeans on your right". The speaker button mutes the voice. Callouts start once GPS reports a direction, so not while you're stopped at the start.

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Map | MapLibre GL JS + CARTO Basemaps | Free API key, see [API keys](#api-keys) |
| Crop data | USDA CropScape REST API | Free, no auth |
| Enrichment | OpenFarm API | Free, no auth |
| Frontend | Vanilla JS + HTML | Single-file to start; can grow into React |
| Hosting | [Netlify](https://app.netlify.com) | Static site plus Netlify Functions for crop lookups and config |

---

## Project Structure

```
farm-road-trip/
├── README.md
├── ISSUES.md
├── public/
│   └── icons/          # Crop emoji / SVG icons
├── src/
│   ├── index.html      # Main app entry point
│   ├── app.js          # Core app logic
│   ├── cropscape.js    # CropScape API client
│   ├── openfarm.js     # OpenFarm API client (optional)
│   └── crop-codes.js   # CDL crop code → name mapping
└── docs/
    └── cdl-crop-codes.md   # Reference: all 256 CDL crop codes
```

---

## Getting Started

### Prerequisites
- Python 3 (runs the local server)
- A free CARTO Basemaps API key: see [API keys](#api-keys)
- A modern browser with geolocation support

### Running locally
```bash
python3 server.py
```
Then open http://localhost:3000. Crop lookups go through this server, so opening `src/index.html` directly won't work.

### API keys

Keys are set as environment variables and never committed.

**The CARTO key is already set in Netlify** as `CARTO_API_KEY`, and that's the main copy. `.env` is only a local copy and isn't in Git, so a fresh clone won't have one. If `.env` is missing, copy the value from Netlify instead of requesting a new key.

This is every outside service the project uses or plans to use:

| Service | Used for | Key | Where to set it |
|---|---|---|---|
| CARTO Basemaps | Map background | `CARTO_API_KEY` | [Netlify](https://app.netlify.com) (live site), `.env` (local) |
| USDA CropScape | US crop data | None needed | n/a |
| California DWR | California crop data | None needed | n/a |
| OpenFarm | Crop descriptions (planned, not used yet) | None needed | n/a |

#### Refreshing the CARTO key

**When to do this:** the map background stops loading (or shows "API KEY REQUIRED"), or you want to replace the current key.

As of December 2026, CARTO's vector maps also load without a key, but CARTO says that may change. A working map therefore doesn't prove the key is set. To check, open `/config.js` on the site: `cartoApiKey` shouldn't be empty.

1. Go to https://carto.com/basemaps/apikey and click **Request a key**. It's free for non-commercial use up to 5 million requests a month, and arrives by email. If you already have a key, sign in from the same page to manage it.
2. **Live site:** in [Netlify](https://app.netlify.com), open the project's environment variables settings ([Netlify's guide](https://docs.netlify.com/build/environment-variables/get-started/)) and set `CARTO_API_KEY` to the new key. If you limit its scopes, include **Functions**. Then trigger a new deploy, because changes only take effect after one.
3. **Local:** if you don't have a `.env` file yet, run `cp .env.example .env`. Set `CARTO_API_KEY` in `.env` and restart `python3 server.py`.
4. Open `/config.js` to confirm it shows the new key, then reload the map. If the map doesn't load, hard refresh (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows).
5. Once the live site works, delete the old key, if there was one, from the CARTO dashboard.

This keeps the key out of the repo, but the browser still needs it to load the map, so visitors can find it. Use the [CARTO dashboard](https://dashboard.basemaps.carto.com) to limit it to the live site's address. CARTO requires a separate key for `localhost`, so once the live key is restricted, put a different key in `.env`.

#### Adding another key

- **If only the server needs it:** read it inside a Netlify function with `process.env`, and in `server.py` with `os.environ`. Don't add it to `/config.js`, which is public.
- **If the browser needs it:** add it to `netlify/functions/config.js` and to `serve_config()` in `server.py`.
- Either way, add it to `.env.example` and the table above.

---

## CDL Crop Codes (Key Examples)

| Code | Crop |
|---|---|
| 1 | Corn |
| 2 | Cotton |
| 3 | Rice |
| 4 | Sorghum |
| 5 | Soybeans |
| 6 | Sunflower |
| 21 | Barley |
| 22 | Durum Wheat |
| 23 | Spring Wheat |
| 24 | Winter Wheat |
| 27 | Rye |
| 28 | Oats |
| 36 | Alfalfa |
| 43 | Potatoes |
| 61 | Fallow/Idle Cropland |
| 66 | Cherries |
| 67 | Peaches |
| 68 | Apples |
| 69 | Grapes |
| 72 | Citrus |
| 74 | Pecans |
| 75 | Almonds |
| 76 | Walnuts |
| 77 | Pears |
| 204 | Pistachios |
| 211 | Olives |

Full code list: https://www.nass.usda.gov/Research_and_Science/Cropland/docs/cdl_codes_colors.xlsx

---

## Notes & Constraints

- CropScape API returns **raster pixel values** — you're querying a satellite image, not a farm registry. Accuracy is high (~85-95%) but not perfect.
- Data is updated **annually** (2025 CDL released Feb 2026). Not real-time.
- Urban/suburban areas return non-crop codes (open water, developed land, etc.) — handle gracefully.
- The API uses **EPSG:4326** (standard lat/lng) — pass coordinates directly.
- No CORS issues — CropScape supports cross-origin requests.
