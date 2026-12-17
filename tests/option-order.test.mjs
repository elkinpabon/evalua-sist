import test from 'node:test';
import assert from 'node:assert/strict';
import { displayQuestion, originalChoice, parseOptionOrder, randomOptionOrder } from '../lib/option-order.mjs';

test('mantiene la respuesta correcta y la elección al mezclar',()=>{
  const order='2031', source={option_order:order,choices:['A','B','C','D'],chosen:1,answer:3,reason:'Motivo'};
  const shown=displayQuestion(source);
  assert.deepEqual(shown.choices,['C','A','D','B']);
  assert.equal(shown.choices[shown.chosen],'B');
  assert.equal(shown.choices[shown.answer],'D');
  assert.equal(originalChoice(order,shown.chosen),1);
  assert.equal('option_order' in shown,false);
});
test('oculta claves no respondidas y conserva rondas anteriores',()=>{
  const item=displayQuestion({option_order:null,choices:'["A","B","C","D"]',chosen:null,answer:null,reason:null});
  assert.deepEqual(item.choices,['A','B','C','D']);
  assert.equal(item.answer,null);
  assert.equal(item.chosen,null);
  assert.equal(originalChoice(null,2),2);
});
test('genera permutaciones válidas y rechaza órdenes corruptos',()=>{
  const seen=new Set();
  for(let i=0;i<100;i++){const order=randomOptionOrder();assert.equal(new Set(parseOptionOrder(order)).size,4);seen.add(order);}
  assert.ok(seen.size>1);
  assert.throws(()=>parseOptionOrder('0000'));
  assert.throws(()=>originalChoice('0123',4));
});
