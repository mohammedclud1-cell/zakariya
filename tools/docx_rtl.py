# -*- coding: utf-8 -*-
"""مساعد لإنشاء ملفات Word عربية (من اليمين إلى اليسار) بتنسيق موحّد لهوية المشروع."""
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import re

FONT = "Arial"
DEEP = RGBColor(0x0B, 0x3C, 0x5D)
SEA = RGBColor(0x1B, 0x7F, 0x8C)
CORAL = RGBColor(0xEF, 0x6A, 0x4C)
GREY = RGBColor(0x55, 0x66, 0x70)


def _set(el, tag, **attrs):
    e = el.find(qn(tag))
    if e is None:
        e = OxmlElement(tag)
        el.append(e)
    for k, v in attrs.items():
        e.set(qn(k), str(v))
    return e


def rtl_par(p):
    pPr = p._p.get_or_add_pPr()
    b = OxmlElement("w:bidi")
    pPr.insert(0, b)
    if p.alignment is None:
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT


_EMO = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]")


def clean(t):
    """يزيل الرموز التعبيرية: تُفسد خط الفقرة العربية عند التحويل إلى PDF."""
    return re.sub(r"  +", " ", _EMO.sub("", t)).strip(" ") if _EMO.search(t) else t


def rtl_run(r, size=None, bold=None, color=None, italic=None):
    if r.text:
        r.text = clean(r.text)
    rPr = r._r.get_or_add_rPr()
    fonts = _set(rPr, "w:rFonts", **{"w:ascii": FONT, "w:hAnsi": FONT, "w:cs": FONT})
    _set(rPr, "w:rtl")
    if bold:
        r.bold = True
        _set(rPr, "w:bCs")
    if italic:
        r.italic = True
    if size:
        r.font.size = Pt(size)
        _set(rPr, "w:szCs", **{"w:val": int(size * 2)})
    if color is not None:
        r.font.color.rgb = color
    return r


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    s = OxmlElement("w:shd")
    s.set(qn("w:val"), "clear")
    s.set(qn("w:color"), "auto")
    s.set(qn("w:fill"), hexcolor)
    tcPr.append(s)


class Doc:
    def __init__(self, landscape=False, template=None):
        self.d = Document(template) if template else Document()
        sec = self.d.sections[0]
        if landscape:
            sec.orientation = WD_ORIENT.LANDSCAPE
            sec.page_width, sec.page_height = sec.page_height, sec.page_width
        for s in self.d.sections:
            s.left_margin = s.right_margin = Cm(2)
            s.top_margin = s.bottom_margin = Cm(1.8)
            sectPr = s._sectPr
            b = OxmlElement("w:bidi")
            sectPr.append(b)
        st = self.d.styles["Normal"]
        st.font.name = FONT
        st.font.size = Pt(12)
        rpr = st.element.get_or_add_rPr()
        _set(rpr, "w:rFonts", **{"w:ascii": FONT, "w:hAnsi": FONT, "w:cs": FONT, "w:eastAsia": FONT})
        _set(rpr, "w:szCs", **{"w:val": 24})
        _set(rpr, "w:lang", **{"w:bidi": "ar-BH", "w:val": "ar-BH"})

    # ---------- نص ----------
    def _rich(self, p, text, size=None, color=None, bold=False):
        """يدعم **غامق** داخل النص."""
        parts = re.split(r"(\*\*[^*]+\*\*)", text)
        for part in parts:
            if not part:
                continue
            b = part.startswith("**") and part.endswith("**")
            t = part[2:-2] if b else part
            rtl_run(p.add_run(t), size=size, bold=(b or bold), color=color)
        return p

    def h(self, text, level=1):
        sizes = {0: 24, 1: 18, 2: 15, 3: 13}
        p = self.d.add_paragraph()
        rtl_par(p)
        p.paragraph_format.space_before = Pt(12 if level <= 1 else 8)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        # ربطه بنمط العنوان ليظهر في جدول المحتويات/جزء التنقل
        if level in (1, 2, 3):
            p.style = self.d.styles["Heading %d" % level]
        rtl_run(p.add_run(text), size=sizes.get(level, 13), bold=True, color=DEEP if level != 2 else SEA)
        if level == 0:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        return p

    def p(self, text, size=None, color=None, bold=False, center=False, italic=False):
        p = self.d.add_paragraph()
        rtl_par(p)
        if center:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(4)
        self._rich(p, text, size=size, color=color, bold=bold)
        return p

    def url(self, label, link):
        """الرابط كاملًا في سطر مستقل (كما تطلب إرشادات المقرر)."""
        if label:
            self.p("**" + label + "**")
        p = self.d.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r = p.add_run(link)
        r.font.name = FONT
        r.font.size = Pt(10.5)
        r.font.color.rgb = SEA
        return p

    def note(self, text, fill="FFF4DC"):
        t = self.d.add_table(rows=1, cols=1)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        self._bidi_table(t)
        self._widths(t, None, 1)
        c = t.rows[0].cells[0]
        shade(c, fill)
        c.paragraphs[0].text = ""
        rtl_par(c.paragraphs[0])
        self._rich(c.paragraphs[0], text, size=11)
        self.d.add_paragraph()
        return t

    def bullets(self, items, numbered=False):
        for i, it in enumerate(items, 1):
            p = self.d.add_paragraph()
            rtl_par(p)
            p.paragraph_format.right_indent = Cm(0.6)
            p.paragraph_format.space_after = Pt(2)
            self._rich(p, ("%d. " % i if numbered else "• ") + it)

    # ---------- جداول ----------
    def _bidi_table(self, t):
        tblPr = t._tbl.tblPr
        b = OxmlElement("w:bidiVisual")
        tblPr.append(b)

    def table(self, rows, header=True, widths=None, size=10.5, head_fill="0B3C5D", zebra=True):
        ncol = max(len(r) for r in rows)
        t = self.d.add_table(rows=len(rows), cols=ncol)
        t.style = "Table Grid"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        self._bidi_table(t)
        for i, row in enumerate(rows):
            for j in range(ncol):
                val = row[j] if j < len(row) else ""
                c = t.cell(i, j)
                c.text = ""
                par = c.paragraphs[0]
                rtl_par(par)
                lines = str(val).split("\n")
                for k, line in enumerate(lines):
                    if k:
                        par = c.add_paragraph()
                        rtl_par(par)
                    if header and i == 0:
                        rtl_run(par.add_run(line), size=size, bold=True, color=RGBColor(255, 255, 255))
                    else:
                        self._rich(par, line, size=size)
                if header and i == 0:
                    shade(c, head_fill)
                elif zebra and i % 2 == 0:
                    shade(c, "F2F8F9")
                if widths:
                    c.width = Cm(widths[j])
        self._widths(t, widths, ncol)
        if header:
            trPr = t.rows[0]._tr.get_or_add_trPr()
            th = OxmlElement("w:tblHeader")
            trPr.append(th)
        self.d.add_paragraph()
        return t

    def _widths(self, t, widths, ncol):
        sec = self.d.sections[-1]
        avail = (sec.page_width - sec.left_margin - sec.right_margin) / 360000.0  # سم
        if not widths:
            widths = [avail / ncol] * ncol
        tot = sum(widths)
        widths = [w * min(1.0, avail / tot) for w in widths] if tot > avail else widths
        t.autofit = False
        tblPr = t._tbl.tblPr
        _set(tblPr, "w:tblW", **{"w:w": int(sum(widths) * 567), "w:type": "dxa"})
        _set(tblPr, "w:tblLayout", **{"w:type": "fixed"})
        grid = t._tbl.tblGrid
        for gc, w in zip(grid.findall(qn("w:gridCol")), widths):
            gc.set(qn("w:w"), str(int(w * 567)))
        for row in t.rows:
            for c, w in zip(row.cells, widths):
                c.width = Cm(w)

    # ---------- أخرى ----------
    def image(self, path, width_cm=14, caption=None):
        p = self.d.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(str(path), width=Cm(width_cm))
        if caption:
            c = self.p(caption, size=10, color=GREY, center=True)
        return p

    def shot_slot(self, title, what, where):
        """خانة لقطة شاشة يلتقطها الطالب بنفسه (لا نولّد لقطات مزيفة)."""
        t = self.d.add_table(rows=1, cols=1)
        t.style = "Table Grid"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        self._bidi_table(t)
        self._widths(t, None, 1)
        c = t.rows[0].cells[0]
        shade(c, "FDEDE8")
        c.paragraphs[0].text = ""
        rtl_par(c.paragraphs[0])
        self._rich(c.paragraphs[0], "📸 **[لقطة يلتقطها الطالب] " + title + "**", size=11)
        for line in ["**ماذا تُظهر:** " + what, "**أين تُلصق:** " + where,
                     "(احذف هذا المربع بعد لصق اللقطة مكانه، واكتب تحتها تعليقًا قصيرًا)"]:
            pp = c.add_paragraph()
            rtl_par(pp)
            self._rich(pp, line, size=10)
        for _ in range(5):
            c.add_paragraph()
        self.d.add_paragraph()

    def pagebreak(self):
        from docx.enum.text import WD_BREAK
        self.d.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    def toc(self):
        """حقل جدول محتويات يُحدَّث في Word (F9) وفي LibreOffice عند التحويل."""
        p = self.d.add_paragraph()
        rtl_par(p)
        r = p.add_run()
        f1 = OxmlElement("w:fldChar"); f1.set(qn("w:fldCharType"), "begin")
        it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = 'TOC \\o "1-2" \\h \\z \\u'
        f2 = OxmlElement("w:fldChar"); f2.set(qn("w:fldCharType"), "separate")
        t = OxmlElement("w:t"); t.text = "انقر بزر الفأرة الأيمن هنا ثم «تحديث الحقل» لإظهار جدول المحتويات."
        f3 = OxmlElement("w:fldChar"); f3.set(qn("w:fldCharType"), "end")
        for e in (f1, it, f2, t, f3):
            r._r.append(e)

    def save(self, path):
        self.d.save(str(path))
        return path


def to_pdf(docx_path, outdir):
    import subprocess
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(outdir), str(docx_path)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
