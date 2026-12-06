"""Contract regression checks; this does not test a browser or playable game."""
import copy
import json
from validate import ROOT, validate_chapter

source = json.loads((ROOT / 'content/core/chapter01.json').read_text(encoding='utf-8'))
validate_chapter(source, 'core')


def rejects(change):
    data = copy.deepcopy(source)
    change(data)
    try:
        validate_chapter(data, 'core')
    except ValueError:
        return
    raise AssertionError('Invalid content was accepted')


rejects(lambda d: d['characters'].append(d['characters'][0].copy()))
rejects(lambda d: d['dialogues'][0]['nodes'][0]['choices'][0].update(next='missing'))
rejects(lambda d: d['dialogues'][0]['nodes'][0]['choices'][1]['effects'][0].update(type='execute_code'))
rejects(lambda d: d['dialogues'][0]['nodes'][0]['choices'][0]['conditions'][0].update(id='core.flag.missing'))
print('PASS: rejects duplicate IDs, broken links, unknown effects and missing flags.')
