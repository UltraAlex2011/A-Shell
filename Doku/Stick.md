# Stick

Der USB-Stick „Alles“ (bis 30.09.2026 „SHARE“, „Code&Backup“ war geplant, wurde nie geschrieben; 233 GB, ext4, UUID in `system/stick.conf`) ist **kein Backup**, sondern eine
**Installationsquelle**: darauf liegt `A-Shell/` – **genau das, was auf GitHub liegt**: alle von Git
verfolgten Dateien plus `.git` mit der ganzen Geschichte, also ein vollständiger
Klon. Was Git ignoriert (`laufzeit/`, `zustand/`), fehlt; `install.sh` kommt ohne Laufzeit aus (Wunsch 2026-09-24). Am anderen Rechner: `./install.sh` → [[Kompositoren und Installation]].

- **Automatisch beim Einstecken:** udev-Regel `/etc/udev/rules.d/90-a-shell-stick.rules` (legt
  `sudo system/stick-einrichten.sh` an) startet den Nutzerdienst `a-shell-stick.service` →
  `stick.py --auto`: Stick über UDisks2 einhängen (eigener D-Bus-Client `dbuslib.py`), abgleichen,
  wieder aushängen, Meldung „Stick aktuell … kann ab“.
- **Code Hub, vollständig:** `A-Shell-Backup/CodeHub/` bekommt den ganzen Vault `~/CodeHub` – auch
  was Git dort ignoriert, vor allem `05_Spiele/` (Spiel-Bauten wie Terraria-Bau und MC-Bau: nur
  Code Hub + Stick, **nie GitHub**). Weg bleiben nur der lokale Index `.hub/`, `.trash/` und die
  Sperr-/Journaldateien des Hubs. Ziel liegt unter `A-Shell-Backup/`, weil der Ordner dem Nutzer
  gehört – die Stick-Wurzel gehört root (bis 09.10.2026 sollte er nach `CodeHub/` an die Wurzel und
  kam deshalb nie an).
- **A-Shell + Code Hub, regelmäßig:** `codehub-stick.timer` (3 min nach Anmeldung, dann alle 10 min) →
  `stick.py --still`: Stick nicht da → nichts; sonst (nötigenfalls selbst einhängen) abgleichen, Zustand
  wie vorgefunden lassen. Still; ein Fehler meldet sich einmal je Sitzung. Bis 17.10.2026 nur der Code
  Hub – die A-Shell blieb auf einem dauerhaft steckenden Stick beim Stand des Einsteckens.
- **Eigene Programme:** `werkstatt.py sichern` hängt den Stick ebenso selbst ein und danach wieder aus.
- **Von Hand:** `~/A-Shell/stick.py <eingehängter Ordner>`.
- Abgleich wie rsync (eigener Nachbau): Größe + Zeit, Symlinks bleiben Symlinks, Überzähliges geht.
  Die Meldung nennt den Commit-Stand; auf dem Stick zeigt `git log` dasselbe wie GitHub.
- Erste Einrichtung: Die Wurzel eines ext4-Sticks gehört root (dann lässt sich darin nichts löschen) –
  einmal `sudo ~/A-Shell/system/laufwerkname.py /dev/sdX2 "Alles" $USER`: Name setzen und Wurzel
  übernehmen. Das Skript benennt auch FAT32-Sticks um (selbst geschrieben, ohne dosfstools).
- **Git** bleibt das Gedächtnis mit Geschichte (`~/A-Shell/.git`); seit 2026-09-23 zusätzlich privat auf GitHub: `git@github.com:UltraAlex2011/A-Shell.git` (Hochladen: `git -C ~/A-Shell push`).

Wiederherstellen/Einrichten auf diesem Rechner: `./install.sh` (oder nur `verlinken.sh`).
