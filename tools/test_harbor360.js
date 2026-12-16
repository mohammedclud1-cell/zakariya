// اختبار آلي لجولة 360°: يشغّل المواقف الأربعة ويجيب (خطأ ثم صواب) ويلتقط صورًا للفحص
const {chromium}=require('playwright');
const U=process.env.U||'http://localhost:8765/';
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'goal/harbor360.html');await p.waitForTimeout(5000);
const out=process.env.OUT||'/tmp/claude-0/s/193637126856/scratchpad/';
for(let k=0;k<4;k++){await p.evaluate(k=>{__h360.face(k);__h360.play(k)},k);await p.waitForTimeout(k==1?2600:1700);await p.locator('.vrbox').screenshot({path:out+'h360_'+k+'.png'});await p.waitForTimeout(3500);}
const did=await p.evaluate(()=>__h360.did);
const r=await p.evaluate(()=>{const S=__h360.sit;const w=JSON.parse(JSON.stringify(S[0].ans));w.type='سحب';__h360.pick(0,w);const first=__h360.score();S.forEach((s,k)=>__h360.pick(k,s.ans));return [first,__h360.score()];});
await p.evaluate(()=>{__h360.face(0)});await p.waitForTimeout(800);await p.locator('.vrbox').screenshot({path:out+'h360_done.png'});await p.locator('#panel').screenshot({path:out+'h360_panel.png'});
console.log(JSON.stringify({did,scoreAfterWrong:r[0],score:r[1],errs}));
await b.close();})();
