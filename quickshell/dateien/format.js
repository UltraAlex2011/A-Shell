.pragma library

// Display helpers: sizes, date, icons (Nerd Font glyphs).

function groesse(b) {
    if (b >= 1099511627776) return (b / 1099511627776).toFixed(1) + " TB";
    if (b >= 1073741824) return (b / 1073741824).toFixed(1) + " GB";
    if (b >= 1048576) return (b / 1048576).toFixed(1) + " MB";
    if (b >= 1024) return Math.round(b / 1024) + " KB";
    return b + " B";
}

const MONATE = ["Jan", "Feb", "Mar", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

function zwei(n) { return n < 10 ? "0" + n : "" + n; }

// today -> time, this year -> "3 Sep", otherwise "3 Sep 2024"
function datum(sek) {
    const d = new Date(sek * 1000);
    const jetzt = new Date();
    if (d.toDateString() === jetzt.toDateString())
        return "heute " + zwei(d.getHours()) + ":" + zwei(d.getMinutes());
    const gestern = new Date(jetzt.getTime() - 86400000);
    if (d.toDateString() === gestern.toDateString())
        return "yesterday " + zwei(d.getHours()) + ":" + zwei(d.getMinutes());
    const tag = d.getDate() + ". " + MONATE[d.getMonth()];
    return d.getFullYear() === jetzt.getFullYear() ? tag : tag + " " + d.getFullYear();
}

function datumLang(sek) {
    const d = new Date(sek * 1000);
    return d.getDate() + ". " + MONATE[d.getMonth()] + " " + d.getFullYear() + ", "
        + zwei(d.getHours()) + ":" + zwei(d.getMinutes());
}

function endung(name) {
    const i = name.lastIndexOf(".");
    return i > 0 ? name.slice(i + 1).toLowerCase() : "";
}

const ORTE = {
    home: "", desktop: "", dokumente: "", download: "",
    bilder: "", musik: "", videos: "", wurzel: "",
    korb: "", laufwerk: "", usb: "", lesezeichen: ""
};

// icon per entry: folders by name, files by type/extension
function symbol(e) {
    if (e.d) {
        if (e.tr) return "\uf023";
        const n = e.n.toLowerCase();
        if (n === ".git") return "";
        if (n === "downloads") return "";
        if (n === "music" || n === "musik") return "";
        if (n === "pictures" || n === "bilder") return "";
        if (n === "videos") return "";
        if (n === "documents" || n === "dokumente") return "";
        if (n === "desktop") return "";
        return e.l ? "" : "";
    }
    const t = e.t || "";
    const x = endung(e.n);
    if (t.startsWith("image/")) return "";
    if (t.startsWith("audio/")) return "";
    if (t.startsWith("video/")) return "";
    if (t === "application/pdf") return "";
    if (/zip|tar|rar|7z|compressed|gzip|xz|zstd|bzip|archive|cd-image/.test(t)) return "";
    if (x === "py") return "";
    if (x === "js" || x === "mjs") return "";
    if (x === "qml") return "";
    if (x === "lua") return "";
    if (x === "md") return "";
    if (x === "json") return "";
    if (x === "html" || x === "htm") return "";
    if (x === "css") return "";
    if (x === "sh" || x === "bash" || x === "zsh" || t === "application/x-shellscript") return "";
    if (/font|ttf|otf/.test(t)) return "";
    if (x === "desktop") return "";
    if (/word|document|odt|rtf/.test(t)) return "";
    if (/sheet|excel|ods|csv/.test(t)) return "";
    if (e.x || t === "application/x-executable") return "";
    if (t.startsWith("text/")) return "";
    return "";
}

function istBild(e) {
    return !e.d && /^image\/(png|jpeg|gif|webp|bmp|svg\+xml|x-icon|vnd\.microsoft\.icon|tiff)$/.test(e.t || "");
}

function istArchiv(e) {
    return !e.d && /zip|x-tar|compressed-tar|rar|7z|gzip|x-xz|zstd|bzip|cd-image|java-archive/.test(e.t || "");
}

function typName(t, ordner, tresor) {
    if (tresor) return "Tresor";
    if (ordner) return "Folder";
    if (!t) return "File";
    const namen = {
        "text/plain": "Text", "application/pdf": "PDF", "application/zip": "ZIP-Archiv",
        "application/x-executable": "Programm", "application/x-shellscript": "Shell-Skript",
        "inode/symlink": "Link", "application/octet-stream": "Binary file",
        "application/json": "JSON", "application/x-desktop": "Programmstarter",
        "text/x-python": "Python-Skript", "text/x-python3": "Python-Skript", "text/x-qml": "QML",
        "text/markdown": "Markdown", "application/javascript": "JavaScript", "text/javascript": "JavaScript",
        "text/x-lua": "Lua-Skript", "text/html": "HTML", "text/css": "CSS", "application/x-iso9660-image": "ISO-Abbild",
        "application/x-compressed-tar": "Tar-Archiv (gz)", "application/x-xz-compressed-tar": "Tar-Archiv (xz)",
        "application/x-tar": "Tar-Archiv", "application/vnd.rar": "RAR-Archiv", "application/x-7z-compressed": "7z-Archiv"
    };
    if (namen[t]) return namen[t];
    const [haupt, unter] = t.split("/");
    const art = { image: "Picture", audio: "Audio", video: "Video", text: "Text", font: "Font" }[haupt];
    const kurz = unter.replace(/^(x-|vnd\.)/, "").split(/[.+]/)[0].toUpperCase();
    return art ? art + " (" + kurz + ")" : kurz;
}

// rwxr-xr-x from the mode
function rechte(m) {
    let s = "";
    for (let i = 8; i >= 0; i--)
        s += (m & (1 << i)) ? "rwx"[(8 - i) % 3] : "-";
    return s;
}
