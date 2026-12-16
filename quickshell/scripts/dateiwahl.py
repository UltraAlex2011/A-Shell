#!/usr/bin/env python3
"""Eigenes FileChooser-Portal: Speichern und Oeffnen zeigen den eigenen
Dateimanager statt des GTK-Dialogs.

Wer fragt wen
    Ein Programm ("Speichern unter …") fragt xdg-desktop-portal, das
    fragt einen Hintergrund-Dienst (das "Backend"). Bisher war das
    xdg-desktop-portal-gtk - daher der fremde Dialog. Dieser Dienst hier
    ist ein eigenes Backend: er meldet sich als

        org.freedesktop.impl.portal.desktop.dateien

    an und beantwortet org.freedesktop.impl.portal.FileChooser:

        OpenFile   Datei(en) oder Ordner auswaehlen
        SaveFile   Zielpfad zum Speichern
        SaveFiles  Zielordner fuer mehrere vorgegebene Dateien

    Welches Backend gefragt wird, steht in
    ~/.config/xdg-desktop-portal/hyprland-portals.conf; angemeldet ist es
    ueber ~/.local/share/xdg-desktop-portal/portals/dateien.portal.

Was er dafuer oeffnet
    dateien/wahl.qml - derselbe Dateimanager mit der Auswahlleiste unten
    (Dateien.qml, Eigenschaft "wahl"). Der Auftrag geht als JSON in der
    Umgebungsvariablen WAHL_ANFRAGE hinein, die Antwort kommt als JSON in
    einer Datei zurueck, weil Quickshell auf stdout selbst protokolliert.

Nur Standardbibliothek; D-Bus spricht system/dbuslib.py selbst, so wie
stopify/mpris.py den MPRIS-Dienst betreibt.

Nebenbei: "Im Ordner anzeigen"
    Derselbe Prozess meldet sich auch als org.freedesktop.FileManager1 an
    (ShowFolders, ShowItems, ShowItemProperties). Das fragen Zen/Firefox,
    Chromium und das OpenURI-Portal, wenn sie einen Ordner oder eine Datei
    im Dateimanager zeigen wollen. Ohne diesen Namen startete D-Bus Dolphin
    oder Nautilus. Beantwortet wird es mit scripts/dateien.sh.

Faellt dieser Dienst aus, ist nur die eine Zeile in hyprland-portals.conf
zu loeschen - dann macht es wieder der GTK-Dialog.
"""
import json
import os
import subprocess
import sys
import threading
import time
import urllib.parse

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.realpath(__file__)))), "system"))  # dbuslib
from dbuslib import Bus, METHOD_CALL, METHOD_RETURN, ERROR  # noqa: E402

NAME = "org.freedesktop.impl.portal.desktop.dateien"
PFAD = "/org/freedesktop/portal/desktop"
CHOOSER = "org.freedesktop.impl.portal.FileChooser"
REQUEST = "org.freedesktop.impl.portal.Request"
FM_NAME = "org.freedesktop.FileManager1"

HOME = os.path.expanduser("~")
QS = f"{HOME}/.config/quickshell/scripts/qs"
DATEIEN = f"{HOME}/.config/quickshell/scripts/dateien.sh"
WAHL = f"{HOME}/.config/quickshell/dateien/wahl.qml"
LAUFZEIT = os.environ.get("XDG_RUNTIME_DIR", "/tmp")

# Antwortschluessel des Portals
GELUNGEN, ABGEBROCHEN, FEHLER = 0, 1, 2

INTROSPECT = f"""<!DOCTYPE node PUBLIC "-//freedesktop//DTD D-BUS Object Introspection 1.0//EN"
 "http://www.freedesktop.org/standards/dbus/1.0/introspect.dtd">
<node>
  <interface name="org.freedesktop.DBus.Introspectable">
    <method name="Introspect"><arg type="s" name="xml" direction="out"/></method>
  </interface>
  <interface name="org.freedesktop.DBus.Peer">
    <method name="Ping"/>
  </interface>
  <interface name="{CHOOSER}">
    <property name="version" type="u" access="read"/>
    <method name="OpenFile">
      <arg type="o" name="handle" direction="in"/>
      <arg type="s" name="app_id" direction="in"/>
      <arg type="s" name="parent_window" direction="in"/>
      <arg type="s" name="title" direction="in"/>
      <arg type="a{{sv}}" name="options" direction="in"/>
      <arg type="u" name="response" direction="out"/>
      <arg type="a{{sv}}" name="results" direction="out"/>
    </method>
    <method name="SaveFile">
      <arg type="o" name="handle" direction="in"/>
      <arg type="s" name="app_id" direction="in"/>
      <arg type="s" name="parent_window" direction="in"/>
      <arg type="s" name="title" direction="in"/>
      <arg type="a{{sv}}" name="options" direction="in"/>
      <arg type="u" name="response" direction="out"/>
      <arg type="a{{sv}}" name="results" direction="out"/>
    </method>
    <method name="SaveFiles">
      <arg type="o" name="handle" direction="in"/>
      <arg type="s" name="app_id" direction="in"/>
      <arg type="s" name="parent_window" direction="in"/>
      <arg type="s" name="title" direction="in"/>
      <arg type="a{{sv}}" name="options" direction="in"/>
      <arg type="u" name="response" direction="out"/>
      <arg type="a{{sv}}" name="results" direction="out"/>
    </method>
  </interface>
  <interface name="{REQUEST}">
    <method name="Close"/>
  </interface>
  <interface name="{FM_NAME}">
    <method name="ShowFolders">
      <arg type="as" name="uris" direction="in"/>
      <arg type="s" name="startup_id" direction="in"/>
    </method>
    <method name="ShowItems">
      <arg type="as" name="uris" direction="in"/>
      <arg type="s" name="startup_id" direction="in"/>
    </method>
    <method name="ShowItemProperties">
      <arg type="as" name="uris" direction="in"/>
      <arg type="s" name="startup_id" direction="in"/>
    </method>
  </interface>
</node>"""


# ---- Kleinkram ---------------------------------------------------------------

def text_aus(wert):
    """An "ay" of the portal (path, with trailing null) -> str."""
    if not wert:
        return ""
    if isinstance(wert, (bytes, bytearray)):
        roh = bytes(wert)
    else:
        roh = bytes(b & 0xFF for b in wert)
    return roh.rstrip(b"\0").decode("utf-8", "replace")


def uri(pfad):
    return "file://" + urllib.parse.quote(pfad, safe="/")


def entpacke(opts, name, vorgabe=None):
    """Get a value from a{sv} (comes as (signature, value))."""
    v = opts.get(name)
    if v is None:
        return vorgabe
    return v[1] if isinstance(v, tuple) else v


# ---- MIME-Typen zu Namensmustern ---------------------------------------------
# Viele Programme filtern nach MIME-Typ ("image/png") statt nach Muster.
# /usr/share/mime/globs2 ist die Tabelle des Systems und kennt beides;
# sie wird einmal gelesen und umgedreht.
_mime_muster = None


def muster_fuer_mime(mime):
    global _mime_muster
    if _mime_muster is None:
        _mime_muster = {}
        try:
            with open("/usr/share/mime/globs2", encoding="utf-8") as f:
                for zeile in f:
                    teile = zeile.strip().split(":")
                    if len(teile) >= 3 and not zeile.startswith("#"):
                        _mime_muster.setdefault(teile[1], []).append(teile[2])
        except OSError:
            pass
    if mime.endswith("/*"):
        rumpf = mime[:-1]
        out = []
        for t, m in _mime_muster.items():
            if t.startswith(rumpf):
                out.extend(m)
        return out
    return _mime_muster.get(mime, [])


def filter_umbauen(roh):
    """a(sa(us)) des Portals -> [{name, muster}] fuer wahl.qml.

    Typ 0 ist ein Namensmuster ("*.png"), Typ 1 ein MIME-Typ.
    """
    out = []
    for eintrag in roh or []:
        try:
            name, regeln = eintrag[0], eintrag[1]
        except (TypeError, IndexError):
            continue
        muster = []
        for regel in regeln or []:
            art, wert = regel[0], regel[1]
            if art == 0:
                muster.append(wert)
            else:
                muster.extend(muster_fuer_mime(wert))
        # Ohne brauchbares Muster waere der Eintrag ein stiller Filter,
        # der alles versteckt - dann lieber alles zeigen.
        out.append({"name": name, "muster": sorted(set(muster))})
    if out and not any(not f["muster"] for f in out):
        out.append({"name": "All files", "muster": []})
    return out


# ---- Der Dialog --------------------------------------------------------------

laufende = {}          # handle -> Popen
laufende_lock = threading.Lock()
zaehler = 0            # macht den Namen der Antwortdatei eindeutig


def dialog(handle, art, titel, ordner, name, filter_liste):
    """Open the window and wait for the answer -> list of paths."""
    global zaehler
    with laufende_lock:
        zaehler += 1
        lfd = zaehler
    antwortdatei = os.path.join(LAUFZEIT, f"quickshell-dateiwahl.{os.getpid()}.{lfd}.json")
    try:
        os.remove(antwortdatei)
    except OSError:
        pass

    auftrag = {
        "art": art,
        "titel": titel or ("Save as" if art == "speichern" else "Choose file"),
        "name": name,
        "filter": filter_liste,
        "antwort": antwortdatei,
    }
    umgebung = dict(os.environ)
    umgebung["WAHL_ANFRAGE"] = json.dumps(auftrag)
    umgebung["MALLOC_ARENA_MAX"] = "2"
    if ordner:
        umgebung["DATEIEN_PFAD"] = ordner
    else:
        umgebung.pop("DATEIEN_PFAD", None)

    try:
        proc = subprocess.Popen([QS, "-p", WAHL], env=umgebung,
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError as e:
        print(f"dateiwahl: dialog does not start - {e}", file=sys.stderr)
        return None

    with laufende_lock:
        laufende[handle] = proc
    try:
        proc.wait()
    finally:
        with laufende_lock:
            laufende.pop(handle, None)

    # Das Fenster schreibt die Antwort kurz vor dem Ende; einmal nachfassen.
    for _ in range(20):
        try:
            with open(antwortdatei, encoding="utf-8") as f:
                pfade = json.load(f).get("pfade") or []
            os.remove(antwortdatei)
            return pfade
        except FileNotFoundError:
            time.sleep(0.05)
        except (OSError, ValueError):
            break
    return None


def abbrechen(handle):
    """Close() of the portal: close the window, the answer does the rest."""
    with laufende_lock:
        proc = laufende.get(handle)
    if proc and proc.poll() is None:
        proc.terminate()


# ---- Die drei Methoden -------------------------------------------------------

def bearbeiten(bus, felder, werte, methode):
    try:
        handle, _app_id, _eltern, titel, opts = werte[0], werte[1], werte[2], werte[3], werte[4]
    except IndexError:
        return antwort(bus, felder, "ua{sv}", (FEHLER, {}))

    ordner = text_aus(entpacke(opts, "current_folder"))
    name = entpacke(opts, "current_name", "") or ""
    filter_liste = filter_umbauen(entpacke(opts, "filters"))

    if methode == "SaveFile":
        art = "speichern"
        datei = text_aus(entpacke(opts, "current_file"))
        if datei:
            ordner = ordner or os.path.dirname(datei)
            name = name or os.path.basename(datei)
    elif methode == "SaveFiles":
        # Hier waehlt man den Zielordner; die Namen bringt das Programm mit.
        art = "ordner"
    elif entpacke(opts, "directory", False):
        art = "ordner"
    elif entpacke(opts, "multiple", False):
        art = "dateien"
    else:
        art = "datei"

    pfade = dialog(handle, art, titel, ordner, name, filter_liste)

    if pfade is None:
        return antwort(bus, felder, "ua{sv}", (FEHLER, {}))
    if not pfade:
        return antwort(bus, felder, "ua{sv}", (ABGEBROCHEN, {}))

    if methode == "SaveFiles":
        ziel = pfade[0]
        namen = [text_aus(n) for n in (entpacke(opts, "files") or [])]
        pfade = [os.path.join(ziel, n) for n in namen] or [ziel]

    return antwort(bus, felder, "ua{sv}",
                   (GELUNGEN, {"uris": ("as", [uri(p) for p in pfade])}))


# ---- Bus ---------------------------------------------------------------------

def antwort(bus, felder, sig="", werte=()):
    bus.senden(METHOD_RETURN,
               {"antwort_auf": felder["_nr"], "ziel": felder.get("absender", "")}, sig, werte)


def fehler(bus, felder, name, text):
    bus.senden(ERROR,
               {"antwort_auf": felder["_nr"], "ziel": felder.get("absender", ""), "fehler": name},
               "s", (text,))


def aufruf(bus, felder, werte):
    schnittstelle = felder.get("schnittstelle", "")
    methode = felder.get("methode", "")

    if methode == "Introspect":
        return antwort(bus, felder, "s", (INTROSPECT,))
    if methode == "Ping":
        return antwort(bus, felder)
    if schnittstelle == "org.freedesktop.DBus.Properties" and methode == "Get":
        if werte[1] == "version":
            return antwort(bus, felder, "v", (("u", 3),))
        return fehler(bus, felder, "org.freedesktop.DBus.Error.UnknownProperty", werte[1])
    if schnittstelle == "org.freedesktop.DBus.Properties" and methode == "GetAll":
        return antwort(bus, felder, "a{sv}", ({"version": ("u", 3)},))
    if schnittstelle == REQUEST and methode == "Close":
        abbrechen(felder.get("pfad", ""))
        return antwort(bus, felder)
    if schnittstelle == CHOOSER and methode in ("OpenFile", "SaveFile", "SaveFiles"):
        # Der Dialog steht, solange der Mensch ueberlegt - das darf den
        # Bus nicht blockieren, sonst kommt keine zweite Anfrage durch.
        threading.Thread(target=bearbeiten, args=(bus, felder, werte, methode),
                         daemon=True).start()
        return None

    if schnittstelle == FM_NAME and methode in ("ShowFolders", "ShowItems", "ShowItemProperties"):
        # dateien.sh nimmt Ordner, Datei (Ordner auf, Datei markiert) oder
        # file://-URL und oeffnet je Ziel ein Fenster. Mehr als ein paar
        # Fenster auf einmal will niemand.
        for ziel in list(werte[0])[:4]:
            p = subprocess.Popen([DATEIEN, ziel], stdin=subprocess.DEVNULL,
                                 stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                 start_new_session=True)
            threading.Thread(target=p.wait, daemon=True).start()   # kein Zombie
        return antwort(bus, felder)

    return fehler(bus, felder, "org.freedesktop.DBus.Error.UnknownMethod",
                  f"{schnittstelle}.{methode}")


def main():
    bus = Bus()
    # Bewusst nicht bus.rufen(): das wartet lesend auf seine Antwort und
    # wirft alles weg, was dazwischen kommt. D-Bus startet diesen Dienst
    # aber WEGEN eines Aufrufs und schickt ihn sofort hinterher - der ginge
    # dabei verloren, und der Fragende haenge bis zum Zeitablauf. Darum
    # gehen beide Anmeldungen ohne Warten raus, die Antworten holt die
    # Schleife unten ab.
    bus.aufrufen("org.freedesktop.DBus", "/org/freedesktop/DBus", "org.freedesktop.DBus", "Hello")
    name_nr = bus.aufrufen("org.freedesktop.DBus", "/org/freedesktop/DBus",
                           "org.freedesktop.DBus", "RequestName", "su", (NAME, 4))
    bus.aufrufen("org.freedesktop.DBus", "/org/freedesktop/DBus",
                 "org.freedesktop.DBus", "RequestName", "su", (FM_NAME, 4))

    while True:
        typ, nr, felder, werte = bus.empfangen()
        # 1 = Name bekommen, 4 = war schon meiner. Sonst laeuft schon einer.
        if typ == METHOD_RETURN and felder.get("antwort_auf") == name_nr:
            if werte and werte[0] not in (1, 4):
                print("dateiwahl: already running", file=sys.stderr)
                return 0
            continue
        if typ != METHOD_CALL:
            continue
        felder["_nr"] = nr
        try:
            aufruf(bus, felder, werte)
        except Exception as e:                       # noqa: BLE001
            print(f"dateiwahl: {felder.get('methode')} - {e}", file=sys.stderr)
            try:
                fehler(bus, felder, "org.freedesktop.DBus.Error.Failed", str(e))
            except OSError:
                return 1


if __name__ == "__main__":
    try:
        sys.exit(main() or 0)
    except (OSError, ConnectionError, KeyboardInterrupt):
        sys.exit(1)
