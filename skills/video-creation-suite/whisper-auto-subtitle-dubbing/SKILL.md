---
name: whisper-auto-subtitle-dubbing
description: Tự động nhận dạng giọng nói tạo phụ đề chuẩn từng từ (faster-whisper / whisper.cpp), dịch phụ đề đa ngôn ngữ tự nhiên và lồng tiếng AI (dubbing) khớp đúng timecode gốc bằng FreeTTS hoặc Voice Clone.
---

# Whisper Auto-Subtitle & AI Dubbing

## 1. Trích Xuất Phụ Đề Chuẩn Từng Từ (Word-Level Timestamps)
```bash
# Dùng faster-whisper (nhanh gấp 4x, chạy mượt trên RTX 4060 8GB với float16/int8)
python -c "from faster_whisper import WhisperModel; m = WhisperModel('large-v3-turbo', device='cuda', compute_type='float16'); segs, _ = m.transcribe('video.mp4', word_timestamps=True); print([(s.start, s.end, s.text) for s in segs])"
```

## 2. Quy Trình Dịch & Lồng Tiếng Khớp Khung Hình (Time-Synced Dubbing)
1. **Tách nhạc nền & giọng gốc** (giữ nguyên nhạc nền/SFX bằng `demucs --two-stems=vocals`).
2. **Dịch phụ đề** theo độ dài phát âm (số âm tiết tiếng Việt khớp thời lượng đoạn gốc, tránh nói quá nhanh).
3. **Tổng hợp giọng đọc từng câu** bằng `free-tts` (`vi-VN-HoaiMyNeural` / `vi-VN-NamMinhNeural`) hoặc VieNeu-TTS, tự động tinh chỉnh tốc độ (`atempo` tối đa `0.9x–1.25x`) để khớp chính xác `[start, end]`.
4. **Trộn lại với track `no_vocals.wav`** và xuất video hoàn chỉnh bằng FFmpeg.
