# Bảng Tham Chiếu GUID Tầng Kernel Windows 11 (Build 26100 / 26300+)

> Toàn bộ GUID dưới đây đã được kiểm chứng trực tiếp bằng `powercfg /qh` trên Windows 11 Pro Build `26300` với CPU Intel Hybrid (P-cores + E-cores). **Lưu ý**: Một số GUID khác với Windows 10/11 bản cũ — luôn kiểm chứng bằng `powercfg /qh` trước khi áp dụng trên máy đích.

## 1. Subgroup GUIDs Cốt Lõi
| Subgroup | GUID | Ghi chú quan trọng |
| :--- | :--- | :--- |
| `SUB_PROCESSOR` | `54533251-82be-4824-96c1-47b60b740d00` | Quản lý CPU PPM, EPP, Hetero, Core Parking |
| `SUB_DISK` | `0012ee47-9041-4b5d-9b77-535fba8b1442` | Quản lý NVMe APST Idle Timeout & Latency |
| `SUB_PCIEXPRESS` | `501a4d13-42af-4429-9fd1-a8218c268022` | PCIe ASPM Link State Power Management |
| `SUB_SLEEP` | `238c9fa8-0aad-41ed-83f4-97be242c8f20` | Hibernate After, Allow Wake Timers |
| **`SUB_NONE`** | **`fea3413e-7e05-4911-9a71-700331f1c294`** | **Bắt buộc dùng cho Standby Network & Disconnected Standby!** |
| `SUB_INTSTEER` | `48672f38-7a9a-4bb2-8bf8-3d85be19de4e` | Interrupt Steering cho CPU Hybrid |
| `SUB_WIFI` | `19cbb8fa-5279-450e-9fac-8a3d5fedd0c1` | Wireless Adapter Power Saving |
| `SUB_USB` | `2a737441-1930-4402-8d77-b2bebba308a3` | USB Selective Suspend |
| `SUB_IGPU` | `44f3beca-a7c0-460e-9df2-bb8b99e0cba6` | Intel Graphics Power Plan |
| `SUB_MEDIA` | `9596fb26-9850-41fd-ac3e-f7c3c00afd4b` | Video Playback Quality / Power Bias |

## 2. Setting GUIDs Đã Xác Thực
| Tên thông số | Subgroup | Setting GUID | Giá trị khuyến nghị (AC / DC) |
| :--- | :--- | :--- | :--- |
| Processor performance boost mode | `SUB_PROCESSOR` | `be337238-0d82-4146-a960-4f3749d470c7` | `2` (Aggressive) / `4` (Efficient Aggressive) hoặc `0` (Disabled) |
| EPP — Class 0 (E-cores) | `SUB_PROCESSOR` | `36687f9e-e3a5-4dbf-b1dc-15eb381c6863` | `15–35%` / `75–90%` |
| EPP — Class 1 (P-cores) | `SUB_PROCESSOR` | `36687f9e-e3a5-4dbf-b1dc-15eb381c6864` | `15–35%` / `90–98%` *(kìm P-cores mạnh hơn E-cores)* |
| Max Frequency — Class 0 (E-cores) | `SUB_PROCESSOR` | `75b0ae3f-bce0-45a7-8c89-c9611c25e100` | `0` (∞) / `1600–2000` MHz |
| Max Frequency — Class 1 (P-cores) | `SUB_PROCESSOR` | `75b0ae3f-bce0-45a7-8c89-c9611c25e101` | `0` (∞) / `1800–2400` MHz *(điểm ngọt V/F)* |
| Heterogeneous thread scheduling | `SUB_PROCESSOR` | `93b8b6dc-0698-4d1c-9ee4-0644e900c85d` | `5` (Auto) / `4` (Prefer Efficient) |
| Hetero short running thread | `SUB_PROCESSOR` | `bae08b81-2d5e-4688-ad6a-13243356654b` | `5` (Auto) / `4` (Prefer Efficient) hoặc `3` (Efficient Only) |
| Core parking min cores (Class 0 / 1) | `SUB_PROCESSOR` | `0cc5b647-c1df-4637-891a-dec35c318583` / `...584` | Game AC=`100` / Thường=`4,0` / DC=`0,0` |
| Idle threshold scaling | `SUB_PROCESSOR` | `6c2993b0-8f48-481f-bcc6-00dd2742aa06` | `0` / `1` (Enabled) |
| Autonomous mode (Intel HWP) | `SUB_PROCESSOR` | `8baa4a8a-14c6-4451-8e8b-14bdbd197537` | **`1` / `1` (Luôn bật!)** |
| Primary NVMe Idle Timeout (ms) | `SUB_DISK` | `d639518a-e56d-4345-8af2-b9f32fb26109` | `200` / `50` |
| Secondary NVMe Idle Timeout (ms) | `SUB_DISK` | `d3d55efd-c1ff-424e-9dc3-441be7833010` | `2000` / `500` |
| Primary NVMe Latency Tolerance (ms) | `SUB_DISK` | `fc95af4d-40e7-4b6d-835a-56d131dbc80e` | `15` / `100` |
| Secondary NVMe Latency Tolerance (ms) | `SUB_DISK` | `dbc9e238-6de9-49e3-92cd-8c2b4946b472` | `100` / `150` |
| Networking connectivity in Standby | **`SUB_NONE`** | `f15576e8-98b7-4186-b944-eafa664402d9` | `1` (Enable) / **`0` (Disable)** |
| Disconnected Standby Mode | **`SUB_NONE`** | `68afb2d9-ee95-47a8-8f50-4115088073b1` | `0` (Normal) / **`1` (Aggressive)** |
| Allow Wake Timers | `SUB_SLEEP` | `bd3b718a-0680-4d9d-8ab2-e1d2b4ac806d` | `1` / **`0` (Disable)** |
| Hibernate After (giây) | `SUB_SLEEP` | `9d7815a6-7ee4-497e-8888-515a05f02364` | `0` / `900–1800` (15–30 phút) |
| Interrupt Steering Mode | `SUB_INTSTEER` | `2bfc24f9-5ea2-4801-8213-3dbae01aa39d` | `0` (Default) / **`2` (Any unparked with delay)** |
| Intel Graphics Power Plan | `SUB_IGPU` | `3619c3f2-afb2-4afc-b0e9-e7fef372de36` | `1` (Balanced) / `0` (Max Battery) |
| When playing video | `SUB_MEDIA` | `34c7b99f-9a6d-4b3c-8dc7-b6693b78cef4` | `0` / `2` (Optimize Power Savings) |
