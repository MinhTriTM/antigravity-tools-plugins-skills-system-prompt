---
name: ai-video-director
description: Quy trình đạo diễn và sản xuất video bằng AI toàn diện (Veo 3, Sora, Kling, Runway Gen-4, Seedance, Wan 2.1, ComfyUI): viết kịch bản phân cảnh, khóa nhất quán nhân vật/phong cách, tối ưu prompt camera/ánh sáng và ghép hậu kỳ âm thanh/phụ đề tự động.
---

# AI Video Director — Quy Trình Làm Video Bằng AI End-to-End

## Quy Trình 5 Bước Chuyên Nghiệp
1. **Phân Rã Kịch Bản Thành Storyboard JSON**:
   - Mỗi shot (4–8 giây) gồm: `shot_id`, `duration`, `subject`, `action`, `camera_move` (kết hợp skill `cinematic-camera`), `lighting`, `palette`, `audio_cue`, `voiceover`.
2. **Khóa Nhất Quán (Consistency Lock)**:
   - Định nghĩa 1 **Character & Style Bible** cố định (ngoại hình, trang phục, ống kính, tông màu, hạt phim) chèn nhất quán vào mọi prompt; ưu tiên dùng **Image-to-Video (Keyframe First)** từ ảnh tham chiếu đã chốt.
3. **Công Thức Prompt Chuẩn Cho Các Mô Hình AI Video**:
   - Cấu trúc: `[Chủ thể & hành động cụ thể] + [Bối cảnh & tiền cảnh/hậu cảnh] + [Chuyển động máy quay có động cơ] + [Ánh sáng & bảng màu] + [Phong cách ống kính & nhịp chuyển động]`.
   - Tránh từ mơ hồ ("đẹp", "điện ảnh chung chung"); mô tả vật lý cụ thể (ví dụ: *"ánh nắng xiên qua cửa sổ tạo vệt sáng trên bụi lơ lửng, máy quay dolly-in chậm 35mm, độ sâu trường ảnh nông"*).
4. **Âm Thanh & Thuyết Minh Tự Động**:
   - Sinh giọng đọc tiếng Việt/Anh bằng skill `free-tts` (`--subs` xuất kèm `.vtt`/`.srt`), ghép nhạc nền giảm âm lượng khi có thoại (`sidechaincompress` / `-af volume=0.18`).
5. **Hậu Kỳ & Xuất Thành Phẩm**:
   - Dùng skill `ffmpeg-video-automation` để nối shot (crossfade/whip-pan), đồng bộ thoại và đốt phụ đề karaoke.
