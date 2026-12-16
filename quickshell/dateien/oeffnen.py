#!/usr/bin/env python3
"""Open files without xdg-open - standard library only.

    mime(pfad)                 type by file extension (shared-mime-info globs2),
                               otherwise content (ELF, script, text)
    programme_fuer(mime)       passende .desktop-Programme, Standard zuerst
    standard_setzen(mime, id)  in ~/.config/mimeapps.list eintragen
    oeffnen(pfad, id=None)     start with the default or chosen program

If the system files (globs2, .desktop) are missing, a small built-in
table steps in - opening in the terminal or a folder in the file manager always works.
"""
import fnmatch
import os
import shlex
import subprocess
import sys
from pathlib import Path

HOME = Path.home()
CONFIG = Path(os.environ.get("XDG_CONFIG_HOME", HOME / ".config"))
DATEN = [Path(os.environ.get("XDG_DATA_HOME", HOME / ".local/share"))] + \
        [Path(p) for p in os.environ.get("XDG_DATA_DIRS", "/usr/local/share:/usr/share").split(":") if p]
for extra in (HOME / ".local/share/flatpak/exports/share", Path("/var/lib/flatpak/exports/share")):
    if extra not in DATEN:
        DATEN.append(extra)

EINGEBAUT = {
    "xapk": "application/x-xapk", "apks": "application/x-apks", "apkm": "application/vnd.apkm",
    "txt": "text/plain", "md": "text/markdown", "py": "text/x-python", "sh": "application/x-shellscript",
    "json": "application/json", "qml": "text/x-qml", "lua": "text/x-lua", "js": "application/javascript",
    "html": "text/html", "css": "text/css", "conf": "text/plain", "log": "text/plain",
    "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "gif": "image/gif",
    "webp": "image/webp", "svg": "image/svg+xml", "bmp": "image/bmp",
    "mp3": "audio/mpeg", "flac": "audio/flac", "ogg": "audio/ogg", "wav": "audio/x-wav", "opus": "audio/ogg",
    "mp4": "video/mp4", "mkv": "video/x-matroska", "webm": "video/webm", "mov": "video/quicktime",
    "pdf": "application/pdf", "zip": "application/zip", "rar": "application/vnd.rar",
    "7z": "application/x-7z-compressed", "tar": "application/x-tar", "gz": "application/gzip",
    "xz": "application/x-xz", "zst": "application/zstd", "iso": "application/x-cd-image",
    "jar": "application/x-java-archive", "desktop": "application/x-desktop",
    "ttf": "font/ttf", "otf": "font/otf", "doc": "application/msword",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}

_globs = None
_desktop = None


# ---- Typ erkennen -----------------------------------------------------------

def globs():
    """[(weight, pattern, mime, case-insensitive)] from all globs2, longest patterns first."""
    global _globs
    if _globs is None:
        _globs = []
        for d in DATEN:
            try:
                zeilen = (d / "mime/globs2").read_text(errors="replace").splitlines()
            except OSError:
                continue
            for z in zeilen:
                if z.startswith("#"):
                    continue
                teile = z.split(":")
                if len(teile) >= 3:
                    _globs.append((int(teile[0]), teile[2], teile[1], "cs" not in teile[3:]))
        _globs.sort(key=lambda g: (-g[0], -len(g[1])))
    return _globs


def mime(pfad, name=None):
    name = name or os.path.basename(pfad)
    klein = name.lower()
    for gewicht, muster, typ, egal in globs():
        n = klein if egal else name
        if muster.startswith("*.") and "*" not in muster[2:] and "[" not in muster:
            if n.endswith(muster[1:].lower() if egal else muster[1:]):
                return typ
        elif fnmatch.fnmatchcase(n, muster.lower() if egal else muster):
            return typ
    if "." in klein and klein.rsplit(".", 1)[1] in EINGEBAUT:
        return EINGEBAUT[klein.rsplit(".", 1)[1]]
    return inhalt(pfad)


def inhalt(pfad):
    try:
        with open(pfad, "rb") as f:
            kopf = f.read(512)
    except OSError:
        return "application/octet-stream"
    if kopf.startswith(b"\x7fELF"):
        return "application/x-executable"
    if kopf.startswith(b"#!"):
        return "application/x-shellscript" if b"sh" in kopf.split(b"\n")[0] else "text/plain"
    if kopf.startswith(b"\x89PNG"):
        return "image/png"
    if kopf.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if kopf.startswith(b"%PDF"):
        return "application/pdf"
    if not kopf or b"\0" not in kopf:
        try:
            kopf.decode("utf-8")
            return "text/plain"
        except UnicodeDecodeError as e:
            if e.start > len(kopf) - 4:
                return "text/plain"
    return "application/octet-stream"


# ---- Programme --------------------------------------------------------------

def desktop_dateien():
    """id -> {name, exec, icon, mime, terminal, pfad}; earlier folders win."""
    global _desktop
    if _desktop is not None:
        return _desktop
    _desktop = {}
    for d in DATEN:
        wurzel = d / "applications"
        if not wurzel.is_dir():
            continue
        for datei in wurzel.rglob("*.desktop"):
            did = str(datei.relative_to(wurzel)).replace("/", "-")
            if did in _desktop:
                continue
            e = desktop_lesen(datei)
            if e is not None:
                _desktop[did] = e
    return _desktop


def desktop_lesen(datei):
    werte, gruppe = {}, None
    try:
        for z in datei.read_text(errors="replace").splitlines():
            z = z.strip()
            if z.startswith("["):
                gruppe = z
            elif gruppe == "[Desktop Entry]" and "=" in z:
                k, v = z.split("=", 1)
                werte[k.strip()] = v.strip()
    except OSError:
        return None
    if werte.get("Type") != "Application" or werte.get("Hidden") == "true" or "Exec" not in werte:
        return None
    return {
        "name": werte.get("Name[de]") or werte.get("Name", datei.stem),
        "exec": werte["Exec"],
        "icon": werte.get("Icon", ""),
        "mime": [m for m in werte.get("MimeType", "").split(";") if m],
        "terminal": werte.get("Terminal") == "true",
        "anzeigen": werte.get("NoDisplay") != "true",
        "pfad": str(datei),
    }


def mimeapps():
    """(standard: mime -> [ids], dazu: mime -> [ids], entfernt: mime -> set)"""
    standard, dazu, weg = {}, {}, {}
    dateien = [CONFIG / "hyprland-mimeapps.list", CONFIG / "mimeapps.list"]
    dateien += [d / "applications/mimeapps.list" for d in DATEN]
    for datei in dateien:
        try:
            zeilen = datei.read_text(errors="replace").splitlines()
        except OSError:
            continue
        gruppe = None
        for z in zeilen:
            z = z.strip()
            if z.startswith("["):
                gruppe = z
                continue
            if "=" not in z:
                continue
            m, ids = z.split("=", 1)
            ids = [i for i in ids.split(";") if i]
            if gruppe == "[Default Applications]":
                standard.setdefault(m, []).extend(ids)
            elif gruppe == "[Added Associations]":
                dazu.setdefault(m, []).extend(ids)
            elif gruppe == "[Removed Associations]":
                weg.setdefault(m, set()).update(ids)
    return standard, dazu, weg


def elterntypen(m):
    """image/png -> [image/png, image/*]; text/* falls back to text/plain."""
    aus = [m]
    haupt = m.split("/")[0]
    if m.startswith("text/") and m != "text/plain":
        aus.append("text/plain")
    if m in ("application/x-shellscript", "application/json", "application/javascript",
             "application/x-desktop", "application/xml"):
        aus.append("text/plain")
    aus.append(haupt + "/*")
    return aus


def programme_fuer(m):
    apps = desktop_dateien()
    standard, dazu, weg = mimeapps()
    reihe = []
    for t in elterntypen(m):
        reihe += standard.get(t, [])
    for t in elterntypen(m):
        reihe += dazu.get(t, [])
    for t in elterntypen(m):
        for did, e in sorted(apps.items(), key=lambda x: x[1]["name"].lower()):
            if t in e["mime"] or (t.endswith("/*") and any(x.startswith(t[:-1]) for x in e["mime"])):
                reihe.append(did)
    gesehen, aus = set(), []
    for did in reihe:
        if did in gesehen or did not in apps or did in weg.get(m, set()):
            continue
        gesehen.add(did)
        e = apps[did]
        aus.append({"id": did, "name": e["name"], "icon": e["icon"]})
    return aus


def standard_setzen(m, did):
    datei = CONFIG / "mimeapps.list"
    try:
        zeilen = datei.read_text().splitlines()
    except OSError:
        zeilen = []
    aus, gruppe, erledigt, hat_gruppe = [], None, False, False
    for z in zeilen:
        if z.strip().startswith("["):
            if gruppe == "[Default Applications]" and not erledigt:
                # before the empty lines at the end of the group
                leer = 0
                while aus and not aus[-1].strip():
                    aus.pop()
                    leer += 1
                aus.append(f"{m}={did};")
                aus += [""] * leer
                erledigt = True
            gruppe = z.strip()
            hat_gruppe = hat_gruppe or gruppe == "[Default Applications]"
        elif gruppe == "[Default Applications]" and z.split("=", 1)[0] == m:
            continue
        aus.append(z)
    if not erledigt:
        if not hat_gruppe:
            aus.append("[Default Applications]")
        aus.append(f"{m}={did};")
    datei.write_text("\n".join(aus) + "\n")


def befehl_fuer(e, pfad):
    teile = shlex.split(e["exec"].replace("%%", "\0"))
    aus = []
    for t in teile:
        if t in ("%f", "%F", "%u", "%U"):
            aus.append(pfad)
        elif t == "%i":
            if e["icon"]:
                aus += ["--icon", e["icon"]]
        elif t == "%c":
            aus.append(e["name"])
        elif t == "%k":
            aus.append(e["pfad"])
        elif t.startswith("%") and len(t) == 2:
            continue
        else:
            aus.append(t.replace("%f", pfad).replace("%u", pfad).replace("\0", "%"))
    if not any(pfad == a or pfad in a for a in aus):
        aus.append(pfad)
    if e["terminal"]:
        aus = ["kitty", "--"] + aus
    return aus


def starten(befehl, ordner=None):
    """Start detached: own session, survives the file manager and the shell."""
    subprocess.Popen(befehl, cwd=ordner or str(HOME), start_new_session=True,
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def oeffnen(pfad, did=None):
    m = "inode/directory" if os.path.isdir(pfad) else mime(pfad)
    ordner = pfad if os.path.isdir(pfad) else os.path.dirname(pfad)
    apps = desktop_dateien()
    # a double click starts executable scripts; editing stays under "Open with"
    if did is None and m in ("application/x-shellscript", "text/x-shellscript") and os.access(pfad, os.X_OK):
        starten(["kitty", "--hold", "--", pfad], ordner)
        return
    if did is None:
        kandidaten = programme_fuer(m)
        did = kandidaten[0]["id"] if kandidaten else None
    if did and did in apps:
        starten(befehl_fuer(apps[did], pfad), ordner)
        return
    # fallback without a matching program
    if m.startswith("text/") or m in ("application/json", "application/x-shellscript"):
        starten(["kitty", "--", os.environ.get("EDITOR", "nano"), pfad], ordner)
    elif os.access(pfad, os.X_OK) and not os.path.isdir(pfad):
        starten(["kitty", "--hold", "--", pfad], ordner)
    else:
        raise LookupError(f"no program for {m}")


if __name__ == "__main__":
    # Call by hand: oeffnen.py <file> [program-id]
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    oeffnen(os.path.abspath(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else None)
