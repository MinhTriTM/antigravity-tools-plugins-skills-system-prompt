# CapCut Plugin — Hướng dẫn Điều phối cho Antigravity CLI

Plugin `capcut` kết nối **Antigravity CLI** với máy chủ MCP từ xa `capcut_creation` (`https://www.capcut.com/api/external_mcp`, chuẩn Streamable HTTP + OAuth 2.1 PKCE) cùng các bộ công cụ xử lý cục bộ (`capcut-stdraft-builder`, `motion-video`, `presentation-slides`).

## 1. Quy tắc Thích ứng Antigravity CLI
- **Không dùng lệnh `codex`:** Mọi hướng dẫn gốc nhắc tới `codex plugin ...` hoặc `~/.codex` trong các tài liệu tham chiếu đều được thay thế bằng cơ chế chuẩn của Antigravity CLI:
  - Thư mục plugin: `~/.gemini/config/plugins/capcut`
  - Quản lý plugin: `agy plugin list`, `agy plugin enable capcut`, `agy plugin disable capcut`, `agy plugin validate ~/.gemini/config/plugins/capcut --strict`
  - Quản lý MCP: `agy mcp list`
- **Xác thực OAuth 2.1:** Khi gọi công cụ cần tài khoản (bắt đầu bằng `capcut_get_profile` với `{}` hoặc `OSName`), nếu Antigravity yêu cầu đăng nhập OAuth cho `capcut_creation`, hướng dẫn người dùng hoàn tất đăng nhập CapCut trên trình duyệt.
- **Khớp vùng tài khoản CapCut:** Nếu trang đăng nhập báo `invalid_request` hoặc `unknown client`, nhắc người dùng đăng xuất và dùng tài khoản CapCut khớp vùng IP mạng (IP Mỹ dùng tài khoản Mỹ; IP ngoài Mỹ dùng tài khoản ngoài Mỹ).
- **Bảo mật tuyệt đối:** Không bao giờ yêu cầu người dùng dán cookie, Bearer token, authorization code hay lưu/in thông tin xác thực ra chat hoặc file.

## 2. Phân luồng Công cụ Cloud vs. Cục bộ
- **Dùng MCP `capcut_creation` (khi đã đăng nhập OAuth):** tìm template (`search-templates`), upload tài nguyên (`capcut-upload`), dựng video AI (`video-editing`), sinh ảnh/video (`generate-media`), đồng bộ bản nháp CapCut Web (`web-collaborative-editing`).
- **Dùng trực tiếp công cụ cục bộ (chạy ngay trong Antigravity CLI bằng Python/Node, không cần Codex Desktop):**
  - Sửa bản nháp CapCut cục bộ (`STDraft`), thêm/sửa phụ đề & tài nguyên: dùng `skills/capcut-stdraft-builder/scripts/`.
  - Dựng video đồ họa chuyển động / explainer (HyperFrames → MP4): dùng `skills/capcut-motion-video/`.
  - Tạo slide HTML & xuất PPTX / PDF / PNG: dùng `skills/capcut-presentation-slides/`.
- **Ranh giới minh bạch:** Nếu một công cụ MCP yêu cầu trình duyệt tích hợp hoặc trả về lỗi giới hạn nền tảng (`*_platform_not_supported`), báo rõ giới hạn đó cho người dùng và ưu tiên phương án xử lý cục bộ tương ứng; không cố tìm cách vượt rào hay giả mạo client.
