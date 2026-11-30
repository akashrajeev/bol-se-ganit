'use strict';
// Two-step school maths word problems (grades 3-5), English + Hindi, generated on the fly.
const { apply } = require('./parse');

const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const NAMES = [['Ravi', 'रवि'], ['Meena', 'मीना'], ['Aman', 'अमन'], ['Priya', 'प्रिया'], ['Kabir', 'कबीर'], ['Sita', 'सीता']];

const TEMPLATES = [
  {
    kind: 'add_then_subtract',
    make() {
      const a = rnd(20, 60), b = rnd(10, 40), c = rnd(5, Math.min(30, a + b - 1));
      const [en, hi] = pick(NAMES);
      return {
        steps: [[a, '+', b], ['prev', '-', c]],
        text: {
          en: `${en} has ${a} marbles. He wins ${b} more marbles, then gives ${c} to his sister. How many marbles does he have now?`,
          hi: `${hi} के पास ${a} कंचे हैं। वह ${b} कंचे और जीतता है, फिर ${c} कंचे अपनी बहन को दे देता है। अब उसके पास कितने कंचे हैं?`,
        },
        hint: { en: 'First find how many he has after winning. Then take away what he gave.', hi: 'पहले जीतने के बाद कुल कंचे निकालो। फिर जो दिए वो घटाओ।' },
      };
    },
  },
  {
    kind: 'multiply_then_add',
    make() {
      const a = rnd(3, 9), b = rnd(4, 12), c = rnd(3, 20);
      const [en, hi] = pick(NAMES);
      return {
        steps: [[a, '*', b], ['prev', '+', c]],
        text: {
          en: `A shop has ${a} boxes with ${b} pencils in each box, and ${c} loose pencils. How many pencils are there in all?`,
          hi: `एक दुकान में ${a} डिब्बे हैं और हर डिब्बे में ${b} पेंसिल हैं। इसके अलावा ${c} खुली पेंसिलें हैं। कुल कितनी पेंसिलें हैं?`,
        },
        hint: { en: 'Find the pencils in the boxes first, then add the loose ones.', hi: 'पहले डिब्बों की पेंसिलें निकालो, फिर खुली पेंसिलें जोड़ो।' },
      };
    },
  },
  {
    kind: 'divide_then_multiply',
    make() {
      const k = rnd(3, 9), q = rnd(3, 12), p = rnd(5, 25);
      const n = k * q;
      return {
        steps: [[n, '/', k], ['prev', '*', p]],
        text: {
          en: `${n} mangoes are packed ${k} in each bag. Each bag costs ${p} rupees. How many rupees do all the bags cost?`,
          hi: `${n} आम थैलों में रखे गए, हर थैले में ${k} आम। हर थैले की कीमत ${p} रुपये है। सारे थैलों की कुल कीमत कितने रुपये है?`,
        },
        hint: { en: 'First find the number of bags. Then multiply by the price of one bag.', hi: 'पहले थैलों की संख्या निकालो। फिर एक थैले की कीमत से गुणा करो।' },
      };
    },
  },
];

const store = new Map();

function newProblem(kind) {
  const tpl = (kind && TEMPLATES.find((t) => t.kind === kind)) || pick(TEMPLATES);
  const m = tpl.make();
  let prev = null;
  const steps = m.steps.map(([a, op, b]) => {
    const A = a === 'prev' ? prev : a;
    const r = apply(A, op, b);
    prev = r;
    return { a: A, op, b, r };
  });
  const id = Math.random().toString(16).slice(2, 14);
  const problem = { id, kind: tpl.kind, text: m.text, hint: m.hint, steps, answer: prev };
  store.set(id, problem);
  if (store.size > 500) store.delete(store.keys().next().value);
  return problem;
}

// Fixed practice problem so a first-time user (or a demo) can follow the on-screen example exactly.
function demoProblem() {
  const steps = [{ a: 12, op: '+', b: 8, r: 20 }, { a: 20, op: '-', b: 5, r: 15 }];
  const id = Math.random().toString(16).slice(2, 14);
  const problem = { id, kind: 'add_then_subtract', steps, answer: 15,
    text: { en: 'Ravi has 12 marbles. He wins 8 more marbles, then gives 5 to his sister. How many marbles does he have now?',
            hi: 'रवि के पास 12 कंचे हैं। वह 8 कंचे और जीतता है, फिर 5 कंचे अपनी बहन को दे देता है। अब उसके पास कितने कंचे हैं?' },
    hint: { en: 'First find how many he has after winning. Then take away what he gave.', hi: 'पहले जीतने के बाद कुल कंचे निकालो। फिर जो दिए वो घटाओ।' } };
  store.set(id, problem);
  return problem;
}

const getProblem = (id) => store.get(id);
const publicView = (p) => ({ id: p.id, kind: p.kind, text: p.text, hint: p.hint });

module.exports = { demoProblem, newProblem, getProblem, publicView, TEMPLATES };
