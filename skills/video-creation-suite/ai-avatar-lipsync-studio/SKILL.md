---
name: ai-avatar-lipsync-studio
description: Tạo video MC ảo / nhân vật nói chuyện khớp khẩu hình (Talking-Head & Lip-Sync) từ ảnh tĩnh hoặc video gốc kết hợp giọng đọc AI bằng LivePortrait, MuseTalk, EchoMimic, SadTalker và Wav2Lip (tối ưu cho GPU 8GB VRAM).
---

# AI Avatar & Lip-Sync Studio — Video MC Ảo Khớp Khẩu Hình

## Lựa Chọn Công Cụ Tối Ưu Cho RTX 4060 (8GB VRAM)
| Công cụ | Điểm mạnh | Khuyến nghị VRAM |
|---|---|---|
| **MuseTalk 1.5** | Khớp môi thời gian thực cực tự nhiên trên video/ảnh có sẵn | ~4–6 GB (FP16) |
| **LivePortrait** | Chuyển biểu cảm mắt, đầu, nụ cười siêu mượt từ video lái (driving video) | ~4–6 GB (FP16) |
| **EchoMimic / Hallo2** | Chỉ cần 1 ảnh chân dung + 1 tệp âm thanh MP3, tự sinh biểu cảm + chuyển động đầu | ~6–8 GB (FP16) |
| **SadTalker** | Dễ cài, ổn định cho bài giảng / avatar tĩnh | ~4 GB |

## Pipeline Chuẩn
1. Tạo ảnh nhân vật nhất quán (độ phân giải 1:1 hoặc 3:4, nhìn thẳng, ánh sáng đều).
2. Sinh giọng nói tiếng Việt tự nhiên bằng `free-tts` (`vi-VN-HoaiMyNeural` / `vi-VN-NamMinhNeural`).
3. Chạy Lip-Sync (MuseTalk/LivePortrait) → phục hồi sắc nét khuôn mặt bằng CodeFormer/GFPGAN nếu cần → ghép nền slide/video bằng FFmpeg.
