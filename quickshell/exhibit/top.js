// Grid of the btop field: builds character lines from the measurements (as StyledText)
// and reports where TopPanel should put the history graphs. Layout like btop:
// cpu at the top across the whole width, below it on the left ram/disks and net,
// on the right the processes.
.pragma library

function lpad(s, n) { s = String(s); return s.length >= n ? s.slice(0, n) : " ".repeat(n - s.length) + s; }
function rpad(s, n) { s = String(s); return s.length >= n ? s.slice(0, n) : s + " ".repeat(n - s.length); }
function chars(s) { return Array.from(String(s)); }

function Grid(cols, rows, pal) {
    this.cols = cols;
    this.rows = rows;
    this.pal = pal;
    this.cells = [];
    for (let r = 0; r < rows; r++) {
        const row = [];
        for (let c = 0; c < cols; c++) row.push([" ", pal.text, false]);
        this.cells.push(row);
    }
}
Grid.prototype.put = function (r, c, s, color, bold) {
    if (r < 0 || r >= this.rows) return c;
    for (const ch of chars(s)) {
        if (c >= 0 && c < this.cols) this.cells[r][c] = [ch, color || this.pal.text, !!bold];
        c++;
    }
    return c;
};
Grid.prototype.box = function (r0, c0, r1, c1) {
    const L = this.pal.line;
    for (let c = c0 + 1; c < c1; c++) { this.put(r0, c, "─", L); this.put(r1, c, "─", L); }
    for (let r = r0 + 1; r < r1; r++) { this.put(r, c0, "│", L); this.put(r, c1, "│", L); }
    this.put(r0, c0, "╭", L); this.put(r0, c1, "╮", L);
    this.put(r1, c0, "╰", L); this.put(r1, c1, "╯", L);
};
// label in a frame line like btop: ┐title┌ (top) or ┘title└ (bottom)
Grid.prototype.label = function (r, c, s, color, bottom) {
    const L = this.pal.line;
    c = this.put(r, c, bottom ? "┘" : "┐", L);
    c = this.put(r, c, s, color || this.pal.title, true);
    return this.put(r, c, bottom ? "└" : "┌", L);
};
Grid.prototype.meter = function (r, c, w, f, shade) {
    const n = Math.round(Math.max(0, Math.min(1, f)) * w);
    for (let k = 0; k < w; k++) this.put(r, c + k, "■", k < n ? shade(w > 1 ? k / (w - 1) : 1) : this.pal.ghost);
    return c + w;
};
Grid.prototype.styled = function (r) {
    const esc = ch => ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch;
    let out = "", run = "", color = null, bold = false;
    const flush = () => {
        if (!run) return;
        out += '<font color="' + color + '">' + (bold ? "<b>" + run + "</b>" : run) + "</font>";
        run = "";
    };
    for (const cell of this.cells[r]) {
        if (cell[1] !== color || cell[2] !== bold) { flush(); color = cell[1]; bold = cell[2]; }
        run += esc(cell[0]);
    }
    flush();
    // RichText with white-space: pre, otherwise Qt merges runs of spaces
    return '<span style="white-space:pre">' + out + "</span>";
};

// b = board (values, formats, palette), now = time "HH:MM:SS"
function build(C, R, b, now) {
    const pal = {
        line: String(b.faint), title: String(b.ink), ink: String(b.ink),
        text: String(b.text), dim: String(b.dim), ghost: String(b.ghost)
    };
    const g = new Grid(C, R, pal);
    const graphs = [];
    const t = b.tick, info = b.info || {};
    const shade = f => b.hex(f);
    const pct = f => Math.round(100 * Math.max(0, Math.min(1, f))) + "%";

    // ================= cpu =================
    // extra lines (smaller font) go to the cpu graph and net
    const extra = Math.max(0, R - 30);
    const cpuBottom = 9 + Math.floor(extra / 3);
    g.box(0, 0, cpuBottom, C - 1);
    let c = g.label(0, 2, "¹cpu");
    c = g.label(0, c, "menu");
    g.label(0, c, "preset *");
    g.label(0, Math.round((C - now.length) / 2) - 1, now, pal.ink);
    const takt = "‹ " + b.interval + "ms ›";
    g.label(0, C - 4 - chars(takt).length, takt);

    // sub-box on the right with total load, cores and load
    const IW = Math.max(30, Math.min(56, Math.round(C * 0.52)));
    // content with one character width of air to the frame, left and right
    const sc1 = C - 3, sc0 = sc1 - IW + 1, ic = sc0 + 2, iw = IW - 4;
    g.box(1, sc0, cpuBottom - 1, sc1);
    const cpuName = (info.cpu || "CPU").replace(/^(AMD|Intel\(R\)|Intel)\s+/, "").replace(/\s+\d+-Core$/, "").replace(/\(TM\)|\(R\)/g, "");
    g.label(1, sc0 + 2, cpuName);
    if (t) {
        const mhz = t.mhz.length ? t.mhz.reduce((a, v) => a + v, 0) / t.mhz.length : 0;
        const ghz = b.de(mhz / 1000, 1) + " GHz";
        g.label(1, sc1 - 3 - chars(ghz).length, ghz);

        const temp = t.temp > 0 ? Math.round(t.temp) + "°C" : "";
        const watt = t.watts >= 0 ? Math.round(t.watts) + "W" : "";
        const mw = Math.max(4, iw - 4 - 5 - 1 - 6 - 6 - 5);
        let x = g.put(2, ic, "CPU ", pal.ink, true);
        x = g.meter(2, x, mw, t.cpu / 100, shade);
        x = g.put(2, x, lpad(pct(t.cpu / 100), 5));
        graphs.push({ key: "cpu", c: x + 1, r: 2, w: 6, h: 1, scale: 1 });
        x = g.put(2, x + 7, lpad(temp, 6));
        g.put(2, x, lpad(watt, 5), pal.dim);

        // cores column by column like btop: C0 C4 C8 in the first row
        const n = t.cores.length, perCol = 4;
        const ncol = Math.max(1, Math.ceil(n / perCol));
        const ew = Math.floor((iw + 1) / ncol) - 1;
        const gw = Math.max(0, ew - 8);
        for (let i = 0; i < n; i++) {
            const col = Math.floor(i / perCol), row = i % perCol;
            const x0 = ic + col * (ew + 1);
            const r = 3 + row;
            g.put(r, x0, rpad("C" + i, 3), pal.ink, true);
            g.put(r, x0 + 3, lpad(Math.round(t.cores[i]) + "%", 4));
            if (gw > 0) graphs.push({ key: "core", idx: i, c: x0 + 8, r: r, w: gw, h: 1, scale: 1 });
        }
        // free lines below the cores: temperature, power, clock, processes
        const extras = [
            ["Temp", t.temp > 0 ? (t.temp - 20) / 70 : 0, temp],
            ["Watt", t.watts >= 0 ? t.watts / 120 : 0, watt],
            ["Takt", info.maxGhz > 0 ? mhz / 1000 / info.maxGhz : 0, b.de(mhz / 1000, 2) + " GHz"]
        ];
        let er = 3 + perCol + 1;
        for (const [name, f, val] of extras) {
            if (er > cpuBottom - 3) break;
            g.put(er, ic, rpad(name, 5), pal.ink, true);
            g.meter(er, ic + 5, iw - 5 - 10, f, shade);
            g.put(er, ic + iw - 9, lpad(val, 9));
            er++;
        }
        if (er <= cpuBottom - 3) g.put(er, ic, "Prozesse " + t.tasks, pal.dim);
        const load = "Last: " + t.load.map(v => b.de(v, 2)).join(" ");
        g.put(cpuBottom - 2, ic + iw - chars(load).length, load, pal.dim);
        g.put(cpuBottom - 1, 2, "running " + b.clock(t.uptime), pal.dim);
    }
    graphs.push({ key: "cpu", c: 2, r: 1, w: sc0 - 3, h: cpuBottom - 2, scale: 1 });

    // ================= ram / platten =================
    const M = Math.round(C * 0.46);
    const memTop = cpuBottom + 1, memBottom = memTop + 10;
    const L0 = 2, LW = Math.floor((M - 5) / 2), RC = L0 + LW + 1, RW = M - 2 - RC;
    g.box(memTop, 0, memBottom, M - 1);
    g.label(memTop, 2, "³ram");
    g.label(memTop, RC, "platten");
    if (t) {
        const m = t.mem;
        const used = m.total - m.avail;
        const lines = [
            ["Gesamt:", m.total, -1],
            ["Belegt:", used, used / m.total],
            ["Nutzbar:", m.avail, m.avail / m.total],
            ["Cache:", m.cache, m.cache / m.total],
            ["Leer:", m.free, m.free / m.total]
        ];
        let r = memTop + 1;
        for (const [name, val, f] of lines) {
            g.put(r, L0, name, pal.ink, true);
            g.put(r, L0 + LW - 10, lpad(b.bytes(val), 10));
            r++;
            if (f >= 0) {
                g.meter(r, L0, LW - 5, f, shade);
                g.put(r, L0 + LW - 5, lpad(pct(f), 5));
                r++;
            }
        }

        const disks = [
            { name: "root", d: t.disks[0], io: "io0" },
            { name: "swap", swap: true },
            { name: "home", d: t.disks[1], io: "io1" }
        ];
        r = memTop + 1;
        for (const k of disks) {
            const total = k.swap ? m.swapTotal : (k.d ? k.d.total : 0);
            const usedB = k.swap ? m.swapTotal - m.swapFree : (k.d ? k.d.total - k.d.free : 0);
            g.put(r, RC, k.name, pal.ink, true);
            g.put(r, RC + RW - 5, lpad(b.short(total), 5));
            r++;
            if (!k.swap) {
                g.put(r, RC, "E/A", pal.dim);
                graphs.push({ key: k.io, c: RC + 4, r: r, w: RW - 10, h: 1, scale: 0, floor: 65536 });
                g.put(r, RC + RW - 5, lpad(b.short(k.d ? k.d.rd + k.d.wr : 0), 5), pal.dim);
                r++;
            }
            g.put(r, RC, "B", pal.dim);
            g.meter(r, RC + 2, RW - 8, total > 0 ? usedB / total : 0, shade);
            g.put(r, RC + RW - 5, lpad(b.short(usedB), 5));
            r++;
        }
    }

    // ================= netz =================
    const netTop = memBottom + 1, netBottom = R - 1;
    g.box(netTop, 0, netBottom, M - 1);
    g.label(netTop, 2, "⁵netz");
    if (t) {
        const ifn = "‹ " + t.net.if + " ›";
        g.label(netTop, M - 3 - chars(ifn).length, ifn);
        const inner = netBottom - netTop - 1;          // 7 at 30 lines
        const half = Math.floor((inner - 1) / 2);
        const gx = L0 + 5, gwid = LW - 5;
        const maxOf = a => a.reduce((x, v) => Math.max(x, v), 1024);
        const hist = b.hist;
        g.put(netTop + 1, L0, lpad(b.short(maxOf(hist.rx.slice(-gwid * 2))), 4), pal.dim);
        g.put(netBottom - 1, L0, lpad(b.short(maxOf(hist.tx.slice(-gwid * 2))), 4), pal.dim);
        graphs.push({ key: "rx", c: gx, r: netTop + 1, w: gwid, h: half, scale: 0, floor: 1024 });
        graphs.push({ key: "tx", c: gx, r: netBottom - half, w: gwid, h: half, scale: 0, floor: 1024, down: true });

        const center = (r, s) => g.put(r, RC + Math.floor((RW - chars(s).length) / 2), s, pal.ink, true);
        center(netTop + 1, "empfang");
        g.put(netTop + 2, RC, "▼ " + b.bytes(t.net.rx) + "/s", pal.ink);
        g.put(netTop + 3, RC, "▼ gesamt " + b.bytes(t.net.rxTotal), pal.dim);
        g.put(netBottom - 3, RC, "▲ " + b.bytes(t.net.tx) + "/s", pal.ink);
        g.put(netBottom - 2, RC, "▲ gesamt " + b.bytes(t.net.txTotal), pal.dim);
        center(netBottom - 1, "senden");
    }

    // ================= prozesse =================
    const pTop = memTop, pBottom = R - 1, P0 = M, PW = C - M, pin = PW - 4;
    g.box(pTop, P0, pBottom, C - 1);
    c = g.label(pTop, P0 + 2, "⁴prozesse");
    g.label(pTop, c, "filter");
    const sortL = "‹ cpu ›";
    const sx = C - 3 - chars(sortL).length;
    g.label(pTop, sx, sortL);
    g.label(pTop, sx - 6, "baum");
    const MW = Math.max(4, Math.min(9, Math.round((pin - 28) * 0.3)));
    const NW = pin - 28 - MW;
    const x0 = P0 + 2;
    const row = (r, pid, name, user, mem, f, cpu, head) => {
        let x = g.put(r, x0, lpad(pid, 6), head ? pal.ink : pal.text, head);
        x = g.put(r, x + 1, rpad(name, NW), head ? pal.ink : pal.dim, head);
        x = g.put(r, x + 1, rpad(user, 7), head ? pal.ink : pal.text, head);
        x = g.put(r, x + 1, lpad(mem, 5), head ? pal.ink : pal.text, head);
        if (f >= 0) g.meter(r, x + 1, MW, f, shade);
        g.put(r, x + 2 + MW, lpad(cpu, 5), head ? pal.ink : pal.text, head);
    };
    row(pTop + 1, "Pid:", "Programm:", "Nutzer:", "MemB", -1, "Cpu%", true);
    if (t) {
        const cores = t.cores.length || 1;
        const n = pBottom - pTop - 2;
        for (let i = 0; i < n && i < t.procs.length; i++) {
            const p = t.procs[i];
            // bar per core: a fully loaded core fills it completely
            row(pTop + 2 + i, p.pid, p.name, p.user, b.short(p.mem), Math.min(1, p.cpu * cores / 100), b.de(p.cpu, 1), false);
        }
        c = g.label(pBottom, P0 + 1, "↑ select ↓", pal.ink, true);
        c = g.label(pBottom, c, "info", pal.ink, true);
        g.label(pBottom, c, "signale", pal.ink, true);
        const cnt = "0/" + t.tasks;
        g.put(pBottom, C - 2 - chars(cnt).length, cnt, pal.ink, true);
    }

    const rows = [];
    for (let r = 0; r < R; r++) rows.push(g.styled(r));
    return { rows: rows, graphs: graphs };
}
