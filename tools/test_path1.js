const { chromium } = require('playwright');
const S = '/tmp/claude-0/s/193637126856/scratchpad/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:8765/path1/index.html'); await p.waitForTimeout(500);
  const toClient = async (sel, x, y) => p.evaluate(([sel,x,y]) => { const s=document.querySelector(sel); const pt=s.createSVGPoint(); pt.x=x; pt.y=y; const r=pt.matrixTransform(s.getScreenCTM()); return [r.x,r.y]; }, [sel,x,y]);
  // station 1
  await p.screenshot({ path: S+'p1s1.png' });
  for (const [x,y] of [[290,110],[95,175],[365,170],[95,100]]) {
    await p.locator('#crab').scrollIntoViewIfNeeded();
    const [sx,sy] = await toClient('#sv',200,40); const [tx,ty] = await toClient('#sv',x,y);
    await p.mouse.move(sx,sy); await p.mouse.down(); await p.mouse.move(tx,ty,{steps:8}); await p.mouse.up(); await p.waitForTimeout(1600);
  }
  console.log('s1 foot:', await p.locator('#foot').innerText());
  await p.click('#nx'); await p.waitForTimeout(400);
  // station 2
  for (const id of ['palm','boat','gull','ball']) { await p.locator(`#sv-a g[data-id="${id}"]`).click({force:true}); await p.waitForTimeout(300); }
  await p.waitForTimeout(1200); await p.screenshot({ path: S+'p1s2.png' });
  console.log('s2 foot:', await p.locator('#foot').innerText());
  await p.click('#nx'); await p.waitForTimeout(400);
  // station 3: answers gull=1, fish=2, swing=3, boat=0
  await p.screenshot({ path: S+'p1s3.png', fullPage:true });
  for (const [i,k] of [[0,0],[0,1],[1,2],[2,3],[3,0]]) { await p.locator(`.choices[data-i="${i}"] .choice[data-k="${k}"]`).click(); await p.waitForTimeout(200); }
  await p.waitForTimeout(1200); console.log('s3 foot:', await p.locator('#foot').innerText());
  await p.click('#nx'); await p.waitForTimeout(400);
  // station 4
  await p.click('#pull'); await p.waitForTimeout(500); await p.screenshot({ path: S+'p1s4a.png' });
  for (let i=0;i<6;i++){ await p.click('#push'); await p.waitForTimeout(500);} await p.waitForTimeout(2600);
  await p.click('#push'); await p.waitForTimeout(200); for (let i=0;i<3;i++){ await p.click('#pull'); await p.waitForTimeout(300);} await p.screenshot({ path: S+'p1s4b.png' }); await p.waitForTimeout(2800);
  const ans = ['سحب','دفع','سحب','دفع','دفع','سحب'];
  for (let i=0;i<6;i++){ await p.locator(`.pc[data-i="${i}"]`).click(); await p.locator(`.basket[data-a="${ans[i]}"]`).click(); await p.waitForTimeout(150);} 
  await p.waitForTimeout(1200); await p.screenshot({ path: S+'p1s4c.png', fullPage:true }); console.log('s4 foot:', await p.locator('#foot').innerText());
  await p.click('#nx'); await p.waitForTimeout(400);
  // station 5: L L U U L L U
  await p.locator('.arrows button[data-d="R"]').click();
  for (const d of ['L','L','U','U','L','L','U']) { await p.locator(`.arrows button[data-d="${d}"]`).click(); await p.waitForTimeout(150); }
  await p.waitForTimeout(1200); await p.screenshot({ path: S+'p1s5.png' }); console.log('s5 foot:', await p.locator('#foot').innerText());
  await p.click('#nx'); await p.waitForTimeout(500); await p.screenshot({ path: S+'p1fin.png' });
  console.log('pearls', await p.evaluate(()=>Nak.pearls()), 'errors:', errs);
  await b.close();
})();
