#!/usr/bin/env python3
"""Eigene D-Bus-Anbindung, nur Standardbibliothek.

Spricht das D-Bus-Protokoll selbst (Unix-Socket, Anmeldung per EXTERNAL,
Nachrichten im Wire-Format little endian). Genutzt von melden.py
(Meldungen) und stick.py (UDisks2).

    bus = Bus()                       # Session-Bus; Bus(system=True) = System-Bus
    bus.hallo()
    werte = bus.rufen(ziel, pfad, schnittstelle, methode, sig, (args,))
    wert = bus.eigenschaft(ziel, pfad, schnittstelle, name)

Typen: s o g b y n q i u x t d v a(...) a{..} (...). Varianten werden als
(signatur, wert) geschrieben und gelesen.
"""
import os
import socket
import struct
import threading

# ---- Wire-Format ------------------------------------------------------------

AUSRICHTUNG = {"y": 1, "b": 4, "n": 2, "q": 2, "i": 4, "u": 4, "x": 8, "t": 8,
               "d": 8, "s": 4, "o": 4, "g": 1, "v": 1, "a": 4, "(": 8, "{": 8}
FESTE = {"y": "B", "n": "h", "q": "H", "i": "i", "u": "I", "x": "q", "t": "Q", "d": "d"}


def teile(sig):
    """Signature -> list of complete single types ("sa{sv}" -> ["s", "a{sv}"])."""
    out, i = [], 0
    while i < len(sig):
        j = ende(sig, i)
        out.append(sig[i:j])
        i = j
    return out


def ende(sig, i):
    c = sig[i]
    if c == "a":
        return ende(sig, i + 1)
    if c in "({":
        zu, tiefe, j = {"(": ")", "{": "}"}[c], 0, i
        while True:
            if sig[j] in "({":
                tiefe += 1
            elif sig[j] in ")}":
                tiefe -= 1
                if tiefe == 0:
                    return j + 1
            j += 1
    return i + 1


class Schreiber:
    def __init__(self):
        self.b = bytearray()

    def ausrichten(self, n):
        self.b += b"\0" * (-len(self.b) % n)

    def werte(self, sig, werte):
        for t, w in zip(teile(sig), werte):
            self.wert(t, w)

    def wert(self, t, w):
        c = t[0]
        self.ausrichten(AUSRICHTUNG[c])
        if c in FESTE:
            self.b += struct.pack("<" + FESTE[c], w)
        elif c == "b":
            self.b += struct.pack("<I", 1 if w else 0)
        elif c in "so":
            d = w.encode()
            self.b += struct.pack("<I", len(d)) + d + b"\0"
        elif c == "g":
            d = w.encode()
            self.b += bytes([len(d)]) + d + b"\0"
        elif c == "v":                   # w = (signatur, wert)
            self.wert("g", w[0])
            self.wert(w[0], w[1])
        elif c == "a":
            el = t[1:]
            self.b += b"\0\0\0\0"
            stelle = len(self.b) - 4
            self.ausrichten(AUSRICHTUNG[el[0]])
            start = len(self.b)
            if el[0] == "{":
                k, v = teile(el[1:-1])
                for kw, vw in w.items():
                    self.ausrichten(8)
                    self.wert(k, kw)
                    self.wert(v, vw)
            else:
                for x in w:
                    self.wert(el, x)
            struct.pack_into("<I", self.b, stelle, len(self.b) - start)
        elif c == "(":
            self.werte(t[1:-1], w)


class Leser:
    def __init__(self, b, pos=0):
        self.b, self.p = b, pos

    def ausrichten(self, n):
        self.p += -self.p % n

    def werte(self, sig):
        return [self.wert(t) for t in teile(sig)]

    def wert(self, t):
        c = t[0]
        self.ausrichten(AUSRICHTUNG[c])
        if c in FESTE:
            f = "<" + FESTE[c]
            w = struct.unpack_from(f, self.b, self.p)[0]
            self.p += struct.calcsize(f)
            return w
        if c == "b":
            self.p += 4
            return struct.unpack_from("<I", self.b, self.p - 4)[0] != 0
        if c in "so":
            n = struct.unpack_from("<I", self.b, self.p)[0]
            self.p += 4 + n + 1
            return self.b[self.p - n - 1: self.p - 1].decode(errors="replace")
        if c == "g":
            n = self.b[self.p]
            self.p += 1 + n + 1
            return self.b[self.p - n - 1: self.p - 1].decode()
        if c == "v":
            s = self.wert("g")
            return (s, self.wert(s))
        if c == "a":
            n = struct.unpack_from("<I", self.b, self.p)[0]
            self.p += 4
            el = t[1:]
            self.ausrichten(AUSRICHTUNG[el[0]])
            bis = self.p + n
            if el[0] == "{":
                k, v = teile(el[1:-1])
                out = {}
                while self.p < bis:
                    self.ausrichten(8)
                    kw = self.wert(k)
                    out[kw] = self.wert(v)
                return out
            out = []
            while self.p < bis:
                out.append(self.wert(el))
            return out
        if c == "(":
            return self.werte(t[1:-1])
        raise ValueError("Type not supported: " + t)


# ---- Verbindung ---------------------------------------------------------------

METHOD_CALL, METHOD_RETURN, ERROR, SIGNAL = 1, 2, 3, 4
FELD = {1: "pfad", 2: "schnittstelle", 3: "methode", 4: "fehler", 5: "antwort_auf",
        6: "ziel", 7: "absender", 8: "signatur"}
FELD_TYP = {1: "o", 2: "s", 3: "s", 4: "s", 5: "u", 6: "s", 7: "s", 8: "g"}


def bus_pfad(system=False):
    if system:
        adresse = os.environ.get("DBUS_SYSTEM_BUS_ADDRESS", "unix:path=/run/dbus/system_bus_socket")
    else:
        adresse = os.environ.get("DBUS_SESSION_BUS_ADDRESS", "")
    for teil in adresse.split(";"):
        if teil.startswith("unix:"):
            opts = dict(o.split("=", 1) for o in teil[5:].split(",") if "=" in o)
            if "path" in opts:
                return opts["path"]
            if "abstract" in opts:
                return "\0" + opts["abstract"]
    return "/run/dbus/system_bus_socket" if system else f"/run/user/{os.getuid()}/bus"


class Bus:
    def __init__(self, system=False, timeout=None):
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        if timeout:
            self.sock.settimeout(timeout)
        self.sock.connect(bus_pfad(system))
        self.sock.sendall(b"\0AUTH EXTERNAL " + str(os.getuid()).encode().hex().encode() + b"\r\n")
        if not self.sock.recv(512).startswith(b"OK"):
            raise ConnectionError("Anmeldung am Bus abgelehnt")
        self.sock.sendall(b"BEGIN\r\n")
        self.lock = threading.Lock()
        self.nr = 0
        # 0x4 = ALLOW_INTERACTIVE_AUTHORIZATION: Dienst darf per polkit nach dem Passwort fragen
        self.flags = 0
        self.puffer = b""

    def senden(self, typ, felder, sig="", werte=()):
        k = Schreiber()
        if sig:
            k.werte(sig, werte)
            felder = dict(felder, signatur=sig)
        with self.lock:
            self.nr += 1
            h = Schreiber()
            h.b += b"l" + bytes([typ, self.flags, 1])
            h.b += struct.pack("<II", len(k.b), self.nr)
            nummer = {v: n for n, v in FELD.items()}
            h.wert("a(yv)", [(nummer[n], (FELD_TYP[nummer[n]], w)) for n, w in felder.items()])
            h.ausrichten(8)
            self.sock.sendall(bytes(h.b) + bytes(k.b))
            return self.nr

    def aufrufen(self, ziel, pfad, schnittstelle, methode, sig="", werte=()):
        return self.senden(METHOD_CALL, {"pfad": pfad, "schnittstelle": schnittstelle,
                                         "methode": methode, "ziel": ziel}, sig, werte)

    def _lesen(self, n):
        while len(self.puffer) < n:
            teil = self.sock.recv(65536)
            if not teil:
                raise ConnectionError("Bus closed the connection")
            self.puffer += teil
        d, self.puffer = self.puffer[:n], self.puffer[n:]
        return d

    def empfangen(self):
        kopf = self._lesen(16)
        koerper_laenge, nr, felder_laenge = struct.unpack_from("<III", kopf, 4)
        rest = self._lesen(felder_laenge + (-(16 + felder_laenge) % 8) + koerper_laenge)
        daten = kopf + rest
        felder = {FELD[s]: w[1] for s, w in Leser(daten, 12).wert("a(yv)") if s in FELD}
        koerper = daten[len(daten) - koerper_laenge:]
        werte = Leser(koerper).werte(felder.get("signatur", ""))
        return kopf[1], nr, felder, werte

class DBusFehler(Exception):
    pass


def _hallo(self):
    return self.rufen("org.freedesktop.DBus", "/org/freedesktop/DBus", "org.freedesktop.DBus", "Hello")


def _rufen(self, ziel, pfad, schnittstelle, methode, sig="", werte=()):
    """Call a method and wait for the answer -> list of return values."""
    nr = self.aufrufen(ziel, pfad, schnittstelle, methode, sig, werte)
    while True:
        typ, _, felder, antwort = self.empfangen()
        if felder.get("antwort_auf") == nr:
            if typ == ERROR:
                raise DBusFehler(f"{felder.get('fehler')}: {antwort[0] if antwort else ''}")
            return antwort


def _eigenschaft(self, ziel, pfad, schnittstelle, name):
    return self.rufen(ziel, pfad, "org.freedesktop.DBus.Properties", "Get", "ss", (schnittstelle, name))[0][1]


Bus.hallo = _hallo
Bus.rufen = _rufen
Bus.eigenschaft = _eigenschaft
