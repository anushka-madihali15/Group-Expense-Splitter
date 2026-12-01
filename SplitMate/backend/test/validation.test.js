const test = require('node:test');
const assert = require('node:assert/strict');
function equalShares(amount, count) {
  const cents = Math.round(amount * 100),
    base = Math.floor(cents / count),
    remainder = cents % count;
  return Array.from({
    length: count
  }, (_, i) => (base + (i < remainder ? 1 : 0)) / 100);
}
test('equal split preserves every cent for amounts with remainders', () => {
  for (const [amount, count] of [[10, 3], [0.1, 6], [99.99, 7], [1200, 5]]) {
    const shares = equalShares(amount, count);
    assert.equal(Math.round(shares.reduce((a, b) => a + b, 0) * 100), Math.round(amount * 100));
  }
});
test('equal split produces no negative shares', () => {
  assert.ok(equalShares(0.01, 5).every(x => x >= 0));
});
