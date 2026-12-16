// يرسم صور أسئلة الاختبار التشخيصي (الرسم + الجدول) إلى PNG لاستخدامها في Google Forms والكتاب
const {chromium}=require('playwright');const path=require('path');
const SITE=path.resolve(__dirname,'../docs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:600},deviceScaleFactor:1.5});
await p.goto('http://localhost:8765/diagnostic/index.html');await p.waitForTimeout(600);
const ns=await p.evaluate(()=>DIAG.questions.filter(q=>Art.figure(q.n)||q.table).map(q=>q.n));
for(const n of ns){
 await p.evaluate((n)=>{const q=DIAG.questions.find(x=>x.n===n);
  document.body.innerHTML='<div id="qi" style="width:680px;padding:14px;background:#fff;border-radius:18px;direction:rtl;font-family:Tajawal"><div style="font-family:\'Baloo Bhaijaan 2\';font-weight:800;color:#0B3C5D;font-size:22px">السؤال '+n+'</div>'+(Art.figure(n)||'')+(q.table?'<table class="t" style="font-size:22px">'+q.table.map((r,i)=>'<tr>'+r.map(c=>i?'<td>'+c+'</td>':'<th>'+c+'</th>').join('')+'</tr>').join('')+'</table>':'')+'</div>';
  document.body.style.background='#fff';const s=document.querySelector('#qi svg');if(s){s.style.width='100%';s.style.height='auto';}},n);
 await p.waitForTimeout(150);
 await (await p.$('#qi')).screenshot({path:SITE+'/assets/qimg/q'+String(n).padStart(2,'0')+'.png'});}
console.log('rendered',ns.join(','));await b.close();})();
