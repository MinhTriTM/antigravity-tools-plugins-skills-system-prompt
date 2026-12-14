# ==============================================================================
# TOOL 3: BỘ CHUYỂN 5 HỒ SƠ TÁC VỤ ĐA MÁY (TỰ ĐỘNG NHẬN DIỆN TẦN SỐ QUÉT MÀN HÌNH)
# Hỗ trợ: Game | AI_System | Code_Work | Movie_Web | UltraBattery
# Tùy chọn: -RefreshRate <Hz> (ghi đè tần số quét nếu muốn)
# ==============================================================================
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("Game", "AI_System", "Code_Work", "Movie_Web", "UltraBattery")]
    [string]$Profile,
    [int]$RefreshRate = 0,
    [switch]$DryRun
)

$ErrorActionPreference = "SilentlyContinue"

# Win32 API: Quét tần số quét thật của màn hình hiện tại + Đổi Hz + EcoQoS Kernel API
$sysProfileApi = @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public static class WinSysProfileApi {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct DEVMODEW {
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string dmDeviceName;
        public ushort dmSpecVersion, dmDriverVersion, dmSize, dmDriverExtra;
        public uint dmFields;
        public int dmPositionX, dmPositionY;
        public uint dmDisplayOrientation, dmDisplayFixedOutput;
        public short dmColor, dmDuplex, dmYResolution, dmTTOption, dmCollate;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string dmFormName;
        public ushort dmLogPixels;
        public uint dmBitsPerPel, dmPelsWidth, dmPelsHeight, dmDisplayFlags, dmDisplayFrequency;
        public uint dmICMMethod, dmICMIntent, dmMediaType, dmDitherType, dmReserved1, dmReserved2, dmPanningWidth, dmPanningHeight;
    }
    [StructLayout(LayoutKind.Sequential)]
    public struct PROCESS_POWER_THROTTLING_STATE {
        public uint Version, ControlMask, StateMask;
    }
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern bool EnumDisplaySettingsW(string dev, int modeNum, ref DEVMODEW dm);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int ChangeDisplaySettingsExW(string dev, ref DEVMODEW dm, IntPtr hwnd, uint flags, IntPtr lparam);
    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool SetProcessInformation(IntPtr hProc, int cls, ref PROCESS_POWER_THROTTLING_STATE info, uint size);
    [DllImport("psapi.dll", SetLastError = true)]
    public static extern bool EmptyWorkingSet(IntPtr hProc);
    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool CloseHandle(IntPtr h);

    public static uint GetCurrentHz() {
        var cur = new DEVMODEW(); cur.dmSize = (ushort)Marshal.SizeOf(cur);
        return EnumDisplaySettingsW(null, -1, ref cur) ? cur.dmDisplayFrequency : 0u;
    }

    public static uint[] GetSupportedHzForCurrentResolution() {
        var cur = new DEVMODEW(); cur.dmSize = (ushort)Marshal.SizeOf(cur);
        if (!EnumDisplaySettingsW(null, -1, ref cur)) return new uint[0];
        var set = new SortedSet<uint>();
        var dm = new DEVMODEW(); dm.dmSize = (ushort)Marshal.SizeOf(dm);
        int i = 0;
        while (EnumDisplaySettingsW(null, i++, ref dm)) {
            if (dm.dmPelsWidth == cur.dmPelsWidth && dm.dmPelsHeight == cur.dmPelsHeight && dm.dmDisplayFrequency >= 30) {
                set.Add(dm.dmDisplayFrequency);
            }
        }
        var arr = new uint[set.Count];
        set.CopyTo(arr);
        return arr;
    }

    public static string SetHz(uint targetHz) {
        var dm = new DEVMODEW(); dm.dmSize = (ushort)Marshal.SizeOf(dm);
        if (!EnumDisplaySettingsW(null, -1, ref dm)) return "EnumFailed";
        if (dm.dmDisplayFrequency == targetHz) return "Already " + targetHz + "Hz";
        dm.dmDisplayFrequency = targetHz;
        dm.dmFields = 0x00400000;
        int res = ChangeDisplaySettingsExW(null, ref dm, IntPtr.Zero, 0x00000001, IntPtr.Zero);
        return (res == 0) ? ("Switched to " + targetHz + "Hz") : ("ErrCode=" + res);
    }

    public static bool EnableEcoAndTrim(int pid, bool trim) {
        IntPtr h = OpenProcess(0x0700, false, (uint)pid);
        if (h == IntPtr.Zero) return false;
        try {
            var st = new PROCESS_POWER_THROTTLING_STATE { Version = 1, ControlMask = 1, StateMask = 1 };
            bool ok = SetProcessInformation(h, 4, ref st, (uint)Marshal.SizeOf(st));
            if (trim) EmptyWorkingSet(h);
            return ok;
        } finally { CloseHandle(h); }
    }
}
"@
try { Add-Type -TypeDefinition $sysProfileApi -ErrorAction SilentlyContinue } catch {}

# Tự động lấy Power Plan tối ưu hiện có (hoặc Power Plan đang active)
$planGuid = $null
foreach ($l in (powercfg /list)) {
    if ($l -match 'Power Scheme GUID:\s+([0-9a-f-]+)\s+\((Alienware-DeepOptimize|WinSysOpt-DeepPower)\)') { $planGuid = $matches[1]; break }
}
if (-not $planGuid) {
    $act = (powercfg /getactivescheme) -join ' '
    if ($act -match '([0-9a-f-]{36})') { $planGuid = $matches[1] }
}

$SUB_PROC  = "54533251-82be-4824-96c1-47b60b740d00"
$SUB_DISK  = "0012ee47-9041-4b5d-9b77-535fba8b1442"
$SUB_PCIE  = "501a4d13-42af-4429-9fd1-a8218c268022"
$SUB_SLEEP = "238c9fa8-0aad-41ed-83f4-97be242c8f20"
$SUB_MEDIA = "9596fb26-9850-41fd-ac3e-f7c3c00afd4b"
$SUB_IGPU  = "44f3beca-a7c0-460e-9df2-bb8b99e0cba6"

function Set-AcDcSafe($sub, $g, $ac, $dc) {
    powercfg /setacvalueindex $planGuid $sub $g $ac 2>$null | Out-Null
    powercfg /setdcvalueindex $planGuid $sub $g $dc 2>$null | Out-Null
}
function Set-Transparency($val) {
    Set-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize" -Name "EnableTransparency" -Value $val -Type DWord -ErrorAction SilentlyContinue
}
function Optimize-BackgroundAppsEco([bool]$trimChrome) {
    $bgNames = @("GoogleDriveFS","Zalo","tailscaled","zerotier-one_x64","OneDrive.Sync.Service","PhoneExperienceHost","CrossDeviceService")
    $cnt = 0
    foreach ($n in $bgNames) {
        Get-Process -Name $n -ErrorAction SilentlyContinue | ForEach-Object {
            if ([WinSysProfileApi]::EnableEcoAndTrim($_.Id, $false)) { $cnt++ }
        }
    }
    if ($trimChrome) {
        Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'chrome.exe' -and $_.CommandLine -match '--type=renderer|--type=crashpad-handler' } | ForEach-Object {
            if ([WinSysProfileApi]::EnableEcoAndTrim([int]$_.ProcessId, $true)) { $cnt++ }
        }
    }
    return $cnt
}

# Tự động chọn Hz thông minh dựa trên các mức tần số quét thật của panel
$supportedHz = [WinSysProfileApi]::GetSupportedHzForCurrentResolution()
$maxHz   = if ($supportedHz.Length -gt 0) { $supportedHz[$supportedHz.Length - 1] } else { 60 }
$has48Hz = ($supportedHz -contains [uint32]48)
$has60Hz = ($supportedHz -contains [uint32]60)

$targetHz = if ($RefreshRate -gt 0 -and ($supportedHz -contains [uint32]$RefreshRate)) {
    [uint32]$RefreshRate
} else {
    switch ($Profile) {
        "Game"         { $maxHz }
        "AI_System"    { if ($has60Hz) { 60 } else { $maxHz } }
        "Code_Work"    { if ($has60Hz) { 60 } else { $maxHz } }
        "Movie_Web"    { if ($has48Hz) { 48 } elseif ($has60Hz) { 60 } else { $supportedHz[0] } }
        "UltraBattery" { if ($has48Hz) { 48 } elseif ($has60Hz) { 60 } else { $supportedHz[0] } }
    }
}

if ($DryRun) {
    $curHz = [WinSysProfileApi]::GetCurrentHz()
    Write-Output "[DryRun] Hồ sơ '$Profile' | Màn hình hiện tại: ${curHz}Hz -> Dự kiến: ${targetHz}Hz (Panel hỗ trợ: $($supportedHz -join '/')Hz) | PowerPlan mục tiêu: $planGuid."
    exit 0
}

switch ($Profile) {
    "Game" {
        Set-AcDcSafe $SUB_PROC  "be337238-0d82-4146-a960-4f3749d470c7" 2   4
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6863" 15  70
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6864" 15  85
        Set-AcDcSafe $SUB_PROC  "0cc5b647-c1df-4637-891a-dec35c318583" 100 0
        Set-AcDcSafe $SUB_PROC  "0cc5b647-c1df-4637-891a-dec35c318584" 100 0
        Set-AcDcSafe $SUB_PCIE  "ee12f906-d277-404b-b6da-e5fa1a576df5" 0   2
        Set-AcDcSafe $SUB_DISK  "d639518a-e56d-4345-8af2-b9f32fb26109" 500 50
        Set-AcDcSafe $SUB_IGPU  "3619c3f2-afb2-4afc-b0e9-e7fef372de36" 2   0
        Set-Transparency 1
        $eco = Optimize-BackgroundAppsEco $true
    }
    "AI_System" {
        Set-AcDcSafe $SUB_PROC  "be337238-0d82-4146-a960-4f3749d470c7" 2   4
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6863" 25  75
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6864" 25  90
        Set-AcDcSafe $SUB_PROC  "0cc5b647-c1df-4637-891a-dec35c318583" 4   0
        Set-AcDcSafe $SUB_PROC  "0cc5b647-c1df-4637-891a-dec35c318584" 0   0
        Set-AcDcSafe $SUB_PCIE  "ee12f906-d277-404b-b6da-e5fa1a576df5" 1   2
        Set-AcDcSafe $SUB_DISK  "d639518a-e56d-4345-8af2-b9f32fb26109" 200 50
        Set-AcDcSafe $SUB_IGPU  "3619c3f2-afb2-4afc-b0e9-e7fef372de36" 1   0
        Set-Transparency 1
        $eco = Optimize-BackgroundAppsEco $true
    }
    "Code_Work" {
        Set-AcDcSafe $SUB_PROC  "be337238-0d82-4146-a960-4f3749d470c7" 2   4
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6863" 35  75
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6864" 35  90
        Set-AcDcSafe $SUB_PROC  "75b0ae3f-bce0-45a7-8c89-c9611c25e100" 0   2000
        Set-AcDcSafe $SUB_PROC  "75b0ae3f-bce0-45a7-8c89-c9611c25e101" 0   2400
        Set-AcDcSafe $SUB_PROC  "93b8b6dc-0698-4d1c-9ee4-0644e900c85d" 5   4
        Set-AcDcSafe $SUB_PROC  "bae08b81-2d5e-4688-ad6a-13243356654b" 5   4
        Set-AcDcSafe $SUB_MEDIA "34c7b99f-9a6d-4b3c-8dc7-b6693b78cef4" 0   2
        Set-AcDcSafe $SUB_SLEEP "9d7815a6-7ee4-497e-8888-515a05f02364" 0   1800
        Set-Transparency 1
        $eco = Optimize-BackgroundAppsEco $true
    }
    "Movie_Web" {
        Set-AcDcSafe $SUB_PROC  "be337238-0d82-4146-a960-4f3749d470c7" 4   0
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6863" 50  85
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6864" 50  95
        Set-AcDcSafe $SUB_PROC  "75b0ae3f-bce0-45a7-8c89-c9611c25e100" 0   1800
        Set-AcDcSafe $SUB_PROC  "75b0ae3f-bce0-45a7-8c89-c9611c25e101" 0   2000
        Set-AcDcSafe $SUB_PROC  "bae08b81-2d5e-4688-ad6a-13243356654b" 4   3
        Set-AcDcSafe $SUB_MEDIA "34c7b99f-9a6d-4b3c-8dc7-b6693b78cef4" 2   2
        Set-AcDcSafe $SUB_IGPU  "3619c3f2-afb2-4afc-b0e9-e7fef372de36" 0   0
        Set-Transparency 0
        $eco = Optimize-BackgroundAppsEco $true
    }
    "UltraBattery" {
        Set-AcDcSafe $SUB_PROC  "be337238-0d82-4146-a960-4f3749d470c7" 4   0
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6863" 60  90
        Set-AcDcSafe $SUB_PROC  "36687f9e-e3a5-4dbf-b1dc-15eb381c6864" 60  98
        Set-AcDcSafe $SUB_PROC  "75b0ae3f-bce0-45a7-8c89-c9611c25e100" 0   1600
        Set-AcDcSafe $SUB_PROC  "75b0ae3f-bce0-45a7-8c89-c9611c25e101" 0   1800
        Set-AcDcSafe $SUB_PROC  "bae08b81-2d5e-4688-ad6a-13243356654b" 4   3
        Set-AcDcSafe $SUB_SLEEP "9d7815a6-7ee4-497e-8888-515a05f02364" 0   900
        Set-AcDcSafe $SUB_IGPU  "3619c3f2-afb2-4afc-b0e9-e7fef372de36" 0   0
        Set-Transparency 0
        $eco = Optimize-BackgroundAppsEco $true
    }
}

powercfg /setactive $planGuid | Out-Null
$hzMsg = if ($targetHz -gt 0) { [WinSysProfileApi]::SetHz([uint32]$targetHz) } else { "Unchanged" }
Write-Output "[+] Đã kích hoạt hồ sơ '$Profile' | Màn hình: $hzMsg (hỗ trợ: $($supportedHz -join '/')Hz) | PowerPlan: $planGuid | EcoQoS/Trim: $eco tiến trình."
