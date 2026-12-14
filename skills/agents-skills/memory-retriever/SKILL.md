---
name: memory-retriever
description: "Ghi nhớ và truy xuất ký ức qua đồ thị tri thức (Knowledge Graph Memory), đồng bộ sở thích, ngữ cảnh dự án và quyết định giữa các phiên làm việc."
---

# Kỹ Năng Ghi Nhớ Ký Ức (Knowledge Graph Memory Skill)

Kỹ năng này kết nối trực tiếp với MCP Server `@modelcontextprotocol/server-memory` để Muse Code duy trì một bộ nhớ dài hạn liên tục qua các phiên làm việc.

## 1. Công Cụ Đồ Thị Ký Ức
- `create_entities`: Ghi nhận thực thể mới (ví dụ: `User`, `Project_YOLO12`, `Heritage_Manager`).
- `create_relations`: Tạo liên kết quan hệ (ví dụ: `User -> owns -> Project_YOLO12`).
- `add_observations`: Bổ sung ghi chú thực tế (sở thích công nghệ, cấu hình phần cứng, các quyết định kiến trúc).
- `read_graph` / `search_nodes`: Đọc hoặc tìm kiếm thông tin đã ghi nhớ trong quá khứ.

## 2. Quy Tắc Ghi Nhớ Tự Động
- **Đầu mỗi phiên làm việc**: Tìm kiếm và nạp lại thông tin liên quan đến dự án đang làm việc để nắm bắt ngữ cảnh mà không cần người dùng giải thích lại.
- **Cuối mỗi phiên hoặc khi có quyết định quan trọng**:
  + Tự động lưu lại các sở thích cá nhân của người dùng.
  + Lưu các mốc kiến trúc, đường dẫn dự án và các bài học kinh nghiệm sau khi giải quyết lỗi.
