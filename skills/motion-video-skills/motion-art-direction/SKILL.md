---
name: motion-art-direction
description: Thiết lập bản đặc tả ngôn ngữ chuyển động (Motion Language Specification) thống nhất về cảm xúc, thang thời gian, đường cong easing và phân cấp thị giác trước khi lập trình animation hoặc dựng video.
---

# Motion Art Direction — Chỉ Đạo Nghệ Thuật Chuyển Động

## Nguyên Tắc Cốt Lõi
1. **Định nghĩa trục cảm xúc (Calm ↔ Kinetic)**:
   - Xác định rõ phong cách: *Editorial tối giản* (chậm, mượt, ít nảy), *SaaS hiện đại* (sắc nét, phản hồi nhanh 180–320ms), hay *Cinematic/Trailer* (tương phản nhịp nhanh–chậm rõ rệt).
2. **Từ vựng Easing & Thang thời gian (Timing Scale)**:
   - `micro` (120–180ms): hover, toggle, phản hồi tức thì.
   - `standard` (280–420ms): chuyển thẻ, mở modal, xuất hiện chữ (`cubic-bezier(0.22, 1, 0.36, 1)`).
   - `dramatic` (650–1200ms): chuyển cảnh lớn, camera reveal, hero entrance.
3. **Phân cấp thị giác (Motion Hierarchy)**:
   - Quy định rõ: thành phần nào là **chủ thể chuyển động chính**, thành phần nào **phụ trợ (stagger 40–80ms)**, và thành phần nào **đứng yên làm điểm neo thị giác**.
4. **Chống rối loạn chuyển động**:
   - Không cho quá 2 nhóm đối tượng di chuyển ngược chiều cùng lúc; luôn có nhịp nghỉ (breathing room) giữa các cao trào.
