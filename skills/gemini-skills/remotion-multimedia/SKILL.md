---
name: remotion-multimedia
description: Hướng dẫn xử lý Multimedia, trích xuất frame, cắt ghép video, xử lý âm thanh, tích hợp Mediabunny/WebCodecs và tự động hóa FFmpeg để convert Video sang GIF chất lượng cao.
---

# Remotion Multimedia & FFmpeg Automation

## 1. Tạo Ảnh Động GIF Bằng FFmpeg (2-Pass Palette)
```bash
ffmpeg -ss 00:00:02 -t 00:00:05 -i input.mp4 -vf "fps=15,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5" -loop 0 output.gif
```

## 2. Trích Xuất Frame Hình & Cắt Ghép Video
```bash
ffmpeg -ss 00:00:03.500 -i input.mp4 -vframes 1 -q:v 2 output_frame.png
ffmpeg -ss 00:00:10 -to 00:00:25 -i input.mp4 -c copy cut_video.mp4
```
