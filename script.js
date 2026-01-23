// Resort Storymap - Mapbox implementation (23 sections)
// Common style for all maps:
const COMMON_MAP_STYLE = 'mapbox://styles/midhunagsrt/cmknkihv1002001sdhxmmgsqh';

// Mapbox token
mapboxgl.accessToken = 'pk.eyJ1IjoibWlkaHVuYWdzcnQiLCJhIjoiY2xvZDltY29jMDRmeDJqbWxzMjA1bXo0dCJ9.Sl1qAid2pq6viD8pZUMIOw';

// EXTRA overlays from local GeoJSON files (toggle ON/OFF)
const EXTRA_GEOJSON = {
  boundary: 'data/Boche_boundary.geojson',
  poi: 'data/boche_POI.geojson',
  road: 'data/road.geojson',
  river: 'data/river.geojson'
};

const SECTIONS = [
  { sectionId: "section-01", mapId: "map-01", legendId: "legend-01", title: "Master Plan", tilesetId: "midhunagsrt.93gdauwk" },
  { sectionId: "section-02", mapId: "map-02", legendId: "legend-02", title: "Average_Wind_Speed_Layout", tilesetId: "midhunagsrt.digo73mr" },
  { sectionId: "section-03", mapId: "map-03", legendId: "legend-03", title: "Contour_Layout", tilesetId: "midhunagsrt.bnq42xt6" },
  { sectionId: "section-04", mapId: "map-04", legendId: "legend-04", title: "CS_Forest_layout", tilesetId: "midhunagsrt.0j16n4of" },
  { sectionId: "section-05", mapId: "map-05", legendId: "legend-05", title: "Fire_Exposure_Index", tilesetId: "midhunagsrt.5t5plgi7" },
  { sectionId: "section-06", mapId: "map-06", legendId: "legend-06", title: "Fire_Outbreak_Layout", tilesetId: "midhunagsrt.0ulvfqa4" },
  { sectionId: "section-07", mapId: "map-07", legendId: "legend-07", title: "Fire_Risk_Layout", tilesetId: "midhunagsrt.50qi6xo3" },
  { sectionId: "section-08", mapId: "map-08", legendId: "legend-08", title: "Flood_Drought_Layout", tilesetId: "midhunagsrt.35cgh5sg" },
  { sectionId: "section-09", mapId: "map-09", legendId: "legend-09", title: "Humidity", tilesetId: "midhunagsrt.97h7mf8t" },
  { sectionId: "section-10", mapId: "map-10", legendId: "legend-10", title: "Landslide_Layout", tilesetId: "midhunagsrt.73pn9tr7" },
  { sectionId: "section-11", mapId: "map-11", legendId: "legend-11", title: "LST_layout", tilesetId: "midhunagsrt.au6p1i2a" },
  { sectionId: "section-12", mapId: "map-12", legendId: "legend-12", title: "LULC", tilesetId: "midhunagsrt.93gdauwk" },
  { sectionId: "section-13", mapId: "map-13", legendId: "legend-13", title: "Pool_layout", tilesetId: "midhunagsrt.cbstqah7" },
  { sectionId: "section-14", mapId: "map-14", legendId: "legend-14", title: "Precipitation", tilesetId: "midhunagsrt.8cdpyrn9" },
  { sectionId: "section-15", mapId: "map-15", legendId: "legend-15", title: "Road Map", tilesetId: "midhunagsrt.7s6vilpv" },
  { sectionId: "section-16", mapId: "map-16", legendId: "legend-16", title: "Site_Suitability", tilesetId: "midhunagsrt.bnq42xt6" },
  { sectionId: "section-17", mapId: "map-17", legendId: "legend-17", title: "Slope", tilesetId: "midhunagsrt.8hzjm8yd" },
  { sectionId: "section-18", mapId: "map-18", legendId: "legend-18", title: "Soil_Depth", tilesetId: "midhunagsrt.91dj41ih" },
  { sectionId: "section-19", mapId: "map-19", legendId: "legend-19", title: "Soil_Porosity", tilesetId: "midhunagsrt.aixyrn1p" },
  { sectionId: "section-20", mapId: "map-20", legendId: "legend-20", title: "Temperature", tilesetId: "midhunagsrt.47fa35yf" },
  { sectionId: "section-21", mapId: "map-21", legendId: "legend-21", title: "Total_Carbon_Seq_Layout", tilesetId: "midhunagsrt.bnq42xt6" },
  { sectionId: "section-22", mapId: "map-22", legendId: "legend-22", title: "Topographic Wetness Index (TWI)", tilesetId: "midhunagsrt.bnq42xt6" },
  { sectionId: "section-23", mapId: "map-23", legendId: "legend-23", title: "Wayanad Historical Landslide", tilesetId: "midhunagsrt.bnq42xt6" }
];

/* ------------------------ CUSTOM LEGENDS (PER SECTION) ------------------------ */
/**
 * If a section doesn't have colors yet, placeholder items are added.
 * Update anytime by editing LEGEND_CONFIG below.
 */
const LEGEND_CONFIG = {
  "section-01": {
    title: "Master Plan",
    items: [
      { label: "Placeholder item 1", color: "#888888" },
      { label: "Placeholder item 2", color: "#555555" }
    ]
  },

  "section-02": {
    title: "Average Wind Speed",
    items: [
      { label: "Low risk", color: "#f6ffd6" },
      { label: "Very low risk", color: "#ffffcc" },
      { label: "Moderate risk", color: "#f2f498" },
      { label: "High risk", color: "#fdff00" },
      { label: "Very high risk", color: "#e4e800" }
    ]
  },

  "section-03": {
    title: "Contours",
    items: [
      { label: "Placeholder item 1", color: "#888888" },
      { label: "Placeholder item 2", color: "#555555" }
    ]
  },

  "section-04": {
    title: "CS Forest",
    items: [
      { label: "Low carbon stock", color: "#FFF5B4" },
      { label: "Moderate carbon stock", color: "#FF924C" },
      { label: "High carbon stock", color: "#46B535" }
    ]
  },

  "section-05": {
    title: "Fire Exposure Index",
    items: [
      { label: "Very low", color: "#9BCC00" },
      { label: "Low risk", color: "#6BA300" },
      { label: "Moderate", color: "#FFEBC0" },
      { label: "High risk", color: "#FFA690" },
      { label: "Very high risk", color: "#A85924" }
    ]
  },

  "section-06": {
    title: "Fire Outbreak Estimation",
    items: [
      { label: "Low outbreak", color: "#FEE08A" },
      { label: "Moderate outbreak", color: "#FC8D58" },
      { label: "High outbreak", color: "#D73027" }
    ]
  },

  "section-07": {
    title: "Fire Risk Assessment",
    items: [
      { label: "Very low risk", color: "#ffffcb" },
      { label: "Low risk", color: "#fed976" },
      { label: "Moderate risk", color: "#fd8d3c" },
      { label: "High risk", color: "#e61a1a" },
      { label: "Very high risk", color: "#ac002d" }
    ]
  },

  "section-08": {
    title: "Flood and Drought",
    items: [
      { label: "Severe drought", color: "#4e4e4e" },
      { label: "Moderate", color: "#d2be93" },
      { label: "Safe zone", color: "#ffffbe" },
      { label: "Moderate flood", color: "#caffb2" },
      { label: "Severe flood", color: "#6273cc" }
    ]
  },

  "section-09": {
    title: "Annual Mean Relative Humidity",
    items: [
      { label: "Very low", color: "#FF1A00" },
      { label: "Low", color: "#FFD500" },
      { label: "Moderate", color: "#C6FF9B" },
      { label: "High", color: "#5AD7FF" },
      { label: "Very high", color: "#560BFF" }
    ]
  },

  "section-10": {
    title: "Landslide Echo-Change Assessment",
    items: [
      { label: "Low susceptibility", color: "#6E9955" },
      { label: "Moderate", color: "#CCF09B" },
      { label: "High", color: "#F5D283" },
      { label: "Very high", color: "#B07F73" }
    ]
  },

  "section-11": {
    title: "Land Surface Temperature (LST)",
    items: [
      { label: "Very low", color: "#4977B8" },
      { label: "Low", color: "#93C3E0" },
      { label: "Moderate", color: "#FFFEBF" },
      { label: "High", color: "#FD8D53" },
      { label: "Very high", color: "#D6321F" }
    ]
  },

  "section-12": {
    title: "Land Use and Land Cover (LULC)",
    items: [
      { label: "Placeholder item 1", color: "#888888" },
      { label: "Placeholder item 2", color: "#555555" }
    ]
  },

  "section-13": {
    title: "Pool Construction Proposal",
    items: [
      { label: "Proposed suitability zone", color: "#c7e786" }
    ]
  },

  "section-14": {
    title: "Annual Mean Precipitation",
    items: [
      { label: "Very low", color: "#B5E6FA" },
      { label: "Low", color: "#60BAF2" },
      { label: "Moderate", color: "#3D97E0" },
      { label: "High", color: "#2689DE" },
      { label: "Very high", color: "#0165CD" }
    ]
  },

  "section-15": {
    title: "Road Network",
    items: [
      { label: "Placeholder item 1", color: "#888888" },
      { label: "Placeholder item 2", color: "#555555" }
    ]
  },

  "section-16": {
    title: "Site Suitability",
    items: [
      { label: "No suitability", color: "#000000" },
      { label: "Peripheral suitability", color: "#ff0000" },
      { label: "Favourable suitability", color: "#ffff00" }
    ]
  },

  "section-17": {
    title: "Slope",
    items: [
      { label: "Nearly flat", color: "#F9F1CA" },
      { label: "Gentle slope", color: "#E8D295" },
      { label: "Moderate slope", color: "#D1A74E" },
      { label: "Steep slope", color: "#A36A0F" },
      { label: "Very steep slope", color: "#000000" }
    ]
  },

  "section-18": {
    title: "Soil Depth",
    items: [
      { label: "Very shallow", color: "#f2e7dd" },
      { label: "Shallow soil", color: "#F2E7DD" },
      { label: "Moderate soil", color: "#F6D7AE" },
      { label: "Deep soil", color: "#FBBFAB" },
      { label: "Very deep soil", color: "#f58577" }
    ]
  },

  "section-19": {
    title: "Soil Porosity",
    items: [
      { label: "Low", color: "#FEF8E8" },
      { label: "Moderate", color: "#FFF2B3" },
      { label: "High", color: "#FBD6A2" },
      { label: "Placeholder item 4", color: "#FDB6AB" },
      { label: "Placeholder item 5", color: "#FC8A92" }
    ]
  },

  "section-20": {
    title: "Annual Mean Temperature",
    items: [
      { label: "Very low", color: "#0066ff" },
      { label: "Low", color: "#5ad7ff" },
      { label: "Moderate", color: "#b7ffaf" },
      { label: "High", color: "#ffd500" },
      { label: "Very high", color: "#ff1a00" }
    ]
  },

  "section-21": {
    title: "Total Carbon Stock Distribution",
    items: [
      { label: "Low carbon stock", color: "#6397D6" },
      { label: "Moderate carbon stock", color: "#FEDB86" },
      { label: "High carbon stock", color: "#E98D44" }
    ]
  },

  "section-22": {
    title: "Topographic Wetness Index (TWI)",
    items: [
      { label: "Low risk", color: "#a9c6eb" },
      { label: "Very low", color: "#4eb0ff" },
      { label: "Very high", color: "#2872b8" }
    ]
  },

  "section-23": {
    title: "Wayanad Historical Landslide",
    items: [
      { label: "Placeholder item 1", color: "#888888" },
      { label: "Placeholder item 2", color: "#555555" }
    ]
  }
};

/* ---------------------------- NAV BAR SCROLLER ---------------------------- */
function initNavbarScroller() {
  const scrollContainer = document.querySelector('.map-list');
  const leftBtn = document.getElementById('scroll-left');
  const rightBtn = document.getElementById('scroll-right');

  if (!scrollContainer || !leftBtn || !rightBtn) return;

  function updateArrows() {
    const maxScrollLeft = scrollContainer.scrollWidth - scrollContainer.clientWidth;
    const hasOverflow = maxScrollLeft > 5;

    leftBtn.classList.toggle('nav-arrow-hidden', !hasOverflow);
    rightBtn.classList.toggle('nav-arrow-hidden', !hasOverflow);

    if (!hasOverflow) return;

    leftBtn.disabled = scrollContainer.scrollLeft <= 2;
    rightBtn.disabled = scrollContainer.scrollLeft >= (maxScrollLeft - 2);
  }

  leftBtn.addEventListener('click', () => scrollContainer.scrollBy({ left: -280, behavior: 'smooth' }));
  rightBtn.addEventListener('click', () => scrollContainer.scrollBy({ left: 280, behavior: 'smooth' }));

  scrollContainer.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);

  updateArrows();
}

/* ------------------------------ MAP CONTROLS ------------------------------ */
function addFullscreenAndScrollZoom(map) {
  map.addControl(new mapboxgl.FullscreenControl());
  map.addControl(new mapboxgl.NavigationControl());
  map.addControl(new ExtraToggleControl(), 'top-right');

  map.scrollZoom.disable();
  document.addEventListener('fullscreenchange', () => {
    const mapContainer = map.getContainer();
    if (document.fullscreenElement === mapContainer) map.scrollZoom.enable();
    else map.scrollZoom.disable();
  });
}

function findFirstSymbolLayerId(map) {
  const layers = map.getStyle()?.layers || [];
  for (const layer of layers) if (layer.type === 'symbol') return layer.id;
  return undefined;
}

function safeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/* ----------------------------- TILEJSON HELPERS ---------------------------- */
async function fetchTilejson(tilesetId) {
  const url = `https://api.mapbox.com/v4/${tilesetId}.json?access_token=${mapboxgl.accessToken}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TileJSON fetch failed (${res.status}): ${tilesetId}`);
  return res.json();
}

const TILEJSON_CACHE = new Map();
async function fetchTilejsonCached(tilesetId) {
  if (TILEJSON_CACHE.has(tilesetId)) return TILEJSON_CACHE.get(tilesetId);
  const tj = await fetchTilejson(tilesetId);
  TILEJSON_CACHE.set(tilesetId, tj);
  return tj;
}

function tilesetLooksVector(tilejson) {
  if (Array.isArray(tilejson.vector_layers) && tilejson.vector_layers.length) return true;
  if (tilejson.format && String(tilejson.format).toLowerCase() === 'pbf') return true;
  if (Array.isArray(tilejson.tiles) && tilejson.tiles.some(t => String(t).includes('vector.pbf'))) return true;
  return false;
}

/* --------------------------------- LEGEND -------------------------------- */
function renderCustomLegend(legendEl, { title, items = [], note = "" }) {
  if (!legendEl) return;
  const contentEl = legendEl.querySelector(".legend-content");
  if (!contentEl) return;

  const rows = (items || []).map(it => `
    <div class="legend-item">
      <span class="legend-swatch" style="background:${safeHtml(it.color)}"></span>
      <span class="legend-label">${safeHtml(it.label)}</span>
    </div>
  `).join("");

  contentEl.innerHTML = `
    <div class="legend-title">${safeHtml(title || "Legend")}</div>
    <div class="legend-items">${rows}</div>
    ${note ? `<div class="legend-note">${safeHtml(note)}</div>` : ""}
  `;
}

function updateLegend(legendEl, { sectionId, title, tilesetId, isVector, tilejson, error }) {
  if (!legendEl) return;

  // ✅ Prefer custom legends by sectionId
  const cfg = LEGEND_CONFIG?.[sectionId];
  if (cfg && Array.isArray(cfg.items) && cfg.items.length) {
    renderCustomLegend(legendEl, cfg);
    return;
  }

  // fallback meta legend if needed
  const contentEl = legendEl.querySelector('.legend-content');
  if (!contentEl) return;

  if (error) {
    contentEl.innerHTML = `
      <div class="legend-meta"><strong>${safeHtml(title)}</strong></div>
      <div class="legend-meta">Tileset: <code>${safeHtml(tilesetId)}</code></div>
      <div class="legend-meta">⚠️ ${safeHtml(error.message || String(error))}</div>
    `;
    return;
  }

  const bounds = tilejson?.bounds;
  const boundsText = Array.isArray(bounds) && bounds.length === 4
    ? `${bounds.map(n => Number(n).toFixed(5)).join(', ')}`
    : null;

  const vectorLayers = Array.isArray(tilejson?.vector_layers)
    ? tilejson.vector_layers.map(v => v.id).filter(Boolean)
    : [];

  contentEl.innerHTML = `
    <div class="legend-meta"><strong>${safeHtml(title)}</strong></div>
    <div class="legend-meta">Tileset: <code>${safeHtml(tilesetId)}</code></div>
    <div class="legend-row">
      <span class="legend-swatch"></span>
      <span>${isVector ? 'Vector' : 'Raster'} overlay</span>
    </div>
    ${boundsText ? `<div class="legend-meta">Bounds: ${safeHtml(boundsText)}</div>` : ''}
    ${isVector && vectorLayers.length ? `<div class="legend-meta">Source layers: ${safeHtml(vectorLayers.join(', '))}</div>` : ''}
  `;
}

/* ----------------------------- SECTION TILESET ----------------------------- */
function tilesetKeySafe(id) {
  return String(id).replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function addTilesetOverlay(map, { sectionId, title, tilesetId, legendId }) {
  const legendEl = document.getElementById(legendId);

  try {
    const tilejson = await fetchTilejsonCached(tilesetId);
    const isVector = tilesetLooksVector(tilejson);

    updateLegend(legendEl, { sectionId, title, tilesetId, isVector, tilejson });

    // If EXTRA overlays are ON, insert section overlay BELOW them
    const beforeId = map.__extraBottomLayerId || findFirstSymbolLayerId(map);

    const key = `${map.getContainer().id}-${tilesetKeySafe(tilesetId)}`;
    const sourceId = `section-src-${key}`;
    if (map.getSource(sourceId)) return;

    if (isVector) {
      map.addSource(sourceId, {
        type: 'vector',
        tiles: tilejson.tiles,
        minzoom: tilejson.minzoom ?? 0,
        maxzoom: tilejson.maxzoom ?? 22
      });

      const vectorLayers = Array.isArray(tilejson.vector_layers) ? tilejson.vector_layers : [];
      if (!vectorLayers.length) throw new Error(`No vector_layers metadata for ${tilesetId}`);

      for (const v of vectorLayers) {
        const srcLayer = v.id;
        if (!srcLayer) continue;

        const base = `section-${key}-${tilesetKeySafe(srcLayer)}`;

        // polygon fill
        map.addLayer({
          id: `${base}-fill`,
          type: 'fill',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'Polygon'],
          paint: { 'fill-color': '#2ecc71', 'fill-opacity': 0.12 }
        }, beforeId);

        // polygon outline
        map.addLayer({
          id: `${base}-outline`,
          type: 'line',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'Polygon'],
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 0, 'line-opacity': 1 }
        }, beforeId);

        // lines
        map.addLayer({
          id: `${base}-line`,
          type: 'line',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'LineString'],
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 2, 'line-opacity': 0.9 }
        }, beforeId);

        // points
        map.addLayer({
          id: `${base}-circle`,
          type: 'circle',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'Point'],
          paint: {
            'circle-radius': 3.5,
            'circle-color': '#ffcc00',
            'circle-opacity': 0.9,
            'circle-stroke-width': 1,
            'circle-stroke-color': '#000'
          }
        }, beforeId);
      }
    } else {
      map.addSource(sourceId, {
        type: 'raster',
        tiles: tilejson.tiles,
        tileSize: tilejson.tileSize ?? 256,
        minzoom: tilejson.minzoom ?? 0,
        maxzoom: tilejson.maxzoom ?? 22
      });

      map.addLayer({
        id: `section-${key}-raster`,
        type: 'raster',
        source: sourceId,
        paint: { 'raster-opacity': 0.92 }
      }, beforeId);
    }

    // fit view
    if (Array.isArray(tilejson.bounds) && tilejson.bounds.length === 4) {
      const [w, s, e, n] = tilejson.bounds;
      map.fitBounds([[w, s], [e, n]], { padding: 40, duration: 0 });
    } else if (Array.isArray(tilejson.center) && tilejson.center.length >= 2) {
      map.setCenter([tilejson.center[0], tilejson.center[1]]);
      if (tilejson.center.length >= 3) map.setZoom(tilejson.center[2]);
    }
  } catch (error) {
    console.error(error);
    updateLegend(legendEl, { sectionId, title, tilesetId, isVector: false, tilejson: null, error });
  }
}

/* ------------------------- EXTRA OVERLAYS (GEOJSON) ------------------------ */
const GEOJSON_CACHE = new Map();
async function fetchGeojsonCached(url) {
  if (GEOJSON_CACHE.has(url)) return GEOJSON_CACHE.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GeoJSON fetch failed (${res.status}): ${url}`);
  const gj = await res.json();
  GEOJSON_CACHE.set(url, gj);
  return gj;
}

/* ------------------------- POI ICONS (SVG PINS) ---------------------------- */
const ICON_MARKUP = {
  camera: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <rect x="14" y="18" width="36" height="26" rx="6"></rect>
      <path d="M22 18l4-6h12l4 6"></path>
      <circle cx="32" cy="31" r="7"></circle>
    </g>`,
  car: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 34l4-10c1-3 3-5 6-5h8c3 0 5 2 6 5l4 10"></path>
      <path d="M16 34h32c2 0 4 2 4 4v4H12v-4c0-2 2-4 4-4z"></path>
      <circle cx="22" cy="42" r="3"></circle>
      <circle cx="42" cy="42" r="3"></circle>
    </g>`,
  restaurant: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 14v18"></path><path d="M18 14v8"></path><path d="M26 14v8"></path><path d="M18 22h8"></path>
      <path d="M38 14c4 6 4 12 0 18v14"></path><path d="M42 14v32"></path>
    </g>`,
  well: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <rect x="20" y="22" width="24" height="20" rx="4"></rect>
      <path d="M20 22c4-8 20-8 24 0"></path>
      <path d="M32 22v-6"></path>
      <path d="M26 16h12"></path>
    </g>`,
  waterfall: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 14v18"></path>
      <path d="M32 14v22"></path>
      <path d="M40 14v18"></path>
      <path d="M22 38c3 3 17 3 20 0"></path>
    </g>`,
  gate: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 46V18"></path><path d="M44 46V18"></path><path d="M20 18h24"></path>
      <path d="M26 46V26"></path><path d="M38 46V26"></path>
    </g>`,
  info: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="32" cy="32" r="14"></circle>
      <path d="M32 28v10"></path>
      <path d="M32 24h.01"></path>
    </g>`,
  flag: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 48V14"></path>
      <path d="M22 14h18l-3 6 3 6H22"></path>
    </g>`,
  hut: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 30l14-12 14 12"></path>
      <path d="M22 30v16h20V30"></path>
      <path d="M28 46V36h8v10"></path>
    </g>`,
  house: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 30l14-12 14 12"></path>
      <path d="M22 30v16h20V30"></path>
      <path d="M30 46V38h4v8"></path>
    </g>`,
  factory: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 46V26l10 6 0-6 10 6 0-6 8 5v21H18z"></path>
      <path d="M22 26V16h6v10"></path>
      <path d="M24 16c-2-3 2-4 0-7"></path>
    </g>`,
  dome: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 42c0-10 6-20 14-20s14 10 14 20"></path>
      <path d="M16 42h32"></path>
      <path d="M32 18v4"></path>
    </g>`,
  bus: `
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <rect x="16" y="16" width="32" height="28" rx="6"></rect>
      <path d="M16 26h32"></path>
      <circle cx="24" cy="44" r="3"></circle><circle cx="40" cy="44" r="3"></circle>
    </g>`,
  dot: `<g fill="#fff"><circle cx="32" cy="28" r="6"></circle></g>`
};

function pinSvg({ icon, color }) {
  const iconMarkup = ICON_MARKUP[icon] || ICON_MARKUP.dot;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <defs>
      <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.45"/>
      </filter>
      <clipPath id="clip"><circle cx="32" cy="28" r="16"/></clipPath>
    </defs>

    <path filter="url(#s)"
      d="M32 4c-11 0-20 9-20 20 0 15 20 36 20 36s20-21 20-36C52 13 43 4 32 4z"
      fill="${color}" stroke="#ffffff" stroke-width="3" />

    <circle cx="32" cy="28" r="16" fill="rgba(0,0,0,0.25)"/>
    <g clip-path="url(#clip)">${iconMarkup}</g>
  </svg>`;
}

function svgDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function addSvgIconToMap(map, iconId, svg) {
  if (map.hasImage(iconId)) return;
  await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { map.addImage(iconId, img, { pixelRatio: 2 }); resolve(); };
    img.onerror = reject;
    img.src = svgDataUrl(svg);
  });
}

function normName(v) {
  return String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function classifyPoiByName(nameRaw) {
  const n = normName(nameRaw);

  const rules = [
    { test: /view|viewpoint/, icon: 'camera', color: '#c084fc', id: 'poi-viewpoint' },
    { test: /parking/, icon: 'car', color: '#a3e635', id: 'poi-parking' },
    { test: /restaurant|resturant|dining/, icon: 'restaurant', color: '#fb7185', id: 'poi-restaurant' },
    { test: /\bwell\b/, icon: 'well', color: '#38bdf8', id: 'poi-well' },
    { test: /waterfall/, icon: 'waterfall', color: '#60a5fa', id: 'poi-waterfall' },
    { test: /entrance|gate/, icon: 'gate', color: '#34d399', id: 'poi-entrance' },
    { test: /bus stop|bus/, icon: 'bus', color: '#22c55e', id: 'poi-busstop' },
    { test: /office|reception|info/, icon: 'info', color: '#fbbf24', id: 'poi-office' },
    { test: /adventure|spot/, icon: 'flag', color: '#f97316', id: 'poi-adventure' },
    { test: /mud house|hut/, icon: 'hut', color: '#d6a36c', id: 'poi-mudhouse' },
    { test: /quarantine/, icon: 'house', color: '#f472b6', id: 'poi-quarantine' },
    { test: /bungalow|villa|cottage|stay/, icon: 'house', color: '#a78bfa', id: 'poi-bungalow' },
    { test: /dome|domes/, icon: 'dome', color: '#22c55e', id: 'poi-domes' },
    { test: /factory|tea/, icon: 'factory', color: '#60a5fa', id: 'poi-factory' }
  ];

  for (const r of rules) {
    if (r.test.test(n)) return r;
  }
  return { icon: 'dot', color: '#e5e7eb', id: 'poi-default' };
}

async function ensurePoiIconsForGeojson(map, poiGeojson) {
  const needed = new Map();
  for (const f of (poiGeojson.features || [])) {
    const nm = f?.properties?.Name;
    const cls = classifyPoiByName(nm);
    needed.set(cls.id, cls);
  }

  needed.set('poi-default', { icon: 'dot', color: '#e5e7eb', id: 'poi-default' });

  for (const cls of needed.values()) {
    await addSvgIconToMap(map, cls.id, pinSvg(cls));
  }
}

function decoratePoiGeojson(poiGeojson) {
  const copy = JSON.parse(JSON.stringify(poiGeojson));
  for (const f of (copy.features || [])) {
    const nm = f?.properties?.Name;
    const cls = classifyPoiByName(nm);
    if (!f.properties) f.properties = {};
    f.properties._iconId = cls.id;
    f.properties._label = toTitleCase(nm);
  }
  return copy;
}

/* --------------------- ADD/REMOVE EXTRA GEOJSON OVERLAYS ------------------- */
async function enableExtraGeojsonOverlays(map) {
  if (map.__extraOverlays?.enabled) return;

  map.__extraOverlays = { enabled: true, items: [] };
  map.__extraBottomLayerId = null;

  const beforeId = findFirstSymbolLayerId(map);
  const ns = map.getContainer().id;

  function trackBottomLayer(layerId) {
    if (!map.__extraBottomLayerId) map.__extraBottomLayerId = layerId;
  }

  // 1) Boundary
  {
    const srcId = `extra-${ns}-boundary-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.boundary);

    map.addSource(srcId, { type: 'geojson', data: gj });

    const fillId = `extra-${ns}-boundary-fill`;
    map.addLayer({
      id: fillId,
      type: 'fill',
      source: srcId,
      paint: { 'fill-color': '#ffffff', 'fill-opacity': 0 }
    }, beforeId);
    trackBottomLayer(fillId);

    const outlineId = `extra-${ns}-boundary-outline`;
    map.addLayer({
      id: outlineId,
      type: 'line',
      source: srcId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#000000', 'line-width': 4, 'line-opacity': 1 }
    }, beforeId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [fillId, outlineId] });
  }

  // 2) Roads
  {
    const srcId = `extra-${ns}-road-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.road);
    map.addSource(srcId, { type: 'geojson', data: gj });

    const lineId = `extra-${ns}-road-line`;
    map.addLayer({
      id: lineId,
      type: 'line',
      source: srcId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#ffffff', 'line-width': 1, 'line-opacity': 0.9 }
    }, beforeId);
    trackBottomLayer(lineId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [lineId] });
  }

  // 3) Rivers
  {
    const srcId = `extra-${ns}-river-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.river);
    map.addSource(srcId, { type: 'geojson', data: gj });

    const lineId = `extra-${ns}-river-line`;
    map.addLayer({
      id: lineId,
      type: 'line',
      source: srcId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#60a5fa', 'line-width': 2, 'line-opacity': 0.95 }
    }, beforeId);
    trackBottomLayer(lineId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [lineId] });
  }

  // 4) POI
  {
    const srcId = `extra-${ns}-poi-src`;
    const raw = await fetchGeojsonCached(EXTRA_GEOJSON.poi);
    const poi = decoratePoiGeojson(raw);

    await ensurePoiIconsForGeojson(map, poi);

    map.addSource(srcId, { type: 'geojson', data: poi });

    const layerId = `extra-${ns}-poi-symbol`;
    map.addLayer({
      id: layerId,
      type: 'symbol',
      source: srcId,
      filter: ['==', ['geometry-type'], 'Point'],
      layout: {
        'icon-image': ['get', '_iconId'],
        'icon-size': 0.75,
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,

        'text-field': ['get', '_label'],
        'text-size': [
          'interpolate', ['linear'], ['zoom'],
          0, 0,
          14, 0,
          14.01, 14,
          22, 18
        ],
        'text-offset': [0, 1.25],
        'text-anchor': 'top',
        'text-allow-overlap': true,
        'text-ignore-placement': true
      },
      paint: {
        'text-color': '#000000',
        'text-halo-color': '#ffffff',
        'text-halo-width': 1.5
      }
    }, beforeId);
    trackBottomLayer(layerId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [layerId] });
  }
}

function disableExtraGeojsonOverlays(map) {
  if (!map.__extraOverlays?.enabled) return;

  const items = map.__extraOverlays.items || [];
  for (let i = items.length - 1; i >= 0; i--) {
    const { sourceId, layerIds } = items[i];
    for (let j = (layerIds || []).length - 1; j >= 0; j--) {
      const lid = layerIds[j];
      if (map.getLayer(lid)) map.removeLayer(lid);
    }
    if (map.getSource(sourceId)) map.removeSource(sourceId);
  }

  map.__extraOverlays = { enabled: false, items: [] };
  map.__extraBottomLayerId = null;
}

/* -------------------------- TOGGLE CONTROL (ON/OFF) ------------------------ */
class ExtraToggleControl {
  onAdd(map) {
    this._map = map;
    this._enabled = false;

    const container = document.createElement('div');
    container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mapboxgl-ctrl-icon layerstack-btn';
    btn.setAttribute('aria-label', 'Toggle extra layers');
    btn.title = 'Toggle extra layers';

    container.appendChild(btn);

    btn.addEventListener('click', async () => {
      try {
        this._enabled = !this._enabled;

        if (this._enabled) {
          await enableExtraGeojsonOverlays(map);
          btn.classList.add('is-on');
        } else {
          disableExtraGeojsonOverlays(map);
          btn.classList.remove('is-on');
        }
      } catch (e) {
        console.error(e);
        this._enabled = false;
        btn.classList.remove('is-on');
      }
    });

    this._container = container;
    this._button = btn;
    return container;
  }

  onRemove() {
    if (this._container?.parentNode) this._container.parentNode.removeChild(this._container);
    this._map = undefined;
  }
}

/* --------------------- LAZY MAP MANAGER (WEBGL LIMIT) ---------------------- */
const ACTIVE_WINDOW = 1;
const mapsBySectionId = new Map();
const mapObjBySectionId = new Map();
const initInFlightBySectionId = new Map();
const cameraBySectionId = new Map();
let activeSectionIndex = -1;

function sectionIndexByMapId(mapId) {
  return SECTIONS.findIndex(s => s.mapId === mapId);
}

function saveCamera(sectionId, map) {
  try {
    const c = map.getCenter();
    cameraBySectionId.set(sectionId, {
      center: [c.lng, c.lat],
      zoom: map.getZoom(),
      bearing: map.getBearing(),
      pitch: map.getPitch()
    });
  } catch (_) { }
}

function destroyMapForIndex(idx) {
  if (idx < 0 || idx >= SECTIONS.length) return;
  const s = SECTIONS[idx];
  const map = mapObjBySectionId.get(s.sectionId) || mapsBySectionId.get(s.sectionId);
  if (!map) return;

  saveCamera(s.sectionId, map);
  try { map.remove(); } catch (_) { }

  mapsBySectionId.delete(s.sectionId);
  mapObjBySectionId.delete(s.sectionId);
  initInFlightBySectionId.delete(s.sectionId);

  const container = document.getElementById(s.mapId);
  if (container) container.innerHTML = "";
}

async function ensureMapForIndex(idx) {
  if (idx < 0 || idx >= SECTIONS.length) return null;

  const s = SECTIONS[idx];
  if (mapsBySectionId.has(s.sectionId)) return mapsBySectionId.get(s.sectionId);
  if (initInFlightBySectionId.has(s.sectionId)) return initInFlightBySectionId.get(s.sectionId);

  const container = document.getElementById(s.mapId);
  if (!container) return null;

  const cam = cameraBySectionId.get(s.sectionId);

  const p = new Promise((resolve) => {
    const map = new mapboxgl.Map({
      container: s.mapId,
      style: COMMON_MAP_STYLE,
      center: cam?.center || [76.12345, 11.5305],
      zoom: cam?.zoom ?? 13,
      bearing: cam?.bearing ?? 0,
      pitch: cam?.pitch ?? 0
    });

    mapObjBySectionId.set(s.sectionId, map);
    addFullscreenAndScrollZoom(map);
    map.on('moveend', () => saveCamera(s.sectionId, map));

    map.on('load', async () => {
      await addTilesetOverlay(map, {
        sectionId: s.sectionId,
        title: s.title,
        tilesetId: s.tilesetId,
        legendId: s.legendId
      });
      mapsBySectionId.set(s.sectionId, map);
      resolve(map);
    });
  });

  initInFlightBySectionId.set(s.sectionId, p);
  return p;
}

function setActiveSectionByIndex(nextIdx) {
  if (nextIdx === activeSectionIndex || nextIdx < 0) return;
  activeSectionIndex = nextIdx;

  const keep = new Set();
  for (let i = nextIdx - ACTIVE_WINDOW; i <= nextIdx + ACTIVE_WINDOW; i++) {
    if (i >= 0 && i < SECTIONS.length) keep.add(SECTIONS[i].sectionId);
  }

  for (let i = nextIdx - ACTIVE_WINDOW; i <= nextIdx + ACTIVE_WINDOW; i++) ensureMapForIndex(i);

  for (const [sectionId] of mapsBySectionId.entries()) {
    if (!keep.has(sectionId)) {
      const idx = SECTIONS.findIndex(s => s.sectionId === sectionId);
      destroyMapForIndex(idx);
    }
  }
}

function initLazyMaps() {
  const hash = (location.hash || "").replace("#", "");
  const initialIdx = Math.max(0, SECTIONS.findIndex(s => s.sectionId === hash));
  setActiveSectionByIndex(initialIdx);
}

/* -------------------------- LEGEND VISIBILITY OBS -------------------------- */
function initLegendObserver() {
  const mapToLegend = new Map(SECTIONS.map(s => [s.mapId, s.legendId]));
  const allLegends = () => SECTIONS.map(s => document.getElementById(s.legendId)).filter(Boolean);
  const ratios = new Map(SECTIONS.map(s => [s.mapId, 0]));

  function hideAll() {
    for (const el of allLegends()) el.classList.add('hidden');
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
    }

    let bestMapId = null;
    let bestRatio = 0;
    for (const [mapId, ratio] of ratios.entries()) {
      if (ratio > bestRatio) { bestRatio = ratio; bestMapId = mapId; }
    }

    if (!bestMapId || bestRatio < 0.2) { hideAll(); return; }

    const idx = sectionIndexByMapId(bestMapId);
    if (idx !== -1) setActiveSectionByIndex(idx);

    hideAll();
    const legendId = mapToLegend.get(bestMapId);
    const legendEl = legendId ? document.getElementById(legendId) : null;
    if (legendEl) legendEl.classList.remove('hidden');
  }, { root: null, threshold: [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1] });

  for (const s of SECTIONS) {
    const el = document.getElementById(s.mapId);
    if (el) observer.observe(el);
  }
}

function toTitleCase(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
}

/* --------------------------------- START ---------------------------------- */
window.addEventListener('DOMContentLoaded', () => {
  initNavbarScroller();
  initLazyMaps();
  initLegendObserver();
});
