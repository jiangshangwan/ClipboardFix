#!/usr/bin/env python3
"""生成 1200×630 的分享预览图（og:image）。

用站点实机截图 public/shots/01-home.webp 作为右侧视觉，保证分享卡片与站点一致。
用法：python3 scripts/build-og.py
依赖：chromium（无头渲染）
"""
import os
import subprocess
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "og.png")
SHOT = os.path.join(ROOT, "public", "shots", "01-home.webp")

HTML = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:#fff;font-family:"Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif;
  display:flex;align-items:center;overflow:hidden;position:relative}}
.left{{padding:0 0 0 72px;width:640px;flex:0 0 auto}}
.brand{{display:flex;align-items:center;gap:14px;margin-bottom:44px}}
.brand img{{width:56px;height:56px}}
.brand span{{font-size:34px;font-weight:700;letter-spacing:-.5px;color:#101418}}
h1{{font-size:68px;line-height:1.18;font-weight:800;letter-spacing:-2px;color:#101418}}
h1 .accent{{color:#2b6cff}}
p{{margin-top:24px;font-size:23px;line-height:1.7;color:#5c6672;max-width:545px}}
.chips{{margin-top:40px;display:flex;gap:10px}}
.chip{{padding:9px 17px;border:1px solid #e2e6ec;border-radius:999px;font-size:17px;white-space:nowrap;color:#39414c}}
.chip:first-child{{background:#2b6cff;border-color:#2b6cff;color:#fff;font-weight:600}}
.right{{position:absolute;right:0;top:0;bottom:0;width:560px;display:flex;align-items:flex-start;justify-content:center;
  background:radial-gradient(120% 90% at 70% 20%,#eef3fd 0%,#ffffff 72%)}}
.right img{{width:372px;height:auto;margin-top:46px;filter:drop-shadow(0 24px 60px rgba(36,58,95,.16))}}
</style></head><body>
<div class="left">
  <div class="brand"><img src="file://{os.path.join(ROOT, 'public', 'icon-192.png')}"><span>HyperClipFix</span></div>
  <h1>让第三方输入法<br>重新拥有<span class="accent">剪贴板</span></h1>
  <p>HyperOS 3.0 起，系统只给官方输入法开放剪贴板权限。本模块拆开这道白名单，并补上数量、时间、分组与选词。</p>
  <div class="chips"><div class="chip">剪贴板权限解锁</div><div class="chip">解除 20 条 · 72 小时</div><div class="chip">长按拆字选词</div></div>
</div>
<div class="right"><img src="file://{SHOT}"></div>
</body></html>"""


def main() -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, dir=ROOT) as f:
        f.write(HTML)
        path = f.name
    try:
        subprocess.run(
            ["chromium", "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
             "--allow-file-access-from-files", "--force-device-scale-factor=1",
             "--window-size=1200,830", f"--screenshot={OUT}", path],
            check=True, capture_output=True,
        )
    finally:
        os.remove(path)
    from PIL import Image
    Image.open(OUT).crop((0, 0, 1200, 630)).save(OUT)
    print("og.png built", os.path.getsize(OUT) // 1024, "KB")


if __name__ == "__main__":
    main()
