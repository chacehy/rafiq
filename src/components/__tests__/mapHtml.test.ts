import { buildMapHtml } from '../mapHtml';

test('map html embeds maplibre, the bridge API, and the custom style', () => {
  const html = buildMapHtml({ latitude: 36.75, longitude: 3.05 }, 12);
  expect(html).toContain('maplibre-gl');
  expect(html).toContain('window.__rafiq');
  expect(html).toContain('setPins');
  expect(html).toContain('setUser');
  expect(html).toContain('pinPress');
  expect(html).toContain('#FAF6F0'); // milk background in style JSON
  expect(html).toContain('[3.05,36.75]'); // center as [lng,lat]
});

test('marker positioning CSS is self-contained, not dependent on the external stylesheet', () => {
  // maplibre-gl.css is a separate CDN fetch that can fail independently of the
  // script tag; without .maplibregl-marker{position:absolute}, markers fall
  // back to static document flow and collapse to one spot.
  const html = buildMapHtml({ latitude: 36.75, longitude: 3.05 }, 12);
  expect(html).toMatch(/\.maplibregl-marker\s*\{[^}]*position:\s*absolute/);
});

test('pin pop-in animation never touches the transform property', () => {
  // MapLibre positions each marker element via inline style.transform on every
  // render frame. A CSS animation on the same element that animates
  // `transform` (even via a keyframe that ends at `transform: none`) freezes
  // the cascade and permanently overrides MapLibre's positioning once the
  // animation's fill-mode holds its final value — the marker never moves.
  const html = buildMapHtml({ latitude: 36.75, longitude: 3.05 }, 12);
  const keyframesMatch = html.match(/@keyframes pop-in\s*\{[\s\S]*?\n {2}\}/);
  expect(keyframesMatch).not.toBeNull();
  expect(keyframesMatch![0]).not.toMatch(/transform\s*:/);
});
