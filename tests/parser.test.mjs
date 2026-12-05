import assert from 'node:assert/strict';
import test from 'node:test';
import {parseBank} from '../lib/parser.mjs';
const first='¿Primera?\nA. uno\nB. dos\nC. tres\nD. cuatro\nANSWER: B';
test('acepta las dos claves del consolidado sin separador y una explicación',()=>{
  const qs=parseBank('\uFEFF'+first+'\nJUSTIFICACIÓN: dos unidades.\n¿Segunda?\na) uno\nb) dos\nc) tres\nd) cuatro\nANSWER c)');
  assert.deepEqual(qs.map(q=>q.answer),[1,2]);
  assert.equal(qs[0].reason,'dos unidades.');
});
test('rechaza un banco incompleto en lugar de importar solo el prefijo válido',()=>{
  assert.throws(()=>parseBank(first+'\n¿Sin clave?\nA. uno'));
  assert.throws(()=>parseBank(first.replace('B. dos','C. dos')));
});
