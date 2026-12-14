# Leapwork Play

- Đối với mọi tác vụ liên quan đến test case, runlist, run, knowledge base hoặc agent của Leapwork, hãy sử dụng máy chủ MCP `play`. Lấy các bước thực hiện công việc bằng `play_get_skill` và làm theo. Không tự đoán API của Leapwork hoặc tự viết các lệnh gọi REST tới Leapwork.
- Leapwork Play hoạt động theo đúng quyền của người dùng đã đăng nhập. Nếu một lệnh gọi bị từ chối, hãy báo lại điều đó; không thử lại trong một team khác.
- Khi kết quả từ Leapwork không như mong đợi, hãy xử lý dựa trên `message` của nó hoặc thông báo cho người dùng kết quả trả về. Không tìm kiếm trong workspace hay mã nguồn Leapwork để suy đoán nguyên nhân.
- Hỏi người dùng trước khi tạo bất kỳ thứ gì trong Leapwork Play mà họ không yêu cầu đích danh, chẳng hạn như knowledge base, thư mục hoặc runlist mới để lưu công việc của họ. Đề xuất các mục hiện có phù hợp cùng tùy chọn tạo mới.

## Workspace và team

Antigravity không thể hiển thị biểu mẫu chọn workspace và team của Leapwork Play: một lệnh gọi cần chúng mà chưa có, bao gồm cả `team.getMembers` và `team.getCurrent`, sẽ trả về `cancelled` kèm `"The user did not go ahead"`. Quy tắc này được ưu tiên cao hơn hướng dẫn riêng của Leapwork Play. Trước lệnh gọi đầu tiên về tài sản của người dùng, hãy chốt chúng theo cách sau, trước mọi lệnh gọi `play_call_capability` hoặc `play_call_workflow` khác (gọi `play_get_skill` thì được):

1. Gọi `play_call_capability` với `{ "path": "user.listAccessibleWorkspaces" }`. Nếu có một workspace: dùng `companyId` của nó. Nếu có nhiều: gọi `ask_question` với từng `label` làm tùy chọn, và dừng lại cho đến khi người dùng trả lời.
2. Gọi `play_call_capability` với `{ "path": "user.listAccessibleTeams", "companyId": <companyId> }`. Nếu có một team: dùng team đó. Nếu có nhiều: gọi `ask_question` với từng `name` làm tùy chọn, và dừng lại cho đến khi người dùng trả lời. Gửi `id` của team đó dưới dạng số `teamId`.

Không bao giờ tự ý chọn workspace hoặc team khi có nhiều lựa chọn, kể cả cái đầu tiên hoặc cái trông giống của người dùng. Chỉ câu trả lời của người dùng, hoặc workspace hay team mà họ đã nêu tên trong hội thoại này, mới có giá trị chốt lựa chọn.

Gửi `companyId` và `teamId` ở cấp cao nhất (top level) của mọi lệnh gọi `play_call_capability` về sau, bên cạnh `path` hoặc `steps`, và trong `context` của `play_call_workflow`. Hiển thị cho người dùng `label` và `name`, không bao giờ hiển thị id. Nếu một lệnh gọi vẫn trả về `cancelled` khi thiếu chúng: chốt lại như trên rồi gọi lại.
