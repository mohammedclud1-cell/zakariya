/* محرّك الاختبار التشخيصي «بوصلة النوخذة» – يعمل في الموقع وداخل الكتاب الإلكتروني */
(function () {
  "use strict";
  var L = ["أ", "ب", "ج", "د"];
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function table(t) {
    var h = '<table class="t"><tr>' + t[0].map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>";
    t.slice(1).forEach(function (r) { h += "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; });
    return h + "</table>";
  }
  function bandOf(D, score) { for (var i = 0; i < D.bands.length; i++) if (score >= D.bands[i].min && score <= D.bands[i].max) return D.bands[i]; return D.bands[0]; }
  function speak(t) { if (window.Nak && Nak.speak) { if (!Nak.speak(t) && Nak.toast) Nak.toast("القراءة الصوتية غير متاحة هنا؛ اقرأ السؤال."); } }

  function mount(host, opt) {
    var D = window.DIAG, Q = D.questions, ans = new Array(Q.length), i = 0, name = "";
    opt = opt || {}; var routes = opt.routes || {};

    function intro() {
      host.innerHTML = '<div class="card"><h2>🧭 ' + esc(D.title) + "</h2>" +
        "<p>أهلًا بك يا نوخذة! قبل أن نُبحر، تحدد هذه البوصلة الطريق الذي يناسبك.</p>" +
        "<ul><li>عدد الأسئلة: <b>20 سؤالًا</b> اختيار من متعدد.</li><li>لكل سؤال <b>5 درجات</b>، والمجموع <b>100 درجة</b>.</li>" +
        "<li>تبدأ الأسئلة سهلة ثم تصعب تدريجيًا.</li><li>اقرأ السؤال أو اضغط 🔊 لتسمعه، ثم اختر إجابة واحدة واضغط «التالي».</li>" +
        "<li>لا تقلق إن لم تعرف الإجابة؛ هذا الاختبار يساعدنا على اختيار المسار المناسب لك.</li></ul>" +
        '<label for="dg-name"><b>اكتب اسمك (اختياري):</b></label><br><input id="dg-name" style="font:inherit;padding:10px;border-radius:12px;border:2px solid #cfe0e5;width:100%;max-width:360px" autocomplete="off"/>' +
        '<div class="row" style="margin-top:14px"><button class="btn" id="dg-start">ابدأ الاختبار ⛵</button></div></div>';
      host.querySelector("#dg-start").onclick = function () { name = host.querySelector("#dg-name").value.trim(); i = 0; show(); };
    }

    function show() {
      var q = Q[i], sel = ans[i];
      var h = '<div class="card"><div class="row" style="justify-content:space-between"><span class="badge">السؤال ' + (i + 1) + " من " + Q.length + "</span>" +
        '<span class="badge" style="background:#E6F6F7">المستوى: ' + q.level + "</span></div>" +
        '<div class="progress" style="margin:10px 0"><i style="width:' + Math.round(i / Q.length * 100) + '%"></i></div>';
      var fig = window.Art ? Art.figure(q.n) : ""; if (fig) h += '<div class="fig">' + fig + "</div>";
      h += '<div class="row" style="align-items:flex-start;flex-wrap:nowrap"><p style="font-size:1.15rem;flex:1;margin:4px 0">' + esc(q.stem) + "</p>" +
        '<button class="speak" id="dg-say" aria-label="اسمع السؤال">🔊</button></div>';
      if (q.table) h += table(q.table);
      h += '<div class="opts" role="radiogroup">';
      q.options.forEach(function (o, k) { h += '<button class="opt' + (sel === k ? " sel" : "") + '" data-k="' + k + '" role="radio" aria-checked="' + (sel === k) + '"><span class="k">' + L[k] + "</span><span>" + esc(o) + "</span></button>"; });
      h += '</div><div class="row" style="justify-content:space-between">' +
        '<button class="btn ghost" id="dg-prev"' + (i === 0 ? " disabled" : "") + ">→ السابق</button>" +
        '<button class="btn" id="dg-next"' + (sel === undefined ? " disabled" : "") + ">" + (i === Q.length - 1 ? "أنهِ الاختبار ✔" : "التالي ←") + "</button></div></div>";
      host.innerHTML = h;
      host.querySelector("#dg-say").onclick = function () { speak(q.stem + ". " + q.options.map(function (o, k) { return L[k] + ": " + o; }).join(". ")); };
      Array.prototype.forEach.call(host.querySelectorAll(".opt"), function (b) {
        b.onclick = function () {
          ans[i] = +b.getAttribute("data-k"); if (window.Nak) Nak.sfx("tap");
          Array.prototype.forEach.call(host.querySelectorAll(".opt"), function (x) { x.classList.remove("sel"); x.setAttribute("aria-checked", "false"); });
          b.classList.add("sel"); b.setAttribute("aria-checked", "true"); host.querySelector("#dg-next").disabled = false;
        };
      });
      host.querySelector("#dg-prev").onclick = function () { if (i > 0) { i--; show(); } };
      host.querySelector("#dg-next").onclick = function () { if (ans[i] === undefined) return; if (i < Q.length - 1) { i++; show(); } else result(); };
      if (host.scrollIntoView) host.scrollIntoView({ block: "start" });
    }

    function result() {
      var score = 0, bySub = {};
      Q.forEach(function (q, k) { var ok = ans[k] === q.answer; if (ok) score += D.points_per_question; (bySub[q.sub] = bySub[q.sub] || []).push(ok); });
      var band = bandOf(D, score), missing = [];
      var rows = "";
      D.prereqs.forEach(function (p) {
        p.subs.forEach(function (s) {
          var r = bySub[s.id] || [], c = r.filter(Boolean).length, okAll = c === r.length;
          if (!okAll) missing.push(s.id);
          rows += "<tr><td>" + s.id + "</td><td style=\"text-align:start\">" + esc(s.text) + "</td><td>" + c + " / " + r.length + "</td><td>" + (okAll ? "✅ متقن" : c ? "🟡 يحتاج تعزيزًا" : "🔴 يحتاج تعلّمًا") + "</td></tr>";
        });
      });
      var rec = { score: score, band: band.id, missing: missing, name: name, at: Date.now() };
      if (window.Nak) { Nak.set("diagnostic", rec); Nak.sfx("win"); }
      var url = routes[band.id] || "#";
      var msg = { path1: "سنبدأ معًا من «ميناء القوى»؛ هناك ستتعلم أسرار الحركة خطوة بخطوة، مع صوت ورسوم تساعدك.",
                  path2: "طريقك إلى «عرض البحر»؛ ستجري تجارب في محاكي الشراع وتقيس وتقارن مثل العلماء.",
                  path3: "أنت جاهز للغوص! طريقك إلى «هيرات اللؤلؤ» لتكتشف قوى جديدة في الواقع الافتراضي." }[band.id];
      var h = '<div class="card" style="text-align:center"><h2>🧭 نتيجة البوصلة' + (name ? "، يا " + esc(name) : "") + "</h2>" +
        '<div style="font-family:var(--h);font-size:3rem;color:var(--deep);font-weight:800">' + score + ' <small style="font-size:1.2rem">/ 100</small></div>' +
        '<p><span class="badge" style="font-size:1.05rem">' + esc(band.name) + "</span><br><small>القاعدة: " + esc(band.rule) + "</small></p><p>" + msg + "</p>" +
        '<div class="row" style="justify-content:center"><a class="btn coral" href="' + url + '">انطلق إلى مسارك ←</a><button class="btn ghost" id="dg-again">أعد الاختبار</button></div></div>' +
        '<div class="card"><h3>ماذا تقول البوصلة عن مهاراتك؟</h3><table class="t"><tr><th>الرمز</th><th>المعرفة / المهارة الفرعية</th><th>صحيح</th><th>الحالة</th></tr>' + rows + "</table>" +
        "<p><small>المسار الذي يناسبك يحدده مجموع درجاتك، وتظهر هنا المهارات التي سيركّز عليها مسارك.</small></p></div>" +
        '<div class="card"><h3>إرشادات المسارات</h3><table class="t"><tr><th>الدرجة</th><th>المسار</th><th>الرابط</th></tr>' +
        D.bands.map(function (b) { return "<tr" + (b.id === band.id ? ' style="outline:3px solid var(--gold)"' : "") + "><td>" + esc(b.rule) + "</td><td>" + esc(b.name) + '</td><td><a href="' + (routes[b.id] || "#") + '">افتح المسار</a></td></tr>'; }).join("") +
        "</table></div>";
      host.innerHTML = h;
      host.querySelector("#dg-again").onclick = function () { ans = new Array(Q.length); intro(); };
      if (opt.onResult) opt.onResult(rec);
    }
    intro();
  }
  window.Diagnostic = { mount: mount };
})();
