"""Composite a generated accessory layer onto an immutable mascot reference.

The base image is copied byte-for-byte outside the transformed accessory mask.
This is intentionally simple and deterministic so multiview reference images can
be audited before they are sent to an image-to-3D provider.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", required=True, type=Path)
    parser.add_argument("--overlay", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--width", required=True, type=int)
    parser.add_argument("--height", type=int)
    parser.add_argument("--x", required=True, type=int)
    parser.add_argument("--y", required=True, type=int)
    parser.add_argument("--luma-threshold", type=float, default=92.0)
    parser.add_argument("--feather", type=float, default=0.8)
    parser.add_argument("--fill-row-gaps", action="store_true")
    parser.add_argument("--audit", type=Path)
    return parser.parse_args()


def foreground_crop(image: Image.Image, luma_threshold: float, fill_row_gaps: bool) -> Image.Image:
    rgba = np.asarray(image.convert("RGBA"), dtype=np.uint8)
    rgb = rgba[..., :3].astype(np.float32)
    alpha = rgba[..., 3]
    luma = rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722
    # Generated transparent images sometimes retain a low-opacity coloured halo.
    # The beret itself is materially brighter than that halo.
    mask = (alpha >= 16) & (luma >= luma_threshold)
    if fill_row_gaps:
        # A front-view hat is a continuous silhouette. Fill threshold-created
        # holes between its left and right edge so the base image cannot leak
        # through at the crown/band seam.
        for row in range(mask.shape[0]):
            columns = np.flatnonzero(mask[row])
            if columns.size:
                mask[row, columns[0] : columns[-1] + 1] = True
    ys, xs = np.nonzero(mask)
    if not len(xs):
        raise ValueError("No accessory foreground found")
    pad = 3
    left = max(0, int(xs.min()) - pad)
    top = max(0, int(ys.min()) - pad)
    right = min(rgba.shape[1], int(xs.max()) + pad + 1)
    bottom = min(rgba.shape[0], int(ys.max()) + pad + 1)
    cropped = rgba[top:bottom, left:right].copy()
    crop_mask = mask[top:bottom, left:right]
    cropped[..., 3] = np.where(crop_mask, 255, 0).astype(np.uint8)
    return Image.fromarray(cropped, "RGBA")


def main() -> None:
    args = parse_args()
    base = Image.open(args.base).convert("RGBA")
    overlay = foreground_crop(Image.open(args.overlay), args.luma_threshold, args.fill_row_gaps)
    height = args.height or round(overlay.height * args.width / overlay.width)
    overlay = overlay.resize((args.width, height), Image.Resampling.LANCZOS)
    if args.feather > 0:
        alpha = overlay.getchannel("A").filter(ImageFilter.GaussianBlur(args.feather))
        overlay.putalpha(alpha)

    if args.x < 0 or args.y < 0 or args.x + overlay.width > base.width or args.y + overlay.height > base.height:
        raise ValueError("Accessory placement falls outside base canvas")

    result = base.copy()
    result.alpha_composite(overlay, (args.x, args.y))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    result.convert("RGB").save(args.output, quality=98, subsampling=0)

    # Audit against the decoded output. JPEG encoding can alter untouched pixels,
    # so PNG is required when byte-exact invariants matter.
    if args.output.suffix.lower() != ".png":
        raise ValueError("Output must be PNG for exact-pixel audit")
    result.save(args.output)
    base_rgb = np.asarray(base.convert("RGB"))
    result_rgb = np.asarray(result.convert("RGB"))
    changed = np.any(base_rgb != result_rgb, axis=2)
    transformed_mask = np.zeros((base.height, base.width), dtype=bool)
    placed_alpha = np.asarray(overlay.getchannel("A")) > 0
    transformed_mask[args.y : args.y + overlay.height, args.x : args.x + overlay.width] = placed_alpha
    outside = changed & ~transformed_mask
    report = {
        "base": str(args.base),
        "overlay": str(args.overlay),
        "output": str(args.output),
        "canvas": [base.width, base.height],
        "placement": {"x": args.x, "y": args.y, "width": overlay.width, "height": overlay.height},
        "changed_pixels": int(changed.sum()),
        "changed_pixels_outside_accessory_mask": int(outside.sum()),
        "outside_accessory_mask_exact": bool(not outside.any()),
    }
    if args.audit:
        args.audit.parent.mkdir(parents=True, exist_ok=True)
        args.audit.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
