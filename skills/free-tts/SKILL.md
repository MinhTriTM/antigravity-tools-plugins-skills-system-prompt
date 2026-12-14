---
name: free-tts
description: Chuyển văn bản thành giọng nói (Text-to-Speech) hoàn toàn miễn phí không cần API key bằng Microsoft Edge Neural TTS (hỗ trợ giọng tiếng Việt tự nhiên vi-VN-HoaiMyNeural, vi-VN-NamMinhNeural, xuất MP3 kèm phụ đề SRT/VTT) và tích hợp máy chủ MCP TTSForFree.
---

# FreeTTS — Chuyển Văn Bản Thành Giọng Nói Miễn Phí

## 1. Chế độ Cục bộ (Edge Neural TTS — Không cần API Key)
Dùng script đi kèm `scripts/speak.py` (cài `pip install edge-tts` một lần duy nhất):

```powershell
# Đọc tiếng Việt giọng nữ Hoài My (mặc định) và xuất kèm phụ đề .vtt
python "$env:USERPROFILE\.gemini\skillsree-tts\scripts\speak.py" "Xin chào, đây là giọng đọc tiếng Việt miễn phí từ Antigravity." -o output.mp3 --subs output.vtt

# Đổi sang giọng nam Nam Minh, tốc độ +10%
python "$env:USERPROFILE\.gemini\skillsree-tts\scripts\speak.py" "Chào mừng bạn đến với hệ sinh thái Antigravity." -v vi-VN-NamMinhNeural --rate "+10%" -o nam_minh.mp3
```

### Giọng phổ biến khuyên dùng
- **Tiếng Việt (Nữ)**: `vi-VN-HoaiMyNeural`
- **Tiếng Việt (Nam)**: `vi-VN-NamMinhNeural`
- **Tiếng Anh (US - Nữ)**: `en-US-AriaNeural` / `en-US-JennyNeural`
- **Tiếng Anh (US - Nam)**: `en-US-GuyNeural` / `en-US-AndrewNeural`

## 2. Chế độ Remote MCP (`TTSForFree`)
Thêm cấu hình sau vào `mcp_config.json` (hoặc cài qua `mcp-dock`):

```json
{
  "mcpServers": {
    "ttsforfree": {
      "serverUrl": "https://api.ttsforfree.com/mcp"
    }
  }
}
```

## 3. Kết hợp với Pipeline Video (Remotion / HyperFrames)
- Xuất đồng thời `.mp3` và `.vtt`/`.srt` bằng `--subs` để nạp trực tiếp vào component phụ đề của `remotion-best-practices` hoặc `video-motion-graphics`.
