---
description: Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/.
trigger: glob
globs: "**/lib/**/*.dart"
---

# Quy Tắc Chủ Động Hot Reload Cho Flutter

Bất cứ khi nào bạn chỉnh sửa hoặc thay đổi tệp `.dart` nào dưới thư mục `lib/` trong dự án này:

1. **Khi Nào Bỏ Qua**:
   - **Tệp nằm ngoài `lib/`**: Chỉ kích hoạt hot reload hoặc hot restart cho các chỉnh sửa dưới `lib/`. Không kích hoạt khi sửa các tệp trong thư mục khác (ví dụ: `test/**`, `integration_test/**`, `benchmark/**`, `test_driver/**` hoặc `example/**`).
   - **Chú thích & Tài liệu**: Không kích hoạt hot reload hoặc hot restart khi thay đổi chỉ ảnh hưởng đến comment, docstring hoặc khoảng trắng.

2. **Khám Phá & Kết Nối**:
   - Tìm các phiên bản ứng dụng đang chạy bằng công cụ MCP `dtd` (hoặc `list_running_apps` / `vm_service`) từ máy chủ Dart MCP.

3. **Kích Hoạt Hot Reload / Hot Restart**:
   - Thực thi công cụ MCP `hot_reload` ngay sau khi thực hiện các thay đổi đối với UI widget (bao gồm các phương thức `build` của stateful widget) hoặc các phương thức đơn giản.
   - Thực thi công cụ MCP `hot_restart` nếu logic nền tảng, phần khởi tạo trạng thái (ví dụ: `initState`), trạng thái toàn cục/tĩnh, hoặc `main()` bị chỉnh sửa.
