import { t } from '../index';

test('resolves a known key', () => {
  expect(t('tabs.explorer')).toBe('Explorer');
});

test('falls back to the path for unknown keys', () => {
  expect(t('nope.nothing')).toBe('nope.nothing');
});
