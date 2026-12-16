/* محاكي الشراع – المسار الثاني (تنبّأ – لاحظ – فسّر) */
(function () {
  "use strict";
  Nak.topbar("عرض البحر");
  var A = Art, C = A.C;
  var SPEED = { 1: 4, 2: 6, 3: 9 }, SNAME = { 1: "ضعيفة", 2: "متوسطة", 3: "قوية" }, DNAME = { "1": "المنارة", "-1": "البحر المفتوح" };
  var X0 = 46, PX = 3.2; // 0 م عند المنارة، 100 م = 320 بكسل
  var cfg = { str: 2, dir: 1, mode: "time" }, x = 0, t = 0, running = false, runs = [], trail = [];
  var sea = document.getElementById("sea");

  function fmt(n) { return Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1); }
  function draw() {
    var s = '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7f0f3"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>' +
      '<rect width="400" height="210" fill="url(#sk)"/>' + A.water(110, 400, 100) + '<rect x="0" y="96" width="34" height="114" fill="' + C.sand + '"/>' + A.lighthouse(20, 112, .75);
    for (var m = 0; m <= 110; m += 10) { var px = X0 + m * PX; s += '<line x1="' + px + '" y1="186" x2="' + px + '" y2="' + (m % 50 ? 194 : 200) + '" stroke="#fff" stroke-width="2"/>' + (m % 20 === 0 ? '<text x="' + px + '" y="207" font-size="9" fill="#fff" text-anchor="middle">' + m + "</text>" : ""); }
    s += '<line x1="' + X0 + '" y1="186" x2="' + (X0 + 110 * PX) + '" y2="186" stroke="#fff" stroke-width="2"/><text x="392" y="180" font-size="9" fill="#fff" text-anchor="end">متر</text>';
    if (cfg.mode === "dist") s += '<line x1="' + (X0 + 100 * PX) + '" y1="100" x2="' + (X0 + 100 * PX) + '" y2="186" stroke="' + C.coral + '" stroke-width="3" stroke-dasharray="6 5"/><text x="' + (X0 + 100 * PX) + '" y="96" font-size="11" fill="' + C.coral + '" text-anchor="middle">خط النهاية</text>';
    trail.forEach(function (m) { s += A.pearl(X0 + m * PX, 168, 4); });
    var bx = X0 + x * PX;
    s += A.dhow(bx, 150, .42, cfg.dir === 1);
    if (running) { var wx = cfg.dir === 1 ? bx - 70 : bx + 70; for (var i = 0; i < cfg.str; i++) s += A.arrow(wx - cfg.dir * 22, 70 + i * 14, wx + cfg.dir * 8, 70 + i * 14, C.deep, 3); }
    sea.innerHTML = s;
    document.getElementById("tm").textContent = fmt(t);
    document.getElementById("ds").textContent = fmt(x);
  }
  function setSeg(id, v) { Array.prototype.forEach.call(document.querySelectorAll("#" + id + " button"), function (b) { b.classList.toggle("on", b.getAttribute("data-v") === String(v)); }); }
  function lock(ids) { ["str", "dir", "mode"].forEach(function (id) { Array.prototype.forEach.call(document.querySelectorAll("#" + id + " button"), function (b) { b.disabled = ids.indexOf(id) > -1; }); }); }
  function syncUI() { setSeg("str", cfg.str); setSeg("dir", cfg.dir); setSeg("mode", cfg.mode); draw(); }
  ["str", "dir", "mode"].forEach(function (id) {
    document.getElementById(id).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled || running) return;
      var v = b.getAttribute("data-v"); cfg[id] = id === "mode" ? v : +v; Nak.sfx("tap"); resetBoat(); syncUI();
    });
  });
  var startX = 0;
  function resetBoat() { x = startX; t = 0; trail = []; draw(); }
  document.getElementById("reset").onclick = function () { if (!running) resetBoat(); };
  document.getElementById("go").onclick = function () {
    if (running) return;
    if (M && M.phase === "P") { Nak.toast("تنبّأ أولًا، ثم أبحر."); return; }
    resetBoat(); running = true; Nak.sfx("splash");
    var v = SPEED[cfg.str] * cfg.dir, last = performance.now(), fac = cfg.mode === "dist" ? 3 : 1.4, nextDrop = 1;
    (function step(now) {
      var dt = Math.min(.05, (now - last) / 1000) * fac; last = now; t += dt; x += v * dt;
      if (t >= nextDrop) { trail.push(x); nextDrop += 1; }
      var end = false;
      if (cfg.mode === "time" && t >= 5) { x -= v * (t - 5); t = 5; end = true; }
      if (cfg.mode === "dist" && Math.abs(x - startX) >= 100) { t -= (Math.abs(x - startX) - 100) / Math.abs(v); x = startX + 100 * cfg.dir; end = true; }
      if (cfg.dir === -1 && x <= 0) { x = 0; end = true; }
      draw();
      if (!end) requestAnimationFrame(step); else finish();
    })(last);
  };
  function finish() {
    running = false; draw();
    var r = { n: runs.length + 1, str: cfg.str, dir: cfg.dir, mode: cfg.mode, t: +t.toFixed(1), d: +x.toFixed(1), m: mi };
    runs.push(r);
    document.getElementById("log").insertAdjacentHTML("beforeend", "<tr><td>" + r.n + "</td><td>" + SNAME[r.str] + "</td><td>" + DNAME[r.dir] + "</td><td>" + fmt(r.t) + "</td><td>" + fmt(r.d) + "</td></tr>");
    Nak.sfx("ok"); if (M) onRun(r);
  }

  /* ===== المهمات ===== */
  var MS = [
    { title: "المهمة 1: المنارة نقطتي المرجعية", task: "السفينة الآن <b>بجانب المنارة</b>. المنارة ثابتة لا تتحرك، لذلك نقيس منها. ستدفع الريح المتوسطة السفينة 5 ثوانٍ.",
      setup: { str: 2, dir: 1, mode: "time", start: 0, lock: ["str", "dir", "mode"] },
      predict: { q: "بعد 5 ثوانٍ، أين ستكون السفينة بالنسبة إلى المنارة؟", o: ["بعيدة عن المنارة", "بجانب المنارة كما هي", "خلف المنارة على اليابسة"] },
      need: function (rs) { return rs.length >= 1; },
      observe: function (rs) { return "أصبحت السفينة على بُعد <b>" + fmt(rs[rs.length - 1].d) + " مترًا</b> من المنارة."; },
      explain: { q: "ما الدليل على أن السفينة تحركت؟", o: ["تغيّر بُعدها عن المنارة الثابتة", "الماء يتحرك دائمًا", "المنارة تحركت إلى الخلف"], a: 0,
        fb: ["المنارة ثابتة، فهي نقطة مرجعية؛ وتغيّر البُعد عنها (من 0 إلى 30 م) دليل الحركة.", "حركة الماء ليست دليلًا على حركة السفينة؛ قارن موقعها بشيء ثابت.", "المنارة مبنيّة على اليابسة ولا تتحرك؛ لهذا نستخدمها للمقارنة."] } },
    { title: "المهمة 2: ريح ضعيفة أم قوية؟", task: "أبحر <b>مرتين</b> لمدة 5 ثوانٍ: مرة بريح <b>ضعيفة</b> ومرة بريح <b>قوية</b>. اقرأ المسافة على مسطرة الماء.",
      setup: { str: 1, dir: 1, mode: "time", start: 0, lock: ["dir", "mode"] },
      predict: { q: "أيّ رحلة ستقطع مسافة أطول في 5 ثوانٍ؟", o: ["رحلة الريح القوية", "رحلة الريح الضعيفة", "تقطعان المسافة نفسها"] },
      need: function (rs) { return has(rs, 1, "time") && has(rs, 3, "time"); },
      observe: function (rs) { return "بالريح الضعيفة: <b>" + fmt(get(rs, 1, "time").d) + " م</b>، وبالريح القوية: <b>" + fmt(get(rs, 3, "time").d) + " م</b>، والزمن واحد (5 ث)."; },
      explain: { q: "أيّ الرحلتين كانت السفينة فيها أسرع؟", o: ["رحلة الريح القوية، لأنها قطعت مسافة أطول في الزمن نفسه", "رحلة الريح الضعيفة، لأن رقم مسافتها أصغر", "متساويتان، لأن الزمن واحد"], a: 0,
        fb: ["عندما يتساوى الزمن، الأسرع هو من يقطع مسافة أطول.", "الرقم الأصغر للمسافة في الزمن نفسه يعني سرعة أقل.", "الزمن واحد، ولهذا نقارن المسافتين، وهما مختلفتان."] },
      hint: "اضغط «ضعيفة» ثم «أبحر»، ثم اضغط «قوية» ثم «أبحر»." },
    { title: "المهمة 3: سباق الـ 100 متر", task: "سباق إلى خط النهاية (100 متر): أبحر بريح <b>ضعيفة</b> ثم بريح <b>قوية</b>، وانظر إلى الزمن في الجدول.",
      setup: { str: 1, dir: 1, mode: "dist", start: 0, lock: ["dir", "mode"] },
      predict: { q: "أيّ رحلة تحتاج زمنًا أقل لتصل إلى 100 متر؟", o: ["رحلة الريح القوية", "رحلة الريح الضعيفة", "تحتاجان الزمن نفسه"] },
      need: function (rs) { return has(rs, 1, "dist") && has(rs, 3, "dist"); },
      observe: function (rs) { return "وصلت بالريح الضعيفة في <b>" + fmt(get(rs, 1, "dist").t) + " ثانية</b>، وبالريح القوية في <b>" + fmt(get(rs, 3, "dist").t) + " ثانية</b>."; },
      explain: { q: "المسافة واحدة (100 م). أيّ الرحلتين أسرع؟", o: ["الريح القوية، لأنها قطعت المسافة نفسها في زمن أقل", "الريح الضعيفة، لأن رقم زمنها أكبر", "لا نعرف، لأن المسافة واحدة"], a: 0,
        fb: ["عندما تتساوى المسافة، الأسرع هو من يحتاج زمنًا أقل.", "الزمن الأكبر للمسافة نفسها يعني سرعة أقل.", "المسافة الواحدة تسمح لنا أن نقارن الزمن."] },
      hint: "اضغط «ضعيفة» ثم «أبحر»، وبعد الوصول اضغط «قوية» ثم «أبحر»." },
    { title: "المهمة 4: من أين تهبّ الريح؟", task: "السفينة على بُعد <b>60 مترًا</b> من المنارة. هذه المرة تهبّ الريح من جهة <b>البحر المفتوح</b>.",
      setup: { str: 2, dir: -1, mode: "time", start: 60, lock: ["str", "dir", "mode"] },
      predict: { q: "إلى أين ستتحرك السفينة؟", o: ["نحو المنارة", "بعيدًا عن المنارة", "لن تتحرك"] },
      need: function (rs) { return rs.length >= 1; },
      observe: function (rs) { return "تحركت السفينة من 60 م إلى <b>" + fmt(rs[rs.length - 1].d) + " م</b>؛ أي اقتربت من المنارة."; },
      explain: { q: "أيّ سهم يمثّل اتجاه حركة السفينة في هذه التجربة؟ ولماذا؟", o: ["⬅ نحو المنارة، لأن الريح دفعتها في اتجاه هبوبها", "➡ نحو البحر، لأن السفن تُبحر دائمًا إلى البحر", "⬆ إلى الأعلى، لأن الريح فوق السفينة"], a: 0,
        fb: ["الدفع يحرّك الجسم في اتجاهه: الريح من البحر دفعت السفينة نحو المنارة (اليسار).", "انظر إلى الجدول: البُعد عن المنارة نقص، فالسفينة اقتربت منها.", "السفينة لم ترتفع؛ تحركت على سطح الماء نحو المنارة."] } },
    { title: "المهمة 5: قارئ الجدول", task: "انظر إلى <b>جدول نتائجي</b> أسفل الصفحة؛ فيه كل تجاربك.",
      setup: null, predict: null, need: function () { return true; }, observe: function () { return "اقرأ الجدول وقارن الصفوف."; },
      explain: { q: "أيّ استنتاج يدعمه جدولك؟", o: ["كلما كان دفع الريح أقوى، قطعت السفينة مسافة أطول في الزمن نفسه", "قوة الريح لا تغيّر المسافة", "الريح الضعيفة تجعل السفينة أسرع", "السفينة تبتعد دائمًا عن المنارة مهما كان اتجاه الريح"], a: 0,
        fb: ["صفوف «5 ثوانٍ» تؤكد ذلك: ضعيفة 20 م، متوسطة 30 م، قوية 45 م.", "قارن صفَّي «ضعيفة» و«قوية» في رحلات 5 ثوانٍ: المسافتان مختلفتان.", "انظر إلى عمود الزمن في سباق 100 متر: الضعيفة احتاجت زمنًا أكبر.", "في المهمة 4 اقتربت السفينة من المنارة لأن الريح هبّت من البحر."] } }
  ];
  function has(rs, s, m) { return rs.some(function (r) { return r.str === s && r.mode === m && r.dir === 1; }); }
  function get(rs, s, m) { return rs.filter(function (r) { return r.str === s && r.mode === m && r.dir === 1; }).pop(); }

  var mi = 0, M = null, done = Nak.get("p2_done", []);
  function mlist() { document.getElementById("mlist").innerHTML = MS.map(function (m, i) { return '<span class="' + (i === mi ? "on" : done.indexOf(i) > -1 ? "ok" : "") + '">' + (i + 1) + "</span>"; }).join(""); }
  function mRuns() { return runs.filter(function (r) { return r.m === mi; }); }
  function poe(ph) {
    var o = ["P", "O", "E"], n = ["🔮 تنبّأ", "👀 لاحظ", "💬 فسّر"], k = o.indexOf(ph);
    return '<div class="poe">' + n.map(function (x, i) { return '<span class="' + (i === k ? "on" : i < k ? "ok" : "") + '">' + x + "</span>"; }).join("") + "</div>";
  }
  function startMission(i) {
    mi = i; var m = MS[i]; M = { phase: m.predict ? "P" : "E", pred: null }; mlist();
    if (m.setup) { cfg.str = m.setup.str; cfg.dir = m.setup.dir; cfg.mode = m.setup.mode; startX = m.setup.start; lock(m.setup.lock); }
    else lock(["str", "dir", "mode"]);
    resetBoat(); syncUI(); render();
  }
  function render() {
    var m = MS[mi], h = "<h2>" + m.title + "</h2>" + poe(M.phase) + "<p>" + m.task + '</p><div class="row"><button class="speak" id="msay">🔊 اسمع</button>' + (m.hint ? '<button class="hint" id="mhint">💡 تلميح</button>' : "") + "</div>";
    if (M.phase === "P") {
      h += "<h3>🔮 " + m.predict.q + '</h3><div class="opts">' + m.predict.o.map(function (o, k) { return '<button class="opt" data-p="' + k + '"><span class="k">' + ["أ", "ب", "ج"][k] + "</span><span>" + o + "</span></button>"; }).join("") + "</div>";
    } else if (M.phase === "O") {
      h += '<div class="note">تنبّؤك: <b>' + m.predict.o[M.pred] + "</b>. الآن اضبط ما تحتاجه واضغط <b>⛵ أبحر</b> أسفل المحاكي.</div>";
    } else {
      h += '<div class="note">👀 <b>ملاحظتك:</b> ' + m.observe(mRuns()) + (M.pred !== null && m.predict ? "<br>تنبّؤك كان: «" + m.predict.o[M.pred] + "»" + (M.pred === 0 ? " ✔ تطابق النتيجة." : " ✘ النتيجة مختلفة، وهذا جيد: العلماء يتعلمون من الفرق.") : "") + "</div>" +
        "<h3>💬 " + m.explain.q + '</h3><div class="opts">' + m.explain.o.map(function (o, k) { return '<button class="opt" data-e="' + k + '"><span class="k">' + ["أ", "ب", "ج", "د"][k] + "</span><span>" + o + "</span></button>"; }).join("") +
        '</div><div class="fb" id="efb"></div><div id="enext"></div>';
    }
    var box = document.getElementById("mission"); box.innerHTML = h;
    document.getElementById("msay").onclick = function () { if (!Nak.speak(box.textContent)) Nak.toast("الصوت غير متاح؛ اقرأ المهمة."); };
    if (m.hint) document.getElementById("mhint").onclick = function () { Nak.toast("💡 " + m.hint); };
    Array.prototype.forEach.call(box.querySelectorAll("[data-p]"), function (b) {
      b.onclick = function () { M.pred = +b.getAttribute("data-p"); M.phase = "O"; Nak.sfx("tap"); render(); document.querySelector(".sim").scrollIntoView({ behavior: "smooth" }); };
    });
    Array.prototype.forEach.call(box.querySelectorAll("[data-e]"), function (b) {
      b.onclick = function () {
        var k = +b.getAttribute("data-e"), fb = document.getElementById("efb"), ok = k === m.explain.a;
        Array.prototype.forEach.call(box.querySelectorAll("[data-e]"), function (x) { x.classList.remove("wrong"); });
        b.classList.add(ok ? "right" : "wrong"); fb.className = "fb show " + (ok ? "ok" : "no");
        fb.innerHTML = (ok ? "<b>✔ تفسير صحيح.</b> " : "<b>✘ راجع ملاحظتك.</b> ") + m.explain.fb[k];
        if (ok) {
          Nak.sfx("win"); if (done.indexOf(mi) < 0) { done.push(mi); Nak.set("p2_done", done); Nak.addPearls(2); }
          document.getElementById("enext").innerHTML = '<div class="row" style="margin-top:10px">' + (mi < MS.length - 1 ? '<button class="btn" id="nm">المهمة التالية ←</button>' : '<a class="btn coral" href="quiz.html">أنهيت المهمات! انتقل إلى تقييم المسار ←</a><a class="btn ghost" href="../goal/index.html">ميدان القوى (الهدف)</a>') + "</div>";
          var nm = document.getElementById("nm"); if (nm) nm.onclick = function () { startMission(mi + 1); window.scrollTo({ top: document.getElementById("mlist").offsetTop - 70, behavior: "smooth" }); };
        } else Nak.sfx("bad");
      };
    });
  }
  function onRun() {
    var m = MS[mi]; if (M.phase !== "O") return;
    if (m.need(mRuns())) { M.phase = "E"; render(); document.getElementById("mission").scrollIntoView({ behavior: "smooth" }); }
    else Nak.toast("أحسنت! " + (m.hint || "أكمل التجارب المطلوبة."));
  }
  startMission(0);
})();
