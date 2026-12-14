# Quy Tắc Bộ Nhớ — agy-memory

Sử dụng trực tiếp các công cụ MCP `agy-memory_memory` (truyền kèm `toolSummary`). Không dùng `grep` hoặc `sqlite3` trực tiếp lên `~/.gemini/antigravity*`.

1. **Theo dõi Bảng Dự Án (Project Blackboard)**: Kiểm tra header khởi động `[agy-memory]` (`id`, `scope`, các mục inline hoặc chỉ mục khóa). Nếu hiển thị chỉ mục khóa, gọi `board_read(conversationId="<id>")` trước khi hành động theo quy tắc dự án hoặc bàn giao đang mở. Nội dung trên bảng luôn ưu tiên hơn bản ghi cũ.
2. **Cập nhật bảng kịp thời**: Gọi `board_post(conversationId="<id>", key="<slug>", body="...")` cho quy tắc dự án, quyết định đã chốt hoặc bàn giao đang mở (`scope="global"` cho tùy chọn cá nhân liên dự án). Truyền `expectedRevision` khi cập nhật hoặc `delete=true` khi hoàn tất bàn giao. Không lưu thông tin bí mật/mật khẩu.
3. **Tra cứu lưu trữ theo phạm vi**: Truyền `conversationId="<id>"` vào `search_sessions` (giới hạn trong dự án hiện tại và loại trừ phiên hiện tại; chỉ truyền `allScopes=true` khi tìm dự án khác). Dùng `mode="file_history"` cho lịch sử sửa/đọc tệp và `mode="error_history"` cho lỗi lệnh/kiểm thử. Không coi 0 kết quả khi `INCOMPLETE SCAN` là không tồn tại. Đọc trực tiếp các tệp `.md` >100 dòng bằng `read_file`.
4. **Swarm worker (không có MCP)**: Chạy `node "<plugin>/dist/mcp-server.mjs" --cli board-read|board-post|search|read ...`.
