---
name: watsonx-council
description: Triệu tập Hội đồng Mô hình AI trên IBM watsonx (Meta Llama 3.3 70B, Llama 4, IBM Granite 4, Mistral Medium, E5 Multilingual Embedding) để bổ trợ cho Antigravity trong các tác vụ viết code phức tạp, phản biện giải pháp, xử lý dữ liệu và tạo vector ký ức ngữ nghĩa.
---

# Watsonx AI Council — Hội Đồng Mô Hình Đám Mây Bổ Trợ Antigravity

Kỹ năng này trao quyền cho Antigravity (Giám Đốc B) tham vấn các siêu mô hình AI mã nguồn mở hàng đầu thế giới được lưu trữ trên hạ tầng đám mây IBM watsonx.ai (sử dụng gói $200 Credit).

## Khi nào Antigravity nên kích hoạt Hội đồng này?

1. **Bổ trợ Code chuyên sâu**:
   - Khi cần một chuyên gia phản biện chéo (Second Opinion) về kiến trúc hệ thống, thuật toán tối ưu hoặc review lỗi bảo mật.
   - Khi cần viết các module mã nguồn lớn với mô hình tối ưu `meta-llama/llama-3-3-70b-instruct` hoặc `ibm/granite-4-h-small`.

2. **Bổ trợ Dữ liệu & Ký ức (Memory / Vector Search)**:
   - Khi cần tạo vector nhúng (Embedding) cho các đoạn văn bản dài, nhật ký công việc để lưu vào cơ sở dữ liệu vector.
   - Sử dụng: `ibm/granite-embedding-278m-multilingual` hoặc `intfloat/multilingual-e5-large`.

3. **Bổ trợ Đa góc nhìn (Multi-Model Consensus)**:
   - So sánh câu trả lời giữa các họ mô hình khác nhau (Meta Llama 3.3 vs Mistral Medium vs IBM Granite).

## Cách Antigravity sử dụng:

### 1. Gọi trực tiếp qua lệnh CLI Bridge (Thực thi tức thì mọi lúc)
```powershell
# Tham vấn suy luận từ Llama 3.3 70B
python C:\Users\user\watsonx_bridge.py ask "Phân tích ưu nhược điểm kiến trúc Microservices vs Monolith"

# Nhờ chuyên gia sinh mã nguồn hoặc refactor file code
python C:\Users\user\watsonx_bridge.py code "Tối ưu hóa thuật toán tìm đường" --file "path/to/code.py"

# Sinh vector nhúng dữ liệu (Embedding)
python C:\Users\user\watsonx_bridge.py embed "Ký ức dự án Di Sản Số 2026"
```

### 2. Gọi qua MCP Server (Khi server đã nạp)
- Tool `watsonx_ask_expert`: Tham vấn các mô hình Meta Llama 70B, Llama 4, Mistral.
- Tool `watsonx_code_assistant`: Tối ưu hóa code.
- Tool `watsonx_embed_text`: Sinh vector nhúng.
