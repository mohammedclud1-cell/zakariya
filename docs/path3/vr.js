/* غوصة الهيرات – بيئة واقع افتراضي (A-Frame) للمسار الثالث */
(function () {
  "use strict";
  Nak.topbar("هيرات اللؤلؤ");
  var THREE = AFRAME.THREE;
  var FONT = '"Baloo Bhaijaan 2","Tajawal",sans-serif';

  /* ---- ملصق عربي على نسيج Canvas (يدعم تشكيل الحروف واتجاه RTL) ---- */
  AFRAME.registerComponent("ar-label", {
    schema: { text: { type: "string" }, w: { default: 2 }, h: { default: 0.5 }, bg: { default: "#0B3C5D" }, fg: { default: "#ffffff" }, size: { default: 64 }, radius: { default: 40 }, border: { default: "" } },
    init: function () {
      this.cv = document.createElement("canvas");
      this.tex = new THREE.CanvasTexture(this.cv);
      if ("colorSpace" in this.tex) this.tex.colorSpace = THREE.SRGBColorSpace; else this.tex.encoding = THREE.sRGBEncoding;
      this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, side: THREE.DoubleSide }));
      this.el.setObject3D("mesh", this.mesh);
      var self = this; if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.draw(); });
    },
    update: function () { this.mesh.scale.set(this.data.w, this.data.h, 1); this.draw(); },
    draw: function () {
      var d = this.data, W = 1024, H = Math.round(1024 * d.h / d.w), c = this.cv; c.width = W; c.height = H;
      var x = c.getContext("2d"); x.clearRect(0, 0, W, H);
      if (d.bg !== "none") {
        var r = Math.min(d.radius, H / 2); x.fillStyle = d.bg; x.beginPath();
        x.moveTo(r, 0); x.arcTo(W, 0, W, H, r); x.arcTo(W, H, 0, H, r); x.arcTo(0, H, 0, 0, r); x.arcTo(0, 0, W, 0, r); x.closePath(); x.fill();
        if (d.border) { x.lineWidth = 12; x.strokeStyle = d.border; x.stroke(); }
      }
      x.fillStyle = d.fg; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl";
      var lines = d.text.split("|"), fs = d.size; x.font = "800 " + fs + "px " + FONT;
      var maxw = lines.reduce(function (m, l) { return Math.max(m, x.measureText(l).width); }, 0);
      while ((maxw > W * 0.92 || fs * 1.25 * lines.length > H * 0.92) && fs > 18) { fs -= 2; x.font = "800 " + fs + "px " + FONT; maxw = lines.reduce(function (m, l) { return Math.max(m, x.measureText(l).width); }, 0); }
      lines.forEach(function (l, i) { x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.25); });
      this.tex.needsUpdate = true;
    }
  });

  var scene = document.querySelector("a-scene"), world = document.getElementById("world");
  function ent(attrs, parent, tag) {
    var e = document.createElement(tag || "a-entity");
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || world).appendChild(e); return e;
  }
  function label(parent, pos, text, w, h, opt) {
    opt = opt || {}; var a = "text: " + text + "; w: " + w + "; h: " + h;
    if (opt.bg) a += "; bg: " + opt.bg; if (opt.fg) a += "; fg: " + opt.fg; if (opt.size) a += "; size: " + opt.size; if (opt.border) a += "; border: " + opt.border;
    return ent({ position: pos, "ar-label": a }, parent);
  }
  function setLabel(el, text) { el.setAttribute("ar-label", "text", text); }
  function button(parent, pos, text, onClick, color) {
    var b = label(parent, pos, text, 1.5, 0.46, { bg: color || "#EF6A4C", size: 80, border: "#ffffff" });
    b.classList.add("clickable");
    b.addEventListener("mouseenter", function () { b.object3D.scale.set(1.08, 1.08, 1.08); });
    b.addEventListener("mouseleave", function () { b.object3D.scale.set(1, 1, 1); });
    b.addEventListener("click", function () { Nak.sfx("tap"); onClick(); });
    return b;
  }
  /* سهم قوة: يتجه لأعلى (+1) أو لأسفل (-1) */
  function arrow(parent, color, dir) {
    var g = ent({}, parent);
    var shaft = ent({ geometry: "primitive: cylinder; radius: 0.04; height: 1", material: "color: " + color + "; emissive: " + color + "; emissiveIntensity: 0.5" }, g);
    var head = ent({ geometry: "primitive: cone; radiusBottom: 0.12; radiusTop: 0; height: 0.25", material: "color: " + color + "; emissive: " + color + "; emissiveIntensity: 0.5" }, g);
    g.setLen = function (L) {
      g.object3D.visible = L > 0.01; L = Math.max(L, 0.01);
      shaft.object3D.scale.set(1, L, 1); shaft.object3D.position.set(0, dir * L / 2, 0);
      head.object3D.position.set(0, dir * (L + 0.12), 0); head.object3D.rotation.set(dir > 0 ? 0 : Math.PI, 0, 0);
    };
    g.setLen(1); return g;
  }
  function rope(parent) { return ent({ geometry: "primitive: cylinder; radius: 0.02; height: 1", material: "color: #d9c79e" }, parent); }
  function setRope(r, x, y1, y2) { var h = Math.max(0.01, y2 - y1); r.object3D.scale.set(1, h, 1); r.object3D.position.set(x, y1 + h / 2, 0); }
  /* الغوّاص (الأصل عند القدمين) */
  function diver(parent) {
    var d = ent({}, parent), skin = "color: #C68B59; roughness: 0.8";
    ent({ geometry: "primitive: cylinder; radius: 0.17; height: 0.55", material: skin, position: "0 0.85 0" }, d);
    ent({ geometry: "primitive: cylinder; radius: 0.18; height: 0.25", material: "color: #ffffff", position: "0 0.5 0" }, d);
    ent({ geometry: "primitive: cylinder; radius: 0.07; height: 0.45", material: skin, position: "-0.08 0.22 0" }, d);
    ent({ geometry: "primitive: cylinder; radius: 0.07; height: 0.45", material: skin, position: "0.08 0.22 0" }, d);
    ent({ geometry: "primitive: sphere; radius: 0.15", material: skin, position: "0 1.27 0" }, d);
    ent({ geometry: "primitive: box; width: 0.12; height: 0.04; depth: 0.05", material: "color: #222", position: "0 1.29 0.14" }, d);
    ent({ geometry: "primitive: cylinder; radius: 0.05; height: 0.55", material: skin, position: "-0.24 1.25 0", rotation: "0 0 -15" }, d);
    ent({ geometry: "primitive: cylinder; radius: 0.05; height: 0.55", material: skin, position: "0.24 1.25 0", rotation: "0 0 15" }, d);
    ent({ geometry: "primitive: box; width: 0.35; height: 0.18; depth: 0.25", material: "color: #8B5A3C", position: "0 0.62 0.2" }, d); // الدّيين (سلة المحار)
    return d;
  }

  /* ---- البيئة: قاع البحر ---- */
  ent({ geometry: "primitive: circle; radius: 40", material: "color: #d9c08a; roughness: 1", rotation: "-90 0 0" });
  ent({ geometry: "primitive: plane; width: 80; height: 80", material: "color: #7fd3f0; opacity: 0.35; transparent: true; side: double", rotation: "90 0 0", position: "0 10 0" });
  for (var i = 0; i < 26; i++) {
    var a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 14, px = Math.cos(a) * r, pz = Math.sin(a) * r;
    if (i % 3 === 0) ent({ geometry: "primitive: dodecahedron; radius: " + (0.3 + Math.random() * 0.8), material: "color: #7d8a91; roughness: 1", position: px + " 0.2 " + pz });
    else if (i % 3 === 1) ent({ geometry: "primitive: cone; radiusBottom: 0.25; radiusTop: 0.05; height: " + (0.8 + Math.random() * 1.4), material: "color: " + ["#EF6A4C", "#F2B33D", "#e85d9a", "#9b6be8"][i % 4], position: px + " 0.6 " + pz });
    else { ent({ geometry: "primitive: sphere; radius: 0.25; phiLength: 180", material: "color: #a89b8b; side: double", position: px + " 0.05 " + pz, rotation: "-90 0 0" }); ent({ geometry: "primitive: sphere; radius: 0.07", material: "color: #f7f5f0; metalness: 0.3; roughness: 0.2; emissive: #ffffff; emissiveIntensity: 0.25", position: px + " 0.12 " + pz }); }
  }
  for (i = 0; i < 6; i++) { var ang = i * 60 + 20; ent({ geometry: "primitive: cylinder; radius: 1.2; height: 12; openEnded: true", material: "color: #bfefff; opacity: 0.07; transparent: true; side: double", position: (Math.cos(ang) * 9) + " 5 " + (Math.sin(ang) * 9), rotation: "0 0 12" }); }
  for (i = 0; i < 30; i++) {
    var bx = (Math.random() - 0.5) * 16, bz = (Math.random() - 0.5) * 16, dur = 5000 + Math.random() * 6000;
    ent({ geometry: "primitive: sphere; radius: " + (0.03 + Math.random() * 0.05), material: "color: #e8fbff; opacity: 0.6; transparent: true", position: bx + " 0.2 " + bz,
      animation: "property: position; to: " + bx + " 9.5 " + bz + "; dur: " + dur + "; loop: true; easing: linear; delay: " + Math.round(Math.random() * 4000) });
  }
  var school = ent({ animation: "property: rotation; to: 0 360 0; loop: true; dur: 24000; easing: linear" });
  for (i = 0; i < 7; i++) { var f = ent({ position: (6.5 + (i % 3) * 0.4) + " " + (2.5 + (i % 4) * 0.35) + " " + (i * 0.5 - 1.5), rotation: "0 180 0" }, school);
    ent({ geometry: "primitive: sphere; radius: 0.16", scale: "1.8 1 0.6", material: "color: #F2B33D" }, f); ent({ geometry: "primitive: cone; radiusBottom: 0.12; radiusTop: 0; height: 0.2", rotation: "0 0 90", position: "0.33 0 0", material: "color: #F2B33D" }, f); }
  // السفينة فوق السطح
  ent({ geometry: "primitive: box; width: 7; height: 0.6; depth: 2", material: "color: #6B4129", position: "0 9.75 0" });
  var hello = label(null, "0 0.75 -1.6", "انظر حولك 360°|المحطات أمامك ويمينك ويسارك وخلفك", 1.4, 0.36, { bg: "#0B3C5DCC" });
  scene.addEventListener("click", function () { hello.object3D.visible = false; });

  /* ---- المحطات ---- */
  var ST = [{ pos: "0 0 -3.6", rot: "0 0 0", yaw: 0 }, { pos: "3.6 0 0", rot: "0 -90 0", yaw: -Math.PI / 2 }, { pos: "-3.6 0 0", rot: "0 90 0", yaw: Math.PI / 2 }, { pos: "0 0 3.6", rot: "0 180 0", yaw: Math.PI }];
  var did = [false, false, false, false];
  function station(k, title) { var g = ent({ position: ST[k].pos, rotation: ST[k].rot }); label(g, "0 4.3 0", title, 2.4, 0.5, { bg: "#F2B33D", fg: "#0B3C5D" }); return g; }
  function mark(k) { if (!did[k]) { did[k] = true; renderLog(); } }

  // 1) حجر الغوص
  var s0 = station(0, "1 • حجر الغوص"), dv0 = diver(s0), r0 = rope(s0), stone0 = ent({ geometry: "primitive: dodecahedron; radius: 0.2", material: "color: #6d6d6d", position: "0 -0.15 0" }, dv0);
  var g0 = arrow(dv0, "#F2B33D", -1); g0.object3D.position.set(0.45, 0.8, 0); var g0l = label(dv0, "1.15 0.35 0", "سحب الجاذبية ↓", 1.3, 0.36, { bg: "#F2B33DDD", fg: "#0B3C5D" });
  var t0 = label(s0, "-1.6 1.5 0.4", "اضغط «أفلت الحجر»|ولاحظ الغوّاص", 1.7, 0.62, { bg: "#0B3C5DDD" });
  var y0 = 2.6, v0 = 0, fall0 = false;
  button(s0, "1.6 1.5 0.5", "⬇ أفلت الحجر", function () { if (y0 > 0.2) { fall0 = true; setLabel(t0, "الغوّاص ينزل…|ما القوة التي تسحبه؟"); Nak.sfx("splash"); } });
  button(s0, "1.6 0.9 0.5", "↺ أعد", function () { y0 = 2.6; v0 = 0; fall0 = false; setLabel(t0, "اضغط «أفلت الحجر»|ولاحظ الغوّاص"); }, "#1B7F8C");

  // 2) أثقل أم أخف؟
  var s1 = station(1, "2 • أثقل أم أخف؟");
  ent({ geometry: "primitive: box; width: 2.6; height: 0.1; depth: 0.5", material: "color: #8B5A3C", position: "0 2.85 0" }, s1);
  var sm = ent({ geometry: "primitive: dodecahedron; radius: 0.14", material: "color: #888" }, s1), bg = ent({ geometry: "primitive: dodecahedron; radius: 0.34", material: "color: #666" }, s1);
  var asm = arrow(sm, "#F2B33D", -1), abg = arrow(bg, "#F2B33D", -1); asm.setLen(0.35); abg.setLen(0.9);
  label(sm, "0 0.45 0", "حجر صغير", 0.9, 0.26, { bg: "#0B3C5DDD" }); label(bg, "0 0.65 0", "حجر كبير", 0.9, 0.26, { bg: "#0B3C5DDD" });
  var t1 = label(s1, "0 1.3 0.6", "طول السهم = مقدار سحب الجاذبية (الوزن)", 2.6, 0.42, { bg: "#0B3C5DDD" });
  var ys = 3.05, yb = 3.25, falling1 = false;
  function place1() { sm.object3D.position.set(-0.8, ys, 0); bg.object3D.position.set(0.8, yb, 0); }
  place1();
  button(s1, "-0.75 0.65 0.6", "⬇ أسقط الحجرين", function () { falling1 = true; Nak.sfx("splash"); });
  button(s1, "0.75 0.65 0.6", "↺ أعد", function () { ys = 3.05; yb = 3.25; falling1 = false; place1(); setLabel(t1, "طول السهم = مقدار سحب الجاذبية (الوزن)"); }, "#1B7F8C");

  // 3) شدّ السيب
  var s2 = station(2, "3 • شدّ السيب"), dv2 = diver(s2), r2 = rope(s2);
  var up = arrow(dv2, "#6FD3E0", 1); up.object3D.position.set(-0.45, 1.45, 0); var dn = arrow(dv2, "#F2B33D", -1); dn.object3D.position.set(0.45, 0.6, 0);
  label(dv2, "-1.3 1.95 0", "شدّ السيب ↑", 1.2, 0.36, { bg: "#6FD3E0DD", fg: "#0B3C5D" }); label(dv2, "1.25 0.15 0", "الجاذبية ↓", 1.1, 0.36, { bg: "#F2B33DDD", fg: "#0B3C5D" });
  var t2 = label(s2, "-1.8 1.35 0.5", "", 1.7, 0.8, { bg: "#0B3C5DDD" });
  var W = 3, P = 1, y2 = 0.15;
  button(s2, "1.7 1.75 0.5", "➕ زد الشدّ", function () { P = Math.min(6, P + 1); mark2(); });
  button(s2, "1.7 1.25 0.5", "➖ قلّل الشدّ", function () { P = Math.max(0, P - 1); mark2(); }, "#1B7F8C");
  var seen2 = {}; function mark2() { seen2[P > W ? "u" : P < W ? "d" : "e"] = 1; }

  // 4) غوصة على القمر
  var s3 = station(3, "4 • غوصة على القمر");
  [-1.0, 1.0].forEach(function (x, k) {
    ent({ geometry: "primitive: cylinder; radius: 0.32; height: 3; openEnded: true", material: "color: #ffffff; opacity: 0.18; transparent: true; side: double", position: x + " 1.8 0" }, s3);
    ent({ geometry: "primitive: cylinder; radius: 0.4; height: 0.1", material: "color: #8B5A3C", position: x + " 0.3 0" }, s3);
    label(s3, x + " 3.55 0", k ? "على القمر" : "على الأرض", 0.95, 0.32, { bg: k ? "#9aa5abDD" : "#1B7F8CDD" });
  });
  var pE = ent({ geometry: "primitive: sphere; radius: 0.1", material: "color: #f7f5f0; emissive: #ffffff; emissiveIntensity: 0.4" }, s3);
  var pM = ent({ geometry: "primitive: sphere; radius: 0.1", material: "color: #f7f5f0; emissive: #ffffff; emissiveIntensity: 0.4" }, s3);
  var t3 = label(s3, "0 1.05 0.7", "أنبوبان بلا ماء: أسقط اللؤلؤتين معًا", 2.4, 0.4, { bg: "#0B3C5DDD" });
  var yE = 3.2, yM = 3.2, vE = 0, vM = 0, tt = 0, drop3 = false, tE = 0, tM = 0;
  function place3() { pE.object3D.position.set(-1.0, yE, 0); pM.object3D.position.set(1.0, yM, 0); } place3();
  button(s3, "-0.7 0.4 0.7", "⬇ أسقط اللؤلؤتين", function () { yE = yM = 3.2; vE = vM = 0; tt = 0; tE = tM = 0; drop3 = true; setLabel(t3, "راقب: أيّ لؤلؤة تصل أولًا؟"); });
  button(s3, "0.7 0.4 0.7", "↺ أعد", function () { yE = yM = 3.2; drop3 = false; place3(); setLabel(t3, "أنبوبان بلا ماء: أسقط اللؤلؤتين معًا"); }, "#1B7F8C");

  /* ---- حلقة المحاكاة ---- */
  var last = performance.now();
  AFRAME.registerComponent("dive-loop", {
    tick: function () {
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      // 1
      if (fall0) { v0 = Math.min(1.8, v0 + 3 * dt); y0 -= v0 * dt; if (y0 <= 0.2) { y0 = 0.2; fall0 = false; setLabel(t0, "وصل إلى القاع!|سجّل: ما القوة التي سحبته؟"); mark(0); Nak.sfx("ok"); } }
      dv0.object3D.position.set(0, y0, 0); setRope(r0, 0, y0 + 1.3, 9.5); g0.object3D.visible = fall0 || y0 < 0.3; g0l.object3D.visible = g0.object3D.visible;
      // 2
      if (falling1) {
        if (ys > 0.15) ys = Math.max(0.15, ys - 0.7 * dt); if (yb > 0.35) yb = Math.max(0.35, yb - 1.4 * dt); place1();
        if (yb <= 0.35 && ys <= 0.15) { falling1 = false; setLabel(t1, "الكبير وصل أولًا، وسهمه أطول: وزنه أكبر"); mark(1); Nak.sfx("ok"); }
      }
      // 3
      var net = P - W; y2 = Math.max(0.15, Math.min(5.2, y2 + net * 0.35 * dt));
      dv2.object3D.position.set(0, y2, 0); setRope(r2, 0, y2 + 1.3, 9.5); up.setLen(P * 0.3); dn.setLen(W * 0.3);
      var st = net === 0 ? "متوازنتان ⚖️|الغوّاص ثابت" : net > 0 ? (y2 >= 5.2 ? "وصل إلى السطح|الشدّ أكبر ↑" : "غير متوازنتين|يصعد نحو القوة الأكبر ↑") : (y2 <= 0.15 ? "على القاع|الجاذبية أكبر ↓" : "غير متوازنتين|ينزل نحو القوة الأكبر ↓");
      if (t2._st !== st) { t2._st = st; setLabel(t2, "الشدّ " + P + " • الجاذبية " + W + "|" + st); }
      if (seen2.e && (seen2.u || seen2.d)) mark(2);
      // 4
      if (drop3) {
        tt += dt / 1.5;
        if (yE > 0.45) { vE += 9.8 * dt / 1.5; yE -= vE * dt / 1.5 * 1; if (yE <= 0.45) { yE = 0.45; tE = tt; } }
        if (yM > 0.45) { vM += 1.62 * dt / 1.5; yM -= vM * dt / 1.5; if (yM <= 0.45) { yM = 0.45; tM = tt; } }
        place3();
        if (yE <= 0.45 && yM <= 0.45) { drop3 = false; setLabel(t3, "الأرض: " + tE.toFixed(1) + " ث • القمر: " + tM.toFixed(1) + " ث"); mark(3); Nak.sfx("ok"); }
      }
    }
  });
  scene.setAttribute("dive-loop", "");

  /* ---- النظارة: تفعيل مؤشر النظر ---- */
  var gaze = document.getElementById("gaze");
  scene.addEventListener("enter-vr", function () { gaze.setAttribute("raycaster", "enabled", true); gaze.setAttribute("visible", true); });
  scene.addEventListener("exit-vr", function () { gaze.setAttribute("raycaster", "enabled", false); gaze.setAttribute("visible", false); });

  /* ---- أزرار الانتقال إلى محطة ---- */
  function face(k) {
    var lc = document.getElementById("cam").components["look-controls"]; if (!lc) return;
    lc.yawObject.rotation.y = ST[k].yaw; lc.pitchObject.rotation.x = 0.05;
  }
  Array.prototype.forEach.call(document.querySelectorAll("#goto button"), function (b) { b.onclick = function () { face(+b.getAttribute("data-s")); tab = +b.getAttribute("data-s"); renderLog(); }; });

  /* ---- سجلّ الغوّاص ---- */
  var Q = [
    { q: "ما القوة التي سحبت الغوّاص إلى القاع؟", o: ["الجاذبية: قوة سحب نحو الأرض لا تحتاج إلى أن تلمس الجسم", "دفع الماء للغوّاص إلى الأسفل", "لا توجد قوة؛ الأجسام تنزل وحدها"], a: 0,
      fb: ["صحيح! الجاذبية تسحب الأجسام نحو مركز الأرض دون تلامس، ولهذا ربط الغوّاص الحجر ليزيد سحبها له فينزل أسرع.", "الماء لا يدفع الغوّاص إلى الأسفل؛ بل يقاوم حركته. ابحث عن القوة التي يمثلها السهم الأصفر.", "الجسم لا يغيّر حركته دون قوة؛ لاحظ السهم الأصفر أثناء النزول."] },
    { q: "لماذا سهم الحجر الكبير أطول من سهم الحجر الصغير؟", o: ["لأن الجاذبية تسحبه بقوة أكبر؛ أي أن وزنه أكبر", "لأنه أقرب إلى القاع", "لأن الماء يدفعه إلى الأسفل أكثر"], a: 0,
      fb: ["أحسنت! الوزن هو مقدار سحب الجاذبية للجسم، والجسم الأثقل يُسحب بقوة أكبر.", "كان الحجران على اللوح نفسه في البداية؛ قارن حجميهما لا مكانيهما.", "السهم الأصفر يمثل الجاذبية لا الماء."] },
    { q: "متى يبقى الغوّاص ثابتًا في الماء؟", o: ["عندما يتساوى شدّ السيب إلى الأعلى مع سحب الجاذبية إلى الأسفل", "عندما يكون شدّ السيب أكبر من الجاذبية", "عندما يترك السيب الحبل"], a: 0,
      fb: ["ممتاز! قوتان متساويتان ومتعاكستان = قوى متوازنة، فلا تتغير حالة الغوّاص الحركية. وإذا اختلفتا تحرك نحو القوة الأكبر.", "عندما يكون الشدّ أكبر تصبح القوى غير متوازنة فيصعد الغوّاص. جرّب الزرين ولاحظ.", "إذا ترك السيب الحبل بقيت الجاذبية وحدها، فينزل الغوّاص."] },
    { q: "أين سقطت اللؤلؤة أبطأ؟ ولماذا؟", o: ["على القمر، لأن جاذبية القمر أضعف من جاذبية الأرض", "على الأرض، لأن جاذبيتها أضعف", "سقطتا في الزمن نفسه، لأن اللؤلؤتين متماثلتان"], a: 0,
      fb: ["رائع! جاذبية القمر أضعف (نحو سدس جاذبية الأرض)، فتسحب اللؤلؤة بقوة أقل وتسقط أبطأ. ولهذا يكون وزن الأشياء على القمر أقل.", "انظر إلى زمني السقوط على اللوحة: أيهما أكبر؟", "اللؤلؤتان متماثلتان فعلًا، لكن المكان مختلف؛ قارن الزمنين."] }
  ];
  var ans = Nak.get("p3_log", [null, null, null, null]), tab = 0;
  function renderLog() {
    var L = document.getElementById("log"), k = tab, q = Q[k], all = ans.every(function (x) { return x === 0; });
    var h = "<h2>📓 سجلّ الغوّاص</h2><div class=\"tabs\">" + Q.map(function (_, i) { return '<button data-t="' + i + '" class="' + (i === k ? "on " : "") + (ans[i] === 0 ? "ok" : "") + '">المحطة ' + (i + 1) + "</button>"; }).join("") + "</div>";
    if (!did[k] && ans[k] !== 0) h += '<p class="warn" style="margin-top:12px">🔬 أجرِ تجربة المحطة ' + (k + 1) + " أولًا داخل المشهد" + (k === 2 ? " (اجعل الغوّاص ثابتًا، ثم اجعله يتحرك)" : "") + '، ثم عُد إلى هنا. <button class="btn ghost" id="face">انظر إلى المحطة</button></p>';
    else {
      h += "<h3>" + q.q + '</h3><div class="opts">' + q.o.map(function (o, i) { return '<button class="opt' + (ans[k] === i ? (i === q.a ? " right" : " wrong") : "") + '" data-o="' + i + '"><span class="k">' + ["أ", "ب", "ج"][i] + "</span><span>" + o + "</span></button>"; }).join("") + "</div>";
      if (ans[k] !== null) h += '<div class="fb show ' + (ans[k] === q.a ? "ok" : "no") + '">' + q.fb[ans[k]] + "</div>";
    }
    if (all) h += '<div class="note" style="margin-top:14px"><b>🏅 استنتاجاتك:</b> الجاذبية قوة سحب نحو الأرض • الوزن مقدار سحبها • القوى المتوازنة لا تغيّر الحركة، وغير المتوازنة تحرّك الجسم نحو القوة الأكبر • جاذبية القمر أضعف.</div><div class="row" style="margin-top:10px"><a class="btn coral" href="quiz.html">انتقل إلى تقييم المسار ←</a><a class="btn ghost" href="../goal/index.html">ميدان القوى (الهدف)</a></div>';
    L.innerHTML = h;
    Array.prototype.forEach.call(L.querySelectorAll("[data-t]"), function (b) { b.onclick = function () { tab = +b.getAttribute("data-t"); renderLog(); }; });
    var fb = document.getElementById("face"); if (fb) fb.onclick = function () { face(k); document.querySelector(".vrbox").scrollIntoView({ behavior: "smooth" }); };
    Array.prototype.forEach.call(L.querySelectorAll("[data-o]"), function (b) {
      b.onclick = function () {
        var i = +b.getAttribute("data-o"), was = ans[k]; ans[k] = i; Nak.set("p3_log", ans);
        if (i === q.a) { Nak.sfx("win"); if (was !== 0) Nak.addPearls(2); } else Nak.sfx("bad");
        renderLog();
      };
    });
    Array.prototype.forEach.call(document.querySelectorAll("#goto button"), function (b, i) { b.classList.toggle("ok", ans[i] === 0); });
  }
  renderLog();
  window.__dive = { did: did, face: face, press: function (k, idx) { var bs = [s0, s1, s2, s3][k].querySelectorAll(".clickable"); bs[idx].emit("click"); } };
})();
