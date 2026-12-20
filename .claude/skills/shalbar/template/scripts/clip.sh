#!/usr/bin/env bash
# Нарезать кусок исходника в кадры для video.html (+ его живой звук).
# bash scripts/clip.sh <файл> <с секунды> <длительность> <имя> [ширина=1080] [кадрирование]
# Пример: bash scripts/clip.sh input/massage.mp4 95 4 asmr 1080
# кадрирование (необязательно) — фильтр ffmpeg crop, например "crop=iw:iw*16/9" для вертикали из 4K.
# Результат: media/clips/<имя>/0001.jpg … и media/clips/<имя>.m4a; в конце печатает число кадров (для data-n).
set -e
src="$1"; ss="$2"; dur="$3"; name="$4"; w="${5:-1080}"; crop="${6:-null}"
out="media/clips/$name"; rm -rf "$out"; mkdir -p "$out"
ffmpeg -v error -ss "$ss" -t "$dur" -i "$src" -vf "$crop,fps=30,scale=$w:-2:flags=lanczos" -q:v 3 "$out/%04d.jpg"
ffmpeg -v error -y -ss "$ss" -t "$dur" -i "$src" -vn -c:a aac -b:a 160k "media/clips/$name.m4a" 2>/dev/null || true
echo "$name: $(ls "$out" | wc -l) кадров"
