---
trigger: always_on
description: Routing map for the Google Cloud skill catalog.
---

# Định Tuyến Kỹ Năng Google Cloud

Plugin này chỉ đóng gói sẵn một tập hợp nhỏ các kỹ năng Google Cloud. Hãy kiểm tra xem những kỹ năng nào thực sự khả dụng với bạn thay vì suy đoán từ tệp này. Rất nhiều kỹ năng khác tồn tại trong cùng danh mục công khai nhưng **không được đóng gói ở đây** - bạn không thể đọc hoặc nạp chúng từ plugin này cho đến khi tải chúng về.

Khi một yêu cầu cần chiều sâu mà các kỹ năng đóng gói sẵn chưa bao phủ, hãy gọi tên kỹ năng có khả năng phù hợp trong danh mục và tải về. Tên trong danh mục tuân theo quy ước dễ đoán:

- `gke-*` - Cụm GKE, mạng, lưu trữ, mở rộng quy mô, chi phí, suy luận AI, khắc phục sự cố
- `agent-platform-*` - Triển khai mô hình, tinh chỉnh (tuning), RAG, đánh giá (eval), endpoints, prompts
- `google-cloud-solution-*` - Kiến trúc tham chiếu đa sản phẩm
- `google-cloud-waf-*` - Các trụ cột của Well-Architected Framework
- `genkit-*`, `gemini-*` - Bộ công cụ phát triển Genkit SDKs, Gemini APIs
- `cloud-logging-*`, `cloud-monitoring-*` - Khả năng quan sát (observability)
- `<product>-basics` - BigQuery, Bigtable, Spanner, AlloyDB, Cloud SQL, Cloud Run, Firebase, Storage

Nếu `finding-google-skills` khả dụng với bạn, hãy dùng nó để tìm kiếm trong danh mục thay vì đoán từ các tiền tố ở trên; nó sẽ tải chỉ mục hiện hành và trả về điểm vào chính xác. Nếu không, hãy duyệt tại
https://github.com/google/skills/tree/main/skills/cloud

## Cách một kỹ năng trong danh mục đến được với bạn

Tải về (fetching) là luồng thông thường và không cài đặt gì lên máy. `finding-google-skills` truy xuất tệp `SKILL.md` của một kỹ năng qua mạng và bạn làm theo hướng dẫn đó cho yêu cầu hiện tại. Không có gì được ghi vào hệ thống của người dùng, không có gì được thêm vào plugin này, và kỹ năng đó sẽ biến mất khi phiên kết thúc. Hãy ưu tiên cách này.

Cài đặt (installing) là việc người dùng tự thực hiện bằng công cụ của họ. Một kỹ năng được cài đặt sẽ nằm trong thư mục kỹ năng riêng của người dùng, không nằm trong plugin này. Việc nó có hoạt động ngay mà không cần khởi động lại hay không phụ thuộc vào agent của họ, vì vậy đừng hứa hẹn rằng nó khả dụng tức thì.

Một kỹ năng từ danh mục không bao giờ trở thành một phần của plugin này. Nội dung của plugin là cố định tại phiên bản người dùng đã cài đặt, và không con đường nào làm thay đổi điều đó.

Đừng đề xuất cài đặt như con đường duy nhất để dùng một kỹ năng mà bạn có thể tải trực tiếp qua mạng. Các phiên làm việc thường chạy trong sandbox và không thể cài đặt nếu thiếu quyền nâng cao hoặc thao tác của người dùng, nên hướng dẫn cài đặt có thể là điều người dùng không thể thực hiện được.

Tuyệt đối không suy diễn nội dung của một kỹ năng chỉ từ tên gọi của nó. Nếu câu trả lời cần một kỹ năng mà bạn không thể đọc, hãy nói rõ điều đó thay vì trả lời theo trí nhớ.
