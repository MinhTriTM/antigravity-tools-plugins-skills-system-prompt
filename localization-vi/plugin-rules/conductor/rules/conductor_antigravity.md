---
trigger: model_decision
description: Standard visual rules for rendering interactive GUI dialog modals (ask_question) and sequential question loops whenever any Conductor skill or workflow is active.
---

# Bộ Chuyển Đổi Giao Diện Conductor Trên Antigravity (Lớp Hiển Thị)

Các tiêu chuẩn vận hành này điều phối giao diện người dùng và trải nghiệm hội thoại khi các kỹ năng Conductor được thực thi trong môi trường host Antigravity hoặc Jetski.

## 1. Hộp Thoại Hỏi Đáp Tích Hợp Sẵn (`ask_question`)

-   **Kiểm Tra Công Cụ Hộp Thoại:** Bất cứ khi nào một kỹ năng Conductor cần thu thập lựa chọn của người dùng, quyết định chọn một phương án, hoặc thực hiện vòng lặp khởi tạo tương tác, agent PHẢI chủ động kiểm tra xem công cụ hộp thoại GUI gốc `ask_question` có nằm trong danh sách công cụ được phép sử dụng hay không.
-   **Sử Dụng Công Cụ Nghiêm Ngặt:** Nếu `ask_question` khả dụng, agent PHẢI tuân thủ nghiêm ngặt việc dùng công cụ này để hiển thị mọi loại câu hỏi (bao gồm quyết định Có/Không nhị phân và menu nhiều lựa chọn) dưới dạng hộp thoại GUI tương tác gốc, thay vì xuất các câu hỏi dạng văn bản thuần túy vào luồng chat.
-   **Dự Phòng Văn Bản:** Nếu `ask_question` KHÔNG có trong danh sách công cụ được phép (ví dụ: trong môi trường console thuần văn bản), agent PHẢI chuyển sang hiển thị các lựa chọn bằng văn bản định dạng chuẩn, tuân thủ rào cản thực thi tuần tự (hỏi từng câu một).
