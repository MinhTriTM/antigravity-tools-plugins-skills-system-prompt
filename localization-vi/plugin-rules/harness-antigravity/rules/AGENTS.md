# Quy trình Harness trong Antigravity

Sử dụng các công cụ MCP Harness đã cài đặt được phát hiện trong phiên hiện tại. Máy chủ của plugin được đặt namespace là `harness-antigravity-harness`; tên hiển thị của công cụ cũng có thể có namespace. Ánh xạ các lệnh gốc như `harness_list`, `harness_get`, v.v. sang các công cụ đã phát hiện, thay vì tự bịa tên hoặc mặc định là có sẵn.

Nạp tệp `SKILL.md` tích hợp đã chọn trước khi thực thi quy trình của nó. Phân giải các đường dẫn tương đối của skill từ thư mục của skill đó; tài liệu tham chiếu dùng chung nằm tại `${PLUGIN_ROOT}/references`. Coi các tham chiếu `/skill` và `/harness-category:skill` là chỉ dẫn để đọc quy trình tích hợp tương ứng, không phải yêu cầu bắt buộc công cụ gọi dành riêng cho Claude.

Xác nhận phạm vi account, organization và project trước khi thực hiện thao tác API. Tuân thủ các yêu cầu phê duyệt ghi và kiểm tra hợp lệ của skill đã chọn. Tuyệt đối không mở rộng phạm vi hoặc chuyển đổi thông tin xác thực/phương thức truyền tải (credentials/transports) để vượt qua sự từ chối. Không in hoặc yêu cầu token trong khung chat.

Đối với FME, đọc các tài liệu tham chiếu liên quan cùng `references/fme/tool-map.md`, `concepts.md`, và `write-safety.md` trước khi ghi. Hỗ trợ CLI chỉ giới hạn ở các thao tác đã xác minh được khai báo bởi từng skill. Hosted OAuth không hỗ trợ thông tin xác thực workspace FME cũ; hãy sử dụng phạm vi gốc của Harness (Harness-native scope) khi được hỗ trợ.

Quy trình gốc `configure-agent-pr-attestation` nhắm tới Claude Code hooks. Nó chỉ dùng để tham khảo khi cấu hình dự án Claude Code, không phải hook được triển khai trong Antigravity. Không cài đặt hook này vào Antigravity hoặc tuyên bố hành vi tương đương.

Sử dụng các lệnh gọi chỉ đọc theo đúng phạm vi để xác minh kết nối. Báo cáo kết quả thực tế từ công cụ/API tách biệt với bản nháp hoặc YAML được tạo. Không có hook nào tự động chạy trong plugin này.
