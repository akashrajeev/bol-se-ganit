'use strict';
const { parseSpeech } = require('./parse');

const SYM = { '+': '+', '-': '-', '*': '×', '/': '÷' };
const WORD = {
  en: { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by' },
  hi: { '+': 'जोड़', '-': 'घटा', '*': 'गुणा', '/': 'भाग' },
};
const fmt = (n) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));
const say = (lang, a, op, b, r) => lang === 'hi'
  ? `${fmt(a)} ${WORD.hi[op]} ${fmt(b)} बराबर ${fmt(r)}`
  : `${fmt(a)} ${WORD.en[op]} ${fmt(b)} is ${fmt(r)}`;

const MSG = {
  en: {
    unclear: 'I could not hear a clear answer. Please say your steps again, for example: "twelve plus eight is twenty".',
    lowConf: (t) => `I am not sure I heard you correctly. I heard: "${t}". Please say it again slowly.`,
    noSteps: 'I heard numbers but no clear step. Say each step, like "twenty minus five is fifteen", then your answer.',
    mathWrong: (s) => `Check this step: ${say('en', s.a, s.op, s.b, s.computed)}, not ${fmt(s.claimed)}. Try that step again.`,
    wrongPlan: (hint) => `Your sums are right, but the steps do not answer the question yet. Hint: ${hint}`,
    noFinal: 'Your steps are right. Now say your final answer.',
    finalMismatch: (fa, last) => `Your last step gives ${fmt(last)}, but you said ${fmt(fa)} as the answer. Please check.`,
    correct: (ans) => `Correct! The answer is ${fmt(ans)}. Well reasoned.`,
  },
  hi: {
    unclear: 'मुझे साफ़ जवाब सुनाई नहीं दिया। कृपया अपने स्टेप फिर से बोलो, जैसे: "बारह जोड़ आठ बराबर बीस"।',
    lowConf: (t) => `मुझे पक्का नहीं कि मैंने सही सुना। मैंने सुना: "${t}"। कृपया धीरे से फिर बोलो।`,
    noSteps: 'मुझे संख्याएँ सुनाई दीं लेकिन कोई साफ़ स्टेप नहीं। हर स्टेप बोलो, जैसे "बीस घटा पांच बराबर पंद्रह", फिर जवाब।',
    mathWrong: (s) => `यह स्टेप देखो: ${say('hi', s.a, s.op, s.b, s.computed)}, ${fmt(s.claimed)} नहीं। इस स्टेप को फिर से करो।`,
    wrongPlan: (hint) => `तुम्हारे जोड़-घटाव सही हैं, लेकिन ये स्टेप सवाल का जवाब नहीं देते। संकेत: ${hint}`,
    noFinal: 'तुम्हारे स्टेप सही हैं। अब अपना आखिरी जवाब बोलो।',
    finalMismatch: (fa, last) => `तुम्हारा आखिरी स्टेप ${fmt(last)} देता है, पर तुमने जवाब ${fmt(fa)} कहा। कृपया जाँचो।`,
    correct: (ans) => `सही! जवाब ${fmt(ans)} है। बहुत अच्छा सोचा।`,
  },
};

// Core check. The server recomputes every spoken step itself; the numbers are never trusted from the model or client.
// Speech problems (not understood / low confidence) are kept separate from maths mistakes.
function check(problem, transcript, { lang = 'en', confidence = 1 } = {}) {
  const L = MSG[lang] ? lang : 'en';
  const M = MSG[L];
  const parsed = parseSpeech(transcript);
  const base = { transcript, steps: parsed.steps, finalAnswer: parsed.finalAnswer, expected: undefined };

  if (!parsed.understood || parsed.numbersHeard.length === 0) {
    return { ...base, verdict: 'speech_unclear', message: M.unclear };
  }
  if (typeof confidence === 'number' && confidence < 0.45) {
    return { ...base, verdict: 'speech_unclear', message: M.lowConf(transcript) };
  }
  if (!parsed.steps.length && parsed.finalAnswer === null) {
    return { ...base, verdict: 'no_steps', message: M.noSteps };
  }
  const bad = parsed.steps.find((s) => !s.ok);
  if (bad) return { ...base, verdict: 'math_error', message: M.mathWrong(bad), wrongStep: bad };

  const lastStep = parsed.steps[parsed.steps.length - 1];
  const lastValue = lastStep ? (lastStep.claimed !== null ? lastStep.claimed : lastStep.computed) : null;
  const fa = parsed.finalAnswer;
  if (fa === null) {
    return { ...base, verdict: 'needs_final', message: M.noFinal };
  }
  if (lastStep && fa !== lastValue) {
    return { ...base, verdict: 'final_mismatch', message: M.finalMismatch(fa, lastValue) };
  }
  if (Math.abs(fa - problem.answer) < 1e-9) {
    return { ...base, verdict: 'correct', message: M.correct(problem.answer) };
  }
  return { ...base, verdict: 'wrong_plan', message: M.wrongPlan(problem.hint[L]) };
}

module.exports = { check, SYM };
