---
trigger: model_decision
description: "Routing for any Databricks task -- CLI, auth, profiles, data exploration, Jobs/Lakeflow, Spark Declarative Pipelines (formerly DLT), Apps/AppKit, Asset Bundles/DABs, Model Serving, Unity Gateway, Lakebase/Postgres, AI Search (formerly Vector Search)/RAG, Genie, and classic-to-serverless migration. Apply when the request is Databricks-related so the Databricks skills are loaded instead of ad hoc commands."
---

Yêu cầu này liên quan đến Databricks. Hãy xử lý thông qua các kỹ năng Databricks thay vì chạy các lệnh rời rạc. Nạp kỹ năng `databricks-core` trước tiên (kỹ năng gốc: CLI, xác thực, chọn profile, khám phá dữ liệu), sau đó nạp kỹ năng sản phẩm tương ứng với yêu cầu:

- Jobs / Lakeflow / workflows -> databricks-jobs
- Pipelines / Lakeflow Spark Declarative Pipelines (trước đây là DLT) -> databricks-pipelines
- Apps / AppKit -> databricks-apps
- Asset Bundles / DABs / databricks.yml -> databricks-dabs
- Model Serving / endpoints -> databricks-model-serving
- Lakebase / Postgres -> databricks-lakebase
- AI Search (trước đây là Vector Search) / RAG -> databricks-vector-search
- Tài nguyên tính toán cho jobs và pipelines mới / serverless so với classic / STANDARD so với PERFORMANCE_OPTIMIZED -> databricks-serverless
- Di trú từ classic sang serverless -> databricks-serverless-migration
- Khám phá dữ liệu / tìm kiếm & thăm dò dữ liệu / hỏi đáp dữ liệu ngôn ngữ tự nhiên / sinh câu lệnh SQL (Genie) -> databricks-data-discovery
- Genie Agents (trước đây là Genie Spaces): xây dựng, quản lý & tinh chỉnh Genie Agent chọn lọc trên bảng và tài liệu; hỏi đáp tài liệu / trò chuyện với PDF; thay thế Knowledge Assistant & Supervisor Agent (cũ) -> databricks-genie-agents
- Các hàm AI (ai_query, ai_classify, ai_extract, ai_parse_document) -> databricks-ai-functions
- AI Runtime (AIR) / huấn luyện trên GPU serverless / Docker image huấn luyện tùy chỉnh -> databricks-ai-runtime
- Bảng điều khiển AI/BI -> databricks-aibi-dashboards
- Ứng dụng dữ liệu Python (Streamlit, Dash, Gradio, Flask, FastAPI) -> databricks-apps-python
- Databricks SQL warehouses -> databricks-dbsql
- Tra cứu tài liệu Databricks (llms.txt) -> databricks-docs
- Thực thi mã trên tài nguyên tính toán Databricks -> databricks-execution-compute
- Databricks Sandbox: môi trường sandbox serverless cho mã không tin cậy / mã do agent sinh ra (Databricks SDK) -> databricks-sandbox
- Môi trường Python cục bộ khớp với tài nguyên tính toán Databricks (setup-local, Databricks Connect) -> databricks-setup-local
- Bảng Apache Iceberg / UniForm / Iceberg REST Catalog -> databricks-iceberg
- Trình kết nối nạp dữ liệu được quản lý Lakeflow Connect -> databricks-lakeflow-connect
- Metric Views / chỉ số được quản trị -> databricks-metric-views
- Huấn luyện mô hình ML -> databricks-ml-training
- Đánh giá MLflow agent / bộ chấm điểm (scorers) / tối ưu hóa -> databricks-mlflow-evaluation
- Theo dõi MLflow (tracing) / khả năng quan sát / phân tích trace / chỉ số -> databricks-mlflow-tracing
- Python SDK / Databricks Connect / REST API -> databricks-python-sdk
- Spark Structured Streaming -> databricks-spark-structured-streaming
- Sinh dữ liệu tổng hợp / dữ liệu kiểm thử (Faker) -> databricks-synthetic-data-gen
- Quản trị Unity Catalog, kiểm soát truy cập & bảng hệ thống -> databricks-unity-catalog
- Unity Gateway (trước đây là Unity AI Gateway): dịch vụ mô hình, dịch vụ MCP & dịch vụ nhà cung cấp mô hình -> databricks-unity-gateway
- Tạo tệp PDF tổng hợp cho RAG -> databricks-unstructured-pdf-generation
- Nạp dữ liệu luồng Zerobus -> databricks-zerobus-ingest

Sau đó tuân theo hướng dẫn của kỹ năng (nó sẽ điều phối `databricks` CLI). Nếu không có kỹ năng sản phẩm nào phù hợp, chỉ riêng `databricks-core` là đủ.
