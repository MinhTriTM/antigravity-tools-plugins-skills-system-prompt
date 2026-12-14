---
name: remotion-multimedia
description: Hướng dẫn xử lý Multimedia, trích xuất frame, cắt ghép video, xử lý âm thanh, tích hợp Mediabunny/WebCodecs và tự động hóa FFmpeg để convert Video sang GIF chất lượng cao.
---

# Remotion Multimedia & FFmpeg Automation — Kỹ Năng Xử Lý Đa Phương Tiện & Tạo GIF

Kỹ năng này hướng dẫn AI Agent kiểm tra thông số media, xử lý audio/video cấp thấp, cắt ghép frame hình và viết các lệnh chuyển đổi Video sang GIF chất lượng cao bằng FFmpeg và thư viện Mediabunny.

---

## 1. Trích Xuất & Kiểm Tra Thông Số Media (Inspection)

### 1.1 Đọc metadata với `ffprobe`
```bash
# Kiểm tra codec, độ phân giải, bitrate và fps
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration,bit_rate -of json input.mp4
```

### 1.2 Đọc thông số qua Mediabunny (trong Node.js / Browser)
```ts
import { getVideoMetadata } from '@mediabunny/core';

const metadata = await getVideoMetadata('input.mp4');
console.log(`Độ phân giải: ${metadata.width}x${metadata.height}, Thời lượng: ${metadata.duration}s`);
```

---

## 2. Tạo Ảnh Động GIF Chất Lượng Cao Bằng FFmpeg (2-Pass Palette)

Để GIF không bị vỡ hạt (color banding), FFmpeg cần chạy chế độ tạo bảng màu 256 màu tối ưu (`palettegen` và `paletteuse`):

### 2.1 Lệnh chuyển đổi Video sang GIF siêu nét (One-Liner)
```bash
ffmpeg -ss 00:00:02 -t 00:00:05 -i input.mp4 -vf "fps=15,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5" -loop 0 output.gif
```
**Giải thích cờ:**
- `-ss 00:00:02`: Bắt đầu từ giây thứ 2.
- `-t 00:00:05`: Lấy đoạn video kéo dài 5 giây.
- `fps=15`: Giảm xuống 15 khung hình/giây để file GIF nhẹ, chuyển động mượt.
- `scale=640:-1:flags=lanczos`: Thu phóng chiều ngang 640px, chiều dọc tự co giãn theo tỉ lệ, thuật toán lanczos giữ độ sắc nét.
- `palettegen`: Tự động tính toán bảng 256 màu phù hợp nhất cho đoạn video.
- `paletteuse=dither=bayer`: Thuật toán phối màu bayer tránh sọc màu.
- `-loop 0`: Lặp vô tận.

---

## 3. Trích Xuất Frame Hình (Thumbnail / Frame Extraction)

### 3.1 Trích xuất 1 frame ảnh tại thời điểm chỉ định
```bash
# Trích xuất ảnh PNG chất lượng gốc tại giây thứ 3.5
ffmpeg -ss 00:00:03.500 -i input.mp4 -vframes 1 -q:v 2 output_frame.png
```

### 3.2 Trích xuất toàn bộ frame sang chuỗi ảnh (Image Sequence)
```bash
ffmpeg -i input.mp4 -vf "fps=30" frames/frame_%04d.png
```

---

## 4. Xử Lý Cắt Ghép Video & Tách Âm Thanh

### 4.1 Cắt video siêu tốc không cần re-encode (Stream Copy)
```bash
ffmpeg -ss 00:00:10 -to 00:00:25 -i input.mp4 -c copy cut_video.mp4
```

### 4.2 Tách Audio MP3 từ Video
```bash
ffmpeg -i input.mp4 -vn -c:a libmp3lame -q:a 2 audio.mp3
```

### 4.3 Ghép Video với Audio mới (Thay thế nhạc nền)
```bash
ffmpeg -i video_only.mp4 -i new_music.mp3 -c:v copy -c:a aac -shortest final.mp4
```

---

## 5. Script Node.js Tự Động Hóa FFmpeg
```javascript
const { execSync } = require('child_process');

function convertVideoToGif(inputPath, outputPath, startTime = '00:00:00', duration = '3', width = 480) {
  const cmd = `ffmpeg -y -ss ${startTime} -t ${duration} -i "${inputPath}" -vf "fps=15,scale=${width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 "${outputPath}"`;
  console.log(`Đang xử lý: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
  console.log(`Đã tạo GIF thành công tại: ${outputPath}`);
}
```
