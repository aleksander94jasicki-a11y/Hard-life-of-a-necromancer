"""Bundle the module entry point and local artwork for offline play."""
import base64
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sheet = root / 'src/presentation/style.css'
def embed(match):
    path = sheet.parent / match[1]
    return 'url(data:image/'+path.suffix[1:]+';base64,' + base64.b64encode(path.read_bytes()).decode() + ')'
css = re.sub(r"url\('([^']+\.(?:webp|gif))'\)", embed, sheet.read_text())
# Share repeated illustrations across selectors.
assets = {}
def variable(match):
    value = match[0]
    key = assets.setdefault(value, '--art-' + str(len(assets)))
    return 'var(' + key + ')'
css = re.sub(r'url\(data:image/(?:webp|gif);base64,[^)]+\)', variable, css)
css = ':root{' + ''.join(k + ':' + v + ';' for v,k in assets.items()) + '}' + css
html = (root / 'index.html').read_text()
html = re.sub(r'<link rel="stylesheet" href="[^"]+">', lambda _: '<style>'+css+'</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>'+(root/m[1]).read_text()+'</script>', html)
(root.parent / 'RUN.html').write_text(html, encoding='utf-8')
