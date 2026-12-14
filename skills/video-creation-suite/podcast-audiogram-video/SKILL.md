---
name: podcast-audiogram-video
description: Biến tệp âm thanh podcast, sách nói hoặc bản thu giọng đọc thành video Audiogram bắt mắt có ảnh bìa, sóng âm động nhảy theo nhịp (FFmpeg showwaves/showfreqs), thanh tiến trình và phụ đề chạy chữ.
---

# Podcast & Audiogram Video — Tạo Video Sóng Âm Tự Động

## Lệnh FFmpeg Tạo Video Sóng Âm Nhanh (1080×1080 hoặc 1920×1080)
```bash
ffmpeg -loop 1 -i cover.png -i podcast.mp3 -filter_complex   "[1:a]showwaves=s=1200x220:mode=cline:rate=30:colors=0x38bdf8|0xa855f7[waves];    [0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080[bg];    [bg][waves]overlay=(W-w)/2:H-h-120:shortest=1[v]"   -map "[v]" -map 1:a -c:v libx264 -pix_fmt yuv420p -c:a aac -b:a 192k audiogram.mp4
```
- Có thể thay `showwaves` bằng `showfreqs=mode=bar:fscale=log:ascale=sqrt` để tạo cột phổ nhạc (equalizer bars) cực đẹp, và kết hợp `subtitles=subs.srt` để hiện lời thoại ngay phía trên sóng âm.
