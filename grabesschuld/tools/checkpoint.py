"""Create a local full project snapshot. Upload/push separately for durable backup."""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from validate import ROOT, validate_all


def checkpoint():
    validate_all()
    destination = ROOT / 'checkpoints'
    destination.mkdir(exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    target = destination / ('Nekromant-RPG-' + stamp + '.zip')
    excluded = {'.git', 'node_modules', 'checkpoints', '__pycache__', '.venv', 'dist'}
    manifest = {}
    files = sorted(path for path in ROOT.rglob('*') if path.is_file() and not excluded.intersection(path.relative_to(ROOT).parts))
    with ZipFile(target, 'x', ZIP_DEFLATED) as archive:
        for path in files:
            relative = path.relative_to(ROOT).as_posix()
            # Do not include local credentials or environment files.
            if relative == 'CHECKSUMS.json' or path.name.startswith('.env') or path.suffix.lower() in {'.pem', '.key', '.pfx'}:
                continue
            content = path.read_bytes()
            manifest[relative] = hashlib.sha256(content).hexdigest()
            archive.writestr('nekromant-rpg/' + relative, content)
        archive.writestr('nekromant-rpg/CHECKSUMS.json', json.dumps(manifest, indent=2))
    with ZipFile(target) as archive:
        assert archive.testzip() is None
        for relative, digest in manifest.items():
            assert hashlib.sha256(archive.read('nekromant-rpg/' + relative)).hexdigest() == digest
    print('Verified checkpoint:', target)
    return target


if __name__ == '__main__':
    checkpoint()
