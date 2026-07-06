// Self-contained MapLibre page for the RafiqMap WebView.
// Palette hexes are intentionally duplicated from src/theme.ts — the WebView
// cannot import the theme; keep them in sync with "Mediterranean morning".

const MAP_STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#FAF6F0' } },
    {
      id: 'park', type: 'fill', source: 'openmaptiles', 'source-layer': 'park',
      paint: { 'fill-color': '#E8EFE4' },
    },
    {
      id: 'water', type: 'fill', source: 'openmaptiles', 'source-layer': 'water',
      paint: { 'fill-color': '#C9DCD2' },
    },
    {
      id: 'building', type: 'fill', source: 'openmaptiles', 'source-layer': 'building',
      minzoom: 13, paint: { 'fill-color': '#F3ECE2', 'fill-opacity': 0.6 },
    },
    {
      id: 'road-minor', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['all', ['!in', 'class', 'motorway', 'trunk', 'primary', 'rail', 'transit']],
      paint: { 'line-color': '#F0E8DB', 'line-width': { base: 1.4, stops: [[12, 0.8], [16, 4]] } },
    },
    {
      id: 'road-major', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation',
      filter: ['in', 'class', 'motorway', 'trunk', 'primary'],
      paint: { 'line-color': '#E9DECC', 'line-width': { base: 1.4, stops: [[8, 1], [16, 8]] } },
    },
    {
      id: 'boundary', type: 'line', source: 'openmaptiles', 'source-layer': 'boundary',
      filter: ['==', 'admin_level', 2],
      paint: { 'line-color': '#D8CCBC', 'line-dasharray': [3, 2], 'line-width': 1 },
    },
    {
      id: 'road-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'transportation_name',
      layout: { 'symbol-placement': 'line', 'text-field': '{name}', 'text-font': ['Noto Sans Regular'], 'text-size': 11 },
      paint: { 'text-color': '#9C8F83', 'text-halo-color': '#FAF6F0', 'text-halo-width': 1.5 },
    },
    {
      id: 'place-label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place',
      filter: ['in', 'class', 'city', 'town', 'suburb', 'neighbourhood'],
      layout: { 'text-field': '{name}', 'text-font': ['Noto Sans Regular'], 'text-size': { stops: [[6, 12], [12, 15]] } },
      paint: { 'text-color': '#6B5D52', 'text-halo-color': '#FAF6F0', 'text-halo-width': 1.5 },
    },
  ],
};

export function buildMapHtml(center: { latitude: number; longitude: number }, zoom: number): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet" />
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>
  html, body, #map { margin: 0; padding: 0; height: 100%; background: #FAF6F0; }
  /* Marker positioning is load-bearing and must not depend on the external
     maplibre-gl.css (a separate CDN fetch that can fail independently of the
     script tag) — without this, markers fall back to static document flow. */
  .maplibregl-marker { position: absolute; top: 0; left: 0; will-change: transform; }
  .maplibregl-canvas { position: absolute; top: 0; left: 0; }
  .maplibregl-canvas-container { position: relative; }
  .maplibregl-ctrl-attrib { font-size: 9px; opacity: 0.55; background: rgba(250,246,240,0.7) !important; }
  /* Animate scale/translate (standalone CSS properties), never transform:
     MapLibre positions this exact element via inline style.transform on every
     render frame, and a CSS animation's fill-mode:both permanently wins the
     cascade over later inline writes to the same property — animating
     transform here would freeze every marker at its pre-position DOM spot. */
  .rafiq-pin { display: flex; flex-direction: column; align-items: center; cursor: pointer;
    animation: pop-in 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
  .rafiq-pin .face { width: 46px; height: 46px; border-radius: 50%; border: 2.5px solid #FFFFFF;
    box-shadow: 0 3px 10px rgba(243,193,182,0.65); overflow: hidden; display: flex;
    align-items: center; justify-content: center; font: 700 20px/1 sans-serif; color: #FFFFFF; }
  .rafiq-pin .face img { width: 100%; height: 100%; object-fit: cover; }
  .rafiq-pin .price { margin-top: 3px; background: #FFFFFF; color: #3E332C; border: 1px solid #EBE2D6;
    border-radius: 999px; padding: 2px 8px; font: 600 11px/1.3 sans-serif; white-space: nowrap;
    box-shadow: 0 2px 6px rgba(243,193,182,0.5); }
  .rafiq-user { position: relative; width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; }
  .rafiq-user .halo { position: absolute; inset: 0; border-radius: 50%; background: #F3C1B6;
    animation: pulse 2s ease-in-out infinite; }
  .rafiq-user svg { position: relative; z-index: 1; }
  @keyframes pulse { 0%, 100% { transform: scale(0.55); opacity: 0.55; } 50% { transform: scale(1); opacity: 0.18; } }
  @keyframes pop-in { from { translate: 0 -14px; scale: 0.3; opacity: 0; } to { translate: 0 0; scale: 1; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .rafiq-pin, .rafiq-user .halo { animation: none; } }
</style></head><body><div id="map"></div>
<script>
  var PAW_SVG = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#F0A47E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<ellipse cx="6" cy="9" rx="1.9" ry="2.6"/><ellipse cx="18" cy="9" rx="1.9" ry="2.6"/>' +
    '<ellipse cx="9.5" cy="5.5" rx="1.9" ry="2.6"/><ellipse cx="14.5" cy="5.5" rx="1.9" ry="2.6"/>' +
    '<path d="M12 11c-3 0-5.5 2.6-5.5 5.2 0 1.9 1.5 3.3 3.3 3.3 0.9 0 1.5-0.3 2.2-0.3s1.3 0.3 2.2 0.3c1.8 0 3.3-1.4 3.3-3.3C17.5 13.6 15 11 12 11z"/></svg>';

  var map = new maplibregl.Map({
    container: 'map',
    style: ${JSON.stringify(MAP_STYLE)},
    center: [${center.longitude},${center.latitude}],
    zoom: ${zoom},
    attributionControl: { compact: true, customAttribution: '© OpenFreeMap © OpenMapTiles © OpenStreetMap' }
  });

  var markers = {};
  var userMarker = null;

  function post(msg) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(msg)); }

  window.__rafiq = {
    setPins: function (pins) {
      Object.values(markers).forEach(function (m) { m.remove(); });
      markers = {};
      pins.forEach(function (p, i) {
        var el = document.createElement('div');
        el.className = 'rafiq-pin';
        el.style.animationDelay = (i * 70) + 'ms';
        var face = document.createElement('div');
        face.className = 'face';
        face.style.background = p.color;
        if (p.photoUri) {
          var img = document.createElement('img');
          img.src = p.photoUri;
          img.onerror = function () { img.remove(); face.textContent = p.fallbackChar; };
          face.appendChild(img);
        } else {
          face.textContent = p.fallbackChar;
        }
        var price = document.createElement('div');
        price.className = 'price';
        price.textContent = p.priceLabel;
        el.appendChild(face); el.appendChild(price);
        el.addEventListener('click', function (e) { e.stopPropagation(); post({ type: 'pinPress', id: p.id }); });
        markers[p.id] = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([p.longitude, p.latitude]).addTo(map);
      });
    },
    setUser: function (lat, lng) {
      if (userMarker) { userMarker.setLngLat([lng, lat]); return; }
      var el = document.createElement('div');
      el.className = 'rafiq-user';
      el.innerHTML = '<div class="halo"></div>' + PAW_SVG;
      userMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([lng, lat]).addTo(map);
    },
    flyTo: function (lat, lng) { map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 13) }); }
  };

  map.on('load', function () { post({ type: 'ready' }); });
</script></body></html>`;
}
