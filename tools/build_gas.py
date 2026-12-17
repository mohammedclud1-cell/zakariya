# -*- coding: utf-8 -*-
"""يولّد سكربت Google Apps Script ينشئ اختبار «بوصلة النوخذة» في Google Forms من content/diagnostic.json."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
D = json.loads((ROOT / "content/diagnostic.json").read_text(encoding="utf-8"))
C = json.loads((ROOT / "tools/config.json").read_text(encoding="utf-8"))
OUT = ROOT / "02_الاختبار_التشخيصي"
imgs = {int(p.stem[1:]) for p in (ROOT / "docs/assets/qimg").glob("q*.png")}
qs = []
for q in D["questions"]:
    qs.append({"n": q["n"], "sub": q["sub"], "level": q["level"], "stem": q["stem"], "options": q["options"],
               "answer": q["answer"], "why": q["why"], "img": ("q%02d.png" % q["n"]) if q["n"] in imgs else ""})
bands = D["bands"]
js = """/**
 * إنشاء الاختبار التشخيصي «بوصلة النوخذة» في Google Forms تلقائيًا
 * مقرر TCIT419 – درس «القوى والحركة» – العلوم – الصف الرابع
 * الاستخدام: script.google.com ← مشروع جديد ← الصق هذا الملف ← اختر الدالة createDiagnosticForm ← تشغيل ← اسمح بالأذونات.
 * مولَّد تلقائيًا من content/diagnostic.json (لا تعدّل الأسئلة هنا؛ عدّلها في ملف البيانات وأعد التوليد).
 */
var BASE_URL = %(base)s;          // رابط الموقع المنشور (GitHub Pages) – تُحمَّل منه صور الأسئلة وروابط المسارات
var IMG_URL  = BASE_URL + "assets/qimg/";
var POINTS   = %(pts)d;
var QUESTIONS = %(qs)s;

function createDiagnosticForm() {
  var form = FormApp.create("بوصلة النوخذة – الاختبار التشخيصي (القوى والحركة)");
  form.setIsQuiz(true);
  form.setTitle("🧭 بوصلة النوخذة – الاختبار التشخيصي");
  form.setDescription(
    "مرحبًا أيها النوخذة الصغير! قبل أن نبحر في درس «القوى والحركة» نريد أن نعرف ماذا تعرف.\\n" +
    "• 20 سؤالًا، لكل سؤال 5 درجات (المجموع 100).\\n" +
    "• اقرأ السؤال وانظر إلى الصورة، ثم اختر إجابة واحدة.\\n" +
    "• ليس هذا امتحانًا للعلامة؛ إنه بوصلة تختار لك الطريق البحري المناسب.");
  form.setShuffleQuestions(false);
  form.setProgressBar(true);
  form.setLimitOneResponsePerUser(false);
  form.setCollectEmail(false);
  form.setShowLinkToRespondAgain(false);

  form.addTextItem().setTitle("اكتب اسمك الثلاثي").setRequired(true);
  form.addListItem().setTitle("الصف والشعبة").setChoiceValues(["4/1", "4/2", "4/3", "4/4", "4/5"]).setRequired(true);

  QUESTIONS.forEach(function (q) {
    if (q.img) {
      try {
        var blob = UrlFetchApp.fetch(IMG_URL + q.img).getBlob();
        form.addImageItem().setImage(blob).setTitle("صورة السؤال " + q.n).setAlignment(FormApp.Alignment.CENTER);
      } catch (e) {
        Logger.log("تعذّر تحميل صورة السؤال " + q.n + ": " + e + " – تحقق من BASE_URL أو أضف الصورة يدويًا.");
      }
    }
    var item = form.addMultipleChoiceItem();
    item.setTitle(q.n + ". " + q.stem)
        .setHelpText("المهارة الفرعية " + q.sub + " • " + q.level)
        .setPoints(POINTS)
        .setRequired(true);
    item.setChoices(q.options.map(function (opt, i) { return item.createChoice(opt, i === q.answer); }));
    item.setFeedbackForCorrect(FormApp.createFeedback().setText("أحسنت! " + q.why).build());
    item.setFeedbackForIncorrect(FormApp.createFeedback().setText("الإجابة الصحيحة: «" + q.options[q.answer] + "». " + q.why).build());
  });

  form.setConfirmationMessage(
    "🧭 انتهت البوصلة! اضغط «عرض النتيجة» لترى درجتك من 100.\\n\\n" +
%(bandmsg)s
    "\\nانسخ الرابط المناسب لدرجتك وافتحه، أو عُد إلى الكتاب الإلكتروني واضغط زر مسارك.");

  // جدول بيانات للمعلم مع عمود يحدد المسار تلقائيًا
  var ss = SpreadsheetApp.create("نتائج بوصلة النوخذة");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000);
  var guide = ss.insertSheet("دليل التوجيه");
  guide.getRange("A1:C1").setValues([["الدرجة", "المسار", "الرابط"]]);
  guide.getRange("A2:C4").setValues([
%(bandrows)s
  ]);
  guide.setRightToLeft(true);

  Logger.log("✅ تم إنشاء الاختبار.");
  Logger.log("رابط التحرير: " + form.getEditUrl());
  Logger.log("رابط الطالب: " + form.getPublishedUrl());
  Logger.log("جدول النتائج: " + ss.getUrl());
  Logger.log("خطوة يدوية: من «الإعدادات ← الاختبارات» تأكد أن «إصدار الدرجات» = «فورًا بعد كل إرسال»، وفعّل إظهار «الإجابات الصحيحة» و«قيم النقاط».");
}
"""
links = {"path1": "path1/index.html", "path2": "path2/index.html", "path3": "path3/index.html"}
bandmsg = "\n".join('    "• %s ← %s: " + BASE_URL + "%s\\n" +' % (b["rule"], b["name"], links[b["id"]]) for b in bands)
bandrows = ",\n".join('    ["%s", "%s", BASE_URL + "%s"]' % (b["rule"], b["name"], links[b["id"]]) for b in bands)
src = js % {"base": json.dumps(C["base_url"]), "pts": D["points_per_question"],
            "qs": json.dumps(qs, ensure_ascii=False, indent=1), "bandmsg": bandmsg, "bandrows": bandrows}
FIX = """

/**
 * إصلاح الدرجات: يفتح آخر نموذج أنشأه السكربت، ويعطي كل سؤال اختيار من متعدد 5 درجات،
 * ويتحقق من وجود إجابة صحيحة لكل سؤال، ويكتب المجموع في سجل التنفيذ (يجب أن يكون 100).
 * الاستخدام: اختر الدالة fixPoints ← تشغيل ← اسمح بالأذونات إن طُلبت.
 */
function fixPoints() {
  var NAME = "بوصلة النوخذة – الاختبار التشخيصي (القوى والحركة)";
  var files = DriveApp.getFilesByName(NAME), file = null;
  while (files.hasNext()) { var f = files.next(); if (!file || f.getDateCreated() > file.getDateCreated()) file = f; }
  if (!file) { Logger.log("لم أجد النموذج باسم: " + NAME); return; }
  var form = FormApp.openById(file.getId());
  form.setIsQuiz(true);
  var items = form.getItems(FormApp.ItemType.MULTIPLE_CHOICE), before = 0, total = 0;
  items.forEach(function (it) {
    var mc = it.asMultipleChoiceItem();
    before += mc.getPoints();
    mc.setPoints(POINTS);
    total += mc.getPoints();
    var hasKey = mc.getChoices().some(function (c) { return c.isCorrectAnswer(); });
    if (!hasKey) Logger.log("⚠️ لا توجد إجابة صحيحة محددة في: " + mc.getTitle());
  });
  Logger.log("عدد الأسئلة: " + items.length + " • المجموع قبل الإصلاح: " + before + " • المجموع الآن: " + total);
  Logger.log("رابط التحرير: " + form.getEditUrl());
}
"""
src = src + FIX
(OUT / "createDiagnosticForm.gs").write_text(src, encoding="utf-8")
print("gas written", len(src))
