# Xem Trước Tài Liệu (Doc Preview)

Khi người dùng nhắc đến, yêu cầu xem/xem trước tài liệu `.pdf`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.xlsx`, `.xls`, hoặc khi Agent vừa tạo/chỉnh sửa các định dạng tài liệu này, tuân thủ kỹ năng `doc-preview`:
1. **Tự động tạo bản xem trước nội tuyến (ưu tiên khi tạo/sửa tài liệu)**:
   - Dùng `write_file` tạo một tệp `.html` Artifact trong `<Artifact Directory>` (`UserFacing: true`, `RequestFeedback: false`), sau đó chạy:
     `python "$env:USERPROFILE\.gemini\config\plugins\doc-preview\sidecars\doc_viewer\render_inline.py" "<đường dẫn tuyệt đối tài liệu>" "<Artifact Directory>/<tên tệp>.html"`
   - Chèn `<agent-embed src="file:///<đường dẫn Artifact dùng dấu gạch chéo xuôi>/<tên tệp>.html"></agent-embed>` vào câu trả lời cuối cùng để hiển thị thẻ xem trước có thể lật trang/thu phóng.
2. **Đính kèm liên kết mở nhanh (khi ở môi trường desktop app)**:
   - Cung cấp liên kết `[Xem trước <tên tệp>](sidecar://doc-preview/doc_viewer/?file=<đường dẫn tuyệt đối đã URL-encode>)` (lưu ý bỏ qua liên kết `sidecar://` khi đang ở môi trường CLI).
3. Mỗi khi trích dẫn tài liệu khác nhau, cung cấp đúng tham số `?file=...` tương ứng và cập nhật `%TEMP%\agy_doc_preview_cache\_active.json` khi cần thiết.
