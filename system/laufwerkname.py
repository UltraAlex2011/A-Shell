#!/usr/bin/env python3
"""Laufwerk umbenennen (Dateisystem-Label) und Besitz der Wurzel uebernehmen.

    sudo laufwerkname.py /dev/sdX1 "Neuer Name" [benutzer]

Braucht root, weil es direkt auf das Blockgeraet schreibt. Das Laufwerk
darf dabei NICHT eingehaengt sein (wird hier vorher ausgehaengt).

    FAT32   selbst geschrieben (kein dosfstools noetig): Name im Bootsektor,
            in dessen Sicherungskopie und als Volume-Label-Eintrag im
            Wurzelverzeichnis (den liest blkid/udisks zuerst). Max. 11 Zeichen.
    ext2/3/4 ueber e2label (e2fsprogs, gehoert zum Grundsystem) - der
            Superblock hat eine Pruefsumme, die e2label mitrechnet.
            Max. 16 Zeichen.

Mit [benutzer] gehoert die Wurzel des Dateisystems danach diesem Benutzer
(nur ext*; FAT kennt keine Besitzer). Gegen "kann nichts loeschen", wenn
das Laufwerk von einem anderen System (z.B. Batocera) als root angelegt wurde.
"""
import os
import pwd
import struct
import subprocess
import sys
import tempfile


def fs_typ(geraet):
    r = subprocess.run(["blkid", "-o", "value", "-s", "TYPE", geraet],
                       capture_output=True, text=True)
    return r.stdout.strip()


def aushaengen(geraet):
    with open("/proc/mounts") as f:
        for zeile in f:
            quelle, ziel = zeile.split()[:2]
            if os.path.realpath(quelle) == os.path.realpath(geraet):
                subprocess.run(["umount", ziel.replace("\\040", " ")], check=True)


def fat_label(geraet, name):
    roh = name.encode("ascii")
    if len(roh) > 11:
        sys.exit("FAT: at most 11 characters (ASCII only)")
    feld = roh.ljust(11, b" ")
    with open(geraet, "r+b") as d:
        boot = d.read(512)
        bps, spc, reserviert, fats = struct.unpack_from("<HBHB", boot, 11)
        fatgr16 = struct.unpack_from("<H", boot, 22)[0]
        if fatgr16 != 0 or boot[82:87] != b"FAT32":
            sys.exit("Only FAT32 is supported")
        fatgr = struct.unpack_from("<I", boot, 36)[0]
        wurzel_cluster = struct.unpack_from("<I", boot, 44)[0]
        sicherung = struct.unpack_from("<H", boot, 50)[0]

        # Bootsektor und seine Sicherungskopie (Label bei 0x47)
        for sektor in (0, sicherung) if sicherung else (0,):
            d.seek(sektor * bps + 0x47)
            d.write(feld)

        # Volume-Label-Eintrag im ersten Cluster des Wurzelverzeichnisses
        daten = (reserviert + fats * fatgr) * bps
        start = daten + (wurzel_cluster - 2) * spc * bps
        d.seek(start)
        cluster = d.read(spc * bps)
        frei = None
        for i in range(0, len(cluster), 32):
            e = cluster[i:i + 32]
            attr = e[11]
            if e[0] == 0x00:
                frei = i if frei is None else frei
                break
            if e[0] == 0xE5:
                frei = i if frei is None else frei
                continue
            if attr & 0x08 and attr != 0x0F:          # vorhandenes Label
                frei = i
                break
        if frei is None:
            sys.exit("No free space in the root directory for the label")
        d.seek(start + frei)
        if cluster[frei] in (0x00, 0xE5):
            d.write(feld + bytes([0x08]) + bytes(20))     # neuer Eintrag
        else:
            d.write(feld)                                 # Label ersetzen
        os.fsync(d.fileno())


def ext_besitz(geraet, benutzer):
    pw = pwd.getpwnam(benutzer)
    with tempfile.TemporaryDirectory() as ort:
        subprocess.run(["mount", geraet, ort], check=True)
        try:
            os.chown(ort, pw.pw_uid, pw.pw_gid)
        finally:
            subprocess.run(["umount", ort], check=True)


def main():
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    if os.geteuid() != 0:
        sys.exit("Braucht root (sudo)")
    geraet, name = sys.argv[1], sys.argv[2]
    benutzer = sys.argv[3] if len(sys.argv) == 4 else ""
    typ = fs_typ(geraet)
    aushaengen(geraet)
    if typ == "vfat":
        fat_label(geraet, name)
    elif typ in ("ext2", "ext3", "ext4"):
        if len(name.encode()) > 16:
            sys.exit("ext: hoechstens 16 Byte")
        subprocess.run(["e2label", geraet, name], check=True)
        if benutzer:
            ext_besitz(geraet, benutzer)
    else:
        sys.exit(f"File system {typ or '?'} is not supported")
    subprocess.run(["udevadm", "trigger", "--action=change", geraet])
    print(f"{geraet}: now \"{name}\"")


if __name__ == "__main__":
    main()
