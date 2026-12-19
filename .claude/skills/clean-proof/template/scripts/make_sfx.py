# python3 scripts/make_sfx.py public/sfx  -> мягкие «живые» звуки стиля (синтез, без чужих файлов)
import sys, os, numpy as np, soundfile as sf
SR = 48000; out = sys.argv[1] if len(sys.argv) > 1 else "public/sfx"; os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)
def t(d): return np.arange(int(SR * d)) / SR
def env(x, a, d): n = len(x); e = np.minimum(1, np.arange(n) / max(1, int(a * SR))) * np.exp(-np.arange(n) / (d * SR)); return x * e
def lp(x, k):  # simple one-pole low-pass, k 0..1 (smaller = darker)
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def hp(x, k): return x - lp(x, k)
def norm(x, peak=0.8): return x / (np.abs(x).max() + 1e-9) * peak
def save(name, x): sf.write(f"{out}/{name}.wav", norm(x).astype(np.float32), SR)

# tap — мягкий клик пальцем по стеклу (появление карточки, плашки)
x = env(hp(rng.standard_normal(len(t(0.06))), 0.35), 0.0005, 0.006) + 0.5 * env(np.sin(2 * np.pi * 1900 * t(0.06)), 0.0003, 0.008)
save("tap", x)
# tick — сухой щелчок счётчика (повторять 6–10 раз подряд)
x = env(hp(rng.standard_normal(len(t(0.03))), 0.6), 0.0002, 0.0025); save("tick", x)
# swish — тихий воздух (переход, вылет карточки)
d = 0.45; n = rng.standard_normal(len(t(d))); k = np.linspace(0.02, 0.25, len(n)) ** 1.2
y = np.zeros_like(n); acc = 0.0
for i, v in enumerate(n): acc += k[i] * (v - acc); y[i] = acc
y *= np.sin(np.pi * np.linspace(0, 1, len(y))) ** 2; save("swish", y)
# paper — шорох бумаги / фото на стол
d = 0.35; n = rng.standard_normal(len(t(d))) * (rng.random(len(t(d))) > 0.55)
y = hp(lp(n, 0.5), 0.08) * np.exp(-t(d) / 0.12) * np.minimum(1, t(d) / 0.01); save("paper", y)
# thump — глухой удар (крупная надпись капсом), без «кинематографичного бума»
d = 0.4; f = 110 * np.exp(-t(d) / 0.08) + 45
y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t(d) / 0.11) + 0.15 * env(lp(rng.standard_normal(len(t(d))), 0.2), 0.001, 0.02)
save("thump", y)
# keys — 1 нажатие клавиши (набор текста в поле)
x = env(hp(rng.standard_normal(len(t(0.05))), 0.25), 0.0004, 0.005) + 0.3 * env(lp(rng.standard_normal(len(t(0.05))), 0.1), 0.001, 0.012)
save("key", x)
# shutter — щелчок затвора (стоп-кадр / ч/б момент)
a = env(hp(rng.standard_normal(len(t(0.18))), 0.3), 0.0005, 0.01); b = np.roll(a, int(0.07 * SR)) * 0.7
save("shutter", a + b)
# bell — тихий светлый «дзынь» (результат, приз, дата) — короткий, не «магический»
d = 1.0; y = sum(np.sin(2 * np.pi * fr * t(d)) * g for fr, g in [(1568, 1), (2352, 0.4), (3136, 0.2)]) * np.exp(-t(d) / 0.28) * np.minimum(1, t(d) / 0.003)
save("bell", y)
print("ok:", sorted(os.listdir(out)))
