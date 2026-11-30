'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { check } = require('../lib/feedback');
const { newProblem, TEMPLATES } = require('../lib/problems');

const fixed = (steps, answer) => ({ id: 'x', answer, steps, hint: { en: 'hint', hi: 'संकेत' } });
const P = fixed([{ a: 12, op: '+', b: 8, r: 20 }, { a: 20, op: '-', b: 5, r: 15 }], 15);

test('correct English reasoning', () => {
  assert.equal(check(P, 'twelve plus eight is twenty, twenty minus five is fifteen, answer fifteen').verdict, 'correct');
});
test('correct Hindi reasoning (Devanagari)', () => {
  assert.equal(check(P, 'बारह जोड़ आठ बराबर बीस, बीस घटा पांच बराबर पंद्रह, जवाब पंद्रह', { lang: 'hi' }).verdict, 'correct');
});
test('correct Hindi romanized', () => {
  assert.equal(check(P, 'barah aur aath bees, bees minus paanch pandrah jawab pandrah', { lang: 'hi' }).verdict, 'correct');
});
test('arithmetic slip is a math_error and names the step', () => {
  const r = check(P, '12 + 8 = 21, 21 - 5 = 16');
  assert.equal(r.verdict, 'math_error'); assert.equal(r.wrongStep.computed, 20);
});
test('low recognizer confidence is a speech problem, not a maths mistake', () => {
  assert.equal(check(P, 'twelve plus eight is twenty', { confidence: 0.2 }).verdict, 'speech_unclear');
});
test('no numbers heard is a speech problem', () => {
  assert.equal(check(P, 'banana apple').verdict, 'speech_unclear');
});
test('right sums, wrong plan', () => {
  assert.equal(check(P, '12 + 8 = 20, 20 - 3 = 17, answer 17').verdict, 'wrong_plan');
});
test('stopping after one step is not the answer', () => {
  assert.equal(check(P, '12 + 8 = 20').verdict, 'wrong_plan');
});
test('stated answer differs from last step', () => {
  assert.equal(check(P, '12 + 8 = 20, 20 - 5 = 15, answer 14').verdict, 'final_mismatch');
});
test('every generated problem has a self-consistent answer and integer steps', () => {
  for (let i = 0; i < 300; i++) for (const t of TEMPLATES) {
    const p = newProblem(t.kind);
    assert.ok(Number.isInteger(p.answer) && p.answer > 0, t.kind);
    const speech = p.steps.map((s) => `${s.a} ${s.op === '*' ? 'times' : s.op === '/' ? 'divided' : s.op === '+' ? 'plus' : 'minus'} ${s.b} is ${s.r}`).join(', ');
    assert.equal(check(p, speech + ', answer ' + p.answer).verdict, 'correct', p.text.en + ' | ' + speech);
  }
});

test('Flow-style formatted dictation: capitals, hyphens, full stops, digits', () => {
  const p = fixed([{ a: 25, op: '+', b: 36, r: 61 }, { a: 61, op: '-', b: 4, r: 57 }], 57);
  assert.equal(check(p, 'Twenty-five plus thirty-six is sixty-one. Sixty-one minus four is fifty-seven. The answer is fifty-seven.').verdict, 'correct');
  assert.equal(check(p, '25 + 36 = 61. 61 - 4 = 57. The answer is 57.').verdict, 'correct');
  assert.equal(check(p, 'Twenty five plus thirty six is sixty two.').verdict, 'math_error');
});
