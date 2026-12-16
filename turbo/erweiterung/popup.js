"use strict";
const menge = (b) => {
  for (const e of ["B", "KB", "MB", "GB"]) {
    if (b < 1024 || e === "GB") return e === "B" ? `${Math.round(b)} B` : `${b.toFixed(1)} ${e}`;
    b /= 1024;
  }
};
const dauer = (s) => (s < 60 ? `${Math.ceil(s)} s` : s < 3600 ? `${Math.ceil(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const name = (e) => (e.datei || e.url).split("/").pop() || e.url;

function knopf(text, nachricht, klasse) {
  const b = document.createElement("button");
  b.textContent = text;
  if (klasse) b.className = klasse;
  b.addEventListener("click", () => browser.runtime.sendMessage(nachricht));
  return b;
}

function zeichnen(liste) {
  const main = document.getElementById("liste");
  main.replaceChildren();
  document.getElementById("leer").hidden = liste.length > 0;
  let tempo = 0;
  for (const e of liste) {
    const laeuft = e.zustand === "laden" || e.zustand === "pruefen";
    if (e.zustand === "laden") tempo += e.tempo;
    const div = document.createElement("div");
    div.className = "eintrag" + (e.zustand === "fehler" ? " fehler" : "");

    const kopf = document.createElement("div");
    kopf.className = "kopf";
    const n = document.createElement("span");
    n.className = "name";
    n.textContent = name(e);
    n.title = e.datei || e.url;
    kopf.append(n, laeuft
      ? knopf("✕", { typ: "stopp", id: e.id }, "x")
      : knopf("✕", { typ: "weg", id: e.id }, "x"));

    const info = document.createElement("div");
    info.className = "info";
    const anteil = e.groesse ? e.geladen / e.groesse : 0;
    info.textContent = {
      pruefen: "Checking server …",
      laden: `${menge(e.geladen)} von ${menge(e.groesse)} · ${menge(e.tempo)}/s · ${e.verbindungen} Verb.`
        + (e.tempo > 0 && e.groesse ? ` · ${dauer((e.groesse - e.geladen) / e.tempo)} left` : ""),
      fertig: `${menge(e.groesse)} · Ø ${menge(e.tempo)}/s`,
      abgebrochen: "Abgebrochen",
      fehler: e.meldung || "Error",
    }[e.zustand] || e.zustand;
    div.append(kopf, info);

    if (laeuft) {
      const spur = document.createElement("div");
      spur.className = "spur";
      const balken = document.createElement("div");
      balken.className = "balken";
      balken.style.width = `${(anteil * 100).toFixed(1)}%`;
      spur.append(balken);
      div.append(spur);
    } else if (e.zustand === "fertig") {
      const k = document.createElement("div");
      k.className = "knoepfe";
      k.append(knopf("Open", { typ: "zeigen", pfad: e.datei, oeffnen: true }),
               knopf("Show in folder", { typ: "zeigen", pfad: e.datei }));
      div.append(k);
    }
    main.append(div);
  }
  document.getElementById("gesamt").textContent = tempo ? `${menge(tempo)}/s` : "";
}

browser.runtime.onMessage.addListener((m) => {
  if (m.typ === "liste") zeichnen(m.liste);
});
browser.runtime.sendMessage({ typ: "hole" }).then(zeichnen);
