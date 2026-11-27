"""Sinh báo cáo .docx theo đúng định dạng file mẫu (trang bìa, Heading, đoạn, bảng, chú thích).
Chạy: python -I "Bao cao/tao_bao_cao.py" <đường dẫn file mẫu .docx>
Kết quả: Bao cao/Bao_cao_De11_Quan_ly_nha_hang.docx
"""
import copy, json, os, re, sys
import docx
from docx.shared import Cm
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls, qn
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from noi_dung import CONTENT, COVER
TEMPLATE = sys.argv[1]
OUT = os.path.join(HERE, 'Bao_cao_De11_Quan_ly_nha_hang.docx')

doc = docx.Document(TEMPLATE)
body = doc.element.body

# ---- 1. Trang bìa: giữ 17 đoạn đầu, sửa nội dung; xoá phần còn lại ----
paras = doc.paragraphs
cover_end = paras[16]._p
def set_text(p, text):
    runs = p._p.findall(qn('w:r'))
    for el in list(p._p):
        if el.tag in (qn('w:proofErr'),) or (el.tag == qn('w:r') and el is not runs[0]):
            p._p.remove(el)
    r = runs[0]
    for t in r.findall(qn('w:t')):
        r.remove(t)
    for br in r.findall(qn('w:lastRenderedPageBreak')):
        r.remove(br)
    t = parse_xml(f'<w:t {nsdecls("w")} xml:space="preserve"></w:t>')
    t.text = text
    r.append(t)
for idx, text in COVER.items():
    set_text(paras[idx], text)

started = False
for el in list(body):
    if el is cover_end:
        started = True
        continue
    if started and el.tag != qn('w:sectPr'):
        body.remove(el)

# ---- 2. Mẫu định dạng lấy theo file gốc ----
PPR = {
    'h1': '<w:pStyle w:val="Heading1"/><w:pageBreakBefore/><w:spacing w:before="240" w:after="240"/>',
    'h2': '<w:pStyle w:val="Heading2"/><w:spacing w:before="240" w:after="120"/>',
    'h3': '<w:pStyle w:val="Heading3"/><w:spacing w:before="200" w:after="60"/>',
    'p': '<w:spacing w:before="200" w:line="276" w:lineRule="auto"/><w:jc w:val="both"/>',
    'pc': '<w:spacing w:before="60" w:line="276" w:lineRule="auto"/><w:jc w:val="both"/>',
    'li': '<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr><w:spacing w:before="80" w:line="276" w:lineRule="auto"/><w:jc w:val="both"/>',
    'cap': '<w:spacing w:before="100" w:after="100"/><w:jc w:val="center"/>',
    'code': '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="284" w:right="284"/>',
    'img': '<w:keepNext/><w:spacing w:before="160" w:after="0"/><w:jc w:val="center"/>',
}

def new_par(kind):
    p = doc.add_paragraph()
    p._p.insert(0, parse_xml(f'<w:pPr {nsdecls("w")}>{PPR[kind]}</w:pPr>'))
    return p

def add_runs(p, text, base=None):
    """Hỗ trợ **đậm**, *nghiêng*, `mã` trong chuỗi."""
    base = base or {}
    for part in re.split(r'(\*\*.+?\*\*|`.+?`|(?<!\*)\*[^*]+?\*(?!\*))', text):
        if not part:
            continue
        fmt = dict(base)
        if part.startswith('**'):
            part, fmt['b'] = part[2:-2], True
        elif part.startswith('`'):
            part, fmt['mono'] = part[1:-1], True
        elif part.startswith('*') and part.endswith('*') and len(part) > 2:
            part, fmt['i'] = part[1:-1], True
        r = p.add_run(part)
        if fmt.get('b'): r.bold = True
        if fmt.get('i'): r.italic = True
        if fmt.get('sz'): r.font.size = docx.shared.Pt(fmt['sz'])
        if fmt.get('mono'):
            r.font.name = 'Consolas'
            r._r.get_or_add_rPr().get_or_add_rFonts().set(qn('w:hAnsi'), 'Consolas')
            if not fmt.get('sz'): r.font.size = docx.shared.Pt(11.5)

counters = {'bang': 0, 'hinh': 0}

def caption(kind, text):
    counters[kind] += 1
    label = 'Bảng' if kind == 'bang' else 'Hình'
    add_runs(new_par('cap'), f'{label} {counters[kind]}. {text}', {'i': True, 'sz': 12})

TBL_PR = ('<w:tblPr {ns}><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>'
          + ''.join(f'<w:{b} w:val="single" w:sz="4" w:space="0" w:color="auto"/>' for b in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'))
          + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr>')

def table(title, widths, header, rows, sz=11.5):
    caption('bang', title)
    total = sum(widths)
    tw = [int(9000 * w / total) for w in widths]
    t = doc.add_table(rows=1 + len(rows), cols=len(widths))
    tbl = t._tbl
    tbl.remove(tbl.tblPr)
    tbl.insert(0, parse_xml(TBL_PR.format(ns=nsdecls('w'))))
    grid = tbl.tblGrid
    for gc, w in zip(grid.findall(qn('w:gridCol')), tw):
        gc.set(qn('w:w'), str(w))
    t.rows[0]._tr.get_or_add_trPr().append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    for ri, row in enumerate([header] + rows):
        for ci, val in enumerate(row):
            cell = t.rows[ri].cells[ci]
            tcPr = cell._tc.get_or_add_tcPr()
            for old in list(tcPr):
                tcPr.remove(old)
            shd = '<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"/>' if ri == 0 else ''
            tcPr.append(parse_xml(f'<w:tcW {nsdecls("w")} w:w="{tw[ci]}" w:type="dxa"/>'))
            if shd: tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:val="clear" w:color="auto" w:fill="D9D9D9"/>'))
            tcPr.append(parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="50" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar>'))
            lines = str(val).split('\n')
            first = cell.paragraphs[0]
            for li_, line in enumerate(lines):
                p = first if li_ == 0 else cell.add_paragraph()
                add_runs(p, line, {'b': ri == 0, 'sz': sz})
    # đoạn trống nhỏ sau bảng
    sp = doc.add_paragraph()
    sp._p.insert(0, parse_xml(f'<w:pPr {nsdecls("w")}><w:spacing w:before="0" w:after="0" w:line="120" w:lineRule="auto"/></w:pPr>'))

def image(path, title, width_cm=15.5):
    p = new_par('img')
    p.add_run().add_picture(os.path.join(HERE, 'hinh', path), width=Cm(width_cm))
    caption('hinh', title)

def code(text):
    lines = text.strip('\n').split('\n')
    for i, line in enumerate(lines):
        p = new_par('code')
        if i == 0: p.paragraph_format.space_before = docx.shared.Pt(6)
        if i == len(lines) - 1: p.paragraph_format.space_after = docx.shared.Pt(6)
        add_runs(p, line.replace(' ', ' ') or ' ', {'mono': True, 'sz': 9.5})

# ---- 3. Nội dung ----
for item in CONTENT:
    kind = item[0]
    if kind in ('h1', 'h2', 'h3', 'p', 'pc', 'li'):
        add_runs(new_par(kind), item[1])
    elif kind == 'table':
        table(*item[1:])
    elif kind == 'img':
        image(*item[1:])
    elif kind == 'code':
        code(item[1])
    elif kind == 'tests':
        res = json.load(open(item[1], encoding='utf-8'))
        rows = []
        for r in res:
            det = r['detail'] or ''
            det = det if len(det) <= 95 else det[:92] + '...'
            rows.append([r['id'], r['group'], r['name'], det, 'Đạt' if r['ok'] else 'Không đạt'])
        table(item[2], [9, 13, 30, 38, 9], ['Mã', 'Nhóm', 'Nội dung kiểm thử', 'Kết quả thực tế (mã HTTP, thông báo)', 'Đánh giá'], rows, 10.5)

doc.save(OUT)
print('OK', OUT, counters)
