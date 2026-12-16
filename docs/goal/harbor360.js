/* جولة 360° في ميناء المحرّق – بيئة غامرة (A-Frame) لنشاط الهدف: تمييز القوة في أربعة مواقف */
(function () {
  "use strict";
  Nak.topbar("جولة 360°");
  var scene = document.querySelector("a-scene"), world = document.getElementById("world");

  function ent(attrs, parent) {
    var e = document.createElement("a-entity");
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || world).appendChild(e); return e;
  }
  function label(parent, pos, text, w, h, opt) {
    opt = opt || {}; var a = "text: " + text + "; w: " + w + "; h: " + h;
    if (opt.bg) a += "; bg: " + opt.bg; if (opt.fg) a += "; fg: " + opt.fg; if (opt.size) a += "; size: " + opt.size; if (opt.border) a += "; border: " + opt.border;
    return ent({ position: pos, "ar-label": a }, parent);
  }
  function setLabel(el, t) { el.setAttribute("ar-label", "text", t); }
  function button(parent, pos, text, fn, color) {
    var b = label(parent, pos, text, 1.25, 0.4, { bg: color || "#EF6A4C", size: 80, border: "#ffffff" });
    b.classList.add("clickable");
    b.addEventListener("mouseenter", function () { b.object3D.scale.set(1.08, 1.08, 1.08); });
    b.addEventListener("mouseleave", function () { b.object3D.scale.set(1, 1, 1); });
    b.addEventListener("click", function () { Nak.sfx("tap"); fn(); });
    return b;
  }
  /* سهم قوة أفقي أو رأسي (يظهر بعد الإجابة فقط حتى لا يكشف الحل) */
  function arrow(parent, color, len, rotZ) {
    var g = ent({ rotation: "0 0 " + rotZ }, parent), m = "color: " + color + "; emissive: " + color + "; emissiveIntensity: 0.5";
    ent({ geometry: "primitive: cylinder; radius: 0.05; height: " + len, material: m, position: "0 " + len / 2 + " 0" }, g);
    ent({ geometry: "primitive: cone; radiusBottom: 0.14; radiusTop: 0; height: 0.3", material: m, position: "0 " + (len + 0.15) + " 0" }, g);
    g.object3D.visible = false; return g;
  }
  function boat(parent, hull, sail) {
    var b = ent({}, parent);
    ent({ geometry: "primitive: box; width: 1.3; height: 0.3; depth: 0.5", material: "color: " + (hull || "#8B5A3C") }, b);
    ent({ geometry: "primitive: cone; radiusBottom: 0.25; radiusTop: 0.01; height: 0.4; segmentsRadial: 4", rotation: "0 0 90", position: "-0.82 0 0", scale: "1 1 1", material: "color: " + (hull || "#8B5A3C") }, b);
    ent({ geometry: "primitive: cylinder; radius: 0.03; height: 1.3", material: "color: #5a3a24", position: "0 0.8 0" }, b);
    if (sail !== false) ent({ geometry: "primitive: triangle; vertexA: 0 1.35 0; vertexB: 0 0.3 0; vertexC: -0.7 0.3 0", material: "color: #FFF9EF; side: double", position: "0 0.1 0.02" }, b);
    return b;
  }
  function person(parent, pos, color, h) {
    h = h || 1; var p = ent({ position: pos, scale: h + " " + h + " " + h }, parent);
    ent({ geometry: "primitive: cylinder; radius: 0.16; height: 0.7", material: "color: " + color, position: "0 0.55 0" }, p);
    ent({ geometry: "primitive: sphere; radius: 0.15", material: "color: #C68B59", position: "0 1.05 0" }, p);
    ent({ geometry: "primitive: cylinder; radius: 0.16; height: 0.06", material: "color: #ffffff", position: "0 1.17 0" }, p);
    ent({ geometry: "primitive: cylinder; radius: 0.05; height: 0.2", material: "color: #333", position: "0 0.1 0" }, p);
    return p;
  }

  /* ---- البيئة: ميناء بحريني بزاوية 360° ---- */
  ent({ geometry: "primitive: circle; radius: 80", material: "color: #1B7F8C; roughness: 0.4; metalness: 0.1", rotation: "-90 0 0", position: "0 -0.05 0" });
  ent({ geometry: "primitive: cylinder; radius: 1.4; height: 0.2", material: "color: #8B5A3C; roughness: 1", position: "0 -0.1 0" }); // الرصيف تحت قدميك
  ent({ geometry: "primitive: sphere; radius: 2.5", material: "color: #FFE08A; shader: flat", position: "30 28 -45" }); // الشمس
  // منارة بعيدة
  ent({ geometry: "primitive: cylinder; radiusTop: 0.8; radiusBottom: 1.3; height: 9", material: "color: #FFF9EF", position: "-22 4.5 -26" });
  ent({ geometry: "primitive: cylinder; radius: 1.31; height: 1.2", material: "color: #EF6A4C", position: "-22 6 -26" });
  ent({ geometry: "primitive: sphere; radius: 0.9", material: "color: #F2B33D; emissive: #F2B33D; emissiveIntensity: 0.6", position: "-22 9.6 -26" });
  // السوق (بيوت) ونخيل على الساحل البعيد
  for (var i = 0; i < 9; i++) {
    var a = (200 + i * 14) * Math.PI / 180, r = 30, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 2 + (i % 3);
    ent({ geometry: "primitive: box; width: 3; height: " + h + "; depth: 3", material: "color: " + ["#F5E6C8", "#E8D3A8", "#F0DDB6"][i % 3], position: x + " " + h / 2 + " " + z });
    if (i % 2) { ent({ geometry: "primitive: cylinder; radius: 0.2; height: 5", material: "color: #8B5A3C", position: (x + 2) + " 2.5 " + (z + 1) });
      ent({ geometry: "primitive: cone; radiusBottom: 1.6; radiusTop: 0; height: 1.2", material: "color: #2f8f4e", position: (x + 2) + " 5.3 " + (z + 1) }); }
  }
  // سفن بعيدة تتمايل
  [[-35, -8], [12, -40], [40, 10], [-10, 38]].forEach(function (p, k) {
    var d = boat(ent({ position: p[0] + " 0.2 " + p[1], scale: "3 3 3", rotation: "0 " + (k * 70) + " 0" }), "#6B4129");
    d.setAttribute("animation", "property: rotation; from: -3 0 0; to: 3 0 0; dir: alternate; loop: true; dur: " + (2200 + k * 300) + "; easing: easeInOutSine");
  });
  var hello = label(null, "0 1.35 -1.7", "انظر حولك 360°|أربعة مواقف: أمامك ويمينك وخلفك ويسارك", 1.5, 0.38, { bg: "#0B3C5DCC" });
  scene.addEventListener("click", function () { hello.object3D.visible = false; });

  /* ---- المحطات الأربع (مواقف التدريب على التمييز) ---- */
  var ST = [{ pos: "0 0 -4.6", rot: "0 0 0", yaw: 0 }, { pos: "4.6 0 0", rot: "0 -90 0", yaw: -Math.PI / 2 }, { pos: "0 0 4.6", rot: "0 180 0", yaw: Math.PI }, { pos: "-4.6 0 0", rot: "0 90 0", yaw: Math.PI / 2 }];
  var SIT = [
    { title: "1 • دفعة الريح", axis: "x", start: 1.6, ans: { type: "دفع", dir: "نحو اليسار", mag: "كبيرة", eff: "يبدأ الحركة", ev: "بدأت اللآلئ تظهر بعد أن كان الجسم ساكنًا، ثم تباعدت بسرعة" },
      vel: function (t) { return t < 1 ? 0 : -Math.min(2.4, (t - 1) * 3.2); }, T: 3.2, force: [1, 1.8], arrowRot: 90, arrowLen: 1.4,
      say: "قارب شراعي ساكن قرب الرصيف، ثم تهبّ ريح قوية على شراعه." },
    { title: "2 • حبل الصيّاد", axis: "x", start: 2.2, ans: { type: "سحب", dir: "نحو اليسار", mag: "صغيرة", eff: "يسرع", ev: "كانت اللآلئ متقاربة بانتظام، ثم تباعدت قليلًا" },
      vel: function (t) { return t < 2 ? -0.45 : -Math.min(0.95, 0.45 + (t - 2) * 0.35); }, T: 4.6, force: [2, 3.4], arrowRot: 90, arrowLen: 0.6,
      say: "قارب يتحرك ببطء، ثم يسحبه طفل صغير بحبل برفق." },
    { title: "3 • إطار الرصيف", axis: "x", start: 2.4, ans: { type: "دفع", dir: "نحو اليمين", mag: "كبيرة", eff: "يبطئ ويتوقف", ev: "تقاربت اللآلئ بسرعة حتى توقف الجسم" },
      vel: function (t) { return t < 1.6 ? -1.6 : Math.min(0, -1.6 + (t - 1.6) * 4); }, T: 3, force: [1.6, 2], arrowRot: -90, arrowLen: 1.4,
      say: "قارب يتجه بسرعة نحو جدار الرصيف، فيلمس الإطار المطاطي." },
    { title: "4 • سلّة الغوّاص", axis: "y", start: 2.6, ans: { type: "سحب", dir: "نحو الأعلى", mag: "كبيرة", eff: "يغيّر اتجاهه", ev: "كانت اللآلئ تنزل إلى الأسفل، ثم صارت تصعد إلى الأعلى" },
      vel: function (t) { return t < 1.6 ? -0.6 : Math.min(1.1, -0.6 + (t - 1.6) * 2.6); }, T: 4, force: [1.6, 4], arrowRot: 0, arrowLen: 1.2,
      say: "سلّة الغوّاص تنزل في الماء، ثم يشدّ السيب الحبل بقوة." }
  ];
  var did = [false, false, false, false], run = [null, null, null, null];

  SIT.forEach(function (s, k) {
    var g = ent({ position: ST[k].pos, rotation: ST[k].rot });
    s.g = g;
    var lx = k === 3 ? -2.3 : 0;
    label(g, lx + " 3.3 0", s.title, 2.2, 0.48, { bg: "#F2B33D", fg: "#0B3C5D" });
    s.t = label(g, lx + " 2.75 0", s.say.replace("، ", "،|"), 2.9, 0.5, { bg: "#0B3C5DDD" });
    if (k === 0) { s.obj = boat(g); s.wind = ent({}, g);
      for (var w = 0; w < 6; w++) ent({ geometry: "primitive: box; width: 0.6; height: 0.03; depth: 0.03", material: "color: #ffffff; opacity: 0.8; transparent: true", position: (2.8 + (w % 3) * 0.4) + " " + (0.5 + w * 0.15) + " 0" }, s.wind);
      s.wind.object3D.visible = false; }
    if (k === 1) { s.obj = boat(g, "#a86b45", false); s.kid = person(g, "-2.7 0 0", "#EF6A4C", 0.7); s.rope = ent({ geometry: "primitive: cylinder; radius: 0.02; height: 1", material: "color: #d9c79e", rotation: "0 0 90" }, g); s.rope.object3D.visible = false;
      ent({ geometry: "primitive: box; width: 1.2; height: 0.3; depth: 2", material: "color: #8B5A3C", position: "-2.7 -0.1 0" }, g); }
    if (k === 2) { s.obj = boat(g, "#6B4129"); ent({ geometry: "primitive: box; width: 0.4; height: 1.4; depth: 2.4", material: "color: #9aa5ab", position: "-1.9 0.5 0" }, g);
      ent({ geometry: "primitive: torus; radius: 0.28; radiusTubular: 0.1", material: "color: #222", position: "-1.62 0.35 0", rotation: "0 90 0" }, g); }
    if (k === 3) { ent({ geometry: "primitive: box; width: 2.2; height: 0.35; depth: 0.8", material: "color: #8B5A3C", position: "0 3.9 0" }, g);
      [-1, 1].forEach(function (sx) { ent({ geometry: "primitive: cylinder; radius: 0.08; height: 3.9", material: "color: #6B4129", position: (sx * 1.0) + " 1.95 -0.3" }, g); });
      person(g, "0.6 4.05 0", "#1B7F8C", 0.8);
      s.obj = ent({}, g); ent({ geometry: "primitive: cylinder; radius: 0.28; height: 0.35; openEnded: false", material: "color: #a8743f" }, s.obj);
      s.rope = ent({ geometry: "primitive: cylinder; radius: 0.02; height: 1", material: "color: #d9c79e" }, g);
      ent({ geometry: "primitive: plane; width: 3.4; height: 3.4", material: "color: #58B9C4; opacity: 0.25; transparent: true; side: double", position: "0 1.7 -0.3" }, g); }
    s.arrow = arrow(s.obj, "#EF6A4C", s.arrowLen, s.arrowRot);
    s.pearls = ent({}, g);
    place(k, s.start);
    button(g, (lx + 0.7) + " 2.15 0.3", "▶ شاهد", function () { play(k); });
    button(g, (lx - 0.7) + " 2.15 0.3", "↺ أعد", function () { reset(k); }, "#1B7F8C");
  });

  function place(k, v) {
    var s = SIT[k];
    if (s.axis === "x") s.obj.object3D.position.set(v, 0.25, 0); else s.obj.object3D.position.set(0, v, 0);
    if (k === 1) { var L = Math.max(0.05, v - 0.65 - (-2.5)); s.rope.object3D.scale.set(1, L, 1); s.rope.object3D.position.set(-2.5 + L / 2, 0.55, 0); }
    if (k === 3) { var top = 3.75, Ly = Math.max(0.05, top - v - 0.18); s.rope.object3D.scale.set(1, Ly, 1); s.rope.object3D.position.set(0, v + 0.18 + Ly / 2, 0); }
  }
  function clearPearls(k) { var p = SIT[k].pearls; while (p.firstChild) p.removeChild(p.firstChild); }
  function reset(k) { run[k] = null; clearPearls(k); place(k, SIT[k].start); if (SIT[k].wind) SIT[k].wind.object3D.visible = false; if (SIT[k].rope && k === 1) SIT[k].rope.object3D.visible = false; }
  function play(k) { reset(k); run[k] = { t: 0, x: SIT[k].start, drop: 0 }; hello.object3D.visible = false; }

  var last = performance.now();
  AFRAME.registerComponent("harbor-loop", {
    tick: function () {
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      SIT.forEach(function (s, k) {
        var R = run[k]; if (!R) return;
        R.t += dt; var v = s.vel(R.t); R.x += v * dt; place(k, R.x);
        var inF = R.t >= s.force[0] && R.t <= s.force[1];
        if (s.wind) { s.wind.object3D.visible = inF; s.wind.object3D.position.x = -((R.t * 3) % 1.5); }
        if (k === 1) s.rope.object3D.visible = R.t >= s.force[0] - 0.3;
        R.drop += dt;
        if (Math.abs(v) > 0.02 && R.drop >= 0.3) {
          R.drop = 0; var px = s.axis === "x" ? (R.x + 0.75) + " 0.05 0.32" : "0.42 " + R.x + " 0";
          ent({ geometry: "primitive: sphere; radius: 0.07", material: "color: #ffffff; emissive: #ffffff; emissiveIntensity: 0.35", position: px }, s.pearls);
        }
        if (R.t >= s.T) { run[k] = null; if (!did[k]) { did[k] = true; render(); } }
      });
    }
  });
  scene.setAttribute("harbor-loop", "");

  var gaze = document.getElementById("gaze");
  scene.addEventListener("enter-vr", function () { gaze.setAttribute("raycaster", "enabled", true); gaze.setAttribute("visible", true); });
  scene.addEventListener("exit-vr", function () { gaze.setAttribute("raycaster", "enabled", false); gaze.setAttribute("visible", false); });
  function face(k) {
    var lc = document.getElementById("cam").components["look-controls"]; if (!lc) return;
    lc.yawObject.rotation.y = ST[k].yaw; lc.pitchObject.rotation.x = -0.05;
  }

  /* ---- لوحة التمييز (ادّعاء – دليل) ---- */
  var G = [
    { key: "type", q: "نوع القوة", o: ["دفع", "سحب"], hint: "الدفع يُبعد الجسم عن مصدر القوة، والسحب يقرّبه إليه. من أين جاءت القوة، وإلى أين ذهب الجسم؟" },
    { key: "dir", q: "اتجاه القوة (كما تراه أمامك)", o: ["نحو اليمين", "نحو اليسار", "نحو الأعلى", "نحو الأسفل"], hint: "اتجاه القوة هو الجهة التي دُفع الجسم أو سُحب نحوها." },
    { key: "mag", q: "مقدار القوة", o: ["صغيرة", "كبيرة"], hint: "قارن تغيّر تباعد اللآلئ: تغيّر كبير وسريع = قوة كبيرة، وتغيّر قليل = قوة صغيرة." },
    { key: "eff", q: "أثر القوة في الحركة", o: ["يبدأ الحركة", "يسرع", "يبطئ ويتوقف", "يغيّر اتجاهه"], hint: "قارن الحركة قبل القوة وبعدها: هل كان ساكنًا؟ هل زادت سرعته؟ هل توقف؟ هل عكس اتجاهه؟" },
    { key: "ev", q: "دليلك (ماذا رأيت في آثار اللآلئ؟)", o: SIT.map(function (s) { return s.ans.ev; }), hint: "اختر ما رأيته فعلًا في آثار اللآلئ خلف الجسم." }
  ];
  var saved = Nak.get("harbor360", { res: [null, null, null, null], tries: [0, 0, 0, 0] }), sel = [{}, {}, {}, {}], checked = [null, null, null, null], tab = 0;
  function score() { return saved.res.filter(function (x) { return x === true; }).length; }
  function render() {
    var P = document.getElementById("panel"), k = tab, s = SIT[k];
    var h = "<h2>🔍 لوحة المحقّق: ميّز القوة</h2><div class=\"tabs\">" + SIT.map(function (x, i) { return '<button data-t="' + i + '" class="' + (i === k ? "on " : "") + (saved.res[i] ? "ok" : "") + '">الموقف ' + (i + 1) + "</button>"; }).join("") + "</div>";
    if (!did[k] && saved.res[k] === null) {
      h += '<p class="warn" style="margin-top:12px">👀 شاهد الموقف ' + (k + 1) + ' أولًا داخل المشهد (اضغط «▶ شاهد»)، ثم ميّز القوة هنا. <button class="btn ghost" id="face">انظر إلى الموقف</button></p>';
    } else {
      h += "<p><b>" + s.title.replace(/^\d • /, "") + ":</b> " + s.say + "</p>";
      G.forEach(function (g) {
        var c = checked[k];
        h += '<div class="grp"><h4>' + g.q + '</h4><div class="chips">' + g.o.map(function (o) {
          var cls = sel[k][g.key] === o ? "sel" : "";
          if (c && sel[k][g.key] === o) cls = c[g.key] ? "good" : "bad";
          return '<button data-g="' + g.key + '" data-v="' + o + '" class="' + cls + '">' + o + "</button>";
        }).join("") + "</div>" + (c && !c[g.key] ? '<div class="hint">💡 ' + g.hint + "</div>" : "") + "</div>";
      });
      h += '<div class="row"><button class="btn coral" id="chk">✔ تحقّق</button><button class="btn ghost" id="face">↺ شاهد مرة أخرى</button></div>';
      if (saved.res[k] === true) h += '<div class="fb show ok">✔ تمييز صحيح! ظهر سهم القوة الأحمر على الجسم: طوله يمثل مقدارها، ورأسه يشير إلى اتجاهها.</div>';
      else if (saved.res[k] === false) h += '<div class="fb show no">✘ ليس بعد. اقرأ التلميح تحت كل اختيار أحمر، وشاهد الموقف مرة أخرى، ثم صحّح.</div>';
    }
    var sc = score();
    h += '<p style="margin-top:12px"><b>نتيجتك:</b> ' + sc + " من 4 مواقف" + (sc >= 3 ? ' – 🏅 أحسنت! أنت جاهز لميدان الواقع المعزز. <a class="btn coral" href="index.html">إلى ميدان الواقع المعزز ←</a>' : " (التدريب: ميّز 3 مواقف على الأقل ثم انتقل إلى ميدان الواقع المعزز)") + "</p>";
    P.innerHTML = h;
    Array.prototype.forEach.call(P.querySelectorAll("[data-t]"), function (b) { b.onclick = function () { tab = +b.getAttribute("data-t"); face(tab); render(); }; });
    Array.prototype.forEach.call(P.querySelectorAll("[data-g]"), function (b) { b.onclick = function () { sel[k][b.getAttribute("data-g")] = b.getAttribute("data-v"); checked[k] = null; render(); }; });
    var f = document.getElementById("face"); if (f) f.onclick = function () { face(k); play(k); document.querySelector(".vrbox").scrollIntoView({ behavior: "smooth" }); };
    var c = document.getElementById("chk"); if (c) c.onclick = function () { check(k); };
    Array.prototype.forEach.call(document.querySelectorAll("#goto button"), function (b, i) { b.classList.toggle("ok", saved.res[i] === true); });
  }
  function check(k) {
    var s = SIT[k], miss = G.filter(function (g) { return !sel[k][g.key]; });
    if (miss.length) { Nak.toast("اختر: " + miss.map(function (g) { return g.q; }).join("، ")); return; }
    var c = {}, all = true;
    G.forEach(function (g) { c[g.key] = sel[k][g.key] === s.ans[g.key]; if (!c[g.key]) all = false; });
    checked[k] = c; saved.tries[k]++; var was = saved.res[k];
    saved.res[k] = all; Nak.set("harbor360", saved);
    if (all) { s.arrow.object3D.visible = true; Nak.sfx("win"); if (was !== true) Nak.addPearls(2); } else Nak.sfx("bad");
    render();
  }
  saved.res.forEach(function (r, k) { if (r === true) { did[k] = true; SIT[k].arrow.object3D.visible = true; } });
  Array.prototype.forEach.call(document.querySelectorAll("#goto button"), function (b) { b.onclick = function () { tab = +b.getAttribute("data-s"); face(tab); render(); }; });
  render();
  window.__h360 = { did: did, face: face, play: play, sit: SIT, pick: function (k, a) { tab = k; sel[k] = JSON.parse(JSON.stringify(a)); check(k); }, score: score };
})();
