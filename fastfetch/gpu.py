#!/usr/bin/env python3
"""Graphics cards of the A-Shell: one layer for NVIDIA, AMD and Intel.

Finds every card via /sys/class/drm (also several) and reads their values:
  NVIDIA  libnvidia-ml (NVML) via ctypes - only if the driver is there
  AMD     amdgpu-sysfs (gpu_busy_percent, mem_info_vram_*, hwmon)
  Intel   i915/xe-sysfs (clock, temperature) - the kernel does not give the utilization
          without perf rights, the field stays empty
If a source is missing, the field stays None - nothing crashes. Only
Standard library, runs with scripts/py (frozen Python).

Every card is a dict with the same keys (units: bytes, W, MHz,
Prozent, Grad): id (PCI-Platz), name, hersteller, treiber, render, diskret,
util, memutil, mem_used, mem_total, temp, power, power_limit, fan, clock,
mem_clock, pstate, enc, dec, tx, rx.

Which card the shell shows: setting hw.gpu.karte ("auto" = the
strongest discrete card, otherwise a PCI slot).

    gpu.py              {"wahl": id, "karten": [...]} as one JSON line
    gpu.py --nvml       only the NVIDIA cards, then exit (for mode "einmal")
    gpu.py --kind       keeps NVML, answers every line on stdin (mode "kind")
"""
import ctypes
import json
import os
import select
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
DRM = "/sys/class/drm"
SETTINGS = os.path.join(os.environ.get("XDG_STATE_HOME", os.path.expanduser("~/.local/state")),
                        "quickshell", "settings.json")
NAMEN_CACHE = os.path.join(os.environ.get("XDG_CACHE_HOME", os.path.expanduser("~/.cache")),
                           "a-shell", "gpu-namen.json")
PCI_IDS = ("/usr/share/hwdata/pci.ids", "/usr/share/misc/pci.ids", "/usr/share/pci.ids")
HERSTELLER = {"0x10de": "nvidia", "0x1002": "amd", "0x8086": "intel"}
GIB = 1 << 30


def lies(pfad):
    try:
        with open(pfad) as f:
            return f.read().strip()
    except (OSError, ValueError):
        return ""


def zahl(pfad, teiler=1):
    v = lies(pfad)
    try:
        return int(v) / teiler if teiler != 1 else int(v)
    except ValueError:
        return None


# ---- Namen ------------------------------------------------------------------------------

def _pci_ids_name(vendor, device):
    """Plain text from pci.ids: "GA106 [GeForce RTX 3060]" -> "GeForce RTX 3060"."""
    v, d = vendor[2:].lower(), device[2:].lower()
    for pfad in PCI_IDS:
        try:
            with open(pfad, encoding="utf-8", errors="replace") as f:
                im_vendor = False
                for z in f:
                    if z.startswith("#") or not z.strip():
                        continue
                    if not z[0].isspace():
                        if im_vendor:
                            return ""
                        im_vendor = z.startswith(v + " ")
                    elif im_vendor and z.startswith("\t" + d + " "):
                        name = z[1 + len(d):].strip()
                        if "[" in name and name.endswith("]"):
                            name = name[name.index("[") + 1:-1]
                        return name
        except OSError:
            continue
    return ""


def _name(karte):
    """Name without a driver call. pci.ids is big - searched once, then remembered."""
    if karte["hersteller"] == "amd":
        n = lies(os.path.join(karte["_dev"], "product_name"))
        if n:
            return n
    schluessel = karte["_vendor"] + ":" + karte["_device"]
    try:
        with open(NAMEN_CACHE) as f:
            cache = json.load(f)
    except (OSError, ValueError):
        cache = {}
    if schluessel not in cache:
        cache[schluessel] = _pci_ids_name(karte["_vendor"], karte["_device"])
        try:
            os.makedirs(os.path.dirname(NAMEN_CACHE), exist_ok=True)
            with open(NAMEN_CACHE + ".neu", "w") as f:
                json.dump(cache, f)
            os.replace(NAMEN_CACHE + ".neu", NAMEN_CACHE)
        except OSError:
            pass
    roh = cache[schluessel]
    vorsatz = {"nvidia": "NVIDIA", "amd": "AMD", "intel": "Intel"}.get(karte["hersteller"], "")
    if not roh:
        return f"{vorsatz or 'Grafikkarte'} ({karte['_device'][2:]})".strip()
    return roh if not vorsatz or roh.startswith(vorsatz) else vorsatz + " " + roh


# ---- Karten finden ----------------------------------------------------------------------

def finden():
    """All graphics cards from /sys/class/drm (card0, card1 ... without connectors)."""
    karten = []
    try:
        eintraege = sorted(os.listdir(DRM))
    except OSError:
        return karten
    for e in eintraege:
        if not e.startswith("card") or not e[4:].isdigit():
            continue
        dev = os.path.realpath(os.path.join(DRM, e, "device"))
        vendor = lies(os.path.join(dev, "vendor"))
        if not vendor:
            continue
        treiber = os.path.basename(os.path.realpath(os.path.join(dev, "driver")))
        render = ""
        try:
            r = [x for x in os.listdir(os.path.join(dev, "drm")) if x.startswith("renderD")]
            render = "/dev/dri/" + r[0] if r else ""
        except OSError:
            pass
        karten.append({
            "id": os.path.basename(dev), "hersteller": HERSTELLER.get(vendor, "andere"),
            "modul": treiber, "render": render,
            "_dev": dev, "_card": os.path.join(DRM, e),
            "_vendor": vendor, "_device": lies(os.path.join(dev, "device")),
        })
    return karten


def _hwmon(dev):
    try:
        h = sorted(os.listdir(os.path.join(dev, "hwmon")))
        return os.path.join(dev, "hwmon", h[0]) if h else ""
    except OSError:
        return ""


def _leer(karte):
    d = {k: v for k, v in karte.items() if not k.startswith("_")}
    for k in ("util", "memutil", "mem_used", "mem_total", "temp", "power", "power_limit", "fan",
              "clock", "mem_clock", "pstate", "enc", "dec", "tx", "rx"):
        d[k] = None
    d.setdefault("name", "")
    d.setdefault("treiber", "")
    return d


# ---- AMD --------------------------------------------------------------------------------

def amd(karte):
    dev, d = karte["_dev"], _leer(karte)
    d["util"] = zahl(os.path.join(dev, "gpu_busy_percent"))
    d["memutil"] = zahl(os.path.join(dev, "mem_busy_percent"))
    d["mem_used"] = zahl(os.path.join(dev, "mem_info_vram_used"))
    d["mem_total"] = zahl(os.path.join(dev, "mem_info_vram_total"))
    hw = _hwmon(dev)
    if hw:
        d["temp"] = zahl(os.path.join(hw, "temp1_input"), 1000)
        # RDNA3 only reports power1_input, older cards only power1_average
        p = zahl(os.path.join(hw, "power1_average"), 1e6)
        d["power"] = p if p is not None else zahl(os.path.join(hw, "power1_input"), 1e6)
        d["power_limit"] = zahl(os.path.join(hw, "power1_cap"), 1e6)
        rpm, rpm_max = zahl(os.path.join(hw, "fan1_input")), zahl(os.path.join(hw, "fan1_max"))
        pwm = zahl(os.path.join(hw, "pwm1"))
        if rpm is not None and rpm_max:
            d["fan"] = min(100, 100 * rpm / rpm_max)
        elif pwm is not None:
            d["fan"] = 100 * pwm / 255
        f1, f2 = zahl(os.path.join(hw, "freq1_input")), zahl(os.path.join(hw, "freq2_input"))
        d["clock"] = round(f1 / 1e6) if f1 else None
        d["mem_clock"] = round(f2 / 1e6) if f2 else None
    for schluessel, datei in (("clock", "pp_dpm_sclk"), ("mem_clock", "pp_dpm_mclk")):
        if d[schluessel] is None:
            for z in lies(os.path.join(dev, datei)).splitlines():
                if z.endswith("*"):
                    d[schluessel] = int("".join(c for c in z.split(":")[1] if c.isdigit()) or 0) or None
    d["treiber"] = karte["modul"] + " " + os.uname().release.split("-")[0]
    return d


# ---- Intel ------------------------------------------------------------------------------

def intel(karte):
    dev, d = karte["_dev"], _leer(karte)
    for pfad in (os.path.join(karte["_card"], "gt_act_freq_mhz"),               # i915
                 os.path.join(dev, "tile0", "gt0", "freq0", "act_freq")):        # xe
        v = zahl(pfad)
        if v:
            d["clock"] = v
            break
    hw = _hwmon(dev)
    if hw:
        for i in range(1, 4):
            t = zahl(os.path.join(hw, f"temp{i}_input"), 1000)
            if t:
                d["temp"] = t
                break
        d["power_limit"] = zahl(os.path.join(hw, "power1_max"), 1e6) or None
    d["treiber"] = karte["modul"] + " " + os.uname().release.split("-")[0]
    return d


# ---- NVIDIA -----------------------------------------------------------------------------

class NVML:
    """libnvidia-ml per ctypes. Ohne Treiber: ok = False."""

    def __init__(self):
        self.ok = False
        try:
            self.lib = ctypes.CDLL("libnvidia-ml.so.1")
            self.ok = self.lib.nvmlInit_v2() == 0
        except Exception:
            return
        if not self.ok:
            return
        buf = ctypes.create_string_buffer(96)
        self.treiber = buf.value.decode() if self.lib.nvmlSystemGetDriverVersion(buf, 96) == 0 else ""
        self.geraete = {}

    def _geraet(self, pci):
        if pci not in self.geraete:
            h = ctypes.c_void_p()
            ok = self.lib.nvmlDeviceGetHandleByPciBusId_v2(pci.encode(), ctypes.byref(h)) == 0
            self.geraete[pci] = h if ok else None
        return self.geraete[pci]

    def _u(self, dev, fn, *args):
        v = ctypes.c_uint()
        try:
            if getattr(self.lib, fn)(dev, *args, ctypes.byref(v)) == 0:
                return v.value
        except Exception:
            pass
        return None

    def werte(self, pci):
        dev = self._geraet(pci) if self.ok else None
        if dev is None:
            return None
        d = {"treiber": self.treiber}
        buf = ctypes.create_string_buffer(96)
        if self.lib.nvmlDeviceGetName(dev, buf, 96) == 0:
            d["name"] = buf.value.decode(errors="replace")

        class Util(ctypes.Structure):
            _fields_ = [("gpu", ctypes.c_uint), ("memory", ctypes.c_uint)]

        class Mem(ctypes.Structure):
            _fields_ = [("total", ctypes.c_ulonglong), ("free", ctypes.c_ulonglong),
                        ("used", ctypes.c_ulonglong)]
        u = Util()
        if self.lib.nvmlDeviceGetUtilizationRates(dev, ctypes.byref(u)) == 0:
            d["util"], d["memutil"] = u.gpu, u.memory
        m = Mem()
        if self.lib.nvmlDeviceGetMemoryInfo(dev, ctypes.byref(m)) == 0:
            d["mem_total"], d["mem_used"] = m.total, m.used
        d["temp"] = self._u(dev, "nvmlDeviceGetTemperature", 0)
        p = self._u(dev, "nvmlDeviceGetPowerUsage")
        d["power"] = p / 1000 if p is not None else None
        lim = self._u(dev, "nvmlDeviceGetEnforcedPowerLimit")
        d["power_limit"] = lim / 1000 if lim else None
        d["fan"] = self._u(dev, "nvmlDeviceGetFanSpeed")
        d["clock"] = self._u(dev, "nvmlDeviceGetClockInfo", 0)
        d["mem_clock"] = self._u(dev, "nvmlDeviceGetClockInfo", 2)
        ps = ctypes.c_int()
        try:
            if self.lib.nvmlDeviceGetPerformanceState(dev, ctypes.byref(ps)) == 0 and ps.value < 32:
                d["pstate"] = ps.value
        except Exception:
            pass
        for key, fn in (("enc", "nvmlDeviceGetEncoderUtilization"),
                        ("dec", "nvmlDeviceGetDecoderUtilization")):
            v, per = ctypes.c_uint(), ctypes.c_uint()
            try:
                if getattr(self.lib, fn)(dev, ctypes.byref(v), ctypes.byref(per)) == 0:
                    d[key] = v.value
            except Exception:
                pass
        d["tx"] = self._u(dev, "nvmlDeviceGetPcieThroughput", 0)
        d["rx"] = self._u(dev, "nvmlDeviceGetPcieThroughput", 1)
        return d


def _nvidia_name(karte):
    """Name without NVML: the driver puts it under /proc."""
    for z in lies(f"/proc/driver/nvidia/gpus/{karte['id']}/information").splitlines():
        if z.startswith("Model:"):
            return z.split(":", 1)[1].strip()
    return ""


class _NvKind:
    """NVML in a child process (gpu.py --kind).

    nvmlInit allocates ~22 MB that the driver never gives back. The child process
    only runs while being asked, and exits after PAUSE_ENDE without a question -
    then the memory is really gone.
    """

    PAUSE_ENDE = 10.0

    def __init__(self):
        self.proc = None
        self.kaputt = False
        self.pausiert_seit = None

    def _start(self):
        try:
            self.proc = subprocess.Popen(
                # via scripts/py: the frozen runtime needs the loader
                [os.path.join(HERE, "py"), os.path.join(HERE, "gpu.py"), "--kind"],
                stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
            r, _, _ = select.select([self.proc.stdout], [], [], 3)
            if not r or json.loads(self.proc.stdout.readline() or "null") is not True:
                self.stop()
                self.kaputt = True     # no driver: do not keep trying again
        except Exception:
            self.stop()
            self.kaputt = True

    def stop(self):
        if self.proc:
            try:
                self.proc.kill()
                self.proc.wait(1)
            except Exception:
                pass
        self.proc = None

    def pause(self, pausiert):
        if not pausiert:
            self.pausiert_seit = None
        elif self.pausiert_seit is None:
            self.pausiert_seit = time.monotonic()
        elif self.proc and time.monotonic() - self.pausiert_seit > self.PAUSE_ENDE:
            self.stop()

    def werte(self, pci):
        if self.kaputt:
            return None
        if not self.proc or self.proc.poll() is not None:
            self._start()
            if not self.proc:
                return None
        try:
            self.proc.stdin.write(pci + "\n")
            self.proc.stdin.flush()
            r, _, _ = select.select([self.proc.stdout], [], [], 1)
            return json.loads(self.proc.stdout.readline()) if r else None
        except Exception:
            self.stop()
            return None


class _NvEinmal:
    """One short process per query (gpu.py --nvml): no NVML memory stays behind."""

    def __init__(self):
        self.stand = {}

    def neu(self):
        try:
            r = subprocess.run([os.path.join(HERE, "py"), os.path.join(HERE, "gpu.py"), "--nvml"],
                               capture_output=True, text=True, timeout=3)
            self.stand = json.loads(r.stdout or "{}")
        except Exception:
            self.stand = {}

    def werte(self, pci):
        return self.stand.get(pci)

    def pause(self, pausiert):
        pass

    def stop(self):
        pass


# ---- Auswahl ----------------------------------------------------------------------------

def wunsch():
    """hw.gpu.karte from the settings ("auto" without an entry)."""
    try:
        with open(SETTINGS) as f:
            return json.load(f).get("hw.gpu.karte") or "auto"
    except (OSError, ValueError, AttributeError):
        return "auto"


def _diskret(hersteller, mem_total):
    # integrated graphics (Intel, AMD APU) has no or only little memory of its own
    return hersteller == "nvidia" or (mem_total or 0) >= 2 * GIB


def waehlen(karten, ziel="auto"):
    """The requested card, otherwise the strongest: discrete before integrated, then VRAM."""
    if not karten:
        return None
    for k in karten:
        if k["id"] == ziel:
            return k
    return max(karten, key=lambda k: (bool(k.get("diskret")), k.get("mem_total") or 0,
                                      -karten.index(k)))


class Grafik:
    """All cards and the selected one, for running programs.

    nvml: "direkt" (NVML in its own process), "kind" (child process, exits in
    pauses) or "einmal" (one short process per query).
    """

    def __init__(self, nvml="kind"):
        self.karten = finden()
        hat_nv = any(k["hersteller"] == "nvidia" for k in self.karten)
        self.nv = None
        if hat_nv:
            self.nv = {"direkt": NVML, "kind": _NvKind, "einmal": _NvEinmal}[nvml]()
        self.namen = {}
        self.stand = []
        self.wahl = None

    @property
    def name(self):
        return self.wahl["name"] if self.wahl else "GPU"

    def pause(self, pausiert):
        if self.nv:
            self.nv.pause(pausiert)

    def stop(self):
        if self.nv and hasattr(self.nv, "stop"):
            self.nv.stop()

    def messen(self):
        if isinstance(self.nv, _NvEinmal):
            self.nv.neu()
        stand = []
        for k in self.karten:
            if k["hersteller"] == "amd" and k["modul"] == "amdgpu":
                d = amd(k)
            elif k["hersteller"] == "intel":
                d = intel(k)
            else:
                d = _leer(k)
                if k["hersteller"] == "nvidia" and self.nv:
                    d.update(self.nv.werte(k["id"]) or {})
            if not d["name"]:
                if k["id"] not in self.namen:
                    self.namen[k["id"]] = (k["hersteller"] == "nvidia" and _nvidia_name(k)) or _name(k)
                d["name"] = self.namen[k["id"]]
            if not d["treiber"]:
                d["treiber"] = k["modul"]
            d["diskret"] = _diskret(k["hersteller"], d["mem_total"])
            stand.append(d)
        self.stand = stand
        self.wahl = waehlen(stand, wunsch())
        return self.stand

    def sample(self):
        """Values of the selected card (None without a card)."""
        self.messen()
        return self.wahl


def wahl_ohne_treiber():
    """The selected card, only from sysfs (without NVML) - fast, without measurements."""
    karten = finden()
    for k in karten:
        k["mem_total"] = zahl(os.path.join(k["_dev"], "mem_info_vram_total"))
        k["diskret"] = _diskret(k["hersteller"], k["mem_total"])
    return waehlen(karten, wunsch())


def name_der_wahl():
    """Name of the selected card (for fetch displays)."""
    k = wahl_ohne_treiber()
    return ((k["hersteller"] == "nvidia" and _nvidia_name(k)) or _name(k)) if k else ""


# ---- Aufrufe ----------------------------------------------------------------------------

def _nur_nvidia():
    nv = NVML()
    return {k["id"]: nv.werte(k["id"]) for k in finden() if k["hersteller"] == "nvidia"} if nv.ok else {}


def _kind():
    nv = NVML()
    print(json.dumps(nv.ok), flush=True)
    if nv.ok:
        for z in sys.stdin:
            print(json.dumps(nv.werte(z.strip())), flush=True)


def main():
    if "--kind" in sys.argv:
        return _kind()
    if "--nvml" in sys.argv:
        return print(json.dumps(_nur_nvidia()))
    g = Grafik("direkt")
    karten = g.messen()
    print(json.dumps({"wahl": g.wahl["id"] if g.wahl else "", "karten": karten}))


if __name__ == "__main__":
    main()
