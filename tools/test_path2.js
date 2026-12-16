const { chromium } = require('playwright');
const S = '/tmp/claude-0/s/193637126856/scratchpad/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:8765/path2/index.html'); await p.waitForTimeout(500);
  await p.screenshot({ path: S+'p2a.png', fullPage:true });
  const run = async () => { await p.click('#go'); await p.waitForFunction(() => !document.querySelector('#go').classList.contains('x') , null); await p.waitForTimeout(9000); };
  const goRun = async (str) => { if (str) await p.click(`#str button[data-v="${str}"]`); await p.click('#go'); for(let i=0;i<40;i++){ await p.waitForTimeout(500); const n = await p.locator('#log tr').count(); if (n>window_n) break; } };
  let window_n = 1;
  const doRun = async (str) => { window_n = await p.locator('#log tr').count(); if (str) await p.click(`#str button[data-v="${str}"]`); await p.click('#go'); for(let i=0;i<60;i++){ await p.waitForTimeout(300); if ((await p.locator('#log tr').count())>window_n) break; } await p.waitForTimeout(400); };
  const answer = async () => { await p.locator('[data-e="1"]').click(); await p.waitForTimeout(200); await p.locator('[data-e="0"]').click(); await p.waitForTimeout(300); };
  // M1
  await p.locator('[data-p="0"]').click(); await doRun(); await p.screenshot({ path: S+'p2m1.png', fullPage:true }); await answer(); await p.click('#nm');
  // M2
  await p.locator('[data-p="0"]').click(); await doRun('1'); await doRun('3'); await answer(); await p.click('#nm');
  // M3
  await p.locator('[data-p="1"]').click(); await doRun('1'); await doRun('3'); await answer(); await p.click('#nm');
  // M4
  await p.locator('[data-p="0"]').click(); await doRun(); await p.screenshot({ path: S+'p2m4.png', fullPage:true }); await answer(); await p.click('#nm');
  // M5
  await answer(); await p.screenshot({ path: S+'p2m5.png', fullPage:true });
  console.log(await p.locator('#log').innerText());
  console.log('done', await p.evaluate(()=>Nak.get('p2_done')), 'pearls', await p.evaluate(()=>Nak.pearls()), 'errors', errs);
  await b.close();
})();
