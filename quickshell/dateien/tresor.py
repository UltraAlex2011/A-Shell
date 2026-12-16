#!/usr/bin/env python3
"""Vault: encrypted folders for the A-Shell - standard library only.

A vault is a normal folder that only contains the hidden subfolder
".tresor" - from the outside you see neither names nor contents:

    .tresor/kopf            JSON: scrypt-Salz, verpackter Hauptschluessel
    .tresor/index           verschluesselt: Ordnerbaum, Namen, Rechte, Zeiten
    .tresor/daten/ab/<id>   one encrypted chunk per file (random name)

Encryption is AES-256-GCM directly in the Linux kernel (AF_ALG socket),
the password is stretched with scrypt. No third-party program, no library
except the kernel and the Python standard library.

Unlocking goes into memory (/dev/shm, folder only readable for the user
): a small service holds the key, syncs changes back into the vault every 10 seconds
and deletes the plain-text copy when locking, logging out or
shutting down. There is never plain text on the disk.

Aufruf:
    tresor.py neu ORDNER            create a vault (the password is asked for)
    tresor.py auf ORDNER            unlock, prints the plain-text path
    tresor.py zu ORDNER [--trotzdem]
    tresor.py passwort ORDNER
    tresor.py liste                 offene Tresore
    tresor.py dienst ORDNER         internal: password on stdin
"""
import errno
import getpass
import hashlib
import json
import os
import secrets
import shutil
import signal
import socket
import stat
import subprocess
import sys
import threading
from pathlib import Path

META = ".tresor"
MAGIE = b"ATR1"
STUECK = 64 * 1024          # plain text per GCM block; fits into one kernel call
TAG = 16
SCRYPT = {"n": 1 << 17, "r": 8, "p": 1}     # ~0,3 s, 128 MB kurzzeitig
ABGLEICH = 10               # seconds between two syncs
INDEX_ID = b"a-shell-index\0\0\0"


class Falsch(Exception):
    """Wrong password or tampered data."""


# ---- AES-256-GCM from the kernel ----------------------------------------------

class Gcm:
    def __init__(self, schluessel):
        self.sock = socket.socket(socket.AF_ALG, socket.SOCK_SEQPACKET, 0)
        self.sock.bind(("aead", "gcm(aes)"))
        self.sock.setsockopt(socket.SOL_ALG, socket.ALG_SET_KEY, schluessel)
        self.sock.setsockopt(socket.SOL_ALG, socket.ALG_SET_AEAD_AUTHSIZE, None, TAG)
        self.op, _ = self.sock.accept()

    def zu(self, nonce, aad, klar):
        self.op.sendmsg_afalg([aad + klar], op=socket.ALG_OP_ENCRYPT, iv=nonce, assoclen=len(aad))
        return self.op.recv(len(aad) + len(klar) + TAG)[len(aad):]

    def auf(self, nonce, aad, geheim):
        if len(geheim) < TAG:
            raise Falsch("damaged")
        try:
            self.op.sendmsg_afalg([aad + geheim], op=socket.ALG_OP_DECRYPT, iv=nonce, assoclen=len(aad))
            return self.op.recv(len(aad) + len(geheim) - TAG)[len(aad):]
        except OSError as e:
            if e.errno == errno.EBADMSG:
                raise Falsch("damaged") from None
            raise


# ---- Chunks: a file as a sequence of GCM blocks ----------------------------
# Kopf: MAGIE + 8 Byte Zufall. Block i: Nonce = Zufall + i, AAD = Klumpen-ID + i
# + "last?". So blocks can neither be swapped, cut off nor
# exchanged between files.

def _aad(kid, i, letzter):
    return kid + i.to_bytes(8, "big") + (b"\1" if letzter else b"\0")


def verschluesseln(gcm, quelle, ziel, kid):
    vorn = secrets.token_bytes(8)
    with open(quelle, "rb") as q, open(ziel, "wb") as z:
        z.write(MAGIE + vorn)
        stueck, i = q.read(STUECK), 0
        while True:
            weiter = q.read(STUECK) if len(stueck) == STUECK else b""
            letzter = not weiter
            z.write(gcm.zu(vorn + i.to_bytes(4, "big"), _aad(kid, i, letzter), stueck))
            if letzter:
                break
            stueck, i = weiter, i + 1
        z.flush()
        os.fsync(z.fileno())


def entschluesseln(gcm, quelle, ziel, kid):
    with open(quelle, "rb") as q, open(ziel, "wb") as z:
        kopf = q.read(12)
        if kopf[:4] != MAGIE:
            raise Falsch("damaged")
        vorn = kopf[4:]
        stueck, i = q.read(STUECK + TAG), 0
        while True:
            weiter = q.read(STUECK + TAG) if len(stueck) == STUECK + TAG else b""
            letzter = not weiter
            z.write(gcm.auf(vorn + i.to_bytes(4, "big"), _aad(kid, i, letzter), stueck))
            if letzter:
                break
            stueck, i = weiter, i + 1


def _bytes_zu(gcm, daten, kid):
    """Small data (index) as one chunk in memory."""
    vorn = secrets.token_bytes(8)
    teile = [MAGIE + vorn]
    for i in range(0, max(len(daten), 1), STUECK):
        letzter = i + STUECK >= len(daten)
        teile.append(gcm.zu(vorn + (i // STUECK).to_bytes(4, "big"),
                            _aad(kid, i // STUECK, letzter), daten[i:i + STUECK]))
    return b"".join(teile)


def _bytes_auf(gcm, roh, kid):
    if roh[:4] != MAGIE:
        raise Falsch("damaged")
    vorn, rest, teile = roh[4:12], roh[12:], []
    for n, i in enumerate(range(0, max(len(rest), 1), STUECK + TAG)):
        letzter = i + STUECK + TAG >= len(rest)
        teile.append(gcm.auf(vorn + n.to_bytes(4, "big"), _aad(kid, n, letzter),
                             rest[i:i + STUECK + TAG]))
    return b"".join(teile)


def _atomar(pfad, daten):
    neu = pfad.with_name(pfad.name + ".neu")
    with open(neu, "wb") as f:
        f.write(daten)
        f.flush()
        os.fsync(f.fileno())
    os.replace(neu, pfad)
    fd = os.open(pfad.parent, os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


# ---- The vault on the disk -----------------------------------------------

def ist_tresor(pfad):
    return os.path.isfile(os.path.join(pfad, META, "kopf"))


class Tresor:
    def __init__(self, ordner):
        self.ordner = Path(ordner).resolve()
        self.meta = self.ordner / META
        self.gcm = None
        if not (self.meta / "kopf").is_file():
            raise FileNotFoundError(f"{self.ordner} is not a vault")
        self.kopf = json.loads((self.meta / "kopf").read_text())

    @property
    def id(self):
        return self.kopf["id"]

    @staticmethod
    def _kek(passwort, kopf):
        return hashlib.scrypt(passwort.encode(), salt=bytes.fromhex(kopf["salz"]),
                              n=kopf["n"], r=kopf["r"], p=kopf["p"], maxmem=256 << 20, dklen=32)

    @staticmethod
    def _verpacken(passwort, schluessel, kopf):
        kopf.update(SCRYPT, salz=secrets.token_hex(16))
        nonce = secrets.token_bytes(12)
        kopf["schluessel"] = (nonce + Gcm(Tresor._kek(passwort, kopf)).zu(nonce, b"kopf", schluessel)).hex()

    @classmethod
    def anlegen(cls, ordner, passwort):
        ordner = Path(ordner)
        ordner.mkdir(exist_ok=True)
        if any(ordner.iterdir()):
            raise FileExistsError("The folder is not empty")
        (ordner / META / "daten").mkdir(parents=True)
        kopf = {"v": 1, "id": secrets.token_hex(8)}
        schluessel = secrets.token_bytes(32)
        cls._verpacken(passwort, schluessel, kopf)
        _atomar(ordner / META / "kopf", json.dumps(kopf, indent=1).encode())
        t = cls(ordner)
        t.gcm = Gcm(schluessel)
        t.index_speichern({"ordner": {}, "dateien": {}, "links": {}})
        return t

    def aufschliessen(self, passwort):
        roh = bytes.fromhex(self.kopf["schluessel"])
        try:
            schluessel = Gcm(self._kek(passwort, self.kopf)).auf(roh[:12], b"kopf", roh[12:])
        except Falsch:
            raise Falsch("Falsches Passwort") from None
        self.gcm = Gcm(schluessel)
        return schluessel

    def passwort_aendern(self, alt, neu):
        schluessel = self.aufschliessen(alt)
        kopf = dict(self.kopf)
        self._verpacken(neu, schluessel, kopf)
        _atomar(self.meta / "kopf", json.dumps(kopf, indent=1).encode())
        self.kopf = kopf

    def index_laden(self):
        return json.loads(_bytes_auf(self.gcm, (self.meta / "index").read_bytes(), INDEX_ID))

    def index_speichern(self, index):
        _atomar(self.meta / "index", _bytes_zu(self.gcm, json.dumps(index).encode(), INDEX_ID))

    def klumpen(self, kid):
        return self.meta / "daten" / kid[:2] / kid

    def groesse(self, index):
        return sum(d[1] for d in index["dateien"].values())

    def auspacken(self, index, ziel):
        """Decrypt the complete content to ziel (in RAM)."""
        ziel.mkdir(mode=0o700)
        for rel in sorted(index["ordner"]):
            (ziel / rel).mkdir(parents=True, exist_ok=True)
        for rel, (kid, _gr, mtime, modus) in index["dateien"].items():
            p = ziel / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            entschluesseln(self.gcm, self.klumpen(kid), p, bytes.fromhex(kid))
            os.chmod(p, modus)
            os.utime(p, ns=(mtime, mtime))
        for rel, auf in index["links"].items():
            (ziel / rel).parent.mkdir(parents=True, exist_ok=True)
            os.symlink(auf, ziel / rel)
        # folder permissions last, otherwise an r-x folder blocks filling it
        for rel, modus in sorted(index["ordner"].items(), reverse=True):
            os.chmod(ziel / rel, modus)

    def abgleichen(self, index, quelle):
        """Plain text under quelle -> vault. First write new chunks, then
        replace the index, then delete old chunks: a crash in the middle
        always leaves a complete old or new state."""
        neu = {"ordner": {}, "dateien": {}, "links": {}}
        for wurzel, ordner, dateien in os.walk(quelle):
            rel_w = os.path.relpath(wurzel, quelle)
            for name in ordner + dateien:
                p = os.path.join(wurzel, name)
                rel = os.path.normpath(os.path.join(rel_w, name))
                try:
                    st = os.lstat(p)
                except FileNotFoundError:
                    continue
                if stat.S_ISLNK(st.st_mode):
                    neu["links"][rel] = os.readlink(p)
                elif stat.S_ISDIR(st.st_mode):
                    neu["ordner"][rel] = stat.S_IMODE(st.st_mode)
                elif stat.S_ISREG(st.st_mode):
                    alt = index["dateien"].get(rel)
                    modus = stat.S_IMODE(st.st_mode)
                    if alt and alt[1] == st.st_size and alt[2] == st.st_mtime_ns:
                        neu["dateien"][rel] = [alt[0], alt[1], alt[2], modus]
                        continue
                    kid = secrets.token_hex(16)
                    ziel = self.klumpen(kid)
                    ziel.parent.mkdir(exist_ok=True)
                    tmp = ziel.with_name(kid + ".neu")
                    try:
                        verschluesseln(self.gcm, p, tmp, bytes.fromhex(kid))
                    except FileNotFoundError:
                        tmp.unlink(missing_ok=True)
                        continue
                    os.replace(tmp, ziel)
                    # stat from BEFORE reading: if something was written meanwhile,
                    # the time does not match at the next sync and it runs again
                    neu["dateien"][rel] = [kid, st.st_size, st.st_mtime_ns, modus]
        if neu == index:
            return index
        self.index_speichern(neu)
        behalten = {d[0] for d in neu["dateien"].values()}
        for d in index["dateien"].values():
            if d[0] not in behalten:
                self.klumpen(d[0]).unlink(missing_ok=True)
        return neu

    def aufraeumen(self, index):
        """Leftovers of a crash: half .neu files and orphaned chunks."""
        behalten = {d[0] for d in index["dateien"].values()}
        for p in (self.meta / "daten").glob("*/*"):
            if p.name not in behalten:
                p.unlink(missing_ok=True)


# ---- Entsperrte Tresore im Arbeitsspeicher ---------------------------------------

def ram_basis():
    """Own 0700 folder in /dev/shm (RAM, disappears on reboot).
    If it already exists, it must belong to us and must not be a link."""
    basis = Path("/dev/shm") if os.access("/dev/shm", os.W_OK) else \
        Path(os.environ.get("XDG_RUNTIME_DIR", f"/run/user/{os.getuid()}"))
    p = basis / f"a-shell-tresor-{os.getuid()}"
    try:
        os.mkdir(p, 0o700)
    except FileExistsError:
        pass
    st = os.lstat(p)
    if not stat.S_ISDIR(st.st_mode) or st.st_uid != os.getuid() or st.st_mode & 0o077:
        raise PermissionError(f"{p} is not safe")
    return p


def _lebt(pid):
    try:
        return b"tresor.py" in Path(f"/proc/{pid}/cmdline").read_bytes()
    except OSError:
        return False


def offene():
    """[{quelle, inhalt, name}] of all unlocked vaults with a running service."""
    aus = []
    try:
        basis = ram_basis()
    except OSError:
        return aus
    for d in basis.iterdir():
        try:
            info = json.loads((d / "dienst.json").read_text())
        except (OSError, ValueError):
            continue
        if _lebt(info["pid"]):
            aus.append({"quelle": info["quelle"], "inhalt": info["inhalt"], "name": info["name"]})
    return aus


def offen(ordner):
    q = str(Path(ordner).resolve())
    return next((t for t in offene() if t["quelle"] == q), None)


def belegt(pfad):
    """Programs that have files in the path open or stand in it."""
    namen = set()
    for proc in Path("/proc").iterdir():
        if not proc.name.isdigit() or int(proc.name) == os.getpid():
            continue
        try:
            ziele = [os.readlink(proc / "cwd")]
            ziele += [os.readlink(fd) for fd in (proc / "fd").iterdir()]
        except OSError:
            continue
        if any(z == pfad or z.startswith(pfad + "/") for z in ziele):
            try:
                namen.add((proc / "comm").read_text().strip())
            except OSError:
                pass
    return sorted(namen)


def dienst(ordner):
    """Started by oeffnen() with its own session: password on stdin,
    one JSON line of answer on stdout, then syncing until the lock signal."""
    def antwort(obj):
        sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
        sys.stdout.flush()

    passwort = sys.stdin.readline().rstrip("\n")
    try:
        t = Tresor(ordner)
        t.aufschliessen(passwort)
        index = t.index_laden()
    except (Falsch, OSError, ValueError) as e:
        return antwort({"ok": False, "fehler": str(e)})
    del passwort
    schon = offen(t.ordner)
    if schon:
        return antwort({"ok": True, "inhalt": schon["inhalt"]})

    heim = ram_basis() / t.id
    heim.mkdir(mode=0o700, exist_ok=True)
    inhalt = heim / t.ordner.name
    if not inhalt.exists():
        frei = shutil.disk_usage(heim).free
        if t.groesse(index) > frei * 0.9:
            return antwort({"ok": False, "fehler": "Vault is larger than the free memory"})
        try:
            t.auspacken(index, inhalt)
        except (Falsch, OSError) as e:
            shutil.rmtree(inhalt, ignore_errors=True)
            return antwort({"ok": False, "fehler": f"Decryption failed: {e}"})
    # otherwise: plain text of a crashed service - take it over, the sync
    # rettet seine Aenderungen
    t.aufraeumen(index)
    info = {"pid": os.getpid(), "quelle": str(t.ordner), "inhalt": str(inhalt), "name": t.ordner.name}
    _atomar(heim / "dienst.json", json.dumps(info).encode())
    (heim / "fehler").unlink(missing_ok=True)

    ende = threading.Event()
    for s in (signal.SIGTERM, signal.SIGHUP, signal.SIGINT):
        signal.signal(s, lambda *_: ende.set())
    antwort({"ok": True, "inhalt": str(inhalt)})
    devnull = os.open(os.devnull, os.O_RDWR)
    for fd in (0, 1):
        os.dup2(devnull, fd)

    while not ende.wait(ABGLEICH):
        try:
            index = t.abgleichen(index, str(inhalt))
        except OSError as e:
            print(f"tresor: Abgleich fehlgeschlagen: {e}", file=sys.stderr)
    try:
        t.abgleichen(index, str(inhalt))
    except OSError as e:
        # plain text stays, otherwise changes would be lost
        (heim / "fehler").write_text(str(e))
        (heim / "dienst.json").unlink(missing_ok=True)
        return
    # open read-only folders first, otherwise plain text is left behind
    os.chmod(inhalt, 0o700)
    for wurzel, ordner, _ in os.walk(inhalt):
        for o in ordner:
            p = os.path.join(wurzel, o)
            if not os.path.islink(p):
                os.chmod(p, 0o700)
    shutil.rmtree(heim)


def oeffnen(ordner, passwort):
    """Start the service and wait for its answer -> plain-text path."""
    schon = offen(ordner)
    if schon:
        return schon["inhalt"]
    # via scripts/py so the service runs in the frozen runtime
    py = Path(__file__).resolve().parent.parent / "scripts" / "py"
    p = subprocess.Popen([str(py) if py.exists() else sys.executable, os.path.abspath(__file__), "dienst", str(Path(ordner).resolve())],
                         stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                         start_new_session=True, text=True)
    p.stdin.write(passwort + "\n")
    p.stdin.close()
    zeile = p.stdout.readline()
    p.stdout.close()
    try:
        a = json.loads(zeile)
    except ValueError:
        raise OSError("Vault service crashed") from None
    if not a["ok"]:
        raise Falsch(a["fehler"])
    return a["inhalt"]


def sperren(ordner, trotzdem=False):
    """-> list of programs still working in it (then not locked)."""
    t = offen(ordner)
    if not t:
        return []
    if not trotzdem:
        wer = belegt(t["inhalt"])
        if wer:
            return wer
    heim = Path(t["inhalt"]).parent
    pid = json.loads((heim / "dienst.json").read_text())["pid"]
    os.kill(pid, signal.SIGTERM)
    # wait until the last sync is through (big files take a while)
    while _lebt(pid):
        threading.Event().wait(0.1)
    if (heim / "fehler").exists():
        raise OSError("Last sync failed, the content stays open: "
                      + (heim / "fehler").read_text())
    return []


def neu(ordner, passwort):
    if not passwort:
        raise ValueError("Leeres Passwort")
    Tresor.anlegen(ordner, passwort)


def passwort_aendern(ordner, alt, neu_pw):
    if not neu_pw:
        raise ValueError("Leeres Passwort")
    Tresor(ordner).passwort_aendern(alt, neu_pw)


# ---- Befehlszeile -------------------------------------------------------------

def _passwort(frage):
    if sys.stdin.isatty():
        return getpass.getpass(frage)
    return sys.stdin.readline().rstrip("\n")


def main(argv):
    if len(argv) < 2:
        print(__doc__.split("Aufruf:")[1].rstrip(), file=sys.stderr)
        return 2
    befehl, rest = argv[1], argv[2:]
    try:
        if befehl == "liste":
            for t in offene():
                print(f"{t['quelle']}\t{t['inhalt']}")
        elif befehl == "dienst":
            dienst(rest[0])
        elif befehl == "neu":
            pw = _passwort("Neues Passwort: ")
            if sys.stdin.isatty() and pw != _passwort("Wiederholen: "):
                raise ValueError("Passwords do not match")
            neu(rest[0], pw)
        elif befehl == "auf":
            print(oeffnen(rest[0], _passwort("Passwort: ")))
        elif befehl == "zu":
            wer = sperren(rest[0], "--trotzdem" in rest)
            if wer:
                print("Noch in Benutzung von: " + ", ".join(wer) + " (--trotzdem locks anyway)",
                      file=sys.stderr)
                return 1
        elif befehl == "passwort":
            alt = _passwort("Altes Passwort: ")
            pw = _passwort("Neues Passwort: ")
            if sys.stdin.isatty() and pw != _passwort("Wiederholen: "):
                raise ValueError("Passwords do not match")
            passwort_aendern(rest[0], alt, pw)
        else:
            raise ValueError(f"unbekannter Befehl {befehl}")
    except (Falsch, OSError, ValueError, IndexError) as e:
        print(f"tresor: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
