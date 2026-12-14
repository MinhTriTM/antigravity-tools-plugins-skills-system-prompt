---
name: skill-creator
description: Hướng dẫn AI Agent tự động thiết kế, xây dựng và đóng gói các Agent Skills mới theo chuẩn kỹ năng mở (SKILL.md protocol). Hỗ trợ xuất bản các gói kỹ năng tùy chỉnh phục vụ mọi tác vụ ngách.
---

# Skill Creator — Kỹ Năng Tự Động Thiết Kế & Đóng Gói Agent Skills

Kỹ năng này huấn luyện AI Agent khả năng tự động tạo mới, kiểm thử và đóng gói các kỹ năng (Agent Skills) theo tiêu chuẩn mở (`SKILL.md`), tương thích đồng thời với Claude Code, Cursor, Gemini CLI và Copilot.

---

## 1. Cấu Trúc Chuẩn Của Một Agent Skill

Mỗi skill được tổ chức thành một thư mục riêng biệt:

```
ten-skill/
├── SKILL.md              # [Bắt buộc] Tệp hướng dẫn chính có chứa metadata YAML frontmatter
├── reference.md          # [Tùy chọn] Tài liệu chi tiết, bảng tra cứu API hoặc kiến trúc
└── scripts/              # [Tùy chọn] Các mã nguồn thực thi hỗ trợ tự động hóa
```

---

## 2. Định Dạng Chuẩn Của Tệp `SKILL.md`

Tệp `SKILL.md` bắt buộc phải có phần mở đầu bằng YAML frontmatter:

```markdown
---
name: ten-skill-chuan-kebab-case
description: Mô tả ngắn gọn từ 1-3 câu giải thích rõ kỹ năng này làm gì, giải quyết vấn đề gì và khi nào AI Agent nên tự động kích hoạt kỹ năng này.
---

# Tên Kỹ Năng

Mô tả tổng quan mục đích và phạm vi ứng dụng.

## 1. Hướng Dẫn Từng Bước (Workflows & Procedures)
Nêu rõ các bước hành động cụ thể cho Agent.

## 2. Mã Nguồn Mẫu (Reference Implementations)
Cung cấp các đoạn code chuẩn chỉnh, sạch, an toàn và có chú thích rõ ràng.

## 3. Các Lỗi Phổ Biến & Cách Phòng Tránh (Edge Cases & Guardrails)
Cảnh báo các lỗi thường gặp khi triển khai.
```

---

## 3. Quy Trình Tạo Skill Mới Cho Người Dùng

Khi người dùng yêu cầu: *"Hãy tạo cho tôi một skill làm X"*:
1. **Xác định phạm vi & Tên skill**: Đặt tên dạng `kebab-case` ngắn gọn, súc tích (ví dụ: `anime-video-generator`, `blender-automation`).
2. **Soạn thảo YAML Frontmatter**: Viết phần `description` nêu rõ các từ khóa kích hoạt (trigger keywords).
3. **Tổng hợp kiến thức tinh túy**: Đưa các best-practices, các pattern tối ưu, tránh đưa code rườm rà.
4. **Ghi file an toàn**: Lưu vào các thư mục skill hệ thống tương ứng:
   - Toàn cục cho mọi agent: `~/.agents/skills/<ten-skill>/SKILL.md`
   - Claude Code: `~/.claude/skills/<ten-skill>/SKILL.md`
   - Cursor: `~/.cursor/skills/<ten-skill>/SKILL.md`
   - Gemini CLI: `~/.gemini/skills/<ten-skill>/SKILL.md`
