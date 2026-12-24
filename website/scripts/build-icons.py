#!/usr/bin/env python3
"""生成站点图标：favicon.ico / icon-192 / icon-512 / apple-touch-icon

设计要点：
- 品牌蓝底 + 白色横杠，保证 16px 下不糊
- 16px 用单条粗杠（两条在这个尺寸会粘成一坨），24px 以上用两条
- ICO 手工拼装，每个尺寸独立绘制，不用 PIL 的 downsample（否则小尺寸会被放大糊掉）

用法：python3 scripts/build-icons.py
"""
from PIL import Image, ImageDraw
import struct

BLUE = (43, 108, 255, 255)   # #2b6cff
WHITE = (255, 255, 255, 255)

SIZES = (16, 24, 32, 48, 64)


def draw(size: int, radius_ratio: float = 0.22, bg=BLUE) -> Image.Image:
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * radius_ratio), fill=bg)

    if size < 24:
        w, h = int(size * 0.52), max(2, int(size * 0.16))
        x, y = (size - w) // 2, (size - h) // 2
        d.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=WHITE)
    else:
        bw1, bw2 = int(size * 0.36), int(size * 0.50)
        bh = max(2, int(size * 0.095))
        x0 = int(size * 0.26)
        y1, y2 = int(size * 0.31), int(size * 0.54)
        d.rounded_rectangle([x0, y1, x0 + bw1, y1 + bh], radius=bh // 2, fill=WHITE)
        d.rounded_rectangle([x0, y2, x0 + bw2, y2 + bh], radius=bh // 2, fill=WHITE)
    return im


def write_ico(path, sizes):
    """ICO 容器：ICONDIR + ICONDIRENTRY*n + PNG 数据"""
    blobs = []
    for s in sizes:
        tmp = f"/tmp/_ico_{s}.png"
        draw(s).save(tmp, format="PNG")
        blobs.append(open(tmp, "rb").read())

    header = struct.pack("<HHH", 0, 1, len(sizes))
    offset = 6 + 16 * len(sizes)
    entries = b""
    for s, blob in zip(sizes, blobs):
        dim = 0 if s >= 256 else s
        entries += struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(blob), offset)
        offset += len(blob)

    with open(path, "wb") as f:
        f.write(header + entries + b"".join(blobs))


if __name__ == "__main__":
    write_ico("public/favicon.ico", SIZES)

    draw(1024).resize((512, 512), Image.LANCZOS).save("public/icon-512.png")
    draw(1024).resize((192, 192), Image.LANCZOS).save("public/icon-192.png")

    # iOS 会自己裁圆角，这里给满幅方图
    draw(1024, radius_ratio=0.0).resize((180, 180), Image.LANCZOS).convert("RGB").save(
        "public/apple-touch-icon.png"
    )
    print("icons built:", SIZES)
