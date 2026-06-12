"""Generate splash, icon, adaptive-icon, and favicon from brand image."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
BRAND_IMAGE = (
    Path(__file__).resolve().parents[2]
    / ".cursor"
    / "projects"
    / "c-Users-paulf-GeoQuest"
    / "assets"
    / "c__Users_paulf_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_ChatGPT_Image_12_juin_2026__00_08_06-ea9ca279-7792-4413-8a0a-c93f8135d642.png"
)
LOGO = ASSETS / "logo.png"
BG_COLOR = (0, 51, 153, 255)


def cover_resize(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    src_w, src_h = img.size
    scale = max(target_w / src_w, target_h / src_h)
    resized = img.resize((round(src_w * scale), round(src_h * scale)), Image.Resampling.LANCZOS)
    left = (resized.width - target_w) // 2
    top = (resized.height - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h))


def fit_on_canvas(img: Image.Image, size: int, padding_ratio: float = 0.08) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), BG_COLOR)
    pad = int(size * padding_ratio)
    inner = size - pad * 2
    src_w, src_h = img.size
    scale = min(inner / src_w, inner / src_h)
    new_w = max(1, round(src_w * scale))
    new_h = max(1, round(src_h * scale))
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    x = (size - new_w) // 2
    y = (size - new_h) // 2
    canvas.paste(resized, (x, y), resized)
    return canvas


def crop_globe_from_brand(brand: Image.Image) -> Image.Image:
    w, h = brand.size
    crop_w = int(w * 0.42)
    crop_h = int(h * 0.38)
    left = (w - crop_w) // 2
    top = int(h * 0.06)
    return brand.crop((left, top, left + crop_w, top + crop_h))


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)

    if not BRAND_IMAGE.exists():
        raise FileNotFoundError(f"Brand image not found: {BRAND_IMAGE}")

    brand = Image.open(BRAND_IMAGE).convert("RGBA")

    splash = cover_resize(brand, 1284, 2778)
    splash.save(ASSETS / "splash.png", optimize=True)
    print(f"splash.png -> {splash.size}")

    globe_source = Image.open(LOGO).convert("RGBA") if LOGO.exists() else crop_globe_from_brand(brand)

    icon = fit_on_canvas(globe_source, 1024, padding_ratio=0.1)
    icon.save(ASSETS / "icon.png", optimize=True)
    print(f"icon.png -> {icon.size}")

    adaptive = fit_on_canvas(globe_source, 1024, padding_ratio=0.18)
    adaptive.save(ASSETS / "adaptive-icon.png", optimize=True)
    print(f"adaptive-icon.png -> {adaptive.size}")

    favicon = fit_on_canvas(globe_source, 48, padding_ratio=0.06)
    favicon.save(ASSETS / "favicon.png", optimize=True)
    print(f"favicon.png -> {favicon.size}")


if __name__ == "__main__":
    main()
