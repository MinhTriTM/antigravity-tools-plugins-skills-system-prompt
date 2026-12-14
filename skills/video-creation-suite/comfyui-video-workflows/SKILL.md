---
name: comfyui-video-workflows
description: Tự động hóa quy trình sinh ảnh & video AI hàng loạt qua ComfyUI HTTP/WebSocket API (Wan 2.1, HunyuanVideo, LTX-Video, CogVideoX, AnimateDiff, Flux) bằng Python, quản lý seed, hàng đợi và tự động nối clip hậu kỳ.
---

# ComfyUI Video Workflows — Tự Động Hóa Sinh Video Qua API

## Nguyên Tắc Điều Khiển ComfyUI Bằng Code
1. **Xuất workflow dạng API**: Trong ComfyUI bật *Enable Dev mode Options* → chọn *Save (API Format)* để lấy `workflow_api.json`.
2. **Thay tham số động bằng Python**:
   - Đọc `workflow_api.json`, cập nhật `prompt` text, `seed`, `steps`, `width`, `height`, `length` (số frame) và đường dẫn ảnh keyframe đầu vào (Image-to-Video).
   - Gửi `POST http://127.0.0.1:8188/prompt` kèm `client_id`, theo dõi tiến độ qua WebSocket `ws://127.0.0.1:8188/ws?clientId=...` và tải file video kết quả qua `/view`.
3. **Tối ưu VRAM cho GPU 8GB (RTX 4060)**:
   - Dùng bản lượng tử hóa **GGUF Q4_K_M / FP8** cho Wan 2.1 1.3B / LTX-Video 2B, bật `--lowvram` hoặc `tiled VAE decode`, xuất độ phân giải cơ sở `832x480` rồi upscale 2x bằng Real-ESRGAN/RIFE (nội suy 24fps → 60fps).
