#!/usr/bin/env python3
"""Backend of the file manager "Dateien" - standard library only.

Runs as a process next to the QML interface and speaks JSON lines:
    stdin   {"id": 7, "cmd": "liste", "pfad": "/home/..."}
    stdout  {"id": 7, "ok": true, ...}          answer to a command
            {"ev": "geaendert", "pfad": "..."}  event without id

Long jobs (copy, search, size) run in threads and report
itself with events ("fortschritt", "treffer", "groesse").
"""
import json
import os
import shutil
import stat
import subprocess
import sys
import threading
import time
import zipfile
import tarfile
from datetime import datetime
from pathlib import Path
from urllib.parse import quote, unquote

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent.parent / "system"))  # dbuslib

import geraete  # noqa: E402  (lies next to this file)
import oeffnen  # noqa: E402
import tresor  # noqa: E402

HOME = Path.home()
DATA = Path(os.environ.get("XDG_DATA_HOME", HOME / ".local/share"))
TRASH = DATA / "Trash"

schreib_lock = threading.Lock()


def senden(obj):
    with schreib_lock:
        sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
        sys.stdout.flush()


# ---- Verzeichnisse ----------------------------------------------------------

def eintrag(pfad, name, st=None):
    voll = os.path.join(pfad, name)
    try:
        lst = st or os.lstat(voll)
    except OSError:
        return None
    link = stat.S_ISLNK(lst.st_mode)
    st = lst
    kaputt = False
    if link:
        try:
            st = os.stat(voll)
        except OSError:
            kaputt = True
    ordner = stat.S_ISDIR(st.st_mode)
    return {
        "n": name,
        "p": voll,
        "d": ordner,
        "l": link,
        "k": kaputt,
        "s": 0 if ordner else st.st_size,
        "m": int(st.st_mtime),
        "x": bool(st.st_mode & 0o111) and not ordner,
        "w": kaputt or os.access(voll, os.W_OK),
        "t": "inode/directory" if ordner else oeffnen.mime(voll, name),
        "h": name.startswith("."),
        "tr": ordner and tresor.ist_tresor(voll),
    }


def liste(pfad):
    eintraege = []
    # nobody ever shows a vault's encrypted data
    tresor_meta = tresor.META if tresor.ist_tresor(pfad) else None
    with os.scandir(pfad) as it:
        for e in it:
            if e.name == tresor_meta:
                continue
            x = eintrag(pfad, e.name)
            if x:
                eintraege.append(x)
    return eintraege


def platz(pfad):
    try:
        v = os.statvfs(pfad)
        return {"frei": v.f_bavail * v.f_frsize, "gesamt": v.f_blocks * v.f_frsize}
    except OSError:
        return {"frei": 0, "gesamt": 0}


class Waechter(threading.Thread):
    """Watches the open folders via their mtime (cheap: one stat per
    folder and second). Create/delete/rename changes the mtime."""

    def __init__(self):
        super().__init__(daemon=True)
        self.pfade = {}
        self.lock = threading.Lock()

    def setzen(self, pfade):
        with self.lock:
            neu = {}
            for p in pfade:
                neu[p] = self.pfade.get(p, self.mtime(p))
            self.pfade = neu

    @staticmethod
    def mtime(p):
        try:
            return os.stat(p).st_mtime_ns
        except OSError:
            return None

    def run(self):
        while True:
            time.sleep(0.8)
            with self.lock:
                pfade = list(self.pfade.items())
            for p, alt in pfade:
                jetzt = self.mtime(p)
                if jetzt != alt:
                    with self.lock:
                        if p in self.pfade:
                            self.pfade[p] = jetzt
                    senden({"ev": "geaendert", "pfad": p})


# ---- Orte, Lesezeichen, Laufwerke -------------------------------------------

def xdg_ordner():
    werte = {}
    datei = HOME / ".config/user-dirs.dirs"
    try:
        for zeile in datei.read_text().splitlines():
            if zeile.startswith("XDG_") and "=" in zeile:
                k, v = zeile.split("=", 1)
                werte[k[4:-4]] = v.strip('"').replace("$HOME", str(HOME))
    except OSError:
        pass
    reihe = [("", "Home folder", str(HOME), "home"),
             ("DESKTOP", "Schreibtisch", None, "desktop"),
             ("DOCUMENTS", "Dokumente", None, "dokumente"),
             ("DOWNLOAD", "Downloads", None, "download"),
             ("PICTURES", "Bilder", None, "bilder"),
             ("MUSIC", "Musik", None, "musik"),
             ("VIDEOS", "Videos", None, "videos")]
    orte = []
    for key, name, pfad, icon in reihe:
        pfad = pfad or werte.get(key)
        if pfad and os.path.isdir(pfad):
            orte.append({"name": name, "pfad": pfad, "icon": icon})
    orte.append({"name": "Dateisystem", "pfad": "/", "icon": "wurzel"})
    return orte


def laufwerke():
    """Block devices via UDisks2 (own D-Bus binding). Without UDisks2:
    only the mounted removable media from /proc/mounts."""
    try:
        from dbuslib import Bus
        bus = Bus(system=True, timeout=3)
        bus.hallo()
        objekte = bus.rufen("org.freedesktop.UDisks2", "/org/freedesktop/UDisks2",
                            "org.freedesktop.DBus.ObjectManager", "GetManagedObjects")[0]
    except Exception:
        return laufwerke_mounts()

    def var(d, k, standard=None):
        v = d.get(k)
        return v[1] if v is not None else standard

    def text(b):
        return bytes(b).rstrip(b"\0").decode(errors="replace") if b else ""

    drives = {pfad: ifs.get("org.freedesktop.UDisks2.Drive", {}) for pfad, ifs in objekte.items()}
    aus = []
    for pfad, ifs in objekte.items():
        block = ifs.get("org.freedesktop.UDisks2.Block")
        fs = ifs.get("org.freedesktop.UDisks2.Filesystem")
        if block is None or fs is None:
            continue
        punkte = [text(p) for p in var(fs, "MountPoints", [])]
        if var(block, "HintIgnore", False):
            continue
        # do not offer system partitions (/, /boot, /home) - unless they
        # are mounted under /run/media, /media or /mnt
        if var(block, "HintSystem", False) and punkte and \
                not any(p.startswith(("/run/media", "/media", "/mnt")) for p in punkte):
            continue
        drive = drives.get(var(block, "Drive", "/"), {})
        name = var(block, "IdLabel") or var(drive, "Model") or os.path.basename(text(var(block, "Device", b"")))
        aus.append({
            "name": name,
            "obj": pfad,
            "geraet": text(var(block, "Device", b"")),
            "groesse": var(block, "Size", 0),
            "pfad": punkte[0] if punkte else "",
            "entfernbar": bool(var(drive, "Removable", False) or var(drive, "Ejectable", False)),
            "fs": var(block, "IdType", ""),
        })
    aus.sort(key=lambda x: (not x["entfernbar"], x["name"].lower()))
    return aus


def laufwerke_mounts():
    aus = []
    try:
        for zeile in open("/proc/mounts"):
            geraet, punkt = zeile.split()[:2]
            punkt = punkt.replace("\\040", " ")
            if punkt.startswith(("/run/media", "/media", "/mnt")):
                aus.append({"name": os.path.basename(punkt), "obj": "", "geraet": geraet,
                            "groesse": 0, "pfad": punkt, "entfernbar": True, "fs": ""})
    except OSError:
        pass
    return aus


def einhaengen(obj, aus=False):
    from dbuslib import Bus
    bus = Bus(system=True, timeout=30)
    bus.hallo()
    iface = "org.freedesktop.UDisks2.Filesystem"
    if aus:
        bus.rufen("org.freedesktop.UDisks2", obj, iface, "Unmount", "a{sv}", ({},))
        return ""
    return bus.rufen("org.freedesktop.UDisks2", obj, iface, "Mount", "a{sv}", ({},))[0]


# ---- Mit Administrator-Rechten ----------------------------------------------

def als_admin(skript, *args):
    """A short sh script as root; pkexec asks for the password via the polkit agent.
    Paths only go along as arguments, never into the text."""
    r = subprocess.run(["pkexec", "/usr/bin/sh", "-c", skript, "sh", *args],
                       stdin=subprocess.DEVNULL, capture_output=True, text=True)
    if r.returncode in (126, 127):
        raise PermissionError("Abgebrochen")
    if r.returncode:
        zeilen = r.stderr.strip().splitlines()
        raise OSError(zeilen[-1] if zeilen else "als Administrator fehlgeschlagen")


def paare_admin(quellen, ziel, verschieben):
    """Copy/move as root, one password for everything. Copies belong to
    root (no --preserve=ownership), permissions and times stay."""
    args, neu = [], []
    for q in quellen:
        q = q.rstrip("/") or "/"
        z = freier_name(os.path.join(ziel, os.path.basename(q)))
        args += [q, z]
        neu.append(z)
    tun = 'mv -n -T -- "$1" "$2"' if verschieben else 'cp -R -P -T --preserve=mode,timestamps -- "$1" "$2"'
    als_admin('while [ $# -gt 1 ]; do ' + tun + ' || exit 1; shift 2; done', *args)
    return neu


def schreibbar(ordner):
    return os.access(ordner, os.W_OK | os.X_OK)


# ---- Kopieren / Verschieben -------------------------------------------------

def freier_name(ziel):
    """"a.txt" belegt -> "a (2).txt", "a (3).txt", ..."""
    if not os.path.lexists(ziel):
        return ziel
    ordner, name = os.path.split(ziel)
    stamm, endung = name, ""
    if not os.path.isdir(ziel) and "." in name[1:]:
        i = name.rfind(".")
        if name[:i].endswith(".tar"):
            i -= 4
        stamm, endung = name[:i], name[i:]
    n = 2
    while True:
        kandidat = os.path.join(ordner, f"{stamm} ({n}){endung}")
        if not os.path.lexists(kandidat):
            return kandidat
        n += 1


class Auftrag(threading.Thread):
    """Copy or move with progress (bytes), cancellable."""

    def __init__(self, nr, art, quellen, ziel):
        super().__init__(daemon=True)
        self.nr, self.art, self.quellen, self.ziel = nr, art, quellen, ziel
        self.abbruch = False
        self.gesamt = 0
        self.fertig = 0
        self.letzte = 0.0
        self.datei = ""

    def melden(self, zwingend=False):
        jetzt = time.monotonic()
        if zwingend or jetzt - self.letzte > 0.1:
            self.letzte = jetzt
            senden({"ev": "fortschritt", "auftrag": self.nr, "art": self.art,
                    "fertig": self.fertig, "gesamt": self.gesamt, "datei": self.datei})

    def groesse(self, p):
        try:
            st = os.lstat(p)
        except OSError:
            return 0
        if stat.S_ISDIR(st.st_mode):
            summe = 0
            for wurzel, ordner, dateien in os.walk(p):
                for d in dateien:
                    try:
                        summe += os.lstat(os.path.join(wurzel, d)).st_size
                    except OSError:
                        pass
            return summe
        return st.st_size

    def datei_kopieren(self, q, z):
        self.datei = os.path.basename(q)
        if os.path.islink(q):
            os.symlink(os.readlink(q), z)
            return
        with open(q, "rb") as fq, open(z, "wb") as fz:
            while True:
                if self.abbruch:
                    raise InterruptedError
                block = fq.read(1 << 20)
                if not block:
                    break
                fz.write(block)
                self.fertig += len(block)
                self.melden()
        shutil.copystat(q, z)

    def baum_kopieren(self, q, z):
        if os.path.isdir(q) and not os.path.islink(q):
            os.makedirs(z, exist_ok=True)
            for name in os.listdir(q):
                self.baum_kopieren(os.path.join(q, name), os.path.join(z, name))
            shutil.copystat(q, z)
        else:
            self.datei_kopieren(q, z)

    def run(self):
        fehler = []
        neu = []
        verschieben = self.art == "verschieben"
        # moving within the same file system is only a rename - without size
        if not verschieben or any(not gleiches_fs(q, self.ziel) for q in self.quellen):
            self.gesamt = sum(self.groesse(q) for q in self.quellen)
        self.melden(True)
        for q in self.quellen:
            if self.abbruch:
                break
            q = q.rstrip("/") or "/"
            z = os.path.join(self.ziel, os.path.basename(q))
            if os.path.abspath(z) == os.path.abspath(q) and verschieben:
                continue
            if os.path.isdir(q) and (os.path.abspath(self.ziel) + "/").startswith(os.path.abspath(q) + "/"):
                fehler.append(f"{os.path.basename(q)}: a folder cannot be moved into itself")
                continue
            z = freier_name(z)
            try:
                if verschieben and gleiches_fs(q, self.ziel):
                    os.rename(q, z)
                else:
                    self.baum_kopieren(q, z)
                    if verschieben:
                        loeschen(q)
                neu.append(z)
            except InterruptedError:
                fehler.append("abgebrochen")
                break
            except OSError as e:
                fehler.append(f"{os.path.basename(q)}: {e.strerror or e}")
        senden({"ev": "fertig", "auftrag": self.nr, "art": self.art, "neu": neu, "fehler": fehler})


def gleiches_fs(a, b):
    try:
        return os.lstat(a).st_dev == os.stat(b).st_dev
    except OSError:
        return False


def loeschen(p):
    if os.path.isdir(p) and not os.path.islink(p):
        shutil.rmtree(p)
    else:
        os.unlink(p)


# ---- Papierkorb (freedesktop.org Trash-Spezifikation) ------------------------

def papierkorb_fuer(pfad):
    """Home trash, or $topdir/.Trash-$uid on other file systems."""
    heim_dev = os.stat(HOME).st_dev
    dev = os.lstat(pfad).st_dev
    if dev == heim_dev:
        return TRASH, None
    top = pfad
    while os.path.dirname(top) != top and os.lstat(os.path.dirname(top)).st_dev == dev:
        top = os.path.dirname(top)
    return Path(top) / f".Trash-{os.getuid()}", top


def wegwerfen(pfad):
    korb, top = papierkorb_fuer(pfad)
    (korb / "files").mkdir(parents=True, exist_ok=True)
    (korb / "info").mkdir(parents=True, exist_ok=True)
    name = os.path.basename(pfad.rstrip("/"))
    ziel = freier_name(str(korb / "files" / name))
    name = os.path.basename(ziel)
    original = os.path.relpath(pfad, top) if top else os.path.abspath(pfad)
    info = korb / "info" / (name + ".trashinfo")
    info.write_text("[Trash Info]\nPath=" + quote(original) +
                    "\nDeletionDate=" + datetime.now().strftime("%Y-%m-%dT%H:%M:%S") + "\n")
    try:
        os.rename(pfad, ziel)
    except OSError:
        info.unlink(missing_ok=True)
        raise
    (korb / "directorysizes").unlink(missing_ok=True)
    return ziel


def papierkorb_liste():
    aus = []
    for korb in alle_koerbe():
        files = korb / "files"
        if not files.is_dir():
            continue
        top = None if korb == TRASH else str(korb.parent)
        for name in os.listdir(files):
            x = eintrag(str(files), name)
            if not x:
                continue
            original, datum = "", ""
            try:
                for zeile in (korb / "info" / (name + ".trashinfo")).read_text().splitlines():
                    if zeile.startswith("Path="):
                        original = unquote(zeile[5:])
                        if top and not original.startswith("/"):
                            original = os.path.join(top, original)
                    elif zeile.startswith("DeletionDate="):
                        datum = zeile[13:]
            except OSError:
                pass
            x["original"] = original
            x["geloescht"] = datum
            aus.append(x)
    return aus


def alle_koerbe():
    koerbe = [TRASH]
    for l in laufwerke_mounts():
        k = Path(l["pfad"]) / f".Trash-{os.getuid()}"
        if k.is_dir():
            koerbe.append(k)
    return koerbe


def info_zu(pfad):
    p = Path(pfad)
    return p.parent.parent / "info" / (p.name + ".trashinfo")


def wiederherstellen(pfad):
    info = info_zu(pfad)
    original = ""
    for zeile in info.read_text().splitlines():
        if zeile.startswith("Path="):
            original = unquote(zeile[5:])
    if not original.startswith("/"):
        original = os.path.join(str(Path(pfad).parent.parent.parent), original)
    os.makedirs(os.path.dirname(original), exist_ok=True)
    ziel = freier_name(original)
    os.rename(pfad, ziel)
    info.unlink(missing_ok=True)
    return ziel


def papierkorb_leeren():
    for korb in alle_koerbe():
        for teil in ("files", "info"):
            d = korb / teil
            if d.is_dir():
                for name in os.listdir(d):
                    loeschen(str(d / name))
        (korb / "directorysizes").unlink(missing_ok=True)


# ---- Search, size, properties -------------------------------------------

class Suche(threading.Thread):
    def __init__(self, nr, wurzel, text, versteckt):
        super().__init__(daemon=True)
        self.nr, self.wurzel, self.text, self.versteckt = nr, wurzel, text.lower(), versteckt
        self.abbruch = False

    def run(self):
        gefunden = 0
        puffer = []
        letzte = time.monotonic()
        for wurzel, ordner, dateien in os.walk(self.wurzel):
            if self.abbruch:
                return
            if not self.versteckt:
                ordner[:] = [o for o in ordner if not o.startswith(".")]
            for name in ordner + dateien:
                if not self.versteckt and name.startswith("."):
                    continue
                if self.text in name.lower():
                    x = eintrag(wurzel, name)
                    if x:
                        x["ort"] = os.path.relpath(wurzel, self.wurzel)
                        puffer.append(x)
                        gefunden += 1
            if puffer and (len(puffer) > 200 or time.monotonic() - letzte > 0.15):
                senden({"ev": "treffer", "suche": self.nr, "eintraege": puffer})
                puffer, letzte = [], time.monotonic()
            if gefunden >= 5000:
                break
        if puffer:
            senden({"ev": "treffer", "suche": self.nr, "eintraege": puffer})
        senden({"ev": "suche-fertig", "suche": self.nr, "anzahl": gefunden})


def groesse_messen(nr, pfade):
    summe, dateien, ordner = 0, 0, 0
    letzte = time.monotonic()
    for p in pfade:
        if os.path.isdir(p) and not os.path.islink(p):
            for wurzel, os_, ds in os.walk(p):
                ordner += len(os_)
                for d in ds:
                    try:
                        summe += os.lstat(os.path.join(wurzel, d)).st_size
                        dateien += 1
                    except OSError:
                        pass
                if time.monotonic() - letzte > 0.25:
                    letzte = time.monotonic()
                    senden({"ev": "groesse", "nr": nr, "bytes": summe, "dateien": dateien,
                            "ordner": ordner, "fertig": False})
        else:
            try:
                summe += os.lstat(p).st_size
                dateien += 1
            except OSError:
                pass
    senden({"ev": "groesse", "nr": nr, "bytes": summe, "dateien": dateien, "ordner": ordner, "fertig": True})


def eigenschaften(pfad):
    import pwd
    import grp
    lst = os.lstat(pfad)
    st = os.stat(pfad) if os.path.exists(pfad) else lst

    def name_von(fn, i):
        try:
            return fn(i)[0]
        except KeyError:
            return str(i)

    return {
        "pfad": pfad,
        "name": os.path.basename(pfad) or "/",
        "mime": "inode/directory" if stat.S_ISDIR(st.st_mode) else oeffnen.mime(pfad, os.path.basename(pfad)),
        "link": os.readlink(pfad) if stat.S_ISLNK(lst.st_mode) else "",
        "modus": stat.S_IMODE(st.st_mode),
        "besitzer": name_von(pwd.getpwuid, st.st_uid),
        "gruppe": name_von(grp.getgrgid, st.st_gid),
        "eigen": st.st_uid == os.getuid(),
        "geaendert": int(st.st_mtime),
        "zugriff": int(st.st_atime),
        "erstellt": int(getattr(st, "st_birthtime", st.st_ctime)),
        "ordner": stat.S_ISDIR(st.st_mode),
        "groesse": st.st_size,
    }


def vorschau(pfad):
    """First lines of a text file for the sidebar."""
    try:
        with open(pfad, "rb") as f:
            roh = f.read(6000)
    except OSError as e:
        return {"text": "", "fehler": e.strerror}
    if b"\0" in roh:
        return {"text": ""}
    try:
        text = roh.decode("utf-8")
    except UnicodeDecodeError as e:
        if e.start < len(roh) - 4:
            return {"text": ""}
        text = roh[:e.start].decode("utf-8")
    return {"text": "\n".join(text.splitlines()[:80])}


# ---- Packen -----------------------------------------------------------------

def packen(nr, pfade, ziel, art):
    ziel = freier_name(ziel)
    try:
        basis = os.path.dirname(pfade[0])
        if art == "zip":
            with zipfile.ZipFile(ziel, "w", zipfile.ZIP_DEFLATED) as z:
                for p in pfade:
                    if os.path.isdir(p):
                        for wurzel, _, ds in os.walk(p):
                            z.write(wurzel, os.path.relpath(wurzel, basis))
                            for d in ds:
                                voll = os.path.join(wurzel, d)
                                z.write(voll, os.path.relpath(voll, basis))
                    else:
                        z.write(p, os.path.relpath(p, basis))
        else:
            modus = {"tar.gz": "w:gz", "tar.xz": "w:xz", "tar": "w"}[art]
            with tarfile.open(ziel, modus) as t:
                for p in pfade:
                    t.add(p, os.path.relpath(p, basis))
        senden({"ev": "fertig", "auftrag": nr, "art": "packen", "neu": [ziel], "fehler": []})
    except OSError as e:
        senden({"ev": "fertig", "auftrag": nr, "art": "packen", "neu": [], "fehler": [str(e)]})


# ---- Befehle ----------------------------------------------------------------

laeufe = {}
waechter = Waechter()
beobachter = geraete.Beobachter(lambda liste: senden({"ev": "geraete", "liste": liste}))


def ins_ziel(ziel):
    """A vault folder on the disk is never a target itself: whatever you
    drag or paste onto it belongs into its unlocked content (otherwise it would
    lie unencrypted next to .tresor and be invisible)."""
    if not tresor.ist_tresor(ziel):
        return ziel
    t = tresor.offen(ziel)
    if not t:
        raise PermissionError("Vault is locked – unlock it first")
    return t["inhalt"]


def befehl(b):
    cmd = b["cmd"]
    if cmd == "liste":
        pfad = b["pfad"]
        if pfad == "papierkorb://":
            return {"eintraege": papierkorb_liste(), "platz": platz(str(HOME))}
        return {"eintraege": liste(pfad), "platz": platz(pfad),
                "tresor": tresor.ist_tresor(pfad), "tresore": tresor.offene()}
    if cmd == "beobachten":
        waechter.setzen([p for p in b["pfade"] if p.startswith("/")])
        return {}
    if cmd == "orte":
        beobachter.setzen(b.get("server", []))
        return {"orte": xdg_ordner(), "laufwerke": laufwerke(), "geraete": beobachter.stand,
                "korb": sum(len(os.listdir(k / "files")) for k in alle_koerbe() if (k / "files").is_dir())}
    if cmd == "einhaengen":
        return {"pfad": einhaengen(b["obj"])}
    if cmd == "aushaengen":
        einhaengen(b["obj"], aus=True)
        return {}
    if cmd == "geraet_ein":
        try:
            pfad = geraete.einhaengen(b["uri"], b.get("benutzer", ""), b.get("passwort", ""))
        except geraete.BrauchtAnmeldung as e:
            return {"anmelden": str(e)}
        finally:
            beobachter.anstossen(1)
        return {"pfad": pfad}
    if cmd == "geraet_aus":
        try:
            geraete.aushaengen(b["uri"])
        finally:
            beobachter.anstossen(1)
        return {}
    if cmd in ("kopieren", "verschieben"):
        ziel = ins_ziel(b["ziel"])
        # without write permission do not even start - the interface then offers
        # administrator rights (kopieren_admin/verschieben_admin)
        if not schreibbar(ziel) or cmd == "verschieben" and any(
                not schreibbar(os.path.dirname(q.rstrip("/")) or "/") for q in b["quellen"]):
            return {"gesperrt": True}
        a = Auftrag(b["auftrag"], cmd, b["quellen"], ziel)
        laeufe[b["auftrag"]] = a
        a.start()
        return {}
    if cmd == "abbrechen":
        a = laeufe.get(b["nr"])
        if a:
            a.abbruch = True
        return {}
    if cmd in ("kopieren_admin", "verschieben_admin"):
        return {"neu": paare_admin(b["quellen"], ins_ziel(b["ziel"]), cmd == "verschieben_admin")}
    if cmd in ("neu", "neu_admin"):
        ziel = freier_name(os.path.join(ins_ziel(b["ordner"]), b["name"]))
        if cmd == "neu_admin":
            # set -C: never overwrite a file that appeared in the meantime
            als_admin('mkdir -- "$1"' if b.get("ordnerart") else 'set -C; : > "$1"', ziel)
            return {"pfad": ziel}
        try:
            if b.get("ordnerart"):
                os.mkdir(ziel)
            else:
                open(ziel, "x").close()
        except PermissionError:
            return {"gesperrt": True}
        return {"pfad": ziel}
    if cmd in ("umbenennen", "umbenennen_admin"):
        alt, neu = b["pfad"], os.path.join(os.path.dirname(b["pfad"]), b["name"])
        if "/" in b["name"] or not b["name"].strip():
            raise ValueError("invalid name")
        if os.path.lexists(neu) and os.path.abspath(neu) != os.path.abspath(alt):
            raise FileExistsError("Name is already taken")
        if cmd == "umbenennen_admin":
            als_admin('mv -n -T -- "$1" "$2"', alt, neu)
            return {"pfad": neu}
        try:
            os.rename(alt, neu)
        except PermissionError:
            return {"gesperrt": True}
        return {"pfad": neu}
    if cmd == "wegwerfen":
        # Without a trash (foreign drive, root not writable) the interface asks
        # for permanent deletion, without write permission on the
        # folder for admin rights - just as the trash specification wants.
        fehler, korb, ohne_korb, gesperrt = [], [], [], []
        for p in b["pfade"]:
            try:
                korb.append(wegwerfen(p))
            except PermissionError:
                (ohne_korb if os.access(os.path.dirname(p.rstrip("/")), os.W_OK) else gesperrt).append(p)
            except OSError as e:
                fehler.append(f"{os.path.basename(p)}: {e.strerror or e}")
        return {"fehler": fehler, "korb": korb, "ohneKorb": ohne_korb, "gesperrt": gesperrt}
    if cmd == "loeschen":
        fehler, gesperrt = [], []
        for p in b["pfade"]:
            try:
                loeschen(p)
                if "/Trash" in p or "/.Trash-" in p:
                    info_zu(p).unlink(missing_ok=True)
            except PermissionError:
                gesperrt.append(p)
            except OSError as e:
                fehler.append(f"{os.path.basename(p)}: {e.strerror or e}")
        return {"fehler": fehler, "gesperrt": gesperrt}
    if cmd == "loeschen_admin":
        als_admin('rm -rf -- "$@"', *b["pfade"])
        return {}
    if cmd == "bearbeiten_admin":
        # sudoedit: a copy is edited with your own editor (and
        # its settings), only on save does root write it back
        editor = "nvim" if shutil.which("nvim") else os.environ.get("EDITOR") or "nano"
        oeffnen.starten(["kitty", "--", "env", "SUDO_EDITOR=" + editor, "sudoedit", "--", b["pfad"]],
                        os.path.dirname(b["pfad"]))
        return {}
    if cmd == "wiederherstellen":
        return {"pfade": [wiederherstellen(p) for p in b["pfade"]]}
    if cmd == "leeren":
        papierkorb_leeren()
        return {}
    if cmd == "suchen":
        alt = laeufe.get("suche")
        if alt:
            alt.abbruch = True
        if b.get("text"):
            s = Suche(b["nr"], b["pfad"], b["text"], b.get("versteckt", False))
            laeufe["suche"] = s
            s.start()
        return {}
    if cmd == "groesse":
        threading.Thread(target=groesse_messen, args=(b["nr"], b["pfade"]), daemon=True).start()
        return {}
    if cmd == "eigenschaften":
        return eigenschaften(b["pfad"])
    if cmd == "rechte":
        try:
            os.chmod(b["pfad"], int(b["modus"]))
        except PermissionError:
            return {"gesperrt": True}
        return {}
    if cmd == "rechte_admin":
        als_admin('chmod -- "$1" "$2"', format(int(b["modus"]), "o"), b["pfad"])
        return {}
    if cmd == "vorschau":
        return vorschau(b["pfad"])
    if cmd == "packen":
        threading.Thread(target=packen, args=(b["auftrag"], b["pfade"], b["ziel"], b["art"]),
                         daemon=True).start()
        return {}
    if cmd == "open":
        oeffnen.oeffnen(b["pfad"], b.get("app"))
        return {}
    if cmd == "programme":
        return {"programme": oeffnen.programme_fuer(b["mime"])}
    if cmd == "standard":
        oeffnen.standard_setzen(b["mime"], b["app"])
        return {}
    # Vaults (tresor.py): passwords only go as far as the vault service
    if cmd == "tresor_neu":
        ziel = freier_name(os.path.join(b["ordner"], b["name"]))
        tresor.neu(ziel, b["passwort"])
        return {"pfad": ziel}
    if cmd == "tresor_auf":
        try:
            inhalt = tresor.oeffnen(b["ordner"], b["passwort"])
        except tresor.Falsch as e:
            return {"falsch": str(e)}
        return {"inhalt": inhalt, "tresore": tresor.offene()}
    if cmd == "tresor_zu":
        return {"belegt": tresor.sperren(b["ordner"], b.get("trotzdem", False)),
                "tresore": tresor.offene()}
    if cmd == "tresor_passwort":
        try:
            tresor.passwort_aendern(b["ordner"], b["alt"], b["neu"])
        except tresor.Falsch as e:
            return {"falsch": str(e)}
        return {}
    if cmd == "terminal":
        oeffnen.starten(["kitty", "--directory", b["pfad"]], b["pfad"])
        return {}
    raise ValueError(f"unbekannter Befehl {cmd}")


def main():
    waechter.start()
    beobachter.start()
    for zeile in sys.stdin:
        zeile = zeile.strip()
        if not zeile:
            continue
        try:
            b = json.loads(zeile)
        except ValueError:
            continue
        # password prompts (admin, vault: scrypt + decrypting) and
        # mounting (server answers slowly) must not hold up the rest
        cmd = b.get("cmd", "")
        if cmd.endswith("_admin") or cmd.startswith(("tresor_", "geraet_")):
            threading.Thread(target=beantworten, args=(b,), daemon=True).start()
        else:
            beantworten(b)


def beantworten(b):
    nr = b.get("id")
    try:
        antwort = befehl(b)
        antwort.update({"id": nr, "ok": True})
    except Exception as e:  # every error message goes to the interface
        text = getattr(e, "strerror", None) or str(e) or type(e).__name__
        antwort = {"id": nr, "ok": False, "fehler": text}
    senden(antwort)


if __name__ == "__main__":
    main()
