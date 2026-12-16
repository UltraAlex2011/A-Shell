# Detailansichten des Dashboards

Jede Kachel des Dashboards kann sich zu einer großen Ansicht mit viel mehr Werten öffnen: mit den
Pfeiltasten wählen und ENTER drücken, oder klicken. ESC schließt erst die Ansicht, dann das
Dashboard. Tasten: [[Tastenkürzel]]. Einstellungen: [[Einstellungen]] → Dashboard.

## Aufbau
| Datei | Zweck |
|---|---|
| `quickshell/kit/DashSurface.qml` | Tastatur (Pfeile räumlich, TAB der Reihe nach), Fokusrahmen, Klick, Gastgeber eingebunden |
| `quickshell/kit/detail/DetailHost.qml` | Lädt Rahmen des aktiven Themes und Inhalt nur solange offen, wechselt zwischen Kacheln, reicht Tasten weiter, meldet Hyprland `ASHELL_DETAIL`, Einstellungen |
| `quickshell/scripts/schliessen.sh` | SUPER+W bei offener Ansicht: schließt sie (`qs ipc call dashboard closeDetail`), sonst das Fenster |
| `quickshell/kit/detail/content/<Name>Content.qml` | Werte und Layout je Kachel, für alle Themes gleich; stellt `live` (Messwerte für den Rahmen) bereit |
| `quickshell/kit/detail/frames/<theme>/<Name>Frame.qml` | Rahmen, Grafik und Bewegung je Theme und Kachel (9 × 7, nichts wiederholt sich) |
| `quickshell/kit/detail/FrameBase.qml` | Vertrag und Werkzeuge aller Rahmen: Geometrie, Farbrollen, `stagger`, `noise`, `goneAfter`, Inhaltsplatz `slot` |
| `quickshell/kit/detail/ProcSampler.qml` | Prozesstabelle mit CPU-Anteil je Abtastung (für CPU, RAM, GPU-Namen, Prozesse) |
| `quickshell/kit/detail/fmt.js` | Zahlen, Größen, Raten, Dauer und Zeitspannen im deutschen Format |
| `quickshell/scripts/prozesse.sh` | Alle Prozesse aus `/proc` (sh, cat, awk), ~15 ms für 350 Prozesse |
| `quickshell/scripts/fuehler.sh` | Alle hwmon-Fühler, Lüfter, Lüfterstufen, dazu die NVIDIA-Karte |
| `quickshell/scripts/netz.sh` | Schnittstellen, Adressen, Standardroute, DNS, TCP/UDP-Zustände |
| `quickshell/scripts/laufwerke.sh` | Laufwerke (Modell, Art, Planer) und Einhängepunkte (`df`) |

Vertrag (seit 09.12.): Der Gastgeber lädt `frames/<theme>/<Name>Frame.qml` (unbekanntes Theme →
tokyonight) und legt den Inhalt in dessen `slot`. Der Rahmen erbt `FrameBase` (`origin` = Kachel,
`area`, `pal`, `fam`, `sq`, `speed`, `calm`, `live`), liefert `part(i)` → `[Deckkraft, dx, dy, Maßstab]`
für Inhaltsteil i (Zeilen ab 100) und spielt in `leave()` seinen Abgang, dann `goneAfter(ms)`.
`pace` = 0 heißt: ohne Bewegung, alles steht sofort. Der Inhalt fragt mit `pt(i)` nach.
`stagger(v, i, k, s)` deckelt den Start auf k − 1, damit jedes Teil bei v = 1 voll ankommt.

Lage (seit 09.12.): Die Ansicht ploppt frei **unter dem Dashboard** auf, so breit wie Mitte und Flügel
zusammen, 32 px Abstand zu Kacheln und Bildschirmrand. Dashboard und Flügel bleiben sichtbar und
bedienbar, nichts wird abgedunkelt. Klick auf eine andere Kachel wechselt die Ansicht (alte spielt ihren
Abgang, dann kommt die neue), Klick auf dieselbe schließt sie. Schließen: **SUPER+W** wie ein Fenster,
ESC oder Rücktaste. Unter Hyprland meldet die Shell `ASHELL_DETAIL` (per `hyprctl eval`); die Taste in
`hypr/hyprland.lua` ruft dann `scripts/schliessen.sh`, sonst schließt sie das Fenster. Antwortet die
Shell nicht, schließt das Skript trotzdem das Fenster. Andere Kompositoren: SUPER+W schließt nur Fenster.
Ist unter den Kacheln weniger als 520 px frei (kleiner Bildschirm), liegt die Ansicht wie früher
abgedunkelt über dem Dashboard.

Fallen beim Schreiben eines Rahmens: Eigenschaften nie großgeschrieben und nie `top`/`right`/`left`/
`bottom` (FINAL in Item); Tween-ids enden auf `Tw`, damit sie keine Eigenschaft verdecken; Inline-
Komponenten (`component X:`) nur auf Dateiebene; Teil-Index bis 5 bzw. ~25 Zeilen beim Staffeln bedenken.

## Die Ansichten (Inhalt für alle Themes; Rahmen unten je Theme)
| Kachel | Rahmen und Bewegung | Inhalt |
|---|---|---|
| CPU | Chipgehäuse mit Schrägen und Kontaktstiften, eine Leiterbahn zeichnet den Rahmen von der Kachel aus | Last und Takt je Thread, Aufteilung der Zeit, 3-Min.-Verlauf, Last 1/5/15, Kontextwechsel, Interrupts, Taktsteuerung, Fühler, wer rechnet |
| RAM | Speicherriegel mit Kerbe und Kontakten, fünf Bänke gleiten ein | Zusammensetzung (Programme, Geteilt, Kernel, Puffer, Cache, Frei), Verlauf, alle Kernel-Kennzahlen, zram, wer belegt |
| GPU | Grafikkarte mit Slotblech und Steckkontakt, eine Abtastlinie deckt von oben auf | Ringe für Rechenwerk, Speicherbus, Encoder, Decoder, Leistung; Grafikspeicher als Zellen; Takte, PCIe, was bremst; Programme je Karte |
| Temperatur | Becken, der Pegel steigt mit Welle | Alle Fühler je Baustein mit Tiefst/Höchst seit dem Öffnen und Grenze, Verlauf je Baustein |
| Netz | Zwei Strichlinien laufen um die Fläche: innen Empfang, außen Senden, Tempo = Rate | Raten, Spiegelverlauf, Schnittstellen mit Adressen und Zählern, Verbindungen |
| Datenträger | Vier Eckwinkel fliegen von der Kachel an die Ecken, Kanten wachsen zusammen | Je Laufwerk Auslastung, Lesen/Schreiben, Zugriffe, Wartezeit, Verlauf; Einhängepunkte |
| Prozesse | Stapel Karteiblätter mit Reiter, fächert sich auf | Ganze Tabelle: tippen filtert, sortieren, wählen, zweistufig beenden |

Ohne nvidia-smi zeigt die GPU-Ansicht, was der Kernel meldet (amdgpu), und sagt das. Ohne `ip`
fehlen nur die IPv4-Adressen. Alle Messungen laufen nur, solange eine Ansicht offen ist.

## Rahmen je Theme (09.12.2026)
| Theme (Welt) | CPU | RAM | GPU | Temperatur | Netz | Datenträger | Prozesse |
|---|---|---|---|---|---|---|---|
| tokyonight (Neon-Technik) | Chip, Leiterbahn | Riegel, Bänke | Karte, Abtastlinie | Becken mit Welle | zwei Strichlinien | Eckwinkel | Karteiblätter |
| gruvbox (Werkstatt) | Lochstreifen | Regal mit Brettern | Oszilloskop | Lineal + Thermometer | Rohrpost | Karteischublade | Stechuhr-Brett |
| nord (Eis) | Eiskristalle | Gletscherschichten | Nordlicht | Eiszapfen | Sternbild, Kometen | Eisschollen | Höhenlinien |
| minecraft (Blöcke) | Ofen im Bruchstein | Truhe | Redstone-Lampen | Lavabecken | Schienen, Loren | Wand wird abgebaut | Werkbank-Fenster |
| catppuccin (gemütlich) | Wollknäuel | Kissen | Teetasse, Dampf | Wärmflasche | Wolken, Papierflieger | Katzenpfoten | Notizzettel, Washi-Tape |
| gothic (Kathedrale) | Spitzbogen-Arkade | Orgelpfeifen | Bleiglas | Glutbecken | Glocken, Schallringe | Schriftrolle | Initiale, Ranke |
| nothing (Glyph) | Leuchtkapseln | Kameraringe | Blitzleiste, REC | Segmentskala | Morse an den Seiten | Plattenteller | Laufschrift |
| matugen (Material 3) | Wellenlinie | Keks-Abzeichen | Container-Transform | Regler (Thermostat) | Ripple, Knopfgruppe | rollende Formen | Tonband |
| clean (Haarlinien) | umlaufende Linie | Grundlinie mit Teilung | Vorhang | Lineal mit Marke | Passermarken | Schachtel faltet auf | Spaltenlinien |

Jeder Rahmen hat eigene Auftritts- und Abgangsbewegung und eine eigene Art, wie die Inhaltsteile
erscheinen; laufende Bewegung zeigt Messwerte (Last, Rate, Belegung, Temperatur) und steht im
Ruhemodus still.

## Einstellungen (settings.json, `prefs.detail.*`)
Klick öffnet Details · Tempo (0,5–2×) · Details ohne Bewegung (nur Ein-/Ausblenden, Netz-Striche
stehen) · Abdunklung · Messtakt (0,5–4×, Verlaufs-Beschriftungen rechnen mit).

## Prüfung (08.12.2026)
- Prüfstand, Themes Tokyo Night und Gruvbox: alle sieben Ansichten mit echten Werten, ohne Warnungen.
- Kanten gemessen: Zwischenwerte an Schrägen, Rundungen, Strichen; Fokusrahmen konzentrisch (12 + 5 px).
- Speicher (PSS der Prüfstand-Shell): Ansicht offen +15 bis +60 MiB, nach dem Schließen stabil
  (fünf Runden auf/zu pendeln zwischen 652 und 671 MiB, kein Wachstum).
- Prozesse beenden: erster ENTF markiert rot, zweiter beendet und meldet es (an einem Testprozess).

## Prüfung (09.12.2026, Rahmen je Theme)
- Prüfstand: alle 63 Rahmen (9 Themes × 7) laden ohne Warnung, auch mit „Details ohne Bewegung“
  (Endzustände vollständig).
- Kanten gemessen (`grim`, Pixel quer zur Kante): Kreis 14→103/171→192, Keks 14→159→192,
  Arkadenbogen 20→144→47 – überall Zwischenwerte.
- Speicher: viermal alle sieben Ansichten in einem Theme → ab Runde 2 flach (699/724/719/720 MiB),
  kein Leck. Durchschalten aller 9 Themes mit Dashboard hebt die Prüfstand-Shell auch **ohne**
  Detailansichten von 459 auf 945 MiB (Dashboards je Theme); die Ansichten legen ~40 MiB drauf.

## Offen
Welle 2: Zeigermodus (Maus per Tastatur) und Tasten-Spickzettel. Welle 3: Lüfter, Leistung, System,
Notiz, Energie, Schalter, Updates. Welle 4: Flügelkacheln, Tastatur in Theme-/Wallpaper-Wechsler.
