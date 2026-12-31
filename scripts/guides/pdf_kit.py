"""Shared look and building blocks for the Six1Five Studio PDF guides.

Used by buyers_guide.py and mapping_checklist.py in this folder. Colors and
type match the ROI guide (scripts/roi-guide/generate_roi_guide.py).

Requires: reportlab and pillow (pip install reportlab pillow)
"""

from __future__ import annotations

from io import BytesIO
from pathlib import Path
from typing import Callable

from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
from reportlab.platypus import (
    BaseDocTemplate,
    Flowable,
    Frame,
    Image,
    PageTemplate,
    Paragraph,
    Table,
    TableStyle,
)

# ---------------------------------------------------------------------------
# Paths and brand
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).resolve().parents[2]
DOWNLOADS = REPO_ROOT / "client" / "public" / "downloads"
SITE_PHOTOS = REPO_ROOT / "client" / "public" / "assets" / "chaney"

ORANGE = colors.HexColor("#F97316")
BLUE = colors.HexColor("#0EA5E9")
NAVY = colors.HexColor("#1E293B")
DARK = colors.HexColor("#22252B")
INK = colors.HexColor("#1F2937")
MUTED = colors.HexColor("#6B7280")
LIGHT = colors.HexColor("#F3F4F6")
RULE = colors.HexColor("#D1D5DB")

SITE = "six1fivestudio.com"
CONTACT_URL = f"https://{SITE}/#contact"
PRICING_URL = f"https://{SITE}/pricing"
CHECKED = "December 2026"

PAGE_W, PAGE_H = LETTER
CONTENT_W = 6.5 * inch

# ---------------------------------------------------------------------------
# Styles
# ---------------------------------------------------------------------------

_base = getSampleStyleSheet()

BODY = ParagraphStyle(
    "Body", parent=_base["BodyText"], fontName="Helvetica", fontSize=10,
    leading=14, textColor=INK, spaceAfter=7,
)
SMALL = ParagraphStyle("Small", parent=BODY, fontSize=8.5, leading=11.5, textColor=MUTED)
H1 = ParagraphStyle(
    "H1", parent=BODY, fontName="Helvetica-Bold", fontSize=19, leading=24,
    textColor=NAVY, spaceBefore=4, spaceAfter=8,
)
H2 = ParagraphStyle(
    "H2", parent=BODY, fontName="Helvetica-Bold", fontSize=12.5, leading=16,
    textColor=ORANGE, spaceBefore=10, spaceAfter=4,
)
BULLET = ParagraphStyle("Bullet", parent=BODY, leftIndent=14, bulletIndent=2, spaceAfter=4)
CELL = ParagraphStyle("Cell", parent=BODY, fontSize=9, leading=11.5, spaceAfter=0)
CELL_HEAD = ParagraphStyle("CellHead", parent=CELL, fontName="Helvetica-Bold", textColor=colors.white)
CALLOUT = ParagraphStyle("Callout", parent=BODY, spaceAfter=0)


# ---------------------------------------------------------------------------
# Building blocks
# ---------------------------------------------------------------------------

def p(text: str, style: ParagraphStyle = BODY) -> Paragraph:
    return Paragraph(text, style)


def link(url: str, label: str) -> str:
    return f"<a href='{url}' color='#0EA5E9'><b>{label}</b></a>"


def bullets(items: list[str]) -> list[Paragraph]:
    return [Paragraph(item, BULLET, bulletText="•") for item in items]


def callout(title: str, text: str, color: colors.Color = BLUE) -> Table:
    """A shaded box with a coloured left bar, used for notes and warnings."""
    table = Table([[[p(f"<b>{title}</b>", CALLOUT), p(text, CALLOUT)]]], colWidths=[CONTENT_W])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT),
        ("LINEBEFORE", (0, 0), (0, -1), 4, color),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    return table


def head(*labels: str) -> list[Paragraph]:
    return [p(label, CELL_HEAD) for label in labels]


def grid(rows: list[list], col_widths: list[float], header: bool = True) -> Table:
    data = [[c if isinstance(c, Flowable) else p(str(c), CELL) for c in row] for row in rows]
    table = Table(data, colWidths=col_widths, repeatRows=1 if header else 0)
    style = [
        ("GRID", (0, 0), (-1, -1), 0.5, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    if header:
        style.append(("BACKGROUND", (0, 0), (-1, 0), NAVY))
    table.setStyle(TableStyle(style))
    return table


def load_photo(path: Path, box: tuple[int, int, int, int] | None = None, max_px: int = 1400) -> BytesIO:
    """Read a site photo (WebP), crop it, and return a JPEG that a PDF can hold."""
    picture = PILImage.open(path).convert("RGB")
    if box:
        picture = picture.crop(box)
    picture.thumbnail((max_px, max_px))
    buffer = BytesIO()
    picture.save(buffer, "JPEG", quality=82, optimize=True)
    buffer.seek(0)
    return buffer


def photo(path: Path, width: float, box: tuple[int, int, int, int] | None = None) -> Image:
    data = load_photo(path, box)
    px_w, px_h = ImageReader(data).getSize()
    data.seek(0)
    return Image(data, width=width, height=width * px_h / px_w)


class FillField(Flowable):
    """A fillable text box."""

    def __init__(self, name: str, label: str, width: float, height: float = 16) -> None:
        super().__init__()
        self.name, self.label, self.width, self.height = name, label, width, height

    def wrap(self, avail_width: float, avail_height: float) -> tuple[float, float]:
        return self.width, self.height

    def draw(self) -> None:
        self.canv.acroForm.textfield(
            name=self.name, tooltip=self.label, x=0, y=0, width=self.width,
            height=self.height, borderStyle="underlined", borderColor=MUTED,
            fillColor=colors.white, textColor=INK, fontName="Helvetica",
            fontSize=9, relative=True,
        )


class TickBox(Flowable):
    """A box that can be clicked on screen or ticked on paper."""

    size = 11

    def __init__(self, name: str, label: str) -> None:
        super().__init__()
        self.name, self.label = name, label

    def wrap(self, avail_width: float, avail_height: float) -> tuple[float, float]:
        return self.size, self.size + 1

    def draw(self) -> None:
        self.canv.acroForm.checkbox(
            name=self.name, tooltip=self.label, x=0, y=0, size=self.size,
            buttonStyle="check", borderStyle="solid", borderWidth=0.8,
            borderColor=NAVY, fillColor=colors.white, textColor=NAVY,
            relative=True,
        )


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------

def page_frame(running_title: str) -> Callable:
    """Header and footer for ordinary pages."""

    def draw(canvas, doc) -> None:
        canvas.saveState()
        canvas.setFillColor(ORANGE)
        canvas.rect(0, PAGE_H - 0.12 * inch, PAGE_W, 0.12 * inch, stroke=0, fill=1)
        canvas.setFont("Helvetica-Bold", 8.5)
        canvas.setFillColor(NAVY)
        canvas.drawString(1 * inch, PAGE_H - 0.55 * inch, "SIX1FIVE STUDIO")
        canvas.setFont("Helvetica", 8.5)
        canvas.setFillColor(MUTED)
        canvas.drawRightString(PAGE_W - 1 * inch, PAGE_H - 0.55 * inch, running_title)
        canvas.setStrokeColor(RULE)
        canvas.setLineWidth(0.5)
        canvas.line(1 * inch, PAGE_H - 0.65 * inch, PAGE_W - 1 * inch, PAGE_H - 0.65 * inch)
        canvas.drawString(1 * inch, 0.55 * inch, SITE)
        canvas.drawRightString(PAGE_W - 1 * inch, 0.55 * inch, f"Page {doc.page}")
        canvas.restoreState()

    return draw


def build_pdf(
    output: Path,
    story: list,
    title: str,
    subject: str,
    running_title: str,
    cover: Callable | None = None,
) -> Path:
    """Write the PDF. With a cover, the story must start with
    NextPageTemplate("body") and a PageBreak."""
    output.parent.mkdir(parents=True, exist_ok=True)
    doc = BaseDocTemplate(
        str(output), pagesize=LETTER, leftMargin=1 * inch, rightMargin=1 * inch,
        topMargin=0.9 * inch, bottomMargin=0.8 * inch, title=title,
        author="Six1Five Studio", subject=subject, creator="Six1Five Studio",
    )
    templates = []
    if cover:
        full = Frame(0, 0, PAGE_W, PAGE_H, id="cover", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        templates.append(PageTemplate(id="cover", frames=[full], onPage=cover))
    body = Frame(
        doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="body",
        leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0,
    )
    templates.append(PageTemplate(id="body", frames=[body], onPage=page_frame(running_title)))
    doc.addPageTemplates(templates)
    doc.build(story)
    print(f"Wrote {output.relative_to(REPO_ROOT)} ({output.stat().st_size / 1024:.0f} KB)")
    return output
