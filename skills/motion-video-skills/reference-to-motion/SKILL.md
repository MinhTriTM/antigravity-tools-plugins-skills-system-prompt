---
name: reference-to-motion
description: Phân tích video tham chiếu theo từng khung hình (nhịp cắt, easing, quỹ đạo camera, nhịp điệu) và chuyển hóa thành mã nguồn chuyển động (Remotion, HyperFrames, GSAP, Three.js) hoặc prompt video có kiểm soát.
---

# Reference-to-Motion — Chuyển Đổi Video Tham Chiếu Thành Chuyển Động

## Quy Trình 4 Bước
1. **Trích xuất nhịp & khung hình khóa (Keyframes)**:
   - Dùng `ffprobe`/`ffmpeg` trích xuất FPS, thời lượng, các điểm chuyển cảnh (shot boundaries) và bảng ảnh contact sheet.
2. **Lập bảng Choreography (Shot-by-Shot)**:
   - Ghi nhận từng shot: `[start_frame -> end_frame]`, nhịp cảm xúc, loại chuyển động (dolly, pan, scale, stagger), và đường cong gia tốc (`cubic-bezier` / `spring`).
3. **Ánh xạ sang mã nguồn thực thi**:
   - Remotion / HyperFrames: chuyển thành `<Sequence>`, `interpolate()`, `spring()`.
   - Web / UI: chuyển thành GSAP Timeline hoặc CSS keyframes có biến thời gian chuẩn hóa.
4. **Kiểm chứng đối chiếu**:
   - Render lại các mốc frame quan trọng và so sánh trực quan nhịp độ với video tham chiếu gốc.
