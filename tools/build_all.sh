#!/bin/bash
# يعيد بناء كل المخرجات من مصادر البيانات (content/*.json و tools/config.json)
# يتطلب: python3 (python-docx, Pillow, qrcode)، LibreOffice، poppler-utils، Java، Node + Playwright
set -e
cd "$(dirname "$0")/.."
python3 tools/build_site.py          # صفحات الموقع المولّدة (الاختبار والتقييمات)
python3 tools/build_gas.py           # سكربت Google Forms
python3 tools/build_docs.py          # ملفات Word/PDF للمراحل
python3 tools/build_plan.py          # الخطة التعليمية في قالب الكلية
python3 tools/build_epub.py          # الكتاب الإلكتروني
mkdir -p docs/book && cp "09_الكتاب_الإلكتروني/النوخذة_الصغير_وقوى_البحر.epub" docs/book/little-nokhatha.epub
bash tools/check_epub.sh > "09_الكتاب_الإلكتروني/تقرير_EPUBCheck.txt"; tail -3 "09_الكتاب_الإلكتروني/تقرير_EPUBCheck.txt"
python3 tools/build_book_word.py        # نسختا Word من الكتاب
python3 tools/build_report.py        # ملف التوثيق والتحكيم الذاتي
echo "تم البناء"
