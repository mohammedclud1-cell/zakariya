# -*- coding: utf-8 -*-
"""يحوّل الكتاب الإلكتروني (ePub3) إلى ملفي Word:
1) الكتاب كاملًا: النصوص والجداول والصور ورموز QR والروابط (قابلة للنقر).
2) الكتاب نصوصًا فقط: بلا روابط ولا صور ولا رموز QR.
"""
import io, re, sys, zipfile, pathlib
from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
import docx.opc.constants

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from docx_rtl import Doc, rtl_par, rtl_run, clean, to_pdf

ROOT = pathlib.Path(__file__).resolve().parents[1]
EPUB = ROOT / "09_الكتاب_الإلكتروني/النوخذة_الصغير_وقوى_البحر.epub"
OUT = ROOT / "09_الكتاب_الإلكتروني"
URL_RE = re.compile(r"https?://[A-Za-z0-9][^\s،«»]*")

z = zipfile.ZipFile(EPUB)
opf = BeautifulSoup(z.read("OEBPS/content.opf"), "xml")
man = {i["id"]: i["href"] for i in opf.find_all("item")}
spine = [man[r["idref"]] for r in opf.find("spine").find_all("itemref")]
spine = [s for s in spine if s.startswith("text/")]


def add_hyperlink(par, url, text, size=10):
    rid = par.part.relate_to(url, docx.opc.constants.RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    h = OxmlElement("w:hyperlink"); h.set(qn("r:id"), rid)
    r = OxmlElement("w:r"); rPr = OxmlElement("w:rPr")
    f = OxmlElement("w:rFonts"); f.set(qn("w:ascii"), "Arial"); f.set(qn("w:hAnsi"), "Arial"); rPr.append(f)
    c = OxmlElement("w:color"); c.set(qn("w:val"), "1B7F8C"); rPr.append(c)
    u = OxmlElement("w:u"); u.set(qn("w:val"), "single"); rPr.append(u)
    sz = OxmlElement("w:sz"); sz.set(qn("w:val"), str(size * 2)); rPr.append(sz)
    r.append(rPr); t = OxmlElement("w:t"); t.text = text; t.set(qn("xml:space"), "preserve"); r.append(t)
    h.append(r); par._p.append(h)


class Book:
    def __init__(self, full):
        self.full = full
        self.doc = Doc()
        self.d = self.doc.d

    # نص العنصر مع تحويل <b> إلى **...**
    def text(self, el):
        out = []
        for ch in el.children:
            if isinstance(ch, NavigableString):
                out.append(str(ch))
            elif isinstance(ch, Tag):
                if ch.name == "img":
                    continue
                if ch.name == "br":
                    out.append("\n"); continue
                if ch.name == "span" and "no" in (ch.get("class") or []):
                    continue
                if not self.full and ch.name == "a" and "btn" in (ch.get("class") or []):
                    continue
                t = self.text(ch)
                out.append("**%s**" % t.strip() if ch.name in ("b", "strong") and t.strip() else t)
        s = "".join(out)
        if not self.full:
            s = URL_RE.sub("", s)
        s = re.sub(r"[ \t]+", " ", s)
        s = s.replace("****", "")
        return clean(s).strip()

    def para(self, txt, **kw):
        if txt.strip():
            for line in txt.split("\n"):
                if line.strip():
                    self.doc.p(line.strip(), **kw)

    def image(self, src, base, width=None):
        if not self.full:
            return
        path = str(pathlib.PurePosixPath("OEBPS/text") / src)
        path = str(pathlib.PurePosixPath(*[p for p in pathlib.PurePosixPath(path).parts]))
        parts = []
        for p in path.split("/"):
            if p == "..":
                parts.pop()
            else:
                parts.append(p)
        data = z.read("/".join(parts))
        if width is None:
            w, h = Image.open(io.BytesIO(data)).size
            width = 13.0 if w >= 600 else max(3.0, min(13.0, w / 60.0))
            if h > w * 1.3:
                width = min(width, 9.5)
        p = self.d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(io.BytesIO(data), width=Cm(width))

    def cell_text(self, td):
        lines = []
        for ch in td.children:
            if isinstance(ch, Tag) and ch.name in ("ul", "ol"):
                for i, li in enumerate(ch.find_all("li", recursive=False), 1):
                    lines.append(("%d. " % i if ch.name == "ol" else "• ") + self.text(li))
            elif isinstance(ch, Tag) and ch.name == "p":
                lines.append(self.text(ch))
            elif isinstance(ch, Tag):
                lines.append(self.text(ch))
            elif str(ch).strip():
                t = str(ch).strip()
                lines.append(URL_RE.sub("", t) if not self.full else t)
        return "\n".join(l for l in lines if l.strip())

    def walk(self, el):
        for ch in el.children:
            if isinstance(ch, NavigableString):
                if str(ch).strip():
                    self.para(self.text_of_string(ch))
                continue
            if not isinstance(ch, Tag):
                continue
            cls = ch.get("class") or []
            n = ch.name
            if n in ("script", "style", "nav") or "nav" in cls:
                continue
            if "ribbon" in cls:
                self.doc.p(self.text(ch), size=10, color=RGBColor(0x6B, 0x7B, 0x83), bold=True)
                continue
            if n == "h1":
                self.doc.h(self.text(ch), 1); continue
            if n == "h2":
                self.doc.h(self.text(ch), 2); continue
            if n in ("h3", "h4"):
                self.doc.h(self.text(ch), 3); continue
            if n == "img":
                self.image(ch["src"], None); continue
            if n == "p":
                if "url" in cls:
                    if self.full:
                        u = ch.get_text().strip()
                        p = self.d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                        add_hyperlink(p, u, u, 10)
                    continue
                if "qr" in cls:
                    if self.full and ch.find("img"):
                        self.image(ch.find("img")["src"], None, width=3.0)
                    continue
                if "cap" in cls and not self.full:
                    continue
                nxt = ch.find_next_sibling()
                if not self.full and nxt is not None and "url" in (nxt.get("class") or []) and ch.get_text().strip().endswith(":"):
                    continue
                btns = ch.find_all("a", class_="btn")
                if btns and not ch.get_text().replace("".join(b.get_text() for b in btns), "").strip():
                    if self.full:
                        for b in btns:
                            href = b.get("href", "")
                            if href.startswith("http"):
                                p = self.d.add_paragraph(); rtl_par(p)
                                rtl_run(p.add_run("▶ " + clean(b.get_text()).strip() + ": "), size=11, bold=True)
                                add_hyperlink(p, href, href, 10)
                            else:
                                self.doc.p("▶ " + clean(b.get_text()).strip(), bold=True)
                    continue
                for im in ch.find_all("img"):
                    self.image(im["src"], None)
                txt = self.text(ch)
                if "cap" in cls:
                    self.doc.p(txt, size=10, color=RGBColor(0x6B, 0x7B, 0x83), center=True)
                elif "obj" in cls or "note" in cls or "ok" in cls:
                    if txt: self.doc.note(txt)
                else:
                    self.para(txt)
                continue
            if n in ("ul", "ol"):
                items = [self.text(li) for li in ch.find_all("li", recursive=False)]
                items = [i for i in items if i]
                if items:
                    self.doc.bullets(items, numbered=(n == "ol"))
                continue
            if n == "table":
                rows = []
                for tr in ch.find_all("tr"):
                    rows.append([self.cell_text(td) for td in tr.find_all(["th", "td"], recursive=False)])
                rows = [r for r in rows if any(c.strip() for c in r)]
                if rows:
                    self.doc.table(rows, size=9.5)
                continue
            if n == "details":
                s = ch.find("summary")
                if s:
                    self.doc.p("**" + self.text(s) + "**")
                    s.extract()
                self.walk(ch); continue
            if n == "div" and ("shot" in cls or "cover" in cls) and not self.full:
                continue
            if n == "div" and ("note" in cls or "obj" in cls or "warn" in cls) and not ch.find(["table", "ul", "ol", "h2", "img"]):
                t = self.text(ch)
                if t: self.doc.note(t)
                continue
            if n == "span" and ("no" in cls):
                continue
            if n in ("div", "section", "span", "figure", "body", "summary", "b", "a", "small", "em", "i", "strong", "label"):
                if n in ("span", "b", "a", "small", "em", "i", "strong", "label") and not ch.find(["p", "div", "img", "table"]):
                    if not self.full and n == "a" and "btn" in cls:
                        continue
                    self.para(self.text(ch))
                else:
                    self.walk(ch)
                continue
            self.walk(ch)

    def text_of_string(self, s):
        t = re.sub(r"\s+", " ", str(s)).strip()
        return URL_RE.sub("", t) if not self.full else t

    def build(self, title, out):
        self.doc.h(title, 0)
        self.doc.p("النوخذة الصغير وقوى البحر – درس «القوى والحركة» (العلوم، الصف الرابع الابتدائي)", center=True, bold=True)
        if not self.full:
            self.doc.p("نسخة نصية من الكتاب الإلكتروني: النصوص والجداول فقط، دون صور أو رموز QR أو روابط.", center=True, size=10)
        else:
            self.doc.p("نسخة Word كاملة من الكتاب الإلكتروني: النصوص والجداول والصور ورموز QR والروابط (قابلة للنقر).", center=True, size=10)
        for i, href in enumerate(spine):
            soup = BeautifulSoup(z.read("OEBPS/" + href), "html.parser")
            if i or True:
                self.doc.pagebreak()
            self.walk(soup.body)
        self.d.save(out)
        to_pdf(out, out.parent) if False else None
        print("✓", out.name)


Book(True).build("الكتاب كاملًا – النصوص والصور والروابط", OUT / "الكتاب_كاملا_مع_النصوص_والصور_والروابط.docx")
Book(False).build("الكتاب – النصوص فقط", OUT / "الكتاب_نصوص_فقط_بدون_روابط_او_صور.docx")
