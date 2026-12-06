"""Validate the first content contract. No runtime game engine is implemented here."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate_chapter(data, prefix):
    seen = set()

    def register(value):
        require(isinstance(value, str) and value.startswith(prefix + '.'), 'Invalid namespace: ' + str(value))
        require(value not in seen, 'Duplicate ID: ' + value)
        seen.add(value)

    register(data['id'])
    flags = data['flags']
    for key, value in flags.items():
        register(key)
        require(type(value) is bool, 'Expected boolean flag: ' + key)
    collections = {}
    for group in ('characters', 'factions', 'quests', 'dialogues'):
        collections[group] = {item['id']: item for item in data[group]}
        for item in data[group]:
            register(item['id'])

    def validate_condition(condition):
        require(condition['type'] == 'flag_equals', 'Unknown condition type')
        require(condition['id'] in flags, 'Unknown condition flag')
        require(type(condition['value']) is bool, 'Invalid condition value')

    def validate_effect(effect):
        kind, key = effect['type'], effect['id']
        if kind == 'set_flag':
            require(key in flags and type(effect['value']) is bool, 'Invalid flag effect')
        elif kind == 'add_reputation':
            require(key in collections['factions'] and type(effect['amount']) is int, 'Invalid reputation effect')
        elif kind == 'set_quest_state':
            require(key in collections['quests'], 'Unknown quest')
            require(effect['value'] in collections['quests'][key]['states'], 'Unknown quest state')
        else:
            raise ValueError('Unknown effect type: ' + kind)

    for dialogue in data['dialogues']:
        require(dialogue['speaker'] in collections['characters'], 'Unknown speaker')
        nodes = {node['id']: node for node in dialogue['nodes']}
        require(len(nodes) == len(dialogue['nodes']), 'Duplicate dialogue node')
        require(dialogue['entry'] in nodes, 'Missing entry node')
        for node in nodes.values():
            require(bool(node['text']) and bool(node['choices']), 'Empty dialogue node')
            for choice in node['choices']:
                require(bool(choice['text']), 'Empty choice')
                require(('next' in choice) != (choice.get('end') is True), 'Choice needs next XOR end')
                if 'next' in choice:
                    require(choice['next'] in nodes, 'Missing dialogue target')
                for condition in choice.get('conditions', []):
                    validate_condition(condition)
                for effect in choice.get('effects', []):
                    validate_effect(effect)
        visited, pending = set(), [dialogue['entry']]
        while pending:
            current = pending.pop()
            if current in visited:
                continue
            visited.add(current)
            pending.extend(choice['next'] for choice in nodes[current]['choices'] if 'next' in choice)
        require(visited == set(nodes), 'Unreachable dialogue nodes')
    return seen


def validate_all(root=ROOT):
    ids, packs = set(), []
    for manifest_path in sorted((root / 'content').glob('*/manifest.json')):
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        require(manifest['formatVersion'] == 1, 'Unsupported content format')
        require(manifest['id'] not in packs, 'Duplicate pack')
        packs.append(manifest['id'])
        for name in manifest['files']:
            path = (manifest_path.parent / name).resolve()
            require(manifest_path.parent.resolve() in path.parents, 'Content path escapes pack')
            chapter_ids = validate_chapter(json.loads(path.read_text(encoding='utf-8')), manifest['id'])
            require(not ids.intersection(chapter_ids), 'Duplicate cross-file IDs')
            ids.update(chapter_ids)
    require(bool(packs), 'No content packs')
    print('PASS: {} pack(s), {} unique IDs; references, effects and dialogue reachability.'.format(len(packs), len(ids)))


if __name__ == '__main__':
    validate_all()
