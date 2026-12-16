#!/usr/bin/env python3
"""Schreibt die Konfiguration jedes Kompositors (ausser Hyprland).

    wm/bauen.py <wm> [<wm> ...]         nach ~/.config (install.sh)
    wm/bauen.py --vorhandene            alle, die es in ~/.config schon gibt
    wm/bauen.py --pruefen               nur bauen, nichts schreiben

<wm>: niri mango sway swayfx labwc wayfire

Zutaten: wm/tasten.txt (eine Belegung fuer alle), je Kompositor eine
Vorlage mit Platzhaltern (@@TASTEN@@, @@ECKEN@@ ...) und das Aussehen des
Aussehen aus ~/.config/a-shell/aussehen.json (fehlt es, gilt AUSSEHEN unten). Die fertigen Dateien sind
Bauergebnisse und liegen nicht im Repo. Hyprland hat seine Belegung in
hypr/hyprland.lua.
"""
import json
import os
import sys
from xml.sax.saxutils import quoteattr

HIER = os.path.dirname(os.path.abspath(__file__))
Q = "$HOME/.config/quickshell/scripts"
KONFIG = os.path.expanduser("~/.config")
AUSSEHEN_DATEI = os.path.join(KONFIG, "a-shell", "aussehen.json")
# Erkennungszeichen eigener Dateien - fremde werden nie ueberschrieben
MARKE = "Erzeugt von wm/bauen.py"

# Werkseinstellung, solange aussehen.json fehlt. Farben #rrggbbaa.
AUSSEHEN = {
    "aktivA": "#e0e0e0cc", "aktivB": "#9a9a9acc", "inaktiv": "#50505080",
    "schatten": "#00000099", "flaeche": "#151515ff", "text": "#e0e0e0ff",
    "rahmen": 2, "ecken": 12, "lueckeInnen": 5, "lueckeAussen": 20, "lueckeOben": 20,
    "schattenAn": True, "schattenGroesse": 14, "schattenX": 0, "schattenY": 4,
    "blurAn": True, "blurGroesse": 8, "blurDurchgaenge": 3,
}


def aussehen_lesen():
    a = dict(AUSSEHEN)
    try:
        a.update(json.load(open(AUSSEHEN_DATEI)))
    except (OSError, ValueError):
        pass
    return a


def hex8(farbe):
    """#rgb, #rrggbb or #rrggbbaa -> 'rrggbbaa'"""
    f = farbe.lstrip("#")
    if len(f) == 3:
        f = "".join(c * 2 for c in f)
    return (f + "ff")[:8].lower()


def masse(a):
    """Abstaende wie in Hyprland: dort ist gaps_in je Seite, also die
    Luecke zwischen zwei Fenstern das Doppelte."""
    luecke = 2 * a["lueckeInnen"]
    return {
        "LUECKE": luecke,
        "RAND_SEITE": a["lueckeAussen"],
        "RAND_OBEN": a["lueckeOben"],
        "RAHMEN": a["rahmen"],
        "ECKEN": a["ecken"],
        "SCHATTEN_GROESSE": a["schattenGroesse"],
        "SCHATTEN_X": a["schattenX"],
        "SCHATTEN_Y": a["schattenY"],
        "BLUR_GROESSE": a["blurGroesse"],
        "BLUR_DURCHGAENGE": a["blurDurchgaenge"],
    }


# ---- Bildschirme -------------------------------------------------------
# Wie MONITORS in hypr/hyprland.lua: Hauptbildschirm links, der zweite
# rechts daneben. Ohne eigene Anordnung stellen niri und MangoWC die
# Bildschirme in Anschlussreihenfolge auf - dann liegt der linke rechts.
# Hz genau wie der Bildschirm sie meldet (niri sucht den exakten Modus).
MONITORE = {
    "DP-3": {"mode": "2560x1440@164.958", "position": "0x0", "scale": "1"},
    "DP-2": {"mode": "1920x1200@59.950", "position": "2560x120", "scale": "1"},
}
def monitore_lesen():
    aus = []
    for name, w in MONITORE.items():
        aufl, _, hz = (w.get("mode") or "").partition("@")
        x, _, y = (w.get("position") or "0x0").partition("x")
        aus.append({"name": name, "aufl": aufl, "hz": hz, "x": int(x), "y": int(y),
                    "skala": w.get("scale") or "1"})
    return sorted(aus, key=lambda b: (b["x"], b["y"]))


def haupt(bildschirme):
    """Wie hypr/hyprland.lua: zuerst Ultrawide (21:9 und breiter), dann die
    meisten Bildpunkte pro Sekunde (Aufloesung x Bildrate), dann die Bildrate."""
    def rang(b):
        try:
            hz = round(float(b["hz"] or 0))
            breite, hoehe = (int(v) for v in b["aufl"].split("x"))
        except ValueError:
            return (False, 0, 0)
        return (breite >= 2 * hoehe, breite * hoehe * hz, hz)
    return max(bildschirme, key=rang)["name"] if bildschirme else None


# ---- Tabelle lesen -----------------------------------------------------
class Taste:
    def __init__(self, mods, key, aktion, args, gesperrt, wiederholen):
        self.mods, self.key = mods, key
        self.aktion, self.args = aktion, args
        self.gesperrt, self.wiederholen = gesperrt, wiederholen


def lesen():
    tasten = []
    for nr, zeile in enumerate(open(os.path.join(HIER, "tasten.txt")), 1):
        zeile = zeile.strip()
        if not zeile or zeile.startswith("#"):
            continue
        teile = [t.strip() for t in zeile.split("|")]
        if len(teile) < 2:
            sys.exit(f"tasten.txt:{nr}: expected '<keys> | <action>'")
        *mods, key = teile[0].split("+")
        worte = teile[1].split()
        flags = set(teile[2:])
        tasten.append(Taste(mods, key, worte[0], worte[1:], "gesperrt" in flags, "wiederholen" in flags))
    # Eigene Programme: Taste aus ihrem programm.json, gestartet wird ihr start.sh
    wurzel = os.path.expanduser("~/Programme")
    for name in sorted(os.listdir(wurzel)) if os.path.isdir(wurzel) else []:
        try:
            m = json.load(open(os.path.join(wurzel, name, "programm.json")))
        except (OSError, ValueError):
            continue
        if m.get("id") and m.get("taste"):
            *mods, key = m["taste"].split("+")
            tasten.append(Taste(mods, key, "start", [os.path.join("$HOME/Programme", name, "start.sh")], False, False))
    # Arbeitsflaechen 1-10, Taste 0 = 10
    for n in range(1, 11):
        k = str(n % 10)
        tasten.append(Taste(["SUPER"], k, "flaeche", [str(n)], False, False))
        tasten.append(Taste(["SUPER", "SHIFT"], k, "schieben", [str(n)], False, False))
    return tasten


def befehl(t):
    """Shell command of a start/ipc action (with $HOME, runs via sh -c)."""
    if t.aktion == "start":
        return " ".join(t.args).replace("$Q", Q)
    if t.aktion == "ipc":
        return f"{Q}/ipc.sh " + " ".join(t.args)
    return None


RICHTUNG = {"links": "left", "right": "right", "oben": "up", "unten": "down"}


# ---- niri --------------------------------------------------------------
def niri(tasten, a):
    mods = {"SUPER": "Mod", "SHIFT": "Shift", "ALT": "Alt", "CTRL": "Ctrl"}
    fokus = {"links": "focus-column-left", "right": "focus-column-right",
             "oben": "focus-window-up", "unten": "focus-window-down"}
    aus = []
    for t in tasten:
        name = "+".join([mods[m] for m in t.mods] + [t.key])
        b = befehl(t)
        if b:
            tun = 'spawn "sh" "-c" "%s";' % b.replace('"', '\\"')
        elif t.aktion == "schliessen":
            tun = "close-window;"
        elif t.aktion == "schweben":
            tun = "toggle-window-floating;"
        elif t.aktion == "vollbild":
            tun = "fullscreen-window;"
        elif t.aktion == "fokus":
            tun = fokus[t.args[0]] + ";"
        elif t.aktion == "flaeche":
            tun = f"focus-workspace {t.args[0]};"
        elif t.aktion == "schieben":
            tun = f"move-column-to-workspace {t.args[0]};"
        elif t.aktion == "verschieben":
            tun = {"links": "move-column-left;", "right": "move-column-right;",
                   "oben": "move-window-up;", "unten": "move-window-down;"}[t.args[0]]
        elif t.aktion == "groesse":
            tun = {"links": 'set-column-width "-5%";', "right": 'set-column-width "+5%";',
                   "oben": 'set-window-height "-5%";', "unten": 'set-window-height "+5%";'}[t.args[0]]
        elif t.aktion == "maximieren":
            tun = "maximize-column;"
        elif t.aktion == "zentrieren":
            tun = "center-column;"
        else:
            continue            # blaettern: Mod+Tab ist bei niri die Uebersicht (Vorlage)
        extra = " allow-when-locked=true" if t.gesperrt else ""
        extra += "" if t.wiederholen or b is None else " repeat=false"
        aus.append(f"    {name}{extra} {{ {tun} }}")
    w = masse(a)
    # niri: Rand um die Arbeitsflaeche = Luecke + Streben
    w["RAND_SEITE"] = max(0, a["lueckeAussen"] - w["LUECKE"])
    w["RAND_OBEN"] = max(0, a["lueckeOben"] - w["LUECKE"])
    w.update(TASTEN="\n".join(aus),
             RAHMEN_AN="on" if a["rahmen"] > 0 else "off",
             AKTIV_A="#" + hex8(a["aktivA"]), AKTIV_B="#" + hex8(a["aktivB"]),
             INAKTIV="#" + hex8(a["inaktiv"]), SCHATTEN="#" + hex8(a["schatten"]),
             SCHATTEN_AN="on" if a["schattenAn"] else "off")
    bild = []
    alle = monitore_lesen()
    bester = haupt(alle)
    for b in alle:
        bild.append(f'output "{b["name"]}" {{')
        if b["aufl"]:
            bild.append(f'    mode "{b["aufl"]}' + (f'@{b["hz"]}"' if b["hz"] else '"'))
        bild.append(f'    scale {b["skala"]}')
        bild.append(f'    position x={b["x"]} y={b["y"]}')
        if b["name"] == bester:
            bild.append("    focus-at-startup")
        bild.append("}")
    w["BILDSCHIRME"] = "\n".join(bild)
    return w


# ---- MangoWC -----------------------------------------------------------
def mango(tasten, a):
    aus = []
    for t in tasten:
        # MangoWC loest Tasten ueber den Tastencode auf; Pause und Play
        # landen dort auf demselben und gelten als Konflikt (mango -p)
        if t.key == "XF86AudioPause":
            continue
        mods = "+".join(t.mods) or "NONE"
        b = befehl(t)
        if b:
            tun = f"spawn,{b}"
        elif t.aktion == "schliessen":
            tun = "killclient,"
        elif t.aktion == "schweben":
            tun = "togglefloating,"
        elif t.aktion == "vollbild":
            tun = "togglefullscreen,"
        elif t.aktion == "fokus":
            tun = f"focusdir,{RICHTUNG[t.args[0]]}"
        elif t.aktion == "flaeche":
            tun = f"view,{t.args[0]},0"
        elif t.aktion == "schieben":
            tun = f"tag,{t.args[0]},0"
        else:
            continue
        aus.append(f"bind={mods},{t.key},{tun}")
    w = masse(a)
    w.update(TASTEN="\n".join(aus),
             AKTIV_A="0x" + hex8(a["aktivA"]), INAKTIV="0x" + hex8(a["inaktiv"]),
             SCHATTEN="0x" + hex8(a["schatten"]),
             SCHATTEN_AN=int(a["schattenAn"]), BLUR_AN=int(a["blurAn"]))
    bild = []
    for b in monitore_lesen():
        teile = [f'name:{b["name"]}']
        if b["aufl"]:
            breite, _, hoehe = b["aufl"].partition("x")
            teile += [f"width:{breite}", f"height:{hoehe}"]
        if b["hz"]:
            teile.append(f'refresh:{b["hz"]}')
        teile += [f'x:{b["x"]}', f'y:{b["y"]}', f'scale:{b["skala"]}']
        bild.append("monitorrule=" + ",".join(teile))
    w["BILDSCHIRME"] = "\n".join(bild)
    return w


# ---- Sway --------------------------------------------------------------
def sway(tasten, a):
    mods = {"SUPER": "$mod", "SHIFT": "Shift", "ALT": "Mod1", "CTRL": "Control"}
    keys = {"Space": "space"}
    aus = []
    for t in tasten:
        name = "+".join([mods[m] for m in t.mods] + [keys.get(t.key, t.key)])
        b = befehl(t)
        if b:
            tun = f"exec {b}"
        elif t.aktion == "schliessen":
            tun = "kill"
        elif t.aktion == "schweben":
            tun = "floating toggle"
        elif t.aktion == "vollbild":
            tun = "fullscreen toggle"
        elif t.aktion == "fokus":
            tun = f"focus {RICHTUNG[t.args[0]]}"
        elif t.aktion == "flaeche":
            tun = f"workspace number {t.args[0]}"
        elif t.aktion == "schieben":
            tun = f"move container to workspace number {t.args[0]}"
        elif t.aktion == "verschieben":
            tun = f"move {RICHTUNG[t.args[0]]}"
        elif t.aktion == "groesse":
            tun = {"links": "resize shrink width 40px", "right": "resize grow width 40px",
                   "oben": "resize shrink height 40px", "unten": "resize grow height 40px"}[t.args[0]]
        elif t.aktion == "zentrieren":
            tun = "move position center"
        elif t.aktion == "teilen":
            tun = "split toggle"
        elif t.aktion == "blaettern":
            tun = "workspace next" if t.args[0] == "vor" else "workspace prev"
        elif t.aktion == "ablage":
            tun = "scratchpad show"
        elif t.aktion == "ablegen":
            tun = "move scratchpad"
        else:
            continue
        flag = "--locked " if t.gesperrt else ""
        aus.append(f"bindsym {flag}{name} {tun}")
    w = masse(a)
    # Sway zaehlt den aeusseren Rand zusaetzlich zur inneren Luecke
    w["RAND_SEITE"] = max(0, a["lueckeAussen"] - w["LUECKE"])
    w["RAND_OBEN"] = max(0, a["lueckeOben"] - w["LUECKE"])
    w.update(TASTEN="\n".join(aus),
             AKTIV_A="#" + hex8(a["aktivA"]), AKTIV_B="#" + hex8(a["aktivB"]),
             INAKTIV="#" + hex8(a["inaktiv"]), SCHATTEN="#" + hex8(a["schatten"]),
             FLAECHE="#" + hex8(a["flaeche"]), TEXT="#" + hex8(a["text"]),
             SCHATTEN_AN="enable" if a["schattenAn"] else "disable",
             BLUR_AN="enable" if a["blurAn"] else "disable")
    return w


# ---- labwc -------------------------------------------------------------
def labwc(tasten, a):
    mods = {"SUPER": "W", "SHIFT": "S", "ALT": "A", "CTRL": "C"}
    keys = {"Space": "space"}
    aus = []
    for t in tasten:
        name = "-".join([mods[m] for m in t.mods] + [keys.get(t.key, t.key)])
        b = befehl(t)
        if b:
            tun = '<action name="Execute" command=%s/>' % quoteattr(f"sh -c '{b}'")
        elif t.aktion == "schliessen":
            tun = '<action name="Close"/>'
        elif t.aktion == "vollbild":
            tun = '<action name="ToggleFullscreen"/>'
        elif t.aktion == "flaeche":
            tun = f'<action name="GoToDesktop" to="{t.args[0]}"/>'
        elif t.aktion == "schieben":
            tun = f'<action name="SendToDesktop" to="{t.args[0]}" follow="no"/>'
        else:
            continue  # labwc stapelt: kein Schweben, keine Richtungen
        aus.append(f'    <keybind key="{name}">{tun}</keybind>')
    w = masse(a)
    # labwc-Themes kennen nur #rrggbb
    w.update(TASTEN="\n".join(aus),
             AKTIV_A="#" + hex8(a["aktivA"])[:6], INAKTIV="#" + hex8(a["inaktiv"])[:6],
             SCHATTEN="#" + hex8(a["schatten"])[:6],
             SCHATTEN_JANEIN="yes" if a["schattenAn"] else "no")
    return w


# ---- Wayfire -----------------------------------------------------------
def wayfire_taste(t):
    mods = {"SUPER": "<super>", "SHIFT": "<shift>", "ALT": "<alt>", "CTRL": "<ctrl>"}
    keys = {"Return": "KEY_ENTER", "Space": "KEY_SPACE", "Left": "KEY_LEFT", "Right": "KEY_RIGHT",
            "Up": "KEY_UP", "Down": "KEY_DOWN", "Print": "KEY_SYSRQ", "numbersign": "KEY_BACKSLASH",
            "XF86AudioRaiseVolume": "KEY_VOLUMEUP", "XF86AudioLowerVolume": "KEY_VOLUMEDOWN",
            "XF86AudioMute": "KEY_MUTE", "XF86AudioMicMute": "KEY_MICMUTE",
            "XF86AudioNext": "KEY_NEXTSONG", "XF86AudioPrev": "KEY_PREVIOUSSONG",
            "XF86AudioPlay": "KEY_PLAYPAUSE", "XF86AudioPause": "KEY_PAUSECD"}
    k = keys.get(t.key) or "KEY_" + t.key.upper()
    return " ".join([mods[m] for m in t.mods] + [k])


def wayfire(tasten, a):
    befehle, flaechen = [], []
    schliessen = vollbild = "none"
    i = 0
    for t in tasten:
        b = befehl(t)
        if b:
            i += 1
            art = "repeatable_binding" if t.wiederholen else "binding"
            befehle.append(f"{art}_{i} = {wayfire_taste(t)}\ncommand_{i} = {b}")
        elif t.aktion == "schliessen":
            schliessen = wayfire_taste(t)
        elif t.aktion == "vollbild":
            vollbild = wayfire_taste(t)
        elif t.aktion == "flaeche":
            flaechen.append(f"binding_{t.args[0]} = {wayfire_taste(t)}")
        elif t.aktion == "schieben":
            flaechen.append(f"send_win_{t.args[0]} = {wayfire_taste(t)}")
    w = masse(a)
    w.update(TASTEN="\n".join(befehle), FLAECHEN="\n".join(flaechen),
             SCHLIESSEN=schliessen, VOLLBILD=vollbild,
             AKTIV_A="\\#" + hex8(a["aktivA"]).upper(), INAKTIV="\\#" + hex8(a["inaktiv"]).upper())
    return w


# Kompositor -> [(Vorlage, Ziel unter ~/.config, Werte)]
ZIELE = {
    "niri":    [("niri/config.vorlage.kdl", "niri/config.kdl", niri)],
    "mango":   [("mango/config.vorlage.conf", "mango/config.conf", mango)],
    "sway":    [("sway/config.vorlage", "sway/config", sway)],
    "swayfx":  [("sway/config.vorlage", "sway/config", sway),
                ("sway/swayfx.vorlage", "sway/swayfx.conf", sway)],
    "labwc":   [("labwc/rc.vorlage.xml", "labwc/rc.xml", labwc),
                ("labwc/themerc-override.vorlage", "labwc/themerc-override", labwc),
                ("labwc/autostart", "labwc/autostart", None),
                ("labwc/environment", "labwc/environment", None)],
    "wayfire": [("wayfire/wayfire.vorlage.ini", "wayfire.ini", wayfire)],
}


def fuellen(vorlage, fn, tasten, a):
    text = open(os.path.join(HIER, vorlage)).read()
    if fn is None:
        return text
    for platz, wert in fn(tasten, a).items():
        text = text.replace(f"@@{platz}@@", str(wert))
    if "@@" in text:
        sys.exit(f"{vorlage}: unbekannter Platzhalter")
    return text


def eigene(ziel):
    """Does the file exist and does it come from here?"""
    try:
        return MARKE in open(ziel).read(4096)
    except OSError:
        return False


def schreiben(ziel, text):
    # Ein Ordner-Symlink ins Repo (aeltere Installation) wird zum echten Ordner
    ordner = os.path.dirname(ziel)
    if os.path.islink(ordner):
        os.remove(ordner)
    os.makedirs(ordner, exist_ok=True)
    if os.path.lexists(ziel) and not eigene(ziel):
        os.replace(ziel, ziel + ".vor-a-shell")
        print("old file ->", ziel + ".vor-a-shell")
    tmp = ziel + ".neu"
    with open(tmp, "w") as f:
        f.write(text)
    os.replace(tmp, ziel)


def main():
    args = sys.argv[1:]
    tasten, a = lesen(), aussehen_lesen()
    if args == ["--pruefen"]:
        for teile in ZIELE.values():
            for vorlage, _, fn in teile:
                fuellen(vorlage, fn, tasten, a)
        print("ok")
        return
    if args == ["--vorhandene"]:
        # SwayFX nur, wenn seine Zusatzdatei schon da ist
        wahl = [w for w, teile in ZIELE.items()
                if eigene(os.path.join(KONFIG, teile[-1][1]))]
        if "swayfx" in wahl:
            wahl.remove("sway")
    else:
        wahl = args
    for w in wahl:
        if w not in ZIELE:
            sys.exit(f"unbekannt: {w} (moeglich: {' '.join(ZIELE)})")
        for vorlage, ziel, fn in ZIELE[w]:
            schreiben(os.path.join(KONFIG, ziel), fuellen(vorlage, fn, tasten, a))
        if w == "sway":   # normales Sway: keine SwayFX-Befehle
            fx = os.path.join(KONFIG, "sway", "swayfx.conf")
            if eigene(fx):
                os.remove(fx)
        print("ok", w)


if __name__ == "__main__":
    main()
