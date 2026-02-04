

// Resort Storymap - Mapbox implementation (23 sections)

// Common style for maps that use tileset overlays:
const COMMON_MAP_STYLE = 'mapbox://styles/midhunagsrt/cmknkihv1002001sdhxmmgsqh';

// Mapbox token
mapboxgl.accessToken =
  'pk.eyJ1IjoibWlkaHVuYWdzcnQiLCJhIjoiY2xvZDltY29jMDRmeDJqbWxzMjA1bXo0dCJ9.Sl1qAid2pq6viD8pZUMIOw';

// EXTRA overlays from local GeoJSON files (toggle ON/OFF)
const EXTRA_GEOJSON = {
  boundary: 'data/boCHE_boundary.geojson',
  poi: 'data/boCHE_POI.geojson',
  road: 'data/road.geojson',
  river: 'data/river.geojson',
  safari: 'data/Safari_OffRoad.geojson',
  building: 'data/Boche_existing_buildings.geojson'
};
const DEFAULT_CENTER = [76.11494, 11.52965]; 
const DEFAULT_ZOOM = 13.6;
// Mobile + Tablet default view
const SMALL_CENTER = [76.12402, 11.52985]; // [lng, lat]
const SMALL_ZOOM = 12.5;

// Treat <= 991px as mobile+tablet (Bootstrap lg breakpoint)
function isSmallScreen() {
  return window.matchMedia('(max-width: 991px)').matches;
}

/* --------------------------- CUSTOM LEGENDS DATA --------------------------- */

const CUSTOM_LEGENDS = {
    'Master Plan': [
    { color: '#e7fb8e', label: 'Tea' },
    { color: '#37b363', label: 'Cardamom' },
    { color: '#2a7312', label: 'Survey' },
    { color: '#cd9efd', label: 'Tea Factory' },
    { color: '#eac88b', label: 'Others' },
    { color: '#e34a52', label: 'Adventure Spot' },
    { color: '#c8d5b4', label: 'Bird Sanctuary' },
    // ✅ lines in legend
    { color: '#99ddff', label: 'River', type: 'line' },
    { color: '#f1fd1c', label: 'Road', type: 'line' },

    { color: '#bdbbbe', label: 'Building' },
  ],
  'Average Wind Speed': [
    { color: '#f6ffd6', label: 'Low Risk' },
    { color: '#ffffcc', label: 'Very Low Risk' },
    { color: '#f2f498', label: 'Moderate Risk' },
    { color: '#fdff00', label: 'High Risk' },
    { color: '#e4e800', label: 'Very High Risk' }
  ],
  'Forest Carbon Stock Distribution': [
    { color: '#FFF5B4', label: 'Low Carbon Stock' },
    { color: '#FF924C', label: 'Moderate Carbon Stock' },
    { color: '#46B535', label: 'High Carbon Stock' }
  ],
  'Fire Exposure Index': [
    { color: '#9BCC00', label: 'Very Low' },
    { color: '#6BA300', label: 'Low Risk' },
    { color: '#FFEBC0', label: 'Moderate' },
    { color: '#FFA690', label: 'High Risk' },
    { color: '#A85924', label: 'Very High Risk' }
  ],
  'Fire Outbreak Estimation': [
    { color: '#FEE08A', label: 'Low Outbreak' },
    { color: '#FC8D58', label: 'Moderate Outbreak' },
    { color: '#D73027', label: 'High Outbreak' }
  ],
  'Fire Risk Assessment': [
    { color: '#ffffcb', label: 'Very Low Risk' },
    { color: '#fed976', label: 'Low Risk' },
    { color: '#fd8d3c', label: 'Moderate Risk' },
    { color: '#e61a1a', label: 'High Risk' },
    { color: '#ac002d', label: 'Very High Risk' }
  ],
  'Flood and Drought Map': [
    { color: '#4e4e4e', label: 'Severe Drought' },
    { color: '#d2be93', label: 'Moderate' },
    { color: '#ffffbe', label: 'Safe Zone' },
    { color: '#caffb2', label: 'Moderate Flood' },
    { color: '#6273cc', label: 'Severe Flood' }
  ],
  'Annual Mean Relative Humidity': [
    { color: '#FF1A00', label: 'Very Low' },
    { color: '#FFD500', label: 'Low' },
    { color: '#C6FF9B', label: 'Moderate' },
    { color: '#5AD7FF', label: 'High' },
    { color: '#560BFF', label: 'Very High' }
  ],
  'Landslide Echo-change Assessment': [
    { color: '#6E9955', label: 'Low Susceptibility' },
    { color: '#CCF09B', label: 'Moderate' },
    { color: '#F5D283', label: 'High' },
    { color: '#B07F73', label: 'Very High' }
  ],
  'Land Surface Temperature': [
    { color: '#4977B8', label: 'Very Low' },
    { color: '#93C3E0', label: 'Low' },
    { color: '#FFFEBF', label: 'Moderate' },
    { color: '#FD8D53', label: 'High' },
    { color: '#D6321F', label: 'Very High' }
  ],
  'Proposal for Pool Construction': [
    { color: '#c7e786', label: 'Proposed Suitability Zone' }
  ],
  'Annual Mean Precipitation': [
    { color: '#B5E6FA', label: 'Very Low' },
    { color: '#60BAF2', label: 'Low' },
    { color: '#3D97E0', label: 'Moderate' },
    { color: '#2689DE', label: 'High' },
    { color: '#0165CD', label: 'Very High' }
  ],
  'Site Suitability': [
    { color: '#000000', label: 'No Suitability' },
    { color: '#ff0000', label: 'Peripheral Suitability' },
    { color: '#fad59a', label: 'Favourable Suitability' }
  ],
  'Slope': [
    { color: '#F9F1CA', label: 'Nearly Flat' },
    { color: '#E8D295', label: 'Gentle Slope' },
    { color: '#D1A74E', label: 'Moderate Slope' },
    { color: '#A36A0F', label: 'Steep Slope' },
    { color: '#000000', label: 'Very Steep Slope' }
  ],
  'Soil Depth': [
    { color: '#f2e7dd', label: 'Very Shallow' },
    { color: '#F2E7DD', label: 'Shallow Soil' },
    { color: '#F6D7AE', label: 'Moderate Soil' },
    { color: '#FBBFAB', label: 'Deep Soil' },
    { color: '#f58577', label: 'Very Deep Soil' }
  ],
  'Soil Porosity': [
    { color: '#FEF8E8', label: 'Low' },
    { color: '#FFF2B3', label: 'Moderate' },
    { color: '#FBD6A2', label: 'High' },
    { color: '#FDB6AB', label: 'Class 4' }, // placeholder label
    { color: '#FC8A92', label: 'Class 5' }  // placeholder label
  ],
  'Annual Mean Temperature': [
    { color: '#0066ff', label: 'Very Low' },
    { color: '#5ad7ff', label: 'Low' },
    { color: '#b7ffaf', label: 'Moderate' },
    { color: '#ffd500', label: 'High' },
    { color: '#ff1a00', label: 'Very High' }
  ],
  'Total Carbon Stock Distribution': [
    { color: '#6397D6', label: 'Low Carbon Stock' },
    { color: '#FEDB86', label: 'Moderate Carbon Stock' },
    { color: '#E98D44', label: 'High Carbon Stock' }
  ],
  'Topographic Wetness Index (TWI)': [
    { color: '#a9c6eb', label: 'Low Risk' },
    { color: '#4eb0ff', label: 'Very Low' },
    { color: '#2872b8', label: 'Very High' }
  ],
  'Wayanad Historical Landslide': [
    { color: '#c27618', label: 'Historic Landslide Affected Areas' },
    { color: '#ef0e0e', label: 'Landslide Path' },
    { color: '#5d1605', label: 'boCHE 1000 Acre Boundary' }
  ],
};


// --- Section GeoJSON color rules ---
const ROAD_TYPE_COLORS = {
  "Primary Road":   "#9ca3af",
  "Secondary Road": "#9ca3af",
  "Tertiary Road":  "#9ca3af",
  "Off Road":       "#9ca3af"
};

const CONTOUR_LAYER_COLORS = {
  "Contour Major": "#6B3E1E",
  "Contour Minor": "#E6C79C",
  "Contour Intermediate" : "#B87333"
};


// placeholder if no legend is provided
const PLACEHOLDER_LEGEND = [
  { color: '#888888', label: 'Legend item (add later)' }
];

/* ------------------------------ SECTIONS SETUP ----------------------------- */

const SECTIONS = [
  {
    sectionId: "section-01",
    mapId: "map-01",
    legendId: "legend-01",
    title: "Master Plan",
    styleUrl: "mapbox://styles/midhunagsrt/cmks3w1ro006301sddusy6nyf",
    voiceUrl: "images/section-03.mp3" 
  },
  { sectionId: "section-02", mapId: "map-02", legendId: "legend-02", title: "Average Wind Speed", tilesetId: "midhunagsrt.digo73mr",voiceUrl: "images/section-01.mp3"  },
  { 
  sectionId: "section-03", 
  mapId: "map-03", 
  legendId: "legend-03", 
  title: "Contours",
  geojsonUrl: "data/boCHE_contours.geojson",
  colorBy: "Layer",
  voiceUrl: "images/section-03.mp3" 
},

  { sectionId: "section-04", mapId: "map-04", legendId: "legend-04", title: "Forest Carbon Stock Distribution", tilesetId: "midhunagsrt.0j16n4of" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-05", mapId: "map-05", legendId: "legend-05", title: "Fire Exposure Index", tilesetId: "midhunagsrt.5t5plgi7" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-06", mapId: "map-06", legendId: "legend-06", title: "Fire Outbreak Estimation", tilesetId: "midhunagsrt.0ulvfqa4",voiceUrl: "images/section-03.mp3"  },
  { sectionId: "section-07", mapId: "map-07", legendId: "legend-07", title: "Fire Risk Assessment", tilesetId: "midhunagsrt.50qi6xo3" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-08", mapId: "map-08", legendId: "legend-08", title: "Flood and Drought Map", tilesetId: "midhunagsrt.35cgh5sg" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-09", mapId: "map-09", legendId: "legend-09", title: "Annual Mean Relative Humidity", tilesetId: "midhunagsrt.97h7mf8t" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-10", mapId: "map-10", legendId: "legend-10", title: "Landslide Echo-change Assessment", tilesetId: "midhunagsrt.73pn9tr7" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-11", mapId: "map-11", legendId: "legend-11", title: "Land Surface Temperature", tilesetId: "midhunagsrt.au6p1i2a",voiceUrl: "images/section-03.mp3"  },
  { sectionId: "section-12", mapId: "map-12", legendId: "legend-12", title: "Land Use and Land Cover", tilesetId: "midhunagsrt.93gdauwk" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-13", mapId: "map-13", legendId: "legend-13", title: "Proposal for Pool Construction", tilesetId: "midhunagsrt.cbstqah7",voiceUrl: "images/section-03.mp3"  },
  { sectionId: "section-14", mapId: "map-14", legendId: "legend-14", title: "Annual Mean Precipitation", tilesetId: "midhunagsrt.8cdpyrn9" ,voiceUrl: "images/section-03.mp3" },
  
 { 
  sectionId: "section-15", 
  mapId: "map-15", 
  legendId: "legend-15", 
  title: "Road Networks",
  geojsonUrl: "data/road.geojson",
  colorBy: "road_type_",
  voiceUrl: "images/section-03.mp3" 
},

  {
    sectionId: "section-16",
    mapId: "map-16",
    legendId: "legend-16",
    title: "Site Suitability",
    styleUrl: "mapbox://styles/midhunagsrt/cmkrwnqup002o01s92iom8vil" ,// ✅ replace with YOUR Site_Suitability style
    voiceUrl: "images/section-03.mp3" 
  },

  { sectionId: "section-17", mapId: "map-17", legendId: "legend-17", title: "Slope", tilesetId: "midhunagsrt.8hzjm8yd" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-18", mapId: "map-18", legendId: "legend-18", title: "Soil Depth", tilesetId: "midhunagsrt.91dj41ih" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-19", mapId: "map-19", legendId: "legend-19", title: "Soil Porosity", tilesetId: "midhunagsrt.aixyrn1p" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-20", mapId: "map-20", legendId: "legend-20", title: "Annual Mean Temperature", tilesetId: "midhunagsrt.47fa35yf" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-21", mapId: "map-21", legendId: "legend-21", title: "Total Carbon Stock Distribution", tilesetId: "midhunagsrt.axy92kt5" ,voiceUrl: "images/section-03.mp3" },
  { sectionId: "section-22", mapId: "map-22", legendId: "legend-22", title: "Topographic Wetness Index (TWI)", tilesetId: "midhunagsrt.60lwcxlg" ,voiceUrl: "images/section-03.mp3" },

  {
  sectionId: "section-23",
  mapId: "map-23",
  legendId: "legend-23",
  title: "Wayanad Historical Landslide",
  styleUrl: "mapbox://styles/midhunagsrt/cmkrws2el001d01sh77ouf10r",
  defaultZoom: 10.5 ,  // ✅ only this section
  voiceUrl: "images/section-03.mp3" 
}

];

// voice
/* ===================== VOICEOVER (per section) ===================== */

// If you don't set voiceUrl in SECTIONS, it will use: data/<sectionId>.mp3
function getVoiceUrlForSection(section) {
  return section?.voiceUrl || `data/${section.sectionId}.mp3`;
}

const VOICE = {
  audio: new Audio(),
  enabled: true,                 // ✅ audio plays by default
  activeSectionId: null,
  activeMapId: null,
  timeBySection: new Map(),
  pausedByYoutube: false
};

// best-effort autoplay compatibility
VOICE.audio.preload = "auto";
VOICE.audio.playsInline = true;

// Update any visible button(s)
function updateVoiceButtonsUI() {
  document.querySelectorAll('[data-voice-btn="1"]').forEach((btn) => {
    const isPlaying = !VOICE.audio.paused && !!VOICE.audio.src;
    btn.innerHTML = isPlaying ? "⏸" : "▶";
    btn.setAttribute("aria-label", isPlaying ? "Pause voiceover" : "Play voiceover");
    btn.title = isPlaying ? "Pause voiceover" : "Play voiceover";
  });
}

function pauseVoice({ saveTime = true } = {}) {
  if (saveTime && VOICE.activeSectionId && !VOICE.audio.paused) {
    VOICE.timeBySection.set(VOICE.activeSectionId, VOICE.audio.currentTime || 0);
  }
  VOICE.audio.pause();
  updateVoiceButtonsUI();
}

async function playVoice() {
  // don't play if "disabled"
  if (!VOICE.enabled) return;

  try {
    await VOICE.audio.play();
  } catch (e) {
    // Autoplay may be blocked until user interaction.
    // We fail silently; user can tap the play button.
    // console.warn("Voice autoplay blocked:", e);
  }
  updateVoiceButtonsUI();
}

async function activateVoiceForSection(section) {
  if (!section) return;

  const nextSectionId = section.sectionId;

  // if switching sections, save time for previous
  if (VOICE.activeSectionId && VOICE.activeSectionId !== nextSectionId) {
    pauseVoice({ saveTime: true });
    VOICE.pausedByYoutube = false;
  }

  VOICE.activeSectionId = nextSectionId;

  const url = getVoiceUrlForSection(section);

  // if already same src, just ensure playing (if enabled)
  const sameSrc = VOICE.audio.src && VOICE.audio.src.includes(url);
  if (!sameSrc) {
    const lastTime = VOICE.timeBySection.get(nextSectionId) || 0;

    VOICE.audio.src = url;
    VOICE.audio.currentTime = Math.max(0, lastTime);
  }

  // If YouTube paused it, keep it paused until user toggles OR section changes
  if (VOICE.pausedByYoutube) {
    updateVoiceButtonsUI();
    return;
  }

  if (VOICE.enabled) await playVoice();
}

function toggleVoice() {
  VOICE.enabled = true; // stays enabled; toggle is play/pause
  if (!VOICE.audio.src) {
    // if no src yet, try play current active section
    const s = SECTIONS.find(x => x.sectionId === VOICE.activeSectionId) || SECTIONS[0];
    activateVoiceForSection(s);
    return;
  }

  if (VOICE.audio.paused) {
    VOICE.pausedByYoutube = false;
    playVoice();
  } else {
    pauseVoice({ saveTime: true });
  }
}

function pauseVoiceForYoutube() {
  VOICE.pausedByYoutube = true;
  pauseVoice({ saveTime: true });
}

// Optional: when audio ends, button flips back to play
VOICE.audio.addEventListener("ended", () => updateVoiceButtonsUI());


/* -------- Mapbox control (button under compass) -------- */
class VoiceToggleControl {
  onAdd(map) {
    this.map = map;

    const container = document.createElement("div");
    container.className = "mapboxgl-ctrl voice-ctrl";

    const group = document.createElement("div");
    group.className = "mapboxgl-ctrl-group";
    container.appendChild(group);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-voice-btn", "1");
    btn.setAttribute("aria-label", "Pause voiceover");
    btn.title = "Pause voiceover";
    btn.innerHTML = "⏸"; // initial state (audio plays by default)
    group.appendChild(btn);

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleVoice();
    });

    // keep a ref (useful if needed)
    map.__voiceBtn = btn;

    // initial UI sync
    updateVoiceButtonsUI();

    this.container = container;
    return container;
  }

  onRemove() {
    this.container?.remove();
    this.map = null;
  }
}

/* ---------------------------- NAV BAR SCROLLER ---------------------------- */
function initNavbarScroller(containerSelector, leftBtnId, rightBtnId) {
  const scrollContainer = document.querySelector(containerSelector);
  const leftBtn = document.getElementById(leftBtnId);
  const rightBtn = document.getElementById(rightBtnId);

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


function setMenuHeightVar() {
  const menu = document.getElementById('menu-bar');
  if (!menu) return;
  const h = Math.ceil(menu.getBoundingClientRect().height || 72);
  document.documentElement.style.setProperty('--menu-h', `${h}px`);
}

function initHeroMenuToggle() {
  const hero = document.querySelector('.hero');
  const section1 = document.getElementById('section-01');
  const menuBar = document.getElementById('menu-bar');
  if (!hero || !section1 || !menuBar) return;

  let heroVisible = true;
  let section1Visible = false;
  let currentMode = null;

  function setMode(mode) {
    if (mode === currentMode) return; // ✅ prevents flicker/jump
    currentMode = mode;

    if (mode === 'bottom') {
      menuBar.classList.add('menu-at-bottom');
      menuBar.classList.remove('menu-at-top');
      document.body.classList.add('menu-bottom-on');
    } else {
      menuBar.classList.add('menu-at-top');
      menuBar.classList.remove('menu-at-bottom');
      document.body.classList.remove('menu-bottom-on');
    }
  }

  function apply() {
    // ✅ single source of truth
    if (section1Visible) setMode('top');
    else if (heroVisible) setMode('bottom');
    else setMode('top');
  }

  // set initial height var + keep updated
  setMenuHeightVar();
  window.addEventListener('resize', setMenuHeightVar);

  // Observe HERO
  const heroObs = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting && entry.intersectionRatio > 0.01;
    apply();
  }, { threshold: [0, 0.01, 0.1, 0.2, 0.4, 0.8, 1] });

  // Observe SECTION-01: switch to top as soon as it appears
  const s1Obs = new IntersectionObserver(([entry]) => {
    section1Visible = entry.isIntersecting && entry.intersectionRatio > 0;
    apply();
  }, { threshold: [0, 0.0001, 0.01] });

  heroObs.observe(hero);
  s1Obs.observe(section1);

  // start in bottom mode (hero)
  setMode('bottom');
}

// ortho button
const ORTHO_TILESET_ID = "midhunagsrt.bnq42xt6";

// ✅ persist ortho state across lazy map destroy/recreate
const ORTHO_STATE_BY_SECTION = new Map(); // sectionId -> boolean
async function toggleOrtho(map, sectionInfo = {}) {
  const mapId = map.getContainer().id;
  const sectionId = sectionInfo.sectionId || mapId;

  const srcId = `ortho-src-${mapId}`;
  const layerId = `ortho-layer-${mapId}`;

  // current state
  const isOn = !!(map.__ortho?.enabled);

  // helper: place ortho BELOW extra overlays, but ABOVE section overlay
  const getBeforeId = () => map.__extraBottomLayerId || findFirstSymbolLayerId(map);

  if (isOn) {
    // OFF
    try { if (map.getLayer(layerId)) map.removeLayer(layerId); } catch (_) {}
    try { if (map.getSource(srcId)) map.removeSource(srcId); } catch (_) {}

    map.__ortho = { enabled: false, sourceId: srcId, layerId };
    ORTHO_STATE_BY_SECTION.set(sectionId, false);
    return false;
  }

  // ON
  const tilejson = await fetchTilejsonCached(ORTHO_TILESET_ID);

  if (!map.getSource(srcId)) {
    map.addSource(srcId, {
      type: "raster",
      tiles: tilejson.tiles,
      tileSize: tilejson.tileSize ?? 256,
      minzoom: tilejson.minzoom ?? 0,
      maxzoom: tilejson.maxzoom ?? 22
    });
  }

  if (!map.getLayer(layerId)) {
    map.addLayer({
      id: layerId,
      type: "raster",
      source: srcId,
      paint: { "raster-opacity": 0.92 }
    }, getBeforeId()); // ✅ below extras
  }

  map.__ortho = { enabled: true, sourceId: srcId, layerId };
  ORTHO_STATE_BY_SECTION.set(sectionId, true);
  return true;
}

// ---------- ORTHO TOGGLE CONTROL (sits under Voice button) ----------
class OrthoToggleControl {
  constructor(sectionInfo = {}) {
    this.sectionInfo = sectionInfo || {};
    this._map = null;
    this._container = null;
    this._btn = null;
  }

  onAdd(map) {
    this._map = map;

    const sectionKey =
      this.sectionInfo.sectionId ||
      map.__sectionId ||
      map.getContainer().id;

    const container = document.createElement("div");
    container.className = "mapboxgl-ctrl mapboxgl-ctrl-group mapboxgl-ctrl-ortho";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ortho-btn";
    btn.textContent = "Ortho";
    btn.title = "Toggle Orthomosaic";

    container.appendChild(btn);

    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const on = await toggleOrtho(map, { sectionId: sectionKey });
      btn.classList.toggle("is-on", on);
    });

    // restore saved state if your toggleOrtho saves state per section
    const saved = ORTHO_STATE_BY_SECTION?.get?.(sectionKey);
    if (saved) {
      setTimeout(async () => {
        const on = await toggleOrtho(map, { sectionId: sectionKey });
        btn.classList.toggle("is-on", on);
      }, 0);
    }

    this._container = container;
    this._btn = btn;
    return container;
  }

  onRemove() {
    if (this._container) this._container.remove();
    this._map = null;
    this._container = null;
    this._btn = null;
  }
}




/* ------------------------------ MAP CONTROLS ------------------------------ */
function addFullscreenAndScrollZoom(map, legendId, sectionInfo = {}) {
  // Default Mapbox controls
  map.addControl(new mapboxgl.FullscreenControl(), "top-right");
  map.addControl(new mapboxgl.NavigationControl(), "top-right");

  // Voice button (you already have)
  map.addControl(new VoiceToggleControl(), "top-right");

  // ✅ Ortho button BELOW voice button
  map.addControl(new OrthoToggleControl(sectionInfo), "top-right");

  // legend fullscreen handling
  registerLegendForFullscreen(map.getContainer().id, legendId);

  map.scrollZoom.disable();
  document.addEventListener("fullscreenchange", () => {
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
function getCustomLegendItems(title) {
  return CUSTOM_LEGENDS[title] || null;
}

function renderLegendItemsHtml(legendItems) {
  const itemsPerCol = 5;
  const colCount = Math.max(1, Math.ceil(legendItems.length / itemsPerCol));
  const legendWidth = colCount === 1 ? 200 : (colCount === 2 ? 300 : 420);

  const swatchHtml = (item) => {
    const color = item.color || "#888";
    if (item.type === "line") {
      return `<span class="legend-line-swatch" style="--legend-color:${safeHtml(color)}"></span>`;
    }
    if (item.type === "line-dash") {
      return `<span class="legend-line-dash-swatch" style="--legend-color:${safeHtml(color)}"></span>`;
    }
    if (item.type === "line-safari") {
      return `<span class="legend-line-safari-swatch"></span>`;
    }
    // default box
    return `<span class="legend-swatch" style="background:${safeHtml(color)}"></span>`;
  };

  const html = `
    <div class="legend-items">
      ${legendItems.map(item => `
        <div class="legend-item">
          ${swatchHtml(item)}
          <div class="legend-label">${safeHtml(item.label || "")}</div>
        </div>
      `).join("")}
    </div>
  `;

  return { html, legendWidth };
}



function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// ✅ render items into columns of max 5 each


// arrange legend items

function normLegendLabel(s) {
  return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function legendTypeRank(item) {
  // polygons (boxes) = first group
  // lines = second group
  // dashed lines = third group
  const t = String(item?.type || "").toLowerCase();

  // treat safari as dashed line group
  if (t === "line-dash" || t === "dash" || t === "line-safari") return 3;
  if (t === "line") return 2;

  // everything else (no type = polygon/box) comes first
  return 1;
}

function sortLegendItems(items) {
  const arr = [...(items || [])];

  // 1) pull boundary first (always)
  const boundaryKeys = new Set([
    "boche boundary",
    "boche 1000 acre boundary",
    "boche boundary",
    "boche boundary".replace("boche", "boche"), // safe
    // include your exact label:
    "boche boundary",             // "Boche Boundary"
    "boche boundary",             // "boCHE Boundary"
    "boche boundary".toLowerCase()
  ]);

  const isBoundary = (it) => normLegendLabel(it?.label) === "boche boundary" ||
                            normLegendLabel(it?.label) === "boche 1000 acre boundary";

  const boundaryItems = arr.filter(isBoundary);
  const rest = arr.filter(it => !isBoundary(it));

  // 2) sort rest by type rank, then label
  rest.sort((a, b) => {
    const ra = legendTypeRank(a);
    const rb = legendTypeRank(b);
    if (ra !== rb) return ra - rb;

    // stable readable ordering inside groups
    return normLegendLabel(a.label).localeCompare(normLegendLabel(b.label));
  });

  // boundary always first (if multiple, keep their original relative order)
  return [...boundaryItems, ...rest];
}


function mergeLegendItems(baseItems, extraItems) {
  const out = [];
  const seen = new Set();

  for (const it of [...(baseItems || []), ...(extraItems || [])]) {
    const key = String(it.label || '').trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) continue;          // ✅ avoid duplicates by label
    seen.add(key);
    out.push(it);
  }
  return out;
}

function updateLegend(legendEl, opts) {
  if (!legendEl) return;
  const contentEl = legendEl.querySelector('.legend-content');
  if (!contentEl) return;

  const { title, error } = opts;

  if (error) {
    contentEl.innerHTML = `
      <div class="legend-meta"><strong>${safeHtml(title)}</strong></div>
      <div class="legend-meta">⚠️ ${safeHtml(error.message || String(error))}</div>
    `;
    return;
  }

  // section legend items
  const baseItems = opts.legendItems || getCustomLegendItems(title) || PLACEHOLDER_LEGEND;

  // always append these extra default layers
  const EXTRA_DEFAULT_ITEMS = [
    {  color: "#000000", label: "boCHE Boundary" }, // ✅ should become first
    { type: "line-dash", color: "#ff0000", label: "Off Road" },
    { type: "line",      color: "#5aaeff", label: "River" }
  ];

  // Safari Road only for section-01 & section-15
  const t = String(title || "").toLowerCase();
  const showSafari = (t.includes("master plan") || t.includes("road networks"));

  const SAFARI_ITEM = showSafari
    ? [{ type: "line-safari", label: "Safari Road" }]
    : [];

  // ✅ merge (avoid duplicates by label) then sort by required order
  const merged = mergeLegendItems(
    baseItems,
    [...EXTRA_DEFAULT_ITEMS, ...SAFARI_ITEM]
  );

  const sortedItems = sortLegendItems(merged);

  const rendered = renderLegendItemsHtml(sortedItems);
  legendEl.style.width = `${rendered.legendWidth}px`;

  contentEl.innerHTML = `
    <div class="legend-meta"><strong>${safeHtml(title)}</strong></div>
    <br>
    ${rendered.html}
  `;
}




/* ----------------------------- SECTION TILESET ----------------------------- */
function tilesetKeySafe(id) {
  return String(id).replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function addTilesetOverlay(map, { title, tilesetId, legendId }) {
  const legendEl = document.getElementById(legendId);

  try {
    const tilejson = await fetchTilejsonCached(tilesetId);
    const isVector = tilesetLooksVector(tilejson);

    updateLegend(legendEl, { title, tilesetId, isVector, tilejson });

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

        map.addLayer({
          id: `${base}-fill`,
          type: 'fill',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'Polygon'],
          paint: { 'fill-color': '#2ecc71', 'fill-opacity': 0.12 }
        }, beforeId);

        map.addLayer({
          id: `${base}-outline`,
          type: 'line',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'Polygon'],
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 0, 'line-opacity': 1 }
        }, beforeId);

        map.addLayer({
          id: `${base}-line`,
          type: 'line',
          source: sourceId,
          'source-layer': srcLayer,
          filter: ['==', ['geometry-type'], 'LineString'],
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 2, 'line-opacity': 0.9 }
        }, beforeId);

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

  } catch (error) {
    console.error(error);
    updateLegend(legendEl, { title, tilesetId, isVector: false, tilejson: null, error });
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


// geojson
function buildMatchExpression(propName, colorMap, fallback = "#ffffff") {
  const expr = ["match", ["get", propName]];
  for (const [k, v] of Object.entries(colorMap)) expr.push(k, v);
  expr.push(fallback);
  return expr;
}

function geojsonBounds(gj) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  function scanCoords(coords) {
    for (const c of coords) {
      if (!c) continue;
      if (typeof c[0] === "number" && typeof c[1] === "number") {
        minX = Math.min(minX, c[0]); minY = Math.min(minY, c[1]);
        maxX = Math.max(maxX, c[0]); maxY = Math.max(maxY, c[1]);
      } else if (Array.isArray(c)) {
        scanCoords(c);
      }
    }
  }

  for (const f of (gj.features || [])) {
    const g = f.geometry;
    if (!g) continue;
    scanCoords(g.coordinates);
  }

  if (!isFinite(minX) || !isFinite(minY) || !isFinite(maxX) || !isFinite(maxY)) return null;
  return [[minX, minY], [maxX, maxY]];
}


// -------------------- RESPONSIVE FIT (boCHE BOUNDS) --------------------
let _boCHE_BOUNDS = null;

async function getboCHEBounds() {
  if (_boCHE_BOUNDS) return _boCHE_BOUNDS;

  try {
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.boundary);
    _boCHE_BOUNDS = geojsonBounds(gj);
  } catch (e) {
    console.warn("Failed to load boundary for fitBounds:", e);
    _boCHE_BOUNDS = null;
  }

  return _boCHE_BOUNDS;
}

function readCssPxVar(name, fallbackPx) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallbackPx;
}

function getResponsiveFitPadding(map) {
  const w = map.getContainer().clientWidth || window.innerWidth;
  const h = map.getContainer().clientHeight || window.innerHeight;

  const menuH = readCssPxVar('--menu-h', 72);

  // generous padding so the boundary never touches edges
  // extra bottom padding for legend/menu overlap in small screens
  if (w <= 480) {
    return { top: menuH + 16, right: 18, bottom: menuH + 150, left: 18 };
  }
  if (w <= 768) {
    return { top: menuH + 18, right: 24, bottom: menuH + 110, left: 24 };
  }
  if (w <= 992) {
    return { top: menuH + 18, right: 28, bottom: menuH + 70, left: 28 };
  }
  // laptop/desktop
  return { top: menuH + 18, right: 36, bottom: 36, left: 36 };
}

async function fitMapToboCHE(map, section, opts = {}) {
  const bounds = await getboCHEBounds();
  if (!bounds) return;

  // cap zoom so it doesn't zoom too far in on large screens
  const maxFitZoom =
    section?.maxFitZoom ??
    (section?.sectionId === "section-23" ? (section?.defaultZoom ?? 12) : 15.8);

  map.fitBounds(bounds, {
    padding: getResponsiveFitPadding(map),
    duration: opts.duration ?? 0,
    maxZoom: maxFitZoom
  });
}

// keep maps fitting when viewport changes (mobile rotation etc.)
function initResponsiveMapFit() {
  const doFit = () => {
    for (const [sectionId, map] of mapsBySectionId.entries()) {
      const section = SECTIONS.find(s => s.sectionId === sectionId);
      if (!section || !map) continue;

      // don't fight the user while fullscreen
      if (document.fullscreenElement === map.getContainer()) continue;

      fitMapToboCHE(map, section, { duration: 0 });
    }
  };

  window.addEventListener("resize", doFit);
  window.addEventListener("orientationchange", doFit);
}


async function addSectionGeojsonOverlay(map, { title, geojsonUrl, legendId, colorBy }) {
  const legendEl = document.getElementById(legendId);

  try {
    const gj = await fetchGeojsonCached(geojsonUrl);

    // pick color map
    const colorMap =
      title === "Road Networks" ? ROAD_TYPE_COLORS :
      title === "Contours" ? CONTOUR_LAYER_COLORS :
      {};

    // unique values present in data (for legend)
    const present = new Set((gj.features || []).map(f => f?.properties?.[colorBy]).filter(Boolean));

    const legendItems = Object.entries(colorMap)
      .filter(([k]) => present.has(k))
      .map(([k, color]) => ({ color, label: k, type: "line" }));

    // fallback if none matched
    const finalLegendItems = legendItems.length
      ? legendItems
      : [{ color: "#888888", label: "Legend item (add later)", type: "line" }];

    // update legend
    updateLegend(legendEl, {
      title,
      tilesetId: null,
      isVector: false,
      tilejson: null,
      styleUrl: null,
      legendItems: finalLegendItems
    });

    // add source
    const key = `${map.getContainer().id}-geojson-${tilesetKeySafe(title)}`;
    const sourceId = `section-gj-src-${key}`;

    if (!map.getSource(sourceId)) {
      map.addSource(sourceId, { type: "geojson", data: gj });
    }

    const beforeId = map.__extraBottomLayerId || findFirstSymbolLayerId(map);

    // line color by property
    const lineColor = buildMatchExpression(colorBy, colorMap, "#ffffff");

    // line width rules
    const widthExpr =
      title === "Road Networks"
        ? ["match", ["get", colorBy],
            "Primary Road", 1.5,
            "Secondary Road", 1.5,
            "Tertiary Road", 1.5,
            "Off Road", 2.0,
            2
          ]
        : ["match", ["get", colorBy],
            "Contour Major", 1.8,
            "Contour Minor", 1,
            "Contour Intermediate", 1.1,
            1.5
          ];

    // ✅ add main line layer
    const layerId = `section-gj-line-${key}`;
    if (!map.getLayer(layerId)) {
      map.addLayer({
        id: layerId,
        type: "line",
        source: sourceId,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": lineColor,
          "line-width": widthExpr,
          "line-opacity": 0.95
        }
      }, beforeId);
    }

    // ✅ CONTOUR LABELS (only for section-03 / Contours)
    if (title === "Contours") {
      const labelLayerId = `section-gj-contour-label-${key}`;

      if (!map.getLayer(labelLayerId)) {
        map.addLayer({
          id: labelLayerId,
          type: "symbol",
          source: sourceId,
          minzoom: 15, // ✅ only visible at zoom >= 15
          layout: {
            "symbol-placement": "line",
            "symbol-spacing": 250,

            // ✅ round decimals (1269.5 -> 1270)
            "text-field": [
              "to-string",
              ["round", ["to-number", ["get", "Contour"]]]
            ],

            "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
            "text-size": [
              "interpolate", ["linear"], ["zoom"],
              15, 11,
              18, 13,
              22, 15
            ],

            "text-rotation-alignment": "map",
            "text-keep-upright": true,
            "text-max-angle": 30,

            "text-allow-overlap": false,
            "text-ignore-placement": false,
            "text-padding": 2
          },
          paint: {
            "text-color": "#111111",
            "text-halo-color": "rgba(255,255,255,0.95)",
            "text-halo-width": 1.6,
            "text-halo-blur": 0.6,
            "text-opacity": 1
          }
        }, beforeId);
      }
    }

    // fit bounds (optional)
    // const b = geojsonBounds(gj);
    // if (b) map.fitBounds(b, { padding: 40, duration: 0 });

  } catch (error) {
    console.error(error);
    updateLegend(legendEl, { title, error });
  }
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

// Decide icon + color based on Name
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

  for (const r of rules) if (r.test.test(n)) return r;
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

function toTitleCase(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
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
async function enableExtraGeojsonOverlays(map, sectionInfo = {}) {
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
      id: fillId, type: 'fill', source: srcId,
      paint: { 'fill-color': '#ffffff', 'fill-opacity': 0 }
    }, beforeId);
    trackBottomLayer(fillId);

    const outlineId = `extra-${ns}-boundary-outline`;
    map.addLayer({
      id: outlineId, type: 'line', source: srcId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#000000', 'line-width': 4, 'line-opacity': 1 }
    }, beforeId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [fillId, outlineId] });
  }

// 2) Roads  ✅ colored by road_type_ + labels by road_name (zoom>=18)
// 2) Roads (colored by road_type_ + Off Road dashed red + labels)
{
  const srcId = `extra-${ns}-road-src`;
  const gj = await fetchGeojsonCached(EXTRA_GEOJSON.road);
  map.addSource(srcId, { type: 'geojson', data: gj });

  // shared width expression (your preferred widths)
  const roadWidthExpr = [
    "match", ["get", "road_type_"],
    "Primary Road", 2.6,
    "Secondary Road", 2.2,
    "Tertiary Road", 1.8,
    "Off Road", 1.4,
    1.6
  ];

  // ---------- A) Solid roads (EXCEPT Off Road) ----------
  const solidId = `extra-${ns}-road-line-solid`;

  const solidColorExpr = buildMatchExpression("road_type_", ROAD_TYPE_COLORS, "#ff0000");

  map.addLayer({
    id: solidId,
    type: "line",
    source: srcId,
    filter: [
      "all",
      ["==", ["geometry-type"], "LineString"],
      ["!=", ["get", "road_type_"], "Off Road"]
    ],
    layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": solidColorExpr,
      "line-width": [
        "interpolate", ["linear"], ["zoom"],
        12, ["*", roadWidthExpr, 0.8],
        16, roadWidthExpr,
        20, ["*", roadWidthExpr, 1.25]
      ],
      "line-opacity": 0.95
    }
  }, beforeId);

  trackBottomLayer(solidId);

  // ---------- B) Off Road (bright red dashed) ----------
  const offId = `extra-${ns}-road-line-offroad`;

  map.addLayer({
    id: offId,
    type: "line",
    source: srcId,
    filter: [
      "all",
      ["==", ["geometry-type"], "LineString"],
      ["==", ["get", "road_type_"], "Off Road"]
    ],
    layout: {
      "line-join": "round",
      "line-cap": "butt" // dashed looks cleaner with butt caps
    },
    paint: {
      "line-color": "#ff0000",
      "line-width": [
        "interpolate", ["linear"], ["zoom"],
        12, 1.0,
        16, 1.4,
        20, 1.8
      ],
      // ✅ dash pattern (gets slightly longer at higher zoom)
      "line-dasharray": [
      "step",
      ["zoom"],
      ["literal", [1.2, 1.2]],
      16, ["literal", [2.0, 2.0]],
      20, ["literal", [3.0, 3.0]]
    ],
      "line-opacity": 1
    }
  }, beforeId);

  // ---------- C) Road labels (road_name), only zoom >= 18 ----------
  const labelId = `extra-${ns}-road-label`;

  map.addLayer({
    id: labelId,
    type: "symbol",
    source: srcId,
    minzoom: 13,
    filter: [
      "all",
      ["==", ["geometry-type"], "LineString"],
      // show if either field exists AND not empty
      ["any", ["has", "road_name"], ["has", "road_type_"]],
      ["!=", ["coalesce", ["get", "road_name"], ["get", "road_type_"], ""], ""]
    ],
    layout: {
      "symbol-placement": "line",
      "symbol-spacing": 350,
      "text-field": ["coalesce", ["get", "road_name"], ["get", "road_type_"]],
      "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
      "text-size": [
        "interpolate", ["linear"], ["zoom"],
        13, 12,
        17, 14,
        20, 16
      ],
      "text-max-width": 10,
      "text-keep-upright": true,
      "text-rotation-alignment": "map",
      "text-pitch-alignment": "map",
      "text-allow-overlap": false,
      "text-ignore-placement": false,
      "text-padding": 2
    },
    paint: {
      "text-color": "#111111",
      "text-halo-color": "rgba(255,255,255,0.95)",
      "text-halo-width": 2,
      "text-halo-blur": 0.6,
      "text-opacity": 1
    }
  });

  map.__extraOverlays.items.push({
    sourceId: srcId,
    layerIds: [solidId, offId, labelId]
  });
}



  // 3) Rivers
  {
    const srcId = `extra-${ns}-river-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.river);
    map.addSource(srcId, { type: 'geojson', data: gj });

    const lineId = `extra-${ns}-river-line`;
    map.addLayer({
      id: lineId, type: 'line', source: srcId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#99ddff', 'line-width': 1.5, 'line-opacity': 0.95 }
    }, beforeId);
    trackBottomLayer(lineId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [lineId] });
  }

// 4) POI (points with icon markers)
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

      // ✅ label
      'text-field': ['get', '_label'],
      'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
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
      'text-ignore-placement': true,

      // ✅ keep labels from colliding too much
      'text-padding': 2,

      // ✅ optional: let Mapbox try alternate anchors if tight
      // 'text-variable-anchor': ['top', 'top-left', 'top-right', 'bottom'],
      // 'text-radial-offset': 1.1,
    },
    paint: {
      // ✅ ALWAYS readable: white text + thick dark halo
      'text-color': '#000000',
      'text-halo-color': 'rgba(255, 255, 255, 1)',
      'text-halo-width': [
        'interpolate', ['linear'], ['zoom'],
        14, 2.2,
        18, 2.6,
        22, 3.0
      ],
      'text-halo-blur': 0.6,

      // ✅ label background “chip” (super effective on busy rasters)
      'text-background-color': 'rgba(0,0,0,1)',
      'text-background-padding': [2, 4],
      'text-background-radius': 3,

      // optional
      'text-opacity': 1
    }
  }, beforeId);

  trackBottomLayer(layerId);
  map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [layerId] });
}

// 1.5) Existing Buildings (polygons) ✅ dotted yellow outline + labels (zoom>=15)
{
  const srcId = `extra-${ns}-building-src`;
  const gj = await fetchGeojsonCached(EXTRA_GEOJSON.building);

  if (!map.getSource(srcId)) {
    map.addSource(srcId, { type: "geojson", data: gj });
  }

  const outlineId = `extra-${ns}-building-outline`;
  if (!map.getLayer(outlineId)) {
    map.addLayer({
      id: outlineId,
      type: "line",
      source: srcId,
      filter: ["==", ["geometry-type"], "Polygon"],
      layout: {
        "line-join": "round",
        "line-cap": "round" // ✅ round caps make it look “dotted”
      },
      paint: {
        "line-color": "#000000",
        "line-width": [
          "interpolate", ["linear"], ["zoom"],
          10, 0.8,
          14, 1.3,
          18, 2.2
        ],
        // ✅ dotted look (small dash + big gap)
        "line-dasharray": ["literal", [0.35, 2.2]],
        "line-opacity": 0.95
      }
    }, beforeId);
  }

  const labelId = `extra-${ns}-building-label`;
  if (!map.getLayer(labelId)) {
    map.addLayer({
      id: labelId,
      type: "symbol",
      source: srcId,
      minzoom: 15,
      filter: [
        "all",
        ["==", ["geometry-type"], "Polygon"],
        ["has", "Names"],
        ["!=", ["get", "Names"], ""]
      ],
      layout: {
        "text-field": ["get", "Names"],
        "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
        "text-size": [
          "interpolate", ["linear"], ["zoom"],
          15, 13,
          18, 15,
          22, 17
        ],
        "text-anchor": "center",
        "text-allow-overlap": false,
        "text-ignore-placement": false,
        "text-padding": 2
      },
      paint: {
        "text-color": "#111111",
        "text-halo-color": "rgba(255,255,255,0.95)",
        "text-halo-width": 1.8,
        "text-halo-blur": 0.4,
        "text-opacity": 1
      }
    }, beforeId);
  }

  // track for cleanup with your existing system
  map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [outlineId, labelId] });
}

// 5) Safari Offroad Ant Path (ONLY for section-01 and section-15)
  if (shouldShowSafariAntPath(sectionInfo.title, sectionInfo.sectionId)) {
    // put it above your other overlays but below symbols
    const beforeIdSafari = findFirstSymbolLayerId(map);
    await addSafariAntPathOverlay(map, beforeIdSafari, ns);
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
  } catch (_) {}
}

function destroyMapForIndex(idx) {
  if (idx < 0 || idx >= SECTIONS.length) return;
  const s = SECTIONS[idx];
  const map = mapObjBySectionId.get(s.sectionId) || mapsBySectionId.get(s.sectionId);
  if (!map) return;

  saveCamera(s.sectionId, map);
  try { map.remove(); } catch (_) {}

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
      // ✅ style per section if provided, else common base style
      style: s.styleUrl || COMMON_MAP_STYLE,
       center: cam?.center || (isSmallScreen() ? SMALL_CENTER : DEFAULT_CENTER),
      zoom: cam?.zoom ?? (isSmallScreen()? SMALL_ZOOM: (s.defaultZoom ?? 13.7)),
      bearing: cam?.bearing ?? 0,
      pitch: cam?.pitch ?? 0
    });

    bindFullscreenInteraction(map, s);
    mapObjBySectionId.set(s.sectionId, map);
    addFullscreenAndScrollZoom(map, s.legendId,s);
    map.on('moveend', () => saveCamera(s.sectionId, map));

    map.on('load', async () => {

      await enableExtraGeojsonOverlays(map, { title: s.title, sectionId: s.sectionId });

      // ✅ If this section uses a styleUrl, do NOT add tileset overlay.
      if (s.styleUrl) {
    const legendEl = document.getElementById(s.legendId);
    updateLegend(legendEl, {
      title: s.title,
      styleUrl: s.styleUrl,
      tilesetId: null,
      isVector: false,
      tilejson: null
    });
  } 
   else if (s.geojsonUrl) {
    await addSectionGeojsonOverlay(map, {
      title: s.title,
      geojsonUrl: s.geojsonUrl,
      legendId: s.legendId,
      colorBy: s.colorBy
    });
  } 
  else {
    await addTilesetOverlay(map, { title: s.title, tilesetId: s.tilesetId, legendId: s.legendId });
  }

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

document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("heroVideo");
  if (!video) return;

  const PAUSE_MS = 6000;

  video.addEventListener("ended", () => {
    // stay on last frame
    video.pause();
    video.currentTime = video.duration;

    setTimeout(() => {
      video.currentTime = 0;
      video.play().catch(() => {
        // autoplay can be blocked in some cases; muted usually avoids this
      });
    }, PAUSE_MS);
  });
});


function parseYouTubeUrl(url) {
  try {
    const u = new URL(url);

    // video id
    let id = u.searchParams.get("v");
    if (!id && u.hostname.includes("youtu.be")) {
      id = u.pathname.replace("/", "");
    }

    // start time
    let start = 0;

    // ?t=88s or ?t=88
    const t = u.searchParams.get("t");
    if (t) start = parseTimeToSeconds(t);

    // also support &start=xx
    const s = u.searchParams.get("start");
    if (s && !isNaN(Number(s))) start = Number(s);

    return { id, start };
  } catch (e) {
    return { id: null, start: 0 };
  }
}

function parseTimeToSeconds(t) {
  // supports "88", "88s", "1m28s", "1h2m3s"
  const str = String(t).trim().toLowerCase();

  if (/^\d+$/.test(str)) return Number(str);
  if (/^\d+s$/.test(str)) return Number(str.replace("s", ""));

  let sec = 0;
  const h = str.match(/(\d+)h/);
  const m = str.match(/(\d+)m/);
  const s = str.match(/(\d+)s/);

  if (h) sec += Number(h[1]) * 3600;
  if (m) sec += Number(m[1]) * 60;
  if (s) sec += Number(s[1]);

  return sec || 0;
}

function initMiniYouTubeEmbeds(root = document) {
  const boxes = root.querySelectorAll(".media-youtube[data-youtube]");
  boxes.forEach((box) => {
    // prevent double init
    if (box.__ytReady) return;
    box.__ytReady = true;

    const url = box.getAttribute("data-youtube");
    const { id, start } = parseYouTubeUrl(url);
    if (!id) {
      box.innerHTML = `<div style="padding:10px;font-size:12px;">Invalid YouTube URL</div>`;
      return;
    }

    const thumbUrl = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

    // initial UI (thumbnail + play)
    box.innerHTML = `
      <div class="yt-thumb" style="background-image:url('${thumbUrl}')"></div>
      <div class="yt-overlay"></div>
      <div class="yt-play" aria-label="Play"></div>
    `;

    // click to play inside same div
    box.addEventListener("click", () => {
  // ✅ pause section voice so YouTube audio is clear
  pauseVoiceForYoutube();

  const src =
    `https://www.youtube.com/embed/${id}` +
    `?autoplay=1&mute=0&rel=0&modestbranding=1&playsinline=1` +
    (start ? `&start=${start}` : "");

  box.innerHTML = `<iframe
    src="${src}"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowfullscreen
    title="YouTube video"
  ></iframe>`;
}, { once: true });

  });
}


/* -------------------------- LEGEND VISIBILITY OBS -------------------------- */
function initLegendObserver() {
  const mapToLegend = new Map(SECTIONS.map(s => [s.mapId, s.legendId]));
  const allLegends = () => SECTIONS.map(s => document.getElementById(s.legendId)).filter(Boolean);
  const ratios = new Map(SECTIONS.map(s => [s.mapId, 0]));

function hideAll() {
  const fsId = document.fullscreenElement?.id;

  for (const el of allLegends()) {
    // ✅ don't hide the legend currently shown in fullscreen
    if (fsId && FS_LEGEND_REGISTRY.has(fsId) && FS_LEGEND_REGISTRY.get(fsId).legendEl === el) continue;
    el.classList.add('hidden');
  }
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

    if (!bestMapId || bestRatio < 0.2) {
  hideAll();
  pauseVoice({ saveTime: true });
  return;
}


    const idx = sectionIndexByMapId(bestMapId);
if (idx !== -1) {
  setActiveSectionByIndex(idx);

  // ✅ play voice for the active section
  const activeSection = SECTIONS[idx];
  activateVoiceForSection(activeSection);
}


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

// --- Fullscreen legend mover (global) ---
const FS_LEGEND_REGISTRY = new Map(); // mapContainerId -> { legendEl, parent, next }
let FS_ACTIVE = null; // { mapId, legendEl }

function registerLegendForFullscreen(mapId, legendId) {
  const legendEl = document.getElementById(legendId);
  if (!legendEl) return;

  // store original placement once
  if (!FS_LEGEND_REGISTRY.has(mapId)) {
    FS_LEGEND_REGISTRY.set(mapId, {
      legendEl,
      parent: legendEl.parentNode,
      next: legendEl.nextSibling
    });
  }
}

function restoreActiveLegend() {
  if (!FS_ACTIVE) return;

  const { mapId, legendEl } = FS_ACTIVE;
  const rec = FS_LEGEND_REGISTRY.get(mapId);
  if (!rec) return;

  legendEl.classList.remove('legend--in-fullscreen');

  // put back to original place
  if (rec.parent) {
    if (rec.next && rec.next.parentNode === rec.parent) rec.parent.insertBefore(legendEl, rec.next);
    else rec.parent.appendChild(legendEl);
  }

  FS_ACTIVE = null;
}

// IMPORTANT: single fullscreenchange listener
document.addEventListener('fullscreenchange', () => {
  const fsEl = document.fullscreenElement;

  // if exiting fullscreen OR switching fullscreen target, restore old legend
  if (!fsEl || !fsEl.id || (FS_ACTIVE && FS_ACTIVE.mapId !== fsEl.id)) {
    restoreActiveLegend();
  }

  // if entering fullscreen on a map container that has a legend
  if (fsEl && fsEl.id && FS_LEGEND_REGISTRY.has(fsEl.id)) {
    const rec = FS_LEGEND_REGISTRY.get(fsEl.id);
    const legendEl = rec.legendEl;

    legendEl.classList.remove('hidden');       // ensure visible
    legendEl.classList.remove('legend-hide-on-small'); // ✅ IMPORTANT for mobile/tablet
    legendEl.classList.add('legend--in-fullscreen');

    // move legend inside fullscreen element
    fsEl.appendChild(legendEl);

    FS_ACTIVE = { mapId: fsEl.id, legendEl };
  }
});



function resetToDefaultView(map, opts = {}) {
  if (!map) return;

  const center = opts.center || DEFAULT_CENTER;
  const zoom   = (opts.zoom ?? DEFAULT_ZOOM);

  map.stop();
  map.easeTo({
    center,
    zoom,
    bearing: 0,
    pitch: 0,
    duration: opts.duration ?? 600
  });
}


// ant path

function shouldShowSafariAntPath(sectionTitle, sectionId) {
  // ✅ Only section-01 and section-15
  return sectionId === "section-01" || sectionId === "section-15"
    // (optional extra safety if you rename ids)
    || sectionTitle === "Master Plan" || sectionTitle === "Road Networks";
}

function startAntPathAnimation(map, layerId) {
  // Prevent double animations
  if (!map.__antPath) map.__antPath = {};
  if (map.__antPath[layerId]?.running) return;

  const dashFrames = [
    [0, 4, 3],
    [0.5, 4, 2.5],
    [1, 4, 2],
    [1.5, 4, 1.5],
    [2, 4, 1],
    [2.5, 4, 0.5],
    [3, 4, 0],
    [0, 1, 3], // little “jump” to keep it lively
  ];

  let frame = 0;
  let rafId = null;
  let lastTime = 0;

  const state = map.__antPath[layerId] = { running: true, rafId: null };

  const step = (t) => {
    if (!state.running) return;

    // ~10 fps is smooth and cheap
    if (t - lastTime > 100) {
      lastTime = t;

      if (map.getLayer(layerId)) {
        map.setPaintProperty(layerId, "line-dasharray", dashFrames[frame]);
      } else {
        // layer removed => stop
        state.running = false;
        return;
      }

      frame = (frame + 1) % dashFrames.length;
    }

    rafId = requestAnimationFrame(step);
    state.rafId = rafId;
  };

  rafId = requestAnimationFrame(step);
  state.rafId = rafId;

  // stop animation if map is destroyed
  map.once("remove", () => {
    state.running = false;
    if (state.rafId) cancelAnimationFrame(state.rafId);
  });
}

async function addSafariAntPathOverlay(map, beforeId, ns) {
  const srcId = `extra-${ns}-safari-src`;
  if (map.getSource(srcId)) return;

  const gj = await fetchGeojsonCached(EXTRA_GEOJSON.safari);
  map.addSource(srcId, { type: "geojson", data: gj });

  // Base line (under) for contrast
  const baseId = `extra-${ns}-safari-base`;
  map.addLayer({
    id: baseId,
    type: "line",
    source: srcId,
    filter: ["==", ["geometry-type"], "LineString"],
    layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": "rgba(253, 253, 0, 0.65)",
      "line-width": [
        "interpolate", ["linear"], ["zoom"],
        10, 2,
        14, 3.2,
        18, 4.2
      ],
      "line-opacity": 1
    }
  }, beforeId);

  // Animated “ants” (over)
  const antId = `extra-${ns}-safari-ant`;
  map.addLayer({
    id: antId,
    type: "line",
    source: srcId,
    filter: ["==", ["geometry-type"], "LineString"],
    layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": "#000000",
      "line-width": [
        "interpolate", ["linear"], ["zoom"],
        10, 1.3,
        14, 2.0,
        18, 2.6
      ],
      "line-dasharray": [0, 4, 6], // ✅ initial frame (animation will update this)
      "line-opacity": 1
    }
  }, beforeId);

  startAntPathAnimation(map, antId);

  // Track for removal with your existing system
  map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [baseId, antId] });
}

function initHeroBottomStickyMenu() {
  const nav = document.getElementById('story-nav');
  if (!nav) return;

  const setNavHeightVar = () => {
    document.documentElement.style.setProperty('--story-nav-h', `${nav.offsetHeight}px`);
  };

  setNavHeightVar();
  window.addEventListener('resize', setNavHeightVar);
}

function initLegendHideWhenTextVisibleOnSmall() {
  const mqLaptop = window.matchMedia('(min-width: 992px)'); // ✅ laptop and above

  const cardEls = document.querySelectorAll('.story-section .map-sidebar .card:first-child');

  const obs = new IntersectionObserver((entries) => {
    // ✅ Do nothing on laptop
    if (mqLaptop.matches) {
      for (const entry of entries) {
        const section = entry.target.closest('.story-section');
        const legend = section?.querySelector('.legend');
        if (legend) legend.classList.remove('legend-hide-on-small');
      }
      return;
    }

    for (const entry of entries) {
      const section = entry.target.closest('.story-section');
      const legend = section?.querySelector('.legend');
      if (!legend) continue;

      const textVisible = entry.isIntersecting && entry.intersectionRatio > 0.12;
      legend.classList.toggle('legend-hide-on-small', textVisible);
    }
  }, { threshold: [0, 0.12, 0.25, 0.5, 0.75, 1] });

  cardEls.forEach(el => obs.observe(el));

  // ✅ If user rotates / resizes to laptop, immediately show legends again
  mqLaptop.addEventListener?.('change', () => {
    if (mqLaptop.matches) {
      document.querySelectorAll('.legend').forEach(l => l.classList.remove('legend-hide-on-small'));
    }
  });
}

function isLaptopView() {
  return window.matchMedia('(min-width: 992px)').matches; // Bootstrap lg+
}

function setMapInteractions(map, enabled) {
  const canvas = map.getCanvas();
  const container = map.getContainer();

  if (enabled) {
    // ✅ FULLSCREEN: full interactions
    map.scrollZoom.enable();
    map.dragPan.enable();
    map.dragRotate.enable();
    map.doubleClickZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();
    map.touchZoomRotate.enable();

    container.classList.add('is-fullscreen');
    canvas.style.touchAction = 'none';
    canvas.style.pointerEvents = 'auto';
  } else {
    // ✅ NORMAL STORY VIEW:
    // Always keep scrollZoom OFF so page scroll doesn't zoom the map
    map.scrollZoom.disable();

    // Keep these OFF in story mode (prevents accidental zoom/rotate)
    map.doubleClickZoom.disable();
    map.boxZoom.disable();
    map.keyboard.disable();
    map.dragRotate.disable();
    map.touchZoomRotate.disable();

    container.classList.remove('is-fullscreen');
    canvas.style.pointerEvents = 'auto';

    if (isLaptopView()) {
      // ✅ Laptop: allow drag + click without fullscreen
      map.dragPan.enable();
      canvas.style.touchAction = 'auto';
    } else {
      // ✅ Mobile/Tablet: lock map so page scroll works
      map.dragPan.disable();
      canvas.style.touchAction = 'pan-y';
    }
  }
}


function bindFullscreenInteraction(map, sectionInfo = {}) {
  const el = map.getContainer();

  // start in normal story view mode
  setMapInteractions(map, false);

  let wasFs = false;

  function onFsChange() {
    const isFs = document.fullscreenElement === el;

    setMapInteractions(map, isFs);

    // (keep your existing exit fullscreen reset logic here if you want)
    if (wasFs && !isFs) {
      resetToDefaultView(map, {
        center: isSmallScreen() ? SMALL_CENTER : DEFAULT_CENTER,
        zoom: isSmallScreen() ? SMALL_ZOOM : (sectionInfo.defaultZoom ?? DEFAULT_ZOOM),
        duration: 600
      });
    }

    wasFs = isFs;
  }

  function onResizeModeChange() {
    // only re-apply when NOT fullscreen
    if (document.fullscreenElement !== el) setMapInteractions(map, false);
  }

  document.addEventListener('fullscreenchange', onFsChange);
  window.addEventListener('resize', onResizeModeChange);
  window.addEventListener('orientationchange', onResizeModeChange);

  map.once('remove', () => {
    document.removeEventListener('fullscreenchange', onFsChange);
    window.removeEventListener('resize', onResizeModeChange);
    window.removeEventListener('orientationchange', onResizeModeChange);
  });
}





/* --------------------------------- START ---------------------------------- */
window.addEventListener('DOMContentLoaded', () => {
  initNavbarScroller('.map-list', 'scroll-left', 'scroll-right');
  initHeroMenuToggle();
  initLazyMaps();
  initLegendObserver();
  initMiniYouTubeEmbeds();
  initLegendHideWhenTextVisibleOnSmall();
});


