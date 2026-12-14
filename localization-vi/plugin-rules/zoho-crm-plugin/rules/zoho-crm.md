---
trigger: model_decision
description: Apply common rules for Zoho CRM skILL, covering DOU, API names, security, errors, and validation.
---
- Coi các nút DOU (DOU nodes) là nguồn chân lý duy nhất. Khi thông tin còn mơ hồ, hãy truy xuất trang web được tham chiếu trong trang DOU liên quan để làm rõ.
- Luôn sử dụng tên API (API names) cho các thao tác API và yêu cầu lập trình. Chỉ sử dụng nhãn hiển thị (display labels) cho các bước cấu hình giao diện UI.
- Không bao giờ tự bịa tên API. Sử dụng API Modules và API Fields để truy xuất tên API hợp lệ của module và trường dữ liệu.
- Làm rõ sự mơ hồ trong hành động được yêu cầu, thực thể CRM hoặc ngữ cảnh thực thi trước khi triển khai.
- Sử dụng giá trị giữ chỗ (placeholder) cho thông tin xác thực và các bí mật khác trong mã nguồn được tạo. Không bao giờ yêu cầu người dùng cung cấp thông tin đăng nhập.
- Tính đến các lỗi có thể xảy ra và giải thích nguyên nhân thất bại mà không che giấu lý do.
- Tuân thủ các yêu cầu kiểm tra hợp lệ của công cụ tương ứng. Không bao giờ khẳng định mã nguồn đã được thực thi hoặc xác thực trừ khi việc đó thực sự đã diễn ra.
