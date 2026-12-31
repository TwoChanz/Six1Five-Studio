"""Generate the "Reality Capture Buyer's Guide" PDF.

Output: client/public/downloads/six1five-reality-capture-buyers-guide.pdf

Run from the repo root:
    python3 scripts/guides/buyers_guide.py

Keep every claim true to what Six1Five Studio delivers today. Prices repeat
client/src/data/pricing.ts: when that file changes, change them here and run
this script again.
"""

from __future__ import annotations

from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
from reportlab.platypus import KeepTogether, NextPageTemplate, PageBreak, Spacer

from pdf_kit import (
    BLUE, CHECKED, CONTACT_URL, CONTENT_W, DARK, DOWNLOADS, H1, H2, ORANGE,
    PAGE_H, PAGE_W, PRICING_URL, SITE, SITE_PHOTOS, SMALL, FillField, build_pdf,
    bullets, callout, grid, head, link, load_photo, p, photo,
)

OUTPUT = DOWNLOADS / "six1five-reality-capture-buyers-guide.pdf"


def draw_cover(canvas, doc) -> None:
    canvas.saveState()
    canvas.setFillColor(DARK)
    canvas.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)

    # Photo across the top, cropped to the frame.
    photo_h = 4.6 * inch
    picture = ImageReader(load_photo(SITE_PHOTOS / "case-study" / "hero.webp", (190, 0, 1920, 936), 1700))
    canvas.drawImage(picture, 0, PAGE_H - photo_h, PAGE_W, photo_h)
    canvas.setFillColor(ORANGE)
    canvas.rect(0, PAGE_H - photo_h - 0.1 * inch, PAGE_W, 0.1 * inch, stroke=0, fill=1)

    left = 0.9 * inch
    y = PAGE_H - photo_h - 0.75 * inch
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica-Bold", 13)
    canvas.drawString(left, y, "SIX1FIVE STUDIO")
    canvas.setFont("Helvetica-Bold", 34)
    canvas.drawString(left, y - 0.75 * inch, "Reality Capture")
    canvas.setFillColor(ORANGE)
    canvas.drawString(left, y - 1.28 * inch, "Buyer's Guide")

    canvas.setFillColor(colors.HexColor("#E5E7EB"))
    canvas.setFont("Helvetica", 13.5)
    canvas.drawString(left, y - 1.8 * inch, "Pick the right capture, read a quote, and hire a provider")
    canvas.drawString(left, y - 2.06 * inch, "without surprises.")

    canvas.setStrokeColor(BLUE)
    canvas.setLineWidth(2)
    canvas.line(left, y - 2.4 * inch, left + 1.5 * inch, y - 2.4 * inch)

    canvas.setFillColor(colors.HexColor("#D1D5DB"))
    canvas.setFont("Helvetica", 10.5)
    canvas.drawString(left, y - 2.75 * inch, "For builders, developers, designers, property owners and land sellers")
    canvas.drawString(left, y - 2.97 * inch, "in Middle Tennessee")
    canvas.setFillColor(colors.HexColor("#9CA3AF"))
    canvas.setFont("Helvetica", 9)
    canvas.drawString(left, 0.55 * inch, f"{SITE}   |   {CHECKED}")
    canvas.drawRightString(PAGE_W - left, 0.55 * inch, "Cover photo: self-initiated study site, Smyrna, TN")
    canvas.restoreState()


def scorecard() -> object:
    questions = [
        "Showed a current FAA Part 107 certificate",
        "Sent a certificate of insurance (COI)",
        "Asked what decision the data is for",
        "Listed every deliverable and its file format",
        "Stated the accuracy, and how it is checked",
        "Said what the capture can't do",
        "Showed a full sample from a similar site",
        "Gave a delivery date and a weather plan",
        "Stated who owns the files, and how long they're kept",
        "Total price, with travel and re-flights included",
    ]
    rows: list[list] = [head("Write yes, no or a note", "Provider 1", "Provider 2", "Provider 3")]
    for number, question in enumerate(questions, start=1):
        rows.append([question] + [
            FillField(f"p{provider}_q{number}", f"Provider {provider}: {question}", 1.1 * inch)
            for provider in (1, 2, 3)
        ])
    return grid(rows, [2.72 * inch, 1.26 * inch, 1.26 * inch, 1.26 * inch])


def build_story() -> list:
    story: list = [NextPageTemplate("body"), PageBreak()]

    story += [
        p("The short version", H1),
        p(
            "Reality capture means turning a real place into files you can look at, measure and share. "
            "The tool might be a drone, a laser scanner or a 360 camera. If you only read one page, read this one."
        ),
        *bullets([
            "<b>Start with the decision.</b> Write down what you'll decide with the files. That picks the method, "
            "the accuracy and the price.",
            "<b>Buy the simplest thing that answers it.</b> Many jobs need a dated map and good photos, not a "
            "scan of everything.",
            "<b>Get accuracy in writing.</b> \"High accuracy\" means nothing. A number, and how it was checked, does.",
            "<b>Know when to call a surveyor.</b> Boundaries, design surfaces and payment quantities belong with "
            "a licensed one.",
            "<b>Open a sample before you sign.</b> If you can't open it, you can't use it.",
        ]),
        Spacer(1, 4),
        p("1. Match the capture to the decision", H1),
        grid([
            head("What you need to do", "Ask for", "What matters most"),
            ["<b>Show progress</b> to an owner, lender or partner", "Orthomosaic (a stitched, top-down map) plus angled photos, on repeat dates",
             "The same flight plan every time, so dates line up"],
            ["<b>Check layout</b> or lay a plan over the site", "Orthomosaic as a GeoTIFF, in your plan's coordinate system",
             "Ground control, and independent points to check it"],
            ["<b>Watch a stockpile</b> or graded area", "3D surface model and volume estimates",
             "A clear view of the base of the pile, and the same base each time"],
            ["<b>Show land or a building</b> to people who can't visit", "Aerial photos, video, and a 3D model or Gaussian splat (a photo-real 3D scene)",
             "Looks and easy sharing. Accuracy is secondary"],
            ["<b>Map bare ground under trees</b>", "Drone LiDAR", "Photos can't see through leaves. Laser pulses can reach the ground through gaps"],
            ["<b>Document rooms, pipes or ductwork</b>", "Laser scanner on a tripod, or a 360 camera walk-through",
             "A drone overhead can't see it"],
            ["<b>Set a boundary, a design surface or a pay quantity</b>", "A licensed land surveyor", "Legal responsibility for the number"],
        ], [2.1 * inch, 2.35 * inch, 2.05 * inch]),
        PageBreak(),
    ]

    story += [
        p("2. The main methods, side by side", H1),
        grid([
            head("Method", "Good at", "Not good at", "From me?"),
            ["<b>Drone photogrammetry</b><br/>Overlapping photos turned into maps and models",
             "Open sites, roofs, stockpiles, progress over time. True color, and quick to repeat",
             "Under trees, indoors, water, glass, thin wires and poles", "<b>Yes.</b> This is what I do"],
            ["<b>Drone LiDAR</b><br/>Laser pulses from the air",
             "Ground shape under trees, large wooded tracts, power lines",
             "True-color detail without a camera. Usually costs more", "Not in-house"],
            ["<b>Tripod laser scanning</b><br/>A scanner moved room to room",
             "Interiors, mechanical rooms, fine building detail", "Large sites, roofs", "Not in-house"],
            ["<b>360 camera walk-through</b><br/>Linked round photos",
             "A fast visual record inside a building", "Measuring", "Not a standard service"],
            ["<b>Thermal imaging</b><br/>A camera that reads surface heat",
             "Roof moisture, solar panels, heat loss", "Mapping and measuring", "Not in-house"],
        ], [1.95 * inch, 1.8 * inch, 1.75 * inch, 1.0 * inch]),
        Spacer(1, 8),
        photo(SITE_PHOTOS / "compare-2026-04-07.webp", CONTENT_W, (250, 40, 1330, 560)),
        p("Part of a drone orthomosaic from April 7, 2026: foundation work, trenches, stored pipe and trucks, "
          "all from straight above. From my self-initiated study of a construction site in Smyrna, TN. "
          "The site isn't a client.", SMALL),
        PageBreak(),
    ]

    story += [
        p("3. Accuracy, in plain words", H1),
        p("Four terms cover most of what a provider will tell you."),
        grid([
            head("Term", "What it means", "What to ask"),
            ["<b>Pixel size</b> (GSD, ground sample distance)",
             "How much ground one pixel covers. In my Smyrna study it's about 0.7 inch. Small pixels mean a sharp map, not a correct one.",
             "\"What pixel size will I get?\""],
            ["<b>Relative accuracy</b>",
             "Whether distances inside the map are right. In a well-built, correctly scaled model, software maker Pix4D says to expect errors "
             "of about 1 to 2 pixels across and 1 to 3 pixels up and down.",
             "\"How do you check the scale?\""],
            ["<b>Absolute accuracy</b>",
             "Whether the map sits in the right place on Earth. With ordinary drone GPS alone, it can be off by several feet or more.",
             "\"Will it line up with my plans?\""],
            ["<b>Ground control and checkpoints</b>",
             "Control points are measured marks used to place the map. Checkpoints are measured marks held back to test it.",
             "\"How many checkpoints, and what was the error?\""],
        ], [1.5 * inch, 3.3 * inch, 1.7 * inch]),
        Spacer(1, 8),
        p(
            "The national mapping standard (ASPRS, Edition 2) reports accuracy as one number called RMSE, and "
            "asks for at least 30 checkpoints before a product can claim to fully meet the standard. Most small "
            "jobs don't need that. If a provider claims \"survey-grade\", though, ask to see the checkpoint report."
        ),
        callout(
            "Where a licensed surveyor comes in",
            "Tennessee's legal definition of land surveying is broad. It covers measuring and locating features to work out "
            "areas and volumes, setting property boundaries, and making the maps that go with them (T.C.A. 62-18-102). The state "
            "board says drone work inside that definition should meet the same standards. So use my maps to plan, compare "
            "and communicate. For anything you'll build from, record or pay on, hire a licensed surveyor.",
            ORANGE,
        ),
        PageBreak(),
        p("4. What a good quote spells out", H1),
        grid([
            head("Line in the quote", "Good", "Ask again if it says"),
            ["Area", "A map with the edges drawn", "\"The site\""],
            ["Deliverables", "Each file named, with its format (GeoTIFF, LAS, OBJ, a browser link)", "\"3D data package\""],
            ["Accuracy", "A number, and how it is checked, or a plain \"for visual use only\"", "\"Highly accurate\""],
            ["Coordinates", "The system, the units and the height reference, if it has to match plans", "Nothing at all"],
            ["Schedule", "Flight window, delivery date, and what happens in bad weather", "\"ASAP\""],
            ["Price", "Travel, rush fees, re-flights and revisions listed", "One number with no list"],
            ["Ownership", "Who owns the files, and how long they're stored", "Nothing at all"],
        ], [1.2 * inch, 3.4 * inch, 1.9 * inch]),
        Spacer(1, 12),
        p("5. What it costs", H1),
        p(f"These are my starting prices as of {CHECKED}. The current ones are always at "
          f"{link(PRICING_URL, SITE + '/pricing')}."),
        grid([
            head("Package", "Starting price", "Covers"),
            ["<b>Essential</b>", "$500 per project", "Up to 5 acres. Orthomosaic, 3D model and basic point cloud"],
            ["<b>Professional</b>", "$1,500 per project", "Up to 50 acres. Adds angled passes, elevation maps, a dense point cloud and a browser link for every capture"],
            ["<b>Enterprise</b>", "Custom", "Larger sites, several sites, or repeat captures on a schedule"],
        ], [1.3 * inch, 1.5 * inch, 3.7 * inch]),
        Spacer(1, 6),
        p("What moves a price, from any provider:"),
        *bullets([
            "<b>Accuracy.</b> Ground control adds time on site, and may add a surveyor.",
            "<b>Size and shape.</b> A long corridor takes more flying than a square of the same acreage.",
            "<b>Repeat visits.</b> The second flight is easier than the first. My recurring captures cost less per flight than one-off visits.",
            "<b>Speed.</b> My rush delivery adds 30% for a 3-day turnaround.",
            "<b>Access.</b> Airspace approval, escorts, safety training and travel all take time.",
        ]),
        PageBreak(),
        p("6. How to check a provider", H1),
        grid([
            head("Check", "How"),
            ["<b>FAA Part 107 certificate</b>", "Required for commercial drone work in the US. Ask to see it, and ask when the pilot last did the FAA's recurrent training. It's due every 24 calendar months."],
            ["<b>Registered drone</b>", "Any drone flown under Part 107 must be registered with the FAA, even one under 250 grams. Registered drones must also follow the Remote ID rule."],
            ["<b>Insurance</b>", "Ask for a certificate of insurance before the first flight, and ask to be listed on it if your contract needs that."],
            ["<b>Airspace</b>", "Smyrna Airport and Nashville International both have controlled airspace around them. Ask how the pilot will get FAA approval for your address."],
            ["<b>Real work</b>", "Ask to open a complete deliverable, not a highlight reel. Zoom in. Look at the edges and the roof lines."],
            ["<b>Who does the job</b>", "Ask who flies, who processes, and who picks up the phone afterward."],
        ], [1.6 * inch, 4.9 * inch]),
        Spacer(1, 12),
        p("7. Warning signs", H1),
        *bullets([
            "Promises \"survey-grade\" but can't say how it was checked.",
            "Offers property lines or a certified as-built without a licensed surveyor.",
            "Won't share a certificate, a COI or a full sample.",
            "Says a drone photo can see through trees or walls.",
            "Quotes a price before asking what you need the files for.",
            "Says airspace approval \"isn't a big deal\" near an airport.",
        ]),
        PageBreak(),
        p("8. Compare up to three providers", H1),
        p("Type straight into the boxes in most PDF readers, or print the page."),
        scorecard(),
        Spacer(1, 6),
        p(f"Want more questions to ask? The free ROI guide on {link(PRICING_URL, 'the pricing page')} has ten, plus a worksheet "
          "that shows whether a flight pays for itself.", SMALL),
        KeepTogether([
            p("9. What to expect from me", H2),
            p(
                "I'm Chandler, and I run Six1Five Studio from Smyrna, Tennessee. I do drone mapping, 3D site models, "
                "construction progress captures, and aerial photos and video. I'm FAA Part 107 certified and insured. "
                "I don't do LiDAR, thermal or land surveying, and if your job needs one of those, I'll tell you up front."
            ),
            callout(
                "Not sure what to ask for?",
                "Send me the site address and what you're trying to decide. I'll tell you what to capture and what it costs. "
                + link(CONTACT_URL, f"{SITE}/#contact"),
                ORANGE,
            ),
        ]),
        Spacer(1, 6),
        p(
            f"Sources, checked {CHECKED}: FAA Part 107, registration and airspace pages (faa.gov/uas); ASPRS Positional Accuracy Standards, "
            "Edition 2; Pix4D's support article on accuracy; Tennessee Code 62-18-102 and the policies of the Tennessee Board of "
            "Examiners for Land Surveyors. This guide is general information, not legal advice.", SMALL),
    ]
    return story


if __name__ == "__main__":
    build_pdf(
        OUTPUT, build_story(),
        title="Reality Capture Buyer's Guide",
        subject="How to choose, quote and hire reality capture services",
        running_title="Reality Capture Buyer's Guide",
        cover=draw_cover,
    )
