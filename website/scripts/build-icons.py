#!/usr/bin/env python3
"""从官方矢量资源包生成站点图标。

品牌几何 1:1 锁定（来源：技术部 Vector Logo Kit）：
  背景板 512×512 R112，渐变 #C6DEF8 → #8FB4EC
  卡片   382×283 @ (66,120) R57，渐变 #FFFFFF → #EFF4FB，带两层软投影
  凹槽   224×30 @ (147,204) R15 / 140×30 @ (147,281) R15，渐变 #9CBCEA → #B7D0F2

输出：
  public/favicon.svg          矢量，现代浏览器优先使用，任意缩放清晰
  public/favicon.ico          16/24/32/48/64 各尺寸独立渲染后封装
  public/icon-192.png         安卓主屏 / PWA
  public/icon-512.png         PWA / 分享
  public/apple-touch-icon.png 180×180 满幅方图（iOS 自己裁圆角，且不支持透明底）

用法：python3 scripts/build-icons.py
依赖：chromium（无头渲染）、Pillow
"""
import os
import struct
import subprocess
import tempfile

from PIL import Image

CHROME = "chromium"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")

DEFS = """<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C6DEF8"/><stop offset="1" stop-color="#8FB4EC"/></linearGradient>
<linearGradient id="f" x1="0.06" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFF4FB"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CBCEA"/><stop offset="1" stop-color="#B7D0F2"/></linearGradient>
<filter id="sh" x="-45%" y="-45%" width="190%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#3E6399" flood-opacity="0.22"/><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#33548A" flood-opacity="0.14"/></filter>
</defs>"""

CARD = (
    '<rect x="66" y="120" width="382" height="283" rx="57" fill="url(#f)"/>'
    '<rect x="147" y="204" width="224" height="30" rx="15" fill="url(#s)"/>'
    '<rect x="147" y="281" width="140" height="30" rx="15" fill="url(#s)"/>'
)

# 圆角背景 + 卡片（投影），站点图标主形态
ROUND = f'<rect width="512" height="512" rx="112" fill="url(#g)"/><g filter="url(#sh)">{CARD}</g>'
# 直角满幅背景 + 卡片（无投影），给 iOS 这类会自己裁切的场景
SQUARE = f'<rect width="512" height="512" fill="url(#g)"/>{CARD}'


def svg_doc(body: str, size: int) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" '
        f'width="{size}" height="{size}">{DEFS}{body}</svg>'
    )


def render(body: str, size: int) -> Image.Image:
    """用无头 chromium 按精确像素渲染，保留透明背景。"""
    html = (
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
        "html,body{margin:0;padding:0;background:transparent}svg{display:block}"
        f"</style></head><body>{svg_doc(body, size)}</body></html>"
    )
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
        f.write(html)
        path = f.name
    png = path + ".png"
    try:
        # headless 的视口比 window-size 矮一截，开高一点再按 size 裁，避免底边被切
        subprocess.run(
            [CHROME, "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
             "--force-device-scale-factor=1", "--default-background-color=00000000",
             f"--window-size={size},{size + 200}", f"--screenshot={png}", path],
            check=True, capture_output=True,
        )
        return Image.open(png).convert("RGBA").crop((0, 0, size, size))
    finally:
        for f in (path, png):
            if os.path.exists(f):
                os.remove(f)


def write_ico(path: str, sizes=(16, 24, 32, 48, 64)) -> None:
    """ICO 容器：每个尺寸独立渲染，避免放大糊边。Vista+ 允许内嵌 PNG。"""
    blobs = []
    for s in sizes:
        tmp = tempfile.mktemp(suffix=".png")
        render(ROUND, s).save(tmp, format="PNG")
        blobs.append(open(tmp, "rb").read())
        os.remove(tmp)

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
    # 矢量版，现代浏览器优先
    with open(os.path.join(OUT, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f"{DEFS}{ROUND}</svg>\n"
        )

    write_ico(os.path.join(OUT, "favicon.ico"))

    render(ROUND, 512).save(os.path.join(OUT, "icon-512.png"))
    render(ROUND, 192).save(os.path.join(OUT, "icon-192.png"))

    # iOS：满幅方图 + 不透明（系统会自己裁圆角，透明底会被填黑）
    apple = Image.new("RGBA", (180, 180), (198, 222, 248, 255))
    apple.paste(render(SQUARE, 180), (0, 0), render(SQUARE, 180))
    apple.convert("RGB").save(os.path.join(OUT, "apple-touch-icon.png"))

    print("icons built from official vector kit")
