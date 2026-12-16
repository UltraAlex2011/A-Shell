#!/usr/bin/env python3
"""Friert Quickshell + Qt in einen eigenen Ordner ein ("Laufzeit").

Die Shell laeuft danach aus diesem Ordner, nicht mehr aus /usr. Ein
`pacman -Syu`, das Quickshell oder Qt aendert (neue Version, andere
Sprache, entfernte Funktion, neue ICU ...), beruehrt sie dann nicht mehr.
Neu eingefroren wird nur, wenn DU es willst:

    scripts/laufzeit-einfrieren.py          # neue Laufzeit aus dem System
    scripts/laufzeit-einfrieren.py --liste  # vorhandene Laufzeiten
    scripts/laufzeit-einfrieren.py --nicht-aktivieren  # bauen, nicht benutzen

Was eingefroren wird: das quickshell-Programm, alle Qt-Bibliotheken,
QML-Module und Qt-Plugins und alles, was die brauchen (ICU, harfbuzz,
cpptrace ...) - und Python samt Standardbibliothek (python/), denn alle
Hilfsskripte der Shell laufen damit (scripts/py startet es).

Was bewusst vom System kommt - Dinge, die zum Grafiktreiber, zum Kernel
bzw. zur Sitzung gehoeren und deren Schnittstellen seit Jahrzehnten
rueckwaertskompatibel sind: glibc, libstdc++, OpenGL/EGL/GBM/DRM (Treiber),
Wayland-Client, X11/xcb, xkbcommon, PipeWire, PAM, glib, dbus, systemd
und alles, was diese Bibliotheken selbst wieder brauchen. Eine zweite,
aeltere Kopie davon im selben Prozess wie der Treiber waere gefaehrlicher
als die Systemversion.

Gestartet wird ueber den System-Loader mit --library-path (siehe
quickshell.sh). Das gilt nur fuer den Shell-Prozess selbst: Programme, die
die Shell startet, sehen die eingefrorenen Bibliotheken nicht.

Ablage: ~/.local/share/quickshell-laufzeit/<name>/, "aktuell" zeigt auf
die benutzte. Die letzten drei bleiben liegen (Zurueck: Link umbiegen).
"""
import os
import re
import shutil
import subprocess
import sys
import time

BASIS = os.path.expanduser("~/.local/share/quickshell-laufzeit")
QT = "/usr/lib/qt6"
PAKETE = ["quickshell", "qt6-base", "qt6-declarative", "qt6-svg",
          "qt6-wayland", "qt6-imageformats"]
BEHALTEN = 3

# Plugins, die die Shell nie braucht, aber riesige Abhaengigkeiten
# mitbringen wuerden (GTK, Datenbanken, Drucken, X11-Plattform ...).
PLUGIN_WEG = re.compile(
    r"/plugins/(platformthemes/libqgtk3|sqldrivers|printsupport|"
    r"platforms/lib(qxcb|qeglfs|qlinuxfb|qvnc|qvkkhrdisplay)|"
    r"xcbglintegrations|egldeviceintegrations)")

# Kern-/Treiberbibliotheken: kommen vom System (Begruendung oben). Nur
# Bibliotheken, deren soname sich seit Jahren nicht aendert - alles mit
# haeufigen Versionsspruengen (ICU, freetype, cpptrace ...) wird
# eingefroren. Unterschiedliche sonames (libicuuc.so.78 vs .79) koennen
# ohne Konflikt nebeneinander im Prozess liegen.
SYSTEM = re.compile(
    r"^(ld-linux.*|libc|libm|libdl|libpthread|librt|libresolv|libutil|"
    r"libanl|libmvec|libstdc\+\+|libgcc_s|libgomp|libatomic|"
    r"libGL.*|libEGL.*|libOpenGL|libGLX.*|libGLdispatch|libgbm|libdrm.*|"
    r"libnvidia.*|libvulkan|libwayland-.*|libX.*|libxcb.*|libxkbcommon.*|"
    r"libpipewire-.*|libpam.*|libglib-.*|libgobject-.*|libgio-.*|"
    r"libgmodule-.*|libgthread-.*|libdbus-.*|libsystemd|libudev|"
    # gemeinsame Grundlagen der obigen:
    r"libffi|libexpat|libz|libzstd|liblzma|libbz2|libpcre2-.*|libmount|"
    r"libblkid|libuuid|libcap.*|libaudit|libselinux)\.so")


def sh(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout


def ldd(pfad):
    """soname -> path of all dependencies (as the system resolves them)."""
    aus = {}
    for zeile in sh("ldd", pfad).splitlines():
        m = re.match(r"\s*(\S+) => (/\S+)", zeile)
        if m:
            aus[os.path.basename(m.group(1))] = m.group(2)
    return aus


def paketdateien():
    dateien = []
    da = [p for p in PAKETE if subprocess.run(
        ["pacman", "-Q", p], capture_output=True).returncode == 0]
    for zeile in sh("pacman", "-Ql", *da).splitlines():
        pfad = zeile.split(" ", 1)[1]
        if os.path.isfile(pfad) and not os.path.islink(pfad) \
                and (pfad.startswith(QT + "/qml/") or pfad.startswith(QT + "/plugins/")) \
                and not PLUGIN_WEG.search(pfad):
            dateien.append(pfad)
    return da, dateien


def liste():
    if not os.path.isdir(BASIS):
        print("No runtime yet.")
        return
    aktuell = os.path.realpath(os.path.join(BASIS, "aktuell"))
    for name in sorted(os.listdir(BASIS)):
        p = os.path.join(BASIS, name)
        if name == "aktuell" or not os.path.isdir(p):
            continue
        info = open(os.path.join(p, "VERSIONEN")).read().split("\n")[0] \
            if os.path.exists(os.path.join(p, "VERSIONEN")) else ""
        print(("* " if p == aktuell else "  ") + name, "-", info)


# Fremde Programme, die sich nicht sinnvoll selbst bauen lassen (Audio-
# Dekoder, Bildschirmpixel, rar/7z, Zwischenablage) - eingefroren wie Qt,
# damit ein Update oder Deinstallieren sie nicht wegnimmt. Aufruf ueber
# scripts/werkzeug <name>.
WERKZEUGE = ["ffmpeg", "ffprobe", "grim", "bsdtar", "wl-paste", "wl-copy"]


def werkzeuge_einfrieren(ziel):
    """Tools + their libraries to ziel/bin, ziel/lib (without the system)."""
    kopiert = []
    for name in WERKZEUGE:
        quelle = shutil.which(name)
        if not quelle:
            print("not installed, skipped:", name)
            continue
        z = os.path.join(ziel, "bin", name)
        shutil.copy2(os.path.realpath(quelle), z)
        for soname, pfad in ldd(z).items():
            if SYSTEM.match(soname):
                continue
            libz = os.path.join(ziel, "lib", soname)
            if not os.path.exists(libz):
                shutil.copy2(os.path.realpath(pfad), libz)
                kopiert.append(soname)
    # alles aufloesbar?
    for name in WERKZEUGE:
        z = os.path.join(ziel, "bin", name)
        if os.path.exists(z):
            r = subprocess.run(["/usr/lib/ld-linux-x86-64.so.2", "--library-path", ziel + "/lib", "--list", z],
                               capture_output=True, text=True).stdout
            if "not found" in r:
                print("Nicht aufloesbar in", name, [l for l in r.splitlines() if "not found" in l])
                sys.exit(1)
    return kopiert


def main():
    if "--liste" in sys.argv:
        liste()
        return
    if "--werkzeuge" in sys.argv:
        ziel = os.path.realpath(os.path.join(BASIS, "aktuell"))
        neu = werkzeuge_einfrieren(ziel)
        with open(ziel + "/VERSIONEN", "a") as f:
            f.write("\nWerkzeuge: " + " ".join(WERKZEUGE) + " (+" + str(len(neu)) + " Bibliotheken)\n")
        print("Werkzeuge eingefroren:", ", ".join(WERKZEUGE), f"({len(neu)} new libraries)")
        return

    pakete, dateien = paketdateien()
    versionen = sh("pacman", "-Q", *pakete).strip()
    qs_ver = re.search(r"quickshell (\S+)", versionen).group(1)
    qt_ver = re.search(r"qt6-base (\S+)", versionen).group(1)
    name = time.strftime("%Y-%m-%d_%H%M") + f"_qs{qs_ver}_qt{qt_ver}"
    ziel = os.path.join(BASIS, name)
    tmp = ziel + ".neu"
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp + "/bin")
    os.makedirs(tmp + "/lib")

    # Programm + Qt-Module/Plugins, Pfade wie unter /usr (lib/qt6/...).
    shutil.copy2("/usr/bin/quickshell", tmp + "/bin/quickshell")
    for pfad in dateien:
        z = tmp + "/lib/qt6/" + os.path.relpath(pfad, QT)
        os.makedirs(os.path.dirname(z), exist_ok=True)
        shutil.copy2(pfad, z)

    # Python: Interpreter + Standardbibliothek (ohne Tests, IDLE, Tk ...).
    # Python findet seine Bibliothek relativ zum Programm (python/lib/...).
    py = os.path.basename(os.path.realpath("/usr/bin/python3"))   # python3.14
    os.makedirs(tmp + "/python/bin")
    os.makedirs(tmp + "/python/lib")
    shutil.copy2("/usr/bin/" + py, tmp + "/python/bin/python3")
    shutil.copytree("/usr/lib/" + py, tmp + "/python/lib/" + py, symlinks=True,
                    ignore=shutil.ignore_patterns(
                        "site-packages", "test", "tests", "idlelib", "tkinter",
                        "turtledemo", "ensurepip", "__pycache__", "_tkinter*"))
    py_elfs = [tmp + "/python/bin/python3"] + [
        os.path.join(tmp, "python/lib", py, "lib-dynload", n)
        for n in os.listdir(os.path.join(tmp, "python/lib", py, "lib-dynload"))
        if n.endswith(".so")]
    py_ver = sh("/usr/bin/python3", "--version").split()[-1]

    # Alle Bibliotheken, die Programm, Plugins und Python brauchen - ausser System.
    elfs = [tmp + "/bin/quickshell"] + [
        tmp + "/lib/qt6/" + os.path.relpath(p, QT) for p in dateien
        if p.endswith(".so") or ".so." in p] + py_elfs
    kopiert, vom_system = {}, set()
    for elf in elfs:
        for soname, quelle in ldd(elf).items():
            if SYSTEM.match(soname):
                vom_system.add(soname)
            elif soname not in kopiert and not quelle.startswith(tmp):
                shutil.copy2(os.path.realpath(quelle), tmp + "/lib/" + soname)
                kopiert[soname] = quelle

    werkzeuge_einfrieren(tmp)

    # Sicherheitscheck: jede Abhaengigkeit ist aufloesbar.
    fehlt = [z for e in elfs for z in sh("ldd", e).splitlines() if "not found" in z]
    if fehlt:
        print("Nicht aufloesbar:", *sorted(set(fehlt)), sep="\n  ")
        sys.exit(1)

    with open(tmp + "/VERSIONEN", "w") as f:
        f.write(versionen.replace("\n", ", ") + f", python {py_ver}\n\n")
        f.write("Eingefroren (lib/): " + " ".join(sorted(kopiert)) + "\n\n")
        f.write("Vom System: " + " ".join(sorted(vom_system)) + "\n")

    os.rename(tmp, ziel)
    groesse = sh("du", "-sh", ziel).split()[0]
    print(f"Laufzeit {name} ({groesse}, {len(kopiert)} Bibliotheken eingefroren, "
          f"{len(vom_system)} from the system)")

    if "--nicht-aktivieren" not in sys.argv:
        link = os.path.join(BASIS, "aktuell")
        tmp_link = link + ".neu"
        if os.path.lexists(tmp_link):
            os.remove(tmp_link)
        os.symlink(name, tmp_link)
        os.replace(tmp_link, link)
        print("Active. Takes effect at the next shell start (scripts/neustart.sh).")

    # Alte Laufzeiten aufraeumen, die aktuelle bleibt immer.
    aktuell = os.path.realpath(os.path.join(BASIS, "aktuell"))
    alle = sorted(n for n in os.listdir(BASIS)
                  if os.path.isdir(os.path.join(BASIS, n)) and n != "aktuell"
                  and not n.endswith(".neu"))
    for n in alle[:-BEHALTEN]:
        if os.path.join(BASIS, n) != aktuell:
            shutil.rmtree(os.path.join(BASIS, n))


if __name__ == "__main__":
    main()
