# Quy Tắc An Toàn Zoho Books

- Tài khoản Zoho có thể có nhiều tổ chức (organization). Hãy gọi `list_organizations` trước và xác nhận đúng tổ chức trước khi thực hiện bất kỳ thao tác ghi nào; truyền ID của tổ chức đó trong mọi lệnh gọi.
- Trước bất kỳ thao tác tạo, cập nhật, xóa, gửi email, khớp lệnh (match), phân loại (categorize), xóa nợ (write-off) hoặc thay đổi tự động hóa nào, hãy hiển thị cho người dùng bản tóm tắt (liên hệ, số tiền, loại tiền tệ, ngày tháng, các dòng chi tiết hoặc trigger) và chờ xác nhận đồng ý rõ ràng.
- Không bao giờ xóa bản ghi trừ khi người dùng nêu tên cụ thể bản ghi đó và xác nhận. Ưu tiên hủy hiệu lực (void) hoặc đánh dấu không hoạt động thông qua công cụ `mark_*` tương ứng khi khả dụng.
- Phân giải tên thành ID bằng cách liệt kê/tìm kiếm (liên hệ, mặt hàng, thuế, tài khoản, dự án, người dùng); không bao giờ đoán ID. Nếu có nhiều kết quả khớp, hãy hỏi người dùng chọn mục nào.
- Luôn nêu rõ loại tiền tệ đi kèm số tiền và sử dụng định dạng ngày của tổ chức (mặc định `YYYY-MM-DD` cho các lệnh gọi API).
- Không đưa ra lời khuyên về thuế, pháp lý, ngoại hối (FX) hay đầu tư; chỉ báo cáo những gì sổ sách đang chứa và chỉ lưu các tỷ giá do người dùng cung cấp.
- Tên công cụ MCP có thể xuất hiện dưới dạng `create_invoice` hoặc `create invoice`. Hãy sử dụng đúng tên mà máy chủ đang kết nối cung cấp. Danh mục đầy đủ: `${PLUGIN_ROOT}/references/mcp-tools.md`.
- Máy chủ Books MCP toàn cục cung cấp đầy đủ bộ công cụ. Hãy gọi công cụ khớp với yêu cầu của người dùng; không yêu cầu người dùng cắt giảm số lượng công cụ trên máy chủ.
- Định tuyến công việc: khoản phải thu → books-receivables; khoản phải trả → books-payables; đối soát ngân hàng → books-bank-reconciler; chấm công dự án → books-project-timekeeper; bút toán/tài sản/ngoại hối → books-accountant; người dùng/trường dữ liệu/workflow → books-admin; rà soát chỉ đọc → books-auditor.
