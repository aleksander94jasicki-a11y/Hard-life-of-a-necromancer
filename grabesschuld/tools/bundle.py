"""Generate a file:// compatible copy of the authored chapter data."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
pack = root / 'content/core'
manifest = json.loads((pack / 'manifest.json').read_text())
chapters = [json.loads((pack / name).read_text()) for name in manifest['files']]
(root / 'src/content.js').write_text('const chapters = ' + json.dumps(chapters, ensure_ascii=False) + ';\n', encoding='utf-8')
