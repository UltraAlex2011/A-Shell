// spectrum - own audio visualizer (replacement for cava), only libc + libm.
//
//   spectrum [balken] [bilder_pro_sekunde]
//
// Reads what is coming out of the speakers right now (monitor of the default
// output via pw-record, PipeWire is the audio system itself), splits it
// via FFT into frequency bands and prints one line "12;800;450;...\n" per frame,
// values 0..1000. If nothing arrives (output idle), the bars still
// keep falling so nothing gets stuck.
//
// Steps per frame (like the old spektrum.py, just in C):
//  1. new samples into a ring buffer (1024 samples, 24 kHz, mono)
//  2. Hann window + radix-2 FFT
//  3. logarithmische Baender 50 Hz .. 10 kHz, Hoehen angehoben (~+5 dB/Oktave)
//  4. automatic sensitivity: globally and per band a slowly falling
//     maximum, every band measures itself against its own, never below 1/3 of the global one
//  5. rises immediately, falls with "gravity"
#define _GNU_SOURCE
#include <complex.h>
#include <fcntl.h>
#include <math.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/prctl.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

#define CAPTURE 48000
#define RATE 24000                 // after averaging every two samples
#define N 1024                     // FFT size (~43 ms window)
#define MAX_BARS 128
#define F_MIN 50.0
#define F_MAX 10000.0

static pid_t child = -1;

static void quit(int sig) {
    (void)sig;
    if (child > 0) kill(child, SIGTERM);
    _exit(0);
}

static int start_capture(int fps) {
    int fd[2];
    if (pipe(fd) != 0) return -1;
    child = fork();
    if (child < 0) return -1;
    if (child == 0) {
        prctl(PR_SET_PDEATHSIG, SIGTERM);   // dies with us
        dup2(fd[1], 1);
        close(fd[0]);
        close(fd[1]);
        int nul = open("/dev/null", O_WRONLY);
        if (nul >= 0) dup2(nul, 2);
        char lat[16];
        snprintf(lat, sizeof lat, "%dms", 1000 / fps);
        execlp("pw-record", "pw-record", "--raw", "--rate", "48000", "--channels", "1",
               "--format", "s16", "--latency", lat,
               "-P", "{ stream.capture.sink = true, node.name = \"a-shell-spectrum\", "
                     "node.description = \"Schauwand-Visualizer\" }",
               "-", (char *)NULL);
        _exit(127);
    }
    close(fd[1]);
    return fd[0];
}

static unsigned rev_bits(unsigned x, int bits) {
    unsigned r = 0;
    for (int i = 0; i < bits; i++) { r = (r << 1) | (x & 1); x >>= 1; }
    return r;
}

static void fft(double complex *a) {
    int bits = 0;
    while ((1 << bits) < N) bits++;
    for (unsigned i = 0; i < N; i++) {
        unsigned j = rev_bits(i, bits);
        if (j > i) { double complex t = a[i]; a[i] = a[j]; a[j] = t; }
    }
    for (int size = 2; size <= N; size <<= 1) {
        int half = size / 2;
        double complex wstep = cexp(-2.0 * I * M_PI / size);
        for (int start = 0; start < N; start += size) {
            double complex w = 1.0;
            for (int k = 0; k < half; k++) {
                double complex t = w * a[start + k + half];
                double complex u = a[start + k];
                a[start + k] = u + t;
                a[start + k + half] = u - t;
                w *= wstep;
            }
        }
    }
}

int main(int argc, char **argv) {
    int bars = argc > 1 ? atoi(argv[1]) : 22;
    int fps = argc > 2 ? atoi(argv[2]) : 60;
    if (bars < 1) bars = 1;
    if (bars > MAX_BARS) bars = MAX_BARS;
    if (fps < 10) fps = 10;
    if (fps > 120) fps = 120;
    signal(SIGTERM, quit);
    signal(SIGINT, quit);
    signal(SIGPIPE, quit);

    int in = start_capture(fps);
    if (in < 0) return 1;

    // band limits in FFT bins, every band at least one bin wide
    int lo[MAX_BARS], hi[MAX_BARS];
    double weight[MAX_BARS];
    double hz_per_bin = (double)RATE / N;
    int edge[MAX_BARS + 1];
    for (int i = 0; i <= bars; i++) {
        double f = F_MIN * pow(F_MAX / F_MIN, (double)i / bars);
        edge[i] = (int)fmax(1, round(f / hz_per_bin));
        if (i && edge[i] <= edge[i - 1]) edge[i] = edge[i - 1] + 1;
    }
    for (int i = 0; i < bars; i++) {
        lo[i] = edge[i];
        hi[i] = edge[i + 1];
        weight[i] = pow(((lo[i] + hi[i]) / 2.0) / lo[0], 0.85);
    }

    double window[N];
    for (int i = 0; i < N; i++) window[i] = 0.5 - 0.5 * cos(2 * M_PI * i / (N - 1));

    double ring[N] = {0};
    int ringpos = 0;
    double val[MAX_BARS] = {0}, fall[MAX_BARS] = {0}, own[MAX_BARS];
    for (int i = 0; i < bars; i++) own[i] = 1e-3;
    double peak = 1e-3;
    double complex buf[N];
    short raw[4096];
    int carry = 0;                 // half a sample pair from the last block
    short carry_s = 0;
    int frame_ms = 1000 / fps;
    int last_any = 1;
    struct timespec next;
    clock_gettime(CLOCK_MONOTONIC, &next);

    for (;;) {
        // collect samples until the next frame
        next.tv_nsec += frame_ms * 1000000L;
        while (next.tv_nsec >= 1000000000L) { next.tv_nsec -= 1000000000L; next.tv_sec++; }
        for (;;) {
            struct timespec now;
            clock_gettime(CLOCK_MONOTONIC, &now);
            long wait = (next.tv_sec - now.tv_sec) * 1000 + (next.tv_nsec - now.tv_nsec) / 1000000;
            if (wait <= 0) {
                if (wait < -200) next = now;          // far behind: reset the clock
                break;
            }
            struct pollfd p = { in, POLLIN, 0 };
            if (poll(&p, 1, (int)wait) <= 0) continue;
            if (p.revents & (POLLHUP | POLLERR) && !(p.revents & POLLIN)) quit(0);
            ssize_t got = read(in, raw, sizeof raw);
            if (got <= 0) quit(0);
            int ns = (int)(got / 2);
            int i = 0;
            if (carry) { ring[ringpos] = (carry_s + raw[0]) / 65536.0; ringpos = (ringpos + 1) % N; i = 1; carry = 0; }
            for (; i + 1 < ns; i += 2) {
                ring[ringpos] = (raw[i] + raw[i + 1]) / 65536.0;
                ringpos = (ringpos + 1) % N;
            }
            if (i < ns) { carry = 1; carry_s = raw[i]; }
        }

        for (int i = 0; i < N; i++) buf[i] = ring[(ringpos + i) % N] * window[i];
        fft(buf);

        double band[MAX_BARS], top = 0;
        for (int b = 0; b < bars; b++) {
            double e = 0;
            for (int k = lo[b]; k < hi[b]; k++) { double m = cabs(buf[k]); e += m * m; }
            band[b] = sqrt(e / (hi[b] - lo[b])) * weight[b];
            if (band[b] > top) top = band[b];
        }
        peak = fmax(fmax(peak * 0.997, top), 1e-3);
        int silent = top < 1e-3;
        int out[MAX_BARS], any = 0;
        for (int b = 0; b < bars; b++) {
            own[b] = fmax(own[b] * 0.995, band[b]);
            double ref = fmax(own[b], peak / 3) * 1.2;
            double target = silent ? 0 : fmin(1.0, band[b] / ref);
            // factors tuned for 40 frames/s, converted to the real rate
            double k = 40.0 / fps;
            if (target >= val[b]) {
                val[b] = val[b] + (target - val[b]) * (1 - pow(0.3, k));
                fall[b] = 0;
            } else {
                fall[b] += 0.004 * k * k;
                val[b] = fmax(target, val[b] - fall[b]);
            }
            out[b] = (int)lround(val[b] * 1000);
            if (out[b]) any = 1;
        }
        // if everything is at the bottom, one zero line is enough - after that only again with sound
        if (!any && !last_any) continue;
        last_any = any;
        for (int b = 0; b < bars; b++) printf("%d;", out[b]);
        putchar('\n');
        if (fflush(stdout) != 0) quit(0);
    }
}
