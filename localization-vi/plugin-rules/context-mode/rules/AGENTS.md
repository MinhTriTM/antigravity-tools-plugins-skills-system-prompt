# Tiêu Chuẩn Quản Lý Ngữ Cảnh — Context Mode

Khi `context-mode` hoạt động, tuân thủ các quy tắc ngân sách ngữ cảnh sau:

1. **Giới hạn đọc mỗi lần gọi vs Cửa sổ ngữ cảnh LLM**:
   - Giới hạn cắt đọc (mặc định 8 KB mỗi tệp/lệnh) là giới hạn cho từng thao tác tool đơn lẻ do `PreToolUse` áp dụng để tránh phình token.
   - Đây **KHÔNG phải** giới hạn cửa sổ ngữ cảnh của LLM. Các tệp hoặc output nhỏ hơn ngưỡng cắt vẫn đọc trực tiếp bình thường.
2. **Tìm kiếm trong tệp & thư mục (Ưu tiên `ctx_search`)**:
   - Ưu tiên `ctx_search(queries: [...], path: "đường/dẫn")` khi tìm hàm, biểu tượng, mẫu lỗi trong tệp/thư mục. Truyền phạm vi hẹp; truyền `path` để tự động lập chỉ mục tệp mới/đã sửa.
   - Với tệp log/chuỗi thời gian, truyền `reverse: true` để kiểm tra lỗi mới nhất ở cuối tệp trước.
   - Chỉ đọc trực tiếp bằng `StartLine`/`EndLine` khi đã biết chính xác vùng dòng cần xem, hoặc lọc bằng script qua `ctx_execute`.
3. **Không đổ log thô không giới hạn**: Không chạy `cat`, `Get-Content`, `type`, `git log` không phân trang ra stdout; luôn giới hạn số dòng hoặc chạy qua `ctx_execute`.
4. **Kiểm tra trạng thái**: Gọi `ctx_stats` hoặc `ctx_doctor` bất cứ lúc nào để xem mức tiết kiệm token và giới hạn hiện tại.
