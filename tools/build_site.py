#!/usr/bin/env python3
"""يولّد صفحات الموقع المعتمدة على البيانات: الاختبار التشخيصي وتقييمات المسارات والهدف."""
import json, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "docs"
D = json.loads((ROOT / "content/diagnostic.json").read_text(encoding="utf-8"))
L = json.loads((ROOT / "content/lesson.json").read_text(encoding="utf-8"))

(SITE / "assets/js/diag-data.js").write_text(
    "/* مولَّد تلقائيًا من content/diagnostic.json */\nwindow.DIAG=" + json.dumps(D, ensure_ascii=False) + ";\n", encoding="utf-8")

HEAD = """<!DOCTYPE html>
<html lang="ar" dir="rtl" data-root="../">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="../assets/css/theme.css">
</head>
<body class="{cls}">
"""
FOOT = """<footer class="f">النوخذة الصغير وقوى البحر • TCIT419 • زكريا محمد عبدالله القشار</footer>
</body></html>
"""

# ---------- الاختبار التشخيصي ----------
diag = HEAD.format(title="بوصلة النوخذة – الاختبار التشخيصي", cls="") + """
<div class="hero"><div class="wrap">
<span class="badge">التقييم الأولي للمعارف والمهارات السابقة</span>
<h1>🧭 بوصلة النوخذة</h1>
<p>اختبار تشخيصي من 20 سؤالًا (100 درجة). في النهاية تظهر درجتك، وينقلك الزر إلى المسار المناسب لك.</p>
</div></div>
<main class="wrap"><div id="dg"></div></main>
<script src="../assets/js/common.js"></script>
<script src="../assets/js/art.js"></script>
<script src="../assets/js/diag-data.js"></script>
<script src="../assets/js/diagnostic.js"></script>
<script>
Nak.topbar("بوصلة النوخذة");
Diagnostic.mount(document.getElementById("dg"), {routes:{path1:"../path1/index.html",path2:"../path2/index.html",path3:"../path3/index.html"}});
</script>
""" + FOOT
(SITE / "diagnostic").mkdir(exist_ok=True)
(SITE / "diagnostic/index.html").write_text(diag, encoding="utf-8")

# ---------- تقييمات المسارات والهدف ----------
FIGS = {
    "path1": "Art.svg(Art.sky()+Art.ground(180)+Art.dhow(70,180,.75)+Art.box(220,182,80,56)+Art.person(300,182,1.2,'#1B7F8C','stand')+Art.label(70,212,'السفينة',15)+Art.label(300,212,'النوخذة',15),400,220,'النوخذة على يمين الصندوق والسفينة على يساره')",
    "path2": "Art.svg(Art.sky()+Art.water(110,400,110)+'<rect x=\"0\" y=\"96\" width=\"40\" height=\"124\" fill=\"#F5E6C8\"/>'+Art.lighthouse(22,112,.8)+Art.boat(130,145,.7,true)+Art.boat(260,195,.7,true,'#F2B33D')+Art.arrow(50,128,100,128,'#0B3C5D',4)+Art.arrow(50,178,228,178,'#0B3C5D',4)+Art.label(130,108,'التجربة الأولى: 20 م',13)+Art.label(300,160,'التجربة الثانية: 45 م',13),400,220,'سفينتان والمنارة')",
    "path3": "Art.svg('<rect width=\"400\" height=\"220\" fill=\"#123a6b\"/>'+Art.dhow(200,40,.4)+'<line x1=\"200\" y1=\"48\" x2=\"200\" y2=\"130\" stroke=\"#F5E6C8\" stroke-width=\"3\"/>'+Art.person(200,180,1,'#EF6A4C','pullDown')+Art.arrow(240,150,240,80,'#6FD3E0',7)+Art.arrow(160,110,160,180,'#F2B33D',7)+Art.label(300,105,'شدّ السيب',15,'#6FD3E0')+Art.label(95,150,'سحب الجاذبية',15,'#F2B33D'),400,220,'غواص تؤثر فيه قوتان متساويتان')",
    "goal": "Art.svg(Art.sky()+Art.water(110,400,110)+Art.lighthouse(40,150,.9)+Art.house(360,110,.6)+Art.dhow(220,170,.55)+Art.pearl(300,178,6)+Art.pearl(282,178,6)+Art.pearl(268,178,6)+Art.pearl(258,178,6)+Art.arrow(90,80,150,80,'#EF6A4C',6)+Art.label(120,64,'ريح',16,'#EF6A4C')+Art.label(40,200,'المنارة',14)+Art.label(360,140,'السوق',14),400,220,'سفينة تقترب من المنارة وريح من جهة المنارة')",
}
REVIEW = {"path1": ("index.html", "ميناء القوى"), "path2": ("index.html", "محاكي الشراع"), "path3": ("index.html", "غوصة الهيرات"), "goal": ("index.html", "ميدان القوى المعزّز")}
NEXT = {"path1": ("../goal/index.html", "انتقل إلى ميدان القوى المعزّز 🎯"), "path2": ("../goal/index.html", "انتقل إلى ميدان القوى المعزّز 🎯"),
        "path3": ("../goal/index.html", "انتقل إلى ميدان القوى المعزّز 🎯"), "goal": ("../index.html", "عُد إلى خريطة الرحلة 🗺️")}
CLS = {"path1": "p1", "path2": "p2", "path3": "p3", "goal": "pg"}

def quiz_page(pid, name, a, intro):
    q = {"stem": a["stem"], "options": a["options"]}
    if a.get("table"): q["table"] = a["table"]
    rv, rvn = REVIEW[pid]; nx, nxn = NEXT[pid]
    others = "".join(f'<a class="btn ghost" href="../{p}/index.html">{n}</a>' for p, n in
                     [("path1", "ميناء القوى"), ("path2", "عرض البحر"), ("path3", "هيرات اللؤلؤ")] if p != pid)
    return HEAD.format(title=f"تقييم – {name}", cls=CLS[pid]) + f"""
<div class="hero"><div class="wrap"><span class="badge">تقييم {'الهدف التعليمي' if pid=='goal' else 'المسار'}</span>
<h1>🏅 {html.escape(name)}</h1><p>{intro}</p></div></div>
<main class="wrap">
<div id="q"></div>
<div class="card sand"><h3>التنقل</h3><div class="row">
<a class="btn ghost" href="{rv}">↩ راجع النشاط: {rvn}</a>{'' if pid=='goal' else others}
<a class="btn ghost" href="../index.html">🗺️ خريطة الرحلة</a></div></div>
</main>
<script src="../assets/js/common.js"></script>
<script src="../assets/js/art.js"></script>
<script>
Nak.topbar("تقييم");
var Q={json.dumps(q, ensure_ascii=False)};
Q.figure={FIGS[pid]};
Nak.oneQuestion(document.getElementById("q"), Q, {{
  key:"quiz_{pid}", title:"سؤال التقييم",
  successHtml:'<a class="btn coral" href="{nx}">{nxn}</a>',
  reviewHtml:'<a class="btn ghost" href="{rv}">↩ راجع {rvn}</a>'
}});
</script>
""" + FOOT

for p in L["paths"]:
    (SITE / p["id"]).mkdir(exist_ok=True)
    (SITE / p["id"] / "quiz.html").write_text(quiz_page(p["id"], "تقييم " + p["name"].split(": ")[1], p["assessment"],
        "سؤال واحد يقيس ما تعلمته في مسارك. اقرأ التغذية الراجعة بعد كل محاولة؛ فهي تخبرك لماذا وأين تراجع."), encoding="utf-8")
(SITE / "goal").mkdir(exist_ok=True)
(SITE / "goal/quiz.html").write_text(quiz_page("goal", "تقييم الهدف: المحقّق البحري", L["goal"]["assessment"],
    "اكشف الخطأ في إجابة زميلك: ميّز العنصر الخاطئ الوحيد فيها واختر تصويبه مع السبب. هذا السؤال يقيس هدف الدرس مباشرة: تمييز عناصر القوة في موقف حركي جديد."), encoding="utf-8")
print("site pages generated")

# ---------- صندوق «مهارات مساري قبل الدرس» داخل صفحات المسارات ----------
import re as _re
for _p in L["paths"]:
    _f = SITE / _p["id"] / "index.html"
    _t = _f.read_text(encoding="utf-8")
    _box = ('<!--skills-->\n  <details class="info" open><summary>🧭 مهارات مساري (قبل الدرس – حسب نتيجتي في الاختبار التشخيصي)</summary>'
            '<p>هذا المسار يأتي <b>قبل الدرس</b>. وُجّهت إليه لأن درجتك في «بوصلة النوخذة» كانت ' + html.escape(_p["band"].split("–")[-1].strip()) +
            '. بعد أن تتقن هذه المهارات تنتقل مع زملائك إلى نشاط الهدف.</p><ol>' +
            "".join("<li>" + html.escape(x) + "</li>" for x in _p["skills"]) + '</ol></details>\n  <!--/skills-->')
    if "<!--skills-->" in _t:
        _t = _re.sub(r"<!--skills-->.*?<!--/skills-->", lambda m: _box, _t, flags=_re.S)
    else:
        _t = _t.replace('<main class="wrap">', '<main class="wrap">\n  ' + _box, 1)
    _f.write_text(_t, encoding="utf-8")
print("skills boxes ok")
