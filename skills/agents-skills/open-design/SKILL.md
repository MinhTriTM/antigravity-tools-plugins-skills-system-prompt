---
name: open-design
description: Quy chuẩn hệ thống thiết kế mở (open-design protocol). Hướng dẫn AI Agent khởi tạo và quản trị tệp DESIGN.md làm nguồn chân lý duy nhất (Single Source of Truth), quản lý design tokens, thành phần UI có thể tái sử dụng và tạo dựng các landing page mang phong cách ấn bản xuất bản (Editorial).
---

# Open Design System — Quy Chuẩn Thiết Kế Mở Cho AI Agent

Kỹ năng này hướng dẫn AI Agent thiết lập và tuân thủ giao thức **Open Design** (`nexu-io/open-design`). Nó giúp chuyển hóa các ý tưởng trừu tượng thành hệ thống thiết kế có cấu trúc rõ ràng thông qua tệp `DESIGN.md`.

---

## 1. Giao Thức `DESIGN.md` — Nguồn Chân Lý Duy Nhất

Khi bắt đầu một dự án giao diện mới, AI Agent phải khởi tạo hoặc đọc tệp `DESIGN.md` ở thư mục gốc:

```markdown
# Design System Specification

## 1. Brand Essence & Moodboard
- **Phong cách cốt lõi**: Neo-brutalist / Precision Editorial / High-tech Minimalist
- **Cảm xúc chủ đạo**: Nghiêm túc, đáng tin cậy, sắc nét, công nghệ cao.

## 2. Design Tokens
- **Bảng màu (Color Palette)**:
  - Background Base: `#0B0F19`
  - Surface Elevated: `#111827`
  - Border Subtlety: `#1F2937`
  - Primary Accent: `#00F0FF` (Cyan Electric)
  - Text Primary: `#F9FAFB`
  - Text Muted: `#9CA3AF`
- **Typography Scale**:
  - Display Large: `4.5rem` / Line-height `1.1` / Weight `800`
  - Heading 1: `2.5rem` / Line-height `1.2` / Weight `700`
  - Body Regular: `1rem` / Line-height `1.6` / Weight `400`
- **Spacing System**: Base 4px (4, 8, 12, 16, 24, 32, 48, 64, 96, 128px)
- **Border Radius**: Sharp (0px cho Brutalism) hoặc Subtle Curve (6px - 10px).
```

---

## 2. Quy Chuẩn Thành Phần (Component Architecture)

Mọi component đều phải phụ thuộc vào tokens trong `DESIGN.md`, không hardcode giá trị màu hay khoảng cách:

```tsx
// Ví dụ button chuẩn token
export const ActionButton: React.FC<{ children: React.ReactNode; variant?: 'primary' | 'ghost' }> = ({ children, variant = 'primary' }) => {
  const baseStyles = "px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2";
  const variants = {
    primary: "bg-[#00F0FF] text-black hover:bg-[#38bdf8] hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] active:scale-95",
    ghost: "bg-transparent text-[#F9FAFB] border border-[#1F2937] hover:border-[#00F0FF] hover:bg-[#111827]"
  };

  return (
    <button className={`${baseStyles} ${variants[variant]}`}>
      {children}
    </button>
  );
};
```

---

## 3. Editorial Landing Page Generation

Khi người dùng yêu cầu tạo trang đích hoặc bài thuyết trình web:
- **Hero Section**: Typographic statement ấn tượng với typography cỡ lớn, đi kèm một hình ảnh/canvas 3D tương tác.
- **Storytelling Flow**: Chia mạch câu chuyện theo từng block rõ ràng (Problem → Solution → Proof → Call to Action).
- **Interactive Feedback**: Đảm bảo mọi thành phần có micro-interaction phản hồi mượt mà.
