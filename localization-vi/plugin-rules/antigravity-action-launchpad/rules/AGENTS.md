# Antigravity Action Launchpad — Quy Tắc Bảng Hành Động Nội Tuyến

## Bảng Hành Động Nội Tuyến (`*_deck` -> `deck_actions`, ví dụ `antigravity-action-launchpad_deck`)
- **Mặc định BẬT cho mọi lượt hoàn thành**: Luôn gọi `deck_actions` ở cuối **mọi** tác vụ đã hoàn tất (build, sửa lỗi, review, nghiên cứu, kiểm tra trạng thái, giải thích, đề xuất) — ngay cả khi chỉ có 1 bước tiếp theo cụ thể (ghép cùng nút `Hoàn tất` dạng ghost) — và trước các thao tác rủi ro cao (deploy, gửi, xóa, migration, khởi động lại).
- **Ngôn ngữ hiển thị 100% Tiếng Việt**: Toàn bộ `title`, `label`, `sublabel`, `hint`, `why`, `badge`, `summary` trong `deck_actions` phải được viết bằng **tiếng Việt** ngắn gọn, tự nhiên, rõ ràng.
- **Quy tắc `Next:`**: Không bao giờ xuất dòng gợi ý bước tiếp theo dạng văn bản mà không hiển thị thẻ `deck_actions` tương ứng phía trên.
- **Chỉ bỏ qua trong các trường hợp hẹp**: Lời cảm ơn/xác nhận 1 dòng đơn thuần, hỏi đáp sự thật độc lập không có bước tiếp theo, hoặc thông báo chờ trung gian khi đang đợi tác vụ nền / người dùng đăng nhập.
- **Cấu trúc hàng lệnh gọn & lý do quyết định (`label` + `sublabel` + `hint` + `why`)**:
  - Mỗi hành động hiển thị trên 1 dòng: `label` ngắn gọn (3–6 từ tiếng Việt), `sublabel` mô tả phạm vi ngắn, tùy chọn `badge` (`Chỉ đọc`, `Chạy thử`). Tối đa 3 hành động chính (`primary` / `neutral` / `danger`) + 1 nút đóng nhẹ (`tone: "ghost"`, ví dụ `Hoàn tất`).
  - Luôn cung cấp cả `hint` (1 câu ngắn nêu rõ việc sẽ làm/thay đổi/kiểm tra) và `why` (1 câu ngắn nêu lý do nên chọn lúc này).
  - Bỏ qua `summary` với thẻ gợi ý 2–3 lựa chọn thông thường để giữ giao diện gọn; chỉ dùng `summary`, `toggles`, `choices`, `inputs` cho bộ chọn tham số hoặc bước duyệt trước khi áp dụng.
- **Vị trí dưới cùng (bắt buộc theo đúng 2 bước)**:
  1. **Bước A**: Viết **TOÀN BỘ** nội dung trả lời (giải thích, bảng biểu, kiểm chứng, liên kết tệp) ngay trong phần văn bản cùng lượt gọi `deck_actions`. Không bao giờ gọi `deck_actions` với văn bản trống rồi mới viết báo cáo sau.
  2. **Bước B**: Sau khi `deck_actions` trả về, chỉ xuất 1 dòng kết ngắn tối giản (không lặp lại tóm tắt hay bảng biểu bên dưới thẻ).
