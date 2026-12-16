/* أدوات مشتركة: السرد الصوتي، المؤثرات، اللآلئ، الحفظ، الشريط العلوي */
(function () {
  "use strict";
  var KEY = "nakhoda_forces_v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();

  var Nak = {
    state: state,
    set: function (k, v) { state[k] = v; save(state); },
    get: function (k, d) { return state[k] === undefined ? d : state[k]; },
    root: document.documentElement.getAttribute("data-root") || "./",
    muted: !!state.muted
  };

  /* ---- السرد الصوتي بالعربية (Web Speech API) ---- */
  var voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    var vs = speechSynthesis.getVoices();
    voice = vs.filter(function (v) { return /^ar/i.test(v.lang); })[0] || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  Nak.canSpeak = function () { return "speechSynthesis" in window; };
  Nak.speak = function (text) {
    if (!Nak.canSpeak() || Nak.muted) return false;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : "ar-SA"; if (voice) u.voice = voice;
      u.rate = 0.9; u.pitch = 1.05;
      speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  };
  Nak.stopSpeak = function () { try { speechSynthesis.cancel(); } catch (e) {} };

  /* ---- مؤثرات صوتية مولّدة (لا تحتاج ملفات) ---- */
  var ac = null;
  function ctx() { if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } return ac; }
  function tone(f, t0, d, type, g) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), v = a.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    v.gain.setValueAtTime(0.0001, a.currentTime + t0);
    v.gain.exponentialRampToValueAtTime(g || 0.2, a.currentTime + t0 + 0.02);
    v.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + d);
    o.connect(v); v.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d + 0.05);
  }
  Nak.sfx = function (kind) {
    if (Nak.muted) return;
    try {
      if (kind === "ok") { tone(660, 0, .15, "triangle"); tone(990, .12, .25, "triangle"); }
      else if (kind === "bad") { tone(220, 0, .25, "sawtooth", .08); tone(180, .15, .3, "sawtooth", .06); }
      else if (kind === "pearl") { tone(1320, 0, .12, "sine", .15); tone(1760, .08, .3, "sine", .12); }
      else if (kind === "win") { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .12, .3, "triangle"); }); }
      else if (kind === "tap") { tone(520, 0, .06, "square", .05); }
      else if (kind === "splash") {
        var a = ctx(); if (!a) return;
        var b = a.createBuffer(1, a.sampleRate * .4, a.sampleRate), d = b.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2) * .4;
        var s = a.createBufferSource(); s.buffer = b; var fl = a.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 900;
        s.connect(fl); fl.connect(a.destination); s.start();
      }
    } catch (e) {}
  };

  /* ---- اللآلئ ---- */
  Nak.pearls = function () { return state.pearls || 0; };
  Nak.addPearls = function (n) {
    state.pearls = (state.pearls || 0) + (n || 1); save(state);
    var el = document.querySelectorAll("[data-pearls]"); for (var i = 0; i < el.length; i++) el[i].textContent = state.pearls;
    Nak.sfx("pearl");
  };

  /* ---- رسالة قصيرة ---- */
  Nak.toast = function (msg) {
    var t = document.getElementById("nak-toast");
    if (!t) { t = document.createElement("div"); t.id = "nak-toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  };

  /* ---- الشريط العلوي ---- */
  Nak.topbar = function (title) {
    var bar = document.createElement("header"); bar.className = "topbar";
    bar.innerHTML = '<a class="brand" href="' + Nak.root + 'index.html" aria-label="خريطة الرحلة">⛵ <span>' + (title || "النوخذة الصغير") + "</span></a>" +
      '<div class="tools"><span class="pill" title="لآلئك">⚪ <b data-pearls>' + Nak.pearls() + "</b></span>" +
      '<button class="iconbtn" id="nak-mute" aria-label="الصوت">' + (Nak.muted ? "🔇" : "🔊") + "</button></div>";
    document.body.insertBefore(bar, document.body.firstChild);
    document.getElementById("nak-mute").onclick = function () {
      Nak.muted = !Nak.muted; Nak.set("muted", Nak.muted); this.textContent = Nak.muted ? "🔇" : "🔊"; if (Nak.muted) Nak.stopSpeak();
    };
  };

  /* أزرار السرد: أي عنصر فيه data-say يُقرأ نصه */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-say]") : null; if (!b) return;
    var txt = b.getAttribute("data-say"); if (!txt) { var tgt = document.querySelector(b.getAttribute("data-say-target")); txt = tgt ? tgt.textContent : ""; }
    if (!Nak.speak(txt)) Nak.toast("القراءة الصوتية غير متاحة في هذا المتصفح؛ اقرأ النص المكتوب.");
  });

  /* بطاقة سؤال واحد مع تغذية راجعة (تُستخدم في تقييمات المسارات والهدف) */
  Nak.oneQuestion = function (host, q, opts) {
    opts = opts || {};
    var letters = ["أ", "ب", "ج", "د"], tries = 0, done = false;
    var html = '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">' + (opts.title || "سؤال التقييم") +
      '</h2><button class="speak" data-say-target="#q-stem">🔊 اسمع السؤال</button></div>';
    if (q.figure) html += '<div class="fig">' + q.figure + "</div>";
    html += '<p id="q-stem" style="font-size:1.12rem">' + q.stem + "</p>";
    if (q.table) {
      html += '<table class="t"><tr>' + q.table[0].map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr>";
      q.table.slice(1).forEach(function (r) { html += "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; });
      html += "</table>";
    }
    html += '<div class="opts" role="radiogroup">';
    q.options.forEach(function (o, i) { html += '<button class="opt" data-i="' + i + '" role="radio" aria-checked="false"><span class="k">' + letters[i] + "</span><span>" + o.t + "</span></button>"; });
    html += '</div><div class="fb" id="q-fb" aria-live="polite"></div><div class="row" id="q-after" style="margin-top:12px"></div></div>';
    host.innerHTML = html;
    var btns = host.querySelectorAll(".opt"), fb = host.querySelector("#q-fb"), after = host.querySelector("#q-after");
    Array.prototype.forEach.call(btns, function (b) {
      b.onclick = function () {
        if (done) return;
        var i = +b.getAttribute("data-i"), o = q.options[i]; tries++;
        Array.prototype.forEach.call(btns, function (x) { x.classList.remove("wrong", "sel"); x.setAttribute("aria-checked", "false"); });
        b.setAttribute("aria-checked", "true");
        fb.className = "fb show " + (o.ok ? "ok" : "no");
        if (o.ok) {
          done = true; b.classList.add("right"); Nak.sfx("win");
          fb.innerHTML = "<b>✔ إجابة صحيحة" + (tries === 1 ? " من المحاولة الأولى" : "") + ".</b><br>" + o.fb;
          Nak.addPearls(tries === 1 ? 3 : 1);
          if (opts.key) Nak.set(opts.key, { done: true, tries: tries, at: Date.now() });
          after.innerHTML = opts.successHtml || "";
        } else {
          b.classList.add("wrong"); Nak.sfx("bad");
          fb.innerHTML = "<b>✘ ليست هذه الإجابة.</b><br>" + o.fb + "<br><small>جرّب مرة أخرى، أو راجع النشاط ثم عد.</small>";
          after.innerHTML = opts.reviewHtml || "";
        }
      };
    });
  };

  window.Nak = Nak;
})();
