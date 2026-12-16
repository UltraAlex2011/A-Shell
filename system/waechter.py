#!/usr/bin/env python3
"""Waechter - eigener Schutz gegen Schadsoftware, ohne root, ohne Virenscanner.

    waechter.py stuendlich     Hintertueren, getarnte Befehle, Downloads
    waechter.py taeglich       veraenderte Systemdateien, bekannte Luecken
    waechter.py bericht        alles sofort, Ergebnis auf stdout

Linux-Schadsoftware muss sich irgendwo festsetzen, um einen Neustart zu
ueberleben, oder Systemdateien veraendern. Genau diese Stellen werden
beobachtet (Merkliste in ~/.local/state/quickshell/waechter.json): jede neue
oder veraenderte Datei dort gibt eine Mitteilung - einmal, danach gilt sie
als bekannt. Die Mitteilungen landen im Verlauf der Shell.

Timer: system/waechter-stuendlich.timer, waechter-taeglich.timer (verlinken.sh).
"""
import fcntl
import hashlib
import json
import os
import shutil
import stat
import subprocess
import sys
import urllib.request

HOME = os.path.expanduser("~")
HIER = os.path.dirname(os.path.realpath(__file__))
STAND = os.path.join(os.environ.get("XDG_STATE_HOME") or os.path.join(HOME, ".local/state"),
                     "quickshell", "waechter.json")

# Wo sich Programme festsetzen, um bei jeder Anmeldung/jedem Start zu laufen
AUTOSTARTS = [
    "~/.config/autostart", "~/.config/systemd/user", "~/.local/share/systemd/user",
    "~/.config/environment.d", "~/.local/share/applications",
    "~/.bashrc", "~/.bash_profile", "~/.bash_login", "~/.profile", "~/.zshrc", "~/.zprofile",
    "~/.zshenv", "~/.config/fish/config.fish", "~/.config/fish/conf.d", "~/.xprofile",
    "~/.pam_environment", "~/.ssh/authorized_keys", "~/.ssh/rc",
    "/etc/ld.so.preload", "/etc/profile.d", "/etc/xdg/autostart", "/etc/systemd/system",
    "/etc/sudoers.d", "/etc/cron.d", "/etc/cron.hourly", "/etc/cron.daily",
    "/etc/udev/rules.d", "/etc/modules-load.d",
]
# Ordner im PATH des Nutzers, die vor den Systemordnern stehen koennen
EIGENE_PFADE = ["~/.local/bin", "~/bin"]
SYSTEM_PFADE = ["/usr/bin", "/usr/sbin", "/bin", "/sbin", "/usr/local/bin"]
# Befehle, deren Doppelgaenger Passwoerter abgreifen koennten
HEIKEL = {"sudo", "su", "doas", "passwd", "ssh", "gpg", "pkexec", "login", "polkit-agent-helper-1",
          "systemctl", "pacman", "emerge", "nixos-rebuild", "git", "bash", "sh", "zsh", "fish"}
DOWNLOADS = "~/Downloads"


def melden(titel, text, dringend="normal"):
    py = os.path.join(os.path.dirname(HIER), "quickshell", "scripts", "py")
    subprocess.run([py, os.path.join(HIER, "melden.py"), "-u", dringend,
                    "-a", "Waechter", titel, text], stderr=subprocess.DEVNULL)


def stand_lesen():
    try:
        return json.load(open(STAND))
    except (OSError, ValueError):
        return {}


def stand_schreiben(neu, alt):
    """Nur die Eintraege dieses Laufs zurueckschreiben - ein gleichzeitiger
    anderer Lauf (stuendlich/taeglich) behaelt seine."""
    geaendert = {k: v for k, v in neu.items() if alt.get(k) != v}
    jetzt = stand_lesen()
    jetzt.update(geaendert)
    with open(STAND + ".neu", "w") as f:
        json.dump(jetzt, f, indent=1)
    os.replace(STAND + ".neu", STAND)


def fingerabdruck(pfad):
    """Symlink -> target, file -> SHA-256 (first 4 MB are enough), otherwise None."""
    try:
        if os.path.islink(pfad):
            return "link:" + os.readlink(pfad)
        st = os.stat(pfad)
        if not stat.S_ISREG(st.st_mode):
            return None
        h = hashlib.sha256()
        with open(pfad, "rb") as f:
            h.update(f.read(4 << 20))
        return h.hexdigest()
    except OSError:
        # Nicht lesbar (z. B. sudoers.d): dann wenigstens Groesse und Zeit
        try:
            st = os.lstat(pfad)
            return f"meta:{st.st_size}:{int(st.st_mtime)}"
        except OSError:
            return None


def dateien_unter(pfad, tiefe=3):
    pfad = os.path.expanduser(pfad)
    if os.path.isfile(pfad) or os.path.islink(pfad):
        yield pfad
        return
    if not os.path.isdir(pfad):
        return
    basis = pfad.count(os.sep)
    for wurzel, ordner, dateien in os.walk(pfad, followlinks=False):
        if wurzel.count(os.sep) - basis >= tiefe:
            ordner[:] = []
        for d in ordner[:]:
            if os.path.islink(os.path.join(wurzel, d)):
                dateien.append(d)
                ordner.remove(d)
        for d in dateien:
            yield os.path.join(wurzel, d)


def crontab():
    try:
        r = subprocess.run(["crontab", "-l"], capture_output=True, text=True, timeout=5)
        return r.stdout if r.returncode == 0 else ""
    except (OSError, subprocess.TimeoutExpired):
        return ""


# ---- Stuendlich --------------------------------------------------------------
def autostarts(alt, neu, funde):
    bekannt = alt.get("autostarts")
    aktuell = {}
    for ort in AUTOSTARTS:
        for p in dateien_unter(ort):
            fa = fingerabdruck(p)
            if fa:
                aktuell[p] = fa
    tab = crontab()
    if tab:
        aktuell["crontab"] = hashlib.sha256(tab.encode()).hexdigest()
    neu["autostarts"] = aktuell
    if bekannt is None:        # erster Lauf: alles gilt als bekannt
        return
    for p, fa in aktuell.items():
        if p not in bekannt:
            funde.append(("hoch" if p.startswith("/etc") or "ld.so.preload" in p else "mittel",
                          "Neuer Autostart", p.replace(HOME, "~")))
        elif bekannt[p] != fa:
            funde.append(("mittel", "Autostart geaendert", p.replace(HOME, "~")))


def doppelgaenger(funde):
    """A 'sudo' in ~/.local/bin comes before /usr/bin in PATH and would get the password."""
    for ort in EIGENE_PFADE:
        ort = os.path.expanduser(ort)
        if not os.path.isdir(ort):
            continue
        for name in os.listdir(ort):
            p = os.path.join(ort, name)
            if not os.access(p, os.X_OK) or os.path.isdir(p):
                continue
            if any(os.path.exists(os.path.join(s, name)) for s in SYSTEM_PFADE):
                stufe = "hoch" if name in HEIKEL else "niedrig"
                funde.append((stufe, "Befehl ueberdeckt Systembefehl", p.replace(HOME, "~")))


def downloads(alt, neu, funde):
    ort = os.path.expanduser(DOWNLOADS)
    bekannt = set(alt.get("downloads", []))
    aktuell = []
    if os.path.isdir(ort):
        for name in os.listdir(ort):
            p = os.path.join(ort, name)
            if not os.path.isfile(p):
                continue
            ausfuehrbar = os.access(p, os.X_OK) or name.lower().endswith((".sh", ".appimage", ".desktop", ".run", ".bin"))
            try:
                with open(p, "rb") as f:
                    ausfuehrbar = ausfuehrbar or f.read(4) == b"\x7fELF"
            except OSError:
                pass
            if ausfuehrbar:
                aktuell.append(p)
                if "downloads" in alt and p not in bekannt:
                    funde.append(("niedrig", "Executable download - check it first, then run it", name))
    neu["downloads"] = aktuell


# ---- Taeglich ---------------------------------------------------------------------
def distro():
    try:
        d = dict(l.strip().split("=", 1) for l in open("/etc/os-release") if "=" in l)
    except OSError:
        return ""
    for x in (d.get("ID", "") + " " + d.get("ID_LIKE", "")).replace('"', "").split():
        if x in ("arch", "gentoo", "nixos"):
            return x
    return ""


def systemdateien(funde):
    """Von Paketen installierte Programme und Bibliotheken, deren Inhalt nicht
    mehr zur Paketliste passt - so sieht ein eingenistetes Rootkit aus."""
    d = distro()
    if d == "arch" and shutil.which("pacman"):
        r = subprocess.run(["nice", "-n19", "ionice", "-c3", "pacman", "-Qkk"],
                           capture_output=True, text=True)
        for z in (r.stdout + r.stderr).splitlines():
            # "warning: paket: /usr/bin/x (SHA256 checksum mismatch)"
            if "checksum mismatch" in z and any(o in z for o in ("/usr/bin/", "/usr/lib/", "/usr/sbin/")):
                funde.append(("hoch", "Systemdatei veraendert", z.split(": ", 2)[-1]))
    elif d == "gentoo" and shutil.which("qcheck"):
        r = subprocess.run(["nice", "-n19", "qcheck", "-B", "--skip-protected"], capture_output=True, text=True)
        for z in r.stdout.splitlines():
            if z.strip():
                funde.append(("hoch", "Package with modified files", z.strip()))
    # NixOS: /nix/store ist schreibgeschuetzt eingehaengt, das prueft der Kernel


def vercmp(a, b):
    r = subprocess.run(["vercmp", a, b], capture_output=True, text=True)
    return int(r.stdout.strip() or 0)


def luecken(funde):
    d = distro()
    if d == "arch" and shutil.which("pacman"):
        # Eigener Nachbau von arch-audit: Sicherheitsdatenbank von Arch
        # gegen die installierten Versionen
        try:
            with urllib.request.urlopen("https://security.archlinux.org/issues/all.json", timeout=20) as a:
                meldungen = json.load(a)
        except (OSError, ValueError):
            return
        r = subprocess.run(["pacman", "-Q"], capture_output=True, text=True)
        installiert = dict(z.split(" ", 1) for z in r.stdout.splitlines() if " " in z)
        betroffen = {}
        for m in meldungen:
            if m.get("status") not in ("Vulnerable", "Fixed", "Testing"):
                continue
            for p in m.get("packages", []):
                v = installiert.get(p)
                if not v or vercmp(v, m.get("affected", "")) < 0:
                    continue
                behoben = m.get("fixed")
                if behoben and vercmp(v, behoben) >= 0:
                    continue
                stufe = m.get("severity", "")
                alt = betroffen.get(p)
                if not alt or (stufe in ("Critical", "High") and alt[0] not in ("Critical", "High")):
                    betroffen[p] = (stufe, bool(behoben))
        if betroffen:
            mit = sorted(p for p, (s, b) in betroffen.items() if b)
            # Ohne Korrektur gibt es bei Arch immer ein paar alte, leichte
            # Meldungen - gemeldet werden davon nur die schweren
            ohne = sorted(p for p, (s, b) in betroffen.items() if not b and s in ("Critical", "High"))
            schwer = [p for p, (s, b) in betroffen.items() if s in ("Critical", "High")]
            if mit:
                funde.append(("hoch" if any(p in schwer for p in mit) else "mittel",
                              f"{len(mit)} packages with a security hole - an update fixes them (pacman -Syu)",
                              ", ".join(mit[:12]) + (" ..." if len(mit) > 12 else "")))
            if ohne:
                funde.append(("mittel", f"{len(ohne)} packages with a serious hole, no fix yet",
                              ", ".join(ohne[:12]) + (" ..." if len(ohne) > 12 else "")))
    elif d == "gentoo" and shutil.which("glsa-check"):
        r = subprocess.run(["glsa-check", "-t", "all"], capture_output=True, text=True)
        ids = [z.strip() for z in r.stdout.splitlines() if z.strip()]
        if ids:
            funde.append(("hoch", f"{len(ids)} Gentoo-Sicherheitsmeldungen betreffen dieses System",
                          " ".join(ids[:10]) + " - glsa-check -p all"))


# ---- Ablauf --------------------------------------------------------------------
STUFEN = {"hoch": "critical", "mittel": "normal", "niedrig": "low"}


def main():
    art = sys.argv[1:2]
    if art not in (["stuendlich"], ["taeglich"], ["bericht"]):
        print(__doc__.strip())
        return 2
    # Ein Lauf nach dem anderen
    os.makedirs(os.path.dirname(STAND), exist_ok=True)
    sperre = open(STAND + ".lock", "w")
    fcntl.flock(sperre, fcntl.LOCK_EX)
    alt = stand_lesen()
    neu = dict(alt)
    funde = []
    if art[0] in ("stuendlich", "bericht"):
        autostarts(alt, neu, funde)
        doppelgaenger(funde)
        downloads(alt, neu, funde)
    if art[0] in ("taeglich", "bericht"):
        systemdateien(funde)
        luecken(funde)
    # Was schon gemeldet und noch da ist, nicht jedes Mal wiederholen
    schluessel = "gemeldet_" + art[0]
    gemeldet = set(alt.get(schluessel, []))
    neue = [f for f in funde if "|".join(f[1:]) not in gemeldet]
    neu[schluessel] = sorted("|".join(f[1:]) for f in funde)
    stand_schreiben(neu, alt)
    if art[0] == "bericht":
        for s, t, d in funde:
            print(f"[{s}] {t}: {d}")
        if not funde:
            print("Nichts Auffaelliges.")
        return 0
    for s, t, d in neue[:8]:
        melden(t, d, STUFEN[s])
    if len(neue) > 8:
        melden("Waechter", f"{len(neue) - 8} more findings - waechter.py bericht", "normal")
    return 0


if __name__ == "__main__":
    sys.exit(main())
