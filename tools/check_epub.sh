#!/bin/bash
# يتحقق من الكتاب بأداة EPUBCheck 5.1.0 (تُنزَّل تلقائيًا أول مرة من GitHub)
cd "$(dirname "$0")/.."
if [ ! -f tools/epubcheck-5.1.0/epubcheck.jar ]; then
  curl -sL -o /tmp/epubcheck.zip https://github.com/w3c/epubcheck/releases/download/v5.1.0/epubcheck-5.1.0.zip && unzip -q /tmp/epubcheck.zip -d tools/
fi
cp "09_الكتاب_الإلكتروني/النوخذة_الصغير_وقوى_البحر.epub" /tmp/book_check.epub
java -jar tools/epubcheck-5.1.0/epubcheck.jar /tmp/book_check.epub 2>&1 | grep -v "Picked up"
