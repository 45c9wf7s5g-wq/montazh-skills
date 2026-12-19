# python3 scripts/facecheck.py NAME public/media/v1.mp4 -> секунды, где графика закрывает лицо. Должно быть "none".
# Детектор: models/yunet.onnx, если есть; иначе встроенный в OpenCV (работает без скачивания).
import sys, os, glob, re, cv2, numpy as np
from PIL import Image
comp, src = sys.argv[1], sys.argv[2]
if os.path.exists("models/yunet.onnx"):
    det = cv2.FaceDetectorYN.create("models/yunet.onnx", "", (540, 960), 0.6)
    find = lambda im: [] if (r := det.detect(im)[1]) is None else [r[0][:4]]
else:
    hc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    find = lambda im: sorted(hc.detectMultiScale(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 1.1, 6, minSize=(50, 50)), key=lambda r: -r[2])[:1]
cap = cv2.VideoCapture(src); bad = []
for f in sorted(glob.glob(f"out/fc_{comp}/o_*.png"), key=lambda x: int(re.findall(r"o_(\d+)", x)[0])):
    fr = int(re.findall(r"o_(\d+)", f)[0]); cap.set(1, fr); ok, img = cap.read()
    if not ok: continue
    faces = find(cv2.resize(img, (540, 960)))
    if not len(faces): continue
    x, y, w, h = [int(v * 2) for v in faces[0]]
    m = 25; x0, y0, x1, y1 = max(0, x - m), max(0, y - m), min(1080, x + w + m), min(1920, y + h + m)
    hit = int((np.array(Image.open(f).convert("RGBA"))[..., 3] > 60)[y0:y1, x0:x1].sum())
    if hit > 400: bad.append((round(fr / 30, 1), hit))
print(comp, "FACE COVERED at:", bad if bad else "none")
