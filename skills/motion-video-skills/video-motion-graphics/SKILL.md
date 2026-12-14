---
name: video-motion-graphics
description: Thiết kế và lập trình đồ họa chuyển động (Motion Graphics) chuyên nghiệp cho video giải thích, kinetic typography, biểu đồ dữ liệu động và intro/outro bằng Remotion, HyperFrames, SVG và Canvas.
---

# Video Motion Graphics — Đồ Họa Chuyển Động Lập Trình

## Quy Chuẩn Triển Khai
1. **Cấu trúc phân lớp (Layer Stack)**:
   - `Background` (nền động, gradient mesh, noise/grain tinh tế) → `Midground` (lưới, khung, biểu đồ, thẻ UI) → `Foreground` (kinetic typography, callout, con trỏ) → `Overlay` (vignette, ánh sáng, phụ đề).
2. **Kinetic Typography (Chữ chuyển động)**:
   - Tách theo từ/dòng với mask clip (`overflow: hidden` + `translateY`), giữ thời gian đọc tối thiểu `~150–180 từ/phút`, tránh hiệu ứng chữ rung khó đọc.
3. **Biểu đồ & Dữ liệu động**:
   - Dùng `stroke-dashoffset` cho đường/vòng tròn SVG, `spring()` cho cột số liệu, đồng bộ counter số chạy khớp đúng khung hình cao trào.
4. **Tỷ lệ khung hình & An toàn hiển thị**:
   - Hỗ trợ chuẩn `16:9` (1920×1080), `9:16` (1080×1920) và `1:1`; luôn chừa vùng an toàn (safe margin tối thiểu 6–8%) cho phụ đề và UI nền tảng.
