"""Baut die japanische Schrift des Designs (Noto Sans JP 500) als kleine Teilmenge:
alle Kana plus die Kanji, die in den Design-Texten vorkommen (Kanji-Liste unten).
Quelle: Noto Sans CJK Medium (gleiche Zeichen wie Noto Sans JP, OFL), Familienname
wird auf "Noto Sans JP" gesetzt. Nur Bauwerkzeug (fontTools), die Shell laedt die .ttf.
    python3 japanisch.py [quelle.ttc]"""
import os
import sys
from fontTools import subset
from fontTools.ttLib import TTCollection

HIER = os.path.dirname(os.path.abspath(__file__))
QUELLE = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/noto-cjk/NotoSansCJK-Medium.ttc"
KANJI = "東京夜"
ZEICHEN = [ord(c) for c in KANJI] + list(range(0x3000, 0x3100)) + list(range(0x31F0, 0x3200)) + list(range(0xFF00, 0xFFF0))

col = TTCollection(QUELLE)
font = next(f for f in col.fonts if "JP" in f["name"].getDebugName(1))
opt = subset.Options()
opt.layout_features = ["*"]
opt.name_IDs = ["*"]
sub = subset.Subsetter(opt)
sub.populate(unicodes=ZEICHEN)
sub.subset(font)
for rec in font["name"].names:
    if rec.nameID in (1, 16):
        rec.string = "Noto Sans JP"
    elif rec.nameID in (4,):
        rec.string = "Noto Sans JP Medium"
    elif rec.nameID == 6:
        rec.string = "NotoSansJP-Medium"
font["OS/2"].usWeightClass = 500
ziel = os.path.join(HIER, "statisch", "NotoSansJP-500.ttf")
font.save(ziel)
print(ziel, os.path.getsize(ziel) // 1024, "KB")
