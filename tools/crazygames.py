#!/usr/bin/env python3
"""Buduje paczkę dla CrazyGames: python3 tools/crazygames.py [plik.zip]
Wycina rzeczy tylko dla naszej strony (samoaktualizacja, ?odblokuj, ?lokalnie, manifest) i sprawdza limity portalu."""
import pathlib,re,sys,zipfile
root=pathlib.Path(__file__).resolve().parent.parent
out=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'demolka-crazygames.zip')
html=(root/'index.html').read_text(encoding='utf8')
def cut(pattern,new,count=None,flags=0):
    global html
    html,n=re.subn(pattern,lambda m:new,html,flags=flags)
    assert n>0 and (count is None or n==count),(pattern,n)
cut(r'// <strona>.*?// </strona>\n','',1,re.S)
cut(r"location\.search\.includes\('(?:odblokuj|lokalnie)'\)",'false',2)
cut(r'<link rel="manifest"[^>]*>\n','',1)
cut(r'<link rel="apple-touch-icon"[^>]*>\n','',1)
cut(r'<meta name="claude:search"[^>]*>\n','',1)
files={'index.html':html.encode('utf8')}
for name in ['i18n.js','three.module.min.js','music-menu.js','music-aurora.js','music-swiat.js','music-2050.js','icons/dzik-192.png']:files[name]=(root/name).read_bytes()
for folder in ['ui','fonts','audio']:
    for f in sorted((root/folder).rglob('*')):
        if f.is_file():files[f.relative_to(root).as_posix()]=f.read_bytes()
# Każdy plik wskazany w grze musi być w paczce, a ścieżki muszą być względne.
text=html+files['i18n.js'].decode('utf8')
for ref in set(re.findall(r"(?:ui|fonts|icons)/[\w.-]+\.\w+|music-[\w-]+\.js",text)):assert ref in files,('brak pliku',ref)
assert not re.search(r"""(?:src|href)=["']/(?!/)""",html),'ścieżka bezwzględna'
assert 'odblokuj' not in html.replace('Najpierw odblokuj','').replace('odblokuj mapę','') or not re.search(r"search\.includes",html)
size=sum(map(len,files.values()))
assert len(files)<=1500 and size<=20*1024*1024,'limit CrazyGames'
out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for name,data in files.items():z.writestr(name,data)
print(f'{out}: {len(files)} plików, {size/1048576:.1f} MB, zip {out.stat().st_size/1048576:.1f} MB')
