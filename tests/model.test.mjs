import test from 'node:test';
import assert from 'node:assert/strict';
import { derive, receipt } from '../web/model.mjs';
test('raise zero and preserve new station source', () => {
  let r = { value: 1.35, row: { station: 'extra' } };
  let d = receipt({ kind: 'water' }, r, 2);
  assert.equal(d.illustration.result, -0.65);
  assert.equal(d.sourceRow.station, 'extra');
  assert.equal(r.value, 1.35);
});
test('round half away from zero and subtract clock shift', () => {
  assert.equal(derive({ kind: 'air' }, { value: -1.5 }, 0).result, -2);
  assert.equal(derive({ kind: 'clock' }, { value: -4.7 }, -4.7).result, 0);
});
