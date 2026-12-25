"""Chạy python3 build.py để ghép mã trong src thành một tệp HTML độc lập."""
from pathlib import Path

base = Path(__file__).resolve().parent

def read(name):
    return (base / "src" / name).read_text(encoding="utf-8")

page = read("template.html")
page = page.replace('<link rel="stylesheet" href="style.css">', '<style>\n'+read("style.css")+'\n  </style>')
for name in ("memory.js", "noel.js", "hands.js", "app.js"):
    page = page.replace(f'<script src="{name}"></script>', '<script>\n'+read(name)+'\n  </script>')
page = page.replace('disabled>Tải thiệp HTML', '>Tải thiệp HTML')
page = page.replace('Mở index.html ở thư mục chính để tải thiệp.', 'Tệp tải về giữ tên người nhận, lời chúc và chữ ký.')
(base / "index.html").write_text(page, encoding="utf-8")
