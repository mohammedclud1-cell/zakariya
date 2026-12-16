// لقطات شاشة حقيقية للأدوات المنتجة (تُلتقط آليًا من الموقع المحلي) – تُستخدم في الكتاب وملف التوثيق
const {chromium}=require('playwright');const path=require('path');
const OUT=path.resolve(__dirname,'../10_ملف_التوثيق/لقطات_الأدوات')+'/';
const U='http://localhost:8765/';
(async()=>{
const gl=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const b=await chromium.launch({args:gl});
const errs=[];
const page=async(w=420,h=860)=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1.5});p.on('pageerror',e=>errs.push(e.message));return p;};
const shot=async(p,n,full=false)=>{await p.screenshot({path:OUT+n+'.png',fullPage:full});console.log('✓',n);};
let p=await page();
await p.goto(U+'index.html');await p.waitForTimeout(700);await shot(p,'01_خريطة_الرحلة');
await p.goto(U+'diagnostic/index.html');await p.waitForTimeout(600);await shot(p,'02_الاختبار_البداية');
await p.fill('#dg-name','تلميذ تجريبي');await p.click('#dg-start');await p.waitForTimeout(400);
const key=await p.evaluate(()=>DIAG.questions.map(q=>q.answer));
for(let i=0;i<20;i++){const k=i<12?key[i]:(key[i]+1)%4; if(i===1){await p.locator('.opt').nth(k).click();await p.waitForTimeout(200);await shot(p,'03_الاختبار_سؤال');} else await p.locator('.opt').nth(k).click(); await p.waitForTimeout(80);await p.click('#dg-next');await p.waitForTimeout(120);}
await p.waitForTimeout(800);await shot(p,'04_الاختبار_النتيجة_والتوجيه',true);
await p.close();
p=await page();await p.goto(U+'path1/index.html');await p.waitForTimeout(700);await shot(p,'05_المسار1_محطة1');
await p.close();
p=await page();await p.goto(U+'path2/index.html');await p.waitForTimeout(700);
await shot(p,'06_المسار2_المحاكي');
await p.close();
p=await page(900,620);await p.goto(U+'path3/index.html');await p.waitForTimeout(5000);await shot(p,'07_المسار3_الواقع_الافتراضي');
await p.evaluate(()=>{window.__dive&&__dive.face&&__dive.face(2)});await p.waitForTimeout(1500);await shot(p,'08_المسار3_محطة_السيب');
await p.close();
for(const [pid,n,wrong] of [['path1','09_تقييم_المسار1_تغذية_خطأ',1],['path2','10_تقييم_المسار2_تغذية_صواب',0],['path3','11_تقييم_المسار3_تغذية_خطأ',0]]){
 p=await page();await p.goto(U+pid+'/quiz.html');await p.waitForTimeout(600);await p.locator('.opt').nth(wrong).click();await p.waitForTimeout(900);await shot(p,n,true);await p.close();}
p=await page(900,560);await p.goto(U+'goal/harbor360.html');await p.waitForTimeout(5000);await p.evaluate(()=>{__h360.face(0);__h360.play(0)});await p.waitForTimeout(2600);await p.locator('.vrbox').screenshot({path:OUT+'18_الهدف_جولة_360.png'});console.log('✓ 18');
await p.waitForTimeout(1500);await p.evaluate(()=>{const S=__h360.sit;const w=JSON.parse(JSON.stringify(S[0].ans));w.mag='صغيرة';__h360.pick(0,w);});await p.waitForTimeout(500);await p.locator('#panel').screenshot({path:OUT+'19_الهدف_جولة_360_لوحة_التمييز.png'});console.log('✓ 19');await p.close();
p=await page();await p.goto(U+'goal/index.html');await p.waitForTimeout(600);await shot(p,'12_نشاط_الهدف_الصفحة');await p.close();
p=await page(900,700);await p.goto(U+'goal/ar.html?mode=3d');await p.waitForTimeout(4500);await p.click('#watch');await p.waitForTimeout(2500);await shot(p,'13_الهدف_معاينة_ثلاثية_الأبعاد');
const pick=async(k,v)=>p.locator(`.chips[data-k="${k}"] button[data-v="${v}"]`).click();
await pick('type','push');await pick('dir','lh');await pick('mag','s');await pick('eff','start');
await p.locator('.chips[data-k="ev"] button').first().click();
await p.click('#check');await p.waitForTimeout(2200);await shot(p,'14_الهدف_تحقق_بالتجربة_وتلميح');await p.close();
p=await page();await p.goto(U+'goal/quiz.html');await p.waitForTimeout(600);await p.locator('.opt').nth(1).click();await p.waitForTimeout(900);await shot(p,'15_تقييم_الهدف_تغذية_صواب',true);await p.close();
p=await page(800,1000);await p.goto(U+'marker/index.html');await p.waitForTimeout(500);await shot(p,'16_بطاقة_الميدان');await p.close();
console.log('errors',errs);await b.close();
// لقطة الواقع المعزز بكاميرا محاكاة
const b2=await chromium.launch({args:gl.concat(['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+process.argv[2]])});
const c2=await b2.newContext({viewport:{width:640,height:480},permissions:['camera']});const q=await c2.newPage();
await q.goto(U+'goal/ar.html');await q.waitForTimeout(6000);await q.click('#minbtn');await q.waitForTimeout(800);
console.log('marker visible',await q.evaluate(()=>document.getElementById('mk').object3D.visible));
await q.screenshot({path:OUT+'17_الواقع_المعزز_كاميرا_محاكاة.png'});await b2.close();
})();
