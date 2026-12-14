---
trigger: model_decision
description: Guardrails for building the filter parameter on Zoho Projects task list tools (get_tasks_by_project, get_tasks_by_portal, get_task_count)
alwaysApply: false
---

# Quy Tắc An Toàn Bộ Lọc Task

Nạp kỹ năng `zoho-projects-tasks` (`references/tasks-filters.md`) để xem đầy đủ quy tắc bộ lọc và mã lỗi.

- `filter` là một chuỗi JSON. Kết hợp các tiêu chí bằng toán tử viết hoa `AND` / `OR`; viết thường sẽ bị từ chối với lỗi `PATTERN_NOT_MATCHED`. Tối đa 10 tiêu chí.
- Ngày tháng chỉ dùng định dạng `YYYY-MM-DD`. Dấu thời gian ISO (ISO timestamps) và giá trị epoch sẽ bị từ chối.
- Các giá trị trạng thái, picklist và tag trong bộ lọc phải là option ID, không bao giờ dùng tên hiển thị.
- Không bao giờ dùng `current_login_user` cho `owner`: cách này trả về 0 dòng. Hãy lọc `owner` bằng ZPUID của người dùng.
- Lọc theo `tasklist_id`, không bao giờ lọc theo tên danh sách task (sẽ trả về lỗi 500).
- Khi không truyền bộ lọc, `get_tasks_by_project` trả về cả task đang mở và đã đóng trong khi `get_task_count` chỉ đếm các task đang mở.
- Bộ lọc issue sử dụng quy tắc khác (viết thường `and` / `or`); xem kỹ năng `zoho-projects-issues`.
