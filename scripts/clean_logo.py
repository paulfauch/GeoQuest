"""Remove checkerboard background and lat/long grid lines from logo.png."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

LOGO_PATH = Path(__file__).resolve().parents[1] / "assets" / "logo.png"


def is_bg_pixel(r: int, g: int, b: int, a: int, thresh: int = 240) -> bool:
    if a < 128:
        return True
    if r < thresh or g < thresh or b < thresh:
        return False
    return max(r, g, b) - min(r, g, b) <= 12


def is_ocean_blue(r: int, g: int, b: int, a: int) -> bool:
    return a > 200 and b > 200 and g > 130 and r < 80


def is_dark_outline(r: int, g: int, b: int, a: int) -> bool:
    return a > 200 and r < 90 and g < 90 and b < 140


def is_grid_line(r: int, g: int, b: int, a: int) -> bool:
    if a < 200:
        return False
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    return lum >= 175 and (r > 230 or (b > r + 30 and g > 140))


def remove_checkerboard(img: Image.Image) -> int:
    w, h = img.size
    px = img.load()
    seen = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            if is_bg_pixel(*px[x, y]):
                seen[x][y] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not seen[x][y] and is_bg_pixel(*px[x, y]):
                seen[x][y] = True
                q.append((x, y))
    for x in range(w):
        for y in range(h):
            if px[x, y][3] == 0 and not seen[x][y]:
                seen[x][y] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[nx][ny]:
                if is_bg_pixel(*px[nx, ny]):
                    seen[nx][ny] = True
                    q.append((nx, ny))

    removed = 0
    for x in range(w):
        for y in range(h):
            if seen[x][y] and px[x, y][3] > 0:
                px[x, y] = (0, 0, 0, 0)
                removed += 1
    return removed


def ocean_neighbors(px, x: int, y: int, w: int, h: int) -> tuple[int, int, int, int]:
    rs: list[int] = []
    gs: list[int] = []
    bs: list[int] = []
    for dx in range(-4, 5):
        for dy in range(-4, 5):
            if dx == 0 and dy == 0:
                continue
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h:
                nr, ng, nb, na = px[nx, ny]
                if is_ocean_blue(nr, ng, nb, na):
                    rs.append(nr)
                    gs.append(ng)
                    bs.append(nb)
    if len(rs) < 8:
        return 0, 0, 0, 0
    return (
        sum(rs) // len(rs),
        sum(gs) // len(gs),
        sum(bs) // len(bs),
        255,
    )


def in_question_mark(x: int, y: int, w: int, h: int) -> bool:
    cx, cy = w // 2, int(h * 0.52)
    return (x - cx) ** 2 + (y - cy) ** 2 < 95**2


def remove_grid_lines(img: Image.Image) -> int:
    w, h = img.size
    px = img.load()
    cx, cy, globe_r = w // 2, h // 2, int(w * 0.37)
    total = 0

    for _ in range(6):
        to_paint: list[tuple[int, int]] = []
        for x in range(2, w - 2):
            for y in range(2, h - 2):
                if (x - cx) ** 2 + (y - cy) ** 2 > globe_r**2:
                    continue
                if in_question_mark(x, y, w, h):
                    continue

                r, g, b, a = px[x, y]
                if a < 200:
                    continue

                lum = 0.299 * r + 0.587 * g + 0.114 * b
                if lum < 168:
                    continue

                ocean_lums: list[float] = []
                dark = 0
                green = 0
                for dx in range(-3, 4):
                    for dy in range(-3, 4):
                        if dx == 0 and dy == 0:
                            continue
                        nr, ng, nb, na = px[x + dx, y + dy]
                        if na < 128:
                            continue
                        if is_ocean_blue(nr, ng, nb, na):
                            ocean_lums.append(0.299 * nr + 0.587 * ng + 0.114 * nb)
                        elif is_dark_outline(nr, ng, nb, na):
                            dark += 1
                        elif ng > r + 20 and ng > 120 and r < 120:
                            green += 1

                if len(ocean_lums) < 10 or dark > 0 or green > 2:
                    continue

                avg_ocean_lum = sum(ocean_lums) / len(ocean_lums)
                if lum > avg_ocean_lum + 18:
                    to_paint.append((x, y))

        if not to_paint:
            break

        for x, y in to_paint:
            fill = ocean_neighbors(px, x, y, w, h)
            if fill[3] == 255:
                px[x, y] = fill
        total += len(to_paint)

    return total


def main() -> None:
    img = Image.open(LOGO_PATH).convert("RGBA")
    checker_removed = remove_checkerboard(img)
    grid_removed = remove_grid_lines(img)
    img.save(LOGO_PATH)
    w, h = img.size
    px = img.load()
    transparent = sum(1 for y in range(h) for x in range(w) if px[x, y][3] < 10)
    print(f"checkerboard pixels removed: {checker_removed}")
    print(f"grid line pixels inpainted: {grid_removed}")
    print(f"transparent pixels: {transparent} / {w * h}")


if __name__ == "__main__":
    main()
