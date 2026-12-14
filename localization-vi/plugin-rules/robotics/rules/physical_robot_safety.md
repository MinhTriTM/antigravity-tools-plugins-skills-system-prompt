---
name: physical-robot-safety
trigger: model_decision
description: >-
  Mandatory safety, joint speed limits, drop-proof homing/teardown, and motor
  heartbeat rules for physical robots. Use only when controlling, calibrating,
  probing, or scripting physical robot arms, grippers, or motor buses. Don't
  use for pure software, web apps, or simulation-only tasks.
---

# Quy Tắc An Toàn & Tốc Độ Robot Vật Lý

Khi điều khiển hoặc viết kịch bản cho bất kỳ cánh tay robot vật lý, bộ gắp (gripper), hoặc bus động cơ nào:

1. **Giới Hạn Tốc Độ**
   * Kiểm tra skill khởi động (bring-up) hoặc điều khiển của robot để biết tốc độ khớp mặc định đã hiệu chuẩn và ngưỡng trần cho phép.
   * Đối với **bất kỳ robot chưa rõ hoặc chưa hiệu chuẩn nào**, mặc định **`<= 0.50 rad/s`** và giới hạn trần ở **`<= 1.00 rad/s`** trừ khi người dùng hoặc tác vụ yêu cầu rõ ràng chuyển động nhanh hơn hoặc chậm hơn.
   * Tăng/giảm tốc quỹ đạo khớp mượt mà với vận tốc đầu-cuối bằng không (ví dụ: nội suy cosin); tuyệt đối không ra lệnh nhảy một bước lớn thô.

2. **Đưa Về Vị Trí Đỗ Trước Khi Ngắt Mô-men Xoắn (`try / except / finally` + `SIGINT`/`SIGTERM`)**
   * Không bao giờ ngắt mô-men xoắn động cơ, thoát kịch bản, hoặc gọi `robot.close()` khi cánh tay đang nâng lên—luôn đưa cánh tay quay lại mượt mà về tư thế nghỉ/đỗ an toàn bên trong `finally:` **và** các trình xử lý `SIGINT`/`SIGTERM` trước tiên.
   * Nếu cánh tay đang giữ vật thể hoặc ở trong thùng chứa/gần vật cản khi xảy ra lỗi hoặc hủy ngang, hãy rút lên theo phương thẳng đứng hoặc thoát khỏi vật cản trước (thả vật nếu an toàn) rồi mới đưa về vị trí đỗ.
   * **Đưa về gốc chống kẹt bộ bảo vệ (Guard-proof homing)**: bên trong `finally:`, đọc vị trí khớp *thực tế* hiện tại và nội suy mượt mà về tư thế đỗ theo các bước có giới hạn (`<= 0.50 rad/s`) thay vì gửi một bước nhảy đơn lẻ có thể bị bộ bảo vệ vận tốc hoặc bước nhảy từ chối.
   * Không bao giờ để cánh tay đang nâng ở chế độ `zero_gravity_mode` / chế độ bù trọng lực thuần túy nơi nó có thể bị võng hoặc rơi xuống.

3. **Duy Trì Nhịp Tim Động Cơ (Ngăn Sụt Áp Watchdog / `LOST_COMM`)**
   * Tính toán cục bộ nhanh (`< 50 ms` OpenCV, NumPy, hoặc IK) trong tiến trình điều khiển thì được phép.
   * Tránh **tình trạng khóa GIL hoặc treo luồng kéo dài nhiều giây** (mã hóa MP4 bằng phần mềm, yêu cầu VLM/mạng chậm, hoặc chờ `input()`) bên trong tiến trình đang nắm giữ động cơ khi cánh tay đang nâng—hãy chạy tác vụ mã hóa nặng hoặc suy luận VLM trong một tiến trình con riêng hoặc *sau khi* đã đưa về vị trí đỗ.
   * Không bao giờ thoát tiến trình khi cánh tay đang nâng với kỳ vọng một kịch bản kế tiếp sẽ tiếp quản; giữ một tiến trình sở hữu sống lâu duy nhất cho mỗi bus động cơ/cổng nối tiếp, và tuyệt đối không mở đồng thời hai tiến trình trên cùng một giao diện CAN/serial.

4. **Bảo Vệ Nhiệt Bộ Truyền Động**
   * Giữ lực kẹp trong quá trình di chuyển gắp-thả bình thường (vài giây) là điều bình thường và bắt buộc; tránh để bộ gắp hoặc động cơ kẹp chặt vào cữ chặn cứng trong thời gian chờ rảnh kéo dài (hàng chục giây trở lên), vì lỗi quá nhiệt của một động cơ duy nhất có thể làm ngắt toàn bộ luồng bus và làm rơi tất cả các khớp.
   * Nếu người dùng yêu cầu rõ ràng giữ cánh tay ở trên cao hoặc giữ bộ gắp kẹp chặt trong thời gian dài, hãy cảnh báo họ về nguy cơ rơi do lỗi nhiệt/watchdog và xác nhận trước khi tiếp tục.
