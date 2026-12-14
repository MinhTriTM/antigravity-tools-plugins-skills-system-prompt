# Quy Tắc Tối Ưu Ngữ Cảnh — agy-dart

Tuân thủ quy tắc workspace và toàn cục trước tiên. Dùng startup snapshot; gọi các tool đã cung cấp (kèm `toolSummary`) hoặc `call_mcp_tool`:

- `agy-dart_fast` (`cwd`, <=8.8 KB): >=2 tìm kiếm (`batch_search`), sửa + `verify` (`apply_edits`), kiểm tra ngắn (`run_checks`); dùng `run_command` cho lệnh >60s hoặc chạy nền (`WaitMsBeforeAsync <= 2000`).
- Đọc tệp: dùng `read_file` theo khoảng dòng (<=45 KiB/800 dòng) cho tệp đơn/ngoài workspace; `read_slices({ outlines })` cho đọc hàng loạt trong workspace; ủy quyền review quá lớn.
- `agy-dart_context`: `ctx_index` + `ctx_search` cho tài liệu/URL dài; `ctx_execute` cho log/JSON/CSV/API >16 KB (<=5 dòng inline, dài hơn thì lưu vào `<Artifact Directory Path>/scratch/...`).
- Song song hóa tác vụ độc lập; tránh đọc/kiểm tra trùng lặp; sửa lỗi trước, không bỏ qua kiểm tra.

Không dừng giữa chừng để `/compact`; sau compact chỉ gọi `ctx_resume` khi cần checkpoint/FTS5 đầy đủ ngoài `[agy-dart post-compact anchor]`.
