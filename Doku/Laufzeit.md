# Laufzeit (apokalypsenfest)

Quickshell, Qt, ICU und **Python 3.14** laufen nicht vom System, sondern aus einer
**eingefrorenen Kopie** in `~/A-Shell/laufzeit/<datum>_qs…_qt…/` (`aktuell` zeigt auf die gültige).

- Gebaut von `quickshell/scripts/laufzeit-einfrieren.py` (kopiert Programme + alle Bibliotheken,
  die nicht zum Systemkern gehören). Nur auf Wunsch neu einfrieren.
- Start über den Loader: `/usr/lib/ld-linux-x86-64.so.2 --library-path laufzeit/aktuell/lib …`
  - `scripts/qs` = Quickshell aus der Laufzeit
  - `scripts/py` = Python aus der Laufzeit (alle Skripte laufen darüber)
  - `scripts/werkzeug <name>` = eingefrorene Fremdwerkzeuge: `ffmpeg`, `ffprobe`, `grim`,
    `bsdtar`, `wl-paste` (`laufzeit-einfrieren.py --werkzeuge` fügt sie der aktuellen Laufzeit hinzu)
- Vom System bleiben nur Kernteile, die abwärtskompatibel sind: glibc, libstdc++, OpenGL/Vulkan/
  NVIDIA-Treiber, Wayland/X-Bibliotheken, PipeWire, PAM, glib/dbus, systemd.
- Wird Python/Qt/Quickshell vom System gelöscht oder aktualisiert, läuft die A-Shell unverändert weiter.

Siehe auch [[Abhängigkeiten]].
