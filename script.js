// Resort Storymap - Mapbox implementation (23 sections)

// Mapbox token
mapboxgl.accessToken =
  "pk.eyJ1IjoibWlkaHVuYWdzcnQiLCJhIjoiY2xvZDltY29jMDRmeDJqbWxzMjA1bXo0dCJ9.Sl1qAid2pq6viD8pZUMIOw";

// Common style for maps that use tileset overlays:
const COMMON_MAP_STYLE = "mapbox://styles/midhunagsrt/cmknkihv1002001sdhxmmgsqh";

// EXTRA overlays from local GeoJSON files (toggle ON/OFF)
const EXTRA_GEOJSON = {
  boundary: "data/boCHE_boundary.geojson",
  poi: "data/boCHE_POI.geojson",
  road: "data/road.geojson",
  river: "data/river.geojson",
  safari: "data/Safari_OffRoad.geojson",
  building: "data/Boche_existing_buildings.geojson",
};

// Default views
const DEFAULT_CENTER = [76.11494, 11.52965];
const DEFAULT_ZOOM = 13.6;

// Mobile + Tablet default view
const SMALL_CENTER = [76.12402, 11.52985];
const SMALL_ZOOM = 12.5;

const VOICE_GAP_MS = 5000;     // ✅ 5s gap between replays
let VOICE_REPLAY_TIMER = null;

// ================================
// GLOBAL VOICE PLAYER UI (NEW)
// ================================
const VOICE_PLAYER = {
  el: null,
  audio: null,
  titleEl: null,
  playBtn: null,
  backBtn: null,
  fwdBtn: null,
  range: null,
  curEl: null,
  durEl: null,
  seeking: false,
};

function fmtTime(sec) {
  sec = Math.max(0, Number(sec) || 0);
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Force hide player when hero visible
(function bindHeroPlayerVisibility(){
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const obs = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle("hero-in-view", entry.isIntersecting && entry.intersectionRatio > 0.2);
  }, { threshold: [0, 0.2, 0.4] });

  obs.observe(hero);
})();


function syncVoicePlayerUI() {
  if (!VOICE_PLAYER.el || !VOICE?.audio) return;

  const a = VOICE.audio;
  const playing = !!a.src && !a.paused;

  VOICE_PLAYER.playBtn.textContent = playing ? "⏸" : "▶";

  const cur = Number(a.currentTime) || 0;
  const dur = Number(a.duration) || 0;

  VOICE_PLAYER.curEl.textContent = fmtTime(cur);
  VOICE_PLAYER.durEl.textContent = Number.isFinite(dur) && dur > 0 ? fmtTime(dur) : "0:00";

  if (!VOICE_PLAYER.seeking) {
    const max = Number(VOICE_PLAYER.range.max) || 1000;
    const frac = (Number.isFinite(dur) && dur > 0) ? (cur / dur) : 0;

    VOICE_PLAYER.range.value = String(Math.round(frac * max));

    // ✅ ADD THESE 2 LINES HERE
    const pct = Math.round(frac * 100);
    VOICE_PLAYER.range.style.setProperty("--vp-pct", `${pct}%`);
  }
}


function bindVoiceEndedReplayHandler() {
  if (!VOICE.audio || VOICE.audio.__endedBound) return;
  VOICE.audio.__endedBound = true;

  VOICE.audio.addEventListener("ended", () => {
    syncVoicePlayerUI();
    clearVoiceReplayTimer();

    const sectionIdAtEnd = VOICE.activeSectionId;
    if (!VOICE.enabled || VOICE.pausedByYoutube || !sectionIdAtEnd) return;

    VOICE_REPLAY_TIMER = setTimeout(async () => {
      if (!VOICE.enabled) return;
      if (VOICE.pausedByYoutube) return;
      if (VOICE.activeSectionId !== sectionIdAtEnd) return;

      try { VOICE.audio.currentTime = 0; } catch (_) {}
      await playVoice();
    }, VOICE_GAP_MS);
  });
}


function setVoicePlayerTitleForSection(section) {
  if (!VOICE_PLAYER.titleEl) return;
  const t = section?.title ? `${section.title} — Voiceover` : "Voiceover";
  VOICE_PLAYER.titleEl.textContent = t;
  VOICE_PLAYER.titleEl.title = t;
}

function createGlobalVoicePlayer() {
  if (VOICE_PLAYER.el) return;

  const el = document.createElement("div");
  el.className = "voice-player";
  el.innerHTML = `
    <button class="vp-btn vp-skip" data-skip="-10" aria-label="Back 10 seconds">⏪</button>
    <button class="vp-btn vp-play" aria-label="Play/Pause">⏸</button>
    <button class="vp-btn vp-skip" data-skip="10" aria-label="Forward 10 seconds">⏩</button>

    <div class="vp-bar">
      <div class="vp-title" title="Voiceover">Voiceover</div>
      <input class="vp-range" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek"/>
      <div class="vp-time">
        <span class="vp-cur">0:00</span>
        <span class="vp-sep">/</span>
        <span class="vp-dur">0:00</span>
      </div>
    </div>

    <audio class="vp-audio" preload="auto" playsinline></audio>
  `;
  document.body.appendChild(el);

  VOICE_PLAYER.el = el;
  VOICE_PLAYER.audio = el.querySelector(".vp-audio");
  VOICE_PLAYER.titleEl = el.querySelector(".vp-title");
  VOICE_PLAYER.playBtn = el.querySelector(".vp-play");
  VOICE_PLAYER.backBtn = el.querySelector('.vp-skip[data-skip="-10"]');
  VOICE_PLAYER.fwdBtn  = el.querySelector('.vp-skip[data-skip="10"]');
  VOICE_PLAYER.range = el.querySelector(".vp-range");
  VOICE_PLAYER.curEl = el.querySelector(".vp-cur");
  VOICE_PLAYER.durEl = el.querySelector(".vp-dur");

  // ✅ set VOICE audio to this UI's <audio>
  VOICE.audio = VOICE_PLAYER.audio;

  // ✅ bind progress updates from the real playing audio
VOICE.audio.addEventListener("timeupdate", () => {
  if (!VOICE_PLAYER.seeking) syncVoicePlayerUI();
});
VOICE.audio.addEventListener("loadedmetadata", syncVoicePlayerUI);
VOICE.audio.addEventListener("play", syncVoicePlayerUI);
VOICE.audio.addEventListener("pause", syncVoicePlayerUI);

  // play/pause
  VOICE_PLAYER.playBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!VOICE.audio.src) return;

    if (VOICE.audio.paused) {
      VOICE.pausedByYoutube = false;
      try { await VOICE.audio.play(); } catch (_) {}
    } else {
      VOICE.audio.pause();
    }

    bindVoiceEndedReplayHandler();

    syncVoicePlayerUI();
  });

  // skip buttons
  el.querySelectorAll(".vp-skip").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const dt = Number(btn.getAttribute("data-skip") || "0");
      try {
        VOICE.audio.currentTime = Math.max(0, (VOICE.audio.currentTime || 0) + dt);
      } catch (_) {}
      syncVoicePlayerUI();
    });
  });

  // seek
 VOICE_PLAYER.range.addEventListener("input", () => {
  VOICE_PLAYER.seeking = true;

  const max = Number(VOICE_PLAYER.range.max) || 1000;
  const v = Number(VOICE_PLAYER.range.value) || 0;
  const frac = max ? v / max : 0;

  // ✅ ADD THESE 2 LINES HERE
  const pct = Math.round(frac * 100);
  VOICE_PLAYER.range.style.setProperty("--vp-pct", `${pct}%`);

  const dur = Number(VOICE.audio.duration) || 0;
  if (Number.isFinite(dur) && dur > 0) {
    VOICE_PLAYER.curEl.textContent = fmtTime(frac * dur);
  }
});


  VOICE_PLAYER.range.addEventListener("change", () => {
    const max = Number(VOICE_PLAYER.range.max) || 1000;
    const v = Number(VOICE_PLAYER.range.value) || 0;
    const frac = max ? v / max : 0;

    const dur = Number(VOICE.audio.duration) || 0;
    if (Number.isFinite(dur) && dur > 0) {
      try { VOICE.audio.currentTime = frac * dur; } catch (_) {}
    }

    VOICE_PLAYER.seeking = false;
    syncVoicePlayerUI();
  });

  // audio events

  syncVoicePlayerUI();
}

function bindVoicePlayerFullscreenMover() {
  if (document.__vpFsBound) return;
  document.__vpFsBound = true;

  let originalParent = null;
  let originalNext = null;

  document.addEventListener("fullscreenchange", () => {
    const vp = document.querySelector(".voice-player");
    if (!vp) return;

    const fsEl = document.fullscreenElement;

    // entering fullscreen: move player inside fullscreen element
    if (fsEl) {
      originalParent = vp.parentNode;
      originalNext = vp.nextSibling;
      fsEl.appendChild(vp);
      vp.style.position = "absolute";
      vp.style.left = "50%";
      vp.style.bottom = "14px";
      vp.style.transform = "translateX(-50%)";
      vp.style.zIndex = "999999";
      return;
    }

    // exiting fullscreen: restore player back to body
    if (originalParent) {
      if (originalNext && originalNext.parentNode === originalParent) {
        originalParent.insertBefore(vp, originalNext);
      } else {
        originalParent.appendChild(vp);
      }
    }

    vp.style.position = "fixed";
    vp.style.left = "50%";
    vp.style.bottom = "14px";
    vp.style.transform = "translateX(-50%)";
    vp.style.zIndex = "99999";
  });
}

/* ==========================================================================
   1) RESPONSIVE HELPERS + SMALL UTILITIES
   ========================================================================== */

function isLaptopView() {
  return window.matchMedia("(min-width: 992px)").matches; // Bootstrap lg+
}
function isSmallScreen() {
  return !isLaptopView(); // <= 991px
}

function safeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function findFirstSymbolLayerId(map) {
  const layers = map.getStyle()?.layers || [];
  for (const layer of layers) if (layer.type === "symbol") return layer.id;
  return undefined;
}

function tilesetKeySafe(id) {
  return String(id).replace(/[^a-zA-Z0-9_-]/g, "_");
}




// extras for labels
function styleHasGlyphs(map) {
  const style = map.getStyle?.();
  return !!style && typeof style.glyphs === "string" && style.glyphs.length > 0;
}

function safeBeforeId(map, id) {
  return id && map.getLayer(id) ? id : undefined;
}


/* ==========================================================================
   2) LEGEND DATA + COLOR RULES + SECTIONS
   ========================================================================== */

const CUSTOM_LEGENDS = {
  "Master Plan": [
    { color: "#e7fb8e", label: "Tea" },
    { color: "#37b363", label: "Cardamom" },
    { color: "#2a7312", label: "Survey" },
    { color: "#cd9efd", label: "Tea Factory" },
    { color: "#eac88b", label: "Others" },
    { color: "#e34a52", label: "Adventure Spot" },
    { color: "#c8d5b4", label: "Bird Sanctuary" },
    { color: "#99ddff", label: "River", type: "line" },
    { color: "#f1fd1c", label: "Road", type: "line" },
    { color: "#c45487", label: "Building" },
  ],
  "Average Wind Speed": [
    { color: "#f6ffd6", label: "Low Risk" },
    { color: "#ffffcc", label: "Very Low Risk" },
    { color: "#f2f498", label: "Moderate Risk" },
    { color: "#fdff00", label: "High Risk" },
    { color: "#e4e800", label: "Very High Risk" },
  ],
  "Forest Carbon Stock Distribution": [
    { color: "#FFF5B4", label: "Low Carbon Stock" },
    { color: "#FF924C", label: "Moderate Carbon Stock" },
    { color: "#46B535", label: "High Carbon Stock" },
  ],
  "Fire Exposure Index": [
    { color: "#9BCC00", label: "Very Low" },
    { color: "#6BA300", label: "Low Risk" },
    { color: "#FFEBC0", label: "Moderate" },
    { color: "#FFA690", label: "High Risk" },
    { color: "#A85924", label: "Very High Risk" },
  ],
  "Fire Outbreak Estimation": [
    { color: "#FEE08A", label: "Low Outbreak" },
    { color: "#FC8D58", label: "Moderate Outbreak" },
    { color: "#D73027", label: "High Outbreak" },
  ],
  "Fire Risk Assessment": [
    { color: "#ffffcb", label: "Very Low Risk" },
    { color: "#fed976", label: "Low Risk" },
    { color: "#fd8d3c", label: "Moderate Risk" },
    { color: "#e61a1a", label: "High Risk" },
    { color: "#ac002d", label: "Very High Risk" },
  ],
  "Flood and Drought Map": [
    { color: "#4e4e4e", label: "Severe Drought" },
    { color: "#d2be93", label: "Moderate" },
    { color: "#ffffbe", label: "Safe Zone" },
    { color: "#caffb2", label: "Moderate Flood" },
    { color: "#6273cc", label: "Severe Flood" },
  ],
  "Annual Mean Relative Humidity": [
    { color: "#FF1A00", label: "Very Low" },
    { color: "#FFD500", label: "Low" },
    { color: "#C6FF9B", label: "Moderate" },
    { color: "#5AD7FF", label: "High" },
    { color: "#560BFF", label: "Very High" },
  ],
  "Landslide Echo-change Assessment": [
    { color: "#6E9955", label: "Low Susceptibility" },
    { color: "#CCF09B", label: "Moderate" },
    { color: "#F5D283", label: "High" },
    { color: "#B07F73", label: "Very High" },
  ],
  "Land Surface Temperature": [
    { color: "#4977B8", label: "Very Low" },
    { color: "#93C3E0", label: "Low" },
    { color: "#FFFEBF", label: "Moderate" },
    { color: "#FD8D53", label: "High" },
    { color: "#D6321F", label: "Very High" },
  ],
  "Land Use and Land Cover": [
    { color: "#F1C511", label: "Adventure Spot" },
    { color: "#4CB6AC", label: "Bird Sanctuary" },
    { color: "#BEBEBE", label: "Building" },
    { color: "#8BC24A", label: "Cardamom" },
    { color: "#2D8EBF", label: "Check Dam" },
    { color: "#BEBEBE", label: "Others" },
    { color: "#FFD54F", label: "Parking" },
    { color: "#8E46AE", label: "Parking Lot" },
    { color: "#A5CEE2", label: "Pond" },
    { color: "#2D8EBF", label: "Public Toilet" },
    { color: "#1F78B4", label: "River" },
    { color: "#313131", label: "Road" },
    { color: "#E7D6AA", label: "Survey" },
    { color: "#45A149", label: "Tea" },
    { color: "#E67F22", label: "Tea Factory" },
    { color: "#0A316C", label: "Water Storage" },
  ],

  "Proposal for Pool Construction": [{ color: "#c7e786", label: "Proposed Suitability Zone" }],
  "Annual Mean Precipitation": [
    { color: "#B5E6FA", label: "Very Low" },
    { color: "#60BAF2", label: "Low" },
    { color: "#3D97E0", label: "Moderate" },
    { color: "#2689DE", label: "High" },
    { color: "#0165CD", label: "Very High" },
  ],
  "Site Suitability": [
    { color: "#000000", label: "No Suitability" },
    { color: "#ff0000", label: "Peripheral Suitability" },
    { color: "#fad59a", label: "Favourable Suitability" },
  ],
  "Slope": [
    { color: "#F9F1CA", label: "Nearly Flat" },
    { color: "#E8D295", label: "Gentle Slope" },
    { color: "#D1A74E", label: "Moderate Slope" },
    { color: "#A36A0F", label: "Steep Slope" },
    { color: "#000000", label: "Very Steep Slope" },
  ],
  "Soil Depth": [
    { color: "#f2e7dd", label: "Very Shallow" },
    { color: "#F2E7DD", label: "Shallow Soil" },
    { color: "#F6D7AE", label: "Moderate Soil" },
    { color: "#FBBFAB", label: "Deep Soil" },
    { color: "#f58577", label: "Very Deep Soil" },
  ],
  "Soil Porosity": [
    { color: "#FEF8E8", label: "Low" },
    { color: "#FFF2B3", label: "Moderate" },
    { color: "#FBD6A2", label: "High" },
    { color: "#FDB6AB", label: "Class 4" },
    { color: "#FC8A92", label: "Class 5" },
  ],
  "Annual Mean Temperature": [
    { color: "#0066ff", label: "Very Low" },
    { color: "#5ad7ff", label: "Low" },
    { color: "#b7ffaf", label: "Moderate" },
    { color: "#ffd500", label: "High" },
    { color: "#ff1a00", label: "Very High" },
  ],
  "Total Carbon Stock Distribution": [
    { color: "#6397D6", label: "Low Carbon Stock" },
    { color: "#FEDB86", label: "Moderate Carbon Stock" },
    { color: "#E98D44", label: "High Carbon Stock" },
  ],
  "Topographic Wetness Index (TWI)": [
    { color: "#a9c6eb", label: "Low Risk" },
    { color: "#4eb0ff", label: "Very Low" },
    { color: "#2872b8", label: "Very High" },
  ],
  "Wayanad Historical Landslide": [
    { color: "#c27618", label: "Historic Landslide Affected Areas" },
    { color: "#ef0e0e", label: "Landslide Path" },
    { color: "#5d1605", label: "boCHE 1000 Acre Boundary" },
  ],
  "Watershed and Streams": [
    { color: "rgba(66, 165, 245, 0.30)", label: "Watershed", type: "box" },
      { color: "rgba(0, 188, 212, 0.95)", label: "Stream", type: "line" },
      { color: "#bbdefb", label: "Stream Order 1", type: "line" },
      { color: "#64b5f6", label: "Stream Order 2", type: "line" },
      { color: "#1e88e5", label: "Stream Order 3", type: "line" },
      { color: "#1565c0", label: "Stream Order 4", type: "line" },
      { color: "#0d47a1", label: "Stream Order 5", type: "line" }
  ],
};

// GeoJSON color rules
const ROAD_TYPE_COLORS = {
  "Primary Road": "#9ca3af",
  "Secondary Road": "#9ca3af",
  "Tertiary Road": "#9ca3af",
  "Off Road": "#9ca3af",
};
const CONTOUR_LAYER_COLORS = {
  "Contour Major": "#6B3E1E",
  "Contour Minor": "#E6C79C",
  "Contour Intermediate": "#B87333",
};

// placeholder legend
const PLACEHOLDER_LEGEND = [{ color: "#888888", label: "Legend item (add later)" }];

const SECTIONS = [
  { sectionId: "section-01", mapId: "map-01", legendId: "legend-01", title: "Master Plan", styleUrl: "mapbox://styles/midhunagsrt/cmks3w1ro006301sddusy6nyf", voiceUrl: "voice/section-01.mp3" },
  { sectionId: "section-02", mapId: "map-02", legendId: "legend-02", title: "Average Wind Speed", tilesetId: "midhunagsrt.digo73mr", voiceUrl: "voice/section-02.mp3" },
  { sectionId: "section-03", mapId: "map-03", legendId: "legend-03", title: "Contours", geojsonUrl: "data/boCHE_contours.geojson", colorBy: "Layer", voiceUrl: "voice/section-03.mp3" },
  { sectionId: "section-04", mapId: "map-04", legendId: "legend-04", title: "Forest Carbon Stock Distribution", tilesetId: "midhunagsrt.0j16n4of", voiceUrl: "voice/section-04.mp3" },
  { sectionId: "section-05", mapId: "map-05", legendId: "legend-05", title: "Fire Exposure Index", tilesetId: "midhunagsrt.5t5plgi7", voiceUrl: "voice/section-05.mp3" },
  { sectionId: "section-06", mapId: "map-06", legendId: "legend-06", title: "Fire Outbreak Estimation", tilesetId: "midhunagsrt.0ulvfqa4", voiceUrl: "voice/section-06.mp3" },
  { sectionId: "section-07", mapId: "map-07", legendId: "legend-07", title: "Fire Risk Assessment", tilesetId: "midhunagsrt.50qi6xo3", voiceUrl: "voice/section-07.mp3" },
  { sectionId: "section-08", mapId: "map-08", legendId: "legend-08", title: "Flood and Drought Map", tilesetId: "midhunagsrt.35cgh5sg", voiceUrl: "voice/section-08.mp3" },
  { sectionId: "section-09", mapId: "map-09", legendId: "legend-09", title: "Annual Mean Relative Humidity", tilesetId: "midhunagsrt.97h7mf8t", voiceUrl: "voice/section-09.mp3" },
  { sectionId: "section-10", mapId: "map-10", legendId: "legend-10", title: "Landslide Echo-change Assessment", tilesetId: "midhunagsrt.73pn9tr7", voiceUrl: "voice/section-10.mp3" },
  { sectionId: "section-11", mapId: "map-11", legendId: "legend-11", title: "Land Surface Temperature", tilesetId: "midhunagsrt.au6p1i2a", voiceUrl: "voice/section-11.mp3" },
  { sectionId: "section-12", mapId: "map-12", legendId: "legend-12", title: "Land Use and Land Cover", geojsonUrl: "data/Boche_LULC_sir.geojson", colorBy: "Names", voiceUrl: "voice/section-12.mp3" },
  { sectionId: "section-13", mapId: "map-13", legendId: "legend-13", title: "Proposal for Pool Construction", tilesetId: "midhunagsrt.cbstqah7", voiceUrl: "voice/section-13.mp3" },
  { sectionId: "section-14", mapId: "map-14", legendId: "legend-14", title: "Annual Mean Precipitation", tilesetId: "midhunagsrt.8cdpyrn9", voiceUrl: "voice/section-14.mp3" },
  { sectionId: "section-15", mapId: "map-15", legendId: "legend-15", title: "Road Networks", geojsonUrl: "data/road.geojson", colorBy: "road_type_", voiceUrl: "voice/section-15.mp3" },
  { sectionId: "section-16", mapId: "map-16", legendId: "legend-16", title: "Site Suitability", styleUrl: "mapbox://styles/midhunagsrt/cmkrwnqup002o01s92iom8vil", voiceUrl: "voice/section-16.mp3" },
  { sectionId: "section-17", mapId: "map-17", legendId: "legend-17", title: "Slope", tilesetId: "midhunagsrt.8hzjm8yd", voiceUrl: "voice/section-17.mp3" },
  { sectionId: "section-18", mapId: "map-18", legendId: "legend-18", title: "Soil Depth", tilesetId: "midhunagsrt.91dj41ih", voiceUrl: "voice/section-18.mp3" },
  { sectionId: "section-19", mapId: "map-19", legendId: "legend-19", title: "Soil Porosity", tilesetId: "midhunagsrt.aixyrn1p", voiceUrl: "voice/section-19.mp3" },
  { sectionId: "section-20", mapId: "map-20", legendId: "legend-20", title: "Annual Mean Temperature", tilesetId: "midhunagsrt.47fa35yf", voiceUrl: "voice/section-20.mp3" },
  { sectionId: "section-21", mapId: "map-21", legendId: "legend-21", title: "Total Carbon Stock Distribution", tilesetId: "midhunagsrt.axy92kt5", voiceUrl: "voice/section-21.mp3" },
  { sectionId: "section-22", mapId: "map-22", legendId: "legend-22", title: "Topographic Wetness Index (TWI)", tilesetId: "midhunagsrt.60lwcxlg", voiceUrl: "voice/section-22.mp3" },
  { sectionId: "section-23", mapId: "map-23", legendId: "legend-23", title: "Wayanad Historical Landslide", styleUrl: "mapbox://styles/midhunagsrt/cmkrws2el001d01sh77ouf10r", defaultZoom: 10.5, voiceUrl: "voice/section-23.mp3" },
  {
  sectionId: "section-24",
  mapId: "map-24",
  legendId: "legend-24",
  title: "Watershed and Streams",
  voiceUrl: "voice/section-24.mp3",

  // ✅ multiple overlays
  geojsonOverlays: [
    {
      id: "watershed",
      url: "data/boche_watershed.geojson",
      type: "fill",
    },
    {
      id: "stream",
      url: "data/boche_Stream.geojson",
      type: "line",
    },
    {
      id: "stream_order",
      url: "data/boche_Stream_order_1_5.geojson",
      type: "line",
    },
  ],
},


];

/* ==========================================================================
   3) TILEJSON HELPERS (shared by tilesets + ortho)
   ========================================================================== */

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
  if (tilejson.format && String(tilejson.format).toLowerCase() === "pbf") return true;
  if (Array.isArray(tilejson.tiles) && tilejson.tiles.some((t) => String(t).includes("vector.pbf"))) return true;
  return false;
}

/* ==========================================================================
   4) LEGEND MODULE (render + ordering + fullscreen mover + visibility)
   ========================================================================== */

function getCustomLegendItems(title) {
  return CUSTOM_LEGENDS[title] || null;
}

function renderLegendItemsHtml(legendItems) {
  const itemsPerCol = 6;
  const colCount = Math.max(1, Math.ceil(legendItems.length / itemsPerCol));
  const legendWidth = colCount === 1 ? 200 : colCount === 2 ? 300 : 420;

const swatchHtml = (item) => {
  const color = item.color || "#888";
  const t = String(item.type || "").toLowerCase();

  if (t === "line") {
    return `<span class="legend-line-swatch" style="--legend-color:${safeHtml(color)}"></span>`;
  }
  if (t === "line-dash" || t === "dash") {
    return `<span class="legend-line-dash-swatch" style="--legend-color:${safeHtml(color)}"></span>`;
  }
  if (t === "line-safari") {
    return `<span class="legend-line-safari-swatch"></span>`;
  }

  // ✅ NEW: dotted square (building footprint)
  if (t === "box-dash" || t === "building-footprint") {
    return `<span class="legend-box-dash-swatch" style="--legend-color:${safeHtml(color)}"></span>`;
  }
  if (t === "fill") {
  return `<span class="legend-swatch" style="background:${safeHtml(color)}; opacity:0.55;"></span>`;
}


  // default box
  return `<span class="legend-swatch" style="background:${safeHtml(color)}"></span>`;
};


  const html = `
    <div class="legend-items">
      ${legendItems
        .map(
          (item) => `
        <div class="legend-item">
          ${swatchHtml(item)}
          <div class="legend-label">${safeHtml(item.label || "")}</div>
        </div>
      `
        )
        .join("")}
    </div>
  `;

  return { html, legendWidth };
}

function normLegendLabel(s) {
  return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function legendTypeRank(item) {
  const t = String(item?.type || "").toLowerCase();
  if (t === "line-dash" || t === "dash" || t === "line-safari") return 3;
  if (t === "line") return 2;
  return 1; // boxes/polygons first
}

function sortLegendItems(items) {
  const arr = [...(items || [])];

  const isBoundary = (it) => {
    const n = normLegendLabel(it?.label);
    return n === "boche boundary" || n === "boche 1000 acre boundary";
  };

  const boundaryItems = arr.filter(isBoundary);
  const rest = arr.filter((it) => !isBoundary(it));

  rest.sort((a, b) => {
    const ra = legendTypeRank(a);
    const rb = legendTypeRank(b);
    if (ra !== rb) return ra - rb;
    return normLegendLabel(a.label).localeCompare(normLegendLabel(b.label));
  });

  return [...boundaryItems, ...rest];
}

function mergeLegendItems(baseItems, extraItems) {
  const out = [];
  const seen = new Set();

  for (const it of [...(baseItems || []), ...(extraItems || [])]) {
    const key = String(it.label || "").trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}

function updateLegend(legendEl, opts) {
  if (!legendEl) return;
  const contentEl = legendEl.querySelector(".legend-content");
  if (!contentEl) return;

  const { title, error } = opts;

  if (error) {
    contentEl.innerHTML = `
      <div class="legend-meta"><strong>${safeHtml(title)}</strong></div>
      <div class="legend-meta">⚠️ ${safeHtml(error.message || String(error))}</div>
    `;
    return;
  }

  const baseItems = opts.legendItems || getCustomLegendItems(title) || PLACEHOLDER_LEGEND;

  // always append these extra default layers
 const EXTRA_DEFAULT_ITEMS = [
  { color: "#000000", label: "boCHE Boundary" }, // should become first
  { type: "box-dash", color: "#000000", label: "Building Footprint" }, // ✅ NEW
  { type: "line-dash", color: "#ff0000", label: "Off Road" },
  { type: "line", color: "#5aaeff", label: "River" },
];


  // Safari Road only for section-01 & section-15
  const t = String(title || "").toLowerCase();
  const showSafari = t.includes("master plan") || t.includes("road networks");
  const SAFARI_ITEM = showSafari ? [{ type: "line-safari", label: "Safari Road" }] : [];

  const merged = mergeLegendItems(baseItems, [...EXTRA_DEFAULT_ITEMS, ...SAFARI_ITEM]);
  const sortedItems = sortLegendItems(merged);

  const rendered = renderLegendItemsHtml(sortedItems);
  legendEl.style.width = `${rendered.legendWidth}px`;

  contentEl.innerHTML = `
    <div class="legend-meta"><strong>${safeHtml(title)}</strong></div>
    <br>
    ${rendered.html}
  `;
}

/* ---------------- Legend fullscreen mover (single global listener) -------- */

const FS_LEGEND_REGISTRY = new Map(); // mapContainerId -> { legendEl, parent, next }
let FS_ACTIVE = null; // { mapId, legendEl }

function registerLegendForFullscreen(mapId, legendId) {
  const legendEl = document.getElementById(legendId);
  if (!legendEl) return;

  if (!FS_LEGEND_REGISTRY.has(mapId)) {
    FS_LEGEND_REGISTRY.set(mapId, {
      legendEl,
      parent: legendEl.parentNode,
      next: legendEl.nextSibling,
    });
  }
}

function restoreActiveLegend() {
  if (!FS_ACTIVE) return;

  const { mapId, legendEl } = FS_ACTIVE;
  const rec = FS_LEGEND_REGISTRY.get(mapId);
  if (!rec) return;

  legendEl.classList.remove("legend--in-fullscreen");

  if (rec.parent) {
    if (rec.next && rec.next.parentNode === rec.parent) rec.parent.insertBefore(legendEl, rec.next);
    else rec.parent.appendChild(legendEl);
  }

  FS_ACTIVE = null;
}

document.addEventListener("fullscreenchange", () => {
  const fsEl = document.fullscreenElement;

  // exiting fullscreen OR switching fullscreen target => restore old legend
  if (!fsEl || !fsEl.id || (FS_ACTIVE && FS_ACTIVE.mapId !== fsEl.id)) {
    restoreActiveLegend();
  }

  // entering fullscreen on a map container that has a legend
  if (fsEl && fsEl.id && FS_LEGEND_REGISTRY.has(fsEl.id)) {
    const rec = FS_LEGEND_REGISTRY.get(fsEl.id);
    const legendEl = rec.legendEl;

    legendEl.classList.remove("hidden");
    legendEl.classList.remove("legend-hide-on-small");
    legendEl.classList.add("legend--in-fullscreen");

    fsEl.appendChild(legendEl);
    FS_ACTIVE = { mapId: fsEl.id, legendEl };
  }
});

/* -------------------------- Legend visibility observer -------------------- */

function sectionIndexByMapId(mapId) {
  return SECTIONS.findIndex((s) => s.mapId === mapId);
}

function initLegendObserver() {
  const mapToLegend = new Map(SECTIONS.map((s) => [s.mapId, s.legendId]));
  const ratios = new Map(SECTIONS.map((s) => [s.mapId, 0]));

  const allLegends = () =>
    SECTIONS.map((s) => document.getElementById(s.legendId)).filter(Boolean);

  function hideAll() {
    const fsId = document.fullscreenElement?.id;

    for (const el of allLegends()) {
      // don't hide legend currently shown in fullscreen
      if (
        fsId &&
        FS_LEGEND_REGISTRY.has(fsId) &&
        FS_LEGEND_REGISTRY.get(fsId).legendEl === el
      ) {
        continue;
      }
      el.classList.add("hidden");
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      }

      let bestMapId = null;
      let bestRatio = 0;
      for (const [mapId, ratio] of ratios.entries()) {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestMapId = mapId;
        }
      }

      if (!bestMapId || bestRatio < 0.2) {
        hideAll();
        pauseVoice({ reset: true });
        return;
      }

      pauseHeroVoiceover({reset:true});
      const idx = sectionIndexByMapId(bestMapId);
      if (idx !== -1) {
        setActiveSectionByIndex(idx);
        activateVoiceForSection(SECTIONS[idx]);
      }

      hideAll();
      const legendId = mapToLegend.get(bestMapId);
      const legendEl = legendId ? document.getElementById(legendId) : null;
      if (legendEl) legendEl.classList.remove("hidden");
    },
    { root: null, threshold: [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1] }
  );

  for (const s of SECTIONS) {
    const el = document.getElementById(s.mapId);
    if (el) observer.observe(el);
  }
}


function initLegendHideWhenCardTextVisibleOnSmall() {
  const mqSmall = window.matchMedia("(max-width: 991.98px)");

  // Observe the "theory content" card (the first sidebar card in each section)
  const cardEls = document.querySelectorAll(".story-section .map-sidebar .card:first-child");

  const applyForEntry = (entry) => {
    const section = entry.target.closest(".story-section");
    const legend = section?.querySelector(".legend");
    if (!legend) return;

    // Only act on tablet/mobile
    if (!mqSmall.matches) {
      legend.classList.remove("legend-hide-on-small");
      return;
    }

    // When the theory card is visible enough, hide legend
    const textVisible = entry.isIntersecting && entry.intersectionRatio > 0.12;
    legend.classList.toggle("legend-hide-on-small", textVisible);
  };

  const obs = new IntersectionObserver(
    (entries) => entries.forEach(applyForEntry),
    { threshold: [0, 0.05, 0.12, 0.2, 0.35, 0.5, 0.75, 1] }
  );

  cardEls.forEach((el) => obs.observe(el));

  // On resize: remove the hide class when switching to laptop view
  mqSmall.addEventListener?.("change", () => {
    if (!mqSmall.matches) {
      document.querySelectorAll(".legend").forEach((l) => l.classList.remove("legend-hide-on-small"));
    }
  });
}


/* ==========================================================================
   5) VOICEOVER MODULE (grouped)
   ========================================================================== */


function clearVoiceReplayTimer() {
  if (VOICE_REPLAY_TIMER) {
    clearTimeout(VOICE_REPLAY_TIMER);
    VOICE_REPLAY_TIMER = null;
  }
}


function getVoiceUrlForSection(section) {
  return section?.voiceUrl || `data/${section.sectionId}.mp3`;
}

const VOICE = {
  audio: null,                 // ✅ audio comes from the global player
  enabled: true,               // keep autoplay intent
  activeSectionId: null,
  pausedByYoutube: false,
};


function pauseVoice({ reset = false } = {}) {
  clearVoiceReplayTimer();
  if (!VOICE.audio) return;

  VOICE.audio.pause();
  if (reset) {
    try { VOICE.audio.currentTime = 0; } catch (_) {}
  }
  syncVoicePlayerUI();
}



async function playVoice() {
  if (!VOICE.enabled) return;
  if (!VOICE.audio) return;

  try {
    await VOICE.audio.play();
  } catch (_) {
    // autoplay may be blocked until user gesture
  }
  syncVoicePlayerUI();
}


async function activateVoiceForSection(section) {
  if (!section) return;

  createGlobalVoicePlayer();
  setVoicePlayerTitleForSection(section);

  clearVoiceReplayTimer();

  const nextSectionId = section.sectionId;

  if (VOICE.activeSectionId && VOICE.activeSectionId !== nextSectionId) {
    pauseVoice({ reset: true });
    VOICE.pausedByYoutube = false;
  }

  VOICE.activeSectionId = nextSectionId;

  const url = getVoiceUrlForSection(section);
  const sameSrc = VOICE.audio.src && VOICE.audio.src.includes(url);

  if (!sameSrc) VOICE.audio.src = url;

  try { VOICE.audio.currentTime = 0; } catch (_) {}

  if (VOICE.pausedByYoutube) {
    syncVoicePlayerUI();
    return;
  }

  if (VOICE.enabled) await playVoice();
}
function pauseVoiceForYoutube() {
  VOICE.pausedByYoutube = true;
  pauseVoice({ reset: false });
}



/* ==========================================================================
   6) NAVBAR SCROLLER + MENU BAR MODE (grouped)
   ========================================================================== */

function initNavbarScroller(containerSelector, leftBtnId, rightBtnId) {
  const scrollContainer = document.querySelector(containerSelector);
  const leftBtn = document.getElementById(leftBtnId);
  const rightBtn = document.getElementById(rightBtnId);

  if (!scrollContainer || !leftBtn || !rightBtn) return;

  function updateArrows() {
    const maxScrollLeft = scrollContainer.scrollWidth - scrollContainer.clientWidth;
    const hasOverflow = maxScrollLeft > 5;

    leftBtn.classList.toggle("nav-arrow-hidden", !hasOverflow);
    rightBtn.classList.toggle("nav-arrow-hidden", !hasOverflow);

    if (!hasOverflow) return;

    leftBtn.disabled = scrollContainer.scrollLeft <= 2;
    rightBtn.disabled = scrollContainer.scrollLeft >= maxScrollLeft - 2;
  }

  leftBtn.addEventListener("click", () =>
    scrollContainer.scrollBy({ left: -280, behavior: "smooth" })
  );
  rightBtn.addEventListener("click", () =>
    scrollContainer.scrollBy({ left: 280, behavior: "smooth" })
  );

  scrollContainer.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);

  updateArrows();
}

function setMenuHeightVar() {
  const menu = document.getElementById("menu-bar");
  if (!menu) return;
  const h = Math.ceil(menu.getBoundingClientRect().height || 72);
  document.documentElement.style.setProperty("--menu-h", `${h}px`);
}

function initHeroMenuToggle() {
  const hero = document.querySelector(".hero");
  const section1 = document.getElementById("section-01");
  const menuBar = document.getElementById("menu-bar");
  if (!hero || !section1 || !menuBar) return;

  let heroVisible = true;
  let section1Visible = false;
  let currentMode = null;

  function setMode(mode) {
    if (mode === currentMode) return;
    currentMode = mode;

    if (mode === "bottom") {
      menuBar.classList.add("menu-at-bottom");
      menuBar.classList.remove("menu-at-top");
      document.body.classList.add("menu-bottom-on");
    } else {
      menuBar.classList.add("menu-at-top");
      menuBar.classList.remove("menu-at-bottom");
      document.body.classList.remove("menu-bottom-on");
    }
  }

  function apply() {
    if (section1Visible) setMode("top");
    else if (heroVisible) setMode("bottom");
    else setMode("top");
  }

  setMenuHeightVar();
  window.addEventListener("resize", setMenuHeightVar);

  const heroObs = new IntersectionObserver(
    ([entry]) => {
      heroVisible = entry.isIntersecting && entry.intersectionRatio > 0.01;
      apply();
    },
    { threshold: [0, 0.01, 0.1, 0.2, 0.4, 0.8, 1] }
  );

  const s1Obs = new IntersectionObserver(
    ([entry]) => {
      section1Visible = entry.isIntersecting && entry.intersectionRatio > 0;
      apply();
    },
    { threshold: [0, 0.0001, 0.01] }
  );

  heroObs.observe(hero);
  s1Obs.observe(section1);

  
  // ✅ If user clicks a section link while the hero is visible, switch the menu to TOP immediately
  // (so the navbar is already at the top by the time the section scrolls into view)
  menuBar.querySelectorAll('.map-list a[href^="#section-"]').forEach((a) => {
    a.addEventListener("click", () => setMode("top"), { passive: true });
  });

  // ✅ Also handle manual hash navigation (back/forward or direct #section-xx links)
  window.addEventListener("hashchange", () => {
    if (location.hash && location.hash.startsWith("#section-")) setMode("top");
  }, { passive: true });

setMode("bottom");
}

/* ==========================================================================
   7) ORTHO MODULE (grouped)
   ========================================================================== */

const ORTHO_TILESET_ID = "midhunagsrt.bnq42xt6";
const ORTHO_STATE_BY_SECTION = new Map(); // sectionId -> boolean

async function toggleOrtho(map, sectionInfo = {}) {
  const mapId = map.getContainer().id;
  const sectionId = sectionInfo.sectionId || mapId;

  const srcId = `ortho-src-${mapId}`;
  const layerId = `ortho-layer-${mapId}`;

  const isOn = !!map.__ortho?.enabled;

  const getBeforeId = () =>
  safeBeforeId(map, map.__extraBottomLayerId) || findFirstSymbolLayerId(map);


  if (isOn) {
    try { if (map.getLayer(layerId)) map.removeLayer(layerId); } catch (_) {}
    try { if (map.getSource(srcId)) map.removeSource(srcId); } catch (_) {}

    map.__ortho = { enabled: false, sourceId: srcId, layerId };
    ORTHO_STATE_BY_SECTION.set(sectionId, false);
    // ✅ Buildings: black dashed when ortho OFF
    setBuildingFootprintColorForMap(map, "#000000");
    setBuildingFootprintLegendColor(sectionId, "#000000");

    return false;
  }

  const tilejson = await fetchTilejsonCached(ORTHO_TILESET_ID);

  if (!map.getSource(srcId)) {
    map.addSource(srcId, {
      type: "raster",
      tiles: tilejson.tiles,
      tileSize: tilejson.tileSize ?? 256,
      minzoom: tilejson.minzoom ?? 0,
      maxzoom: tilejson.maxzoom ?? 22,
    });
  }

  if (!map.getLayer(layerId)) {
    map.addLayer(
      {
        id: layerId,
        type: "raster",
        source: srcId,
        paint: { "raster-opacity": 0.92 },
      },
      getBeforeId()
    );
  }

  map.__ortho = { enabled: true, sourceId: srcId, layerId };
  ORTHO_STATE_BY_SECTION.set(sectionId, true);
  // ✅ Buildings: white dashed when ortho ON
  setBuildingFootprintColorForMap(map, "#ffffff");
  setBuildingFootprintLegendColor(sectionId, "#ffffff");

  return true;
}

class OrthoToggleControl {
  constructor(sectionInfo = {}) {
    this.sectionInfo = sectionInfo || {};
    this._map = null;
    this._container = null;
    this._btn = null;
  }

  onAdd(map) {
    this._map = map;

    const sectionKey = this.sectionInfo.sectionId || map.__sectionId || map.getContainer().id;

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

    const saved = ORTHO_STATE_BY_SECTION.get(sectionKey);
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

/* ==========================================================================
   8) MAP INTERACTIONS (fullscreen vs story mode) - grouped
   ========================================================================== */

function resetToDefaultView(map, opts = {}) {
  if (!map) return;

  const center = opts.center || DEFAULT_CENTER;
  const zoom = opts.zoom ?? DEFAULT_ZOOM;

  map.stop();
  map.easeTo({
    center,
    zoom,
    bearing: 0,
    pitch: 0,
    duration: opts.duration ?? 600,
  });
}

function setMapInteractions(map, enabled) {
  const canvas = map.getCanvas();
  const container = map.getContainer();

  if (enabled) {
    map.scrollZoom.enable();
    map.dragPan.enable();
    map.dragRotate.enable();
    map.doubleClickZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();
    map.touchZoomRotate.enable();

    container.classList.add("is-fullscreen");
    canvas.style.touchAction = "none";
    canvas.style.pointerEvents = "auto";
  } else {
    map.scrollZoom.disable();
    map.doubleClickZoom.disable();
    map.boxZoom.disable();
    map.keyboard.disable();
    map.dragRotate.disable();
    map.touchZoomRotate.disable();

    container.classList.remove("is-fullscreen");
    canvas.style.pointerEvents = "auto";

    if (isLaptopView()) {
      map.dragPan.enable();
      canvas.style.touchAction = "auto";
    } else {
      map.dragPan.disable();
      canvas.style.touchAction = "pan-y";
    }
  }
}

function bindFullscreenInteraction(map, sectionInfo = {}) {
  const el = map.getContainer();

  setMapInteractions(map, false);

  let wasFs = false;

  function onFsChange() {
    const isFs = document.fullscreenElement === el;
    setMapInteractions(map, isFs);

    if (wasFs && !isFs) {
      resetToDefaultView(map, {
        center: isSmallScreen() ? SMALL_CENTER : DEFAULT_CENTER,
        zoom: isSmallScreen() ? SMALL_ZOOM : sectionInfo.defaultZoom ?? DEFAULT_ZOOM,
        duration: 600,
      });
    }
    wasFs = isFs;
  }

  function onResizeModeChange() {
    if (document.fullscreenElement !== el) setMapInteractions(map, false);
  }

  document.addEventListener("fullscreenchange", onFsChange);
  window.addEventListener("resize", onResizeModeChange);
  window.addEventListener("orientationchange", onResizeModeChange);

  map.once("remove", () => {
    document.removeEventListener("fullscreenchange", onFsChange);
    window.removeEventListener("resize", onResizeModeChange);
    window.removeEventListener("orientationchange", onResizeModeChange);
  });
}

/* ==========================================================================
   9) TILESET OVERLAY (vector/raster) + SECTION GEOJSON OVERLAY
   ========================================================================== */

async function addTilesetOverlay(map, { title, tilesetId, legendId }) {
  const legendEl = document.getElementById(legendId);

  try {
    const tilejson = await fetchTilejsonCached(tilesetId);
    const isVector = tilesetLooksVector(tilejson);

    updateLegend(legendEl, { title, tilesetId, isVector, tilejson });

    const beforeId =
  safeBeforeId(map, map.__extraBottomLayerId) || findFirstSymbolLayerId(map);


    const key = `${map.getContainer().id}-${tilesetKeySafe(tilesetId)}`;
    const sourceId = `section-src-${key}`;
    if (map.getSource(sourceId)) return;

    if (isVector) {
      map.addSource(sourceId, {
        type: "vector",
        tiles: tilejson.tiles,
        minzoom: tilejson.minzoom ?? 0,
        maxzoom: tilejson.maxzoom ?? 22,
      });

      const vectorLayers = Array.isArray(tilejson.vector_layers) ? tilejson.vector_layers : [];
      if (!vectorLayers.length) throw new Error(`No vector_layers metadata for ${tilesetId}`);

      for (const v of vectorLayers) {
        const srcLayer = v.id;
        if (!srcLayer) continue;

        const base = `section-${key}-${tilesetKeySafe(srcLayer)}`;

        map.addLayer(
          {
            id: `${base}-fill`,
            type: "fill",
            source: sourceId,
            "source-layer": srcLayer,
            filter: ["==", ["geometry-type"], "Polygon"],
            paint: { "fill-color": "#2ecc71", "fill-opacity": 0.12 },
          },
          beforeId
        );

        map.addLayer(
          {
            id: `${base}-outline`,
            type: "line",
            source: sourceId,
            "source-layer": srcLayer,
            filter: ["==", ["geometry-type"], "Polygon"],
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "#ffffff", "line-width": 0, "line-opacity": 1 },
          },
          beforeId
        );

        map.addLayer(
          {
            id: `${base}-line`,
            type: "line",
            source: sourceId,
            "source-layer": srcLayer,
            filter: ["==", ["geometry-type"], "LineString"],
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "#ffffff", "line-width": 2, "line-opacity": 0.9 },
          },
          beforeId
        );

        map.addLayer(
          {
            id: `${base}-circle`,
            type: "circle",
            source: sourceId,
            "source-layer": srcLayer,
            filter: ["==", ["geometry-type"], "Point"],
            paint: {
              "circle-radius": 3.5,
              "circle-color": "#ffcc00",
              "circle-opacity": 0.9,
              "circle-stroke-width": 1,
              "circle-stroke-color": "#000",
            },
          },
          beforeId
        );
      }
    } else {
      map.addSource(sourceId, {
        type: "raster",
        tiles: tilejson.tiles,
        tileSize: tilejson.tileSize ?? 256,
        minzoom: tilejson.minzoom ?? 0,
        maxzoom: tilejson.maxzoom ?? 22,
      });

      map.addLayer(
        {
          id: `section-${key}-raster`,
          type: "raster",
          source: sourceId,
          paint: { "raster-opacity": 0.92 },
        },
        beforeId
      );
    }
  } catch (error) {
    console.error(error);
    updateLegend(legendEl, { title, tilesetId, isVector: false, tilejson: null, error });
  }
}

/* ------------------------- GeoJSON overlay helpers ------------------------ */

const GEOJSON_CACHE = new Map();
async function fetchGeojsonCached(url) {
  if (GEOJSON_CACHE.has(url)) return GEOJSON_CACHE.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GeoJSON fetch failed (${res.status}): ${url}`);
  const gj = await res.json();
  GEOJSON_CACHE.set(url, gj);
  return gj;
}

function buildMatchExpression(propName, colorMap, fallback = "#ffffff") {
  const expr = ["match", ["get", propName]];
  for (const [k, v] of Object.entries(colorMap)) expr.push(k, v);
  expr.push(fallback);
  return expr;
}

async function addSectionGeojsonOverlay(map, { title, geojsonUrl, legendId, colorBy }) {
  const legendEl = document.getElementById(legendId);

  try {
    const gj = await fetchGeojsonCached(geojsonUrl);

    const colorMap =
      title === "Road Networks" ? ROAD_TYPE_COLORS : title === "Contours" ? CONTOUR_LAYER_COLORS : {};

    const present = new Set(
      (gj.features || []).map((f) => f?.properties?.[colorBy]).filter(Boolean)
    );

    const legendItems = Object.entries(colorMap)
      .filter(([k]) => present.has(k))
      .map(([k, color]) => ({ color, label: k, type: "line" }));

    const finalLegendItems = legendItems.length
      ? legendItems
      : [{ color: "#888888", label: "Legend item (add later)", type: "line" }];

    updateLegend(legendEl, {
      title,
      legendItems: finalLegendItems,
      tilesetId: null,
      isVector: false,
      tilejson: null,
      styleUrl: null,
    });

    const key = `${map.getContainer().id}-geojson-${tilesetKeySafe(title)}`;
    const sourceId = `section-gj-src-${key}`;

    if (!map.getSource(sourceId)) map.addSource(sourceId, { type: "geojson", data: gj });

    const beforeId = map.__extraBottomLayerId || findFirstSymbolLayerId(map);

    const lineColor = buildMatchExpression(colorBy, colorMap, "#ffffff");

    const widthExpr =
      title === "Road Networks"
        ? ["match", ["get", colorBy], "Primary Road", 1.5, "Secondary Road", 1.5, "Tertiary Road", 1.5, "Off Road", 2.0, 2]
        : ["match", ["get", colorBy], "Contour Major", 1.8, "Contour Minor", 1, "Contour Intermediate", 1.1, 1.5];

    const layerId = `section-gj-line-${key}`;
    if (!map.getLayer(layerId)) {
      map.addLayer(
        {
          id: layerId,
          type: "line",
          source: sourceId,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": lineColor,
            "line-width": widthExpr,
            "line-opacity": 0.95,
          },
        },
        beforeId
      );
    }

    // Contour labels (only for Contours)
    if (title === "Contours" && styleHasGlyphs(map)) {
      const labelLayerId = `section-gj-contour-label-${key}`;

      if (!map.getLayer(labelLayerId)) {
        map.addLayer(
          {
            id: labelLayerId,
            type: "symbol",
            source: sourceId,
            minzoom: 15,
            layout: {
              "symbol-placement": "line",
              "symbol-spacing": 250,
              "text-field": ["to-string", ["round", ["to-number", ["get", "Contour"]]]],
              "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
              "text-size": ["interpolate", ["linear"], ["zoom"], 15, 11, 18, 13, 22, 15],
              "text-rotation-alignment": "map",
              "text-keep-upright": true,
              "text-max-angle": 30,
              "text-allow-overlap": false,
              "text-ignore-placement": false,
              "text-padding": 2,
            },
            paint: {
              "text-color": "#111111",
              "text-halo-color": "rgba(255,255,255,0.95)",
              "text-halo-width": 1.6,
              "text-halo-blur": 0.6,
              "text-opacity": 1,
            },
          },
          beforeId
        );
      }
    }
  } catch (error) {
    console.error(error);
    updateLegend(legendEl, { title, error });
  }
}

/* ==========================================================================
   10) EXTRA OVERLAYS MODULE (Boundary/Road/River/POI/Buildings + Safari Ant)
   ========================================================================== */

/* -------------------------- POI ICONS (SVG PINS) -------------------------- */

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
  dot: `<g fill="#fff"><circle cx="32" cy="28" r="6"></circle></g>`,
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
    img.onload = () => {
      map.addImage(iconId, img, { pixelRatio: 2 });
      resolve();
    };
    img.onerror = reject;
    img.src = svgDataUrl(svg);
  });
}

function normName(v) {
  return String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function classifyPoiByName(nameRaw) {
  const n = normName(nameRaw);

  const rules = [
    { test: /view|viewpoint/, icon: "camera", color: "#c084fc", id: "poi-viewpoint" },
    { test: /parking/, icon: "car", color: "#a3e635", id: "poi-parking" },
    { test: /restaurant|resturant|dining/, icon: "restaurant", color: "#fb7185", id: "poi-restaurant" },
    { test: /\bwell\b/, icon: "well", color: "#38bdf8", id: "poi-well" },
    { test: /waterfall/, icon: "waterfall", color: "#60a5fa", id: "poi-waterfall" },
    { test: /entrance|gate/, icon: "gate", color: "#34d399", id: "poi-entrance" },
    { test: /bus stop|bus/, icon: "bus", color: "#22c55e", id: "poi-busstop" },
    { test: /office|reception|info/, icon: "info", color: "#fbbf24", id: "poi-office" },
    { test: /adventure|spot/, icon: "flag", color: "#f97316", id: "poi-adventure" },
    { test: /mud house|hut/, icon: "hut", color: "#d6a36c", id: "poi-mudhouse" },
    { test: /quarantine/, icon: "house", color: "#f472b6", id: "poi-quarantine" },
    { test: /bungalow|villa|cottage|stay/, icon: "house", color: "#a78bfa", id: "poi-bungalow" },
    { test: /dome|domes/, icon: "dome", color: "#22c55e", id: "poi-domes" },
    { test: /factory|tea/, icon: "factory", color: "#60a5fa", id: "poi-factory" },
  ];

  for (const r of rules) if (r.test.test(n)) return r;
  return { icon: "dot", color: "#e5e7eb", id: "poi-default" };
}

async function ensurePoiIconsForGeojson(map, poiGeojson) {
  const needed = new Map();
  for (const f of poiGeojson.features || []) {
    const nm = f?.properties?.Name;
    const cls = classifyPoiByName(nm);
    needed.set(cls.id, cls);
  }
  needed.set("poi-default", { icon: "dot", color: "#e5e7eb", id: "poi-default" });

  for (const cls of needed.values()) {
    await addSvgIconToMap(map, cls.id, pinSvg(cls));
  }
}

function toTitleCase(s) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function decoratePoiGeojson(poiGeojson) {
  const copy = JSON.parse(JSON.stringify(poiGeojson));
  for (const f of copy.features || []) {
    const nm = f?.properties?.Name;
    const cls = classifyPoiByName(nm);
    if (!f.properties) f.properties = {};
    f.properties._iconId = cls.id;
    f.properties._label = toTitleCase(nm);
  }
  return copy;
}

/* --------------------------- Safari ant path ------------------------------ */

function shouldShowSafariAntPath(sectionTitle, sectionId) {
  return (
    sectionId === "section-01" ||
    sectionId === "section-15" ||
    sectionTitle === "Master Plan" ||
    sectionTitle === "Road Networks"
  );
}

function startAntPathAnimation(map, layerId) {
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
    [0, 1, 3],
  ];

  let frame = 0;
  let lastTime = 0;

  const state = (map.__antPath[layerId] = { running: true, rafId: null });

  const step = (t) => {
    if (!state.running) return;

    if (t - lastTime > 100) {
      lastTime = t;

      if (map.getLayer(layerId)) {
        map.setPaintProperty(layerId, "line-dasharray", dashFrames[frame]);
      } else {
        state.running = false;
        return;
      }

      frame = (frame + 1) % dashFrames.length;
    }

    state.rafId = requestAnimationFrame(step);
  };

  state.rafId = requestAnimationFrame(step);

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

  const baseId = `extra-${ns}-safari-base`;
  map.addLayer(
    {
      id: baseId,
      type: "line",
      source: srcId,
      filter: ["==", ["geometry-type"], "LineString"],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": "rgba(253, 253, 0, 0.65)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 10, 2, 14, 3.2, 18, 4.2],
        "line-opacity": 1,
      },
    },
    beforeId
  );

  const antId = `extra-${ns}-safari-ant`;
  map.addLayer(
    {
      id: antId,
      type: "line",
      source: srcId,
      filter: ["==", ["geometry-type"], "LineString"],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": "#000000",
        "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.3, 14, 2.0, 18, 2.6],
        "line-dasharray": [0, 4, 6],
        "line-opacity": 1,
      },
    },
    beforeId
  );

  startAntPathAnimation(map, antId);

  map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [baseId, antId] });
}

/* ---------------------- Enable extra GeoJSON overlays --------------------- */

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
    map.addSource(srcId, { type: "geojson", data: gj });

    const fillId = `extra-${ns}-boundary-fill`;
    map.addLayer(
      {
        id: fillId,
        type: "fill",
        source: srcId,
        paint: { "fill-color": "#ffffff", "fill-opacity": 0 },
      },
      beforeId
    );
    trackBottomLayer(fillId);

    const outlineId = `extra-${ns}-boundary-outline`;
    map.addLayer(
      {
        id: outlineId,
        type: "line",
        source: srcId,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#000000", "line-width": 4, "line-opacity": 1 },
      },
      beforeId
    );

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [fillId, outlineId] });
  }

  // 2) Roads (colored by road_type_ + Off Road dashed red + labels)
  {
    const srcId = `extra-${ns}-road-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.road);
    map.addSource(srcId, { type: "geojson", data: gj });

    const roadWidthExpr = [
      "match",
      ["get", "road_type_"],
      "Primary Road",
      2.6,
      "Secondary Road",
      2.2,
      "Tertiary Road",
      1.8,
      "Off Road",
      1.4,
      1.6,
    ];

    // A) Solid roads (except Off Road)
    const solidId = `extra-${ns}-road-line-solid`;
    const solidColorExpr = buildMatchExpression("road_type_", ROAD_TYPE_COLORS, "#ff0000");

    map.addLayer(
      {
        id: solidId,
        type: "line",
        source: srcId,
        filter: ["all", ["==", ["geometry-type"], "LineString"], ["!=", ["get", "road_type_"], "Off Road"]],
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": solidColorExpr,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            12,
            ["*", roadWidthExpr, 0.8],
            16,
            roadWidthExpr,
            20,
            ["*", roadWidthExpr, 1.25],
          ],
          "line-opacity": 0.95,
        },
      },
      beforeId
    );

    trackBottomLayer(solidId);

    // B) Off Road (bright red dashed)
    const offId = `extra-${ns}-road-line-offroad`;

    map.addLayer(
      {
        id: offId,
        type: "line",
        source: srcId,
        filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "road_type_"], "Off Road"]],
        layout: { "line-join": "round", "line-cap": "butt" },
        paint: {
          "line-color": "#ff0000",
          "line-width": ["interpolate", ["linear"], ["zoom"], 12, 1.0, 16, 1.4, 20, 1.8],
          "line-dasharray": [
            "step",
            ["zoom"],
            ["literal", [1.2, 1.2]],
            16,
            ["literal", [2.0, 2.0]],
            20,
            ["literal", [3.0, 3.0]],
          ],
          "line-opacity": 1,
        },
      },
      beforeId
    );

    // C) Road labels (road_name fallback road_type_)
    // C) Road labels (road_name fallback road_type_)
const labelId = `extra-${ns}-road-label`;

if (styleHasGlyphs(map)) {
  map.addLayer({
    id: labelId,
    type: "symbol",
    source: srcId,
    minzoom: 13,
    filter: [
      "all",
      ["==", ["geometry-type"], "LineString"],
      ["any", ["has", "road_name"], ["has", "road_type_"]],
      ["!=", ["coalesce", ["get", "road_name"], ["get", "road_type_"], ""], ""],
    ],
    layout: {
      "symbol-placement": "line",
      "symbol-spacing": 350,
      "text-field": ["coalesce", ["get", "road_name"], ["get", "road_type_"]],
      "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
      "text-size": ["interpolate", ["linear"], ["zoom"], 13, 12, 17, 14, 20, 16],
      "text-max-width": 10,
      "text-keep-upright": true,
      "text-rotation-alignment": "map",
      "text-pitch-alignment": "map",
      "text-allow-overlap": false,
      "text-ignore-placement": false,
      "text-padding": 2,
    },
    paint: {
      "text-color": "#111111",
      "text-halo-color": "rgba(255,255,255,0.95)",
      "text-halo-width": 2,
      "text-halo-blur": 0.6,
      "text-opacity": 1,
    },
  });
} else {
  console.warn("Skipping road labels: style.glyphs missing");
}


    map.__extraOverlays.items.push({
  sourceId: srcId,
  layerIds: styleHasGlyphs(map) ? [solidId, offId, labelId] : [solidId, offId],
});

  }

  // 3) Rivers
  {
    const srcId = `extra-${ns}-river-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.river);
    map.addSource(srcId, { type: "geojson", data: gj });

    const lineId = `extra-${ns}-river-line`;
    map.addLayer(
      {
        id: lineId,
        type: "line",
        source: srcId,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#99ddff", "line-width": 1.5, "line-opacity": 0.95 },
      },
      beforeId
    );
    trackBottomLayer(lineId);

    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [lineId] });
  }

  // 4) POI (points with icon markers)
  {
    const srcId = `extra-${ns}-poi-src`;
    const raw = await fetchGeojsonCached(EXTRA_GEOJSON.poi);
    const poi = decoratePoiGeojson(raw);

    await ensurePoiIconsForGeojson(map, poi);

    map.addSource(srcId, { type: "geojson", data: poi });

    const layerId = `extra-${ns}-poi-symbol`;

const poiLayer = {
  id: layerId,
  type: "symbol",
  source: srcId,
  filter: ["==", ["geometry-type"], "Point"],
  layout: {
    "icon-image": ["get", "_iconId"],
    "icon-size": 0.75,
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,

    // text only if glyphs exist
    ...(styleHasGlyphs(map)
      ? {
          "text-field": ["get", "_label"],
          "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 0, 0, 14, 0, 14.01, 14, 22, 18],
          "text-offset": [0, 1.25],
          "text-anchor": "top",
          "text-allow-overlap": true,
          "text-ignore-placement": true,
          "text-padding": 2,
        }
      : {}),
  },
  paint: styleHasGlyphs(map)
    ? {
        "text-color": "#000000",
        "text-halo-color": "rgba(255, 255, 255, 1)",
        "text-halo-width": ["interpolate", ["linear"], ["zoom"], 14, 2.2, 18, 2.6, 22, 3.0],
        "text-halo-blur": 0.6,
        "text-opacity": 1,
      }
    : {},
};

map.addLayer(poiLayer, beforeId);


    trackBottomLayer(layerId);
    map.__extraOverlays.items.push({ sourceId: srcId, layerIds: [layerId] });
  }

  // 5) Existing Buildings (polygons) dotted outline + labels
  {
    const srcId = `extra-${ns}-building-src`;
    const gj = await fetchGeojsonCached(EXTRA_GEOJSON.building);

    if (!map.getSource(srcId)) map.addSource(srcId, { type: "geojson", data: gj });

    const outlineId = `extra-${ns}-building-outline`;
    if (!map.getLayer(outlineId)) {
      map.addLayer(
        {
          id: outlineId,
          type: "line",
          source: srcId,
          filter: ["==", ["geometry-type"], "Polygon"],
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": "#000000",
            "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.8, 14, 1.3, 18, 2.2],
            "line-dasharray": ["literal", [0.35, 2.2]],
            "line-opacity": 0.95,
          },
        },
        beforeId
      );
    }

    // ✅ If ortho is currently ON for this section, make buildings white immediately
    const currentSectionId = sectionInfo?.sectionId || ns;
    if (ORTHO_STATE_BY_SECTION.get(currentSectionId)) {
      setBuildingFootprintColorForMap(map, "#ffffff");
    }


    const labelId = `extra-${ns}-building-label`;
  if (styleHasGlyphs(map)) {
  if (!map.getLayer(labelId)) {
    map.addLayer(
      {
        id: labelId,
        type: "symbol",
        source: srcId,
        minzoom: 15,
        filter: ["all", ["==", ["geometry-type"], "Polygon"], ["has", "Names"], ["!=", ["get", "Names"], ""]],
        layout: {
          "text-field": ["get", "Names"],
          "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 15, 13, 18, 15, 22, 17],
          "text-anchor": "center",
          "text-allow-overlap": false,
          "text-ignore-placement": false,
          "text-padding": 2,
        },
        paint: {
          "text-color": "#111111",
          "text-halo-color": "rgba(255,255,255,0.95)",
          "text-halo-width": 1.8,
          "text-halo-blur": 0.4,
          "text-opacity": 1,
        },
      },
      beforeId
    );
  }
} else {
  console.warn("Skipping building labels: style.glyphs missing");
}


    map.__extraOverlays.items.push({
  sourceId: srcId,
  layerIds: styleHasGlyphs(map) ? [outlineId, labelId] : [outlineId],
});

  }

  // 6) Safari Offroad Ant Path (ONLY for section-01 and section-15)
  if (shouldShowSafariAntPath(sectionInfo.title, sectionInfo.sectionId)) {
    const beforeIdSafari = findFirstSymbolLayerId(map);
    await addSafariAntPathOverlay(map, beforeIdSafari, ns);
  }
}


function setBuildingFootprintColorForMap(map, color) {
  try {
    const ns = map.getContainer().id;
    const outlineId = `extra-${ns}-building-outline`;
    if (map.getLayer(outlineId)) {
      map.setPaintProperty(outlineId, "line-color", color);
    }
  } catch (_) {}
}

function setBuildingFootprintLegendColor(sectionId, color) {
  try {
    const sec = SECTIONS.find((s) => s.sectionId === sectionId);
    if (!sec) return;

    const legendEl = document.getElementById(sec.legendId);
    if (!legendEl) return;

    // Find the legend row by label text and update its swatch
    legendEl.querySelectorAll(".legend-item").forEach((row) => {
      const labelEl = row.querySelector(".legend-label");
      const label = (labelEl?.textContent || "").trim().toLowerCase();

      if (label === "building footprint") {
        const sw = row.querySelector(".legend-box-dash-swatch");
        if (sw) sw.style.setProperty("--legend-color", color);
      }
    });
  } catch (_) {}
}


/* ==========================================================================
   11) MAP CONTROLS (Fullscreen/Nav + Voice + Ortho) - grouped
   ========================================================================== */

function addControls(map, legendId, sectionInfo = {}) {
  map.addControl(new mapboxgl.FullscreenControl(), "top-right");
  map.addControl(new mapboxgl.NavigationControl(), "top-right");
  // ✅ Disable ortho control only for section-12
if (sectionInfo?.sectionId !== "section-12") {
  map.addControl(new OrthoToggleControl(sectionInfo), "top-right");
}


  registerLegendForFullscreen(map.getContainer().id, legendId);

  // Story mode: keep scrollZoom off (fullscreen logic handled in bindFullscreenInteraction)
  map.scrollZoom.disable();
}

/* ==========================================================================
   12) MINI YOUTUBE EMBEDS (grouped)
   ========================================================================== */

function parseTimeToSeconds(t) {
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

function parseYouTubeUrl(url) {
  try {
    const u = new URL(url);

    let id = u.searchParams.get("v");
    if (!id && u.hostname.includes("youtu.be")) id = u.pathname.replace("/", "");

    let start = 0;
    const t = u.searchParams.get("t");
    if (t) start = parseTimeToSeconds(t);

    const s = u.searchParams.get("start");
    if (s && !isNaN(Number(s))) start = Number(s);

    return { id, start };
  } catch (_) {
    return { id: null, start: 0 };
  }
}

function initMiniYouTubeEmbeds(root = document) {
  const boxes = root.querySelectorAll(".media-youtube[data-youtube]");

  boxes.forEach((box) => {
    if (box.__ytReady) return;
    box.__ytReady = true;

    const url = box.getAttribute("data-youtube");
    const { id, start } = parseYouTubeUrl(url);

    if (!id) {
      box.innerHTML = `<div style="padding:10px;font-size:12px;">Invalid YouTube URL</div>`;
      return;
    }

    const thumbUrl = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

    box.innerHTML = `
      <div class="yt-thumb" style="background-image:url('${thumbUrl}')"></div>
      <div class="yt-overlay"></div>
      <div class="yt-play" aria-label="Play"></div>
    `;

    box.addEventListener(
      "click",
      () => {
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
      },
      { once: true }
    );
  });
}

/* ==========================================================================
   13) LAZY MAP MANAGER (WebGL limit)
   ========================================================================== */

const ACTIVE_WINDOW = 1;

const mapsBySectionId = new Map(); // sectionId -> map (created)
const initInFlightBySectionId = new Map(); // sectionId -> Promise<map>
const cameraBySectionId = new Map(); // sectionId -> camera state
let activeSectionIndex = -1;

function saveCamera(sectionId, map) {
  try {
    const c = map.getCenter();
    cameraBySectionId.set(sectionId, {
      center: [c.lng, c.lat],
      zoom: map.getZoom(),
      bearing: map.getBearing(),
      pitch: map.getPitch(),
    });
  } catch (_) {}
}

function destroyMapForIndex(idx) {
  if (idx < 0 || idx >= SECTIONS.length) return;

  const s = SECTIONS[idx];
  const map = mapsBySectionId.get(s.sectionId);
  if (!map) return;

  saveCamera(s.sectionId, map);
  try { map.remove(); } catch (_) {}

  mapsBySectionId.delete(s.sectionId);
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
      style: s.styleUrl || COMMON_MAP_STYLE,
      center: cam?.center || (isSmallScreen() ? SMALL_CENTER : DEFAULT_CENTER),
      zoom: cam?.zoom ?? (isSmallScreen() ? SMALL_ZOOM : s.defaultZoom ?? 13.7),
      bearing: cam?.bearing ?? 0,
      pitch: cam?.pitch ?? 0,
    });

    mapsBySectionId.set(s.sectionId, map);

    bindFullscreenInteraction(map, s);
    addControls(map, s.legendId, s);
    map.on("moveend", () => saveCamera(s.sectionId, map));

    map.on("load", async () => {
      await enableExtraGeojsonOverlays(map, { title: s.title, sectionId: s.sectionId });

      if (s.styleUrl) {
        const legendEl = document.getElementById(s.legendId);
        updateLegend(legendEl, {
          title: s.title,
          styleUrl: s.styleUrl,
          tilesetId: null,
          isVector: false,
          tilejson: null,
        });
      }  else if (s.geojsonOverlays && Array.isArray(s.geojsonOverlays)) {
  await addMultiGeojsonOverlay(map, {
    title: s.title,
    legendId: s.legendId,
    overlays: s.geojsonOverlays,
  });
} else if (s.geojsonUrl) {
  await addSectionGeojsonOverlay(map, {
    title: s.title,
    geojsonUrl: s.geojsonUrl,
    legendId: s.legendId,
    colorBy: s.colorBy,
  });
}
 else {
        await addTilesetOverlay(map, { title: s.title, tilesetId: s.tilesetId, legendId: s.legendId });
      }

      if (s.sectionId === "section-12"){
        initSection12LulcGeojsonDashboard(map,s)
      }


      resolve(map);
    });
  });

  initInFlightBySectionId.set(s.sectionId, p);
  return p;
}

function setActiveSectionByIndex(nextIdx) {
  if (nextIdx === activeSectionIndex || nextIdx < 0) return;
  activeSectionIndex = nextIdx;
  document.body.dataset.activeSection = SECTIONS[nextIdx]?.sectionId || "";


  const keep = new Set();
  for (let i = nextIdx - ACTIVE_WINDOW; i <= nextIdx + ACTIVE_WINDOW; i++) {
    if (i >= 0 && i < SECTIONS.length) keep.add(SECTIONS[i].sectionId);
  }

  for (let i = nextIdx - ACTIVE_WINDOW; i <= nextIdx + ACTIVE_WINDOW; i++) ensureMapForIndex(i);

  for (const [sectionId] of mapsBySectionId.entries()) {
    if (!keep.has(sectionId)) {
      const idx = SECTIONS.findIndex((s) => s.sectionId === sectionId);
      destroyMapForIndex(idx);
    }
  }
}

function initLazyMaps() {
  const hash = (location.hash || "").replace("#", "");
  const initialIdx = Math.max(0, SECTIONS.findIndex((s) => s.sectionId === hash));
  setActiveSectionByIndex(initialIdx);
}


// /////////////////////////////////////////////////////////////////////////////

// ---------------- HERO VOICEOVER (SYNC WITH HERO VIDEO) ----------------
let HERO_AUDIO = null;

function pauseHeroVoiceover({ reset = false } = {}) {
  if (!HERO_AUDIO) return;
  try { HERO_AUDIO.pause(); } catch (_) {}
  if (reset) {
    try { HERO_AUDIO.currentTime = 0; } catch (_) {}
  }
}

async function playHeroVoiceoverFromStart() {
  if (!HERO_AUDIO) return;
  try {
    HERO_AUDIO.currentTime = 0;
  } catch (_) {}

  try {
    await HERO_AUDIO.play();
  } catch (e) {
    // autoplay blocked until user gesture (mobile)
    const unlock = async () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("touchstart", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      try { await HERO_AUDIO.play(); } catch (_) {}
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("touchstart", unlock, true);
    document.addEventListener("keydown", unlock, true);
  }
}

function initHeroVoiceoverSyncWithVideo() {
  const hero = document.querySelector(".hero");
  const video = document.getElementById("heroVideo");
  if (!hero || !video) return;

  const src = hero.getAttribute("data-voice");
  if (!src) return;

  HERO_AUDIO = new Audio(src);
  HERO_AUDIO.preload = "auto";
  HERO_AUDIO.loop = false; // we manually replay to match video replay

  // ✅ Whenever the hero video starts playing (including replays), restart audio
  video.addEventListener("play", () => {
    // only if hero is visible (avoid conflicts after scrolling)
    if (!hero.classList.contains("hero-in-view")) return;
    playHeroVoiceoverFromStart();
  });

  // ✅ When hero video pauses/ends, pause audio too
  video.addEventListener("pause", () => {
    pauseHeroVoiceover();
  });

  video.addEventListener("ended", () => {
    pauseHeroVoiceover({ reset: true });
  });

  // ✅ Stop hero audio as soon as user scrolls away from hero
  const obs = new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting && entry.intersectionRatio > 0.25;

    hero.classList.toggle("hero-in-view", visible);

    if (!visible) {
      pauseHeroVoiceover({ reset: true });
    } else {
      // if hero becomes visible and video is already playing, sync audio
      if (!video.paused && !video.ended) playHeroVoiceoverFromStart();
    }
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });

  obs.observe(hero);
}


// hero video autoplay

function initHeroVideoController() {
  const hero = document.querySelector(".hero");
  const video = document.getElementById("heroVideo");
  const playBtn = document.getElementById("heroPlayBtn");
  const section1 = document.getElementById("section-01");

  if (!hero || !video) return;

  const PAUSE_MS = 6000; // your gap between replays
  let heroVisible = false;
  let section1Visible = false;
  let replayTimer = null;

  function clearReplayTimer() {
    if (replayTimer) {
      clearTimeout(replayTimer);
      replayTimer = null;
    }
  }

  function heroShouldBeActive() {
    // ✅ This is the correct rule:
    // Play ONLY when hero is visible and section-01 is not taking over,
    // and user is in this tab/window.
    const tabOk = !document.hidden && document.hasFocus();
    return tabOk && heroVisible && !section1Visible;
  }

  function stopAndResetHero() {
    clearReplayTimer();
    try { video.pause(); } catch (_) {}
    try { video.currentTime = 0; } catch (_) {}

    // If you still use separate hero mp3 voiceover, stop it too:
    pauseHeroVoiceover?.({ reset: true });

    if (playBtn) playBtn.style.display = "";
  }

  async function playHeroFromStart() {
    clearReplayTimer();
    try { video.currentTime = 0; } catch (_) {}

    // If you use video audio itself, ensure it’s unmuted
    video.muted = false;

    try {
      await video.play();
      if (playBtn) playBtn.style.display = "none";
    } catch (_) {
      // autoplay blocked → show play button
      if (playBtn) playBtn.style.display = "";
    }
  }

  function applyState() {
    if (heroShouldBeActive()) playHeroFromStart();
    else stopAndResetHero();
  }

  // --- Observe HERO visibility ---
  const heroObs = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting && entry.intersectionRatio > 0.2;
    applyState();
  }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });

  heroObs.observe(hero);

  // --- Observe SECTION-01 visibility (used only to know when story starts) ---
  if (section1) {
    const s1Obs = new IntersectionObserver(([entry]) => {
      section1Visible = entry.isIntersecting && entry.intersectionRatio > 0.01;
      applyState();
    }, { threshold: [0, 0.01, 0.05, 0.1, 0.2] });

    s1Obs.observe(section1);
  }

  // --- Loop logic with gap (only while hero is active) ---
  video.addEventListener("ended", () => {
    clearReplayTimer();

    if (!heroShouldBeActive()) {
      stopAndResetHero();
      return;
    }

    // pause on last frame briefly (optional)
    try {
      video.pause();
      video.currentTime = video.duration;
    } catch (_) {}

    replayTimer = setTimeout(() => {
      if (heroShouldBeActive()) playHeroFromStart();
      else stopAndResetHero();
    }, PAUSE_MS);
  });

  // --- Tab / window focus control ---
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAndResetHero();
    else applyState(); // will restart only if hero is visible
  });

  window.addEventListener("blur", stopAndResetHero);
  window.addEventListener("focus", applyState);
  window.addEventListener("pagehide", stopAndResetHero);
  window.addEventListener("pageshow", applyState);

  // --- Play button support (if autoplay blocked) ---
  if (playBtn) {
    playBtn.addEventListener("click", (e) => {
      e.preventDefault();
      playHeroFromStart();
    });
  }

  // initial
  applyState();
}


// LULC Dashboard
/* ======================================================================
   SECTION-12 (NEW): GEOJSON LAYER + LEFT DASHBOARD + PIE + LEGEND + TABLE
   Source of truth: data/LULC.geojson
   ====================================================================== */

// Base colors you provided
const LULC_COLORS = {
  "Adventure Spot": "#F1C511",
  "Bird Sanctuary": "#4CB6AC",
  "Building": "#BEBEBE",
  "Cardamom": "#8BC24A",
  "Check Dam": "#2D8EBF",
  "Others": "#BEBEBE",
  "Parking": "#FFD54F",
  "Parking Lot": "#FFB303",
  "Pond": "#A5CEE2",
  "Public Toilet": "#8E46AE",
  "River": "#1F78B4",
  "Road": "#313131",
  "Survey": "#E7D6AA",
  "Tea": "#45A149",
  "Tea Factory": "#E67F22",
  "Water Storage": "#0A316C",
};

// normalize: "Pond 1", "Pond 2" -> "Pond" ; "Pool 1" -> "Pond" (as per your note)
function lulcBaseClass(nameRaw) {
  const s = String(nameRaw ?? "").trim();
  if (!s) return "Others";

  const low = s.toLowerCase();

  if (low.startsWith("pond")) return "Pond";
  if (low.startsWith("pool")) return "Pond"; // you asked pool to use pond color
  if (low.startsWith("parking lot")) return "Parking Lot";
  if (low.startsWith("parking")) return "Parking";

  // exact match fallback (case-insensitive)
  for (const k of Object.keys(LULC_COLORS)) {
    if (k.toLowerCase() === low) return k;
  }
  return s; // keep as-is if it’s a new category
}

function lulcColorForClass(cls) {
  return LULC_COLORS[cls] || "#BEBEBE";
}

function getAreaValue(props) {
  // Your earlier pipeline used SUM_Area; keep support for other names too.
  const v =
    props?.SUM_Area ??
    props?.SUM_area ??
    props?.sum_area ??
    props?.area_acre ??
    props?.Area_Acre ??
    props?.AREA_ACRE;

  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function decorateLulcGeojson(gj) {
  const copy = JSON.parse(JSON.stringify(gj));
  for (const f of copy.features || []) {
    if (!f.properties) f.properties = {};
    const base = lulcBaseClass(f.properties.Names ?? f.properties.Name);
    f.properties.__class = base;
    f.properties.__color = lulcColorForClass(base);
    f.properties.__area = getAreaValue(f.properties);
  }
  return copy;
}

function buildLulcStatsFromGeojson(gj) {
  const sums = new Map();
  let total = 0;

  for (const f of gj.features || []) {
    const p = f.properties || {};
    const cls = p.__class || lulcBaseClass(p.Names ?? p.Name);
    const a = Number(p.__area ?? getAreaValue(p)) || 0;
    if (!cls) continue;
    if (!a) continue;

    total += a;
    sums.set(cls, (sums.get(cls) || 0) + a);
  }

  const rows = [...sums.entries()]
    .map(([name, area]) => ({ name, area }))
    .sort((a, b) => b.area - a.area);

  return { total, rows };
}

function ensureSection12LegendHiddenForever() {
  const el = document.getElementById("legend-12");
  if (el) el.classList.add("hidden");
}

function initSection12LulcGeojsonDashboard(map, sectionInfo) {
  if (!map || sectionInfo?.sectionId !== "section-12") return;

  // hide the standard section legend permanently (section-12 uses its own dashboard)
  ensureSection12LegendHiddenForever();

  const mapEl = map.getContainer();

  // ---------------- UI containers ----------------
  const dash = document.createElement("div");
  dash.className = "lulc12-dashboard";
  dash.innerHTML = `
    <div class="lulc12-title">LAND USE AND LAND COVER</div>

    <div class="lulc12-total">
      <div class="big" id="lulc12TotalBig">—</div>
      <div class="sub" id="lulc12TotalSub">Total Area</div>
    </div>

    <div class="lulc12-pie">
      <canvas width="260" height="260"></canvas>
    </div>

    <div class="lulc12-legend" id="lulc12Legend"></div>
  `;

  const tableWrap = document.createElement("div");
  tableWrap.className = "lulc12-table";
  tableWrap.classList.add("lulc-attr-table-wrap");
  tableWrap.innerHTML = `
    <div class="lulc12-table-head">
      <div style="font-weight:800;">Attribute Table</div>
      <input id="lulc12TableSearch" class="lulc12-table-search" type="text"
             placeholder="Search…" aria-label="Search attribute table"/>
    </div>
    <div id="lulc12TableInner"></div>
  `;

  mapEl.appendChild(dash);
  mapEl.appendChild(tableWrap);

  // ✅ Mobile-only total badge (since full dashboard is hidden on <992px)
const mobileTotal = document.createElement("div");
mobileTotal.className = "lulc12-mobile-total";
mobileTotal.innerHTML = `
  <div class="big" id="lulc12MobileTotalBig">—</div>
  <div class="sub">Total Area (acres)</div>
`;
mapEl.appendChild(mobileTotal);

const mobileTotalBig = mobileTotal.querySelector("#lulc12MobileTotalBig");


  // keep table from going under the left dashboard (laptop only)
  function offsetTableFromDashboard() {
    const dashW = dash.getBoundingClientRect().width || 320;
    const gap = 16;

    const isLaptop = window.matchMedia("(min-width: 992px)").matches;
    const dashVisible = isLaptop && dash.offsetParent !== null;

    tableWrap.style.left = dashVisible ? `${Math.round(dashW + gap)}px` : "12px";
    tableWrap.style.right = "12px";
    tableWrap.style.bottom = "12px";
  }

  offsetTableFromDashboard();
  window.addEventListener("resize", offsetTableFromDashboard);
  map.once("remove", () => window.removeEventListener("resize", offsetTableFromDashboard));

  const totalBig = dash.querySelector("#lulc12TotalBig");
  const totalSub = dash.querySelector("#lulc12TotalSub");
  const legendBox = dash.querySelector("#lulc12Legend");

  const tableInner = tableWrap.querySelector("#lulc12TableInner");
  const tableSearch = tableWrap.querySelector("#lulc12TableSearch");

  const canvas = dash.querySelector("canvas");
  const ctx = canvas.getContext("2d");

  // ---------------- table interaction state ----------------
  // columns: Name | Area (sq.m) | Area_ac (acres)
  let tableSortKey = "acres";  // 'name' | 'sqm' | 'acres'
  let tableSortDir = "desc";   // 'asc' | 'desc'
  let tableQuery = "";

  function compareRows(a, b, key, dir) {
    const mul = dir === "asc" ? 1 : -1;
    if (key === "name") return String(a.name || "").localeCompare(String(b.name || "")) * mul;
    if (key === "sqm") return ((a.sqm || 0) - (b.sqm || 0)) * mul;
    return ((a.acres || 0) - (b.acres || 0)) * mul;
  }

  function formatSqm(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "0";
    return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  function formatAcres(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "0";
    return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  function renderTable(rowsAll) {
    const q = String(tableQuery || "").trim().toLowerCase();
    let rows = rowsAll || [];
    if (q) rows = rows.filter((r) => String(r.name || "").toLowerCase().includes(q));

    rows = rows.slice().sort((a, b) => compareRows(a, b, tableSortKey, tableSortDir));

    const cols = [
      { key: "name", label: "Name" },
      { key: "sqm", label: "Area in sq.m" },
      { key: "acres", label: "Area in acres" },
    ];

    const sortArrow = (k) => (k === tableSortKey ? (tableSortDir === "asc" ? " ▲" : " ▼") : "");

    const head = `<tr>${cols
      .map((c) => `<th data-key="${safeHtml(c.key)}">${safeHtml(c.label)}${sortArrow(c.key)}</th>`)
      .join("")}</tr>`;

    const body = rows
      .map((r) => {
        const isActive = activeClass && r.name === activeClass;
        return `<tr data-cls="${safeHtml(r.name)}" class="${isActive ? "active" : ""}">
          <td>${safeHtml(r.name)}</td>
          <td>${safeHtml(formatSqm(r.sqm))}</td>
          <td>${safeHtml(formatAcres(r.acres))}</td>
        </tr>`;
      })
      .join("");

    tableInner.innerHTML = `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }

  if (tableSearch) {
    tableSearch.addEventListener(
      "input",
      () => {
        tableQuery = tableSearch.value || "";
        const raw = tableInner.__rowsAll || [];
        renderTable(raw);
      },
      { passive: true }
    );
  }

  // sort + row click
  tableInner.addEventListener("click", (ev) => {
    const th = ev.target.closest("th[data-key]");
    if (th) {
      const key = th.getAttribute("data-key");
      if (key) {
        if (tableSortKey === key) tableSortDir = tableSortDir === "asc" ? "desc" : "asc";
        else {
          tableSortKey = key;
          tableSortDir = key === "name" ? "asc" : "desc";
        }
        const raw = tableInner.__rowsAll || [];
        renderTable(raw);
      }
      return;
    }

    const tr = ev.target.closest("tbody tr[data-cls]");
    if (tr) {
      const cls = tr.getAttribute("data-cls");
      if (cls) setHighlight(activeClass === cls ? null : cls);
    }
  });

  // ---------------- Map layer ids ----------------
  const SRC_ID = "lulc12-src";
  const FILL_ID = "lulc12-fill";
  const OUTLINE_ID = "lulc12-outline";
  const HL_FILL_ID = "lulc12-hl-fill";
  const HL_LINE_ID = "lulc12-hl-line";

  // ---------------- State ----------------
  let activeClass = null;
  let slices = [];
  let gjDecorated = null;

  function setHighlight(clsOrNull) {
    activeClass = clsOrNull;

    const never = ["==", ["get", "__never__"], "__nope__"];
    const filt = clsOrNull ? ["==", ["get", "__class"], clsOrNull] : never;

    if (map.getLayer(HL_FILL_ID)) {
      map.setFilter(HL_FILL_ID, filt);
      map.setPaintProperty(HL_FILL_ID, "fill-opacity", clsOrNull ? 0.55 : 0.0);
    }
    if (map.getLayer(HL_LINE_ID)) {
      map.setFilter(HL_LINE_ID, filt);
      map.setPaintProperty(HL_LINE_ID, "line-opacity", clsOrNull ? 1.0 : 0.0);
    }

    // legend active style
    legendBox.querySelectorAll(".item").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-cls") === clsOrNull);
    });

    // table active style
    try {
      tableInner.querySelectorAll("tbody tr[data-cls]").forEach((tr) => {
        tr.classList.toggle("active", tr.getAttribute("data-cls") === clsOrNull);
      });
    } catch (_) {}

    drawPie();
  }

  // ---------------- Legend ----------------
  function buildLegend(rows) {
    legendBox.innerHTML = rows
      .map((r) => {
        const c = lulcColorForClass(r.name);
        return `
          <div class="item" data-cls="${safeHtml(r.name)}">
            <span class="sw" style="background:${safeHtml(c)}"></span>
            <span>${safeHtml(r.name)}</span>
          </div>
        `;
      })
      .join("");

    legendBox.querySelectorAll(".item").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const cls = el.getAttribute("data-cls");
        setHighlight(activeClass === cls ? null : cls);
      });
    });
  }

  // ---------------- Group rows by Name ----------------
  function buildRowsFromGeojson(gj) {
    const feats = (gj && gj.features) ? gj.features : [];
    const groups = new Map();

    for (const f of feats) {
      const p = f.properties || {};

      // NEW schema: Name, Area (sq.m), Area_ac (acres)
      const cls = String(p.__class || p.Name || p.Names || p.name || "").trim();
      if (!cls) continue;

      const sqm = Number(p.Area ?? p.area ?? 0) || 0;
      const acres = Number(p.Area_ac ?? p.area_ac ?? p.area_acre ?? p.area_acres ?? 0) || 0;

      if (!groups.has(cls)) groups.set(cls, { name: cls, sqm: 0, acres: 0 });
      const g = groups.get(cls);
      g.sqm += sqm;
      g.acres += acres;
    }

    return Array.from(groups.values());
  }

  // ---------------- Pie slices (use acres) ----------------
  function buildSlices(rows) {
    const totalAcres = rows.reduce((sum, r) => sum + (r.acres || 0), 0);
    if (!totalAcres) {
      slices = [];
      return { totalAcres: 0 };
    }

    let ang = -Math.PI / 2;
    slices = rows.map((r) => {
      const frac = (r.acres || 0) / totalAcres;
      const start = ang;
      const end = ang + frac * Math.PI * 2;
      ang = end;
      return {
        name: r.name,
        acres: r.acres || 0,
        sqm: r.sqm || 0,
        frac,
        start,
        end,
        color: lulcColorForClass(r.name),
      };
    });

    return { totalAcres };
  }

  function drawPie() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = Math.min(cx, cy) - 6;

    // base ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.03)";
    ctx.fill();

    for (const s of slices) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, s.start, s.end);
      ctx.closePath();

      ctx.fillStyle = s.color;
      ctx.globalAlpha = (activeClass && s.name !== activeClass) ? 0.25 : 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // donut hole
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.fill();

    // center label
    ctx.fillStyle = "#111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (activeClass) {
      const hit = slices.find((x) => x.name === activeClass);
      ctx.font = "800 12px Arial";
      ctx.fillText(activeClass, cx, cy - 16);

      if (hit) {
        ctx.font = "12px Arial";
        ctx.fillText(`${formatAcres(hit.acres)} acres`, cx, cy + 2);
        ctx.fillText(`${(hit.frac * 100).toFixed(1)}% of total`, cx, cy + 20);
      }
    } else {
      ctx.font = "800 12px Arial";
      ctx.fillText("Click a slice", cx, cy);
    }
  }

  function pointToSlice(x, y) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const r = Math.min(cx, cy) - 6;
    const inner = r * 0.55;
    if (dist < inner || dist > r) return null;

    let ang = Math.atan2(dy, dx);
    if (ang < -Math.PI / 2) ang += Math.PI * 2;

    for (const s of slices) {
      if (ang >= s.start && ang <= s.end) return s;
    }
    return null;
  }


  function bindPieEvents() {
    const onMove = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
      canvas.style.cursor = pointToSlice(x, y) ? "pointer" : "";
    };

    const onClick = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
      const hit = pointToSlice(x, y);
      if (!hit) return;
      setHighlight(activeClass === hit.name ? null : hit.name);
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);

    map.once("remove", () => {
      try { canvas.removeEventListener("mousemove", onMove); } catch (_) {}
      try { canvas.removeEventListener("click", onClick); } catch (_) {}
    });
  }

  // ---------------- Add geojson layer + wire interactions ----------------
  async function addLulcLayerFromGeojson() {
    const raw = await fetchGeojsonCached(sectionInfo.geojsonUrl || "data/LULC.geojson");

    // IMPORTANT: decorateLulcGeojson must set __class + __color.
    // Update your decorator to read p.Name if you changed the schema.
    gjDecorated = decorateLulcGeojson(raw);

    if (!map.getSource(SRC_ID)) map.addSource(SRC_ID, { type: "geojson", data: gjDecorated });

    const beforeId = map.__extraBottomLayerId || findFirstSymbolLayerId(map);

    if (!map.getLayer(FILL_ID)) {
      map.addLayer(
        {
          id: FILL_ID,
          type: "fill",
          source: SRC_ID,
          paint: {
            "fill-color": ["get", "__color"],
            "fill-opacity": 0.70,
          },
        },
        beforeId
      );
    }

    if (!map.getLayer(OUTLINE_ID)) {
      map.addLayer(
        {
          id: OUTLINE_ID,
          type: "line",
          source: SRC_ID,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": "rgba(0,0,0,0.25)",
            "line-width": 1.0,
          },
        },
        beforeId
      );
    }

    if (!map.getLayer(HL_FILL_ID)) {
      map.addLayer(
        {
          id: HL_FILL_ID,
          type: "fill",
          source: SRC_ID,
          paint: { "fill-color": "#ffeb3b", "fill-opacity": 0.0 },
          filter: ["==", ["get", "__never__"], "__nope__"],
        },
        beforeId
      );
    }

    if (!map.getLayer(HL_LINE_ID)) {
      map.addLayer(
        {
          id: HL_LINE_ID,
          type: "line",
          source: SRC_ID,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": "#ffeb3b",
            "line-width": ["interpolate", ["linear"], ["zoom"], 10, 3.0, 14, 5.5, 18, 9.0],
            "line-opacity": 0.0,
            "line-blur": 1.2,
          },
          filter: ["==", ["get", "__never__"], "__nope__"],
        },
        beforeId
      );
    }

    // popup on click (reads new properties: Name, Area_ac)
    let popup = null;

    const onMove = (e) => {
      const feats = map.queryRenderedFeatures(e.point, { layers: [FILL_ID] });
      map.getCanvas().style.cursor = feats.length ? "pointer" : "";
    };

    const onClick = (e) => {
      const feats = map.queryRenderedFeatures(e.point, { layers: [FILL_ID] });
      if (!feats.length) return;

      const p = feats[0].properties || {};
      const nm = String(p.Name ?? p.Names ?? p.name ?? "").trim() || "Feature";
      const acres = Number(p.Area_ac ?? p.area_ac ?? p.area_acre ?? 0) || 0;

      const html = `
        <div class="lulc-popup">
          <div class="lulc-popup__title">${safeHtml(nm)}</div>
          <div class="lulc-popup__sub">${safeHtml(formatAcres(acres))} acres</div>
        </div>
      `;

      try { popup?.remove(); } catch (_) {}
      popup = new mapboxgl.Popup({ closeButton: true, closeOnClick: true, maxWidth: "260px" })
        .setLngLat(e.lngLat)
        .setHTML(html)
        .addTo(map);
    };

    map.on("mousemove", onMove);
    map.on("click", onClick);

    map.once("remove", () => {
      try { map.off("mousemove", onMove); } catch (_) {}
      try { map.off("click", onClick); } catch (_) {}
      try { popup?.remove(); } catch (_) {}
    });

    // Build stats + UI from NEW schema
    const rows = buildRowsFromGeojson(gjDecorated);

    // total from grouped rows (acres)
    const { totalAcres } = buildSlices(rows);
    totalBig.textContent = `${formatAcres(totalAcres)} acres`;
    if (mobileTotalBig) mobileTotalBig.textContent = `${formatAcres(totalAcres)} acres`;

    totalSub.textContent = "Total Area";

    buildLegend(rows);
    tableInner.__rowsAll = rows;
    renderTable(rows);
    drawPie();
    bindPieEvents();
  }

  addLulcLayerFromGeojson().catch(console.error);

  // cleanup
  map.once("remove", () => {
    try { dash.remove(); } catch (_) {}
    try { tableWrap.remove(); } catch (_) {}
  });
}

// ---------------------------section-24--------------------------
async function addMultiGeojsonOverlay(map, { title, legendId, overlays = [] }) {
  const legendEl = document.getElementById(legendId);

  try {
    // Use normal legend pipeline (CUSTOM_LEGENDS -> updateLegend)
    updateLegend(legendEl, { title, tilesetId: null, isVector: false, tilejson: null });

    const beforeId =
      safeBeforeId(map, map.__extraBottomLayerId) || findFirstSymbolLayerId(map);

    const ns = map.getContainer().id;

    for (const o of overlays) {
      const key = `${ns}-${tilesetKeySafe(title)}-${tilesetKeySafe(o.id || o.url)}`;
      const sourceId = `section-mgj-src-${key}`;

      const gj = await fetchGeojsonCached(o.url);
      if (!map.getSource(sourceId)) map.addSource(sourceId, { type: "geojson", data: gj });

      // --- Watershed polygon ---
      if (o.type === "fill") {
        const fillId = `section-mgj-fill-${key}`;
        const lineId = `section-mgj-outline-${key}`;

        if (!map.getLayer(fillId)) {
          map.addLayer(
            {
              id: fillId,
              type: "fill",
              source: sourceId,
              paint: {
                "fill-color": "#4aa3ff",
                "fill-opacity": 0.18,
              },
            },
            beforeId
          );
        }

        if (!map.getLayer(lineId)) {
          map.addLayer(
            {
              id: lineId,
              type: "line",
              source: sourceId,
              layout: { "line-join": "round", "line-cap": "round" },
              paint: {
                "line-color": "#4aa3ff",
                "line-width": 2,
                "line-opacity": 0.85,
              },
            },
            beforeId
          );
        }
      }

      // --- Streams ---
      if (o.type === "line") {
        const lineId = `section-mgj-line-${key}`;

        // Different styling depending on which stream file
        const isOrder = String(o.id || "").toLowerCase().includes("order");

        if (!map.getLayer(lineId)) {
          map.addLayer(
            {
              id: lineId,
              type: "line",
              source: sourceId,
              layout: { "line-join": "round", "line-cap": "round" },
              paint: {
                "line-color": isOrder ? "#005eff" : "#00c2ff",
                "line-width": isOrder
                  ? ["interpolate", ["linear"], ["zoom"], 10, 1.2, 14, 2.2, 18, 3.2]
                  : ["interpolate", ["linear"], ["zoom"], 10, 1.0, 14, 2.0, 18, 3.0],
                "line-opacity": 0.95,
              },
            },
            beforeId
          );
        }
      }
    }
  } catch (error) {
    console.error(error);
    updateLegend(legendEl, { title, error });
  }
}



/* ==========================================================================
   15) BOOT
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  createGlobalVoicePlayer();
  bindVoicePlayerFullscreenMover();

  initNavbarScroller(".map-list", "scroll-left", "scroll-right");
  initHeroMenuToggle();

  initLazyMaps();
  initLegendObserver();
  initMiniYouTubeEmbeds();
  initLegendHideWhenCardTextVisibleOnSmall(); // ✅ add this
  initHeroVideoController();
  initHeroVoiceoverSyncWithVideo();
});

