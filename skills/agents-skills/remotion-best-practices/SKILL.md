---
name: remotion-best-practices
description: Hướng dẫn chuyên sâu và quy chuẩn tạo video bằng React và TypeScript với Remotion. Bao gồm cấu trúc Composition, Sequence, Animation toán học (interpolate/spring), Audio, Subtitles, hiệu ứng chuyển cảnh, Remotion 3D và lệnh kết xuất video.
---

# Remotion Best Practices — Kỹ Năng Dựng Video Bằng Mã Nguồn React & TypeScript

Kỹ năng này cung cấp toàn bộ quy chuẩn, kiến trúc và mẫu lập trình để AI Agent thiết kế, dựng và kết xuất (render) video chuyên nghiệp thông qua thư viện **Remotion** (`remotion-dev/skills`).

---

## 1. Cấu Trúc Dự Án Remotion Tiêu Chuẩn

Một dự án Remotion chuẩn cần có tệp gốc đăng ký các Composition và các component phân cảnh:

```tsx
// src/Root.tsx
import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={300} // 10 giây tại 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Khởi Đầu Video Remotion",
          subtitle: "Dựng video hoàn toàn bằng mã nguồn React"
        }}
      />
    </>
  );
};
```

---

## 2. Nguyên Tắc Cốt Lõi Về Thời Gian & Chuyển Động

Trong Remotion, **thời gian là số frame (khung hình)**, không dùng `setTimeout`, `setInterval` hay CSS transition dựa trên giây.

### 2.1 Lấy frame hiện tại và cấu hình video
```tsx
import { useCurrentFrame, useVideoConfig, AbsoluteFill } from 'remotion';

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  // ...
};
```

### 2.2 Hàm `interpolate` (Biến thiên toán học)
Luôn chỉ định `extrapolateLeft: 'clamp'` và `extrapolateRight: 'clamp'` để tránh giá trị tràn ngoài ý muốn:

```tsx
import { interpolate } from 'remotion';

// Hiệu ứng mờ dần (Fade in) từ frame 0 -> 30
const opacity = interpolate(frame, [0, 30], [0, 1], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});

// Chuyển động trượt (Slide up) từ Y = 50px về Y = 0
const translateY = interpolate(frame, [0, 30], [50, 0], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});
```

### 2.3 Hàm `spring` (Chuyển động vật lý lò xo)
Tạo cảm giác tự nhiên, nảy nhẹ và chuyển động mượt mà:

```tsx
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

const frame = useCurrentFrame();
const { fps } = useVideoConfig();

const scale = spring({
  frame,
  fps,
  config: {
    damping: 12,
    mass: 0.5,
    stiffness: 100,
  },
});
```

---

## 3. Phân Đoạn & Xếp Lớp (Sequencing & Composition)

Sử dụng `<Sequence>` để kiểm soát thời điểm xuất hiện và kết thúc của từng phân cảnh:

```tsx
import { AbsoluteFill, Sequence, Audio, staticFile } from 'remotion';

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0f172a' }}>
      {/* Cảnh mở đầu: từ frame 0 đến 90 (3 giây) */}
      <Sequence from={0} durationInFrames={90} name="Intro">
        <IntroScene />
      </Sequence>

      {/* Cảnh nội dung chính: từ frame 90 đến 240 (5 giây) */}
      <Sequence from={90} durationInFrames={150} name="Content">
        <ContentScene />
      </Sequence>

      {/* Cảnh kết thúc: từ frame 240 đến 300 (2 giây) */}
      <Sequence from={240} durationInFrames={60} name="Outro">
        <OutroScene />
      </Sequence>

      {/* Nhạc nền chạy từ đầu đến cuối */}
      <Audio src={staticFile("audio/background.mp3")} volume={0.6} />
    </AbsoluteFill>
  );
};
```

---

## 4. Subtitle & Text Highlight (Phụ Đề & Hiệu Ứng Chữ)

Tạo hiệu ứng tô sáng từng chữ (Karaoke / Shorts style):

```tsx
export const HighlightText: React.FC<{ words: string[]; startFrame: number }> = ({ words, startFrame }) => {
  const frame = useCurrentFrame();
  const currentWordIndex = Math.floor((frame - startFrame) / 6); // Mỗi chữ 6 frame

  return (
    <div style={{ display: 'flex', gap: '12px', fontSize: '64px', fontWeight: 'bold' }}>
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            color: i === currentWordIndex ? '#facc15' : '#ffffff',
            transform: i === currentWordIndex ? 'scale(1.15)' : 'scale(1)',
            transition: 'all 0.1s ease',
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
};
```

---

## 5. Tích Hợp Đồ Họa 3D với `@remotion/three`

Remotion tích hợp trực tiếp Three.js / React Three Fiber để render 3D dạng frame-by-frame mà không bị drop frame:

```tsx
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame } from 'remotion';

const RotatingBox = () => {
  const frame = useCurrentFrame();
  return (
    <mesh rotation={[frame * 0.02, frame * 0.03, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.8} />
    </mesh>
  );
};

export const Scene3D = () => {
  return (
    <ThreeCanvas width={1920} height={1080}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} />
      <RotatingBox />
    </ThreeCanvas>
  );
};
```

---

## 6. Lệnh Vận Hành & Kết Xuất (CLI)

- **Xem trước tương tác (Remotion Studio)**:
  ```bash
  npx remotion studio
  ```
- **Kết xuất thành video MP4 chất lượng cao**:
  ```bash
  npx remotion render src/index.ts MainVideo out.mp4 --codec=h264
  ```
- **Kết xuất ảnh tĩnh (Still image frame)**:
  ```bash
  npx remotion still src/index.ts MainVideo frame.png --frame=60
  ```
