"""Packs the browser game for itch.io (index.html at the top, as itch wants). Usage: python3 tools/itch.py [folder for the zip]"""
import pathlib, sys, zipfile
earth = pathlib.Path(__file__).resolve().parent.parent / 'site/earth'; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.') / 'earth-is-hungry-itch.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted((earth / 'play').iterdir()):
        d = f.read_text().replace('<script src="../../visits.js"></script>\n', ''); z.writestr(f.name, d.replace('../fonts/', 'fonts/').replace('../img/', 'img/') if f.suffix in ('.html', '.css') else d)
    for f in [*sorted((earth / 'fonts').iterdir()), earth / 'img/icon.png']: z.write(f, f'{f.parent.name}/{f.name}')
print(out)
