# Design-Compiler

Übersetzt eine Zeichenfläche aus dem Claude-Design „A-Shell Dashboard Themes“ (`<Theme>.dc.html`) 1:1 in eine native QML-Szene. Zur Laufzeit gibt es kein HTML und keine Web-Engine, nur Bilder, Texte, Shader und QML-Animationen.

Verknüpft: [[Design-Umsetzung]] · [[Island]] · [[Shell]]

## Ablauf (nur beim Bauen)
1. `design/compiler/prep.py ein.dc.html aus.dc.html` markiert Kacheln (`data-tile`), Datenlücken in Stilen (`data-h`) und Text-Lücken (`<span data-t>`).
2. `design/compiler/capture.js <url> <ordner> 2560 1080` rendert im Browser (Brave + playwright-core, nur Bauwerkzeug) und zerlegt die Fläche:
   - **Platten** `plate-<kachel>.png` und `plate-rest.png`: statische Grafik je Kachel, ohne Text, ohne animierte Teile, ohne Leinwände. Jede Kachel wird einzeln fotografiert, damit sie sich später eigenständig bewegen kann.
   - **Texte** mit Lage, Schrift, Farbe, Großschreibung, senkrechter Schrift und Lückenname.
   - **Animationen** (CSS-Keyframes, Takt, Ursprung) und je animiertes Element ein **Sprite** (Bild ohne Transform). Strich-Lauflichter werden nicht fotografiert, sondern als Pfad mitgenommen.
   - **Leinwände** als Standbild (nur zur Kontrolle).
3. `design/compiler/emit.py <ordner> quickshell/design/<theme>/<fläche>` schreibt `scene.js` und kopiert die Bilder.
4. `design/compiler/shader.py <design.dc.html> <ziel>` übersetzt die WebGL-Shader des Designs (FX_BG unter den Kacheln, FX_FX darüber) nach GLSL 440 und baut sie mit `qsb` zu `.qsb`. Die CSS-Maske der Hintergrund-Leinwand wird als Textur angewendet (`fxbg-mask.png`).

## Laufzeit
- `quickshell/design/DesignScene.qml` zeigt eine Szene: Shader-Hintergrund → Platten → Sprites (Keyframes per `Css.js` gerechnet) → Lauflichter (Canvas) → Texte → Shader-Überlagerung. Eine einzige Uhr (`t`) treibt alle Animationen, und nur solange die Szene sichtbar ist.
- `vals[lücke]` überschreibt einen Entwurfstext mit echten Daten.
- `quickshell/design/Css.js` wertet CSS-Easing (cubic-bezier, steps), Transform-Listen und den Takt (Verzögerung, Wiederholung, Richtung) selbst aus. Qts `Easing.BezierSpline` wird nie genutzt, siehe [[Island]].
- `quickshell/dashboard/Dashboard.qml` ist das Fenster mit der Federöffnung aus der Island (Federmodell `iqStep` des Designs).

## Fallen
- Ohne die Assets des Artefakts (`/_blob/<id>`) fehlt die Maske der Shader-Leinwand, und das Design sieht leer aus. Die Assets holt man mit `Artifact read` und dem Pfad, die URLs im Harness zeigen dann auf die Dateien mit Endung.
- Die WebGL-Leinwand ist nach dem Anhalten der Bildschleife leer. Deshalb wird der Shader nativ übersetzt und nicht fotografiert.
- Beim Isolieren einzelner Ebenen muss die eigene Deckkraft eines Elements gesichert und exakt zurückgesetzt werden. Sonst werden versteckte Module sichtbar.
- Ein `ShaderEffect` kennt keine Uniform-Felder. Deshalb gibt es je vier Werte ein `vec4`, und `%` gibt es in GLSL 120 nicht.
- `data` ist an jedem Item belegt (Standard-Eigenschaft), deshalb heißt die Szenen-Eigenschaft `sd`.


## Native Szenen (seit 25.11., Gruvbox-Dashboard)
Das Plattenverfahren oben ist ein Bild mit eingesetzten Zahlen. Es ist abgelöst, sobald ein Theme nativ übersetzt ist. Der native Weg nutzt keine Bilder, nur echte Elemente und die Logik des Designs:
1. `compiler/logic.py <design.dc.html> <logic.js>`: Die Logik-Klasse des Designs wird zur QML-JS-Bibliothek. esbuild rechnet beim Bauen auf ES2017 herunter, weil QML kein Objekt-Spread kennt. `real.js` wird angehängt: Statt der simulierten Werte (`dCpu`, `dCores`, `dwCalc` …) liefert es Messwerte aus `services/DashStats`. Dazu kommen `feed`, `post` (Texte) und `fxu` (Shader-Uniforms).
2. `compiler/tree.py <design.dc.html> <ordner>` erzeugt den Vorlagenbaum (`tree.json`) und `measure.dc.html`, mit `data-n` an jedem Element und allen `sc-if` offen.
3. `compiler/measure.js <url> measure.json` vermisst jede Element-Instanz im Browser: Lage ohne Transforms, berechnete Stile, SVG-Attribute, Textlage und Perspektive.
4. `compiler/gen.py tree.json measure.json Scene.qml` erzeugt die Szene:
   - Div → Rectangle oder Item, Text → Text, SVG-Pfade → Shape mit CurveRenderer (geglättet), radialGradient → RadialGradient, clipPath → MultiEffect-Maske.
   - `sc-for` → Repeater, `sc-if` → visible, onClick → MouseArea, Canvas → nativer Shader (DcHost).
   - Jede Lücke `{{x}}` wird eine Bindung an `root.k_x`.
5. Laufzeit `design/DcHost.qml`:
   - Die Logik tickt jedes Bild, `renderVals` läuft mit 30 Hz wie im Browser.
   - Nur geänderte Werte gehen an die Szene, so rechnen nur bewegte Bindungen neu.
   - Zeiger und Klicks gehen wie DOM-Ereignisse an die Logik.
6. `dashboard/Dashboard.qml` nimmt für Themes in `nativeLogic` die native Szene.

Messung Gruvbox (Prüfstand, Dashboard offen):
- 431 MB Speicher für die ganze Probe.
- Etwa 54 % eines Kerns, davon etwa 11 ms pro renderVals.

Offen:
- Werte schneller rechnen oder in einen WorkerScript auslagern.
- Hover-Regeln aus CSS (`:hover`), Kachel-3D-Neigung (`--gx`/`--gy`).
- Text auf 3D-Würfelflächen fehlt.
- Federn der Kacheln beim Öffnen (iqT), Reiter Musik/Wetter/Audio/Gaming, Detailfenster (`fxWin`).
- Andere Themes.

Fallen:
- `native` ist in QML ein reserviertes Wort.
- Matrix4x4 sieht keine Eigenschaften seines Items. Elemente mit ganzen Stil-Lücken bekommen deshalb eine id.
- `font.pixelSize` nimmt nur ganze Zahlen, Bruchteile laufen über `pointSize` (×0,75).
- Probe-Prozesse heißen `ld-linux…`, also beim Beenden nach Argumenten suchen und per PID beenden.


## Stand 25.11. abends: Flächen aller 8 Themes
- `compiler/build.py <Quelle> <ziel>` baut eine Fläche komplett: Logik, Baum, Vermessung, Szene, Shader, Masken und `Surface.qml`. Die Quellen liegen offline in `design/quellen` (mit `_blob`).
- Laufzeit:
  - `design/NativeSurface.qml` (kind: dashboard, themes, wallpaper, launcher) zieht mit den Federn des Designs aus der Island auf. Außerhalb der Fläche bleibt es durchsichtig, und geschlossen ist nichts geladen.
  - `design/LockScreen.qml` ist die Sitzungssperre: WlSessionLock plus PAM, der Ablauf ist der des Designs.
- Brücken:
  - `real.js` für Dashboards: Messwerte.
  - `real-screen.js` für Bildschirm-Flächen: echte Wallpaper aus ~/Pictures/wallpapers, Theme setzen, Programme aus .desktop (Symbol aus dem Design oder der Kategorie), PAM.
- Shims in `logic.py`:
  - Timer, window/document-Ereignisse, Polyfills (fromEntries, flat, at, replaceAll …).
  - Component erbt nicht von DCLogic, weil QML-JS `this` in Pfeilfunktionen im abgeleiteten Konstruktor verliert.
- Live:
  - SUPER+SHIFT+D Dashboard, SUPER+SHIFT+T Themes, SUPER+SHIFT+W Wallpaper, SUPER+SHIFT+SPACE Launcher.
  - `qs ipc call lock lock` sperrt, noch ohne Taste. Notausgang: auf einer Konsole `qs ipc call lock unlock`.
- „Wechsler“ (`<Theme>Wechsler`) ist die alte kombinierte Fassung, das Design hat sie am 19.11. in Themes und Wallpaper getrennt. Sie wird nicht gebaut.

Offen:
- Island neu aus `<Theme>Island`, Fenster, Zustände, Palette, Cursor.
- CPU des Dashboards (~54 % eines Kerns offen).
- Echte Werte in den Widgets von Sperre und Wallpaper (Wetter, Bildanalyse).
- Musterflächen (Blockwelt), Hover/3D, Reiter, Detailfenster.


## Bauumgebung neu aufsetzen (30.11.)
`build.py` braucht `HARNESS` (Ordner mit `support.js`, `fonts.css`, `fs/`):
- `support.js` = `artifact-type/dc-runtime.js` des Design-Artefakts (`Artifact read`).
- `fonts.css` selbst schreiben: `@font-face` je Datei aus `quickshell/schriften` (TTF), `url(/fs/<datei>)`,
  `fs/` mit Symlinks auf diese Dateien – so misst der Browser mit denselben Schriften, die QML zeichnet.
- `PW` (playwright-core), `ESBUILD`, `PYIMG` (Python mit Pillow) aus vorhandenen Paketen; `qsb` aus Qt.
- Anmeldungen: `build.py <Theme>Anmeldung login/design/<theme>` (Blockwelt → minecraft, MatugenFormen → matugen).
