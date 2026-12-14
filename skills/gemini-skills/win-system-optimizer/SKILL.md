---
name: win-system-optimizer
description: >-
  Đọc chẩn đoán tầng sâu, chấm điểm sức khỏe hệ thống Windows 11 theo 7 tầng (0–100 điểm) và
  thực thi tối ưu hóa pin, năng lượng, CPU/Kernel, Hybrid GPU D3cold, NVMe/BypassIO, RAM,
  mạng TCP/Wi-Fi, Google Chrome, dịch vụ nền và 5 hồ sơ tác vụ (Game/AI/Code/Phim/Siêu pin)
  kèm sao lưu & khôi phục 1-Click. Kích hoạt khi người dùng yêu cầu kiểm tra sức khỏe máy,
  đánh giá hiệu năng/pin, chữa hao pin/nóng máy/SSD ghi nhiều, tối ưu tầng OS/kernel,
  dọn bloatware/driver Ring-0 hoặc chuyển hồ sơ sử dụng trên Windows.
---

# Windows System Auditor & Deep Optimizer (`win-system-optimizer`)

Quy trình chuẩn 4 pha (**Đọc & Chấm Điểm → Phân Tích & Duyệt → Tối Ưu An Toàn Có Backup → Kiểm Chứng Thực Nghiệm**) cho máy Windows 11, bảo toàn 100% tương thích ứng dụng, driver, game, AI/CUDA và môi trường dev.

## Nguyên Tắc Bắt Buộc

1. **Chẩn đoán Read-Only trước, KHÔNG đánh thức dGPU**: Tuyệt đối đọc D-State qua `DEVPKEY_Device_PowerData`, không gọi `nvidia-smi` trong bước kiểm tra giấc ngủ `D3cold`.
2. **Backup-First & Rollback 1-Click**: Mọi thay đổi Power Plan, Registry, Service, Driver, Shortcut đều phải sao lưu trước khi ghi.
3. **Chống phá vỡ phần cứng/driver**:
   - **KHÔNG** disable dGPU trong Device Manager để tiết kiệm pin (mất driver gửi lệnh ACPI `_PR3` khiến chip trần ăn 20–25 W).
   - **KHÔNG** ép `PlatformAoAcOverride = 0` trên máy chỉ hỗ trợ Modern Standby (S0ix) không có bảng ACPI S3.
   - **KHÔNG** tắt Hardware Acceleration của trình duyệt trên máy có Intel/AMD iGPU (giải mã video bằng iGPU tốn 1–2 W thay vì 15 W CPU).
   - **BẮT BUỘC** xác minh chữ ký số `Authenticode` (`CompanyName` / `Signer`) trước khi vô hiệu hóa bất kỳ driver Ring-0 nào.
   - **KHÔNG** tự ý xóa dữ liệu người dùng (Thùng rác, Cookies, Bookmarks, Login, file cá nhân) nếu chưa được xác nhận tường minh.

## Quy Trình Thực Thi 4 Bước

### Bước 1: Đọc & Chấm Điểm 7 Tầng (0–100 Điểm)
Chạy tool kiểm toán chỉ đọc (mặc định xuất bảng điểm + cảnh báo ưu tiên `CRITICAL / HIGH / MEDIUM`):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.agents\skills\win-system-optimizer\scripts\sys_audit.ps1"
```

Xuất đồng thời báo cáo JSON & Markdown để lưu đối chứng trước/sau:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.agents\skills\win-system-optimizer\scripts\sys_audit.ps1" -ExportMarkdown ".\audit_report.md" -ExportJson ".\audit_report.json"
```

Nếu cần soi sâu nguyên nhân Ring-0 CPU cao hoặc Modern Standby drain, chạy bổ sung quyền Admin:
- `powercfg /energy /duration 5 /output energy.html` (bắt module `.sys` ăn CPU trong `System PID 4`, USB chặn Selective Suspend, lỗi Timer Resolution).
- `powercfg /sleepstudy /output sleepstudy.html` (bắt Top Offenders phá S0ix DRIPS).

### Bước 2: Phân Loại & Trình Bày Phương Án
Chia phát hiện thành 3 mức rõ ràng theo [references/safety_and_compat_matrix.md](references/safety_and_compat_matrix.md):
- **🟢 An toàn tuyệt đối (áp ngay)**: Phục hồi Intel IPF (`ipfsvc`), `MemoryCompression`/`PageCombining`, `DisableLastAccess=1`, `TCP AutoTuning=normal`, `RSC=Enabled`, `TdrDelay=10s`, `MMCSS Games High`, tắt `BackgroundDownload` VS, gỡ driver Ring-0 xác sống đã xác minh chữ ký số, Chrome Policies không làm mất tab/login.
- **🟡 Tùy ngữ cảnh (hỏi/chuyển theo hồ sơ AC-DC)**: Dịch vụ OEM polling NVML (`DellTechHub`/`OCControl`), Dual VPN (`Tailscale`/`ZeroTier`), `EnableTransparency`, tần số quét màn hình (`48/60/165 Hz`), Dual-Boot `No Hypervisor`.
- **🔴 Bảo toàn bắt buộc**: `NVDisplay.ContainerLocalSystem`, CUDA/WSL2/Docker, Phone Link/Cross-Device (nếu có dùng), Cloud Sync (Google Drive/OneDrive nếu đang sync), driver hệ thống (`iaStorAVC`, `stornvme`, `rspndr`).

### Bước 3: Thực Thi Tối Ưu Có Kiểm Soát (DryRun → Apply)
Chạy mô phỏng trước để xem mọi thay đổi dự kiến:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.agents\skills\win-system-optimizer\scripts\sys_optimize.ps1" -Modules All -DryRun
```

Áp dụng thực tế (yêu cầu PowerShell quyền Administrator, hỗ trợ chọn lẻ module: `KernelPower`, `MemoryStorage`, `Network`, `GameAI`, `Chrome`, `Bloatware`, `Ring0Audit`):
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.agents\skills\win-system-optimizer\scripts\sys_optimize.ps1" -Modules KernelPower,MemoryStorage,Network,GameAI,Chrome,Bloatware
```

Chuyển nhanh 5 hồ sơ theo mức sử dụng (tự động nhận diện tần số quét thật của màn hình, hỗ trợ `-DryRun` xem trước):
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.agents\skills\win-system-optimizer\scripts\sys_profile.ps1" -Profile Game | AI_System | Code_Work | Movie_Web | UltraBattery [-DryRun]
```

Khôi phục nguyên trạng 1-Click khi cần:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.agents\skills\win-system-optimizer\scripts\sys_optimize.ps1" -Rollback
```

### Bước 4: Kiểm Chứng Sau Tối Ưu (Triple-Verification)
Sau khi áp dụng, **BẮT BUỘC** chạy lại `sys_audit.ps1` để đối chiếu điểm số trước/sau, kiểm tra:
1. Điểm tổng & từng tầng tăng rõ rệt, `BypassIO = Supported`, `MemoryCompression = True`, `DisableLastAccess = 1`, `TCP AutoTuning = Normal`, `RSC = Enabled`.
2. Đọc trực tiếp tham số `powercfg /qh` (đặc biệt lưu ý `Standby Network` & `Disconnected Standby` thuộc `SUB_NONE` trên Windows 11 Build 26100/26300).
3. Kiểm tra không có thiết bị lỗi mới trong Device Manager và ứng dụng người dùng dùng (Phone Link, Cloud Sync, VPN, AWCC, CUDA) hoạt động bình thường.

## Tài Liệu Tham Chiếu Chuyên Sâu
- Bảng GUID tầng Kernel Windows 11 Build 26100/26300: [references/kernel_power_guids.md](references/kernel_power_guids.md)
- Ma trận an toàn, tương thích & bài học thực chiến: [references/safety_and_compat_matrix.md](references/safety_and_compat_matrix.md)
- Cổng CLI thống nhất cho người dùng: `$env:USERPROFILE\WinSysOptimizer\sysopt.ps1`
