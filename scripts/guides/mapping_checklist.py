"""Generate the "Drone Mapping Project Checklist" PDF.

Output: client/public/downloads/six1five-drone-mapping-checklist.pdf

Run from the repo root:
    python3 scripts/guides/mapping_checklist.py

The boxes can be ticked on screen or on paper. FAA limits come from 14 CFR
Part 107 and faa.gov/uas: check them again before a new edition.
"""

from __future__ import annotations

from dataclasses import dataclass

from reportlab.lib.units import inch
from reportlab.platypus import KeepTogether, PageBreak, Spacer, Table, TableStyle

from pdf_kit import (
    CELL, CHECKED, CONTACT_URL, CONTENT_W, DOWNLOADS, H1, H2, ORANGE,
    SITE, SMALL, FillField, TickBox, build_pdf, callout, grid, head, link, p,
)

OUTPUT = DOWNLOADS / "six1five-drone-mapping-checklist.pdf"


@dataclass(frozen=True)
class Phase:
    key: str
    title: str
    items: tuple[str, ...]


BEFORE_QUOTE = Phase("quote", "1. Before you ask for a quote", (
    "<b>The decision.</b> Write one sentence: \"We need this to decide or show ___.\"",
    "<b>The area.</b> Draw the edges on a map. A KML file, a marked-up plan or a screenshot all work.",
    "<b>The users.</b> List who will open the files, and in what software.",
    "<b>The schedule.</b> One flight, or weekly, monthly or per milestone? Note any date it must land before.",
    "<b>The accuracy.</b> Pick one: for looking only, for measuring inside the map, or must line up with site plans.",
    "<b>The surveyor.</b> If the numbers set a boundary, a design or a payment, bring in a licensed surveyor now.",
))

IN_WRITING = Phase("writing", "2. Agree on these in writing", (
    "Every deliverable, with its file format (for example GeoTIFF, LAS, OBJ or a browser link)",
    "Pixel size on the ground, and how accuracy will be checked",
    "Coordinate system, height reference, and units. If the units are feet, ask which foot: US survey or international",
    "Who places and measures ground control points and checkpoints, if the job needs them",
    "Delivery date, weather plan, and the cost of a re-flight",
    "Who owns the files, and how long the provider keeps a copy",
    "Certificate of insurance received",
))

PERMISSION = Phase("permission", "3. Permission and airspace", (
    "Written OK from the owner, or from whoever controls the site",
    "Pilot's FAA Part 107 certificate is current, and the drone is registered and meets Remote ID",
    "Airspace checked for the exact address. Near Smyrna (MQY) or Nashville (BNA) airports, plan on needing approval",
    "FAA approval in hand if the airspace is controlled (see the table on page 3 for lead times)",
    "Site rules shared with the pilot: sign-in, PPE, orientation, escort",
    "Crew, neighbors and tenants told when the drone will fly",
))

DAY_BEFORE = Phase("daybefore", "4. The day before", (
    "Forecast checked for rain, wind and visibility. Backup date agreed",
    "Crane, boom and concrete pump schedule shared with the pilot",
    "Safe takeoff spot picked, away from traffic and overhead lines",
    "Trucks and equipment moved off the areas you need to see",
    "Stockpiles uncovered, with the base of each pile clear",
    "Ground control marks in place, measured, and not under trees or parked trucks",
    "One known distance measured with a tape, to check the scale of the map later",
))

FLIGHT_DAY = Phase("flightday", "5. Flight day", (
    "Crew briefed. People stay out from under the flight path",
    "Temporary flight restrictions checked again that morning",
    "Same flight plan, height and overlap as last time, if dates will be compared",
    "Flight runs past the edges of the area, so the edges come out clean",
    "Angled photos taken too, if you want a 3D model or building faces",
    "Photos checked for blur and gaps before anyone leaves the site",
    "Short note made of what was happening on site that day",
))

DELIVERY = Phase("delivery", "6. When the files arrive", (
    "Every file opens on your own computer, not only on the provider's",
    "The whole area is covered, with no holes",
    "The taped distance matches the same distance on the map",
    "The map lands in the right place over your plans, if it needs to",
    "Checkpoint results received, if accuracy was part of the job",
    "Roof lines, edges and tall objects looked at for bends or smears",
    "Capture date, coordinate system and units written in the file names or a note",
))

AFTER = Phase("after", "7. Keep it useful", (
    "Files saved in two places, in a folder named by capture date (2026-12-31 sorts in order)",
    "Link sent to the people on your list, with one line on what changed",
    "The decision from step 1 made, or the next flight booked",
))


def phase_block(phase: Phase) -> KeepTogether:
    rows = [
        [TickBox(f"{phase.key}_{number}", f"{phase.title}, item {number}"), p(item, CELL)]
        for number, item in enumerate(phase.items, start=1)
    ]
    table = Table(rows, colWidths=[0.28 * inch, CONTENT_W - 0.28 * inch])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return KeepTogether([p(phase.title, H2), table])


def project_box() -> Table:
    half = CONTENT_W / 2
    label_w, field_w = 0.95 * inch, half - 1.15 * inch

    def pair(name: str, label: str) -> list:
        return [p(f"<b>{label}</b>", CELL), FillField(name, label, field_w)]

    table = Table([
        pair("project", "Project") + pair("date", "Flight date"),
        pair("address", "Site address") + pair("backup", "Backup date"),
        pair("contact", "Site contact") + pair("phone", "Phone"),
    ], colWidths=[label_w, half - label_w, label_w, half - label_w])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return table


def build_story() -> list:
    return [
        p("Drone Mapping Project Checklist", H1),
        p("From first idea to files you can use. Tick the boxes on screen or print it. If a line doesn't fit your job, skip it."),
        project_box(),
        phase_block(BEFORE_QUOTE),
        phase_block(IN_WRITING),
        PageBreak(),
        phase_block(PERMISSION),
        phase_block(DAY_BEFORE),
        phase_block(FLIGHT_DAY),
        PageBreak(),
        phase_block(DELIVERY),
        phase_block(AFTER),
        p("FAA quick reference", H2),
        grid([
            head("Rule or lead time", "What it means for your schedule"),
            ["<b>400 feet</b>", "Maximum height above the ground under Part 107. A drone may go higher only close to a tall structure."],
            ["<b>3 miles of visibility</b>", "The minimum the pilot needs to fly. Fog and heavy haze move the date."],
            ["<b>Line of sight</b>", "The drone has to stay where the pilot or a visual observer can see it. Large or wooded sites may need several takeoff spots."],
            ["<b>Automatic airspace approval (LAANC)</b>", "Often close to instant, up to heights the FAA has approved in advance for that spot."],
            ["<b>Higher than that limit</b>", "Needs a manual review. The request has to go in at least 72 hours before the flight."],
            ["<b>FAADroneZone requests</b>", "The FAA says these have taken up to eight weeks. Start early."],
        ], [2.05 * inch, 4.45 * inch]),
        Spacer(1, 4),
        p(f"Sources: 14 CFR 107.31 and 107.51, and the FAA's Part 107 airspace authorization page. Checked {CHECKED}. "
          "Your pilot is responsible for the current rules.", SMALL),
        callout(
            "Want help filling this in?",
            "Send me the site address and what you're trying to decide. I'll tell you what to capture and what it costs. "
            + link(CONTACT_URL, f"{SITE}/#contact"),
            ORANGE,
        ),
    ]


if __name__ == "__main__":
    build_pdf(
        OUTPUT, build_story(),
        title="Drone Mapping Project Checklist",
        subject="Checklist for planning and running a drone mapping project",
        running_title="Drone Mapping Project Checklist",
    )
