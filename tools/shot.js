// usage: node shot.js url out.png [width] [height] [jsToRunBefore] [fullPage]
const { chromium } = require('playwright');
(async () => {
  const [url, out, w='420', h='860', js='', full='1'] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(700);
  if (js) { await p.evaluate(js); await p.waitForTimeout(900); }
  await p.screenshot({ path: out, fullPage: full === '1' });
  if (errs.length) console.log(errs.join('\n')); else console.log('no errors');
  await b.close();
})();
