# -*- coding: utf-8 -*-
"""يولّد ملفات Word (وPDF) للمراحل 1–8 و10–11 في مجلداتها المرقمة."""
import sys, pathlib, shutil
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from docx_rtl import Doc, to_pdf
import sections as S
ROOT = S.ROOT

def make(folder, name, title, fn, landscape=False, pdf=True):
    d = Doc(landscape=landscape)
    d.h(title, 0)
    d.p(S.L["theme"]["name"] + " • " + S.L["lesson"]["subject"] + " – " + S.L["lesson"]["grade"] + " • درس «" + S.L["lesson"]["title"] + "»", center=True, color=S.__dict__.get("GREY"))
    d.p(S.L["student"]["name"] + " – " + S.L["student"]["id"] + " – الشعبة " + S.L["student"]["section"] + " • " + S.L["course"]["code"], center=True, size=10)
    fn(d)
    out = ROOT / folder / (name + ".docx")
    d.save(out)
    if pdf:
        to_pdf(out, out.parent)
    print("✓", out.relative_to(ROOT))

make("01_التحليل_التربوي_والهدف", "التحليل_التربوي_والهدف", "التحليل التربوي والهدف التعليمي", S.sec_analysis)
make("02_الاختبار_التشخيصي", "الاختبار_التشخيصي_وجدول_المواصفات", "الاختبار التشخيصي «بوصلة النوخذة»", lambda d: (S.sec_diagnostic(d), d.url("النسخة التفاعلية من الاختبار:", S.link("diagnostic/index.html"))))
make("03_مسارات_التعلم", "مسارات_التعلم", "مسارات التعلم الثلاثة", S.sec_paths)
make("04_التقنيات_والأنشطة_الغامرة", "بطاقات_الأنشطة_الغامرة_TPACK", "التقنيات والأنشطة الغامرة", S.sec_activities)
make("05_التقييمات_الإلكترونية", "التقييمات_الإلكترونية", "التقييمات الإلكترونية", lambda d: (S.sec_assessments(d), S.sec_goal_assessment(d)))
make("06_WebAR", "نشاط_الهدف_WebAR", "نشاط الهدف بالواقع المعزز", S.sec_webar)
make("08_الهوية_البصرية_والصور", "الهوية_البصرية", "الهوية الإبداعية والبصرية", S.sec_identity)
make("11_المصادر_والمراجع", "المراجع_APA7", "المصادر والمراجع", lambda d: (S.sec_references(d), S.sec_links(d)))

# نسخ صور الأسئلة والسكربت المساند
q = ROOT / "02_الاختبار_التشخيصي/صور_الأسئلة"; q.mkdir(exist_ok=True)
for f in (ROOT / "docs/assets/qimg").glob("*.png"): shutil.copy(f, q / f.name)
m = ROOT / "06_WebAR"; shutil.copy(ROOT / "docs/marker/hiro.png", m / "علامة_Hiro_بطاقة_الميدان.png")
