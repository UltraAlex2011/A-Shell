# Tresor (verschlüsselte Ordner)

Ordner, deren Inhalt verschlüsselt ist und nur mit Passwort aufgeht. Seit dem Neuanfang der Shell
(29.10.2026) ein eigenständiges Befehlszeilen-Werkzeug: `tresor/tresor` (verlinkt als `~/.local/bin/tresor`),
läuft über das eingefrorene Python.

## Bedienung
- `tresor neu ORDNER` – Tresor anlegen (Passwort zweimal)
- `tresor auf ORDNER` – entsperren, druckt den Pfad des Klartexts (in `/dev/shm`, nur im Arbeitsspeicher)
- `tresor zu ORDNER [--trotzdem]` – sperren (fragt nach, wenn noch etwas darin offen ist)
- `tresor passwort ORDNER` – Passwort ändern (nur der Schlüssel wird neu verpackt)
- `tresor liste` – offene Tresore
- Automatisch gesperrt wird beim Abmelden und Herunterfahren.
- **Passwort vergessen = Inhalt weg.** Es gibt absichtlich keine Hintertür.

Vorhanden: `~/Documents/Sachen`.

## Wie es funktioniert
Auf der Platte enthält ein Tresor-Ordner nur den versteckten Unterordner `.tresor`:

| Datei | Inhalt |
|---|---|
| `kopf` | JSON: scrypt-Salz und -Stärke, der mit dem Passwort verpackte Hauptschlüssel, Tresor-ID |
| `index` | verschlüsselt: Ordnerbaum, Dateinamen, Größen, Zeiten, Rechte, Verknüpfungen |
| `daten/ab/<zufall>` | je Datei ein verschlüsselter Klumpen mit Zufallsnamen |

- **Verschlüsselung:** AES-256-GCM aus dem Linux-Kernel (`AF_ALG`-Socket, ~2,7 GB/s) – kein OpenSSL,
  keine Bibliothek, kein Fremdprogramm. Dateien werden in 64-KiB-Blöcken verschlüsselt; jeder Block trägt
  Klumpen-ID, Nummer und „letzter Block“ als geprüfte Zusatzdaten, damit sich nichts vertauschen,
  abschneiden oder zwischen Dateien austauschen lässt. Jede Änderung an den Daten fällt beim Öffnen auf.
- **Passwort:** scrypt (N=2¹⁷, r=8, p=1 → ~0,3 s und 128 MB je Versuch, bremst Raten). Daraus entsteht
  nur der Schlüssel, der den zufälligen Hauptschlüssel verpackt.
- **Entsperrt** wird in den Arbeitsspeicher: `/dev/shm/a-shell-tresor-<uid>/<id>/<Name>` (Ordner nur für
  den Nutzer lesbar; `/dev/shm` statt `$XDG_RUNTIME_DIR`, weil das nur 10 % des RAMs fasst). Auf der
  Platte liegt nie Klartext. Swap ist zram, also ebenfalls RAM.
- **Tresor-Dienst:** `tresor.py dienst` läuft je offenem Tresor in eigener Sitzung (~15 MB), hält den
  Schlüssel und gleicht **alle 10 s** Änderungen zurück (nur geänderte Dateien, erkannt an Größe + mtime).
  Reihenfolge: neue Klumpen schreiben → Index atomar ersetzen → alte Klumpen löschen; ein Absturz
  hinterlässt immer einen vollständigen Stand. Beim Sperren (SIGTERM, auch beim Abmelden) letzter
  Abgleich, dann wird die Klartextkopie gelöscht. Scheitert der letzte Abgleich (Platte voll), bleibt
  der Klartext stehen und `tresor zu` meldet den Fehler – lieber offen als Änderungen verloren.
- Stirbt der Dienst hart (kill -9), bleibt die Kopie im RAM; beim nächsten Entsperren übernimmt der neue
  Dienst sie und rettet die Änderungen. Nach einem Neustart ist sie weg (dann gilt der letzte Abgleich,
  höchstens 10 s alt).
- Niemand fragt den Dienst nach dem Schlüssel; das Passwort geht einmal über die Pipe an den Dienst.

## Grenzen (ehrlich)
- Offen braucht der Tresor so viel RAM, wie er groß ist; ist er größer als der freie Platz in `/dev/shm`,
  lehnt der Dienst das Öffnen ab. Für ein paar GB Fotos/Dokumente gedacht, nicht für Film-Sammlungen.
- Sichtbar bleibt von außen: dass es ein Tresor ist, wie viele Dateien er ungefähr hat und wie groß sie
  sind (die Klumpen sind nicht aufgefüllt). Namen, Ordner und Inhalte nicht.
- Wer eine Datei von der Platte in den Tresor **verschiebt**, löscht das Original nur normal – auf einer
  SSD kann es forensisch noch eine Weile auffindbar sein. Heikles am besten direkt im Tresor anlegen.
- Solange der Tresor offen ist, kann jedes Programm des Nutzers ihn lesen – wie jeden anderen Ordner.

## Dateien
| Datei | Aufgabe |
|---|---|
| `quickshell/dateien/tresor.py` | alles: Verschlüsselung, Dienst, Befehle (auch im [[Dateien|Dateimanager]]) |
| `tresor/tresor` | Starter über das eingefrorene Python |

Siehe auch [[Sicherheit]] · [[Laufzeit]]
