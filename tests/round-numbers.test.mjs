import test from 'node:test';
import assert from 'node:assert/strict';
import { numberRounds, findRoundNumber } from '../lib/round-numbers.mjs';

test('asigna números consecutivos sin modificar las claves internas', () => {
  const original = [{id:60002,bank_id:1},{id:60001,bank_id:2},{id:4,bank_id:1}];
  const numbered = numberRounds(original);
  assert.deepEqual(numbered.map(r => [r.id,r.number]), [[60002,3],[60001,2],[4,1]]);
  assert.equal(findRoundNumber(numbered,60001),2);
  assert.equal(findRoundNumber(numbered,99),null);
  assert.deepEqual(numbered.filter(r=>r.bank_id===1).map(r=>r.number),[3,1]);
  assert.equal(original[0].number,undefined);
});
