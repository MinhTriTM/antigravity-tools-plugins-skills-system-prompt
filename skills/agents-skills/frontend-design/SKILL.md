---
name: frontend-design
description: Hướng dẫn chuyên sâu về thiết kế giao diện UI/UX và đồ họa bằng mã nguồn (HTML5 Canvas, SVG, CSS Architecture). Giúp AI Agent loại bỏ các mẫu thiết kế AI sáo rỗng (purple gradients, generic cards), định hình phong cách thẩm mỹ riêng biệt, phối màu nghệ thuật, layout tương tác cao và chuyển động mượt mà.
---

# Frontend Design — Kỹ Năng Thiết Kế Giao Diện & Đồ Họa Nghệ Thuật Bằng Code

Kỹ năng này hướng dẫn AI Agent suy nghĩ như một Giám đốc Nghệ thuật (Art Director) và Kỹ sư Thiết kế Cấp cao (Design Engineer). Khi xây dựng giao diện hoặc tạo hình ảnh bằng code, AI cần vượt qua các khuôn mẫu nhàm chán thường thấy của AI.

---

## 1. Loại Bỏ "Lỗi Nhận Diện AI" (Anti-AI Clichés)

AI thường có xu hướng tạo ra giao diện giống nhau: nền đen viền tím tím neon (`indigo-600 / purple-500`), font Inter mặc định, card bo góc tròn trĩnh giống hệt nhau.

### Quy tắc loại bỏ:
- **Tuyệt đối không lạm dụng Gradient Tím/Hồng** trừ khi người dùng yêu cầu rõ phong cách Cyberpunk/Synthwave.
- **Đa dạng hóa Typeface**: Phối hợp font có cá tính:
  + *Editorial / Sang trọng*: Playfair Display, Cinzel, Cormorant Garamond kết hợp Neue Haas Grotesk hoặc Plus Jakarta Sans.
  + *Kỹ thuật / Hiện đại*: JetBrains Mono, Fira Code, Space Grotesk.
  + *Tối giản / Brutalist*: Syne, Clash Display, Cabinet Grotesk.
- **Hệ thống màu sắc có chiều sâu (Color Tokens)**: Sử dụng các sắc thái off-white (`#f8fafc`, `#f1f5f9`), slate charcoal (`#090d16`, `#0f172a`), kết hợp các màu nhấn bất đối xứng (electric cobalt `#2563eb`, warm amber `#f59e0b`, sage green `#10b981`).

---

## 2. Kỹ Thuật Vẽ Đồ Họa & Tạo Ảnh Bằng HTML5 Canvas

Khi cần tạo ảnh nghệ thuật hoặc hình ảnh minh họa bằng JavaScript/TypeScript:

```javascript
// Tạo hình học đối xứng fractal hoặc generative art
function drawGenerativeArt(canvas, seed = 42) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  
  // Nền tối thanh lịch
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0a0a0f');
  bgGrad.addColorStop(1, '#12131c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Lớp ánh sáng hạt (Noise & Glow)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const radius = 180 + Math.sin(i * 0.5) * 60;
    const x = width / 2 + Math.cos(angle) * radius;
    const y = height / 2 + Math.sin(angle) * radius;

    const glow = ctx.createRadialGradient(x, y, 0, x, y, 120);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
    glow.addColorStop(0.5, 'rgba(99, 102, 241, 0.15)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
```

---

## 3. Tạo Đồ Họa Vector SVG Nghệ Thuật (Procedural SVG)

Tạo hình minh họa icon/banner bằng SVG sắc nét, có thể co giãn vô hạn:

```html
<svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="noiseFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.07 0" />
    </filter>
    <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
  </defs>
  
  <!-- Nền và bộ lọc Noise tinh tế -->
  <rect width="100%" height="100%" fill="#090a0f" />
  <rect width="100%" height="100%" filter="url(#noiseFilter)" />
  
  <!-- Hình khối đa giác góc cạnh hiện đại -->
  <polygon points="200,60 330,140 330,280 200,350 70,280 70,140" fill="url(#primaryGrad)" fill-opacity="0.25" stroke="#60a5fa" stroke-width="2" />
</svg>
```

---

## 4. Bố Cục UI & Micro-Interactions (Framer Motion / Tailwind)

- Sử dụng lưới bất đối xứng (Bento Grid) có điểm nhấn rõ ràng thay vì các ô có kích thước đều đặn.
- Áp dụng các hiệu ứng chuyển động có quán tính (Spring physics) thay vì ease-in-out phẳng.
- Hiệu ứng phản hồi xúc giác thị giác: hover elevation, border highlight theo vị trí con trỏ chuột (Mouse tracking spotlight).
