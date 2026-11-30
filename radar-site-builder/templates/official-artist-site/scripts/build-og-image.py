#!/usr/bin/env python3
"""Build the social preview image from its declared source.

The link preview is the first thing anyone sees when chudyalmeida.com is
shared, and social platforms want a specific shape: 1.91:1, ideally
1200x630. This script turns `scripts/og-source.json` into that file, so the
committed JPEG is always reproducible from a URL + crop spec rather than
being some binary nobody can trace or regenerate.

Usage:
    python3 scripts/build-og-image.py

Requires Pillow (`pip install pillow`). The workflow does that for you.
"""

from __future__ import annotations

import io
import json
import pathlib
import sys
import urllib.request

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPEC_PATH = ROOT / "scripts" / "og-source.json"


def fetch(url: str) -> Image.Image:
    request = urllib.request.Request(url, headers={"User-Agent": "chudyalmeida-og-builder"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return Image.open(io.BytesIO(response.read())).convert("RGB")


def cover_crop(image: Image.Image, width: int, height: int, focus_x: float, focus_y: float) -> Image.Image:
    """Fill the target box, then crop the overflow, keeping `focus` in frame.

    `focus_x`/`focus_y` are 0..1 and say which part of the overflow to keep:
    0 is the left/top edge, 1 the right/bottom, 0.5 dead centre.
    """
    source_w, source_h = image.size
    scale = max(width / source_w, height / source_h)
    scaled = image.resize((round(source_w * scale), round(source_h * scale)), Image.LANCZOS)

    scaled_w, scaled_h = scaled.size
    left = round((scaled_w - width) * min(max(focus_x, 0.0), 1.0))
    top = round((scaled_h - height) * min(max(focus_y, 0.0), 1.0))
    return scaled.crop((left, top, left + width, top + height))


def main() -> int:
    spec = json.loads(SPEC_PATH.read_text())
    width, height = int(spec["width"]), int(spec["height"])
    output = ROOT / spec["output"]

    image = cover_crop(
        fetch(spec["url"]),
        width,
        height,
        float(spec.get("focus_x", 0.5)),
        float(spec.get("focus_y", 0.5)),
    )

    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output, "JPEG", quality=int(spec.get("quality", 82)), optimize=True, progressive=True)

    written = Image.open(output)
    written.load()  # fail loudly rather than ship a truncated file
    if written.size != (width, height):
        print(f"expected {width}x{height}, got {written.size}", file=sys.stderr)
        return 1

    print(f"wrote {output.relative_to(ROOT)} — {written.size[0]}x{written.size[1]}, {output.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
