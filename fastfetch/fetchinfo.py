#!/usr/bin/env python3
"""Info field for afetch: a few system infos, read by itself from /proc, /sys and pacman.

Returns (key, value) pairs; afetch sets the color. If a source is missing, only
its line is dropped.
"""
import os
import pwd
import re
import socket

import gpu


def _lies(pfad):
    try:
        with open(pfad) as f:
            return f.read().strip()
    except OSError:
        return ""


def _dauer(sek):
    t, sek = divmod(int(sek) + 30, 86400)
    h, sek = divmod(sek, 3600)
    teile = [f"{t} T"] if t else []
    if h:
        teile.append(f"{h} h")
    if sek // 60 or not teile:
        teile.append(f"{sek // 60} min")
    return " ".join(teile)


def _cpu():
    for zeile in _lies("/proc/cpuinfo").splitlines():
        if zeile.startswith("model name"):
            name = zeile.split(":", 1)[1]
            for weg in (" Processor", "(R)", "(TM)", " CPU", "AMD ", "Intel "):
                name = name.replace(weg, "")
            return re.sub(r" \d+-Core", "", name.split(" @")[0]).strip()
    return ""


def _ram():
    d = {}
    for zeile in _lies("/proc/meminfo").splitlines():
        k, _, v = zeile.partition(":")
        if v.split():
            d[k] = int(v.split()[0]) * 1024
    total = d.get("MemTotal", 0)
    if not total:
        return ""
    used = total - d.get("MemAvailable", d.get("MemFree", 0))
    gib = lambda b: f"{b / (1 << 30):.1f}".replace(".", ",")
    return f"{gib(used)} / {gib(total)} GiB"


def _gpu():
    try:
        return gpu.name_der_wahl().replace("NVIDIA ", "")
    except Exception:          # a broken graphics layer must never hold up the fetch
        return ""


def kopf():
    return f"{pwd.getpwuid(os.getuid()).pw_name}@{socket.gethostname()}"


def felder():
    os_name = (re.search(r'^PRETTY_NAME="?([^"\n]+)', _lies("/etc/os-release"), re.M) or [0, "Linux"])[1]
    try:
        pakete = str(len(os.listdir("/var/lib/pacman/local")) - 1)    # without ALPM_DB_VERSION
    except OSError:
        pakete = ""
    wm = "Hyprland" if os.environ.get("HYPRLAND_INSTANCE_SIGNATURE") else os.environ.get("XDG_CURRENT_DESKTOP", "")
    shell = os.path.basename(os.environ.get("SHELL") or pwd.getpwuid(os.getuid()).pw_shell or "")
    uptime = _lies("/proc/uptime").split()
    paare = [
        ("os", os_name),
        ("kernel", os.uname().release.split("-")[0]),
        ("wm", wm),
        ("shell", shell),
        ("pakete", pakete),
        ("laufzeit", _dauer(float(uptime[0])) if uptime else ""),
        ("cpu", _cpu()),
        ("gpu", _gpu()),
        ("ram", _ram()),
    ]
    return [(k, v) for k, v in paare if v]
