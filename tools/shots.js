'use strict';
const { launch } = require('./cdp');
(async () => {
  const b = await launch();
  await b.goto('http://localhost:3111/');
  await b.shot('/tmp/s1.png');
  // Simulated transcript through the typed path (no microphone in this environment)
  await b.eval(`(async()=>{ const p = JSON.parse(JSON.stringify(window.__p||{})); })()`);
  const prob = JSON.parse(await b.eval(`JSON.stringify(problem)`));
  console.log(prob.text.en);
  await b.eval(`document.querySelector('details').open = true; document.getElementById('typed').value='ek aur ek do hai'; 1`);
  await b.eval(`document.getElementById('typed').value='1 + 1 = 3'; document.getElementById('send').click(); 1`);
  await b.sleep(800);
  await b.shot('/tmp/s2.png');
  console.log(await b.eval(`document.getElementById('feedback').textContent`));
  b.close();
})();
