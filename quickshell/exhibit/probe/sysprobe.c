// sysprobe - system values for the exhibit wall (exhibit/), only libc.
//
//   sysprobe [takt_ms] [prozesse]
//
// First line: {"type":"info",...}   fixed info (system, CPU, GPU, packages)
// Then per interval: {"type":"tick",...} CPU per core, memory, disks, network,
// the processes with the highest CPU load. Everything read from /proc and /sys,
// no ps/df/ip needed. It is built statically (build.sh) so it also keeps running unchanged
// after a big system update.
#define _GNU_SOURCE
#include <dirent.h>
#include <ifaddrs.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/statvfs.h>
#include <sys/utsname.h>
#include <time.h>
#include <unistd.h>

#define MAX_CPU 256
#define MAX_PROC 4096
#define MAX_USER 256

typedef unsigned long long u64;

static int ncpu;
static u64 cpu_total_last[MAX_CPU + 1], cpu_idle_last[MAX_CPU + 1];
static double cpu_pct[MAX_CPU + 1];

static int read_file(const char *path, char *buf, size_t len) {
    FILE *f = fopen(path, "r");
    if (!f) return -1;
    size_t n = fread(buf, 1, len - 1, f);
    fclose(f);
    buf[n] = 0;
    return (int)n;
}

static long long read_ll(const char *path) {
    char b[64];
    if (read_file(path, b, sizeof b) <= 0) return -1;
    return atoll(b);
}

// print a JSON string (names can contain quotes)
static void jstr(const char *s) {
    putchar('"');
    for (; *s; s++) {
        unsigned char c = (unsigned char)*s;
        if (c == '"' || c == '\\') { putchar('\\'); putchar(c); }
        else if (c < 0x20) printf("\\u%04x", c);
        else putchar(c);
    }
    putchar('"');
}

/* ---------- feste Angaben ---------- */

static void os_name(char *out, size_t len) {
    char buf[4096];
    snprintf(out, len, "Linux");
    if (read_file("/etc/os-release", buf, sizeof buf) <= 0) return;
    char *p = strstr(buf, "PRETTY_NAME=");
    if (!p) return;
    p += 12;
    if (*p == '"') p++;
    size_t i = 0;
    while (p[i] && p[i] != '"' && p[i] != '\n' && i < len - 1) { out[i] = p[i]; i++; }
    out[i] = 0;
}

static void cpu_model(char *out, size_t len) {
    char buf[8192];
    snprintf(out, len, "CPU");
    if (read_file("/proc/cpuinfo", buf, sizeof buf) <= 0) return;
    char *p = strstr(buf, "model name");
    if (!p) return;
    p = strchr(p, ':');
    if (!p) return;
    p += 2;
    size_t i = 0;
    while (p[i] && p[i] != '\n' && i < len - 1) { out[i] = p[i]; i++; }
    out[i] = 0;
    // shorten additions like "6-Core Processor"
    char *q = strstr(out, " Processor");
    if (q) *q = 0;
    q = strstr(out, " with ");
    if (q) *q = 0;
}

static void gpu_model(char *out, size_t len) {
    snprintf(out, len, "-");
    DIR *d = opendir("/proc/driver/nvidia/gpus");
    if (d) {
        struct dirent *e;
        while ((e = readdir(d))) {
            if (e->d_name[0] == '.') continue;
            char path[512], buf[2048];
            snprintf(path, sizeof path, "/proc/driver/nvidia/gpus/%s/information", e->d_name);
            if (read_file(path, buf, sizeof buf) > 0) {
                char *p = strstr(buf, "Model:");
                if (p) {
                    p += 6;
                    while (*p == ' ' || *p == '\t') p++;
                    size_t i = 0;
                    while (p[i] && p[i] != '\n' && i < len - 1) { out[i] = p[i]; i++; }
                    out[i] = 0;
                    closedir(d);
                    return;
                }
            }
        }
        closedir(d);
    }
    // without the NVIDIA driver: vendor from the PCI ID
    long long v = -1;
    char path[128];
    for (int i = 0; i < 4 && v < 0; i++) {
        snprintf(path, sizeof path, "/sys/class/drm/card%d/device/vendor", i);
        char b[32];
        if (read_file(path, b, sizeof b) > 0) v = strtoll(b, NULL, 16);
    }
    if (v == 0x1002) snprintf(out, len, "AMD Radeon");
    else if (v == 0x8086) snprintf(out, len, "Intel Grafik");
    else if (v == 0x10de) snprintf(out, len, "NVIDIA");
}

static int count_packages(void) {
    int n = 0;
    DIR *d = opendir("/var/lib/pacman/local");
    if (!d) return -1;
    struct dirent *e;
    while ((e = readdir(d)))
        if (e->d_name[0] != '.' && e->d_type == DT_DIR) n++;
    closedir(d);
    return n;
}

static void masked_ip(char *out, size_t len) {
    // as in the model: only the shape of the address, the digits hidden
    snprintf(out, len, "-");
    struct ifaddrs *ifa, *i;
    if (getifaddrs(&ifa) != 0) return;
    for (i = ifa; i; i = i->ifa_next) {
        if (!i->ifa_addr || i->ifa_addr->sa_family != AF_INET) continue;
        if (!strcmp(i->ifa_name, "lo")) continue;
        char ip[INET_ADDRSTRLEN];
        inet_ntop(AF_INET, &((struct sockaddr_in *)i->ifa_addr)->sin_addr, ip, sizeof ip);
        size_t o = 0;
        for (char *c = ip; *c && o + 4 < len; c++) {
            if (*c == '.') out[o++] = '.';
            else { memcpy(out + o, "\xe2\x80\xa2", 3); o += 3; }   // U+2022
        }
        out[o] = 0;
        break;
    }
    freeifaddrs(ifa);
}

static void print_info(void) {
    char os[256], cpu[256], gpu[256], ip[128];
    struct utsname u;
    uname(&u);
    os_name(os, sizeof os);
    cpu_model(cpu, sizeof cpu);
    gpu_model(gpu, sizeof gpu);
    masked_ip(ip, sizeof ip);
    long long maxkhz = read_ll("/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq");
    const char *sh = getenv("SHELL");
    const char *slash = sh ? strrchr(sh, '/') : NULL;
    printf("{\"type\":\"info\",\"os\":"); jstr(os);
    printf(",\"arch\":"); jstr(u.machine);
    printf(",\"kernel\":"); jstr(u.release);
    printf(",\"host\":"); jstr(u.nodename);
    printf(",\"cpu\":"); jstr(cpu);
    printf(",\"threads\":%d,\"maxGhz\":%.2f", ncpu, maxkhz > 0 ? maxkhz / 1e6 : 0);
    printf(",\"gpu\":"); jstr(gpu);
    printf(",\"pkgs\":%d,\"shell\":", count_packages()); jstr(slash ? slash + 1 : "sh");
    printf(",\"ip\":"); jstr(ip);
    printf("}\n");
    fflush(stdout);
}

/* ---------- CPU ---------- */

static void read_cpu(void) {
    FILE *f = fopen("/proc/stat", "r");
    if (!f) return;
    char line[512];
    while (fgets(line, sizeof line, f)) {
        if (strncmp(line, "cpu", 3)) break;
        int idx;
        char *p = line + 3;
        if (*p == ' ') idx = 0;
        else { idx = atoi(p) + 1; if (idx > MAX_CPU) continue; }
        while (*p && *p != ' ') p++;
        u64 v[10] = {0};
        sscanf(p, "%llu %llu %llu %llu %llu %llu %llu %llu", &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7]);
        u64 idle = v[3] + v[4], total = 0;
        for (int k = 0; k < 8; k++) total += v[k];
        u64 dt = total - cpu_total_last[idx], di = idle - cpu_idle_last[idx];
        cpu_pct[idx] = dt ? 100.0 * (double)(dt - di) / (double)dt : 0;
        cpu_total_last[idx] = total;
        cpu_idle_last[idx] = idle;
    }
    fclose(f);
}

static u64 cpu_total_jiffies(void) { return cpu_total_last[0]; }

static char temp_path[300];
static void find_temp(void) {
    // k10temp (AMD), coretemp (Intel), zenpower - erster Sensor = Paket
    DIR *d = opendir("/sys/class/hwmon");
    if (!d) return;
    struct dirent *e;
    while ((e = readdir(d))) {
        if (e->d_name[0] == '.') continue;
        char p[300], name[64];
        snprintf(p, sizeof p, "/sys/class/hwmon/%s/name", e->d_name);
        if (read_file(p, name, sizeof name) <= 0) continue;
        name[strcspn(name, "\n")] = 0;
        if (!strcmp(name, "k10temp") || !strcmp(name, "coretemp") || !strcmp(name, "zenpower")) {
            snprintf(temp_path, sizeof temp_path, "/sys/class/hwmon/%s/temp1_input", e->d_name);
            break;
        }
    }
    closedir(d);
}

/* ---------- Sensors (like "sensors") ---------- */

#define MAX_SENS 64
typedef struct { char chip[32], label[48], path[300]; int fan; } Sensor;
static Sensor sens[MAX_SENS];
static int nsens;

static void find_sensors(void) {
    DIR *d = opendir("/sys/class/hwmon");
    if (!d) return;
    struct dirent *e;
    // hwmonN in numeric order so the list does not jump
    char names[32][32];
    int n = 0;
    while ((e = readdir(d)) && n < 32)
        if (!strncmp(e->d_name, "hwmon", 5)) snprintf(names[n++], 32, "%.31s", e->d_name);
    closedir(d);
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (atoi(names[j] + 5) < atoi(names[i] + 5)) { char t[32]; memcpy(t, names[i], 32); memcpy(names[i], names[j], 32); memcpy(names[j], t, 32); }
    for (int i = 0; i < n; i++) {
        char p[300], chip[64];
        snprintf(p, sizeof p, "/sys/class/hwmon/%.31s/name", names[i]);
        if (read_file(p, chip, sizeof chip) <= 0) continue;
        chip[strcspn(chip, "\n")] = 0;
        for (int fan = 0; fan < 2; fan++) {
            for (int k = 1; k <= 16 && nsens < MAX_SENS; k++) {
                const char *kind = fan ? "fan" : "temp";
                Sensor *x = &sens[nsens];
                snprintf(x->path, sizeof x->path, "/sys/class/hwmon/%s/%s%d_input", names[i], kind, k);
                if (access(x->path, R_OK) != 0) continue;
                snprintf(p, sizeof p, "/sys/class/hwmon/%s/%s%d_label", names[i], kind, k);
                x->label[0] = 0;
                if (read_file(p, x->label, sizeof x->label) > 0) x->label[strcspn(x->label, "\n")] = 0;
                else if (fan) snprintf(x->label, sizeof x->label, "%d", k);
                snprintf(x->chip, sizeof x->chip, "%.31s", chip);
                x->fan = fan;
                nsens++;
            }
        }
    }
}

static void print_sensors(void) {
    printf(",\"sensors\":[");
    int first = 1;
    for (int i = 0; i < nsens; i++) {
        long long v = read_ll(sens[i].path);
        if (v < 0 || (sens[i].fan && v == 0)) continue;     // stehende Luefteranschluesse weglassen
        printf("%s{\"chip\":", first ? "" : ",");
        jstr(sens[i].chip);
        printf(",\"label\":"); jstr(sens[i].label);
        if (sens[i].fan) printf(",\"rpm\":%lld}", v);
        else printf(",\"t\":%.1f}", v / 1000.0);
        first = 0;
    }
    printf("]");
}

static long long energy_last = -1;
static struct timespec energy_t;

static double cpu_watts(void) {
    long long e = read_ll("/sys/class/powercap/intel-rapl:0/energy_uj");
    struct timespec now;
    clock_gettime(CLOCK_MONOTONIC, &now);
    double w = -1;
    if (e >= 0 && energy_last >= 0 && e >= energy_last) {
        double dt = (now.tv_sec - energy_t.tv_sec) + (now.tv_nsec - energy_t.tv_nsec) / 1e9;
        if (dt > 0) w = (e - energy_last) / 1e6 / dt;
    }
    energy_last = e;
    energy_t = now;
    return w;
}

/* ---------- Storage ---------- */

typedef struct { u64 total, avail, free, cached, swap_total, swap_free; } Mem;

static Mem read_mem(void) {
    Mem m = {0};
    FILE *f = fopen("/proc/meminfo", "r");
    if (!f) return m;
    char k[64];
    u64 v;
    u64 buffers = 0, sreclaim = 0, cached = 0;
    while (fscanf(f, "%63s %llu kB\n", k, &v) == 2) {
        if (!strcmp(k, "MemTotal:")) m.total = v * 1024;
        else if (!strcmp(k, "MemAvailable:")) m.avail = v * 1024;
        else if (!strcmp(k, "MemFree:")) m.free = v * 1024;
        else if (!strcmp(k, "Cached:")) cached = v * 1024;
        else if (!strcmp(k, "Buffers:")) buffers = v * 1024;
        else if (!strcmp(k, "SReclaimable:")) sreclaim = v * 1024;
        else if (!strcmp(k, "SwapTotal:")) m.swap_total = v * 1024;
        else if (!strcmp(k, "SwapFree:")) m.swap_free = v * 1024;
    }
    fclose(f);
    m.cached = cached + buffers + sreclaim;
    return m;
}

/* ---------- Platten ---------- */

typedef struct { const char *name, *mnt; char dev[64]; u64 rd_last, wr_last; double rd, wr; } Disk;
static Disk disks[] = { { "root", "/", "", 0, 0, 0, 0 }, { "home", "/home", "", 0, 0, 0, 0 } };
#define NDISK (int)(sizeof disks / sizeof disks[0])

static void find_disk_devs(void) {
    FILE *f = fopen("/proc/self/mountinfo", "r");
    if (!f) return;
    char line[1024];
    while (fgets(line, sizeof line, f)) {
        char mnt[512], src[512];
        // field 5 = mount point, after " - " type and source
        if (sscanf(line, "%*s %*s %*s %*s %511s", mnt) != 1) continue;
        char *dash = strstr(line, " - ");
        if (!dash || sscanf(dash + 3, "%*s %511s", src) != 1) continue;
        for (int i = 0; i < NDISK; i++)
            if (!strcmp(mnt, disks[i].mnt) && !strncmp(src, "/dev/", 5))
                snprintf(disks[i].dev, sizeof disks[i].dev, "%.63s", src + 5);
    }
    fclose(f);
}

static void read_diskstats(double dt) {
    FILE *f = fopen("/proc/diskstats", "r");
    if (!f) return;
    char line[512];
    while (fgets(line, sizeof line, f)) {
        char name[64];
        u64 rs, ws;
        if (sscanf(line, "%*u %*u %63s %*u %*u %llu %*u %*u %*u %llu", name, &rs, &ws) != 3) continue;
        for (int i = 0; i < NDISK; i++) {
            if (strcmp(name, disks[i].dev)) continue;
            u64 r = rs * 512, w = ws * 512;
            if (disks[i].rd_last && dt > 0) {
                disks[i].rd = (r - disks[i].rd_last) / dt;
                disks[i].wr = (w - disks[i].wr_last) / dt;
            }
            disks[i].rd_last = r;
            disks[i].wr_last = w;
        }
    }
    fclose(f);
}

/* ---------- Network ---------- */

static char net_if[64];
static u64 rx_last, tx_last;
static double rx_rate, tx_rate;
static u64 rx_tot, tx_tot;

static void find_net_if(void) {
    // interface of the default route
    FILE *f = fopen("/proc/net/route", "r");
    if (!f) return;
    char line[256], ifn[64];
    unsigned long dest;
    fgets(line, sizeof line, f);
    while (fgets(line, sizeof line, f)) {
        if (sscanf(line, "%63s %lx", ifn, &dest) == 2 && dest == 0) {
            snprintf(net_if, sizeof net_if, "%s", ifn);
            break;
        }
    }
    fclose(f);
}

static void read_net(double dt) {
    if (!net_if[0]) find_net_if();
    FILE *f = fopen("/proc/net/dev", "r");
    if (!f) return;
    char line[512];
    while (fgets(line, sizeof line, f)) {
        char *c = strchr(line, ':');
        if (!c) continue;
        *c = 0;
        char *n = line;
        while (*n == ' ') n++;
        if (strcmp(n, net_if)) continue;
        u64 v[16] = {0};
        sscanf(c + 1, "%llu %llu %llu %llu %llu %llu %llu %llu %llu", &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7], &v[8]);
        if (rx_last && dt > 0) {
            rx_rate = (v[0] - rx_last) / dt;
            tx_rate = (v[8] - tx_last) / dt;
        }
        rx_last = v[0];
        tx_last = v[8];
        rx_tot = v[0];
        tx_tot = v[8];
    }
    fclose(f);
}

/* ---------- Prozesse ---------- */

typedef struct { int pid; u64 jiffies; } PrevProc;
static PrevProc prev[MAX_PROC];
static int nprev;

typedef struct { int pid; char name[32]; int uid; u64 rss; double cpu; } Proc;
static Proc procs[MAX_PROC];

typedef struct { int uid; char name[32]; } User;
static User users[MAX_USER];
static int nusers;

static void load_users(void) {
    FILE *f = fopen("/etc/passwd", "r");
    if (!f) return;
    char line[512];
    while (fgets(line, sizeof line, f) && nusers < MAX_USER) {
        char *name = strtok(line, ":");
        strtok(NULL, ":");
        char *uid = strtok(NULL, ":");
        if (!name || !uid) continue;
        users[nusers].uid = atoi(uid);
        snprintf(users[nusers].name, sizeof users[nusers].name, "%s", name);
        nusers++;
    }
    fclose(f);
}

static const char *user_name(int uid) {
    for (int i = 0; i < nusers; i++)
        if (users[i].uid == uid) return users[i].name;
    static char b[16];
    snprintf(b, sizeof b, "%d", uid);
    return b;
}

static u64 prev_jiffies(int pid) {
    for (int i = 0; i < nprev; i++)
        if (prev[i].pid == pid) return prev[i].jiffies;
    return 0;
}

static int cmp_proc(const void *a, const void *b) {
    const Proc *x = a, *y = b;
    if (x->cpu != y->cpu) return x->cpu < y->cpu ? 1 : -1;
    return x->rss < y->rss ? 1 : (x->rss > y->rss ? -1 : 0);
}

static long page_size;
static u64 cpu_jiffies_last;

static int read_procs(int *ntasks) {
    static PrevProc next[MAX_PROC];
    int n = 0, nn = 0;
    u64 total_now = cpu_total_jiffies();
    u64 dtotal = total_now - cpu_jiffies_last;
    cpu_jiffies_last = total_now;
    DIR *d = opendir("/proc");
    if (!d) return 0;
    struct dirent *e;
    while ((e = readdir(d)) && n < MAX_PROC) {
        if (e->d_name[0] < '0' || e->d_name[0] > '9') continue;
        int pid = atoi(e->d_name);
        char path[64], buf[1024];
        snprintf(path, sizeof path, "/proc/%d/stat", pid);
        if (read_file(path, buf, sizeof buf) <= 0) continue;
        char *l = strchr(buf, '('), *r = strrchr(buf, ')');
        if (!l || !r) continue;
        Proc *p = &procs[n];
        size_t len = (size_t)(r - l - 1);
        if (len >= sizeof p->name) len = sizeof p->name - 1;
        memcpy(p->name, l + 1, len);
        p->name[len] = 0;
        u64 ut = 0, st = 0;
        long rss = 0;
        // after ")": state ppid pgrp session tty tpgid flags minflt cminflt majflt cmajflt utime stime ... rss = field 24
        sscanf(r + 2, "%*c %*d %*d %*d %*d %*d %*u %*u %*u %*u %*u %llu %llu %*d %*d %*d %*d %*d %*d %*u %*u %ld", &ut, &st, &rss);
        u64 j = ut + st;
        u64 pj = prev_jiffies(pid);
        p->pid = pid;
        p->rss = rss > 0 ? (u64)rss * (u64)page_size : 0;
        p->cpu = (pj && dtotal) ? 100.0 * (double)(j - pj) / (double)dtotal : 0;
        if (nn < MAX_PROC) { next[nn].pid = pid; next[nn].jiffies = j; nn++; }
        // owner via the folder's permissions
        snprintf(path, sizeof path, "/proc/%d/status", pid);
        p->uid = -1;
        if (read_file(path, buf, sizeof buf) > 0) {
            char *u = strstr(buf, "\nUid:");
            if (u) p->uid = atoi(u + 5);
        }
        n++;
    }
    closedir(d);
    memcpy(prev, next, sizeof(PrevProc) * (size_t)nn);
    nprev = nn;
    *ntasks = n;
    qsort(procs, (size_t)n, sizeof(Proc), cmp_proc);
    return n;
}

/* ---------- Ausgabe ---------- */

static void print_tick(int nshow, double dt) {
    read_cpu();
    Mem m = read_mem();
    read_diskstats(dt);
    read_net(dt);
    int ntasks = 0;
    int n = read_procs(&ntasks);

    printf("{\"type\":\"tick\",\"cpu\":%.1f,\"cores\":[", cpu_pct[0]);
    for (int i = 1; i <= ncpu; i++) printf("%s%.1f", i > 1 ? "," : "", cpu_pct[i]);
    printf("],\"mhz\":[");
    for (int i = 0; i < ncpu; i++) {
        char p[96];
        snprintf(p, sizeof p, "/sys/devices/system/cpu/cpu%d/cpufreq/scaling_cur_freq", i);
        long long k = read_ll(p);
        printf("%s%lld", i ? "," : "", k > 0 ? k / 1000 : 0);
    }
    printf("]");
    long long t = temp_path[0] ? read_ll(temp_path) : -1;
    printf(",\"temp\":%.1f", t > 0 ? t / 1000.0 : -1.0);
    printf(",\"watts\":%.1f", cpu_watts());

    double la[3] = {0};
    FILE *f = fopen("/proc/loadavg", "r");
    if (f) { if (fscanf(f, "%lf %lf %lf", &la[0], &la[1], &la[2]) != 3) la[0] = 0; fclose(f); }
    printf(",\"load\":[%.2f,%.2f,%.2f]", la[0], la[1], la[2]);
    double up = 0;
    f = fopen("/proc/uptime", "r");
    if (f) { if (fscanf(f, "%lf", &up) != 1) up = 0; fclose(f); }
    printf(",\"uptime\":%.0f,\"tasks\":%d", up, ntasks);
    print_sensors();

    printf(",\"mem\":{\"total\":%llu,\"avail\":%llu,\"free\":%llu,\"cache\":%llu,\"swapTotal\":%llu,\"swapFree\":%llu}",
           m.total, m.avail, m.free, m.cached, m.swap_total, m.swap_free);

    printf(",\"disks\":[");
    for (int i = 0; i < NDISK; i++) {
        struct statvfs s;
        u64 tot = 0, fr = 0;
        if (statvfs(disks[i].mnt, &s) == 0) {
            tot = (u64)s.f_blocks * s.f_frsize;
            fr = (u64)s.f_bavail * s.f_frsize;
        }
        printf("%s{\"name\":\"%s\",\"total\":%llu,\"free\":%llu,\"rd\":%.0f,\"wr\":%.0f}",
               i ? "," : "", disks[i].name, tot, fr, disks[i].rd, disks[i].wr);
    }
    printf("]");

    printf(",\"net\":{\"if\":"); jstr(net_if[0] ? net_if : "-");
    printf(",\"rx\":%.0f,\"tx\":%.0f,\"rxTotal\":%llu,\"txTotal\":%llu}", rx_rate, tx_rate, rx_tot, tx_tot);

    printf(",\"procs\":[");
    for (int i = 0; i < n && i < nshow; i++) {
        printf("%s{\"pid\":%d,\"name\":", i ? "," : "", procs[i].pid);
        jstr(procs[i].name);
        printf(",\"user\":"); jstr(procs[i].uid >= 0 ? user_name(procs[i].uid) : "?");
        printf(",\"mem\":%llu,\"cpu\":%.1f}", procs[i].rss, procs[i].cpu);
    }
    printf("]}\n");
    fflush(stdout);
}

int main(int argc, char **argv) {
    int interval = argc > 1 ? atoi(argv[1]) : 2000;
    int nshow = argc > 2 ? atoi(argv[2]) : 24;
    if (interval < 250) interval = 250;
    if (nshow < 1) nshow = 1;
    signal(SIGPIPE, SIG_DFL);           // Leser weg -> leise beenden
    page_size = sysconf(_SC_PAGESIZE);
    ncpu = (int)sysconf(_SC_NPROCESSORS_CONF);
    if (ncpu > MAX_CPU) ncpu = MAX_CPU;
    load_users();
    find_temp();
    find_sensors();
    find_disk_devs();
    find_net_if();
    print_info();

    // first measurement as a base so the first interval already has values
    read_cpu();
    int dummy;
    read_procs(&dummy);
    read_diskstats(0);
    read_net(0);
    cpu_watts();
    struct timespec last, now;
    clock_gettime(CLOCK_MONOTONIC, &last);
    usleep(300000);
    for (;;) {
        clock_gettime(CLOCK_MONOTONIC, &now);
        double dt = (now.tv_sec - last.tv_sec) + (now.tv_nsec - last.tv_nsec) / 1e9;
        last = now;
        print_tick(nshow, dt);
        if (ferror(stdout)) return 0;
        usleep((useconds_t)interval * 1000);
    }
}
