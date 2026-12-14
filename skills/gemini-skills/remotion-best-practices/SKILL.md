---
name: remotion-best-practices
description: Hướng dẫn chuyên sâu và quy chuẩn tạo video bằng React và TypeScript với Remotion. Bao gồm cấu trúc Composition, Sequence, Animation toán học (interpolate/spring), Audio, Subtitles, hiệu ứng chuyển cảnh, Remotion 3D và lệnh kết xuất video.
---

# Remotion Best Practices — Kỹ Năng Dựng Video Bằng Mã Nguồn React & TypeScript

Kỹ năng này cung cấp toàn bộ quy chuẩn, kiến trúc và mẫu lập trình để AI Agent thiết kế, dựng và kết xuất (render) video chuyên nghiệp thông qua thư viện **Remotion** (`remotion-dev/skills`).

## 1. Cấu Trúc Dự Án Remotion Tiêu Chuẩn
```tsx
import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainVideo"
      component={MainVideo}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
```

## 2. Animation & Toán Học Thời Gian
- `interpolate(frame, [0, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`
- `spring({ frame, fps, config: { damping: 12, mass: 0.5, stiffness: 100 } })`

## 3. Lệnh Kết Xuất
- `npx remotion studio`
- `npx remotion render src/index.ts MainVideo out.mp4`
