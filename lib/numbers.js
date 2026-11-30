'use strict';
// Spoken-number vocabulary: English words, romanized Hindi and Devanagari (0-100 for Hindi).
const EN_UNITS = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
  eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19 };
const EN_TENS = { twenty:20, thirty:30, forty:40, fourty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };

const HI_ROMAN = ('shunya ek do teen char paanch chhe saat aath nau das gyarah barah terah chaudah pandrah solah satrah atharah unnis ' +
 'bees ikkis baais teis chaubis pachchis chhabbis sattais atthais untis tees ikatis battis taintis chauntis paintis chhattis saintis adtis untalis ' +
 'chalis iktalis bayalis taintalis chauvalis paintalis chhiyalis saintalis adtalis unchas pachas ikyavan bavan tirpan chauvan pachpan chhappan sattavan atthavan unsath ' +
 'saath iksath basath tirsath chausath paisath chhiyasath sarsath arsath unhattar sattar ikahattar bahattar tihattar chauhattar pachahattar chhihattar satahattar athahattar unyasi ' +
 'assi ikyasi bayasi tirasi chaurasi pachasi chhiyasi sattasi atthasi navasi nabbe ikyanave baanave tiranave chauranave pachanave chhiyanave sattanave atthanave ninyanave sau').split(' ');
const HI_DEV = ('शून्य एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस ' +
 'बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस ' +
 'चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ ' +
 'साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी ' +
 'अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सतासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे सौ').split(' ');

const HI = {};
HI_ROMAN.forEach((w, i) => { HI[w] = i; });
HI_DEV.forEach((w, i) => { HI[w] = i; });
Object.assign(HI, { panch:5, chah:6, chhah:6, che:6, nao:9, baarah:12, bis:20, 'पाँच':5, 'छः':6, 'छ':6, 'नो':9, 'पंद्रा':15 });

const DEV_DIGITS = { '०':'0','१':'1','२':'2','३':'3','४':'4','५':'5','६':'6','७':'7','८':'8','९':'9' };
const normDigits = (s) => s.replace(/[०-९]/g, (d) => DEV_DIGITS[d]);

const isEnglishNumberWord = (w) => w in EN_UNITS || w in EN_TENS || w === 'hundred' || w === 'thousand';

function englishRun(words) {
  let total = 0, cur = 0;
  for (const w of words) {
    if (w in EN_UNITS) cur += EN_UNITS[w];
    else if (w in EN_TENS) cur += EN_TENS[w];
    else if (w === 'hundred') cur = (cur || 1) * 100;
    else if (w === 'thousand') { total += (cur || 1) * 1000; cur = 0; }
  }
  return total + cur;
}

module.exports = { EN_UNITS, EN_TENS, HI, isEnglishNumberWord, englishRun, normDigits };
