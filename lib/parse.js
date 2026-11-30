'use strict';
const { HI, isEnglishNumberWord, englishRun, normDigits } = require('./numbers');

// Operator and marker vocabulary (English, romanized Hindi, Devanagari).
const OP_WORDS = {
  '+': ['plus', 'add', 'added', 'jod', 'jodo', 'jodne', 'जोड़', 'जोड़ो', 'जोड़ने', 'जोड़ा', 'aur', 'और'],
  '-': ['minus', 'subtract', 'subtracted', 'ghata', 'ghatao', 'ghatane', 'kam', 'घटा', 'घटाओ', 'घटाने', 'घटाया', 'कम'],
  '*': ['times', 'into', 'multiply', 'multiplied', 'guna', 'gunaa', 'गुणा', 'गुना'],
  '/': ['divide', 'divided', 'bhag', 'bhaag', 'bhaga', 'भाग', 'भागा'],
};
const EQ_WORDS = ['is', 'equals', 'equal', 'barabar', 'hota', 'hai', 'बराबर', 'होता', 'होते', 'है', 'हैं', 'makes', 'gives', 'so'];
const ANS_WORDS = ['answer', 'jawab', 'jawaab', 'uttar', 'उत्तर', 'जवाब'];
const VERB = ['ghatao','ghatane','घटाओ','घटाने','jodo','जोड़ो','jodne','जोड़ने','subtract'];
const CONJ = ['aur', 'और']; // plain conjunctions unless sitting between two numbers

const wordToOp = {};
for (const [op, ws] of Object.entries(OP_WORDS)) ws.forEach((w) => { wordToOp[w] = op; });

function tokenize(text) {
  let t = normDigits(String(text || '').toLowerCase());
  t = t.replace(/([a-z])-([a-z])/g, '$1 $2'); // Flow writes 'twenty-five'
  t = t.replace(/multiplied by/g, 'times').replace(/divided by/g, 'divided').replace(/take away|taken away/g, 'minus')
       .replace(/×|✕/g, ' times ').replace(/÷/g, ' divided ').replace(/\+/g, ' plus ')
       .replace(/(\d)\s*[-−–]\s*(?=\d)/g, '$1 minus ').replace(/[−–]/g, ' minus ').replace(/=/g, ' equals ')
       .replace(/(\d)\s*\*\s*(\d)/g, '$1 times $2').replace(/(\d)\s*\/\s*(\d)/g, '$1 divided $2')
       .replace(/\b(\d+)\s*x\s*(\d+)\b/g, '$1 times $2')
       .replace(/[,;:!?()"'`]/g, ' ').replace(/(\d)\.(?=\s|$)/g, '$1 ').replace(/\.(\s|$)/g, ' ');
  return t.split(/\s+/).filter(Boolean);
}

function lex(text) {
  const toks = tokenize(text);
  const items = [];
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i];
    if (/^\d+(\.\d+)?$/.test(w)) { items.push({ t: 'N', v: parseFloat(w) }); continue; }
    if (isEnglishNumberWord(w)) {
      const run = [w];
      const { EN_UNITS: U, EN_TENS: T } = require('./numbers');
      const canFollow = (prev, nx) => {
        if (prev in T) return nx in U && U[nx] >= 1 && U[nx] <= 9;
        if (prev in U) return nx === 'hundred' || nx === 'thousand';
        if (prev === 'hundred') return nx !== 'hundred' && nx !== 'thousand' ? true : nx === 'thousand';
        return true; // after thousand
      };
      while (i + 1 < toks.length) {
        let k = i + 1; if (toks[k] === 'and' && k + 1 < toks.length) k++;
        if (isEnglishNumberWord(toks[k]) && canFollow(run[run.length - 1], toks[k])) { run.push(toks[k]); i = k; } else break;
      }
      items.push({ t: 'N', v: englishRun(run) }); continue;
    }
    if (w in HI) {
      if ((toks[i + 1] === 'sau' || toks[i + 1] === 'सौ') && HI[w] < 10) {
        let v = HI[w] * 100; i++;
        if (toks[i + 1] in HI && HI[toks[i + 1]] < 100) { v += HI[toks[i + 1]]; i++; }
        items.push({ t: 'N', v }); continue;
      }
      items.push({ t: 'N', v: HI[w] }); continue;
    }
    if (ANS_WORDS.includes(w)) { items.push({ t: 'ANS' }); continue; }
    if (w in wordToOp) { items.push({ t: 'OP', v: wordToOp[w], conj: CONJ.includes(w), verb: VERB.includes(w) }); continue; }
    if (EQ_WORDS.includes(w)) { items.push({ t: 'EQ' }); continue; }
    items.push({ t: 'X', w });
  }
  const m = items.filter((x) => x.t !== 'X');
  const cleaned = m.filter((x, k) => !(x.t === 'OP' && x.conj && !(m[k - 1] && m[k - 1].t === 'N' && m[k + 1] && m[k + 1].t === 'N')));
  return { items: cleaned, tokenCount: toks.length };
}

const apply = (a, op, b) => op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : (b === 0 ? NaN : a / b);
const close = (a, b) => Math.abs(a - b) < 1e-9;

// Extract the spoken arithmetic steps and the final answer the child stated.
function parseSpeech(text) {
  const { items, tokenCount } = lex(text);
  const steps = [];
  let i = 0, last = null, finalClaim = null;
  while (i < items.length) {
    const it = items[i];
    if (it.t === 'ANS') {
      let j = i + 1; while (j < items.length && items[j].t === 'EQ') j++;
      if (items[j] && items[j].t === 'N') { finalClaim = items[j].v; i = j + 1; continue; }
      i++; continue;
    }
    let a = null, op = null, b = null, adv = 0;
    const n1 = items[i + 1], n2 = items[i + 2];
    if (it.t === 'N' && n1 && n1.t === 'OP' && n2 && n2.t === 'N') { a = it.v; op = n1.v; b = n2.v; adv = 3; }
    else if (it.t === 'N' && n1 && n1.t === 'N' && n2 && n2.t === 'OP' && n2.verb) { a = it.v; b = n1.v; op = n2.v; adv = 3; }
    else if (it.t === 'OP' && last !== null && n1 && n1.t === 'N') { a = last; op = it.v; b = n1.v; adv = 2; }
    if (adv) {
      let claimed = null, j = i + adv;
      if (items[j] && items[j].t === 'EQ') {
        while (items[j] && items[j].t === 'EQ') j++;
        if (items[j] && items[j].t === 'N') { claimed = items[j].v; j++; }
      } else if (items[j] && items[j].t === 'N' && !(items[j + 1] && items[j + 1].t === 'OP')) {
        claimed = items[j].v; j++; // result stated without "is"
      }
      const computed = apply(a, op, b);
      steps.push({ a, op, b, claimed, computed, ok: claimed === null ? true : close(claimed, computed) });
      last = claimed !== null ? claimed : computed;
      i = j; continue;
    }
    if (it.t === 'N') last = it.v;
    i++;
  }
  const numbersHeard = items.filter((x) => x.t === 'N').map((x) => x.v);
  let finalAnswer = finalClaim;
  if (finalAnswer === null && steps.length) {
    const s = steps[steps.length - 1];
    finalAnswer = s.claimed !== null ? s.claimed : null;
  }
  if (finalAnswer === null && !steps.length && numbersHeard.length === 1) finalAnswer = numbersHeard[0];
  return { steps, finalAnswer, numbersHeard, tokenCount, understood: items.length > 0 };
}

module.exports = { parseSpeech, lex, apply };
