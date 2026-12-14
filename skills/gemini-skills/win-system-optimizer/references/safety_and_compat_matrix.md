# Ma Trận An Toàn, Tương Thích & Các Bài Học Thực Chiến Tầng Sâu

## 1. Bảy Sai Lầm Chết Người Phải Tránh Tuyệt Đối
1. **Disable dGPU trong Device Manager để tiết kiệm pin**: Gỡ driver `nvlddmkm.sys` khiến không còn thành phần nào gửi lệnh ACPI `_PR3` / hạ xung P8 → chip GPU trần ăn 20–25 W liên tục thay vì 0 W. Muốn đạt `D3cold`, driver phải đồng bộ phiên bản (Display Driver + NPCF) và cắt sạch tiến trình polling `nvml.dll`/`nvapi64.dll`.
2. **Ép `PlatformAoAcOverride = 0` về S3 trên laptop hiện đại**: Firmware Intel Gen 11–14 thường không có bảng ACPI S3 → gây hỏng Sleep hoặc BSOD. Hãy dùng **Disconnected Standby (`SUB_NONE` = 0, Aggressive = 1) + Adaptive Hibernate (15–30 phút)**.
3. **Tắt Hardware Acceleration trong Chrome/Edge/Windows Terminal**:
   - Với Chrome: Giải mã video 2K/4K bằng Intel Quick Sync (iGPU) tốn 1–2 W; tắt tăng tốc phần cứng đẩy về CPU tốn 15–18 W!
   - Với Windows Terminal: Cờ `"rendering.software": true` dùng WARP software rasterizer có thể đốt **66% CPU (30–35 W)** trên màn 2.5K! Luôn giữ `"rendering.software": false` và gắn `GpuPreference=1` (iGPU).
4. **Tắt `MemoryCompression` & `PageCombining` trên máy 16 GB RAM**: Làm Windows đẩy sớm RAM xuống `pagefile.sys` trên SSD, tăng mạnh Write Amplification (WAF) và hao mòn SSD. Luôn bật cả hai (không cần bật `SysMain`).
5. **Kill lẻ từng SubAgent OEM (như `AWCC.SCSubAgent`) khi dịch vụ cha còn sống**: Dễ gây xung đột Named Pipes/RPC khiến phần mềm OEM treo. Phải dừng đúng thứ tự dịch vụ cha → tiến trình con (như `DellTechHub` → `AWPerformance.SCSubAgent` / `AWCC.*` → `OCControl.Service` → `XTU3SERVICE`), và khởi động lại sạch khi cắm sạc AC.
6. **Lọc tên driver Ring-0 bằng regex ngắn/lỏng**: Ví dụ regex khớp `RAV` có thể trúng nhầm **`iaStorAVC`** (Intel Storage) hoặc `^rs` trúng **`rspndr`** (Windows LLTD). Bắt buộc xác minh chữ ký số `Get-AuthenticodeSignature` + `VersionInfo.CompanyName` trước khi vô hiệu hóa bất kỳ driver `.sys` nào.
7. **Tắt `ipfsvc` (Intel Innovation Platform Framework)**: Làm mất Intel Dynamic Tuning Technology (DTT), khiến CPU mất cơ chế ép PL1/PL2 theo nhiệt độ vỏ máy & nguồn pin.

## 2. Phân Loại 3 Nhóm Tương Thích
| Nhóm | Hạng mục | Quy tắc xử lý |
| :--- | :--- | :--- |
| 🟢 **Xanh (An toàn 100%)** | `MemoryCompression`, `PageCombining`, `DisableLastAccess=1`, `TCP AutoTuning=normal`, `RSC=Enabled`, `TdrDelay=10s`, `HwSchMode=2`, `MMCSS Games High`, `Interrupt Steering DC=2`, `ipfsvc=Auto`, tắt `WebManagement`/`IpOverUsbSvc`/`WifiAutoInstallSrv`/`SupportAssistAgent`, tắt `BackgroundDownload` Visual Studio (`BackgroundDownloadDisabled=1`), Chrome 20 Policies (giữ nguyên policy có sẵn như SharePoint), gỡ driver Ring-0 xác sống đã xác minh chữ ký số (`rsRTP`, `rsDwf`, `rsnf`, `rsElam`, `rsCamFilter*`). | Áp dụng mặc định khi người dùng đồng ý tối ưu, luôn sao lưu `.reg`/`.json` trước. |
| 🟡 **Vàng (Hỏi / Theo ngữ cảnh)** | Dịch vụ OEM polling NVML khi dùng pin, tắt/bật VPN phụ (`ZeroTier`/`Tailscale`), tắt `EnableTransparency` (chỉ tắt ở `Movie_Web`/`UltraBattery`), Dual-Boot `hypervisorlaunchtype off` (giữ mặc định Entry 1 chạy WSL2/Docker), dọn Cache Chrome `-CleanChromeCache` (không đụng Cookies/Login), gỡ app/extension cụ thể (`McAfee WebAdvisor`, `Xunlei`, `Urban VPN`). | Thông báo rõ tác động hoặc áp dụng tự động theo sự kiện nguồn AC/DC (Event ID 105). |
| 🔴 **Đỏ (Cấm đụng nếu chưa yêu cầu)** | Dữ liệu người dùng & Thùng rác (`$RECYCLE.BIN`), Phone Link/Cross-Device (`CDPSvc`, `PhoneSvc`, Bluetooth thiết bị đang ghép), Cloud Sync đang dùng (`GoogleDriveFS`), `NVDisplay.ContainerLocalSystem`, CUDA/WSL2/Docker, Windows Defender lõi, driver boot hệ thống (`stornvme`, `iaStorAVC`, `rspndr`). | Giữ nguyên 100%; chỉ tối ưu nhẹ bằng **Win32 Kernel EcoQoS (`SetProcessInformation`)** cho các daemon nền như Phone Link / GoogleDriveFS / VPN khi dùng pin. |

## 3. Lưu Ý Phần Cứng Cốt Lõi
- **Pin Li-Polymer cắm sạc 100% liên tục ở nhiệt cao** sẽ chai cực nhanh dù rất ít chu kỳ (ví dụ 46% wear chỉ ở 100 cycles). Luôn khuyến nghị người dùng đặt **BIOS Charge Limit 50%–80%** (hoặc `Primarily AC Use`).
- **Tương thích `powercfg /powerthrottling` trên Windows 11 Build 26100/26300**: Lệnh CLI chỉ hỗ trợ `DISABLE / RESET / LIST`. Để bật **EcoQoS (Efficiency Mode)** thực thụ cho tiến trình nền, dùng trực tiếp Win32 Kernel API `SetProcessInformation(hProcess, ProcessPowerThrottling=4, ControlMask=1, StateMask=1)`.
- **Màn hình hỗ trợ `48 Hz`**: Dùng `48 Hz` (2×24fps) cho hồ sơ `Movie_Web` vừa loại bỏ giật khung hình (judder) khi xem phim điện ảnh vừa tiết kiệm ~20% điện năng panel so với `60 Hz`.
