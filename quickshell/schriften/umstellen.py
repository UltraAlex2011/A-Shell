#!/usr/bin/env python3
"""Stellt die Schriften der Themes um: ersetzt in allen Dateien eines Themes die Schriften des alten
Designs durch die aus theme/schriften.json ("statt"). Laeuft ohne Laufzeitkosten - die Namen stehen
danach fest in den Dateien, wie vorher die alten.

    umstellen.py                 alle Themes (nach einer Aenderung an schriften.json)
    umstellen.py <ordner|datei>  nur das, z. B. ein frisch gebautes design/<theme>/<flaeche> (build.py)

Wiederholbar: neue Namen stehen nie links in "statt", ein zweiter Lauf aendert nichts.
"""
import glob
import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
QS = os.path.dirname(HIER)
REPO = os.path.dirname(QS)
TABELLE = json.load(open(os.path.join(QS, "theme", "schriften.json"), encoding="utf-8"))
THEMES = [t for t in TABELLE if not t.startswith("_")]
ENDUNGEN = (".qml", ".js", ".json")


def dateien(theme):
    """All files that belong only to this theme."""
    muster = [f"quickshell/design/{theme}/**/*", f"login/design/{theme}/**/*",
              f"quickshell/kit/skins/{theme}.json", f"quickshell/kit/skins/*/{theme}.json",
              f"quickshell/kit/workers/{theme}-*.js"]
    for m in muster:
        for p in glob.glob(os.path.join(REPO, m), recursive=True):
            if p.endswith(ENDUNGEN) and os.path.isfile(p):
                yield p


def theme_von(pfad):
    rel = os.path.relpath(os.path.abspath(pfad), REPO).replace(os.sep, "/")
    for t in THEMES:
        if re.search(rf"(^|/)(design/{t}/|skins/({t}|[^/]+/{t})\.json$|workers/{t}-)", rel):
            return t
    return None


def ersetzen(text, statt):
    for alt, neu in statt.items():
        text = re.sub(rf"(?<![A-Za-z]){re.escape(alt)}(?![A-Za-z])", neu, text)
    return text


# Der Theme-Wechsler jedes Themes zeigt alle Themes: seine Tabelle hat je Theme einen Abschnitt ab
# "id": "<name>", der mit den Schriften DIESES Themes umgestellt wird
IDS = {"tokyo": "tokyonight", "blockwelt": "minecraft"}
ABSCHNITT = re.compile(r'"id": "(\w+)"')


def abschnitte(text, theme):
    teile, start, aktuell = [], 0, theme
    for m in ABSCHNITT.finditer(text):
        t = IDS.get(m.group(1), m.group(1))
        if t in TABELLE:
            teile.append((text[start:m.start()], aktuell))
            start, aktuell = m.start(), t
    teile.append((text[start:], aktuell))
    return "".join(ersetzen(stueck, TABELLE[t]["statt"]) for stueck, t in teile)


def datei(pfad, theme):
    with open(pfad, encoding="utf-8") as f:
        alt = f.read()
    neu = abschnitte(alt, theme)
    if neu != alt:
        with open(pfad, "w", encoding="utf-8") as f:
            f.write(neu)
        return 1
    return 0


def island_schriften():
    """Island and bars (island/IslandThemes.js, field font) take the UI font from the table."""
    pfad = os.path.join(QS, "island", "IslandThemes.js")
    with open(pfad, encoding="utf-8") as f:
        alt = f.read()
    neu = alt
    for t in THEMES:
        neu = re.sub(rf'(\n    {t}: \{{ bg: "[^"]*", font: )"[^"]*", fw: \d+',
                     rf'\g<1>"{TABELLE[t]["ui"]}", fw: {TABELLE[t]["gewicht"]}', neu)
    if neu != alt:
        with open(pfad, "w", encoding="utf-8") as f:
            f.write(neu)
        return 1
    return 0


def main(argv):
    n = 0
    if argv:
        for ziel in argv:
            pfade = [ziel] if os.path.isfile(ziel) else glob.glob(os.path.join(ziel, "**", "*"), recursive=True)
            for p in pfade:
                t = theme_von(p)
                if t and p.endswith(ENDUNGEN) and os.path.isfile(p):
                    n += datei(p, t)
    else:
        for t in THEMES:
            for p in dateien(t):
                n += datei(p, t)
        n += datei(os.path.join(QS, "kit", "skins", "themes.json"), THEMES[0])   # alle Themes, je Abschnitt
        n += island_schriften()
    print(f"{n} files switched")


if __name__ == "__main__":
    main(sys.argv[1:])
