"""Wpisuje numer nowej wersji i sprawdza, czy kod gry w ogóle się uruchomi.

python3 tools/wersja.py        nowy numer (czas warszawski) i kontrola
python3 tools/wersja.py test   sama kontrola, bez zmian w pliku
"""
import re, subprocess, sys, tempfile
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

page = Path(__file__).resolve().parent.parent / 'index.html'
html = page.read_text(encoding='utf-8')
if 'test' not in sys.argv[1:]:
    build = datetime.now(ZoneInfo('Europe/Warsaw')).strftime('%m%d%H%M%S')
    # Tylko cała linijka. Ten sam napis jest też we wzorcu samoaktualizacji i nie wolno go ruszyć.
    html, count = re.subn(r"^const BUILD='[^'\n]*';$", f"const BUILD='{build}';", html, flags=re.M)
    assert count == 1, f'linijek z BUILD: {count}'
build = re.search(r"^const BUILD='(\d{10})';$", html, re.M)
assert build, 'BUILD musi mieć 10 cyfr'
assert "t.match(/const BUILD='([^']+)'/)" in html, 'uszkodzone sprawdzanie nowej wersji'
assert '<<<<<<<' not in html and '>>>>>>>' not in html, 'ślady konfliktu'
code = re.search(r'<script type="module">(.*?)</script>', html, re.S)[1]
with tempfile.TemporaryDirectory() as folder:
    module = Path(folder) / 'gra.mjs'
    module.write_text(code, encoding='utf-8')
    subprocess.run(['node', '--check', str(module)], check=True)
page.write_text(html, encoding='utf-8')
print(build[1])
