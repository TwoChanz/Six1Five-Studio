"""Cut the pictures for the "Understanding Orthomosaics" web guide.

Source: the April 7, 2026 orthomosaic already on the site. Output goes to
client/public/assets/guides/.

Run from the repo root:
    python3 scripts/guides/make_web_images.py
"""

from __future__ import annotations

from PIL import Image

from pdf_kit import REPO_ROOT, SITE_PHOTOS

OUT_DIR = REPO_ROOT / "client" / "public" / "assets" / "guides"
SOURCE = SITE_PHOTOS / "compare-2026-04-07.webp"

READING_BOX = (250, 0, 1300, 950)  # the numbered picture
DETAIL_BOX = (430, 250, 750, 450)  # foundation, pipe and parked cars
DETAIL_SIZE = (960, 600)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ortho = Image.open(SOURCE).convert("RGB")
    ortho.crop(READING_BOX).save(OUT_DIR / "ortho-reading.webp", quality=82, method=6)

    detail = ortho.crop(DETAIL_BOX)
    for name, factor in (("fine", 1), ("medium", 4), ("coarse", 10)):
        # Shrink, then enlarge with hard edges, so each pixel shows as a square.
        small = detail.resize((detail.width // factor, detail.height // factor), Image.Resampling.BOX)
        method = Image.Resampling.LANCZOS if factor == 1 else Image.Resampling.NEAREST
        small.resize(DETAIL_SIZE, method).save(OUT_DIR / f"pixel-size-{name}.webp", quality=80, method=6)
    for path in sorted(OUT_DIR.glob("*.webp")):
        print(path.relative_to(REPO_ROOT), f"{path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
