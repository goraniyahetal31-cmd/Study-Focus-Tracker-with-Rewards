"""
Build a Word (.docx) from context/testing-report.md using Word-oriented styles.
Requires: python -m pip install python-docx
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_LINE_SPACING
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
MD_PATH = ROOT / "context" / "testing-report.md"
OUT_PATH = ROOT / "context" / "Task-2-Part-A-Testing-Report.docx"


def strip_yaml_and_note(lines: list[str]) -> list[str]:
    """Remove YAML front matter (first --- block) and optional export note."""
    if not lines or lines[0].strip() != "---":
        return lines
    end = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end = i
            break
    if end is None:
        return lines
    rest = lines[end + 1 :]
    # Drop standalone --- and italic export hint paragraph
    while rest and not rest[0].strip():
        rest = rest[1:]
    if rest and rest[0].strip() == "---":
        rest = rest[1:]
    while rest and not rest[0].strip():
        rest = rest[1:]
    if rest and rest[0].startswith("_PDF"):
        # skip until blank line after note
        i = 0
        while i < len(rest) and rest[i].strip():
            i += 1
        rest = rest[i + 1 :]
        while rest and not rest[0].strip():
            rest = rest[1:]
        if rest and rest[0].strip() == "---":
            rest = rest[1:]
        while rest and not rest[0].strip():
            rest = rest[1:]
    return rest


def is_table_row(line: str) -> bool:
    s = line.strip()
    return s.startswith("|") and s.endswith("|") and "|" in s[1:-1]


def is_table_sep(line: str) -> bool:
    s = line.strip()
    if not (s.startswith("|") and s.endswith("|")):
        return False
    inner = s.strip("|").split("|")
    return all(re.match(r"^:?-{3,}:?$", cell.strip()) for cell in inner if cell.strip())


def table_cells(line: str) -> list[str]:
    parts = line.strip().split("|")
    return [p.strip() for p in parts[1:-1]]


def add_formatted_paragraph(doc: Document, text: str, style: str | None = None):
    p = doc.add_paragraph(style=style)
    add_inline_to_paragraph(p, text)
    return p


def set_code_paragraph(p):
    for run in p.runs:
        run.font.name = "Consolas"
        run.font.size = Pt(9)
        run.font.color.rgb = RGBColor(0x20, 0x20, 0x20)
    p.paragraph_format.left_indent = Inches(0.25)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), "F5F5F5")
    p._p.get_or_add_pPr().append(shd)


def main():
    if not MD_PATH.is_file():
        print(f"Missing {MD_PATH}", file=sys.stderr)
        sys.exit(1)

    raw = MD_PATH.read_text(encoding="utf-8")
    lines = raw.splitlines()
    lines = strip_yaml_and_note(lines)

    doc = Document()
    sect = doc.sections[0]
    sect.top_margin = Inches(1)
    sect.bottom_margin = Inches(1)
    sect.left_margin = Inches(1)
    sect.right_margin = Inches(1)

    i = 0
    in_code = False
    code_buf: list[str] = []

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if in_code:
            if stripped.startswith("```"):
                p = doc.add_paragraph("\n".join(code_buf))
                set_code_paragraph(p)
                code_buf = []
                in_code = False
            else:
                code_buf.append(line)
            i += 1
            continue

        if stripped.startswith("```"):
            in_code = True
            i += 1
            continue

        if stripped == "---":
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        if is_table_row(line) and not is_table_sep(line):
            rows = []
            while i < len(lines) and is_table_row(lines[i]):
                if is_table_sep(lines[i]):
                    i += 1
                    continue
                rows.append(table_cells(lines[i]))
                i += 1
            if rows:
                ncol = max(len(r) for r in rows)
                for r in rows:
                    while len(r) < ncol:
                        r.append("")
                table = doc.add_table(rows=len(rows), cols=ncol)
                table.style = "Table Grid"
                for ri, row_cells in enumerate(rows):
                    for ci, val in enumerate(row_cells):
                        table.rows[ri].cells[ci].text = val
                        for paragraph in table.rows[ri].cells[ci].paragraphs:
                            for run in paragraph.runs:
                                run.font.size = Pt(11)
            continue

        if stripped.startswith("# "):
            doc.add_heading(stripped[2:].strip(), level=0)
            i += 1
            continue
        if stripped.startswith("## "):
            doc.add_heading(stripped[3:].strip(), level=1)
            i += 1
            continue
        if stripped.startswith("### "):
            doc.add_heading(stripped[4:].strip(), level=2)
            i += 1
            continue

        m_dash = re.match(r"^(\s*)-\s+(.*)$", line)
        if m_dash:
            items_indent = []
            while i < len(lines):
                m2 = re.match(r"^(\s*)-\s+(.*)$", lines[i])
                if not m2:
                    break
                indent, item = m2.group(1), m2.group(2)
                item = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", item)
                items_indent.append((len(indent), item))
                i += 1
            base = min(ind for ind, _ in items_indent) if items_indent else 0
            for ind, item in items_indent:
                level = max(0, (ind - base) // 2)
                p = doc.add_paragraph(style="List Bullet")
                p.paragraph_format.left_indent = Inches(0.25 + 0.25 * level)
                add_inline_to_paragraph(p, item)
            continue

        if re.match(r"^\d+\.\s", stripped):
            p = doc.add_paragraph(style="List Number")
            add_inline_to_paragraph(p, re.sub(r"^\d+\.\s*", "", stripped))
            i += 1
            continue

        if stripped.startswith(">"):
            # blockquote -> indented italic
            quote_lines = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote_lines.append(lines[i].strip().lstrip(">").strip())
                i += 1
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.35)
            add_inline_to_paragraph(p, " ".join(quote_lines))
            for run in p.runs:
                run.italic = True
            continue

        add_formatted_paragraph(doc, stripped)
        i += 1

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT_PATH)
    print(f"Wrote {OUT_PATH}")


def add_inline_to_paragraph(p, text: str):
    """Fill paragraph p with runs (bold/italic)."""
    pattern = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)")
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            p.add_run(text[pos : m.start()])
        chunk = m.group(0)
        if chunk.startswith("**"):
            r = p.add_run(chunk[2:-2])
            r.bold = True
        elif chunk.startswith("`"):
            r = p.add_run(chunk[1:-1])
            r.font.name = "Consolas"
            r.font.size = Pt(10)
        else:
            r = p.add_run(chunk[1:-1])
            r.italic = True
        pos = m.end()
    if pos < len(text):
        p.add_run(text[pos:])


if __name__ == "__main__":
    main()
