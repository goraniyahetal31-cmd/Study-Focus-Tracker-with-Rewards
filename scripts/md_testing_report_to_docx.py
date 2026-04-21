"""
Build a standard Word (.docx) from context/testing-report.md.
Requires: pip install python-docx
Run from repo root: python scripts/md_testing_report_to_docx.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_LINE_SPACING
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from docx.shared import Pt, RGBColor


REPO_ROOT = Path(__file__).resolve().parent.parent
MD_PATH = REPO_ROOT / "context" / "testing-report.md"
OUT_PATH = REPO_ROOT / "docs" / "task-2-part-a-testing-report.docx"


def set_cell_shading(cell, fill_hex: str) -> None:
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill_hex)
    cell._tc.get_or_add_tcPr().append(shading)


def setup_document(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    normal.paragraph_format.space_after = Pt(6)

    for lvl in range(1, 4):
        h = doc.styles[f"Heading {lvl}"]
        h.font.name = "Calibri Light" if lvl == 1 else "Calibri"
        h.font.color.rgb = RGBColor(0x00, 0x00, 0x00)
        if lvl == 1:
            h.font.size = Pt(16)
            h.font.bold = True
        elif lvl == 2:
            h.font.size = Pt(14)
            h.font.bold = True
        else:
            h.font.size = Pt(12)
            h.font.bold = True


def strip_md_link(text: str) -> str:
    return re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)


def add_paragraph_with_inline(doc: Document, text: str, style: str | None = None) -> None:
    text = strip_md_link(text)
    text = text.replace("—", "—")
    p = doc.add_paragraph(style=style)
    parts = re.split(r"(\*\*.+?\*\*|`[^`]+`)", text)
    for part in parts:
        if not part:
            continue
        run = p.add_run()
        if part.startswith("**") and part.endswith("**"):
            run.text = part[2:-2]
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run.text = part[1:-1]
            run.font.name = "Consolas"
            run.font.size = Pt(10)
        else:
            run.text = part
    p.paragraph_format.space_after = Pt(6)


def fill_cell_with_inline(cell, text: str, bold_row: bool) -> None:
    text = strip_md_link(text)
    cell.text = ""
    p = cell.paragraphs[0]
    parts = re.split(r"(\*\*.+?\*\*)", text)
    for part in parts:
        if not part:
            continue
        run = p.add_run()
        if part.startswith("**") and part.endswith("**"):
            run.text = part[2:-2]
            run.bold = True
        else:
            run.text = part
        run.font.name = "Calibri"
        run.font.size = Pt(11)
        if bold_row:
            run.bold = True


def add_table_from_rows(doc: Document, rows: list[list[str]], header: bool = True) -> None:
    if not rows:
        return
    ncols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=ncols)
    table.style = "Table Grid"
    for ri, row in enumerate(rows):
        for ci in range(ncols):
            cell = table.rows[ri].cells[ci]
            val = row[ci] if ci < len(row) else ""
            is_header = header and ri == 0
            fill_cell_with_inline(cell, val, is_header)
            if is_header:
                set_cell_shading(cell, "D9D9D9")


def parse_markdown_to_docx(md_text: str, out_file: Path) -> None:
    lines = md_text.splitlines()
    i = 0
    if lines and lines[0].strip() == "---":
        i = 1
        while i < len(lines) and lines[i].strip() != "---":
            i += 1
        i += 1

    doc = Document()
    setup_document(doc)

    in_code = False
    code_buf: list[str] = []
    table_buf: list[list[str]] | None = None

    def flush_code() -> None:
        nonlocal code_buf, in_code
        if not code_buf:
            in_code = False
            return
        p = doc.add_paragraph()
        run = p.add_run("\n".join(code_buf))
        run.font.name = "Consolas"
        run.font.size = Pt(9)
        p.paragraph_format.left_indent = Pt(18)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
        code_buf = []
        in_code = False

    def is_separator_row(cells: list[str]) -> bool:
        if not cells:
            return False
        for c in cells:
            t = c.strip().replace(" ", "")
            if not t:
                continue
            if not re.match(r"^:?-+:?$", t):
                return False
        return True

    def flush_table() -> None:
        nonlocal table_buf
        if not table_buf:
            table_buf = None
            return
        rows = table_buf[:]
        if len(rows) >= 2 and is_separator_row(rows[1]):
            body = [rows[0]] + rows[2:]
            add_table_from_rows(doc, body, header=True)
        else:
            add_table_from_rows(doc, rows, header=False)
        table_buf = None

    while i < len(lines):
        raw = lines[i]
        line = raw.rstrip()

        if line.strip() == "```":
            if in_code:
                flush_code()
            else:
                in_code = True
                code_buf = []
            i += 1
            continue

        if in_code:
            code_buf.append(raw)
            i += 1
            continue

        if line.strip() == "---":
            flush_table()
            i += 1
            continue

        if "|" in line and line.strip().startswith("|"):
            raw_cells = line.strip().split("|")
            if raw_cells and raw_cells[0] == "":
                raw_cells = raw_cells[1:]
            if raw_cells and raw_cells[-1] == "":
                raw_cells = raw_cells[:-1]
            cells = [c.strip() for c in raw_cells]
            if table_buf is None:
                table_buf = []
            table_buf.append(cells)
            i += 1
            continue
        else:
            flush_table()

        if not line.strip():
            i += 1
            continue

        if line.startswith("# "):
            doc.add_heading(line[2:].strip(), level=0)
            i += 1
            continue
        if line.startswith("## "):
            doc.add_heading(line[3:].strip(), level=1)
            i += 1
            continue
        if line.startswith("### "):
            doc.add_heading(line[4:].strip(), level=2)
            i += 1
            continue

        if line.lstrip().startswith("- "):
            text = line.lstrip()[2:].strip()
            p = doc.add_paragraph(style="List Bullet")
            add_inline_to_paragraph(p, text)
            i += 1
            continue

        if re.match(r"^\d+\.\s", line):
            text = re.sub(r"^\d+\.\s*", "", line)
            p = doc.add_paragraph(style="List Number")
            add_inline_to_paragraph(p, text)
            i += 1
            continue

        if line.startswith("_") and line.endswith("_") and len(line) > 2:
            add_paragraph_with_inline(doc, line[1:-1], style="Intense Quote")
            i += 1
            continue

        add_paragraph_with_inline(doc, line)
        i += 1

    flush_table()
    flush_code()

    cp = doc.core_properties
    cp.title = "Task 2 Part A — Automated Testing Report"
    cp.subject = "Study Focus Tracker with Rewards"
    cp.keywords = "PHPUnit; Jest; Laravel; automated testing"
    cp.category = "Coursework"

    doc.save(out_file)


def add_inline_to_paragraph(p, text: str) -> None:
    text = strip_md_link(text)
    parts = re.split(r"(\*\*.+?\*\*|`[^`]+`)", text)
    for part in parts:
        if not part:
            continue
        run = p.add_run()
        if part.startswith("**") and part.endswith("**"):
            run.text = part[2:-2]
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run.text = part[1:-1]
            run.font.name = "Consolas"
            run.font.size = Pt(10)
        else:
            run.text = part
    p.paragraph_format.space_after = Pt(3)


def main() -> int:
    if not MD_PATH.is_file():
        print(f"Missing {MD_PATH}", file=sys.stderr)
        return 1
    md = MD_PATH.read_text(encoding="utf-8")
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    parse_markdown_to_docx(md, OUT_PATH)
    print(f"Wrote {OUT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
