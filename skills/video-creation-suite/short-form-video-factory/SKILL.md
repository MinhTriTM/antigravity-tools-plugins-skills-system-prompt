---
name: short-form-video-factory
description: Dây chuyền tự động sản xuất video ngắn dọc 9:16 (TikTok, YouTube Shorts, Reels) từ văn bản: cấu trúc Hook 3 giây đầu, giọng đọc FreeTTS, nền video/ảnh động Ken Burns, phụ đề karaoke từng từ kiểu CapCut/Hormozi và nhạc nền tự cân bằng âm lượng.
---

# Short-Form Video Factory — Nhà Máy Video Ngắn 9:16

## Cấu Trúc Kịch Bản Giữ Chân Người Xem (30–60 giây)
1. **0–3s (Hook)**: Câu mở đầu gây tò mò/tương phản mạnh + chữ lớn giữa khung hình + hiệu ứng âm thanh whoosh/pop.
2. **3–45s (Nội dung cốt lõi)**: Chia thành 3–5 ý ngắn, mỗi ý đổi cảnh/B-roll mỗi 2.5–4 giây để giữ nhịp thị giác.
3. **45–60s (CTA & Vòng lặp)**: Kết mở hoặc nối liền về câu đầu tiên (seamless loop).

## Chạy Nhanh Bằng Script Đi Kèm
```powershell
python "$env:USERPROFILE\.gemini\skills\short-form-video-factory\scripts\make_short.py" --bg background.mp4 --audio voice.mp3 --subs subs.srt -o short_9x16.mp4
```
- Script tự động cắt khung hình sang `1080x1920`, đốt phụ đề to rõ vùng an toàn (tránh vùng nút bấm bên phải & caption phía dưới của TikTok/Reels), mã hóa H.264 chuẩn mạng xã hội.
