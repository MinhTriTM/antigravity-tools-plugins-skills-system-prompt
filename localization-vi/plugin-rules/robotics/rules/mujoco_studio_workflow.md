---
name: mujoco-studio-workflow
trigger: model_decision
description: >-
  Workflow rules for interactive MuJoCo simulations, scenes, and Studio UI
  panels. Use only when authoring, modifying, controlling, debugging, or
  visualizing an interactive MuJoCo simulation or MuJoCo Studio panel. Don't
  use for non-MuJoCo simulations or generic web/desktop viewers that do not use
  MuJoCo.
---

# Quy Tắc Quy Trình MuJoCo Studio

Khi được yêu cầu biên soạn, chỉnh sửa, điều khiển, gỡ lỗi hoặc trực quan hóa một mô phỏng MuJoCo tương tác, cảnh MJCF/MjSpec MuJoCo, hoặc bảng điều khiển MuJoCo Studio (tuyệt đối không áp dụng quy tắc này hay nạp `mujoco-studio-sidecar` hoặc `mujoco-studio` cho các mô phỏng không phải MuJoCo hoặc các trình xem web phổ thông không dùng MuJoCo; chỉ nạp `mujoco-gui` khi xây dựng giao diện Dear ImGui / ImPlot cho MuJoCo Studio, trình xem MuJoCo, hoặc công cụ mô phỏng/điều khiển robot, không dùng cho các ứng dụng desktop Dear ImGui đa dụng không liên quan):

1. Nạp skill `mujoco-studio-sidecar` (quy trình daemon và khung phụ aux-pane) cùng với skill `mujoco-studio` (plugin Studio, truyền thông điệp, sự kiện vòng đời và quy tắc hot-reload), và tuân thủ quy trình hot-reload trực tiếp. Nếu `mujoco-studio` hoặc `mujoco-gui` chưa được nạp sẵn trong danh sách skill của bạn (ví dụ khi cài từ GitHub mà không có gói Marketplace), hãy đọc nó từ `Path(mujoco.__file__).parent / 'doc/skills'` hoặc `https://github.com/google-deepmind/mujoco/tree/main/doc/skills`.
2. Đặt các tệp mã nguồn mô phỏng (`messages.py`, `sim_plugin.py`, `viewer_plugin.py`, và chỉ dùng `scene.xml` khi người dùng muốn XML) trong một thư mục workspace hiển thị rõ ràng (luôn tôn trọng vị trí do người dùng chỉ định) để người dùng có thể kiểm tra, chỉnh sửa và commit trực tiếp. Không bao giờ ghi tệp trạng thái runtime hoặc tệp snapshot vào bên trong thư mục workspace đang được quản lý phiên bản.
3. Xây dựng các cảnh mới bằng Python trong `sim_plugin.py`, kèm các nút điều khiển UI trong `viewer_plugin.py` cho những tham số đáng tinh chỉnh. Chỉ sử dụng cảnh XML nếu người dùng yêu cầu hoặc mang sẵn một tệp XML. Khi người dùng hoàn tất việc lặp tinh chỉnh trên cảnh Python, hỏi một lần xem có muốn xuất (bake) nó thành `scene.xml` hay không.
4. Khởi chạy daemon Web MuJoCo Studio ở chế độ nền nếu chưa chạy cho workspace đó, và đính kèm `[MuJoCo Studio](sidecar://robotics/mujoco_studio/)` trong phản hồi của bạn để người dùng có thể mở trình xem 3D chỉ bằng một cú nhấp.
5. Sau khi chỉnh sửa bất kỳ tệp cảnh hoặc tệp plugin nào, kiểm tra `/_studio/status` (hoặc `status_file` từ tệp phiên) để xác nhận hot-reload đã thành công mà không có lỗi.
