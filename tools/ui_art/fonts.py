"""Builds the bundled typefaces, and checks that they hold every character of the strings.

usage: python3 tools/ui_art/fonts.py <folder with the originals from github.com/google/fonts>   writes ButtonBobbin/Resources/Shared/fonts
       python3 tools/ui_art/fonts.py brackets                                                   only the Korean brackets, needs no originals
       python3 tools/ui_art/fonts.py check                                                      after changing strings
Needs fontTools. All five are SIL Open Font License 1.1 with no Reserved Font Name, so cutting one weight and dropping
unused characters is allowed; the licence files go into the app with them. Japanese keeps the whole JIS level 1 set and
Korean the whole KS X 1001 set, so new strings rarely need a rebuild.
"""
import glob
import json
import os
import shutil
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
OUT = ROOT + '/ButtonBobbin/Resources/Shared/fonts'
LATIN = set(range(0x20, 0x7f)) | set(range(0xa0, 0x180)) | set(range(0x2010, 0x2027)) | {0x2030, 0x2039, 0x203a, 0x20ac, 0x2122, 0x2212, 0xd7}


def strings(langs):
    chars = set()
    catalog = json.load(open(ROOT + '/localization/Localizable.xcstrings', encoding='utf-8'))
    for entry in catalog['strings'].values():
        for lang in langs: chars |= set(map(ord, entry.get('localizations', {}).get(lang, {}).get('stringUnit', {}).get('value', '')))
    return {c for c in chars if c >= 0x20}


def rows(codec, hi):
    out = set()
    for a in hi:
        for b in range(0xa1, 0xff):
            try: out.add(ord(bytes([a, b]).decode(codec)))
            except (UnicodeDecodeError, TypeError): pass
    return out


JA = rows('euc_jp', range(0xa1, 0xd0)) | LATIN
KO = rows('euc_kr', list(range(0xa1, 0xac)) + list(range(0xb0, 0xc9))) | LATIN
EURO = ['en', 'de', 'fr', 'es', 'pt-BR']
# file, source, axes, characters, new name (family, PostScript) or None, languages
FACES = [
    ('BBDisplay-Black.ttf', 'Fraunces.ttf', dict(wght=900, SOFT=100, WONK=0, opsz=72), LATIN, ('BB Display', 'BBDisplay-Black'), EURO),
    ('BBBody-SemiBold.ttf', 'Jost.ttf', dict(wght=600), LATIN, ('BB Body', 'BBBody-SemiBold'), EURO),
    ('KaiseiDecol-Bold.ttf', 'KaiseiDecol-Bold.ttf', None, JA, None, ['ja']),
    ('ZenMaruGothic-Bold.ttf', 'ZenMaruGothic-Bold.ttf', None, JA, None, ['ja']),
    ('BBDisplayKR-ExtraBold.ttf', 'Hahmlet.ttf', dict(wght=800), KO, ('BB Display KR', 'BBDisplayKR-ExtraBold'), ['ko']),
    ('GowunDodum-Regular.ttf', 'GowunDodum-Regular.ttf', None, KO, None, ['ko']),
]
LICENCES = ['fraunces', 'jost', 'kaiseidecol', 'zenmarugothic', 'hahmlet', 'gowundodum']


def build(src):
    os.makedirs(OUT, exist_ok=True)
    for file, source, axes, chars, name, langs in FACES:
        font = TTFont(f'{src}/{source}')
        if axes: font = instantiateVariableFont(font, axes)
        if name:
            for rec in list(font['name'].names):
                if rec.nameID in (1, 16): rec.string = name[0]
                elif rec.nameID == 4: rec.string = name[1].replace('-', ' ')
                elif rec.nameID == 6: rec.string = name[1]
                elif rec.nameID == 3: rec.string = name[1]
                elif rec.nameID in (2, 17): rec.string = 'Regular'
                elif rec.nameID in (21, 22, 25): font['name'].names.remove(rec)
        o = subset.Options()
        o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl', 'palt', 'tnum', 'lnum', 'calt']
        o.name_IDs = ['*']; o.notdef_outline = True; o.hinting = False
        s = subset.Subsetter(o); s.populate(unicodes=chars | strings(langs)); s.subset(font)
        font.save(f'{OUT}/{file}')
        print(f'{file:28} {os.path.getsize(f"{OUT}/{file}") // 1024:6} KB')
    for l in LICENCES: shutil.copyfile(f'{src}/OFL-{l}.txt', f'{OUT}/OFL-{l}.txt')


def brackets():
    """The Korean display face has no corner brackets, which the boss cards use: they come from the Japanese one (same em, same licence)."""
    path = f'{OUT}/BBDisplayKR-ExtraBold.ttf'; font, give = TTFont(path), TTFont(f'{OUT}/KaiseiDecol-Bold.ttf')
    for c in (0x300c, 0x300d):
        name, at = give.getBestCmap()[c], f'uni{c:04X}'
        if c in font.getBestCmap(): continue
        font.setGlyphOrder(font.getGlyphOrder() + [at])
        font['glyf'][at] = give['glyf'][name]; font['hmtx'][at] = give['hmtx'][name]
        if 'vmtx' in font: font['vmtx'][at] = give['vmtx'][name] if 'vmtx' in give else (1000, 0)
        for t in font['cmap'].tables:
            if t.isUnicode(): t.cmap[c] = at
    font.save(path)


def check():
    bad = 0
    for file, _, _, _, _, langs in FACES:
        have = set(TTFont(f'{OUT}/{file}').getBestCmap())
        gone = sorted(strings(langs) - have - {0xa0, 0x202f})
        if gone: bad += 1; print(file, 'lacks', ' '.join(f'{chr(c)} U+{c:04X}' for c in gone), '(drawn in the system font)')
    print('fonts checked,', bad, 'with gaps')


if sys.argv[1] not in ('check', 'brackets'): build(sys.argv[1])
if sys.argv[1] != 'check': brackets()
check()
