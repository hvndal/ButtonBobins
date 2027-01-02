#!/usr/bin/env python3
"""Merges new words into the seven strings files, the String Catalog and the browser's strings.js.

  python3 tools/levels/strings.py           merge every localization/fragments/*.json (running it twice changes nothing)
  python3 tools/levels/strings.py --check   nothing is written: every fragment is merged, no key is in two fragments

A package that needs words writes its own fragment and nothing else: a list of
  {"key", "context", "max_chars", "en", "ja", "ko", "de", "fr", "es", "pt-BR"}
with all seven languages (localization/TRANSLATION-RULES.md; drafts are fine, they are marked for review). A key that is in the files already
may only be given another text with "replaces": true. The integrator runs the merge, then python3 tools/ui_art/fonts.py check."""
import glob, json, os, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); LOC = os.path.join(ROOT, 'localization')
LANGS = ['ja', 'ko', 'de', 'fr', 'es', 'pt-BR']
def load(name):
    with open(os.path.join(LOC, name), encoding='utf-8') as f: return json.load(f)
def text(v): return json.dumps(v, ensure_ascii=False, indent=2) + '\n'

def main(check):
    en, cat = load('strings-en.json'), load('Localizable.xcstrings'); by = {l: load(f'strings-{l}.json') for l in LANGS}
    row = {r['key']: r for r in en}; seen = {}; bad = []; added = 0
    before = {n: text(v) for n, v in [('strings-en.json', en), ('Localizable.xcstrings', cat)] + [(f'strings-{l}.json', by[l]) for l in LANGS]}
    for path in sorted(glob.glob(LOC + '/fragments/*.json')):
        name = os.path.basename(path)
        for r in load('fragments/' + name):
            key = r['key']
            lost = [l for l in ['context', 'en'] + LANGS if not r.get(l)]
            if lost: bad.append(f'{name}: {key} has no {", ".join(lost)}'); continue
            if key in seen: bad.append(f'{key} is in {seen[key]} and in {name}'); continue
            seen[key] = name
            long_ = [l for l in ['en'] + LANGS if len(r[l]) > r.get('max_chars', 999)]
            if long_: bad.append(f'{name}: {key} is longer than {r["max_chars"]} in {", ".join(long_)}')
            if key in row and row[key]['en'] != r['en'] and not r.get('replaces'): bad.append(f'{name}: {key} is there with another text: "{row[key]["en"]}"'); continue
            new = {'key': key, 'en': r['en'], 'context': r['context'], **({'max_chars': r['max_chars']} if 'max_chars' in r else {})}
            if key not in row: added += 1; en.append(new); row[key] = new
            elif r.get('replaces'): row[key].update(new)
            for l in LANGS: by[l][key] = r[l]
            units = {'en': {'stringUnit': {'state': 'translated', 'value': r['en']}}, **{l: {'stringUnit': {'state': 'needs_review', 'value': r[l]}} for l in LANGS}}
            old = cat['strings'].get(key, {}).get('localizations', {})
            for l in units:                                                     # a text that a native reader has signed off stays signed off
                if old.get(l, {}).get('stringUnit', {}).get('value') == units[l]['stringUnit']['value']: units[l] = old[l]
            cat['strings'][key] = {'comment': r['context'] + (f' Max {r["max_chars"]} characters.' if 'max_chars' in r else ''), 'extractionState': 'manual', 'localizations': units}
    for key, r in row.items():                                                  # the JSON files are the source: the catalog says what they say
        have = cat['strings'].setdefault(key, {'comment': r['context'] + (f' Max {r["max_chars"]} characters.' if 'max_chars' in r else ''), 'extractionState': 'manual', 'localizations': {}})['localizations']
        for l in ['en'] + LANGS:
            want = r['en'] if l == 'en' else by[l].get(key)
            if want and have.get(l, {}).get('stringUnit', {}).get('value') != want: have[l] = {'stringUnit': {'state': 'translated' if l == 'en' else 'needs_review', 'value': want}}
    after = {n: text(v) for n, v in [('strings-en.json', en), ('Localizable.xcstrings', cat)] + [(f'strings-{l}.json', by[l]) for l in LANGS]}
    changed = [n for n in after if after[n] != before[n]]
    for b in bad: print('FAIL', b)
    if bad: return 1
    if check:
        if changed: print('FAIL the catalog is behind the JSON files or a fragment is not merged yet: run tools/levels/strings.py'); return 1
        print(f'ok: {len(seen)} keys in fragments, all merged'); return 0
    for n in changed:
        with open(os.path.join(LOC, n), 'w', encoding='utf-8') as f: f.write(after[n])
    subprocess.run([sys.executable, ROOT + '/web-playtest/tools/build_strings.py'], check=True)
    print(f'{added} new keys, {len(changed)} files changed')
    return 0

if __name__ == '__main__': sys.exit(main('--check' in sys.argv))
