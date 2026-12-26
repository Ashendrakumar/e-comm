import { day, describe as describeProduct, htmlBlocks, leafName, plural, rupees } from '@/utils/format';
import { rules } from '@/utils/validation';

test('prices use Indian digit grouping and hide empty paise', () => {
  expect(rupees('129900.00')).toBe('₹1,29,900');
  expect(rupees('12345678.50')).toBe('₹1,23,45,678.50');
  expect(rupees(999)).toBe('₹999');
  expect(rupees('-1500')).toBe('-₹1,500');
  expect(rupees(null)).toBe('₹0');
});

test('small text helpers', () => {
  expect(plural(1, 'review')).toBe('1 review');
  expect(plural(2, 'review')).toBe('2 reviews');
  expect(leafName('Audio › Headphones')).toBe('Headphones');
  expect(day('not a date')).toBe('');
});

test('admin HTML becomes plain blocks and scripts are dropped', () => {
  const blocks = htmlBlocks(
    '<h2>Care</h2><p>Keep &amp; clean</p><ul><li>Dry</li></ul><script>bad()</script>',
  );
  expect(blocks).toEqual([
    { kind: 'h', text: 'Care' },
    { kind: 'p', text: 'Keep & clean' },
    { kind: 'li', text: 'Dry' },
  ]);
});

test('key specifications are pulled out of a description', () => {
  expect(describeProduct('Great TV. Key specifications: 4K | OLED | 120Hz.').points).toEqual([
    '4K',
    'OLED',
    '120Hz',
  ]);
});

test('form rules', () => {
  expect(rules.email('me@example.com')).toBe(false);
  expect(rules.email('me@example')).toBeTruthy();
  expect(rules.phone('')).toBe(false);
  expect(rules.phone('12')).toBeTruthy();
  expect(rules.phone('+91 98765 43210')).toBe(false);
});
