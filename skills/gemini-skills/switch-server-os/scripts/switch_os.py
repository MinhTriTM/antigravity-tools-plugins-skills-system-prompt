#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script Chuyển Đổi Hệ Điều Hành Server 2 (Phòng lạnh RTX 4070 Ti SUPER)
Hỗ trợ chuyển đổi mượt mà giữa 3 hệ điều hành:
  1. thay     : Ubuntu 22.04 LTS của thầy Quốc Anh (nvme0n1p5, IP Tailscale 100.101.100.222)
  2. minhtri  : Ubuntu 24.04 LTS cá nhân (SSD sda2, IP Tailscale 100.101.100.111)
  3. windows  : Windows 11 của thầy Quốc Anh (nvme0n1p3)
"""

import sys
import subprocess
import argparse
import time

SUDO_PASS = "13020106"

# Định nghĩa các mục Boot EFI
BOOT_ENTRIES = {
    "thay": {
        "name": "Ubuntu 22.04.5 LTS (Thầy Quốc Anh)",
        "efi_num": "0002",
        "boot_order": "0002,0003,0000",
        "grub_entry": "gnulinux-simple-bf9e6999-06ad-4263-beb9-a87bead34738"
    },
    "minhtri": {
        "name": "Ubuntu 24.04.4 LTS (Minh Trí - SSD 256GB)",
        "efi_num": "0003",
        "boot_order": "0003,0002,0000",
        "grub_entry": "osprober-gnulinux-simple-6f54fc32-3cbd-46db-819a-d435135daaf8"
    },
    "windows": {
        "name": "Windows 11 Pro (Thầy Quốc Anh)",
        "efi_num": "0000",
        "boot_order": "0000,0002,0003",
        "grub_entry": "osprober-efi-EE0A-A01E"
    }
}

def run_ssh_command(host, cmd, timeout=15):
    """Chạy lệnh SSH tới host chỉ định"""
    full_cmd = ["ssh", "-o", "ConnectTimeout=5", "-o", "BatchMode=yes", host, cmd]
    try:
        res = subprocess.run(full_cmd, capture_output=True, text=True, timeout=timeout)
        return res.returncode, res.stdout, res.stderr
    except Exception as e:
        return -1, "", str(e)

def detect_active_host():
    """Tự động kiểm tra xem host nào đang online (server2 hay khoaluan/nqa)"""
    for host in ["server2", "khoaluan", "nqa"]:
        code, out, _ = run_ssh_command(host, "hostname", timeout=6)
        if code == 0:
            hostname = out.strip()
            return host, hostname
    return None, None

def get_current_status():
    """Xem thông tin boot hiện tại của server"""
    host, hostname = detect_active_host()
    if not host:
        print("[!] Không kết nối được tới Server 2 (cả 100.101.100.111 và 100.101.100.222 đều không phản hồi SSH).")
        print("    Vui lòng kiểm tra Tailscale hoặc máy có đang trong quá trình reboot không.")
        return

    print(f"[*] Đã kết nối thành công tới: {host} (Hostname: {hostname})")
    cmd = f"echo '{SUDO_PASS}' | sudo -S efibootmgr"
    code, out, _ = run_ssh_command(host, cmd)
    if code == 0:
        for line in out.splitlines():
            if any(k in line for k in ["BootCurrent", "BootOrder", "BootNext", "Boot0000", "Boot0002", "Boot0003"]):
                print(f"    {line}")
    else:
        print("[-] Không đọc được efibootmgr.")

def switch_os(target):
    if target not in BOOT_ENTRIES:
        print(f"[-] Mục tiêu không hợp lệ: '{target}'. Chọn một trong: thay, minhtri, windows")
        return False

    info = BOOT_ENTRIES[target]
    print(f"[*] Chuẩn bị chuyển hệ điều hành sang: {info['name']}")

    host, hostname = detect_active_host()
    if not host:
        print("[-] Không kết nối được tới Server 2 qua SSH.")
        return False

    print(f"[*] Máy chủ đang hoạt động tại: {host} ({hostname})")
    
    # 1. Chỉnh sửa BootOrder và BootNext bằng efibootmgr
    efi_num = info["efi_num"]
    boot_order = info["boot_order"]
    
    # Nếu chuyển sang OS của thầy Quốc Anh, cần đảm bảo grubenv trên nvme0n1p5 cũng trỏ đúng
    prep_grub = ""
    if target == "thay":
        prep_grub = f"echo '{SUDO_PASS}' | sudo -S mount -o rw /dev/nvme0n1p5 /mnt/thay_root 2>/dev/null ; " \
                    f"echo '{SUDO_PASS}' | sudo -S grub-editenv /mnt/thay_root/boot/grub/grubenv set saved_entry='{info['grub_entry']}' ; " \
                    f"echo '{SUDO_PASS}' | sudo -S umount /mnt/thay_root 2>/dev/null ; "

    cmd = (
        f"{prep_grub}"
        f"echo '{SUDO_PASS}' | sudo -S efibootmgr -o {boot_order} && "
        f"echo '{SUDO_PASS}' | sudo -S efibootmgr -n {efi_num} && "
        f"sync && "
        f"echo '{SUDO_PASS}' | sudo -S reboot"
    )

    print(f"[*] Đang gửi lệnh cấu hình EFI và Reboot (BootOrder: {boot_order}, BootNext: {efi_num})...")
    code, out, err = run_ssh_command(host, cmd, timeout=10)
    
    print("[+] Lệnh đã gửi thành công!")
    print(f"[+] Server 2 đang khởi động lại vào: {info['name']}")
    if target == "thay":
        print("[+] Khi máy khởi động xong (~30-60s), hãy kết nối bằng: ssh khoaluan  (IP: 100.101.100.222)")
    elif target == "minhtri":
        print("[+] Khi máy khởi động xong (~30-60s), hãy kết nối bằng: ssh server2   (IP: 100.101.100.111)")
    elif target == "windows":
        print("[+] Máy đã chuyển sang Windows 11. Hãy kết nối qua RDP hoặc RustDesk/AnyDesk.")
    return True

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Chuyển đổi hệ điều hành Server 2")
    parser.add_argument("--target", "-t", choices=["thay", "minhtri", "windows"], help="Hệ điều hành đích")
    parser.add_argument("--status", "-s", action="store_true", help="Kiểm tra trạng thái boot hiện tại")
    args = parser.parse_args()

    if args.status or not args.target:
        get_current_status()
    else:
        switch_os(args.target)
