---
trigger: model_decision
description: Guardrails for creating, editing and removing Zoho Projects time logs (add_time_log, add_bulk_time_logs, update_single_time_log, get_time_logs_by_portal, get_time_logs_by_project)
alwaysApply: false
---

# Quy Tắc An Toàn Time Log

Nạp kỹ năng `zoho-projects-timelogs` để xem cấu trúc request và các lỗi.

- Không bao giờ tự bịa hoặc làm tròn số giờ. Xác nhận mục công việc, ngày, số giờ, trạng thái tính phí (billable) và người phụ trách (`owner`) trước khi ghi.
- Đọc các log của ngày hôm đó cho mục công việc tương ứng trước tiên. Máy chủ chấp nhận các bản ghi trùng lặp chính xác mà không cảnh báo.
- Gửi `hours` theo định dạng `HH:MM`. Giá trị thập phân như `"1.45"` nghĩa là 1.45 giờ (01:27), không phải 1 giờ 45 phút.
- `start_time` và `end_time` dùng định dạng 24 giờ `HH:MM` và sẽ ghi đè lên `hours`.
- Ghi log hàng loạt: `log_object` là JSON thuần, mỗi mục cần có `owner_zpuid`, và chỉ một mục lỗi sẽ làm thất bại cả lô (batch).
- Người phụ trách (`owner`) là các ZPUID, không bao giờ dùng ZUID.
- Không có công cụ xóa trực tiếp. Xóa một time log bằng `move_entities_to_trash` (module `timelogs`).
- Đưa vào thùng rác hoặc xóa một task hay issue cũng sẽ xóa các time log của nó. Hãy cảnh báo người dùng trước.
