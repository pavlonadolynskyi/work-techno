import sys, json, numpy as np, wave
def load(p, t0=12.0):
    w = wave.open(p); ch = w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch) / 32768.
    return a[int(t0 * 44100):].mean(1)
def metrics(x, sr=44100):
    rms = np.sqrt((x ** 2).mean()); pk = np.abs(x).max()
    crest = 20 * np.log10(pk / rms)
    # how "flattened" the peaks are: share of 10 ms blocks whose peak sits within 1 dB of the global peak
    b = x[: len(x) // 441 * 441].reshape(-1, 441); bp = np.abs(b).max(1)
    flat = (bp > pk * 0.89).mean() * 100
    # drone: steady energy in 40-400 Hz. per bin, 10th percentile over time vs mean
    n = 4096; hop = 1024; win = np.hanning(n)
    fr = np.array([np.abs(np.fft.rfft(x[i:i + n] * win)) ** 2 for i in range(0, len(x) - n, hop)])
    f = np.fft.rfftfreq(n, 1 / sr); m = (f >= 40) & (f < 400)
    P = fr[:, m]; steady = np.percentile(P, 20, axis=0); mean = P.mean(0)
    drone = (steady.sum() / mean.sum()) * 100
    top = f[m][np.argmax(steady)]
    # loudness movement: std of 2 s RMS in dB
    s = int(2 * sr); seg = [20 * np.log10(np.sqrt((x[i:i + s] ** 2).mean()) + 1e-9) for i in range(0, len(x) - s, s)]
    return dict(rms=round(20 * np.log10(rms), 1), crest=round(crest, 1), flat=round(flat, 1), drone=round(drone, 1), drone_hz=round(float(top)), move=round(float(np.std(seg)), 2))
if __name__ == "__main__":
    out = {}
    for p in sys.argv[1:]:
        k = p.split("/")[-1].replace(".wav", ""); out[k] = metrics(load(p))
        print("%-11s" % k, "  ".join("%s %s" % (a, b) for a, b in out[k].items()), flush=True)
    json.dump(out, open("metrics_last.json", "w"))
