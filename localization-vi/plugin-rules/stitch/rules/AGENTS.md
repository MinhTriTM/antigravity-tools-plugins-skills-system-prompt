# Quy Chuẩn Kỹ Thuật UI/UX Google Stitch & Chuyển Đổi Thiết Kế Thành Mã Nguồn

Khi tương tác với Google Stitch, thiết kế các thành phần UI, hoặc chuyển đổi thiết kế Stitch thành mã nguồn production:

---

## 1. Ưu Tiên Công Cụ & Tích Hợp MCP
- **Luôn Ưu Tiên Công Cụ MCP Stitch Chuyên Dụng**: Sử dụng `call_mcp_tool(ServerName: "stitch", ToolName: "...")` cho mọi tác vụ tạo thiết kế, quản lý dự án và tạo biến thể.
  - Quản lý dự án: `create_project`, `list_projects`, `get_project`, `update_project`, `delete_project`.
  - Tạo màn hình & Biến thể: `generate_screen_from_text`, `edit_screens`, `generate_variants`, `list_screens`, `get_screen`, `update_screen`, `download_file` (ưu tiên `download_file` hơn việc tự tải trực tiếp `download_url`).
  - Hệ thống thiết kế: `upload_design_md`, `create_design_system_from_design_md`, `create_design_system`, `update_design_system`, `list_design_systems`, `apply_design_system`.
- **Luôn Dùng Skill Trước Tiên**: Chủ động tham khảo 17 skill tích hợp trong `skills/stitch-<name>/SKILL.md` qua `view_file` trước khi thực hiện các quy trình thủ công.
- **Bắt Buộc Ủy Quyền Agent Chuyên Biệt**: Đối với các đợt tái cấu trúc thiết kế lớn, mockup đa màn hình, hoặc dựng trọn bộ ứng dụng, hãy sử dụng custom agent chuyên trách `stitch-designer`.

---

## 2. Quy Trình Nâng Cấp Prompt Bắt Buộc
- **Không Bao Giờ Gửi Prompt Thô Của Người Dùng**: Các yêu cầu trực tiếp như *"make a crypto dashboard"* hay *"build a landing page"* tạo ra kết quả chung chung. Bạn **BẮT BUỘC** phải nâng cấp prompt với:
  - **Cấu Trúc Thành Phần**: Chỉ rõ các khối bố cục tường minh (ví dụ: `TopAppBar`, `StickyFilterBar`, `BentoGrid`, `StatCardsWithSparklines`, `InfiniteScrollTable`).
  - **Phân Cấp Không Gian & Mật Độ**: Xác định chia cột bất đối xứng, tỷ lệ lưới, và các trạng thái tương tác (`hover`, `active`, `empty`, `loading`).
  - **Tách Biệt Mối Quan Tâm (Không Rò Rỉ Theme)**: Giữ bố cục cấu trúc và phân cấp thành phần trong prompt tạo giao diện; xử lý màu sắc, phông chữ và độ bo góc ở cấp dự án thông qua `DESIGN.md` và các công cụ hệ thống thiết kế Stitch (mã hex chỉ được phép dùng trong các prompt `edit_screens` có mục tiêu cụ thể).
  - **Viewport**: Giao diện dọc ưu tiên di động (`deviceType: "MOBILE"`, `390px`) hoặc màn hình desktop rộng (`deviceType: "DESKTOP"`, `1280px`).

---

## 3. Đồng Bộ Hệ Thống Thiết Kế (`DESIGN.md`)
- **Kỷ Luật Token Ngữ Nghĩa**: Luôn trích xuất và duy trì tệp `DESIGN.md` ở thư mục gốc của dự án.
- **Không Bao Giờ Hardcode Mã Hex Tùy Tiện**: Ánh xạ các mã hex thô sang thuộc tính tùy chỉnh CSS hoặc token ngữ nghĩa Tailwind (`--color-primary`, `--color-surface`, `--color-text-muted`).
- **Kiểm Tra Hợp Lệ Token**: Kiểm tra cú pháp và độ tương phản WCAG AA bằng `design.md lint DESIGN.md`.
- **Đồng Bộ Đám Mây**: Đồng bộ các token `DESIGN.md` cục bộ với dự án Stitch trên đám mây bằng chuỗi 3 bước: `upload_design_md` (base64) → `create_design_system_from_design_md` → `apply_design_system`.

---

## 4. Tiêu Chuẩn Chuyển Đổi Sang Mã Nguồn Production
Khi chuyển đổi HTML/CSS do Stitch sinh ra thành các component React, Vite, hoặc React Native:
- **Khắc Phục Liên Kết Chết**: HTML của Stitch đặt thuộc tính giữ chỗ `href="#"` trên các thẻ liên kết. Thay thế toàn bộ chúng bằng định tuyến thực tế (`<Link to="...">` hoặc `<NavLink>`).
- **Tương Đương Điều Hướng Đáp Ứng**: Thanh điều hướng dưới cùng của Stitch thường có `md:hidden`, khiến chúng bị ẩn trên màn hình desktop. Luôn cung cấp điều hướng header dự phòng cho desktop và đảm bảo logo thương hiệu trong `TopAppBar` liên kết về `/`.
- **Phân Rã Component**: Chia nhỏ các màn hình nguyên khối khổng lồ thành các component nguyên tử mô-đun (`Header`, `Hero`, `FeatureGrid`, `PricingCard`, `Footer`).
- **Xử Lý Trạng Thái Trợ Năng**: Đảm bảo đầy đủ các trạng thái rỗng (empty), đang tải (loading) và lỗi (error) cho mọi khung nhìn dữ liệu tương tác.

---

## 5. Bảo Mật & Vệ Sinh Bí Mật
- **Không Commit Bí Mật**: Không bao giờ ghi, ghi log, hoặc commit khóa API Stitch vào tệp kho mã nguồn hay lịch sử git.
- **Phân Giải Biến Môi Trường**: Luôn dựa vào cấu hình runtime `${STITCH_API_KEY}` được cung cấp trong `mcp_config.json`.
