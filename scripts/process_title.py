"""Remove baked-in checkerboard from GeoQuest wordmark PNG."""

from __future__ import annotations

import shutil
from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(
    r"C:\Users\paulf\.cursor\projects\c-Users-paulf-GeoQuest\assets"
    r"\c__Users_paulf_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_"
    r"ChatGPT_Image_12_juin_2026__00_23_51-d9cc15e9-1835-424f-ad75-a43057940632.png"
)
DEST = ROOT / "assets" / "logo-title.png"


def luminance(r: int, g: int, b: int) -> float:
    return 0.299 * r + 0.587 * g + 0.114 * b


def saturation(r: int, g: int, b: int) -> float:
    mx, mn = max(r, g, b), min(r, g, b)
    if mx == 0:
        return 0.0
    return (mx - mn) / mx


def is_checkerboard_tone(r: int, g: int, b: int) -> bool:
    """White or light-gray checkerboard squares (low saturation, high luminance)."""
    if max(r, g, b) - min(r, g, b) > 28:
        return False
    lum = luminance(r, g, b)
    return lum >= 185


def is_dark_blue(r: int, g: int, b: int) -> bool:
    return b > r + 18 and b > g + 8 and luminance(r, g, b) < 120


def is_cyan_geo(r: int, g: int, b: int) -> bool:
    return b >= 140 and g >= 120 and r <= 170 and saturation(r, g, b) > 0.12


def is_green_q(r: int, g: int, b: int) -> bool:
    return g >= 140 and r <= 170 and b <= 170 and g > r + 25 and saturation(r, g, b) > 0.2


def is_gold_edge(r: int, g: int, b: int) -> bool:
    return r >= 170 and g >= 120 and b <= 130 and r > b + 40


def is_letter_white(r: int, g: int, b: int, neighbors: list[tuple[int, int, int]]) -> bool:
    if luminance(r, g, b) < 210:
        return False
    for nr, ng, nb in neighbors:
        if is_dark_blue(nr, ng, nb) or is_cyan_geo(nr, ng, nb) or is_green_q(nr, ng, nb):
            return True
    return False


def is_protected(r: int, g: int, b: int, neighbors: list[tuple[int, int, int]]) -> bool:
    if is_dark_blue(r, g, b) or is_cyan_geo(r, g, b) or is_green_q(r, g, b) or is_gold_edge(r, g, b):
        return True
    if is_letter_white(r, g, b, neighbors):
        return True
    # Soft drop shadow under the sticker — keep if noticeably darker than checkerboard.
    if 80 <= luminance(r, g, b) < 175 and saturation(r, g, b) < 0.08:
        for nr, ng, nb in neighbors:
            if is_dark_blue(nr, ng, nb) or is_gold_edge(nr, ng, nb):
                return True
    return False


def remove_checkerboard(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()

    def color_at(x: int, y: int) -> tuple[int, int, int, int]:
        return pixels[x, y]

    def neighbors_rgb(x: int, y: int) -> list[tuple[int, int, int]]:
        out: list[tuple[int, int, int]] = []
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                r, g, b, _ = pixels[nx, ny]
                out.append((r, g, b))
        return out

    remove = [[False] * w for _ in range(h)]

    # Pass 1: flood fill from corners and edges through checkerboard tones.
    queue: deque[tuple[int, int]] = deque()
    seen = [[False] * w for _ in range(h)]

    seeds: list[tuple[int, int]] = []
    for x in range(w):
        seeds.extend([(x, 0), (x, h - 1)])
    for y in range(h):
        seeds.extend([(0, y), (w - 1, y)])

    for x, y in seeds:
        r, g, b, a = pixels[x, y]
        if a == 0 or not is_checkerboard_tone(r, g, b):
            continue
        if is_protected(r, g, b, neighbors_rgb(x, y)):
            continue
        if not seen[y][x]:
            seen[y][x] = True
            queue.append((x, y))

    while queue:
        x, y = queue.popleft()
        r, g, b, a = pixels[x, y]
        if a == 0:
            continue
        if not is_checkerboard_tone(r, g, b):
            continue
        nbrs = neighbors_rgb(x, y)
        if is_protected(r, g, b, nbrs):
            continue
        remove[y][x] = True
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx]:
                nr, ng, nb, na = pixels[nx, ny]
                if na == 0:
                    continue
                if is_checkerboard_tone(nr, ng, nb) and not is_protected(nr, ng, nb, neighbors_rgb(nx, ny)):
                    seen[ny][nx] = True
                    queue.append((nx, ny))

    # Pass 2: interior checkerboard holes (e, o, Q, u counters) — expand from removed pixels.
    changed = True
    while changed:
        changed = False
        for y in range(h):
            for x in range(w):
                if remove[y][x]:
                    continue
                r, g, b, a = pixels[x, y]
                if a == 0 or not is_checkerboard_tone(r, g, b):
                    continue
                nbrs = neighbors_rgb(x, y)
                if is_protected(r, g, b, nbrs):
                    continue
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and remove[ny][nx]:
                        remove[y][x] = True
                        changed = True
                        break

    for y in range(h):
        for x in range(w):
            if remove[y][x]:
                pixels[x, y] = (0, 0, 0, 0)

    return rgba


def main() -> None:
    DEST.parent.mkdir(parents=True, exist_ok=True)
    if not (ROOT / "assets" / "logo-title-source.png").exists():
        shutil.copy2(SOURCE, ROOT / "assets" / "logo-title-source.png")

    img = Image.open(SOURCE)
    result = remove_checkerboard(img)
    result.save(DEST, "PNG", optimize=True)
    print(f"Saved {DEST} ({DEST.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
