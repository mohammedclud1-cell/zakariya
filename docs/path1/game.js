/* ميناء القوى – لعبة المسار الأول (خمس محطات بسقالات متدرّجة) */
(function () {
  "use strict";
  var A = Art, C = A.C, G = document.getElementById("game"), stepsEl = document.getElementById("steps");
  var NAMES = ["أين السلطعون؟", "من تحرّك؟", "مسارات البحر", "ادفع أو اسحب", "اتبع السهم", "الشارة"];
  Nak.topbar("ميناء القوى");
  var cur = 0, interacted = false, done = Nak.get("p1_done", []);
  document.addEventListener("pointerdown", function () { interacted = true; }, { once: true });

  function steps() {
    stepsEl.innerHTML = NAMES.map(function (n, i) { return '<span title="' + n + '" class="' + (i === cur ? "on" : done.indexOf(i) > -1 ? "ok" : "") + '">' + (i < 5 ? i + 1 : "🏅") + "</span>"; }).join("");
  }
  function speak(t) { if (interacted) Nak.speak(t); }
  function head(icon, title, text) {
    return '<div class="card"><h2>' + icon + " المحطة " + (cur + 1) + ": " + title + '</h2><div class="say"><span class="who">🧑🏽‍✈️</span><p id="msg">' + text +
      '</p></div><div class="row" style="margin-top:8px"><button class="speak" id="say">🔊 اسمع</button><button class="hint" id="hint">💡 تلميح</button></div>';
  }
  function msg(t, tone) {
    var m = document.getElementById("msg"); if (!m) return;
    m.innerHTML = t; m.parentNode.style.background = tone === "ok" ? "#EAF7F0" : tone === "no" ? "#FDEDED" : "";
    speak(m.textContent);
  }
  function wireSay(text, hints) {
    var h = 0;
    document.getElementById("say").onclick = function () { interacted = true; if (!Nak.speak(document.getElementById("msg").textContent)) Nak.toast("الصوت غير متاح؛ اقرأ التعليمات المكتوبة."); };
    document.getElementById("hint").onclick = function () { interacted = true; var t = hints[Math.min(h, hints.length - 1)]; h++; if (typeof t === "function") t(); else msg("💡 " + t); };
  }
  function finishStation(text) {
    if (done.indexOf(cur) < 0) { done.push(cur); Nak.set("p1_done", done); }
    Nak.addPearls(2); Nak.sfx("win");
    var f = document.getElementById("foot");
    f.innerHTML = '<div class="note" style="margin-top:10px"><b>🎉 أحسنت!</b> ' + text + ' <b>+2 ⚪</b></div><div class="row" style="margin-top:10px"><button class="btn" id="nx">المحطة التالية ←</button></div>';
    document.getElementById("nx").onclick = function () { go(cur + 1); };
    speak("أحسنت! " + text);
  }
  function svgPoint(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function inRect(p, r) { return p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3]; }
  function go(i) { cur = i; steps(); G.innerHTML = ""; [s1, s2, s3, s4, s5, fin][i](); window.scrollTo({ top: stepsEl.offsetTop - 70, behavior: "smooth" }); }

  /* ===== المحطة 1: أين السلطعون؟ (كلمات الموقع) ===== */
  function s1() {
    var rounds = [
      { w: "فوق الصندوق", z: [[248, 84, 84, 54]] },
      { w: "تحت الطاولة", z: [[52, 150, 86, 50]] },
      { w: "بجانب الصندوق", z: [[336, 140, 62, 62], [186, 140, 56, 62]] },
      { w: "فوق الطاولة", z: [[52, 70, 86, 64]] }
    ], r = 0, wrong = 0;
    G.innerHTML = head("🦀", "أين السلطعون؟", "") + '<div class="stage"><svg id="sv" viewBox="0 0 400 260">' +
      A.sky(400, 260) + A.ground(200, 400) +
      '<rect x="50" y="134" width="90" height="12" rx="3" fill="' + C.wood + '"/><rect x="58" y="146" width="8" height="54" fill="' + C.woodD + '"/><rect x="124" y="146" width="8" height="54" fill="' + C.woodD + '"/>' +
      A.box(290, 202, 90, 62) + A.label(95, 245, "الطاولة", 15) + A.label(290, 245, "الصندوق", 15) +
      '<g id="zones"></g><g id="crab" style="cursor:grab">' + A.crab(0, 0, 1) + '</g></svg></div><div id="foot"></div></div>';
    var sv = document.getElementById("sv"), crab = document.getElementById("crab"), zones = document.getElementById("zones");
    var pos = { x: 200, y: 40 }, drag = false;
    function place(x, y) { pos.x = x; pos.y = y; crab.setAttribute("transform", "translate(" + x + " " + y + ")"); }
    function showZone(on) {
      zones.innerHTML = on ? rounds[r].z.map(function (z) { return '<rect class="glow" x="' + z[0] + '" y="' + z[1] + '" width="' + z[2] + '" height="' + z[3] + '" rx="10" fill="' + C.gold + '"/>'; }).join("") : "";
    }
    function ask() {
      place(200, 40); wrong = 0; showZone(r === 0);
      msg(r === 0 ? "شاهد المكان المضيء، ثم اسحب السلطعون وضعه <b>" + rounds[r].w + "</b>." : "اسحب السلطعون وضعه <b>" + rounds[r].w + "</b>.");
    }
    crab.addEventListener("pointerdown", function (e) { drag = true; crab.setPointerCapture(e.pointerId); crab.style.cursor = "grabbing"; interacted = true; });
    crab.addEventListener("pointermove", function (e) { if (!drag) return; var p = svgPoint(sv, e); place(Math.max(20, Math.min(380, p.x)), Math.max(20, Math.min(240, p.y))); });
    crab.addEventListener("pointerup", function () {
      if (!drag) return; drag = false; crab.style.cursor = "grab";
      var ok = rounds[r].z.some(function (z) { return inRect(pos, z); });
      if (ok) {
        Nak.sfx("ok"); showZone(false);
        msg("✔ صحيح! السلطعون الآن <b>" + rounds[r].w + "</b>.", "ok"); r++;
        if (r < rounds.length) setTimeout(ask, 1400); else finishStation("عرفتَ كلمات الموقع: فوق، تحت، بجانب.");
      } else {
        wrong++; Nak.sfx("bad");
        msg("ليس بعد. المطلوب: <b>" + rounds[r].w + "</b>. " + (wrong > 1 ? "انظر إلى المكان المضيء." : "حاول مرة أخرى."), "no");
        if (wrong > 1) showZone(true); place(200, 40);
      }
    });
    wireSay("", ["«فوق» يعني أعلى الشيء، و«تحت» يعني أسفله، و«بجانب» يعني إلى جواره.", function () { showZone(true); msg("💡 ضع السلطعون في المكان المضيء."); }]);
    ask();
  }

  /* ===== المحطة 2: من تحرّك؟ (الحركة تغيّر في الموقع) ===== */
  function s2() {
    var items = [
      { id: "boat", n: "السفينة", b: [90, 196], a: [300, 196], moved: true, d: function (x, y) { return A.boat(x, y - 14, .9); } },
      { id: "gull", n: "النورس", b: [80, 40], a: [300, 50], moved: true, d: function (x, y) { return A.gull(x, y, 1.1); } },
      { id: "ball", n: "الكرة", b: [250, 150], a: [150, 150], moved: true, d: function (x, y) { return A.ball(x, y, 13); } },
      { id: "palm", n: "النخلة", b: [360, 164], a: [360, 164], moved: false, d: function (x, y) { return A.palm(x, y, .6); } },
      { id: "crate", n: "الصندوق", b: [200, 164], a: [200, 164], moved: false, d: function (x, y) { return A.box(x, y, 50, 36); } },
      { id: "light", n: "المنارة", b: [30, 164], a: [30, 164], moved: false, d: function (x, y) { return A.lighthouse(x, y, .6); } }
    ], found = 0;
    function scene(which, clickable) {
      var s = A.sky(400, 230) + '<rect x="0" y="164" width="400" height="20" fill="' + C.sand + '"/>' + A.water(184, 400, 50);
      items.forEach(function (it) { var p = it[which]; s += '<g data-id="' + it.id + '" style="cursor:' + (clickable ? "pointer" : "default") + '">' + it.d(p[0], p[1]) + '<circle cx="' + p[0] + '" cy="' + (p[1] - 14) + '" r="30" fill="transparent"/></g>'; });
      return '<svg viewBox="0 0 400 230" id="sv-' + which + '">' + s + '<g id="ghost-' + which + '"></g></svg>';
    }
    G.innerHTML = head("🔍", "من تحرّك؟", "") +
      '<div class="grid"><div class="stage"><b>قبل ⏪</b>' + scene("b", false) + '</div><div class="stage"><b>بعد ⏩ (المس هنا)</b>' + scene("a", true) + "</div></div>" +
      '<p>وجدت: <b id="cnt">0</b> من 3</p><div id="foot"></div></div>';
    msg("قارن بين صورتي الميناء. <b>المس في صورة «بعد» كل شيء تغيّر موقعه.</b> الشيء الذي يتغيّر موقعه يتحرك.");
    var sv = document.getElementById("sv-a");
    sv.addEventListener("click", function (e) {
      var g = e.target.closest("g[data-id]"); if (!g) return;
      var it = items.filter(function (x) { return x.id === g.getAttribute("data-id"); })[0];
      if (it.found) return;
      if (it.moved) {
        it.found = true; found++; Nak.sfx("ok"); document.getElementById("cnt").textContent = found;
        g.insertAdjacentHTML("beforeend", '<circle cx="' + it.a[0] + '" cy="' + (it.a[1] - 14) + '" r="30" fill="none" stroke="' + C.ok + '" stroke-width="5"/>');
        msg("✔ " + it.n + " تحرّك؛ كان في مكان وأصبح في مكان آخر.", "ok");
        if (found === 3) setTimeout(function () { finishStation("الجسم المتحرك يتغيّر موقعه، والساكن يبقى في مكانه."); }, 900);
      } else { Nak.sfx("bad"); msg(it.n + " في المكان نفسه في الصورتين؛ إنه <b>ساكن</b>. ابحث عن شيء آخر.", "no"); }
    });
    wireSay("", ["قارن كل شيء في الصورتين: هل بقي في مكانه أم انتقل؟", function () {
      var gh = document.getElementById("ghost-a");
      gh.innerHTML = items.filter(function (i) { return i.moved && !i.found; }).map(function (i) { return '<g opacity=".3">' + i.d(i.b[0], i.b[1]) + "</g>" + A.arrow(i.b[0], i.b[1] - 14, i.a[0] + (i.b[0] < i.a[0] ? -24 : 24), i.a[1] - 14, C.gold, 3); }).join("");
      msg("💡 الأشياء الباهتة تُظهر أين كانت قبل الحركة.");
    }]);
  }

  /* ===== المحطة 3: مسارات البحر (أنماط الحركة) ===== */
  function s3() {
    var P = ["مستقيمة", "دائرية", "متعرّجة", "ذهابًا وإيابًا"];
    var cards = [
      { n: "النورس يحلّق فوق الجزيرة", a: 1, draw: function () { return A.gull(0, 0, 1); }, f: function (t) { return [100 + Math.cos(t) * 55, 60 + Math.sin(t) * 30, 0]; } },
      { n: "السمكة تسبح بين الصخور", a: 2, draw: function () { return A.fish(0, 0, .8); }, f: function (t) { var u = (t * 30) % 220; var y = 60 + (Math.abs(((u / 22) % 2) - 1) * 50 - 25); return [200 - u - 10, y, 0]; } },
      { n: "أرجوحة الحبل على الشاطئ", a: 3, draw: function () { return '<line x1="0" y1="-70" x2="0" y2="0" stroke="' + C.wood + '" stroke-width="3"/><rect x="-14" y="0" width="28" height="8" rx="3" fill="' + C.coral + '"/>'; }, f: function (t) { return [100, 80, Math.sin(t * 1.6) * 35]; }, pivot: true },
      { n: "القارب يُبحر نحو المنارة", a: 0, draw: function () { return A.boat(0, 0, .6); }, f: function (t) { var u = (t * 40) % 220; return [190 - u, 80, 0]; } }
    ], answered = 0, raf;
    var h = head("🌀", "مسارات البحر", "") + '<div class="grid">';
    cards.forEach(function (c, i) {
      h += '<div class="stage"><svg viewBox="0 0 200 120">' + '<rect width="200" height="120" fill="#EAF6F8"/>' + (i === 1 ? A.rock(40, 118, .5) + A.rock(160, 118, .5) : "") +
        (i === 2 ? '<rect x="40" y="6" width="120" height="6" fill="' + C.woodD + '"/>' : "") + '<g id="mv' + i + '">' + c.draw() + "</g></svg><p><b>" + c.n + '</b></p><div class="choices" data-i="' + i + '">' +
        P.map(function (p, k) { return '<button class="choice" data-k="' + k + '">' + p + "</button>"; }).join("") + "</div></div>";
    });
    G.innerHTML = h + '</div><div id="foot"></div></div>';
    msg("شاهد كيف يتحرك كل شيء، ثم اختر <b>نمط حركته</b>: مستقيمة، دائرية، متعرّجة، أو ذهابًا وإيابًا.");
    var t0 = performance.now();
    (function loop(now) {
      var t = (now - t0) / 1000;
      cards.forEach(function (c, i) {
        var el = document.getElementById("mv" + i); if (!el) return; var v = c.f(t);
        el.setAttribute("transform", c.pivot ? "translate(100 12) rotate(" + v[2] + ") translate(0 70)" : "translate(" + v[0] + " " + v[1] + ")");
      });
      if (document.getElementById("mv0")) raf = requestAnimationFrame(loop);
    })(t0);
    Array.prototype.forEach.call(G.querySelectorAll(".choices"), function (box) {
      var i = +box.getAttribute("data-i"), c = cards[i], ok = false;
      box.addEventListener("click", function (e) {
        var b = e.target.closest(".choice"); if (!b || ok) return;
        var k = +b.getAttribute("data-k");
        if (k === c.a) { ok = true; b.classList.add("ok"); Nak.sfx("ok"); answered++; msg("✔ " + c.n + ": حركة " + P[k] + ".", "ok"); if (answered === 4) setTimeout(function () { finishStation("الأجسام تتحرك بأنماط: مستقيمة ودائرية ومتعرّجة وذهابًا وإيابًا."); }, 900); }
        else { b.classList.add("no"); Nak.sfx("bad"); msg("انظر مرة أخرى إلى " + c.n + ". " + ["المستقيمة في خط واحد لا ينعطف.", "الدائرية تدور وتعود إلى المكان نفسه.", "المتعرّجة تنعطف يمينًا ويسارًا مثل الحرف Z.", "ذهابًا وإيابًا: تذهب ثم تعود في الطريق نفسه."][k], "no"); }
      });
    });
    wireSay("", ["تتبّع الشيء بإصبعك على الشاشة؛ هل يرسم دائرة؟ خطًا؟ خطًا متعرجًا؟ أم يذهب ويعود؟"]);
  }

  /* ===== المحطة 4: ادفع أو اسحب ===== */
  function s4() {
    var part = 0;
    G.innerHTML = head("👐", "ادفع أو اسحب", "") + '<div id="p4"></div><div id="foot"></div></div>';
    var hints = [
      ["النوخذة خلف العربة، والسفينة أمام العربة. الدفع يُبعد العربة عنك، والسحب يقرّبها إليك.", "حتى تقترب العربة من السفينة يجب أن تبتعد عن النوخذة: اضغط «ادفع»."],
      ["الشراع يرتفع عندما يشدّ البحّار الحبل نحوه.", "شدّ الحبل نحوك = سحب. اضغط «اسحب»."],
      ["اسأل نفسك: هل أُبعد الشيء عني (دفع) أم أقرّبه إليّ (سحب)؟"]
    ];
    var hcount = 0;
    document.getElementById("say").onclick = function () { interacted = true; Nak.speak(document.getElementById("msg").textContent); };
    document.getElementById("hint").onclick = function () { interacted = true; var hs = hints[part]; msg("💡 " + hs[Math.min(hcount++, hs.length - 1)]); };

    function partA() {
      var cx = 230, moves = 0;
      document.getElementById("p4").innerHTML = '<div class="stage"><svg viewBox="0 0 400 230" id="svA">' + A.sky(400, 230) + A.ground(190, 400) + A.water(170, 90, 60) +
        A.dhow(50, 180, .7) + '<g id="cart"></g><g id="boy"></g>' + A.label(50, 222, "السفينة", 14) + "</svg></div>" +
        '<div class="row" style="justify-content:center"><button class="btn" id="push">👐 ادفع</button><button class="btn coral" id="pull">🤲 اسحب</button></div>';
      function draw(pose) {
        document.getElementById("cart").innerHTML = A.cart(cx, 190, 1);
        document.getElementById("boy").innerHTML = A.person(cx + 70 + (pose === "pull" ? 0 : 0), 190, 1.1, C.sea, pose);
      }
      draw("stand");
      msg("<b>المهمة أ:</b> أوصل عربة اللؤلؤ إلى السفينة. النوخذة يقف <b>خلف</b> العربة. هل يدفع أم يسحب؟");
      function anim(dx, pose, cb) {
        var steps = 20, i = 0; draw(pose);
        (function f() { i++; cx += dx / steps; draw(pose); if (i < steps) requestAnimationFrame(f); else cb && cb(); })();
      }
      document.getElementById("push").onclick = function () {
        interacted = true; if (cx <= 130) return;
        anim(-34, "push", function () {
          moves++;
          if (cx <= 130) { Nak.sfx("ok"); msg("✔ دفعتَ العربة فابتعدت عنك واقتربت من السفينة. <b>الدفع يُبعد الجسم عنك.</b>", "ok"); setTimeout(partB, 2200); }
          else msg("رائع! العربة تحركت مبتعدة عنك. ادفع مرة أخرى.");
        });
      };
      document.getElementById("pull").onclick = function () {
        interacted = true; if (cx >= 260) { msg("العربة ابتعدت عن السفينة! السحب يقرّب العربة إليك أنت. جرّب «ادفع».", "no"); Nak.sfx("bad"); return; }
        anim(26, "pull", function () { Nak.sfx("bad"); msg("لاحظ: سحبتَ العربة فاقتربت <b>منك</b> وابتعدت عن السفينة. السحب يقرّب الجسم إليك. ماذا تجرّب الآن؟", "no"); });
      };
    }
    function partB() {
      part = 1; hcount = 0; var lvl = 0;
      document.getElementById("p4").innerHTML = '<div class="stage"><svg viewBox="0 0 400 230">' + A.sky(400, 230) + '<rect x="0" y="200" width="400" height="30" fill="' + C.wood + '"/>' +
        '<rect x="236" y="20" width="8" height="180" fill="' + C.woodD + '"/><g id="sail"></g><path id="rope" d="" stroke="' + C.wood + '" stroke-width="4" fill="none"/><g id="sailor"></g></svg></div>' +
        '<div class="row" style="justify-content:center"><button class="btn" id="push">👐 ادفع</button><button class="btn coral" id="pull">🤲 اسحب</button></div>';
      function draw(pose) {
        var top = 170 - lvl * 45;
        document.getElementById("sail").innerHTML = '<path d="M244 ' + top + " L" + (300 + lvl * 15) + " " + (top + 30 + lvl * 25) + " L244 " + (top + 30 + lvl * 25) + 'Z" fill="' + C.sail + '" stroke="#d8cbb0" stroke-width="3"/>';
        document.getElementById("rope").setAttribute("d", "M240 22 Q200 30 160 " + (pose === "pullDown" ? 125 : 115));
        document.getElementById("sailor").innerHTML = A.person(160, 200, 1.2, C.sea, pose === "pullDown" ? "pullDown" : "pullDown", true);
      }
      draw("stand");
      msg("<b>المهمة ب:</b> ارفع الشراع ليمتلئ بالريح. البحّار يمسك الحبل. اضغط الزر المناسب ثلاث مرات.");
      document.getElementById("pull").onclick = function () {
        if (lvl >= 3) return; lvl++; draw("pullDown"); Nak.sfx("tap");
        if (lvl === 3) { Nak.sfx("ok"); msg("✔ شددتَ الحبل نحوك فارتفع الشراع. <b>شدّ الحبل نحوك سحب</b>، حتى لو ارتفع الشراع إلى الأعلى.", "ok"); setTimeout(partC, 2600); }
        else msg("ممتاز، الشراع يرتفع! اسحب مرة أخرى.");
      };
      document.getElementById("push").onclick = function () { Nak.sfx("bad"); msg("الدفع يُبعد الحبل عنك فيرتخي، ولا يرتفع الشراع. ماذا يفعل البحّار بالحبل؟", "no"); };
    }
    function partC() {
      part = 2; hcount = 0;
      var cards = [
        { e: "🚪", t: "تفتح الباب نحوك", a: "سحب" }, { e: "⚽", t: "تركل الكرة", a: "دفع" }, { e: "🪢", t: "تشدّ حبل القارب", a: "سحب" },
        { e: "🛝", t: "تدفع أخاك على الأرجوحة", a: "دفع" }, { e: "🗄️", t: "تُغلق الدُّرج", a: "دفع" }, { e: "🧳", t: "تجرّ حقيبة العجلات خلفك", a: "سحب" }
      ], sel = -1, left = cards.length;
      document.getElementById("p4").innerHTML = '<p><b>المهمة ج:</b> المس بطاقة، ثم المس السلة المناسبة.</p><div class="cards" id="cards">' +
        cards.map(function (c, i) { return '<div class="pc" data-i="' + i + '" role="button" tabindex="0"><span class="e">' + c.e + "</span>" + c.t + "</div>"; }).join("") +
        '</div><div class="baskets"><div class="basket" data-a="دفع"><h4>👐 دفع</h4><small>أُبعد الشيء عني</small><div class="got"></div></div><div class="basket" data-a="سحب"><h4>🤲 سحب</h4><small>أقرّب الشيء إليّ</small><div class="got"></div></div></div>';
      msg("<b>المهمة ج:</b> صنّف البطاقات: هل هي <b>دفع</b> أم <b>سحب</b>؟");
      var cs = document.getElementById("cards");
      cs.addEventListener("click", function (e) { var c = e.target.closest(".pc"); if (!c) return; Array.prototype.forEach.call(cs.children, function (x) { x.classList.remove("sel"); }); c.classList.add("sel"); sel = +c.getAttribute("data-i"); Nak.sfx("tap"); });
      Array.prototype.forEach.call(document.querySelectorAll(".basket"), function (b) {
        b.onclick = function () {
          if (sel < 0) { msg("المس بطاقة أولًا، ثم المس السلة."); return; }
          var c = cards[sel], el = cs.children[sel];
          if (c.a === b.getAttribute("data-a")) {
            Nak.sfx("ok"); el.classList.add("done"); el.classList.remove("sel"); b.querySelector(".got").insertAdjacentHTML("beforeend", "<span>" + c.e + "</span>"); left--; sel = -1;
            msg("✔ " + c.t + ": " + c.a + ".", "ok");
            if (!left) setTimeout(function () { finishStation("الدفع يُبعد الجسم عنك، والسحب يقرّبه إليك، وكلاهما يحرّك الأجسام."); }, 900);
          } else { Nak.sfx("bad"); msg("فكّر: عندما " + c.t + "، هل يبتعد الشيء عنك أم يقترب منك؟", "no"); }
        };
      });
    }
    partA();
  }

  /* ===== المحطة 5: اتبع السهم (الاتجاه) ===== */
  function s5() {
    var path = [[5, 3], [4, 3], [3, 3], [3, 2], [3, 1], [2, 1], [1, 1], [1, 0]], k = 0, cell = 60, ox = 20, oy = 10;
    var DIRN = { L: "اليسار", R: "اليمين", U: "الأعلى", D: "الأسفل" };
    function dirOf(a, b) { return b[0] < a[0] ? "L" : b[0] > a[0] ? "R" : b[1] < a[1] ? "U" : "D"; }
    G.innerHTML = head("🧭", "اتبع السهم", "") + '<div class="stage"><svg viewBox="0 0 400 260" id="sv5"></svg></div>' +
      '<div class="arrows"><span></span><button data-d="U" aria-label="أعلى">⬆</button><span></span><button data-d="R" aria-label="يمين">➡</button><span></span><button data-d="L" aria-label="يسار">⬅</button><span></span><button data-d="D" aria-label="أسفل">⬇</button><span></span></div><div id="foot"></div></div>';
    function draw() {
      var s = '<rect width="400" height="260" fill="' + C.wave + '"/>';
      for (var x = 0; x < 6; x++) for (var y = 0; y < 4; y++) s += '<rect x="' + (ox + x * cell) + '" y="' + (oy + y * cell) + '" width="' + cell + '" height="' + cell + '" fill="none" stroke="#fff" stroke-opacity=".35"/>';
      s += '<rect x="' + (ox + 1 * cell) + '" y="' + oy + '" width="' + cell + '" height="' + (cell * .5) + '" fill="' + C.wood + '"/>' + A.label(ox + 1.5 * cell, oy + 20, "الرصيف", 14, "#fff");
      for (var i = k; i < path.length - 1; i++) {
        var a = path[i], b = path[i + 1], cx = ox + a[0] * cell + cell / 2, cy = oy + a[1] * cell + cell / 2, d = dirOf(a, b), L = 18;
        var dx = d === "L" ? -L : d === "R" ? L : 0, dy = d === "U" ? -L : d === "D" ? L : 0;
        if (i === k) s += '<circle cx="' + cx + '" cy="' + cy + '" r="27" fill="' + C.gold + '" opacity=".35" class="glow"/>';
        else s += A.arrow(cx - dx, cy - dy, cx + dx, cy + dy, "#fff", 4).replace("<g>", '<g opacity=".55">');
      }
      var p = path[k], bx = ox + p[0] * cell + cell / 2, by = oy + p[1] * cell + cell / 2;
      s += A.boat(bx, by + 6, .5);
      if (k < path.length - 1) { var d2 = dirOf(path[k], path[k + 1]), dx2 = d2 === "L" ? -1 : d2 === "R" ? 1 : 0, dy2 = d2 === "U" ? -1 : d2 === "D" ? 1 : 0; s += A.arrow(bx + dx2 * 10, by + dy2 * 10, bx + dx2 * 28, by + dy2 * 28, C.coral, 5); }
      document.getElementById("sv5").innerHTML = s;
    }
    draw();
    msg("أوصل القارب إلى الرصيف. انظر إلى <b>السهم الأحمر</b> عند القارب، واضغط الزر الذي يشير إلى <b>الجهة نفسها</b>.");
    Array.prototype.forEach.call(G.querySelectorAll(".arrows button"), function (b) {
      b.onclick = function () {
        interacted = true; if (k >= path.length - 1) return;
        var need = dirOf(path[k], path[k + 1]), got = b.getAttribute("data-d");
        if (got === need) { k++; Nak.sfx("tap"); draw(); if (k === path.length - 1) { Nak.sfx("ok"); msg("✔ وصل القارب إلى الرصيف! كل سهم يشير إلى جهة رأسه.", "ok"); setTimeout(function () { finishStation("السهم يشير إلى الجهة التي يتجه إليها رأسه."); }, 900); } else msg("أحسنت، السهم كان إلى " + DIRN[need] + ". تابع!"); }
        else { Nak.sfx("bad"); msg("رأس السهم الأحمر يشير إلى <b>" + DIRN[need] + "</b>، وضغطتَ زر " + DIRN[got] + ". حاول مرة أخرى.", "no"); }
      };
    });
    wireSay("", ["انظر إلى رأس السهم الأحمر: إلى أين يشير؟", "ابحث عن الزر الذي يشبه السهم الأحمر تمامًا."]);
  }

  /* ===== الشارة ===== */
  function fin() {
    if (done.indexOf(5) < 0) { done.push(5); Nak.set("p1_done", done); }
    G.innerHTML = '<div class="card" style="text-align:center"><div class="badgeBig">🏅⚓</div><h2>شارة بحّار الميناء</h2>' +
      "<p>أتممت محطات الميناء الخمس. تعلّمت: كلمات الموقع، والحركة تغيّر في الموقع، وأنماط الحركة، والدفع والسحب، وقراءة الأسهم.</p>" +
      '<p>لآلئك: <b data-pearls>' + Nak.pearls() + "</b> ⚪</p>" +
      '<div class="row" style="justify-content:center"><a class="btn coral" href="quiz.html">انتقل إلى تقييم المسار ←</a><button class="btn ghost" id="again">أعد اللعب</button></div>' +
      '<p style="margin-top:14px"><a href="../path2/index.html">عرض البحر (المسار الثاني)</a> • <a href="../path3/index.html">هيرات اللؤلؤ (المسار الثالث)</a> • <a href="../goal/index.html">ميدان القوى (الهدف)</a></p></div>';
    Nak.sfx("win"); speak("مبارك! حصلت على شارة بحار الميناء. انتقل الآن إلى تقييم المسار.");
    document.getElementById("again").onclick = function () { go(0); };
  }

  steps(); go(0);
})();
