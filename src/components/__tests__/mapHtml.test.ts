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
