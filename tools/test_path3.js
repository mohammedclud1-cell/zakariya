const { chromium } = require('playwright');
const S = '/tmp/claude-0/s/193637126856/scratchpad/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:8765/path3/index.html'); await p.waitForTimeout(4000);
  const vr = p.locator('.vrbox');
  for (let k=0;k<4;k++) {
    await p.evaluate(k => { __dive.face(k); }, k); await p.waitForTimeout(600);
    await vr.screenshot({ path: S+`p3_s${k}_a.png` });
    if (k===2) { for (let i=0;i<2;i++) { await p.evaluate(()=>__dive.press(2,0)); } await p.waitForTimeout(4000); await vr.screenshot({ path: S+`p3_s2_b.png` }); for(let i=0;i<2;i++) await p.evaluate(()=>__dive.press(2,0)); await p.waitForTimeout(2500); }
    else { await p.evaluate(k => __dive.press(k,0), k); await p.waitForTimeout(k===0?5000:4500); await vr.screenshot({ path: S+`p3_s${k}_b.png` }); }
  }
  console.log('did', await p.evaluate(()=>__dive.did));
  await p.locator('#log [data-t="0"]').click(); await p.locator('#log [data-o="1"]').click(); await p.locator('#log [data-o="0"]').click();
  await p.locator('#log').screenshot({ path: S+'p3_log.png' });
  console.log('errors', errs.slice(0,5));
  await b.close();
})();
