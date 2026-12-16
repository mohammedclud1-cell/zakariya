/* ميدان القوى المعزّز – نموذج الميدان، المواقف الأربعة، التحليل (ادّعاء – دليل – تفسير)، والتحقق بالتجربة */
(function () {
  "use strict";
  var THREE = AFRAME.THREE, scene = document.querySelector("a-scene");
  var MODE = window.FIELD_MODE || "ar";

  /* ===== بيانات المواقف ===== */
  var DIRS = { lh: [-1, 0], mk: [1, 0], dk: [0, -1], sea: [0, 1] };
  var DNAME = { lh: "نحو المنارة", mk: "نحو السوق", dk: "نحو الرصيف", sea: "نحو البحر المفتوح" };
  var TNAME = { push: "دفع", pull: "سحب" }, MNAME = { s: "صغيرة", l: "كبيرة" };
  var ENAME = { start: "تبدأ الحركة", fast: "تسرع", stop: "تبطئ وتتوقف", turn: "تغيّر اتجاهها" };
  var EV = { e4: "ظهرت اللآلئ بعد أن كانت السفينة ساكنة في مكانها", e1: "تباعدت المسافات بين اللآلئ (السرعة تزداد)", e2: "تقاربت المسافات بين اللآلئ حتى توقفت السفينة", e3: "انعطف خطّ اللآلئ ولم يبقَ مستقيمًا" };
  var MAG = { s: 0.3, l: 1.0 };
  var SITS = [
    { title: "الموقف 1: بداية الرحلة", agent: "بحّار يقف على صخرة المنارة ويمسك حبلًا مربوطًا بمقدّمة السفينة.", start: [1.0, 0], v0: [0, 0], t0: 0.5, dur: 1.8, ag: "ropeLH",
      ans: { type: "pull", dir: "lh", mag: "s", eff: "start", ev: "e4" },
      why: { type: "البحّار أمام السفينة ويشدّها بالحبل نحوه: هذا <b>سحب</b>.", dir: "الحبل يشدّ السفينة <b>نحو المنارة</b>، وفي هذا الاتجاه تحركت.", mag: "زادت السرعة ببطء وتباعدت اللآلئ قليلًا: قوة <b>صغيرة</b>.", eff: "كانت السفينة ساكنة ثم تحركت: القوة <b>بدأت الحركة</b>.", ev: "دليل بدء الحركة: ظهور اللآلئ بعد أن كانت السفينة ساكنة." } },
    { title: "الموقف 2: ريح من جهة السوق", agent: "هبّة ريح قوية تأتي من جهة السوق وتضرب الشراع من الخلف.", start: [1.35, 0], v0: [-0.22, 0], t0: 0.7, dur: 0.9, ag: "wind",
      ans: { type: "push", dir: "lh", mag: "l", eff: "fast", ev: "e1" },
      why: { type: "الريح تضرب الشراع وتُبعد السفينة عن مصدرها: هذا <b>دفع</b>.", dir: "جاءت الريح من جهة السوق، فدفعت السفينة <b>نحو المنارة</b>، في اتجاه حركتها.", mag: "تباعدت اللآلئ بسرعة كبيرة في زمن قصير: قوة <b>كبيرة</b>.", eff: "القوة في اتجاه الحركة جعلت السفينة <b>تسرع</b>.", ev: "دليل زيادة السرعة: تباعد المسافات بين اللآلئ." } },
    { title: "الموقف 3: الوصول إلى الطوف", agent: "بحّار على طوف خشبي أمام السفينة يضع عصا طويلة (المِردي) على مقدّمتها.", start: [1.4, 0], v0: [-0.75, 0], t0: 0.9, dur: 3, ag: "pole",
      ans: { type: "push", dir: "mk", mag: "l", eff: "stop", ev: "e2" },
      why: { type: "البحّار يضع العصا على مقدّمة السفينة ويُبعدها عنه: هذا <b>دفع</b>.", dir: "العصا تدفع السفينة <b>نحو السوق</b>، أي عكس اتجاه حركتها.", mag: "توقفت السفينة خلال مسافة قصيرة جدًا: قوة <b>كبيرة</b>.", eff: "القوة المعاكسة لاتجاه الحركة جعلت السفينة <b>تبطئ وتتوقف</b>.", ev: "دليل التباطؤ: تقارب المسافات بين اللآلئ حتى التوقف." } },
    { title: "الموقف 4: نحو الرصيف", agent: "بحّار على الرصيف يرمي حبلًا إلى جانب السفينة ويشدّه نحوه.", start: [1.35, 0.15], v0: [-0.5, 0], t0: 0.7, dur: 1.6, ag: "ropeDK",
      ans: { type: "pull", dir: "dk", mag: "s", eff: "turn", ev: "e3" },
      why: { type: "البحّار يشدّ الحبل نحوه: هذا <b>سحب</b>.", dir: "الرصيف خلف السفينة، والحبل يشدّها <b>نحو الرصيف</b>.", mag: "انعطفت السفينة انعطافًا خفيفًا تدريجيًا: قوة <b>صغيرة</b>.", eff: "قوة جانبية على السفينة جعلتها <b>تغيّر اتجاهها</b>.", ev: "دليل تغيّر الاتجاه: انعطاف خط اللآلئ." } }
  ];

  /* ===== أدوات بناء ===== */
  var field = document.getElementById("field");
  function ent(attrs, parent) { var e = document.createElement("a-entity"); for (var k in attrs) e.setAttribute(k, attrs[k]); (parent || field).appendChild(e); return e; }
  function mat(c, extra) { return "color: " + c + "; roughness: 0.8" + (extra || ""); }
  function flatLabel(pos, text, w, h, bg, fg) { return ent({ position: pos, rotation: "-90 0 0", "ar-label": "text: " + text + "; w: " + w + "; h: " + h + "; bg: " + (bg || "#0B3C5DE6") + "; fg: " + (fg || "#fff") }); }

  // الماء والرصيف والمعالم
  ent({ geometry: "primitive: box; width: 3.4; height: 0.04; depth: 1.7", material: mat("#58B9C4", "; opacity: 0.92; transparent: true"), position: "0 0 0" });
  ent({ geometry: "primitive: box; width: 3.4; height: 0.1; depth: 0.3", material: mat("#8B5A3C"), position: "0 0.03 -0.98" });
  for (var i = -1.5; i <= 1.5; i += 0.5) ent({ geometry: "primitive: cylinder; radius: 0.03; height: 0.18", material: mat("#6B4129"), position: i + " 0.02 -0.83" });
  ent({ geometry: "primitive: cylinder; radius: 0.32; height: 0.1", material: mat("#9AA5AB"), position: "-1.85 0.02 0" });
  var lh = ent({ position: "-1.9 0.06 0" });
  ent({ geometry: "primitive: cone; radiusTop: 0.09; radiusBottom: 0.13; height: 0.7", material: mat("#ffffff"), position: "0 0.35 0" }, lh);
  ent({ geometry: "primitive: cylinder; radius: 0.12; height: 0.09", material: mat("#EF6A4C"), position: "0 0.25 0" }, lh);
  ent({ geometry: "primitive: cylinder; radius: 0.105; height: 0.08", material: mat("#EF6A4C"), position: "0 0.5 0" }, lh);
  ent({ geometry: "primitive: cylinder; radius: 0.1; height: 0.1", material: mat("#F2B33D", "; emissive: #F2B33D; emissiveIntensity: 0.6"), position: "0 0.75 0" }, lh);
  ent({ geometry: "primitive: cone; radiusBottom: 0.13; radiusTop: 0; height: 0.12", material: mat("#0B3C5D"), position: "0 0.86 0" }, lh);
  var mk = ent({ position: "1.95 0.02 0" });
  ent({ geometry: "primitive: box; width: 0.36; height: 0.32; depth: 0.5", material: mat("#F2E3C6"), position: "0 0.16 0" }, mk);
  ent({ geometry: "primitive: box; width: 0.42; height: 0.05; depth: 0.56", material: mat("#E8CF9E"), position: "0 0.34 0" }, mk);
  ent({ geometry: "primitive: box; width: 0.02; height: 0.12; depth: 0.1", material: mat("#8B5A3C"), position: "-0.18 0.08 0" }, mk);
  flatLabel("-1.9 0.07 0.5", "المنارة", 0.6, 0.18); flatLabel("1.95 0.07 0.45", "السوق", 0.55, 0.18);
  flatLabel("0 0.1 -0.98", "الرصيف", 0.6, 0.16, "#6B4129E6"); flatLabel("0 0.05 0.72", "البحر المفتوح", 0.8, 0.16, "#1B7F8CE6");

  // السفينة
  function makeBoat(ghost) {
    var g = ent({ position: "0 0.05 0" }), op = ghost ? "; opacity: 0.55; transparent: true" : "";
    var hull = ghost ? "#F2B33D" : "#8B5A3C";
    ent({ geometry: "primitive: box; width: 0.42; height: 0.09; depth: 0.17", material: mat(hull, op), position: "0.02 0.04 0" }, g);
    ent({ geometry: "primitive: cone; radiusBottom: 0.085; radiusTop: 0.005; height: 0.16", material: mat(hull, op), position: "-0.26 0.045 0", rotation: "0 0 90" }, g);
    ent({ geometry: "primitive: cylinder; radius: 0.01; height: 0.42", material: mat("#6B4129", op), position: "0 0.29 0" }, g);
    ent({ geometry: "primitive: triangle; vertexA: -0.01 0.5 0; vertexB: 0.2 0.12 0; vertexC: -0.2 0.12 0", material: "color: " + (ghost ? "#FFE7A8" : "#FFF9EF") + "; side: double" + op }, g);
    return g;
  }
  var boat = makeBoat(false), ghost = makeBoat(true); ghost.object3D.visible = false;

  // الفاعلون
  function sailor(pos, color) {
    var s = ent({ position: pos });
    ent({ geometry: "primitive: cylinder; radius: 0.045; height: 0.18", material: mat(color || "#1B7F8C"), position: "0 0.13 0" }, s);
    ent({ geometry: "primitive: sphere; radius: 0.045", material: mat("#C68B59"), position: "0 0.27 0" }, s);
    ent({ geometry: "primitive: cylinder; radius: 0.048; height: 0.02", material: mat("#ffffff"), position: "0 0.31 0" }, s);
    return s;
  }
  var A = {
    ropeLH: { el: sailor("-1.6 0.07 0", "#EF6A4C"), hand: [-1.56, 0.17, 0] },
    ropeDK: { el: sailor("0.15 0.08 -0.92", "#EF6A4C"), hand: [0.15, 0.18, -0.88] },
    pole: { el: ent({ position: "0.12 0.02 0" }), hand: [0.18, 0.15, 0] },
    wind: { el: ent({ position: "2.0 0.35 0" }) }
  };
  ent({ geometry: "primitive: box; width: 0.3; height: 0.04; depth: 0.3", material: mat("#a2774f") }, A.pole.el);
  var poleSailor = sailor("0 0.02 0", "#1B7F8C"); A.pole.el.appendChild(poleSailor);
  var poleStick = ent({ geometry: "primitive: cylinder; radius: 0.008; height: 0.34", material: mat("#6B4129"), position: "0.2 0.15 0", rotation: "0 0 80" }, A.pole.el);
  var puffs = [];
  for (i = 0; i < 4; i++) puffs.push(ent({ geometry: "primitive: sphere; radius: " + (0.08 + i * 0.02), material: "color: #ffffff; opacity: 0.75; transparent: true", position: (0.05 * i) + " " + (0.05 * (i % 2)) + " " + (0.08 * i - 0.12) }, A.wind.el));
  var gusts = []; for (i = 0; i < 3; i++) gusts.push(ent({ geometry: "primitive: cone; radiusBottom: 0.04; radiusTop: 0; height: 0.12", material: "color: #ffffff; opacity: 0.85; transparent: true", rotation: "0 0 90", visible: "false" }));
  function showAgents(key) { Object.keys(A).forEach(function (k) { A[k].el.object3D.visible = k === key; }); }

  // حبل (خط) وسهم قوة
  var ropeGeo = new THREE.BufferGeometry(); ropeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  var ropeLine = new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: 0x6B4129 })); var ropeEl = ent({}); ropeEl.setObject3D("rope", ropeLine); ropeLine.visible = false;
  function setRope(a, b) { var p = ropeGeo.attributes.position.array; p[0] = a[0]; p[1] = a[1]; p[2] = a[2]; p[3] = b[0]; p[4] = b[1]; p[5] = b[2]; ropeGeo.attributes.position.needsUpdate = true; ropeGeo.computeBoundingSphere(); }
  function forceArrow(color) {
    var g = ent({}); var sh = ent({ geometry: "primitive: cylinder; radius: 0.018; height: 1", material: "color: " + color + "; emissive: " + color + "; emissiveIntensity: 0.5", rotation: "0 0 90" }, g);
    var hd = ent({ geometry: "primitive: cone; radiusBottom: 0.05; radiusTop: 0; height: 0.1", material: "color: " + color + "; emissive: " + color + "; emissiveIntensity: 0.5", rotation: "0 0 -90" }, g);
    g.set = function (x, z, dir, L) {
      g.object3D.visible = true; var ang = Math.atan2(-dir[1], dir[0]);
      g.object3D.position.set(x, 0.42, z); g.object3D.rotation.set(0, ang, 0);
      sh.object3D.scale.set(1, L, 1); sh.object3D.position.set(L / 2, 0, 0); hd.object3D.position.set(L + 0.05, 0, 0);
    };
    g.object3D.visible = false; return g;
  }
  var trueArrow = forceArrow("#EF6A4C"), ghostArrow = forceArrow("#F2B33D");

  // آثار اللآلئ
  var trailRoot = ent({}), pearlGeo = new THREE.SphereGeometry(0.03, 12, 10);
  var matW = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, emissive: 0x444444, roughness: 0.3 }), matG = new THREE.MeshStandardMaterial({ color: 0xF2B33D, emissive: 0x553300, roughness: 0.3 });
  function dropPearl(x, z, g) { var m = new THREE.Mesh(pearlGeo, g ? matG : matW); m.position.set(x, g ? 0.06 : 0.04, z + (g ? 0.06 : 0)); trailRoot.object3D.add(m); }
  function clearTrail() { while (trailRoot.object3D.children.length) trailRoot.object3D.remove(trailRoot.object3D.children[0]); }

  /* ===== المحاكاة ===== */
  function makeRun(sit, F) { // F = {dir:[x,z], mag, type}
    return { x: sit.start[0], z: sit.start[1], vx: sit.v0[0], vz: sit.v0[1], t: 0, F: F, sit: sit, on: false, ended: false, nextDrop: 0, stopped: false };
  }
  function stepRun(r, dt) {
    var s = r.sit, fx = 0, fz = 0;
    r.on = r.t >= s.t0 && r.t < s.t0 + s.dur && !r.stopped;
    if (r.on) {
      fx = r.F.dir[0] * r.F.mag; fz = r.F.dir[1] * r.F.mag;
      var dot = fx * r.vx + fz * r.vz, sp = Math.hypot(r.vx, r.vz);
      if (dot < 0 && sp > 0) { // قوة معاكسة للحركة: تُبطئ حتى التوقف دون أن تعكس الاتجاه
        var apar = dot / sp, ux = r.vx / sp, uz = r.vz / sp, px = fx - apar * ux, pz = fz - apar * uz, nsp = sp + apar * dt;
        if (nsp <= 0.004) { r.vx = 0; r.vz = 0; r.stopped = true; }
        else { r.vx = ux * nsp + px * dt; r.vz = uz * nsp + pz * dt; }
      } else { r.vx += fx * dt; r.vz += fz * dt; }
    } else { r.vx *= (1 - 0.12 * dt); r.vz *= (1 - 0.12 * dt); }
    r.x += r.vx * dt; r.z += r.vz * dt;
    if (r.x < -1.45) { r.x = -1.45; r.vx = 0; r.vz = 0; } if (r.x > 1.55) { r.x = 1.55; r.vx = 0; }
    if (r.z < -0.62) { r.z = -0.62; r.vz = 0; r.vx *= 0.5; } if (r.z > 0.62) { r.z = 0.62; r.vz = 0; }
    r.t += dt; if (r.t > 4.2) r.ended = true;
  }
  function placeBoat(b, r) {
    b.object3D.position.set(r.x, 0.05, r.z + (b === ghost ? 0.06 : 0));
    var sp = Math.hypot(r.vx, r.vz); if (sp > 0.02) { var target = Math.atan2(r.vz, -r.vx); var cur = b.object3D.rotation.y; var d = target - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; b.object3D.rotation.y = cur + d * 0.2; }
  }

  var cur = 0, runA = null, runB = null, playing = false;
  function trueForce(s) { return { dir: DIRS[s.ans.dir], mag: MAG[s.ans.mag], type: s.ans.type }; }
  function resetScene(s) {
    clearTrail(); showAgents(s.ag); ghost.object3D.visible = false; trueArrow.object3D.visible = false; ghostArrow.object3D.visible = false; ropeLine.visible = false;
    var r = makeRun(s, trueForce(s)); boat.object3D.rotation.y = Math.atan2(s.v0[1], (-s.v0[0]) || 1); placeBoat(boat, r);
    if (s.ag === "pole") A.pole.el.object3D.position.set(0.12, 0.02, 0);
    gusts.forEach(function (g) { g.object3D.visible = false; });
  }
  function play(withGhost, ghostForce, revealTrue) {
    var s = SITS[cur]; resetScene(s); runA = makeRun(s, trueForce(s)); runB = withGhost ? makeRun(s, ghostForce) : null;
    if (runB) { ghost.object3D.visible = true; ghost.object3D.rotation.y = boat.object3D.rotation.y; }
    playing = true; runA.reveal = revealTrue; Nak.sfx("splash");
  }
  AFRAME.registerComponent("field-loop", {
    tick: function (time, delta) {
      if (!playing) return; var dt = Math.min(0.05, delta / 1000), s = SITS[cur];
      [runA, runB].forEach(function (r, k) {
        if (!r || r.ended) return; stepRun(r, dt); placeBoat(k ? ghost : boat, r);
        if (r.t >= r.nextDrop && Math.hypot(r.vx, r.vz) > 0.01) { dropPearl(r.x, r.z, !!k); r.nextDrop = r.t + 0.28; }
      });
      // الفاعل
      var bx = runA.x, bz = runA.z;
      if (s.ag === "ropeLH" || s.ag === "ropeDK") {
        ropeLine.visible = runA.on;
        if (runA.on) setRope(A[s.ag].hand, s.ag === "ropeLH" ? [bx - 0.3, 0.1, bz] : [bx, 0.1, bz - 0.08]);
      }
      if (s.ag === "wind") gusts.forEach(function (g, j) {
        g.object3D.visible = runA.on; if (runA.on) { var ph = ((runA.t * 1.6 + j / 3) % 1); g.object3D.position.set(bx + 0.9 - ph * 0.7, 0.3 + j * 0.08, bz - 0.1 + j * 0.1); }
      });
      if (runA.reveal && runA.on) trueArrow.set(bx, bz, runA.F.dir, runA.F.mag * 0.45 + 0.12);
      else trueArrow.object3D.visible = false;
      if (runB && runB.on) ghostArrow.set(runB.x, runB.z + 0.06, runB.F.dir, runB.F.mag * 0.45 + 0.12); else ghostArrow.object3D.visible = false;
      if (runA.ended && (!runB || runB.ended)) { playing = false; ropeLine.visible = false; if (onEnd) { var f = onEnd; onEnd = null; f(); } }
    }
  });
  scene.setAttribute("field-loop", "");
  var onEnd = null;

  /* ===== تتبّع العلامة (الواقع المعزز) ===== */
  var track = document.getElementById("track");
  if (MODE === "ar") {
    var mkEl = document.getElementById("mk"); track.style.display = "block";
    mkEl.addEventListener("markerFound", function () { track.style.display = "none"; });
    mkEl.addEventListener("markerLost", function () { track.style.display = "block"; });
  } else {
    // وضع المعاينة ثلاثية الأبعاد: اسحب لتدوير الميدان
    var spin = document.getElementById("spin"), cam = document.getElementById("cam3d"), drag = null, rotY = 0, tilt = 50;
    function fit() {
      var a = innerWidth / innerHeight, hf = Math.atan(Math.tan(27.5 * Math.PI / 180) * a), R = Math.max(3.8, 2.4 / Math.tan(hf)), e = tilt * Math.PI / 180;
      var open = !document.getElementById("sheet").classList.contains("min"), tz = open ? 0.3 * R : 0;
      cam.setAttribute("position", "0 " + (R * Math.sin(e)) + " " + (tz + R * Math.cos(e))); cam.setAttribute("rotation", -tilt + " 0 0");
    }
    document.getElementById("minbtn").addEventListener("click", function () { setTimeout(fit, 30); });
    fit(); addEventListener("resize", fit);
    var canvasEl = scene.canvas || document.querySelector("a-scene canvas");
    scene.addEventListener("pointerdown", function (e) { drag = [e.clientX, e.clientY]; });
    addEventListener("pointerup", function () { drag = null; });
    addEventListener("pointermove", function (e) { if (!drag) return; rotY += (e.clientX - drag[0]) * 0.4; tilt = Math.max(25, Math.min(80, tilt + (e.clientY - drag[1]) * 0.2)); drag = [e.clientX, e.clientY]; spin.setAttribute("rotation", "0 " + rotY + " 0"); fit(); });
  }

  /* ===== واجهة التحليل ===== */
  var saved = Nak.get("goal_ar", { res: [null, null, null, null], tries: [0, 0, 0, 0] });
  var choice = SITS.map(function () { return { type: null, dir: null, mag: null, eff: null, ev: null, watched: false }; });
  var panel = document.getElementById("panel"), tabs = document.getElementById("tabs");
  document.getElementById("minbtn").onclick = function () { var sh = document.getElementById("sheet"); sh.classList.toggle("min"); this.textContent = sh.classList.contains("min") ? "⬆ كبّر" : "⬇ صغّر"; };
  function score() { return saved.res.filter(function (x) { return x === true; }).length; }
  function renderTabs() {
    tabs.innerHTML = SITS.map(function (s, i) { var r = saved.res[i]; return '<button data-i="' + i + '" class="' + (i === cur ? "on " : "") + (r === true ? "ok" : r === false ? "no" : "") + '">' + (i + 1) + (r === true ? " ✔" : "") + "</button>"; }).join("");
    Array.prototype.forEach.call(tabs.querySelectorAll("button"), function (b) { b.onclick = function () { if (playing) return; cur = +b.getAttribute("data-i"); resetScene(SITS[cur]); render(); }; });
    document.getElementById("score").textContent = score();
  }
  function chips(key, opts, cls) {
    var c = choice[cur];
    return '<div class="chips ' + (cls || "") + '" data-k="' + key + '">' + Object.keys(opts).map(function (k) { return '<button data-v="' + k + '" class="' + (c[key] === k ? "on" : "") + '">' + opts[k] + "</button>"; }).join("") + "</div>";
  }
  function render(result) {
    var s = SITS[cur], c = choice[cur], tries = saved.tries[cur], fin = saved.res[cur] === true || tries >= 2;
    document.getElementById("stitle").textContent = s.title;
    var evOpts = {}; ["e4", "e1", "e2", "e3"].forEach(function (k) { evOpts[k] = EV[k]; });
    var h = '<div class="agent">👀 <b>من يؤثر في السفينة؟</b> ' + s.agent + "</div>" +
      '<div class="row"><button class="btn coral" id="watch" style="min-height:42px;padding:8px 16px">▶ شاهد الموقف</button><small>شاهده أكثر من مرة، وانظر إلى اللآلئ خلف السفينة.</small></div>' +
      '<div class="q"><b>١. نوع القوة (ادّعاء):</b>' + chips("type", TNAME) + "</div>" +
      '<div class="q"><b>٢. اتجاه القوة:</b>' + chips("dir", DNAME) + "</div>" +
      '<div class="q"><b>٣. مقدار القوة:</b>' + chips("mag", MNAME) + "</div>" +
      '<div class="q"><b>٤. أثرها في حركة السفينة:</b>' + chips("eff", ENAME) + "</div>" +
      '<div class="q"><b>🔎 الدليل الذي لاحظته:</b>' + chips("ev", evOpts, "ev") + "</div>" +
      '<div class="row"><button class="btn" id="check" style="min-height:44px">🔬 تحقّق بالتجربة</button><small>المحاولة ' + Math.min(tries + 1, 2) + " من 2</small></div>";
    if (result) h += result;
    if (score() >= 3 || saved.res.every(function (x) { return x !== null; })) h += summary();
    panel.innerHTML = h; renderTabs();
    Array.prototype.forEach.call(panel.querySelectorAll(".chips"), function (box) {
      box.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; c[box.getAttribute("data-k")] = b.getAttribute("data-v"); Nak.sfx("tap"); Array.prototype.forEach.call(box.children, function (x) { x.classList.toggle("on", x === b); }); };
    });
    document.getElementById("watch").onclick = function () { if (playing) return; c.watched = true; play(false, null, false); };
    document.getElementById("check").onclick = check;
  }
  function check() {
    var s = SITS[cur], c = choice[cur];
    if (playing) return;
    if (!c.watched) { Nak.toast("شاهد الموقف أولًا ▶"); return; }
    if (!c.type || !c.dir || !c.mag || !c.eff || !c.ev) { Nak.toast("أكمل التحليل: العناصر الأربعة والدليل."); return; }
    var gF = { dir: DIRS[c.dir], mag: MAG[c.mag], type: c.type };
    onEnd = function () { feedback(); };
    play(true, gF, true);
    document.getElementById("check").disabled = true;
    Nak.toast("قارن: السفينة الحقيقية (بنية) وسفينة تحليلك (ذهبية).");
  }
  function feedback() {
    var s = SITS[cur], c = choice[cur], keys = ["type", "dir", "mag", "eff", "ev"], names = { type: "نوع القوة", dir: "الاتجاه", mag: "المقدار", eff: "الأثر", ev: "الدليل" };
    var ok = keys.map(function (k) { return c[k] === s.ans[k]; }), all = ok.every(Boolean);
    saved.tries[cur]++; if (all) saved.res[cur] = true; else if (saved.tries[cur] >= 2) saved.res[cur] = false;
    Nak.set("goal_ar", saved);
    var h = '<div class="res ' + (all ? "ok" : "no") + '"><b>' + (all ? "✔ تحليل صحيح! تطابقت السفينتان." : "✘ في تحليلك ما يحتاج إلى تصويب؛ لاحظ الفرق بين السفينتين.") + "</b><ul>";
    keys.forEach(function (k, i) {
      if (all || saved.tries[cur] >= 2) h += "<li>" + (ok[i] ? "✅ " : "❌ ") + "<b>" + names[k] + ":</b> " + s.why[k] + "</li>";
      else h += "<li>" + (ok[i] ? "✅ <b>" + names[k] + "</b> صحيح." : "❌ <b>" + names[k] + "</b>: " + hint(k, s) + "</li>");
    });
    h += "</ul>" + (all ? "" : saved.tries[cur] < 2 ? "<small>لديك محاولة ثانية: عدّل العناصر الخاطئة واضغط «تحقّق» مرة أخرى.</small>" : "<small>انتهت المحاولتان؛ اقرأ التفسير ثم انتقل إلى الموقف التالي.</small>");
    if (all || saved.tries[cur] >= 2) { if (all) { Nak.addPearls(saved.tries[cur] === 1 ? 3 : 2); Nak.sfx("win"); } h += cur < 3 ? '<div class="row" style="margin-top:8px"><button class="btn" id="nextSit">الموقف التالي ←</button></div>' : ""; }
    else Nak.sfx("bad");
    h += "</div>";
    render(h);
    var n = document.getElementById("nextSit"); if (n) n.onclick = function () { cur++; resetScene(SITS[cur]); render(); };
  }
  function hint(k, s) {
    return { type: "انظر إلى من يؤثر: هل يُبعد السفينة عنه (دفع) أم يشدّها نحوه (سحب)؟", dir: "القوة تتجه من جهة الفاعل… هل اتجهت السفينة الذهبية مثل البنية؟", mag: "قارن سرعة تغيّر المسافات بين اللآلئ: تغيّر سريع = قوة كبيرة.", eff: "قارن حركة السفينة قبل القوة وبعدها.", ev: "اختر الملاحظة التي رأيتها فعلًا في خط اللآلئ البيضاء." }[k];
  }
  function summary() {
    var sc = score(), done = saved.res.every(function (x) { return x !== null; });
    if (sc >= 3) { Nak.set("goal_done", true); }
    return '<div class="res ' + (sc >= 3 ? "ok" : "no") + '" style="margin-top:10px"><b>' + (sc >= 3 ? "🏆 حققت الهدف: " : "📊 نتيجتك: ") + sc + " مواقف صحيحة من 4.</b> " +
      (sc >= 3 ? "أنت محقّق بحري! شارك زميلك تحليلك لأحد المواقف (فكّر – زاوج – شارك)، ثم أجب عن سؤال تقييم الهدف." : done ? "الهدف 3 مواقف على الأقل. أعد المواقف من صفحة النشاط بزر «ابدأ من جديد»، وراجع التفسيرات." : "") +
      '<div class="row" style="margin-top:8px"><a class="btn coral" href="quiz.html">🏅 تقييم الهدف</a><a class="btn ghost" href="index.html">صفحة النشاط</a></div></div>';
  }
  var go = function () { resetScene(SITS[cur]); render(); };
  if (scene.hasLoaded) go(); else scene.addEventListener("loaded", go);
  window.__field = { sits: SITS, choice: choice, setCur: function (i) { cur = i; resetScene(SITS[i]); render(); }, saved: saved, check: check, isPlaying: function () { return playing; } };
})();
