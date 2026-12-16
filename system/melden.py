#!/usr/bin/env python3
"""Benachrichtigung zeigen (Ersatz fuer notify-send), nur Standardbibliothek.

    melden.py [-u low|normal|critical] [-a absender] [-i symbol] <titel> [text]

Ruft org.freedesktop.Notifications.Notify ueber das eigene dbuslib.py auf -
denselben Aufruf, den notify-send macht. Angezeigt wird die Meldung vom
Benachrichtigungsdienst der Shell (Mitteilungen.qml).

Rueckgabe 0, wenn der Dienst die Meldung angenommen hat.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dbuslib import Bus, DBusFehler  # noqa: E402


def main():
    args = sys.argv[1:]
    dringlichkeit, absender, symbol = 1, "Quickshell", ""
    stufen = {"low": 0, "normal": 1, "critical": 2}
    while args and args[0].startswith("-") and len(args) > 1:
        schalter, wert = args[0], args[1]
        if schalter == "-u":
            dringlichkeit = stufen.get(wert, 1)
        elif schalter == "-a":
            absender = wert
        elif schalter == "-i":
            symbol = wert
        args = args[2:]
    if not args:
        print(__doc__.strip().split("\n\n")[1], file=sys.stderr)
        return 2
    titel, text = args[0], (args[1] if len(args) > 1 else "")

    bus = Bus(timeout=3)
    bus.hallo()
    bus.rufen("org.freedesktop.Notifications", "/org/freedesktop/Notifications",
              "org.freedesktop.Notifications", "Notify", "susssasa{sv}i",
              (absender, 0, symbol, titel, text, [], {"urgency": ("y", dringlichkeit)}, -1))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, ConnectionError, DBusFehler) as e:
        print("melden.py:", e, file=sys.stderr)
        sys.exit(1)
