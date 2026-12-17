import { randomInt } from 'node:crypto';

export function randomOptionOrder(random = randomInt) {
  const order=[0,1,2,3];
  for(let i=order.length-1;i>0;i--) {
    const j=random(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  return order.join('');
}

// Null identifies a legacy question: retain its original layout.
export function parseOptionOrder(value) {
  if (value === null) return [0,1,2,3];
  if (typeof value !== 'string' || !/^[0-3]{4}$/.test(value) || new Set(value).size!==4)
    throw new Error('Orden de opciones inválido');
  return [...value].map(Number);
}

export function originalChoice(order, displayed) {
  if (!Number.isInteger(displayed) || displayed<0 || displayed>3) throw new Error('Opción inválida');
  return parseOptionOrder(order)[displayed];
}

export function displayQuestion(item) {
  const {option_order, ...question}=item;
  const order=parseOptionOrder(option_order);
  const choices=typeof question.choices==='string' ? JSON.parse(question.choices) : question.choices;
  return {...question, choices:order.map(index=>choices[index]),
    chosen:question.chosen===null ? null : order.indexOf(Number(question.chosen)),
    answer:question.answer===null ? null : order.indexOf(Number(question.answer))};
}
