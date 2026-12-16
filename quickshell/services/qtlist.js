// Listen aus Qt/Quickshell (ObjectModel.values, Kategorien, Stichwoerter, Aktionen) als echtes JS-Array.
// Solche Listen haben je nach Typ keine Array-Methoden (find, filter, indexOf ...); ein "ist keine Funktion"
// in einer Bindung reisst in dieser Qt-Version (6.11) die ganze Shell mit (SIGSEGV in CallPropertyLookup).
// Deshalb jede Qt-Liste zuerst hierdurch, und nur per Index lesen.
.pragma library

function toArray(x) {
    const out = [];
    if (!x) return out;
    const n = x.length || 0;
    for (let i = 0; i < n; i++) out.push(x[i]);
    return out;
}
