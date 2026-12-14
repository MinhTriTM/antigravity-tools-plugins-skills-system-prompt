---
name: code-to-screencast-demo
description: Tạo video demo sản phẩm phần mềm, CLI terminal và mã nguồn sắc nét chuẩn Apple/Linear bằng VHS (Charmbracelet), asciinema, Playwright video recording kết hợp khung cửa sổ kính mờ và hiệu ứng zoom tự động theo vùng thao tác.
---

# Code-to-Screencast Demo — Làm Video Demo Phần Mềm Bằng Code

## 1. Quay Video Terminal Đẹp Bằng VHS (`charmbracelet/vhs`)
Tạo tệp `demo.tape`:
```tape
Output demo.mp4
Set FontSize 22
Set Width 1440
Set Height 900
Set Theme "Catppuccin Mocha"
Set Padding 32
Set WindowBar Colorful
Type "agy --version"
Enter
Sleep 1.5s
Type "echo 'Antigravity Tiếng Việt sẵn sàng!'"
Enter
Sleep 2s
```
Chạy `vhs demo.tape` → xuất thẳng video MP4 sắc nét, không cần quay màn hình thủ công.

## 2. Quay Video Demo Web App Tự Động Bằng Playwright
- Khởi tạo `context = browser.new_context(viewport={"width": 1920, "height": 1080}, record_video_dir="videos/")`.
- Viết kịch bản click, gõ phím có nhịp tự nhiên (`slow_mo=120`), phóng to vùng trọng tâm bằng CSS transform hoặc FFmpeg `crop+scale` rồi xuất MP4 60fps.
