---
name: pdf-reader
description: "Đọc, trích xuất văn bản, bảng biểu, tóm tắt và phân tích chuyên sâu mọi tệp PDF bằng MCP PDF và Python."
---

# Kỹ Năng Đọc Và Phân Tích PDF (PDF Reader Skill)

Kỹ năng này trao cho Muse Code năng lực đọc hiểu và trích xuất thông tin toàn diện từ mọi tài liệu PDF trên máy hoặc từ đường dẫn.

## 1. Công Cụ Hỗ Trợ
- **MCP Server PDF**: `@modelcontextprotocol/server-pdf`
  + `load_pdf`: Tải tệp PDF vào bộ nhớ đệm
  + `get_text`: Trích xuất văn bản theo trang hoặc toàn bộ tài liệu
  + `get_metadata`: Đọc thông tin tác giả, tiêu đề, ngày tạo, số trang
- **Python Fallback Engine**:
  + Trong trường hợp cần trích xuất bảng biểu phức tạp hoặc OCR hình ảnh, sử dụng `uv run` hoặc `python` với `pypdf`, `pdfplumber` hoặc `pymupdf`.

## 2. Quy Trình Xử Lý
1. **Xác định đường dẫn PDF**: Kiểm tra tệp tồn tại trên ổ đĩa.
2. **Trích xuất mục lục & cấu trúc**: Nắm bắt số trang, tiêu đề chính, các phần quan trọng.
3. **Phân tích nội dung**:
   - Trích xuất chính xác số liệu, công thức, bảng biểu.
   - Giữ nguyên cấu trúc văn bản khi chuyển đổi sang Markdown.
4. **Tóm tắt & Trả lời**: Trình bày câu trả lời trực quan, kèm trích dẫn số trang cụ thể để người dùng dễ tra cứu.
