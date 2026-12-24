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

### CARTO Basemaps (map background)
- Dark map tiles, displayed with Leaflet
- Requires a free API key: see [Refreshing the map API key](#refreshing-the-map-api-key)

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
Leaflet map → Marker / info panel
      ↓
(optional) OpenFarm API → Crop description + image
```

### Key Flow
1. On page load, get user's GPS coordinates via `navigator.geolocation`
2. As location updates (road trip mode), query CropScape for crop at current coords
3. Also query a bounding box around current location to show nearby crops
4. Render results as map markers or a color-coded overlay on the map
5. Tap a marker to see crop name, description, and fun facts

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Map | Leaflet + CARTO Basemaps | Free API key required for map tiles |
| Crop data | USDA CropScape REST API | Free, no auth |
| Enrichment | OpenFarm API | Free, no auth |
| Frontend | Vanilla JS + HTML | Single-file to start; can grow into React |
| Hosting | GitHub Pages / Netlify | Static site, no backend needed |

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
- A free CARTO Basemaps API key: see [Refreshing the map API key](#refreshing-the-map-api-key)
- A modern browser with geolocation support

### Running locally
```bash
python3 server.py
```
Then open http://localhost:3000. Crop lookups go through this server, so opening `src/index.html` directly won't work.

### Refreshing the map API key

The map background is the only part of the app that needs a key. Crop data (USDA CropScape and California DWR) doesn't use one.

**When to do this:** the map shows "API KEY REQUIRED", or you want to replace the current key.

1. Go to https://carto.com/basemaps/apikey and click **Request a key**. It's free for non-commercial use up to 5 million requests a month, and arrives by email. If you already have a key, sign in from the same page to manage it.
2. In `src/index.html`, search for `basemaps.cartocdn.com`.
3. Put your key at the end of that address, after `.png?key=`. If a key is already there, replace it:
   ```
   https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=YOUR_KEY
   ```
4. Run the app locally and hard refresh (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows). The "API KEY REQUIRED" text should be gone.
5. Commit and push the change, then redeploy the site if it doesn't deploy automatically:
   ```bash
   git add src/index.html
   git commit -m "Refresh CARTO map API key"
   git push
   ```
6. Once the live site works, delete the old key, if there was one, from the CARTO dashboard.

The key is visible to anyone who views the page source or this repo. That's normal for browser maps, but use the CARTO dashboard to add restrictions to it. If you limit it to certain websites, include both the live site and `localhost`.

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
| 61 | Fallow/Idle Cropland |
| 66 | Cherries |
| 67 | Peaches |
| 68 | Apples |
| 69 | Grapes |
| 72 | Almonds |
| 75 | Pecans |
| 77 | Potatoes |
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
