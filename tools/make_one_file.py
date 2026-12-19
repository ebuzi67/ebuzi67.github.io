"""소개 페이지를 파일 하나(one-file/index.html)로 묶어요.

넷리파이에 끌어다 놓기, 구글 사이트 도구 '삽입 > 코드', 앱스 스크립트 index.html에
그대로 쓸 수 있어요. 원본(index.html, style.css, apps.js, app.js, img/hero.webp)을 고친 뒤
    python3 tools/make_one_file.py
를 다시 돌리면 돼요.
"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://ebuzi67.github.io"
OUT = ROOT / "one-file" / "index.html"

def read(name):
    return (ROOT / name).read_text(encoding="utf-8")

html = read("index.html")
css = read("style.css")
apps = read("apps.js").replace('path: "/class-quiz/', 'path: "' + SITE + '/class-quiz/')
app = read("app.js")
hero = base64.b64encode((ROOT / "img/hero.webp").read_bytes()).decode()

def sub(pattern, repl, text):
    new, n = re.subn(pattern, lambda m: repl, text)
    assert n == 1, pattern
    return new

html = sub(r'<link rel="manifest"[^>]*>\n', "", html)
html = sub(r'<link rel="apple-touch-icon" href="icons/icon-180.png">', f'<link rel="apple-touch-icon" href="{SITE}/icons/icon-180.png">', html)
html = sub(r'<link rel="icon" href="icons/icon-192.png">', f'<link rel="icon" href="{SITE}/icons/icon-192.png">', html)
html = sub(r'<link rel="stylesheet" href="style.css[^"]*">', "<style>\n" + css + "\n</style>", html)
html = sub(r'src="img/hero.webp[^"]*"', f'src="data:image/webp;base64,{hero}"', html)
html = sub(r'<script src="apps.js[^"]*"></script>\n<script src="app.js[^"]*"></script>',
           "<script>window.ONE_FILE = true;</script>\n<script>\n" + apps + "\n</script>\n<script>\n" + app + "\n</script>", html)
assert "</script>" not in apps + app and "</style>" not in css

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(OUT, f"{OUT.stat().st_size // 1024} KB")
