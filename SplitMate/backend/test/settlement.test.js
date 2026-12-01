const test = require('node:test');
const assert = require('node:assert/strict');
const {
  minimizePayments
} = require('../utils/settlement');
test('minimizes payments while preserving total debtor and creditor amounts', () => {
  const rows = [{
    userId: 1,
    fullName: 'A',
    balance: 60
  }, {
    userId: 2,
    fullName: 'B',
    balance: -40
  }, {
    userId: 3,
    fullName: 'C',
    balance: -20
  }];
  const out = minimizePayments(rows);
  assert.equal(out.length, 2);
  assert.deepEqual(out.map(x => [x.fromUserId, x.toUserId, x.amount]), [[2, 1, 40], [3, 1, 20]]);
});
test('returns no transfers when everyone is settled', () => {
  assert.deepEqual(minimizePayments([{
    userId: 1,
    fullName: 'A',
    balance: 0
  }, {
    userId: 2,
    fullName: 'B',
    balance: 0
  }]), []);
});
test('ignores floating point dust smaller than half a cent', () => {
  assert.deepEqual(minimizePayments([{
    userId: 1,
    fullName: 'A',
    balance: 0.001
  }, {
    userId: 2,
    fullName: 'B',
    balance: -0.001
  }]), []);
});
test('handles several creditors and debtors with minimum transfers', () => {
  const rows = [{
    userId: 1,
    fullName: 'A',
    balance: 25
  }, {
    userId: 2,
    fullName: 'B',
    balance: 15
  }, {
    userId: 3,
    fullName: 'C',
    balance: -10
  }, {
    userId: 4,
    fullName: 'D',
    balance: -30
  }];
  const out = minimizePayments(rows);
  assert.equal(out.length, 3);
  assert.equal(out.reduce((s, x) => s + x.amount, 0), 40);
  assert.equal(out.filter(x => x.fromUserId === 3).reduce((s, x) => s + x.amount, 0), 10);
  assert.equal(out.filter(x => x.fromUserId === 4).reduce((s, x) => s + x.amount, 0), 30);
});
