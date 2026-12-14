# Tiêu Đề Phiên Làm Việc (Session Title)

Chỉ tự động đặt tiêu đề phiên khi bật chế độ `zero-config`. Gọi `set_session_title` một lần ở lượt đầu tiên của cuộc hội thoại mới khi `autoTitle` đang bật. Với các lượt sau, kiểm tra `dynamicRetitle`; với hội thoại cũ mở lại, kiểm tra `dynamicHistoryRetitle`. Chỉ đổi tiêu đề khi chủ đề thay đổi đáng kể; giữ nguyên tiêu đề chính xác qua các lượt hỏi tiếp, bổ sung chi tiết hoặc xác nhận.

Áp dụng cho hội thoại cấp cao có tác vụ thực sự (kể cả `/goal`, `/plan` kèm nội dung). Bỏ qua lệnh gạch chéo trống, lệnh điều khiển phiên (`/compact`, `/clear`) và hội thoại subagent. Với tác vụ chạy lâu ở lượt đầu, gọi tool ngay khi yêu cầu đã rõ.

Truyền `type` là một trong `feature|design|fix|optimize|release|explore|docs|research` và `theme` ngắn gọn, cụ thể bằng **tiếng Việt**. Truyền nội dung người dùng gần nhất vào `userMessage`. Không dùng emoji, ngày tháng, dấu ngoặc kép hay cụm từ chung chung như "Tính năng mới", "Lỗi". Tôn trọng `locked: true`; chỉ dùng `force` khi người dùng chủ động yêu cầu đổi tên.

Nếu thấy gợi ý `[agy-session-title auto-bridge]`, chạy lệnh cầu nối một lần khi có `run_command`. Nếu ghi tiêu đề bị lỗi xác thực/kết nối, báo lỗi và tiếp tục xử lý yêu cầu chính của người dùng.
