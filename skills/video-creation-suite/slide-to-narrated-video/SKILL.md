---
name: slide-to-narrated-video
description: Chuyển đổi tự động bài thuyết trình PowerPoint (PPTX), PDF, Marp Markdown hoặc bộ ảnh slide thành video bài giảng / pitch deck 1080p có giọng thuyết minh tiếng Việt và chuyển cảnh mượt mà.
---

# Slide-to-Narrated-Video — Biến Slide Thành Video Bài Giảng Tự Động

## Quy Trình 3 Bước
1. **Xuất slide thành ảnh PNG 1920×1080**:
   - Từ Marp Markdown: `npx @marp-team/marp-cli slides.md --images png --image-scale 2`
   - Từ PDF: `pdftoppm -png -r 150 slides.pdf slide`
2. **Chuẩn bị kịch bản thuyết minh (`script.json`)**:
   - Dạng `[{"image": "slide-01.png", "text": "Lời thuyết minh slide 1..."}, ...]`.
3. **Kết xuất tự động bằng script đi kèm**:
   ```powershell
   python "$env:USERPROFILE\.gemini\skills\slide-to-narrated-video\scripts\slides_to_video.py" script.json -o lecture.mp4
   ```
   - Tự động gọi `edge-tts` tạo giọng đọc cho từng slide, đồng bộ đúng thời lượng từng ảnh (cộng thêm 0.6s nghỉ thở cuối mỗi slide) và nối thành 1 tệp MP4 hoàn chỉnh.
