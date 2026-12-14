---
name: code-writer
description: "Tự động thiết kế kiến trúc, sinh mã nguồn chất lượng cao, triển khai code hoàn chỉnh, kiểm thử và debug chuyên nghiệp."
---

# Kỹ Năng Lập Trình & Gõ Code Chuyên Nghiệp (Code Writer Skill)

Kỹ năng này hướng dẫn Muse Code thực thi nhiệm vụ lập trình từ đầu đến cuối một cách tự chủ, an toàn và chuẩn mực.

## 1. Nguyên Tắc Lập Trình Bất Biến
- **Không bao giờ viết code dở dang / placeholder**: Không dùng `// TODO: implement later` hay code giả lập; luôn cung cấp mã nguồn hoàn chỉnh có thể chạy được ngay.
- **Ghi tệp an toàn (Atomic Write)**:
  + Luôn tạo tệp tạm `.tmp` hoặc kiểm tra trước khi ghi đè để không làm mất mát dữ liệu hiện có.
- **Tiêu chuẩn mã nguồn**:
  + Tuân thủ Clean Code, SOLID và cấu trúc phân tầng (UI - Logic - Data).
  + Xử lý ngoại lệ đầy đủ (`try/catch`), logging rõ ràng và có kiểm thử đơn vị kèm theo.
  + Chú thích code (comments) bằng Tiếng Việt rõ ràng, dễ hiểu.

## 2. Quy Trình 4 Bước Khi "Gõ Code"
1. **Phân tích yêu cầu & Khảo sát**: Đọc các tệp hiện có trong dự án trước khi chỉnh sửa.
2. **Thiết kế giải pháp**: Phác thảo cấu trúc file, kiểu dữ liệu, interface và hàm xử lý.
3. **Triển khai mã nguồn**: Viết mã đầy đủ vào các tệp mục tiêu bằng các công cụ tệp của agent.
4. **Kiểm thử & Tinh chỉnh**: Chạy kịch bản kiểm thử hoặc biên dịch thử để đảm bảo mã chạy thành công 100% trước khi bàn giao.
