#!/usr/bin/env python3
"""Macht den USB-Stick zur Installationsquelle der A-Shell.

    stick.py <ordner>     nach <ordner>/A-Shell und <ordner>/A-Shell-Backup/CodeHub
    stick.py --auto       Stick aus system/stick.conf suchen, einhaengen,
                          abgleichen, wieder aushaengen (udev beim Einstecken)
    stick.py --still      A-Shell + Code Hub ohne Meldung; steckt der Stick nicht,
                          passiert nichts, ist er nicht eingehaengt, wird er kurz
                          eingehaengt (Timer codehub-stick.timer, alle 10 Minuten)

Auf dem Stick liegt danach dasselbe wie auf GitHub: alle Dateien, die Git
verfolgt (auch die Musik), plus die Git-Geschichte (.git) - der Stick ist
ein vollstaendiger Klon. Was Git ignoriert (Laufzeit, Zustand), fehlt auch
hier; install.sh kommt ohne Laufzeit aus. Der Stick ist einfach aktuell.
Der Vault des Code Hub (~/CodeHub) kommt dagegen *vollstaendig* nach
A-Shell-Backup/CodeHub/:
auch was Git dort ignoriert, vor allem 05_Spiele/ (Spiel-Bauten, die nie auf
GitHub sollen). Nur der lokale Index .hub/ und Sperr-/Journaldateien bleiben weg.
./install.sh vom Stick richtet alles auf Arch, Gentoo oder NixOS ein.

Abgleich wie rsync (eigener Nachbau, nur stdlib): Groesse + Aenderungszeit,
Symlinks bleiben Symlinks, im Ziel Ueberzaehliges verschwindet.
"""
import fcntl
import os
import pwd
import shutil
import stat
import subprocess
import sys
import time

QUELLE = os.path.dirname(os.path.abspath(__file__))
# Vault des Code Hub kommt vollstaendig mit auf den Stick (vault_spiegeln)
VAULT = os.path.expanduser("~/CodeHub")
# Sperre ausserhalb des Sticks, damit dort nichts Fremdes liegt
SPERRE = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "a-shell-stick.lock")
SYSTEM = os.path.join(QUELLE, "system")
PY = os.path.join(QUELLE, "quickshell", "scripts", "py")
# Vom Vault bleibt nur weg, was der Hub jederzeit neu baut oder gerade sperrt
VAULT_OHNE_ORDNER = {".hub", ".trash"}
VAULT_OHNE_ENDUNG = (".lock", "-wal", "-shm")
# Fehler des stillen Abgleichs nur einmal je Sitzung melden
FEHLER_GEMELDET = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "codehub-stick.fehler")


def verfolgt(quelle=QUELLE):
    """Files tracked by Git (as on GitHub), and their folders."""
    aus = subprocess.run(["git", "-C", quelle, "ls-files", "-z"], capture_output=True, check=True).stdout
    dateien = set(os.fsdecode(p) for p in aus.split(b"\0") if p)
    ordner = {"."}
    for d in dateien:
        while (d := os.path.dirname(d)):
            ordner.add(d)
    return dateien, ordner


def abgleichen(ziel, quelle=QUELLE, alles=False):
    """Ziel auf den Stand der Quelle bringen: nur Git-Dateien + .git, oder (alles=True)
    den ganzen Ordner ausser VAULT_OHNE_*."""
    os.makedirs(ziel, exist_ok=True)
    dateien, ordner = (set(), set()) if alles else verfolgt(quelle)
    sperre = open(SPERRE, "w")
    try:
        fcntl.flock(sperre, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        raise RuntimeError("A sync to this stick is already running.")
    t0, kopiert, geloescht, bytes_ = time.time(), 0, 0, 0
    for wurzel, dirs, files in os.walk(quelle):
        rel = os.path.relpath(wurzel, quelle)
        in_git = rel == ".git" or rel.startswith(".git" + os.sep)
        if alles:
            dirs[:] = [d for d in dirs if not (rel == "." and d in VAULT_OHNE_ORDNER)]
            if rel == ".":  # nur die Sperr-/Journaldateien des Hubs selbst
                files[:] = [f for f in files if not f.endswith(VAULT_OHNE_ENDUNG)]
        else:  # .git ganz, sonst nur Ordner mit verfolgten Dateien
            dirs[:] = [d for d in dirs if in_git or os.path.normpath(os.path.join(rel, d)) in ordner
                       or (rel == "." and d == ".git")]
        zw = os.path.normpath(os.path.join(ziel, rel))
        os.makedirs(zw, exist_ok=True)
        # Symlink-Ordner als Link, nicht betreten
        for d in list(dirs):
            if os.path.islink(os.path.join(wurzel, d)):
                dirs.remove(d)
                files.append(d)
        vorhanden = set(os.listdir(zw))
        for name in files:
            if not alles and not in_git and os.path.normpath(os.path.join(rel, name)) not in dateien:
                continue
            q, z = os.path.join(wurzel, name), os.path.join(zw, name)
            vorhanden.discard(name)
            st = os.lstat(q)
            if stat.S_ISLNK(st.st_mode):
                link = os.readlink(q)
                if not os.path.islink(z) or os.readlink(z) != link:
                    if os.path.lexists(z):
                        shutil.rmtree(z) if os.path.isdir(z) and not os.path.islink(z) else os.remove(z)
                    os.symlink(link, z)
                continue
            try:
                zs = os.lstat(z)
                if zs.st_size == st.st_size and int(zs.st_mtime) == int(st.st_mtime):
                    continue
                os.remove(z)
            except FileNotFoundError:
                pass
            shutil.copy2(q, z)
            kopiert += 1
            bytes_ += st.st_size
        for d in dirs:
            vorhanden.discard(d)
        for rest in vorhanden:      # im Ziel zu viel
            p = os.path.join(zw, rest)
            shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.remove(p)
            geloescht += 1
    os.sync()
    stand = subprocess.run(["git", "-C", quelle, "log", "-1", "--format=%h"], capture_output=True, text=True).stdout.strip()
    return f"State {stand}: {kopiert} files ({bytes_ / 1e6:.0f} MB) new, {geloescht} removed, {time.time() - t0:.0f} s"


def vault_spiegeln(punkt):
    """Vault des Code Hub nach <punkt>/A-Shell-Backup/CodeHub. Der Ordner gehoert dem
    Nutzer (die Stick-Wurzel root), so braucht es kein sudo."""
    if not os.path.isdir(VAULT):
        return ""
    ziel = os.path.join(punkt, "A-Shell-Backup", "CodeHub")
    try:
        os.makedirs(ziel, exist_ok=True)
    except PermissionError:
        raise RuntimeError(f"No write permission for {ziel} - run once: "
                           f"sudo install -d -o {pwd.getpwuid(os.getuid()).pw_name} '{os.path.dirname(ziel)}'")
    return " · Code Hub: " + abgleichen(ziel, VAULT, alles=True)


# ---- Stick finden und einhaengen (UDisks2, eigener D-Bus-Client) -----------
def stick_uuid():
    for zeile in open(os.path.join(QUELLE, "system", "stick.conf")):
        if zeile.startswith("UUID="):
            return zeile.split("=", 1)[1].strip()
    raise RuntimeError("system/stick.conf: no UUID")


def eingehaengt(geraet):
    echt = os.path.realpath(geraet)
    for zeile in open("/proc/mounts"):
        g, punkt = zeile.split()[:2]
        if os.path.realpath(g) == echt:
            return punkt.replace("\\040", " ")
    return None


def udisks(geraet, methode):
    sys.path.insert(0, SYSTEM)
    from dbuslib import Bus
    bus = Bus(system=True, timeout=60)
    bus.hallo()
    obj = "/org/freedesktop/UDisks2/block_devices/" + os.path.basename(os.path.realpath(geraet))
    werte = bus.rufen("org.freedesktop.UDisks2", obj, "org.freedesktop.UDisks2.Filesystem",
                      methode, "a{sv}", ({},))
    return werte[0] if werte else ""


def melden(titel, text, dringend="normal"):
    subprocess.run([PY, os.path.join(SYSTEM, "melden.py"),
                    "-u", dringend, titel, text], stderr=subprocess.DEVNULL)


def auto():
    geraet = "/dev/disk/by-uuid/" + stick_uuid()
    # udev meldet das Geraet, bevor alles bereit ist
    for _ in range(20):
        if os.path.exists(geraet):
            break
        time.sleep(0.5)
    else:
        return 0
    punkt = eingehaengt(geraet)
    selbst = punkt is None
    try:
        if selbst:
            punkt = udisks(geraet, "Mount")
        ziel = os.path.join(punkt, "A-Shell")
        # ext4-Sticks gehoeren oft root: den Ordner einmal mit sudo anlegen
        if not os.path.isdir(ziel) and not os.access(punkt, os.W_OK):
            raise RuntimeError(f"No write permission on the stick. Run once: "
                               f"sudo install -d -o {pwd.getpwuid(os.getuid()).pw_name} '{ziel}'")
        melden("Stick", "Putting A-Shell on the stick ...", "low")
        bericht = abgleichen(ziel) + vault_spiegeln(punkt)
        if selbst:
            udisks(geraet, "Unmount")
        melden("Stick aktuell", bericht + (" - can be removed." if selbst else ""))
        return 0
    except Exception as e:
        melden("Stick not synced", str(e), "critical")
        return 1


def still():
    """Im Hintergrund: Stick da -> A-Shell + Code Hub abgleichen, Zustand wie vorgefunden lassen.
    Sonst bliebe die A-Shell auf einem dauerhaft steckenden Stick beim Stand des Einsteckens."""
    geraet = "/dev/disk/by-uuid/" + stick_uuid()
    if not os.path.exists(geraet):
        return 0
    punkt = eingehaengt(geraet)
    selbst = punkt is None
    try:
        if selbst:
            punkt = udisks(geraet, "Mount")
        try:
            print(abgleichen(os.path.join(punkt, "A-Shell")) + vault_spiegeln(punkt))
        finally:
            if selbst:
                udisks(geraet, "Unmount")
        if os.path.exists(FEHLER_GEMELDET):
            os.remove(FEHLER_GEMELDET)
        return 0
    except Exception as e:
        print(e, file=sys.stderr)
        if not os.path.exists(FEHLER_GEMELDET):
            open(FEHLER_GEMELDET, "w").close()
            melden("Code Hub not on the stick", str(e), "critical")
        return 1


def main():
    if sys.argv[1:] == ["--auto"]:
        return auto()
    if sys.argv[1:] == ["--still"]:
        return still()
    if len(sys.argv) != 2:
        print(__doc__.strip()); return 2
    print(abgleichen(os.path.join(os.path.abspath(sys.argv[1]), "A-Shell")) + vault_spiegeln(os.path.abspath(sys.argv[1])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
