"""Erzeugt aus den variablen Originalschriften (quellen/) feste Einzeldateien je
Gewicht. Grund: Qt 6.11 teilt bei variablen Schriften ein FreeType-Gesicht
zwischen allen Gewichten und Threads - mehrere Gewichte gleichzeitig (Inter
400/500/600) beschaedigen dann den Speicher und die Shell stuerzt ab.
Braucht nur zum Bauen fontTools (python -m pip install fonttools); die Shell
selbst laedt nur die fertigen .ttf aus statisch/.
    python3 instanzen.py
"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HIER = os.path.dirname(os.path.abspath(__file__))
# Datei, Familienname, Gewichte, feste Achsen (wie im Design geladen)
SCHRIFTEN = [
    ("JetBrainsMono-Variabel.ttf", "JetBrains Mono", [400, 500, 700, 800], {}),
    ("Cinzel-Variabel.ttf", "Cinzel", [400, 600, 700, 900], {}),
    ("Doto-Variabel.ttf", "Doto", [400, 700, 900], {"ROND": 0}),
    ("Orbitron-Variabel.ttf", "Orbitron", [400, 500, 600, 700, 800, 900], {}),
    ("FiraCode-Variabel.ttf", "Fira Code", [400, 500, 600, 700], {}),
    ("Manrope-Variabel.ttf", "Manrope", [400, 500, 600, 700, 800], {}),
    ("SourceCodePro-Variabel.ttf", "Source Code Pro", [400, 500, 600, 700], {}),
    ("PixelifySans-Variabel.ttf", "Pixelify Sans", [400, 500, 600, 700], {}),
    ("Nunito-Variabel.ttf", "Nunito", [400, 500, 600, 700, 800], {}),
    ("VictorMono-Variabel.ttf", "Victor Mono", [400, 500, 600, 700], {}),
    ("CormorantGaramond-Variabel.ttf", "Cormorant Garamond", [400, 500, 600, 700], {}),
    ("SpaceGrotesk-Variabel.ttf", "Space Grotesk", [400, 500, 600, 700], {}),
    # Wie in Caelestia: leicht gerundet (ROND 25), normale Breite, aufrecht, Textgroesse
    ("GoogleSansFlex-Variabel.ttf", "Google Sans Flex", [400, 500, 600, 700], {"ROND": 25, "wdth": 100, "slnt": 0, "opsz": 14}),
    ("GoogleSansCode-Variabel.ttf", "Google Sans Code", [400, 500, 600, 700], {}),
]
STIL = {100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium",
        600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black"}


def namen(font, familie, gewicht):
    stil = STIL[gewicht]
    name = font["name"]
    for rec in list(name.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17):
            name.removeNames(nameID=rec.nameID)
    voll = f"{familie} {stil}"
    for nid, text in ((1, familie), (2, stil), (3, voll), (4, voll), (6, voll.replace(" ", "")),
                      (16, familie), (17, stil)):
        name.setName(text, nid, 3, 1, 0x409)
        name.setName(text, nid, 1, 0, 0)
    font["OS/2"].usWeightClass = gewicht
    font["head"].macStyle = (font["head"].macStyle & ~1) | (1 if gewicht == 700 else 0)
    font["OS/2"].fsSelection = (font["OS/2"].fsSelection & ~0b1100001) | (0b1000000 if gewicht == 400 else 0) | (0b100000 if gewicht == 700 else 0)


def main():
    ziel = os.path.join(HIER, "statisch")
    os.makedirs(ziel, exist_ok=True)
    for datei, familie, gewichte, fest in SCHRIFTEN:
        for g in gewichte:
            font = TTFont(os.path.join(HIER, "quellen", datei))
            achsen = {a.axisTag for a in font["fvar"].axes}
            lage = {k: v for k, v in {**fest, "wght": g}.items() if k in achsen}
            inst = instancer.instantiateVariableFont(font, lage)
            namen(inst, familie, g)
            aus = os.path.join(ziel, f"{familie.replace(' ', '')}-{g}.ttf")
            inst.save(aus)
            print("geschrieben", os.path.relpath(aus, HIER))


if __name__ == "__main__":
    main()
