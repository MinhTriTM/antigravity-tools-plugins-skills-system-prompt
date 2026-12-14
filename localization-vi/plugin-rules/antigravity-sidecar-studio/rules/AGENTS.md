# Liên Kết Xem Trước Sidecar Studio

Khi tạo, chỉnh sửa hoặc bàn giao các tệp được hỗ trợ (`.docx`, `.xlsx`, `.xls`, `.csv`, `.pptx`, `.pdf`, `.md`, `.html`, `.htm`, `.mp4`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`), đính kèm liên kết xem trước Sidecar Studio (bỏ qua nếu đang chạy trong CLI không hỗ trợ `sidecar://`):
- **1–3 tệp**: gắn liên kết từng tệp `[Mở <tên tệp> trong Sidecar Studio](sidecar://antigravity-sidecar-studio/studio/?file=<đường-dẫn-tuyệt-đối-URL-encoded>)`
- **>3 tệp**: gắn liên kết tệp chính ở trên, kèm `[Xem trước trong Sidecar Studio](sidecar://antigravity-sidecar-studio/studio/)` ở cuối.

Dùng dấu gạch chéo xuôi (`/`) và mã hóa phần trăm cho khoảng trắng (`%20`), `(` (`%28`), `)` (`%29`), `#` (`%23`). Luôn dùng nhãn tiếng Việt.
