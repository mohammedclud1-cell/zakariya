# -*- coding: utf-8 -*-
"""يبني الكتاب الإلكتروني ePub3 «النوخذة الصغير وقوى البحر» بالترتيب المطلوب (19 قسمًا)."""
import sys, json, uuid, zipfile, pathlib, datetime, shutil, subprocess, io, html
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import sections as S
from PIL import Image
import qrcode

ROOT = S.ROOT
L, D, R, C = S.L, S.D, S.R, S.C
OUTDIR = ROOT / "09_الكتاب_الإلكتروني"
SHOTS = ROOT / "10_ملف_التوثيق/لقطات_الأدوات"
TEXTBOOK = OUTDIR / "صفحات_الكتاب_المدرسي"
E = html.escape
LET = "أبجد"
files = {}      # path in OEBPS -> bytes
manifest = []   # (id, href, media-type, props)


def add(href, data, mt, props=None, mid=None):
    files[href] = data if isinstance(data, bytes) else data.encode("utf-8")
    manifest.append((mid or "i%d" % len(manifest), href, mt, props))


def jpg(src, maxw=900, q=78):
    im = Image.open(src).convert("RGB")
    if im.width > maxw:
        im = im.resize((maxw, int(im.height * maxw / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=q, optimize=True); return b.getvalue()


IMG = {}
def image(key, src, maxw=900):
    if key not in IMG:
        href = "images/%s.jpg" % key
        add(href, jpg(src, maxw), "image/jpeg")
        IMG[key] = "../" + href
    return IMG[key]


def qr(key, url):
    href = "images/qr_%s.png" % key
    if href not in files:
        q = qrcode.QRCode(border=2, box_size=6); q.add_data(url); q.make(fit=True)
        b = io.BytesIO(); q.make_image(fill_color="#0B3C5D", back_color="white").save(b); add(href, b.getvalue(), "image/png")
    return "../" + href


# ------------------------------------------------------------------ CSS
CSS = """
@font-face{font-family:"Tajawal";src:url("../fonts/tajawal-400.ttf");font-weight:400}
@font-face{font-family:"Tajawal";src:url("../fonts/tajawal-700.ttf");font-weight:700}
@font-face{font-family:"Baloo Bhaijaan 2";src:url("../fonts/baloo-800.ttf");font-weight:800}
body{font-family:"Tajawal","Geeza Pro","Segoe UI",Tahoma,sans-serif;color:#17323F;line-height:1.75;margin:0;padding:0 4%;background:#FFF9EF}
h1,h2,h3{font-family:"Baloo Bhaijaan 2","Tajawal",sans-serif;font-weight:800;color:#0B3C5D;line-height:1.35}
h1{font-size:1.7em;margin:.4em 0 .3em}
h2{font-size:1.3em;color:#1B7F8C;margin:1em 0 .3em}
h3{font-size:1.1em;margin:.8em 0 .2em}
p{margin:.35em 0}
a{color:#1B7F8C}
.ribbon{display:block;margin:0 0 .6em;padding:.35em .7em;border-radius:6px;font-family:"Baloo Bhaijaan 2","Tajawal",sans-serif;font-weight:800;color:#fff;font-size:.9em}
.ribbon.st{background:#EF6A4C}
.ribbon.ac{background:#0B3C5D}
.ribbon .no{float:left;opacity:.85}
.card{background:#fff;border-radius:14px;padding:.6em .9em;margin:.7em 0;border-top:5px solid #58B9C4;box-shadow:0 2px 6px rgba(11,60,93,.12)}
.card.p1{border-top-color:#D9822B}.card.p2{border-top-color:#1B7F8C}.card.p3{border-top-color:#3B4FA8}.card.pg{border-top-color:#EF6A4C}
.obj{background:#F5E6C8;border-right:7px solid #EF6A4C;border-radius:12px;padding:.6em .9em;margin:.6em 0;font-weight:700}
.note{background:#FFF1D6;border:2px dashed #F2B33D;border-radius:12px;padding:.5em .8em;margin:.6em 0;font-size:.95em}
.warn{background:#FDEDE8;border:2px dashed #EF6A4C;border-radius:12px;padding:.5em .8em;margin:.6em 0;font-size:.95em}
table{border-collapse:collapse;width:100%;margin:.6em 0;font-size:.88em}
th{background:#0B3C5D;color:#fff;padding:.35em .4em;font-weight:700}
td{border:1px solid #cfe0e5;padding:.35em .4em;vertical-align:top;background:#fff}
tr:nth-child(even) td{background:#F2F8F9}
.btn{display:inline-block;background:#1B7F8C;color:#fff !important;text-decoration:none;border-radius:999px;padding:.45em 1.1em;margin:.25em .15em;font-family:"Baloo Bhaijaan 2","Tajawal",sans-serif;font-weight:800}
.btn.coral{background:#EF6A4C}.btn.gold{background:#F2B33D;color:#0B3C5D !important}.btn.deep{background:#0B3C5D}
.btn.p1{background:#D9822B}.btn.p2{background:#1B7F8C}.btn.p3{background:#3B4FA8}
.url{text-align:left;font-family:monospace;font-size:.78em;word-break:break-all;color:#1B7F8C;margin:.1em 0 .5em}
.shot{text-align:center;margin:.6em 0}
.shot img{max-width:100%;max-height:70vh;border-radius:12px;border:3px solid #E6F6F7}
.shot .cap{font-size:.82em;color:#556670}
.qr{text-align:center}.qr img{width:120px;height:120px}
.cover{text-align:center;margin:0;padding:0}.cover img{max-width:100%;max-height:80vh}
ol,ul{padding-right:1.3em;padding-left:0;margin:.3em 0}
li{margin:.15em 0}
details{background:#fff;border:2px solid #E6F6F7;border-radius:12px;margin:.35em 0;padding:.35em .7em}
details summary{cursor:pointer;font-weight:700}
details .ok{color:#2E9E6B;font-weight:700}details .no{color:#D64545;font-weight:700}
.nav{display:block;text-align:center;margin:1.2em 0 .6em;font-size:.9em}
.nav a{margin:0 .4em}
.roles td{width:50%}
.toc li{margin:.35em 0}.toc a{text-decoration:none;font-weight:700}
.tag{display:inline-block;font-size:.75em;border-radius:999px;padding:0 .6em;color:#fff;margin-right:.3em}
.tag.st{background:#EF6A4C}.tag.ac{background:#0B3C5D}
.big{font-size:1.15em}
"""

PAGES = []  # (file, title, kind)


def page(fn, title, kind, body, no):
    rib = '<span class="ribbon %s">%s<span class="no">%d / 19</span></span>' % (
        "st" if kind == "st" else "ac", "🧒 صفحة التلميذ" if kind == "st" else "📘 صفحة أكاديمية (للمعلم والمحكّم)", no) if no else ""
    PAGES.append((fn, title, kind))
    return fn, title, kind, rib, body


def xhtml(title, rib, body, idx):
    prev = PAGES[idx - 1][0] if idx > 0 else None
    nxt = PAGES[idx + 1][0] if idx + 1 < len(PAGES) else None
    nav = '<p class="nav">' + ('<a href="%s">→ السابق</a>' % prev if prev else "") + '<a href="p05_contents.xhtml">☰ الفهرس</a>' + ('<a href="%s">التالي ←</a>' % nxt if nxt else "") + "</p>"
    if idx == 0:
        nav = '<p class="nav"><a href="%s">ابدأ ←</a></p>' % nxt
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="ar" xml:lang="ar" dir="rtl">\n'
            '<head><meta charset="UTF-8"/><title>%s</title><link rel="stylesheet" type="text/css" href="../css/book.css"/></head>\n<body>\n%s\n%s\n%s\n</body></html>') % (E(title), rib, body, nav)


def tbl(rows, head=True):
    h = "<table>"
    for i, r in enumerate(rows):
        tag = "th" if head and i == 0 else "td"
        h += "<tr>" + "".join("<%s>%s</%s>" % (tag, c, tag) for c in r) + "</tr>"
    return h + "</table>"


def esc_rows(rows):
    return [[E(str(c)).replace("\n", "<br/>") for c in r] for r in rows]


def link_block(label, path, cls="", qrkey=None):
    u = S.link(path)
    h = '<p><a class="btn %s" href="%s">%s</a></p><p class="url" dir="ltr">%s</p>' % (cls, E(u), E(label), E(u))
    if qrkey:
        h += '<p class="qr"><img src="%s" alt="رمز QR لـ %s"/></p>' % (qr(qrkey, u), E(label))
    return h


def shot(key, name, cap, maxw=800):
    src = SHOTS / (name + ".png")
    if not src.exists():
        return ""
    return '<div class="shot"><img src="%s" alt="%s"/><p class="cap">%s</p></div>' % (image(key, src, maxw), E(cap), E(cap))


def ul(items, ordered=False):
    t = "ol" if ordered else "ul"
    return "<%s>%s</%s>" % (t, "".join("<li>%s</li>" % E(x) for x in items), t)


def assess(a, url_path):
    h = '<p class="big"><b>%s</b></p>' % E(a["stem"])
    if a.get("table"):
        h += tbl(esc_rows(a["table"]))
    h += '<p>اختر إجابتك، ثم اضغط عليها لترى التغذية الراجعة:</p>'
    for i, o in enumerate(a["options"]):
        h += '<details><summary>(%s) %s</summary><p class="%s">%s</p><p>%s</p></details>' % (
            LET[i], E(o["t"]), "ok" if o["ok"] else "no", "✔ إجابة صحيحة" if o["ok"] else "✘ ليست هذه الإجابة – حاول مرة أخرى", E(o["fb"]))
    h += '<p class="note">💡 النسخة الإلكترونية التفاعلية (تحفظ نتيجتك وتمنحك اللآلئ وتفتح لك الخطوة التالية):</p>' + link_block("افتح التقييم التفاعلي", url_path, "coral")
    return h


# ================================================================== الصفحات
s, c, l, o = L["student"], L["course"], L["lesson"], L["objective"]
P = {p["id"]: p for p in L["paths"]}
pub_warn = "" if C.get("published") else '<p class="warn">⚠️ الروابط تعمل بعد تفعيل GitHub Pages لموقع الدرس.</p>'
build = []

# 1 الغلاف
cov = ROOT / "08_الهوية_البصرية_والصور/غلاف_الكتاب.jpg"
add("images/cover.jpg", jpg(cov, 1200, 85), "image/jpeg", "cover-image", "cover-img")
build.append(page("p01_cover.xhtml", "الغلاف وبيانات الطالب والمقرر", "ac",
    '<div class="cover"><img src="../images/cover.jpg" alt="غلاف كتاب النوخذة الصغير وقوى البحر"/></div>' +
    "<h1>النوخذة الصغير وقوى البحر</h1>" +
    tbl(esc_rows([["البند", "البيانات"], ["اسم الطالب", s["name"]], ["الرقم الجامعي", s["id"]], ["الشعبة", s["section"]],
                  ["المقرر", c["code"] + " – " + c["name"] + " (" + c["name_en"] + ")"], ["الكلية", c["college"]], ["الجامعة", c["university"]], ["الفصل الدراسي", c["semester"]]])), 0))

# 2 بيانات التكليف
build.append(page("p02_assignment.xhtml", "بيانات التكليف", "ac",
    "<h1>📋 بيانات التكليف</h1>" + tbl(esc_rows([["البند", "البيانات"], ["التكليف", L["assignment"]["title"]], ["المقرر", c["code"] + " – " + c["name"]], ["موعد التسليم", c["due"]]])) +
    '<div class="card"><h2>ما هذا الكتاب؟ (شرح مبسّط)</h2><p>%s</p></div>' % E(L["assignment"]["brief"]) +
    '<div class="card"><h2>كيف يعمل نظام التدريس الذكي (ITS) في هذا الدرس؟</h2>' + ul([
        "يبدأ التلميذ بالاختبار التشخيصي «بوصلة النوخذة» (20 سؤالًا – 100 درجة).",
        "تحدد الدرجة المسار تلقائيًا: أقل من 25 ← المسار الأول، من 25 إلى 75 ← الثاني، أكثر من 75 ← الثالث.",
        "في كل مسار نشاط غامر بتقنية مختلفة، ثم سؤال تقييم بتغذية راجعة.",
        "يلتقي الجميع في نشاط الهدف بالواقع المعزز عبر الويب (WebAR)، ثم التقييم النهائي للهدف."], True) + "</div>", 2))

# 3 بيانات الدرس + صفحات الكتاب
PICK = [("ص56", "ص 56 – التهيئة: «أنظر وأتساءل»"), ("ص60", "ص 60 – كيف تغيّر القوى الحركة؟ (مصدر عناصر الهدف)"), ("ص65", "ص 65 – كيف تؤثر القوى في التسارع؟")]
tb = [(TEXTBOOK / (n + ".jpg"), c) for n, c in PICK if (TEXTBOOK / (n + ".jpg")).exists()]
if not tb:
    tb = [(p, "صفحة من درس القوى والحركة") for p in sorted([p for p in TEXTBOOK.glob("*") if p.suffix.lower() in (".png", ".jpg", ".jpeg")])[:3]]
if tb:
    tbh = '<div class="card"><h2>الدرس في الكتاب صفحة بصفحة</h2>' + tbl(esc_rows([["الصفحة", "المحتوى"]] + l.get("sections", []))) + "</div>" + "".join('<div class="shot"><img src="%s" alt="%s"/><p class="cap">كتاب العلوم – الصف الرابع – الجزء الثاني: %s</p></div>' % (image("textbook%d" % i, p, 800), E(c), E(c)) for i, (p, c) in enumerate(tb))
else:
    tbh = '<p class="warn">📄 مكان صور صفحات الكتاب المدرسي (1–3 صفحات من درس «القوى والحركة»). ضع الصور في مجلد «09_الكتاب_الإلكتروني/صفحات_الكتاب_المدرسي» ثم أعد بناء الكتاب، فتظهر هنا تلقائيًا.</p>'
build.append(page("p03_lesson.xhtml", "بيانات الدرس", "ac",
    "<h1>📚 بيانات الدرس</h1>" + tbl(esc_rows([["البند", "البيانات"], ["المادة", l["subject"]], ["الصف", l["grade"]], ["الفصل الدراسي", l["term"]], ["الوحدة", l["unit"]], ["الدرس", l["title"]], ["المدة", l["duration"]], ["الكتاب", l["book"]]])) +
    '<p><b>رابط الكتاب المدرسي الرسمي:</b></p><p class="url" dir="ltr">%s</p>' % E(l["book_url"]) + "<h2>من الكتاب المدرسي</h2>" + tbh, 3))

# 4 الهدف
build.append(page("p04_objective.xhtml", "الهدف التعليمي", "ac",
    "<h1>🎯 الهدف التعليمي</h1>" + '<p class="obj">%s</p><p class="note">%s</p>' % (E(o["text"]), E(o["techs_note"])) + "<p><b>المستوى:</b> %s</p><p>%s</p>" % (E(o["level"]), E(o["level_why"])) +
    "<h2>فحص SMART</h2>" + tbl(esc_rows([["المعيار", "كيف يتحقق"]] + o["smart"])) +
    '<div class="card pg"><h2>🧒 هدفك بلغتك يا نوخذة</h2><p class="big">في نهاية الرحلة ستشاهد سفينة تتحرك بالواقع المعزز، وتقول مثل المحقّق: <b>ما القوة؟ (دفع أم سحب) – إلى أين؟ – كبيرة أم صغيرة؟ – ماذا فعلت بالسفينة؟</b> ومعك دليل من ملاحظتك. تنجح إذا ميّزت القوة تمييزًا صحيحًا في 3 مواقف من 4.</p></div>', 4))

# 5 الفهرس التفاعلي (يُملأ لاحقًا)
build.append(page("p05_contents.xhtml", "الفهرس التفاعلي", "st", "__TOC__", 5))

# 6 تعليمات المتعلم
build.append(page("p06_instructions.xhtml", "تعليمات المتعلم", "st",
    "<h1>🧭 تعليماتك قبل الإبحار</h1>" + '<div class="card">' + ul([
        "اقرأ هدفك في الصفحة 4: ستتعلم كيف تميّز القوة التي تغيّر حركة سفينة.",
        "ابدأ بالاختبار التشخيصي «بوصلة النوخذة» (صفحة 7). أجب وحدك بهدوء؛ ليس امتحانًا للعلامة.",
        "انظر إلى درجتك: ستخبرك البوصلة بمسارك. اضغط زر مسارك فقط.",
        "في مسارك: نفّذ النشاط خطوة خطوة، واستخدم زر 🔊 لتسمع، وزر 💡 للتلميح.",
        "أجب عن سؤال تقييم مسارك، واقرأ التغذية الراجعة جيدًا. إن أخطأت فراجع وحاول مرة أخرى.",
        "انتقل إلى «ميدان القوى المعزّز»: اطبع بطاقة الميدان ووجّه الكاميرا نحوها.",
        "حلّل المواقف الأربعة، ثم أجب عن سؤال تقييم الهدف.",
        "اجمع اللآلئ ⚪ في كل مرحلة، وراقب خريطة الرحلة وهي تتلوّن!"], True) + "</div>" +
    '<div class="card"><h2>تحتاج إلى</h2>' + ul(["هاتف أو جهاز لوحي أو حاسوب متصل بالإنترنت.", "سماعة أذن (اختياري).", "بطاقة الميدان مطبوعة (لنشاط الواقع المعزز)."]) + "</div>" +
    link_block("🗺️ افتح خريطة الرحلة (الصفحة الرئيسة)", "index.html", "deep", "home"), 6))

# 7 واجهة الاختبار التشخيصي
build.append(page("p07_diagnostic.xhtml", "واجهة الاختبار التشخيصي", "st",
    "<h1>🧭 بوصلة النوخذة: الاختبار التشخيصي</h1>" + '<div class="card">' + ul([
        "20 سؤال اختيار من متعدد، لكل سؤال 5 درجات (المجموع 100).",
        "تبدأ الأسئلة سهلة ثم تصعب تدريجيًا.",
        "اقرأ السؤال وانظر إلى الصورة، واضغط 🔊 لتسمعه.",
        "في النهاية تظهر درجتك وجدول مهاراتك وزر مسارك."]) + "</div>" +
    shot("s02", "02_الاختبار_البداية", "واجهة بداية الاختبار") + shot("s03", "03_الاختبار_سؤال", "سؤال من الاختبار بالصور والصوت") +
    '<p><a class="btn coral" href="p08_diagnostic_link.xhtml">انتقل إلى رابط الاختبار ←</a></p>', 7))

# 8 رابط الاختبار
gform = C.get("google_form_url") or ""
build.append(page("p08_diagnostic_link.xhtml", "رابط الاختبار التشخيصي", "st",
    "<h1>🔗 رابط الاختبار التشخيصي</h1>" + pub_warn +
    "<h2>النسخة التفاعلية (تصحّح فورًا وتوجّهك إلى مسارك)</h2>" + link_block("ابدأ اختبار بوصلة النوخذة", "diagnostic/index.html", "coral", "diag") +
    "<h2>نسخة Google Forms</h2>" + (link_block("افتح نموذج جوجل", gform, "", "gform") if gform else
    '<p class="note">تُنشأ نسخة Google Forms بالسكربت المرفق (createDiagnosticForm.gs)، ويُضاف رابطها هنا بعد إنشائها.</p>') +
    shot("s04", "04_الاختبار_النتيجة_والتوجيه", "بعد الانتهاء: الدرجة من 100 وجدول المهارات وزر المسار", 600), 8))

# 9 جدول المتطلبات والأسئلة
rows = [["المتطلب السابق", "الرمز", "المعرفة / المهارة الفرعية", "النوع", "الأسئلة", "الإجابات", "الصعوبة"]]
for pr in D["prereqs"]:
    for sb in pr["subs"]:
        qs = [q for q in D["questions"] if q["sub"] == sb["id"]]
        rows.append([pr["id"] + " " + pr["title"], sb["id"], sb["text"], sb["kind"], "، ".join(str(q["n"]) for q in qs),
                     "، ".join("%d(%s)" % (q["n"], LET[q["answer"]]) for q in qs), "، ".join(q["level"] for q in qs)])
rows.append(["المجموع", "10", "5 معارف + 5 مهارات", "", "20 سؤالًا × 5 = 100", "", "10 سهلة، 5 متوسطة، 5 صعبة"])
build.append(page("p09_spec.xhtml", "جدول المتطلبات السابقة والأسئلة", "ac",
    "<h1>📊 المتطلبات السابقة والأسئلة (جدول المواصفات)</h1><p>كل معرفة/مهارة فرعية يقيسها سؤالان (سهل ثم أصعب). البدائل الخاطئة مصممة لتكشف الأخطاء الشائعة.</p>" + tbl(esc_rows(rows)), 9))

# 10 التوجيه
band_btn = {"path1": ("p1", "p11_path1.xhtml"), "path2": ("p2", "p12_path2.xhtml"), "path3": ("p3", "p13_path3.xhtml")}
build.append(page("p10_routing.xhtml", "واجهة التوجيه إلى المسارات", "st",
    "<h1>🧭 إلى أين تشير بوصلتك؟</h1><p class=\"big\">انظر إلى درجتك في الاختبار، ثم اضغط زر مسارك:</p>" +
    "".join('<div class="card %s"><h2>%s</h2><p><b>درجتك: %s</b></p><p><a class="btn %s" href="%s">ادخل هذا المسار ←</a></p></div>' % (
        band_btn[b["id"]][0], E(b["name"]), E(b["rule"]), band_btn[b["id"]][0], band_btn[b["id"]][1]) for b in D["bands"]) +
    '<p class="note">في النسخة التفاعلية من الاختبار يظهر لك زر مسارك تلقائيًا بعد الانتهاء.</p>', 10))

# 11–13 المسارات
PSHOT = {"path1": [("s05", "05_المسار1_محطة1", "المحطة الأولى في لعبة ميناء القوى")],
         "path2": [("s06", "06_المسار2_المحاكي", "محاكي الشراع: تنبّأ – لاحظ – فسّر")],
         "path3": [("s07", "07_المسار3_الواقع_الافتراضي", "غوصة الهيرات بالواقع الافتراضي 360°"), ("s08", "08_المسار3_محطة_السيب", "محطة شدّ السيب: القوى المتوازنة وغير المتوازنة")]}
for n, pid in enumerate(["path1", "path2", "path3"]):
    p = P[pid]; a = p["activity"]; e = S.EXTRA[pid]; cls = "p%d" % (n + 1)
    head = "المحتوى الإثرائي" if pid == "path3" else "المعرفة/المهارة المفقودة المتوقعة"
    body = ("<h1>%s</h1><p><b>%s</b> – مسار قبل الدرس مرتبط بنتيجتك في الاختبار التشخيصي</p>" % (E(p["name"]), E(p["band"])) +
            '<div class="card %s"><h2>🧭 مهارات مساري (قبل الدرس)</h2>%s</div>' % (cls, ul(p["skills"], True)) +
            ('<div class="card %s"><h2>📘 جدول الفاقد المتوقع</h2><p>%s</p>%s</div>' % (cls, E(p["loss_note"]), tbl(esc_rows([["الرمز في الاختبار", "المعرفة/المهارة المفقودة المتوقعة", "السؤال الأصعب", "كيف يعالجها النشاط"]] + [list(r) for r in p["loss_table"]]))) if p.get("loss_table") else "") +
            '<div class="card %s"><h2>%s</h2><p>%s</p>%s</div>' % (cls, "📘 جدول الإثراء" if pid == "path3" else "📘 جدول الفاقد المتوقع", E(p["loss_intro"]), tbl(esc_rows([["الرمز في الاختبار", head, "أسئلة الاختبار", "كيف يعالجها النشاط"]] + [[r[0], r[1], S.path_qs(r[0]), r[2]] for r in p["table"]]))) +
            '<div class="card %s"><h2>🎮 النشاط: %s</h2><p><b>التقنية الغامرة:</b> %s</p><p><b>الاستراتيجية:</b> %s</p><p><b>لماذا؟</b> %s</p><p><b>كيف تتقدم:</b> %s</p></div>' % (cls, E(a["name"]), E(a["tech"]), E(a["strategy"]), E(a["why_tech"]), E(e["progress"])) +
            "".join(shot(k, f, cap) for k, f, cap in PSHOT[pid]) +
            '<div class="card %s"><h2>🧒 تعليماتك</h2>%s</div>' % (cls, ul(a["steps"], True)) +
            tbl([["👩‍🏫 دور المعلم", "🧒 دورك أنت"], [ul(a["teacher"]), ul(a["student"])]]) +
            pub_warn + link_block("ابدأ النشاط", pid + "/index.html", cls, pid) +
            '<div class="card %s"><h2>✅ تقييم المسار (سؤال واحد)</h2>%s</div>' % (cls, assess(p["assessment"], pid + "/quiz.html")) +
            '<p><a class="btn coral" href="p14_links.xhtml">أنهيت مساري ← إلى الروابط ونشاط الهدف</a></p>')
    build.append(page("p%d_%s.xhtml" % (11 + n, pid), p["name"], "st", body, 11 + n))

# 14 الروابط
build.append(page("p14_links.xhtml", "جميع الروابط ورموز QR", "st",
    "<h1>🔗 الروابط ورموز QR</h1>" + pub_warn +
    '<div class="card"><h2>داخل الكتاب</h2><p><a class="btn p1" href="p11_path1.xhtml">ميناء القوى</a><a class="btn p2" href="p12_path2.xhtml">عرض البحر</a><a class="btn p3" href="p13_path3.xhtml">هيرات اللؤلؤ</a><a class="btn coral" href="p15_goal.xhtml">🎯 نشاط الهدف</a></p>'
    '<p>إن واجهت صعوبة في نشاط الهدف ارجع إلى: <b>ميناء القوى</b> (الدفع والسحب والاتجاه) أو <b>عرض البحر</b> (السرعة والمسافة). وإن أنهيت مسارك مبكرًا جرّب «غوصة الهيرات» للإثراء.</p></div>' +
    '<div class="card"><h2>📲 جميع الروابط ورموز QR</h2><p>كل روابط الدرس هنا؛ اضغط الزر، أو امسح رمز QR بكاميرا الهاتف.</p></div>' +
    "".join('<div class="card"><h2>%d. %s</h2>%s</div>' % (i, E(lab), link_block("افتح الرابط", u, "", "l%02d" % i)) for i, (lab, u) in enumerate(S.LINKS, 1)), 14))

# 15 واجهة الهدف
build.append(page("p15_goal.xhtml", "واجهة الهدف", "st",
    "<h1>🎯 نشاط الهدف: جولة 360° + ميدان القوى المعزّز</h1>" + '<p class="obj"><b>هدف الدرس (واحد – مستوى التحليل):</b> %s</p><p class="note">%s</p>' % (E(o["text"]), E(o["techs_note"])) +
    '<div class="card pg"><h2>🌐 الخطوة 1: جولة 360° في ميناء المحرّق (10 دقائق)</h2><p>بيئة غامرة بزاوية 360°: تقف على رصيف الميناء وتلتفت حولك، فتجد أربعة مواقف (أمامك ويمينك وخلفك ويسارك). شاهد كل موقف، ثم ميّز نوع القوة واتجاهها ومقدارها وأثرها، واختر دليلك. بعد الإجابة الصحيحة يظهر سهم القوة.</p>%s%s</div>' % (pub_warn, link_block("🌐 افتح جولة 360°", "goal/harbor360.html", "coral", "h360")) +
    shot("s18", "18_الهدف_جولة_360", "جولة 360° في ميناء المحرّق: موقف «دفعة الريح» وآثار اللآلئ", 700) +
    shot("s19", "19_الهدف_جولة_360_لوحة_التمييز", "لوحة التمييز في جولة 360° مع التغذية الراجعة", 600) +
    '<div class="card pg"><h2>فكّر كالمحقّق</h2>' + tbl([["ادّعاء", "دليل", "تفسير"], ["ما نوع القوة؟ ما اتجاهها؟ ما مقدارها؟ ما أثرها؟", "ماذا رأيت؟ هل تباعدت اللآلئ خلف السفينة أم تقاربت؟", "لماذا تغيّرت الحركة؟ اربط القوة بما حدث."]]) + "</div>" +
    '<div class="card pg"><h2>📱 الخطوة 2: مواقف الإتقان الأربعة في الواقع المعزز</h2>' + ul([x["title"] + ": " + x["agent"] for x in L["goal"]["situations"]], True) + "</div>" +
    shot("s12", "12_نشاط_الهدف_الصفحة", "صفحة نشاط الهدف", 600) +
    '<p><a class="btn coral" href="p16_webar.xhtml">ابدأ نشاط الواقع المعزز ←</a></p>', 15))

# 16 نشاط WebAR
ga = L["goal"]["activity"]
build.append(page("p16_webar.xhtml", "نشاط الواقع المعزز WebAR", "st",
    "<h1>📱 نشاط الواقع المعزز (WebAR)</h1>" + '<div class="card pg"><p><b>التقنية:</b> %s</p><p><b>الاستراتيجية:</b> %s</p><p><b>لماذا؟</b> %s</p></div>' % (E(ga["tech"]), E(ga["strategy"]), E(ga["why_tech"])) +
    '<div class="card pg"><h2>🧒 تعليماتك</h2>%s</div>' % ul(ga["steps"], True) +
    '<div class="card pg"><h2>1) بطاقة الميدان</h2><p>اطبعها أو افتحها على شاشة أخرى، وضع «البحر المفتوح» قريبًا منك.</p><div class="shot"><img src="%s" alt="علامة Hiro لبطاقة الميدان" style="max-width:220px"/></div>%s</div>' % (
        image("hiro", ROOT / "docs/marker/hiro.png", 500), link_block("بطاقة الميدان للطباعة", "marker/index.html", "gold")) +
    '<div class="card pg"><h2>2) افتح الواقع المعزز</h2>%s%s</div>' % (pub_warn, link_block("📷 افتح الواقع المعزز", "goal/ar.html", "coral", "ar")) +
    shot("s17", "17_الواقع_المعزز_كاميرا_محاكاة", "الميدان يظهر فوق البطاقة في صورة الكاميرا (اختبار بكاميرا محاكاة)", 640) +
    shot("s14", "14_الهدف_تحقق_بالتجربة_وتلميح", "تحقّق بالتجربة: السفينة الذهبية = إجابتك، والحقيقية = الموقف", 700) +
    '<div class="card"><h2>لا توجد كاميرا؟</h2><p>افتح المعاينة ثلاثية الأبعاد؛ فيها المواقف والأسئلة نفسها.</p>%s</div>' % link_block("🧊 المعاينة ثلاثية الأبعاد", "goal/ar.html?mode=3d", "deep") +
    '<div class="note"><b>إذا لم تعمل الكاميرا:</b> افتح الرابط في Chrome أو Safari (لا من داخل تطبيقات المحادثة)، وتأكد أنه يبدأ بـ https://، واضغط «سماح» للكاميرا، واجعل الإضاءة جيدة والبطاقة كاملة في الصورة.</div>' +
    tbl([["👩‍🏫 دور المعلم", "🧒 دورك أنت"], [ul(ga["teacher"]), ul(ga["student"])]]), 16))

# 17 تقييم الهدف
ga2 = L["goal"]["assessment"]
build.append(page("p17_goal_assessment.xhtml", "التقييم النهائي للهدف", "st",
    "<h1>🏅 تقييم الهدف: المحقّق البحري</h1>" + '<div class="card pg">%s</div>' % assess(ga2, "goal/quiz.html") +
    '<div class="card"><h2>متى أكون قد حققت الهدف؟</h2>' + ul(["حلّلت 3 مواقف على الأقل من 4 تحليلًا صحيحًا في ميدان القوى.", "وأجبت عن سؤال المحقّق البحري إجابة صحيحة."]) +
    "<h2>لم أحققه بعد؟</h2>" + ul(["أعد الموقف الذي أخطأت فيه، واستخدم «تحقّق بالتجربة» لتقارن الحركتين.", "أخطأت في نوع القوة؟ راجع محطة «ادفع أو اسحب» في ميناء القوى.", "أخطأت في المقدار أو الأثر؟ راجع مهمة السرعة في محاكي الشراع.", "اطلب من معلمك أو زميلك أن تشرحا معًا موقفًا واحدًا (فكّر – زاوج – شارك)."]) + "</div>", 17))

# 18 الخطة
planpdf = ROOT / "07_الخطة_التعليمية/الخطة_التعليمية_القوى_والحركة.pdf"
tmp = ROOT / "tools/.plan_pages"; shutil.rmtree(tmp, ignore_errors=True); tmp.mkdir()
subprocess.run(["pdftoppm", "-r", "110", "-jpeg", str(planpdf), str(tmp / "pl")], check=True)
pl = "".join('<div class="shot"><img src="%s" alt="الخطة التعليمية – صفحة %d"/></div>' % (image("plan%d" % i, f, 1200), i + 1) for i, f in enumerate(sorted(tmp.glob("*.jpg"))))
pubplan = ROOT / "docs/plan"; pubplan.mkdir(exist_ok=True)
shutil.copy(planpdf, pubplan / "lesson-plan.pdf")
shutil.copy(planpdf.with_suffix(".docx"), pubplan / "lesson-plan.docx")
build.append(page("p18_plan.xhtml", "الخطة التعليمية", "ac",
    "<h1>🗂️ الخطة التعليمية</h1><p>الخطة مكتوبة في قالب الكلية المعتمد (معلومات عامة، معلومات الدرس، المحتوى، TPACK)، وهي مرفقة بهذا الكتاب <b>رابطًا</b> يفتح ملفها كاملًا:</p>"
    + link_block("📄 افتح الخطة التعليمية (PDF)", "plan/lesson-plan.pdf", "", "plan")
    + link_block("📝 نسخة Word من الخطة", "plan/lesson-plan.docx")
    + "<h2>معاينة سريعة لصفحات الخطة</h2>" + pl, 18))
shutil.rmtree(tmp, ignore_errors=True)

# 19 المراجع
refs = "".join("<h2>%s</h2>%s" % (E(g["title"]), "".join('<p style="padding-right:2em;text-indent:-2em">%s</p>' % E(x) for x in sorted(g["items"]))) for g in R["groups"])
build.append(page("p19_references.xhtml", "المراجع", "ac", "<h1>📖 المراجع (APA 7)</h1><p style=\"font-size:.85em\">%s</p>%s" % (E(R["note"]), refs), 19))

# ---------- الفهرس التفاعلي
toc = '<h1>☰ الفهرس التفاعلي</h1><p>اضغط أي عنوان للانتقال إليه. <span class="tag st">تلميذ</span> صفحات موجّهة إليك، و<span class="tag ac">أكاديمي</span> صفحات للمعلم والمحكّم.</p><ol class="toc">'
for fn, title, kind in PAGES:
    toc += '<li><a href="%s">%s</a> <span class="tag %s">%s</span></li>' % (fn, E(title), kind, "تلميذ" if kind == "st" else "أكاديمي")
toc += "</ol>"

for i, (fn, title, kind, rib, body) in enumerate(build):
    if body == "__TOC__": body = toc
    add("text/" + fn, xhtml(title, rib, body, i), "application/xhtml+xml", None, fn.split(".")[0])

# ---------- nav + ncx + css + fonts
nav = ('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="ar" xml:lang="ar" dir="rtl"><head><meta charset="UTF-8"/><title>المحتويات</title><link rel="stylesheet" type="text/css" href="css/book.css"/></head><body>'
       '<nav epub:type="toc" id="toc"><h1>المحتويات</h1><ol>' + "".join('<li><a href="text/%s">%s</a></li>' % (fn, E(t)) for fn, t, k in PAGES) + "</ol></nav>"
       '<nav epub:type="landmarks" hidden=""><ol><li><a epub:type="cover" href="text/p01_cover.xhtml">الغلاف</a></li><li><a epub:type="toc" href="text/p05_contents.xhtml">الفهرس</a></li><li><a epub:type="bodymatter" href="text/p06_instructions.xhtml">بداية الدرس</a></li></ol></nav></body></html>')
add("nav.xhtml", nav, "application/xhtml+xml", "nav", "nav")
add("css/book.css", CSS, "text/css")
for f in ["tajawal-400.ttf", "tajawal-700.ttf", "baloo-800.ttf"]:
    add("fonts/" + f, (ROOT / "docs/assets/fonts" / f).read_bytes(), "font/ttf")
BOOKID = "urn:uuid:" + str(uuid.uuid5(uuid.NAMESPACE_URL, "tcit419-nakhoda-forces-" + s["id"]))
ncx = ('<?xml version="1.0" encoding="UTF-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="ar"><head><meta name="dtb:uid" content="%s"/></head><docTitle><text>النوخذة الصغير وقوى البحر</text></docTitle><navMap>' % BOOKID +
       "".join('<navPoint id="n%d" playOrder="%d"><navLabel><text>%s</text></navLabel><content src="text/%s"/></navPoint>' % (i + 1, i + 1, E(t), fn) for i, (fn, t, k) in enumerate(PAGES)) + "</navMap></ncx>")
add("toc.ncx", ncx, "application/x-dtbncx+xml", None, "ncx")

now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
opf = ['<?xml version="1.0" encoding="UTF-8"?>',
       '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="ar" dir="rtl">',
       '<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">',
       '<dc:identifier id="bookid">%s</dc:identifier>' % BOOKID,
       '<dc:title>النوخذة الصغير وقوى البحر – درس القوى والحركة</dc:title>',
       '<dc:creator>%s</dc:creator>' % E(s["name"]),
       '<dc:language>ar</dc:language>',
       '<dc:subject>العلوم – الصف الرابع الابتدائي – القوى والحركة</dc:subject>',
       '<dc:description>%s</dc:description>' % E(L["assignment"]["brief"]),
       '<dc:publisher>%s – %s</dc:publisher>' % (E(c["college"]), E(c["university"])),
       '<dc:date>2026-12-18</dc:date>',
       '<meta property="dcterms:modified">%s</meta>' % now,
       '<meta name="cover" content="cover-img"/>',
       '</metadata><manifest>']
for mid, href, mt, props in manifest:
    pr = props
    if href.startswith("text/") and ("../images/" in files[href].decode("utf-8") and False):
        pr = props
    opf.append('<item id="%s" href="%s" media-type="%s"%s/>' % (mid, href, mt, ' properties="%s"' % pr if pr else ""))
opf.append('</manifest><spine toc="ncx" page-progression-direction="rtl">')
opf += ['<itemref idref="%s"/>' % fn.split(".")[0] for fn, t, k in PAGES]
opf.append("</spine></package>")

out = OUTDIR / "النوخذة_الصغير_وقوى_البحر.epub"
with zipfile.ZipFile(out, "w") as z:
    z.writestr(zipfile.ZipInfo("mimetype"), "application/epub+zip", compress_type=zipfile.ZIP_STORED)
    z.writestr("META-INF/container.xml", '<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>', compress_type=zipfile.ZIP_DEFLATED)
    z.writestr("OEBPS/content.opf", "\n".join(opf), compress_type=zipfile.ZIP_DEFLATED)
    for href, data in files.items():
        z.writestr("OEBPS/" + href, data, compress_type=zipfile.ZIP_DEFLATED)
print("epub:", out.name, "%.2f MB" % (out.stat().st_size / 1048576), "pages", len(PAGES))
