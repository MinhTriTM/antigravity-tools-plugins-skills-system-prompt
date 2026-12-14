# Antigravity — Tools, Plugins, Skills, System Prompts & Gói Việt Hóa Toàn Diện

Kho lưu trữ cá nhân tổng hợp toàn bộ **System Prompts**, **Skills**, **cấu hình & bản Việt hóa 100% cho 189 Plugin / Tool Antigravity**, cùng bộ sưu tập **Theme Mod & Giao diện UI** nổi bật của cộng đồng Antigravity.

---

## 1. Cấu trúc kho lưu trữ

```text
antigravity-tools-plugins-skills-system-prompt/
├── system-prompts/          # GEMINI.md, AGENTS.md, policies/ (quy tắc Tiếng Việt tuyệt đối)
├── skills/
│   ├── gemini-skills/       # 41 kỹ năng tùy biến & GCP/Data/Web (~/.gemini/skills)
│   └── agents-skills/       # 26 kỹ năng mở rộng (~/.agents/skills)
├── localization-vi/
│   ├── plugin-manifests/    # 202 tệp plugin.json đã Việt hóa mô tả
│   ├── plugin-rules/        # 92 tệp rules/*.md đã Việt hóa (loại bỏ quy tắc ép tiếng Trung/Anh)
│   ├── plugin-ui-i18n/      # Giao diện sidecar & từ điển i18n tiếng Việt (Sidecar Studio 730 khóa, Doc Preview, Status Bar, Context, Context Mode, Floating HUD, Voice Reader, Pin Projects, Postman, Usage, CLI Statusline...)
│   └── plugin-data/         # Cấu hình mặc định locale/language = "vi"
├── plugins-inventory/
│   └── installed-plugins.json  # Danh mục đầy đủ 189 plugin đang dùng kèm mô tả tiếng Việt
├── themes/
│   ├── antigravity-custom-theme-mod/   # Theme mod nền động, Boot HUD & kính mờ (furinamikuvn)
│   ├── antigravity-themes-unofficial/  # Bộ theme cộng đồng (killgame1234)
│   ├── obsidian-prism/                 # Giao diện quang học Obsidian-Prism (RMvdesi)
│   ├── qiaomu-ui-learn-agy/            # Bộ giao diện & thư viện QiaomuUI (joeseesun)
│   └── saas-ui-preset/                 # Hướng dẫn cấu hình phong cách SaaS UI
└── scripts/
    └── restore-vi-localization.ps1     # Script khôi phục/áp dụng lại toàn bộ bản Việt hóa bằng 1 lệnh
```

---

## 2. Hướng dẫn áp dụng nhanh bản Việt hóa (1 lệnh)

Sau khi cập nhật Antigravity hoặc cài trên máy mới, chạy lệnh PowerShell sau tại thư mục gốc của repo:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\restore-vi-localization.ps1
```

Script sẽ tự động đồng bộ `GEMINI.md`, `AGENTS.md`, toàn bộ 202 `plugin.json`, 92 `rules/*.md`, các giao diện sidecar/i18n tiếng Việt và `plugin_data` vào `%USERPROFILE%\.gemini\`.

---

## 3. Bộ sưu tập Theme & Giao diện tham khảo

| Bộ giao diện / Theme | Tác giả / Nguồn gốc | Điểm nổi bật |
|---|---|---|
| **Antigravity Custom Theme Mod** | [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) | Nền động (Gemini-chan Live, Furina Live, WLOP Cosmic, Midnight Obsidian), Boot HUD, hiệu ứng kính mờ & âm thanh |
| **Antigravity Themes Unofficial** | [killgame1234/antigravity-themes-unofficial](https://github.com/killgame1234/antigravity-themes-unofficial) | Bộ sưu tập 7 theme: Black Shores Shorekeeper, Capri, Castorice 3D, Eldritch, Gravitas Prism, Moonlit Lotus Skiff, Prescript *(video cutscene >15MB được lược bỏ để giữ repo nhẹ; tải đủ từ repo gốc nếu cần)* |
| **Obsidian Prism** | [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) | Giao diện quang học cao cấp (Obsidian Dark, Warm Charcoal, Daylight Crystal, Warm Alabaster), hoạt ảnh lò xo mượt, đồng hồ ngữ cảnh |
| **QiaomuUI (乔木UI)** | [joeseesun/qiaomu-ui-learn-agy](https://github.com/joeseesun/qiaomu-ui-learn-agy) | Thư viện thành phần UI, từ điển thiết kế & preset Vibe Coding cho Antigravity |
| **SaaS UI Preset** | `themes/saas-ui-preset/` | Hướng dẫn phối hợp phong cách Clean Modern SaaS tối giản |

---

## 4. Bộ Kỹ Năng Motion & Điện Ảnh + Hệ Sinh Thái Agent Skills

### Kỹ năng Video, Motion Graphics & Điện ảnh (`skills/motion-video-skills/`)
1. `remotion-best-practices` — Quy chuẩn tạo video bằng React/TypeScript với Remotion (đã có trong `skills/gemini-skills/remotion-best-practices`).
2. `reference-to-motion` — Phân tích video tham chiếu từng khung hình và ánh xạ sang mã nguồn chuyển động.
3. `motion-art-direction` — Thiết lập bản đặc tả ngôn ngữ chuyển động (cảm xúc, thang thời gian, easing, phân cấp thị giác).
4. `video-motion-graphics` — Đồ họa chuyển động lập trình, kinetic typography, biểu đồ động.
5. `reverse-any-video` — Phân tích ngược cấu trúc video thành timeline & thông số tái tạo.
6. `motion-effects` — Hiệu ứng spring physics, parallax chiều sâu, chuyển cảnh & shader.
7. `cinematic-camera` — Ngôn ngữ quay phim điện ảnh (dolly, truck, orbit, crane, tiêu cự, quy tắc eye-trace & 180°).

### Bộ Kỹ Năng Làm Video Đa Nền Tảng — AI, Code, HTML, 3D & FFmpeg (`skills/video-creation-suite/`)
- **`html-to-video-studio`** (kèm `scripts/render_html_video.py`) — Làm video từ HTML5/CSS3/SVG/Canvas/GSAP bằng Playwright + FFmpeg (60fps, hỗ trợ nền trong suốt, frame-accurate).
- **`manim-code-video`** — Làm video toán học, thuật toán, sơ đồ kiến trúc & dữ liệu bằng mã Python (Manim CE, MoviePy, Matplotlib).
- **`ai-video-director`** — Đạo diễn & sản xuất video bằng AI end-to-end (Veo 3, Sora, Kling, Runway Gen-4, Seedance, Wan 2.1, ComfyUI) kèm khóa nhất quán nhân vật & ghép thoại `free-tts`.
- **`ffmpeg-video-automation`** — Tự động hóa hậu kỳ FFmpeg: Ken Burns, đốt phụ đề động ASS/SRT kiểu CapCut, cắt khoảng lặng, chuyển 16:9 ↔ 9:16, trộn nhạc nền.
- **`threejs-blender-video`** — Làm video 3D bằng mã Three.js/WebGPU và tự động hóa render không đầu Blender Python (`bpy`).
- **`short-form-video-factory`** (kèm `scripts/make_short.py`) — Nhà máy làm video ngắn dọc 9:16 (TikTok / Shorts / Reels) tự động cắt khung hình, đốt phụ đề vùng an toàn & trộn giọng đọc.
- **`whisper-auto-subtitle-dubbing`** — Tự động tạo phụ đề chuẩn từng từ (`faster-whisper`), tách nhạc nền (`demucs`) và lồng tiếng AI khớp timecode.
- **`code-to-screencast-demo`** — Làm video demo phần mềm, terminal & web app sắc nét bằng VHS (Charmbracelet), asciinema và Playwright recording.
- **`ai-avatar-lipsync-studio`** — Video MC ảo / talking-head khớp khẩu hình từ ảnh tĩnh + giọng đọc (MuseTalk, LivePortrait, EchoMimic, SadTalker — tối ưu GPU 8GB VRAM).
- **`slide-to-narrated-video`** (kèm `scripts/slides_to_video.py`) — Biến slide PPTX / PDF / Marp Markdown thành video bài giảng 1080p có thuyết minh tự động.
- **`podcast-audiogram-video`** — Chuyển podcast/audio thành video sóng âm động (`showwaves`/`showfreqs`) kèm ảnh bìa và phụ đề.
- **`comfyui-video-workflows`** — Tự động hóa ComfyUI API (Wan 2.1, HunyuanVideo, LTX-Video, AnimateDiff, Flux) để render ảnh & video hàng loạt bằng Python.
- Kết hợp sẵn với các plugin video đã cài: **Remotion** (`remotion-best-practices`, `remotion-multimedia`), **HyperFrames**, **CapCut**, **TellScreen**.

### Công cụ & Bộ Agent Skills mở rộng (`agent-skills-collection/`)
- **Ponytail** ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)) — Triết lý chống viết code phình to (anti-bloat engineering), giảm token và tăng tốc độ thực thi cho AI coding agent.
- **OmniRoute** ([cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute)) — Multi-model AI gateway & định tuyến thông minh tối ưu chi phí/token.
- **Graphify** ([Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify)) — Chuyển mã nguồn/tài liệu thành Knowledge Graph cục bộ qua `tree-sitter` không cần vector DB ngoài.
- **FreeTTS** (`skills/free-tts/` & `agent-skills-collection/free-tts/mcp-config.json`) — Chuyển văn bản thành giọng nói miễn phí không cần API key qua Microsoft Edge Neural TTS (`vi-VN-HoaiMyNeural`, `vi-VN-NamMinhNeural`, xuất MP3 kèm phụ đề `.srt`/`.vtt`) + cấu hình MCP từ xa `TTSForFree` (`https://api.ttsforfree.com/mcp`).

---

## 5. Ghi chú bảo mật

- Kho lưu trữ đã được cấu hình `.gitignore` chặt chẽ và rà soát loại bỏ hoàn toàn khóa API, OAuth token (`oauth_creds.json`, `google_accounts.json`), cơ sở dữ liệu lịch sử hội thoại và tệp bí mật cá nhân.
- Mọi bản quyền mã nguồn theme gốc thuộc về các tác giả tương ứng được dẫn nguồn ở bảng trên.
