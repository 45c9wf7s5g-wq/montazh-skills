# python3 scripts/words.py public/media/v1.mp4 > src/words01.ts
# Речь -> слова с временем. Работает на процессоре (faster-whisper, модель medium скачается сама один раз).
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
src = sys.argv[1]; size = sys.argv[2] if len(sys.argv) > 2 else "medium"
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
m = WhisperModel(size, device="cpu", compute_type="int8")
segs, _ = m.transcribe(audio, language="ru", word_timestamps=True)
print('// "|" перед словом = новый субтитр. Сверь написание имён и брендов на слух!')
print("export const WORDS: [string, number][] = [")
for sg in segs:
    for w in sg.words:
        print(f'  ["{w.word.strip()}", {w.start:.2f}],')
print("];")
