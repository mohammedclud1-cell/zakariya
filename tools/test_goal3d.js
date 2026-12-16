const { chromium } = require('playwright');
const S = '/tmp/claude-0/s/193637126856/scratchpad/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 420, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:8765/goal/ar.html?mode=3d'); await p.waitForTimeout(4000);
  await p.screenshot({ path: S+'g3d_0.png' });
  const pick = async (k,v) => p.locator(`.chips[data-k="${k}"] button[data-v="${v}"]`).click();
  const waitPlay = async () => { await p.waitForTimeout(300); for(let i=0;i<60;i++){ if(!(await p.evaluate(()=>__field.isPlaying()))) break; await p.waitForTimeout(200);} };
  // S1 correct
  await p.click('#watch'); await p.waitForTimeout(2600); await p.screenshot({ path: S+'g3d_1watch.png' }); await waitPlay();
  for (const [k,v] of [['type','pull'],['dir','lh'],['mag','s'],['eff','start'],['ev','e4']]) await pick(k,v);
  await p.click('#check'); await waitPlay(); await p.waitForTimeout(300);
  await p.screenshot({ path: S+'g3d_1res.png' });
  console.log('S1:', (await p.locator('.res').first().innerText()).slice(0,80));
  await p.click('#nextSit'); await p.waitForTimeout(300);
  // S2 wrong magnitude first
  await p.click('#watch'); await waitPlay();
  for (const [k,v] of [['type','push'],['dir','lh'],['mag','s'],['eff','fast'],['ev','e1']]) await pick(k,v);
  await p.click('#check'); await p.waitForTimeout(2200); await p.screenshot({ path: S+'g3d_2ghost.png' }); await waitPlay(); await p.waitForTimeout(300);
  await p.screenshot({ path: S+'g3d_2res.png' });
  console.log('S2 try1:', (await p.locator('.res').first().innerText()).replace(/\n/g,' | ').slice(0,300));
  await pick('mag','l'); await p.click('#check'); await waitPlay(); await p.waitForTimeout(300);
  console.log('S2 try2:', (await p.locator('.res').first().innerText()).slice(0,60));
  await p.click('#nextSit');
  // S3, S4 correct
  for (const ans of [[['type','push'],['dir','mk'],['mag','l'],['eff','stop'],['ev','e2']], [['type','pull'],['dir','dk'],['mag','s'],['eff','turn'],['ev','e3']]]) {
    await p.click('#watch'); await waitPlay(); for (const [k,v] of ans) await pick(k,v);
    await p.click('#check'); await waitPlay(); await p.waitForTimeout(300);
    console.log('res:', (await p.locator('.res').first().innerText()).slice(0,50));
    await p.screenshot({ path: S+`g3d_${ans[2][1]}.png` });
    if (await p.locator('#nextSit').count()) await p.click('#nextSit');
  }
  console.log('score', await p.locator('#score').innerText(), 'saved', JSON.stringify(await p.evaluate(()=>Nak.get('goal_ar'))));
  await p.screenshot({ path: S+'g3d_final.png', fullPage: false });
  console.log('errors', errs.slice(0,5));
  await b.close();
})();
