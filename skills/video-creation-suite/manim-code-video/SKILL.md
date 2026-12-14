---
name: manim-code-video
description: Lập trình video giải thích toán học, thuật toán, cấu trúc dữ liệu, sơ đồ kiến trúc và trực quan hóa khoa học chuẩn 3Blue1Brown bằng Python (Manim Community Edition, MoviePy và Matplotlib).
---

# Manim & Python Code Video — Làm Video Bằng Mã Python

## Công Cụ Cốt Lõi
1. **Manim Community Edition (`manim`)**:
   - Cài đặt: `pip install manim` (cần FFmpeg; tùy chọn MiKTeX/TeXLive nếu render LaTeX).
   - Render nhanh xem trước (480p15): `manim -pql scene.py MyScene`
   - Render chuẩn sản xuất (1080p60): `manim -qh scene.py MyScene`
   - Render 4K60: `manim -qk scene.py MyScene`
2. **MoviePy & Pillow**:
   - Tự động ghép nhiều clip, chèn chữ động, tạo slideshow dữ liệu từ CSV/JSON và đồng bộ với tệp giọng đọc `.mp3` từ skill `free-tts`.
3. **Nguyên Tắc Đạo Diễn Video Giải Thích**:
   - Mỗi cảnh (`Scene`) chỉ truyền đạt **1 ý tưởng chính**, dùng `Transform` / `ReplacementTransform` để nối mạch tư duy thay vì xóa đột ngột.
   - Luôn chừa `self.wait(0.8)`–`1.5` ở cuối mỗi ý để khớp nhịp giọng đọc thuyết minh.
