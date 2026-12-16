"""Devices and network for "Dateien": phones, cameras, servers.

The protocols themselves (AFC for the iPhone, gPhoto2, SFTP, FTP, WebDAV) are spoken by
gvfs; here only `gio` is asked and controlled. Whatever is mounted lies
as a FUSE folder under $XDG_RUNTIME_DIR/gvfs and is, for the file manager,
a completely normal path. Without gio the already mounted folders stay.
"""
import os
import re
import select
import shutil
import subprocess
import threading
import time
from urllib.parse import urlsplit

GVFS = os.path.join(os.environ.get("XDG_RUNTIME_DIR", f"/run/user/{os.getuid()}"), "gvfs")

_pfade = {}     # uri -> FUSE folder (does not change while mounted)
_namen = {}     # iPhone-UDID -> Geraetename


def _gio(*args, timeout=8):
    if not shutil.which("gio"):
        return ""
    try:
        r = subprocess.run(["gio", *args], capture_output=True, text=True,
                           timeout=timeout, stdin=subprocess.DEVNULL)
        return r.stdout
    except (OSError, subprocess.TimeoutExpired):
        return ""


def _uri(u):
    return u.rstrip("/") + "/"


def _baum(text):
    """`gio mount -li` as a tree: drive/volume/mount with properties."""
    wurzel = {"typ": "", "tiefe": -1, "werte": {}, "kinder": []}
    stapel = [wurzel]
    for zeile in text.splitlines():
        rein = zeile.strip()
        if not rein:
            continue
        tiefe = len(zeile) - len(zeile.lstrip())
        m = re.match(r"(Drive|Volume|Mount)\(\d+\): (.*)", rein)
        if m:
            while stapel[-1]["tiefe"] >= tiefe:
                stapel.pop()
            name, _, ziel = m.group(2).partition(" -> ")
            knoten = {"typ": m.group(1), "tiefe": tiefe, "name": name,
                      "werte": {"root": ziel} if ziel else {}, "kinder": []}
            stapel[-1]["kinder"].append(knoten)
            stapel.append(knoten)
            continue
        m = re.match(r"([\w-]+)(?:=|: )'?(.*?)'?$", rein)
        if m:
            stapel[-1]["werte"].setdefault(m.group(1), m.group(2))
    return wurzel["kinder"]


def _pfad(uri):
    if uri not in _pfade:
        for zeile in _gio("info", uri).splitlines():
            if zeile.startswith("local path: "):
                _pfade[uri] = zeile[12:]
    p = _pfade.get(uri, "")
    if p and os.path.isdir(p):
        return p
    _pfade.pop(uri, None)
    return ""


def _iphone_name(udid):
    if udid not in _namen and shutil.which("ideviceinfo"):
        try:
            r = subprocess.run(["ideviceinfo", "-u", udid, "-k", "DeviceName"],
                               capture_output=True, text=True, timeout=3)
            if r.returncode == 0 and r.stdout.strip():
                _namen[udid] = r.stdout.strip()
        except (OSError, subprocess.TimeoutExpired):
            pass
    return _namen.get(udid, "iPhone")


def _servername(uri):
    t = urlsplit(uri)
    rest = t.path.strip("/")
    return (t.hostname or uri) + ("/" + rest if rest else "")


def _art(uri):
    schema = uri.split(":", 1)[0]
    if schema == "afc":
        return "iphone"
    if schema == "gphoto2":
        return "kamera"
    if schema == "mtp":
        return "handy"
    return "server"


def _fuse_ordner():
    """Fallback without gio: only the FUSE folders already mounted."""
    aus = []
    try:
        namen = sorted(os.listdir(GVFS))
    except OSError:
        return aus
    for n in namen:
        schema, _, rest = n.partition(":")
        werte = dict(x.split("=", 1) for x in rest.split(",") if "=" in x)
        host = werte.get("host") or werte.get("server") or n
        aus.append({"name": host, "art": _art(schema + ":"), "uri": "",
                    "pfad": os.path.join(GVFS, n), "gemerkt": False})
    return aus


def liste(gemerkt=()):
    """phones, cameras and servers; `gemerkt` are the server addresses
    the interface keeps (even when they are not connected right now)."""
    text = _gio("mount", "-li")
    if not text:
        aus = _fuse_ordner()
    else:
        aus = []
        gesehen = set()
        iphones = set()
        eintraege = []
        for k in _baum(text):
            typ = k["werte"].get("Type", "")
            # block devices already come via UDisks2 (drives)
            if k["typ"] == "Drive" or "UDisks2" in typ:
                continue
            if k["typ"] == "Volume":
                kind = next((c for c in k["kinder"] if c["typ"] == "Mount"), None)
                aktiv = k["werte"].get("activation_root", "")
                if not aktiv:
                    continue
                uri = kind["werte"].get("default_location") or kind["werte"].get("root") if kind else ""
                eintraege.append((k["name"], aktiv, uri or "", k["werte"]))
            elif k["typ"] == "Mount" and "GDaemonMount" in typ:
                uri = k["werte"].get("default_location") or k["werte"]["root"]
                eintraege.append((k["name"], "", uri, k["werte"]))
        # iPhones: gvfs only reports the app documents (afc://UDID:3) as a volume;
        # the actual storage with DCIM is afc://UDID/
        for name, aktiv, uri, werte in eintraege:
            m = re.match(r"afc://([^/:]+)", aktiv or uri)
            if m:
                iphones.add(m.group(1))
        for udid in sorted(iphones):
            speicher = f"afc://{udid}/"
            eintraege.insert(0, (_iphone_name(udid), speicher, "", {}))
        eingehaengt = {_uri(u) for _, _, u, _ in eintraege if u}
        for name, aktiv, uri, werte in eintraege:
            ziel = _uri(uri or aktiv)
            if ziel in gesehen:
                continue
            m = re.match(r"afc://([^/:]+)(:3)?", ziel)
            if m:
                name = _iphone_name(m.group(1)) + (" – App-Dokumente" if m.group(2) else "")
            # gPhoto2 shows only DCIM once more for the iPhone - AFC is enough
            if ziel.startswith("gphoto2://") and any(
                    u.replace("-", "") in ziel for u in iphones):
                continue
            if aktiv and not uri and ziel in eingehaengt:
                continue
            gesehen.add(ziel)
            aus.append({"name": name, "art": _art(ziel), "uri": ziel,
                        "pfad": _pfad(ziel) if uri else "", "gemerkt": False})
    for adresse in gemerkt:
        ziel = _uri(adresse)
        treffer = next((g for g in aus if g["uri"] == ziel), None)
        if treffer:
            treffer["gemerkt"] = True
        else:
            aus.append({"name": _servername(ziel), "art": "server", "uri": ziel,
                        "pfad": "", "gemerkt": True})
    reihe = {"iphone": 0, "handy": 0, "kamera": 1, "server": 2}
    aus.sort(key=lambda g: (reihe.get(g["art"], 3), ":3/" in g["uri"]))
    return aus


class BrauchtAnmeldung(Exception):
    pass


def einhaengen(uri, benutzer="", passwort="", timeout=60):
    """Play through `gio mount` and answer its questions. If a password
    the server wants is missing: BrauchtAnmeldung (the interface asks)."""
    if not shutil.which("gio"):
        raise OSError("gio is missing (package glib2)")
    befehl = ["gio", "mount"]
    if not benutzer and not passwort and uri.startswith("ftp"):
        befehl.append("-a")
    p = subprocess.Popen([*befehl, uri], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                         stderr=subprocess.STDOUT, env={**os.environ, "LC_ALL": "C"})
    puffer, gefragt = "", 0
    ende = time.monotonic() + timeout

    def antworten(t):
        nonlocal puffer
        puffer = ""
        p.stdin.write((t + "\n").encode())
        p.stdin.flush()

    try:
        while p.poll() is None:
            if time.monotonic() > ende:
                raise TimeoutError("Server does not answer")
            bereit, _, _ = select.select([p.stdout], [], [], 0.2)
            if not bereit:
                continue
            stueck = os.read(p.stdout.fileno(), 4096)
            if not stueck:
                break
            puffer += stueck.decode(errors="replace")
            ende_zeile = puffer.rstrip(" ").splitlines()[-1] if puffer.strip() else ""
            if re.search(r"^User( \[.*\])?:$", ende_zeile):
                antworten(benutzer)
            elif re.search(r"^Domain( \[.*\])?:$", ende_zeile):
                antworten("")
            elif ende_zeile.startswith("Password:"):
                gefragt += 1
                if not passwort:
                    raise BrauchtAnmeldung("Login needed")
                if gefragt > 1:
                    raise BrauchtAnmeldung("Wrong user or password")
                antworten(passwort)
            elif ende_zeile.startswith("Choice"):
                # unknown host key (SFTP) - like with the first ssh
                antworten("1")
        rest = p.stdout.read().decode(errors="replace")
        puffer += rest
        p.wait(5)
    except BaseException:
        p.kill()
        p.wait()
        raise
    if p.returncode and "already mounted" not in puffer:
        zeilen = [z.strip() for z in puffer.splitlines() if z.strip()]
        text = zeilen[-1] if zeilen else "Mounting failed"
        text = text.replace(f"gio: {uri}: ", "").removeprefix("gio: ")
        if "not supported" in text.lower() or "not mountable" in text.lower():
            schema = uri.split(":", 1)[0]
            text = f"gvfs does not know {schema}:// here" + (" (Paket gvfs-smb)" if schema == "smb" else "")
        raise OSError(text)
    _pfade.pop(_uri(uri), None)
    for _ in range(20):
        pfad = _pfad(_uri(uri))
        if pfad:
            return pfad
        time.sleep(0.1)
    raise OSError("mounted, but no folder under " + GVFS)


def aushaengen(uri):
    r = subprocess.run(["gio", "mount", "-u", uri], capture_output=True, text=True, timeout=20)
    _pfade.pop(_uri(uri), None)
    if r.returncode:
        raise OSError(r.stderr.strip().split(": ")[-1] or "Unmounting failed")


class Beobachter(threading.Thread):
    """Keeps the list current without starting gio every few seconds (that
    takes half a second): it only asks when something happens on the USB buses
    or under gvfs - then right away and twice more,
    because gvfs only reports a freshly paired iPhone after a few seconds -
    otherwise at most every 30 s. Changes go to melden(liste)."""

    def __init__(self, melden):
        super().__init__(daemon=True)
        self.melden = melden
        self.gemerkt = []
        self.stand = []
        self.faellig = [0.0]
        self.lock = threading.Lock()
        self.wecker = threading.Event()

    def setzen(self, gemerkt):
        if list(gemerkt) != self.gemerkt:
            self.gemerkt = list(gemerkt)
            self.anstossen()

    def anstossen(self, *spaeter):
        jetzt = time.monotonic()
        with self.lock:
            self.faellig += [jetzt] + [jetzt + s for s in spaeter]
        self.wecker.set()

    @staticmethod
    def signatur():
        sig = []
        for d in ("/dev/bus/usb", GVFS):
            try:
                sig.append(os.stat(d).st_mtime_ns)
                if d != GVFS:
                    sig += [e.stat().st_mtime_ns for e in os.scandir(d)]
            except OSError:
                sig.append(None)
        return sig

    def run(self):
        alt, letzte = None, 0.0
        while True:
            self.wecker.wait(1.0)
            self.wecker.clear()
            jetzt = time.monotonic()
            sig = self.signatur()
            if sig != alt:
                alt = sig
                self.anstossen(2, 5)
            with self.lock:
                if jetzt - letzte > 30:
                    self.faellig.append(jetzt)
                dran = any(t <= jetzt for t in self.faellig)
                self.faellig = [t for t in self.faellig if t > jetzt]
            if not dran:
                continue
            letzte = jetzt
            neu = liste(self.gemerkt)
            if neu != self.stand:
                self.stand = neu
                self.melden(neu)
