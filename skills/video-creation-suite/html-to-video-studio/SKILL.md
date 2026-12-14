---
name: html-to-video-studio
description: Tạo video chuyên nghiệp trực tiếp từ mã HTML, CSS, SVG, Canvas và GSAP bằng trình duyệt không đầu (Playwright/Chromium) kết hợp FFmpeg hoặc HyperFrames, xuất MP4/WebM sắc nét 60fps hỗ trợ nền trong suốt.
---

# HTML-to-Video Studio — Làm Video Bằng HTML/CSS/JS

## Khi Nào Dùng
- Tạo intro/outro, quảng cáo SaaS UI, trình diễn sản phẩm web, thẻ thông báo động, video giải thích tương tác bằng HTML/CSS/SVG/GSAP mà không cần phần mềm dựng phim nặng.

## Kiến Trúc Kết Xuất Chuẩn (Frame-Accurate)
1. **Thiết kế khung hình cố định**:
   - Đặt `width: 1920px; height: 1080px` (hoặc `1080x1920` cho Shorts/TikTok), `overflow: hidden`.
   - Khóa thời gian animation theo hàm `window.seekTo(timeSec)` (ví dụ dùng `gsap.timeline({ paused: true }).seek(t)` hoặc biến CSS `--t`) để mỗi khung hình render chính xác 100% không bị giật/rớt frame.
2. **Chụp chuỗi khung hình bằng Playwright & ghép bằng FFmpeg**:
   - Dùng kịch bản mẫu `scripts/render_html_video.py` hoặc plugin `hyperframes` để chụp từng frame ở `30fps`/`60fps` và mã hóa H.264 (`-pix_fmt yuv420p -crf 18`).
3. **Xuất nền trong suốt (Overlay)**:
   - Dùng `omit_background=True` khi chụp PNG và nén bằng `libvpx-vp9` (`.webm`) hoặc `prores_ks` (`.mov`) để chồng lên video khác.
