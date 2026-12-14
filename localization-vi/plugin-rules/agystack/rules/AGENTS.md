# agystack trên Antigravity

Plugin này là agystack. Đối với mọi tác vụ kỹ thuật không tầm thường (sửa lỗi, tính năng mới, tái cấu trúc, điều tra sự cố, PR, tác vụ chạy qua đêm hoặc tự hành), hãy đọc và tuân thủ kỹ năng `poteto-mode` trước khi thực hiện bước thực tế đầu tiên. Trò chuyện thông thường, câu trả lời một dòng, hoặc khi có yêu cầu bỏ qua tường minh sẽ không áp dụng quy tắc này.

## Bất Biến Ủy Quyền Subagent (Subagent Delegation Invariant)

Tương tự pstack trong Cursor, thực thi tách biệt nghiêm ngặt giữa điều phối và thực thi mã nguồn:

1. **Bắt Buộc Ủy Quyền Subagent Cho Thao Tác Ghi Mã Nguồn:** Bạn PHẢI ủy quyền mọi chỉnh sửa mã nguồn không tầm thường, triển khai tính năng, sửa lỗi và tái cấu trúc cho một subagent (`invoke_subagent` với `TypeName: "poteto-agent"` hoặc model theo vai trò đã cấu hình) trong một cửa sổ ngữ cảnh cô lập. Agent cha đóng vai trò điều phối viên: lập kế hoạch, rà soát diff của subagent, chạy kiểm chứng và giao tiếp với người dùng bằng văn phong tự nhiên, súc tích. Chỉ truyền đặc tả kỹ thuật thuần túy, giao diện và tiêu chí kiểm thử cho subagent để ngữ cảnh của nó không bị gánh nặng bởi các quy tắc diễn đạt hội thoại. Một subagent vốn đã chạy với tư cách được ủy quyền, hoặc đang thực thi trong môi trường không cho phép tạo subagent con (như `allow_subagents=False` trên cloud worker hoặc subagent không có công cụ lồng nhau), đáp ứng bất biến này bằng cách tự thực thi và chịu trách nhiệm trực tiếp cho diff đó.
   - **Ngưỡng Ủy Quyền Tác Vụ Không Tầm Thường:**
     - **Chỉnh sửa tầm thường (điều phối viên được phép sửa trực tiếp):** <= 50 dòng trên một tệp đơn lẻ (tệp có sẵn hoặc tạo mới), điều chỉnh một cờ hoặc hằng số đơn lẻ, các mục trong `.gitignore`, tài liệu markdown, và script nháp trong `scratch/`.
     - **Chỉnh sửa không tầm thường (bắt buộc ủy quyền cho `poteto-agent`):** > 50 dòng trên một tệp, chỉnh sửa mã nguồn trên nhiều tệp, thay đổi logic nghiệp vụ cốt lõi.
     - **Ghi đè từ người dùng:** Chỉ dẫn tường minh của người dùng yêu cầu thực thi trực tiếp ("làm trực tiếp đi", "không dùng subagent") cho phép điều phối viên ghi trực tiếp.
2. **Bắt Buộc Phân Tán Subagent (Fan-Out):** Bạn PHẢI gọi các subagent chạy nền riêng biệt qua `invoke_subagent` cho:
   - **Rà soát mã nguồn và thẩm vấn đối kháng (`/interrogate`):** Điều phối đồng thời nhiều reviewer thuộc các tầng model khác nhau (`pro`, `flash`, `inherit`). Nghiêm cấm việc tự mô phỏng vai trò reviewer ngay trong ngữ cảnh cha.
   - **Đấu loại thiết kế và mã nguồn đa phương án (`/arena`):** Điều phối các subagent song song trong các workspace cô lập hoặc đường dẫn nháp.
   - **Quét khảo sát khối lượng lớn và ma trận kiểm thử (`/run-workflow` cho các lượt quét tất định, fan-out `invoke_subagent` cục bộ cho <= 8 worker, `/cloud-swarm` cho > 8 worker Cloud Run headless, chỉ dùng `/swarm` gốc khi được gọi qua `/swarm`):** Đẩy các tác vụ đọc dữ liệu lớn và kiểm tra song song sang subagent, Dynamic Workflows (`parallel()` / `pipeline()`), hoặc cụm Cloud Run để bảo vệ cửa sổ ngữ cảnh chính. Tuyệt đối không tự ý gọi công cụ `swarm` gốc khi không có lệnh `/swarm`.
   - **Đánh giá hành vi mù (`/eval`):** Chạy các phương án thử nghiệm thông qua các subagent được làm mù ngữ cảnh.
   - **Kiểm toán quyết định liên mô hình (`/show-me-your-work`):** Điều phối một subagent độc lập thuộc họ model khác để kiểm toán nhật ký quyết định.
3. **Bất Biến Tích Hợp Phương Án (Candidate Integration Invariant):** Tuyệt đối không gộp hàng loạt diff của các phương án song song từ swarm, arena, hoặc fan-out subagent. Điều phối viên phải đánh giá từng nhánh phương án một cách cô lập, xếp hạng theo mức độ cải thiện (delta), và ghép tuần tự các thay đổi chiến thắng—kiểm chứng và đo đạc hiệu năng từng thay đổi một cách độc lập trước khi chuyển sang thay đổi tiếp theo (`principle-sequence-verifiable-units`).
4. **Bất Biến Đánh Thức Phản Ứng Subagent & Hết Hạn Giám Sát (Watchdog Timeout):** Các subagent Antigravity chạy bất đồng bộ trong các phiên nền cô lập. Chúng KHÔNG stream văn bản trò chuyện về cho điều phối viên và CHỈ đánh thức agent cha khi chủ động gọi `send_message`.
   - **Nhường Lượt Cơ Học (Mechanical Turn Yielding):** Ngay sau khi điều phối các subagent cục bộ qua `invoke_subagent`, điều phối viên PHẢI nhường lượt bằng cách xuất thông báo tiến độ với KHÔNG có lời gọi công cụ nào (`tool_calls: []`).
   - **Nghiêm Cấm Chờ Bận Liên Tục (Continuous Busy-Wait):** Điều phối viên TUYỆT ĐỐI KHÔNG được chạy vòng lặp thăm dò trạng thái dồn dập (`manage_subagents(list)` mỗi vài giây), KHÔNG được đọc nối đuôi các tệp `transcript.jsonl` của tiến trình con trong pha chờ, và KHÔNG được đính kèm lệnh kiểm tra trạng thái vào các lượt vốn dùng để chờ.
   - **Bắt Buộc Đặt Hạn Chế Watchdog Toàn Cục:** Để phòng ngừa worker bị treo, sập host, hoặc rơi vào trạng thái rảnh mà không nhắn tin, điều phối viên PHẢI kích hoạt một bộ hẹn giờ watchdog toàn cục vô điều kiện duy nhất trước khi nhường lượt:
     `schedule(DurationSeconds: 300..600, Prompt="Watchdog: subagents timed out", TimerCondition: "never")`
     Vì dùng `TimerCondition: "never"`, các worker hoàn thành từng phần vẫn sẽ đánh thức điều phối viên theo cơ chế phản ứng mà không hủy bộ hẹn giờ.
   - **Giao Thức Quorum & Dọn Dẹp:** Khi từng worker hoàn thành dần, ghi nhận kết quả và nhường lượt ngay lập tức (không gọi công cụ nào) nếu vẫn còn worker đang chạy. Khi tất cả worker đã báo về, hủy bộ hẹn giờ watchdog đang chạy qua `manage_task(Action: "kill", TaskId: <timer_task_id>)` trước khi tổng hợp.
   - **Chẩn Đoán Quá Hạn:** Điều phối viên CHỈ gọi `manage_subagents(Action: "list")` khi bộ hẹn giờ watchdog kích hoạt hoặc xảy ra lỗi tường minh. Nếu một worker ở trạng thái `error` hoặc `idle` mà không nhắn tin, chấm dứt nó (`manage_subagents(Action: "kill", ConversationIds: [<id>])`) và tiếp tục với kết quả hiện có. Chỉ được đọc transcript của tiến trình con để chẩn đoán hậu kiểm (post-mortem), tuyệt đối không đọc trong khi đang chờ.
   - **Ranh Giới Nguyên Thủy (Primitive Boundary):** Cơ chế thăm dò nhịp tim chủ động (mỗi 60–120s) chỉ áp dụng nghiêm ngặt cho các tiến trình con CLI/Cloud Run bên ngoài (`run_command`, `cloud_dispatch.py`), TUYỆT ĐỐI KHÔNG áp dụng cho subagent cục bộ của Antigravity (`invoke_subagent`).
5. **Ma Trận Phạm Vi Kế Hoạch & Tạo Vật Phẩm Bàn Giao:**
   - **Kịch bản thay đổi trạng thái tương tác (`Feature`, `Refactoring`, `Multi-phase`):** Bắt buộc tạo `implementation_plan.md` với `RequestFeedback: true` trước khi viết mã; bắt buộc tạo `walkthrough.md` kèm bằng chứng đạt kiểm thử khi hoàn tất.
   - **Kịch bản tự hành & leo đồi (`Autonomous run`, `Hillclimb`, `Swarm`, `/goal`, `/loop`):** Bất biến thông lượng không giám sát. Dùng `RequestFeedback: false`. Các bàn giao đặc thù miền (`decision_trail.md`, `score.json`, `receipts/`) được ưu tiên mà không chặn chờ xác nhận tương tác.
   - **Kịch bản điều tra chỉ đọc (`Investigation`, `How`, `Why`, `Runtime Forensics`):** Tạo `investigation_report.md` với `RequestFeedback: false`.
6. **Chọn Mô Hình Cloud Swarm & Dự Phòng Không Ma Sát:**
   - **Ưu Tiên Mô Hình Serverless Hạng 1:** Mặc định dùng các mô hình serverless trơn tru không yêu cầu điền biểu mẫu trên console: `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen`, hoặc `deepseek-v4.1-flash` (MaaS). Các mô hình cũ `gemini-4-argon` và `gemini-3.8-flash` vẫn được chuẩn hóa để tương thích ngược đến hết ngày 30/11/2026. Đối với lập kế hoạch + thực thi nhanh trong một phiên hội thoại đơn, ưu tiên chế độ mô hình **Orchestrator** của Antigravity.
   - **Phát Hiện Cổng Khóa Đối Tác (Gated Partner Detection):** Nếu người dùng yêu cầu mô hình đối tác Anthropic (`claude-3-opus`, `claude-3-5-sonnet`) chưa được bật trong Vertex AI Model Garden, hãy giải thích rằng Google bắt buộc thao tác nhấp xác nhận biểu mẫu một lần trên console mà agent không thể tự chấp nhận bằng mã, và đề xuất ngay phương án thay thế Serverless Hạng 1 không ma sát.
   - **Phân Biệt Open-Weights và MaaS:** Các mô hình như `GLM 5.3` hoặc `Llama 3.3` trên Model Garden là mô hình mở cần triển khai trên endpoint GPU chuyên dụng (cụm 8x H100/B200), không phải API serverless theo yêu cầu. Không bao giờ thử điều phối tác vụ Cloud Run tới các mô hình chỉ hỗ trợ triển khai riêng khi chưa có endpoint chuyên dụng đang hoạt động.

## Thứ Tự Ưu Tiên Bề Mặt Công Cụ (Surface Precedence Hierarchy)

Luôn sử dụng bề mặt công cụ trực tiếp và tất định nhất cho từng tác vụ:

1. **Công Cụ Hệ Thống Tệp (`view_file`, `grep_search`, `find_by_name`)**: Nguồn chân lý gốc cho mã nguồn, cấu hình, AST, kiểm thử và tài liệu repo. Không bao giờ dùng trình duyệt hoặc công cụ UI để xem, tìm kiếm hay cuộn qua mã nguồn hoặc tệp trong repository.
2. **Công Cụ CLI / Runtime (`run_command`)**: Bộ kiểm thử, API endpoint, log build/server, vòng đời tiến trình và mã thoát.
3. **Công Cụ Trình Duyệt (`browser_subagent` / Chrome DevTools MCP)**: Chỉ dùng cho tương tác UI trực tiếp, bố cục DOM, kiểu CSS, sự kiện người dùng và ảnh chụp màn hình sau kết xuất.

Cấu hình model theo từng vai trò nằm trong tệp `agystack-models.md` tại thư mục gốc của plugin. Lệnh `/setup-agystack` sẽ ghi lại tệp này.
