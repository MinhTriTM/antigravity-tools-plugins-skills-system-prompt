---
name: switch-server-os
description: Chuyển đổi qua lại giữa các hệ điều hành (Ubuntu 24 cá nhân trên SSD, Ubuntu 22.04 của thầy Quốc Anh, Windows 11) trên máy chủ Server 2 (phòng lạnh RTX 4070 Ti SUPER) qua GRUB và EFI boot manager từ xa mà không cần can thiệp vật lý tại chỗ. Kích hoạt khi người dùng muốn reboot sang OS của thầy Quốc Anh, quay về Ubuntu 24 của Minh Trí, hoặc chuyển sang Windows.
---

# Kỹ Năng Điều Khiển Chuyển Đổi Hệ Điều Hành Server 2 (Switch Server OS)

Kỹ năng này trao quyền cho Antigravity (Giám Đốc B) và người dùng điều khiển chuyển đổi linh hoạt từ xa giữa 3 hệ điều hành cùng tồn tại trên cỗ máy chủ Server 2 (Bo mạch chủ ASUS ProArt B760-CREATOR D4, Intel Core i7-13700K 16-core, RTX 4070 Ti SUPER 16GB).

---

## 1. Bản Đồ Kiến Trúc Hệ Thống Server 2

| Thông Số | Ubuntu 22.04 LTS (Thầy Quốc Anh) | Ubuntu 24.04 LTS (Minh Trí) | Windows 11 Pro (Thầy Quốc Anh) |
| :--- | :--- | :--- | :--- |
| **Vị trí vật lý** | Ổ NVMe 1TB (`/dev/nvme0n1p5`) | Ổ SSD rời 256GB (`/dev/sda2`) | Ổ NVMe 1TB (`/dev/nvme0n1p3`) |
| **Hostname** | `nqa-world` | `minhtritm-Server2` | Windows Host |
| **EFI Partition** | `nvme0n1p1` (PARTUUID `2f3a2e28...`) | `sda1` (PARTUUID `e00e1cc7...`) | `nvme0n1p1` |
| **Mục Boot EFI** | `Boot0002` (`\EFI\ubuntu\shimx64.efi`) | `Boot0003` (`\EFI\ubuntu\shimx64.efi`) | `Boot0000` (`\EFI\Microsoft\Boot\bootmgfw.efi`) |
| **GRUB Entry ID** | `gnulinux-simple-bf9e6999-06ad-4263-beb9-a87bead34738` | `osprober-gnulinux-simple-6f54fc32-3cbd-46db-819a-d435135daaf8` | `osprober-efi-EE0A-A01E` |
| **Tailscale Node** | `may-server-thay-qanh` | `minhtritm-server2` | N/A (hoặc Tailscale Windows) |
| **IP Tailscale** | `100.101.100.222` | `100.101.100.111` | N/A |
| **SSH Host Alias** | `ssh khoaluan` hoặc `ssh nqa` | `ssh server2` | RDP / AnyDesk |

---

## 2. Nguyên Lý Vận Hành Kỹ Thuật

Bo mạch chủ ASUS ProArt B760-CREATOR D4 nạp danh sách thứ tự ưu tiên EFI thông qua biến NVRAM `BootOrder` và `BootNext`.

1. **Khi muốn vào OS Thầy Quốc Anh (`thay`):**
   - Đặt `BootOrder` ưu tiên `0002,0003,0000`.
   - Gán `BootNext: 0002`.
   - Đảm bảo biến `saved_entry` trong `grubenv` trên ổ `nvme0n1p5` trỏ về `gnulinux-simple-bf9e6999-06ad-4263-beb9-a87bead34738`.
   - Lệnh kích hoạt:
     ```bash
     echo '13020106' | sudo -S efibootmgr -o 0002,0003,0000
     echo '13020106' | sudo -S efibootmgr -n 0002
     echo '13020106' | sudo -S reboot
     ```

2. **Khi muốn quay về Ubuntu 24 của Minh Trí (`minhtri`):**
   - Đặt `BootOrder` ưu tiên `0003,0002,0000`.
   - Gán `BootNext: 0003`.
   - Lệnh kích hoạt:
     ```bash
     echo '13020106' | sudo -S efibootmgr -o 0003,0002,0000
     echo '13020106' | sudo -S efibootmgr -n 0003
     echo '13020106' | sudo -S reboot
     ```

3. **Khi muốn vào Windows 11 của Thầy (`windows`):**
   - Gán `BootNext: 0000`.
   - Lệnh kích hoạt:
     ```bash
     echo '13020106' | sudo -S efibootmgr -n 0000
     echo '13020106' | sudo -S reboot
     ```

---

## 3. Cách Sử Dụng Script Tự Động Hóa

Đã tích hợp sẵn script Python [switch_os.py](file:///C:/Users/user/.gemini/skills/switch-server-os/scripts/switch_os.py).

```powershell
# 1. Kiểm tra trạng thái hệ điều hành đang chạy và Boot EFI hiện tại:
python C:\Users\user\.gemini\skills\switch-server-os\scripts\switch_os.py --status

# 2. Chuyển sang Ubuntu 22.04 của thầy Quốc Anh:
python C:\Users\user\.gemini\skills\switch-server-os\scripts\switch_os.py --target thay

# 3. Chuyển sang Ubuntu 24.04 cá nhân (SSD 256GB):
python C:\Users\user\.gemini\skills\switch-server-os\scripts\switch_os.py --target minhtri

# 4. Chuyển sang Windows 11:
python C:\Users\user\.gemini\skills\switch-server-os\scripts\switch_os.py --target windows
```

---

## 4. Danh Mục Mật Khẩu & Xác Thực

- **Mật khẩu sudo cục bộ Server 2:** `13020106`
- **SSH Key:** `~/.ssh/id_ed25519` (đã nạp tự động qua `ssh-agent`)
- **Độ trễ khởi động:** Quá trình POST bo mạch chủ và nạp Linux Kernel mất khoảng **30 - 60 giây**.
