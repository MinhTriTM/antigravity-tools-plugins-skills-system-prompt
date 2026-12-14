---
name: motion-effects
description: Xây dựng và tinh chỉnh hệ thống hiệu ứng chuyển động nâng cao (spring physics, motion blur, parallax chiều sâu, particle, shader glow, glitch và chuyển cảnh mượt) cho web và video.
---

# Motion Effects — Hiệu Ứng Chuyển Động & Thị Giác

## Danh Mục Hiệu Ứng Chuẩn
1. **Vật lý lò xo (Spring Physics)**:
   - Tinh chỉnh `mass`, `stiffness`, `damping` theo trọng lượng thị giác của vật thể (thẻ lớn nặng hơn nút nhỏ; tránh rung lắc vô tận).
2. **Chiều sâu & Parallax**:
   - Phân lớp tốc độ `0.3x` (nền xa) / `1.0x` (chủ thể) / `1.4x` (tiền cảnh mờ) kết hợp độ sâu trường ảnh (`blur` nhẹ theo trục Z).
3. **Chuyển cảnh (Transitions)**:
   - Match-cut theo hình học, Whip-pan có motion blur, Mask wipe theo hướng chuyển động chủ thể, Cross-dissolve có kiểm soát độ phơi sáng.
4. **Hiệu năng & Tinh tế**:
   - Ưu tiên thuộc tính tăng tốc GPU (`transform`, `opacity`, `clip-path`, `filter` vừa phải); giữ hiệu ứng phục vụ nội dung, không lạm dụng gây chói mắt.
