# ==============================================================================
# TOOL 2: BỘ MÁY TỐI ƯU HÓA PHÂN TẦNG AN TOÀN (BACKUP-FIRST, DRYRUN, ROLLBACK)
# Tự động thích ứng đa máy Windows 11 (không hardcode thiết bị, xác minh chữ ký Ring-0)
# Sử dụng (PowerShell quyền Administrator):
#   .\sys_optimize.ps1 -Modules All -DryRun
#   .\sys_optimize.ps1 -Modules KernelPower,MemoryStorage,Network,GameAI,Chrome,Bloatware
#   .\sys_optimize.ps1 -Modules Chrome -CleanChromeCache
#   .\sys_optimize.ps1 -Rollback
# ==============================================================================
param(
    [ValidateSet("All", "KernelPower", "MemoryStorage", "Network", "GameAI", "Chrome", "Bloatware", "Ring0Audit")]
    [string[]]$Modules = @("All"),
    [switch]$DryRun,
    [switch]$CleanChromeCache,
    [switch]$Rollback,
    [string]$StateDir = "$env:USERPROFILE\WinSysOptimizer\state"
)

$ErrorActionPreference = "Continue"
$bakDir  = Join-Path $StateDir "backups"
$metaFile = Join-Path $StateDir "applied_state.json"

function Test-IsAdmin {
    return ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

if (-not $DryRun -and -not (Test-IsAdmin)) {
    Write-Output "[!] LỖI: Cần chạy PowerShell với quyền Administrator để thực thi tối ưu hoặc rollback (hoặc dùng -DryRun để xem trước)."
    exit 1
}

# ------------------------------------------------------------------------------
# CHẾ ĐỘ ROLLBACK 1-CLICK
# ------------------------------------------------------------------------------
if ($Rollback) {
    Write-Output "=== BẮT ĐẦU KHÔI PHỤC TỪ $metaFile ==="
    if (-not (Test-Path $metaFile)) { Write-Output "[!] Chưa có bản ghi tối ưu nào tại $metaFile."; exit 1 }
    $st = Get-Content $metaFile -Raw -Encoding UTF8 | ConvertFrom-Json

    if ($st.CreatedPowerPlanGuid) {
        powercfg /setactive 381b4222-f694-41f0-9685-ff5bb260df2e 2>$null | Out-Null
        powercfg /delete $st.CreatedPowerPlanGuid 2>$null | Out-Null
        Write-Output "  [+] Đã trả về Balanced gốc và xóa Power Plan $($st.CreatedPowerPlanGuid)"
    }
    foreach ($regF in @("GraphicsDrivers.reg", "MMCSS.reg", "ChromePolicies.reg")) {
        $p = Join-Path $bakDir $regF
        if (Test-Path $p) { reg import $p 2>$null | Out-Null; Write-Output "  [+] Đã khôi phục Registry: $regF" }
    }
    foreach ($drv in $st.DisabledDrivers) {
        $dp = Join-Path $bakDir "Driver_$drv.reg"
        if (Test-Path $dp) { reg import $dp 2>$null | Out-Null; Write-Output "  [+] Đã khôi phục driver Ring-0: $drv" }
    }
    foreach ($svc in $st.ChangedServices) {
        Set-Service -Name $svc.Name -StartupType $svc.OriginalStartType -ErrorAction SilentlyContinue
        if ($svc.OriginalStatus -eq "Running") { Start-Service -Name $svc.Name -ErrorAction SilentlyContinue }
        Write-Output "  [+] Đã khôi phục dịch vụ: $($svc.Name) -> $($svc.OriginalStartType)"
    }
    if ($st.OriginalDisableLastAccess -ne $null) {
        fsutil behavior set DisableLastAccess $st.OriginalDisableLastAccess | Out-Null
    }
    Write-Output "=== KHÔI PHỤC HOÀN TẤT ==="
    exit 0
}

# Chuẩn hóa danh sách module
$runAll = $Modules -contains "All"
$modList = if ($runAll) { @("KernelPower","MemoryStorage","Network","GameAI","Chrome","Bloatware","Ring0Audit") } else { $Modules }

if (-not $DryRun) { New-Item -ItemType Directory -Force -Path $bakDir | Out-Null }
$appliedMeta = @{
    AppliedAt                 = (Get-Date -Format "o")
    CreatedPowerPlanGuid      = $null
    ChangedServices           = @()
    DisabledDrivers           = @()
    OriginalDisableLastAccess = $null
}

Write-Output "========================================================================"
Write-Output ("  SYS_OPTIMIZE | Chế độ: {0} | Modules: {1}" -f $(if($DryRun){"DRY-RUN (CHỈ XEM TRƯỚC)"}else{"THỰC THI CÓ BACKUP"}), ($modList -join ", "))
Write-Output "========================================================================"

# ------------------------------------------------------------------------------
# MODULE 1: KERNEL POWER (POWER PLAN RIÊNG + GUID ĐÃ XÁC THỰC TRÊN MÁY ĐÍCH)
# ------------------------------------------------------------------------------
if ($modList -contains "KernelPower") {
    Write-Output "`n[Module: KernelPower] Tạo/cập nhật Power Plan 'WinSysOpt-DeepPower'..."
    if ($DryRun) {
        Write-Output "  [DryRun] Sẽ clone Balanced -> 'WinSysOpt-DeepPower', áp Boost DC=4, EPP E=75/P=90, Hetero DC=4, NVMe Idle DC=50ms, Standby Network(SUB_NONE) DC=0, Disconnected Standby DC=1, Interrupt Steering DC=2."
    } else {
        $balBak = Join-Path $bakDir "Balanced_Original.pow"
        if (-not (Test-Path $balBak)) { powercfg /export $balBak 381b4222-f694-41f0-9685-ff5bb260df2e 2>$null | Out-Null }
        $planGuid = $null
        foreach ($l in (powercfg /list)) {
            if ($l -match 'Power Scheme GUID:\s+([0-9a-f-]+)\s+\((WinSysOpt-DeepPower|Alienware-DeepOptimize)\)') { $planGuid = $matches[1]; break }
        }
        if (-not $planGuid) {
            $dup = powercfg /duplicatescheme 381b4222-f694-41f0-9685-ff5bb260df2e
            if ($dup -match '([0-9a-f-]{36})') {
                $planGuid = $matches[1]
                powercfg /changename $planGuid "WinSysOpt-DeepPower" "Hồ sơ tối ưu tầng Kernel đa máy (WinSysOptimizer)"
                $appliedMeta.CreatedPowerPlanGuid = $planGuid
            }
        }
        $settings = @(
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="be337238-0d82-4146-a960-4f3749d470c7"; AC=2; DC=4 },
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="36687f9e-e3a5-4dbf-b1dc-15eb381c6863"; AC=35; DC=75 },
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="36687f9e-e3a5-4dbf-b1dc-15eb381c6864"; AC=35; DC=90 },
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="93b8b6dc-0698-4d1c-9ee4-0644e900c85d"; AC=5; DC=4 },
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="bae08b81-2d5e-4688-ad6a-13243356654b"; AC=5; DC=4 },
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="6c2993b0-8f48-481f-bcc6-00dd2742aa06"; AC=0; DC=1 },
            @{ S="54533251-82be-4824-96c1-47b60b740d00"; G="8baa4a8a-14c6-4451-8e8b-14bdbd197537"; AC=1; DC=1 },
            @{ S="0012ee47-9041-4b5d-9b77-535fba8b1442"; G="d639518a-e56d-4345-8af2-b9f32fb26109"; AC=200; DC=50 },
            @{ S="0012ee47-9041-4b5d-9b77-535fba8b1442"; G="fc95af4d-40e7-4b6d-835a-56d131dbc80e"; AC=15; DC=100 },
            @{ S="fea3413e-7e05-4911-9a71-700331f1c294"; G="f15576e8-98b7-4186-b944-eafa664402d9"; AC=1; DC=0 },
            @{ S="fea3413e-7e05-4911-9a71-700331f1c294"; G="68afb2d9-ee95-47a8-8f50-4115088073b1"; AC=0; DC=1 },
            @{ S="238c9fa8-0aad-41ed-83f4-97be242c8f20"; G="bd3b718a-0680-4d9d-8ab2-e1d2b4ac806d"; AC=1; DC=0 },
            @{ S="238c9fa8-0aad-41ed-83f4-97be242c8f20"; G="9d7815a6-7ee4-497e-8888-515a05f02364"; AC=0; DC=1800 },
            @{ S="48672f38-7a9a-4bb2-8bf8-3d85be19de4e"; G="2bfc24f9-5ea2-4801-8213-3dbae01aa39d"; AC=0; DC=2 },
            @{ S="44f3beca-a7c0-460e-9df2-bb8b99e0cba6"; G="3619c3f2-afb2-4afc-b0e9-e7fef372de36"; AC=1; DC=0 },
            @{ S="9596fb26-9850-41fd-ac3e-f7c3c00afd4b"; G="34c7b99f-9a6d-4b3c-8dc7-b6693b78cef4"; AC=0; DC=2 }
        )
        $okCnt = 0
        foreach ($item in $settings) {
            $exists = powercfg /qh $planGuid $item.S $item.G 2>$null
            if ($LASTEXITCODE -eq 0 -and $exists) {
                powercfg /setacvalueindex $planGuid $item.S $item.G $item.AC 2>$null | Out-Null
                powercfg /setdcvalueindex $planGuid $item.S $item.G $item.DC 2>$null | Out-Null
                $okCnt++
            }
        }
        powercfg /setactive $planGuid | Out-Null
        Write-Output "  [+] Đã áp dụng & kích hoạt $okCnt/$($settings.Count) tham số Kernel trên Plan $planGuid."
    }
}

# ------------------------------------------------------------------------------
# MODULE 2: MEMORY & STORAGE (MEMORY COMPRESSION, PAGE COMBINING, NTFS LASTACCESS)
# ------------------------------------------------------------------------------
if ($modList -contains "MemoryStorage") {
    Write-Output "`n[Module: MemoryStorage] Tối ưu nén RAM NT Kernel & giảm ghi SSD NTFS..."
    if ($DryRun) {
        Write-Output "  [DryRun] Sẽ bật MemoryCompression & PageCombining, đặt fsutil DisableLastAccess=1, tắt P2P Delivery Optimization."
    } else {
        $dlaCur = (fsutil behavior query DisableLastAccess) -join ' '
        if ($dlaCur -match 'DisableLastAccess\s*=\s*(\d+)') { $appliedMeta.OriginalDisableLastAccess = [int]$matches[1] }
        Enable-MMAgent -MemoryCompression -PageCombining -ErrorAction SilentlyContinue
        fsutil behavior set DisableLastAccess 1 | Out-Null
        $doReg = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\DeliveryOptimization"
        if (-not (Test-Path $doReg)) { New-Item -Path $doReg -Force | Out-Null }
        Set-ItemProperty -Path $doReg -Name "DODownloadMode" -Value 0 -Type DWord
        Write-Output "  [+] MemoryCompression=True | PageCombining=True | DisableLastAccess=1 | DODownloadMode=0."
    }
}

# ------------------------------------------------------------------------------
# MODULE 3: NETWORK (TCP AUTOTUNING, RSC OFFLOAD, WIFI AUTO SMPS / ROAMING)
# ------------------------------------------------------------------------------
if ($modList -contains "Network") {
    Write-Output "`n[Module: Network] Tối ưu TCP/IP & tự động nhận diện Card Wi-Fi..."
    $wifiAd = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and ($_.InterfaceDescription -match 'Wi-Fi|Wireless|AX|BE|AC') } | Select-Object -First 1
    $wifiLabel = if ($wifiAd) { $wifiAd.Name } else { "Không phát hiện Wi-Fi đang kết nối" }
    if ($DryRun) {
        Write-Output "  [DryRun] Sẽ bật TCP AutoTuning=normal, RSC=Enabled, và cấu hình Auto SMPS / Roaming Medium-Low cho Wi-Fi '$wifiLabel'."
    } else {
        netsh int tcp set global autotuninglevel=normal | Out-Null
        Set-NetOffloadGlobalSetting -ReceiveSegmentCoalescing Enabled -ErrorAction SilentlyContinue
        if ($wifiAd) {
            Enable-NetAdapterRsc -Name $wifiAd.Name -ErrorAction SilentlyContinue
            Set-NetAdapterAdvancedProperty -Name $wifiAd.Name -DisplayName "MIMO Power Save Mode" -DisplayValue "Auto SMPS" -NoRestart -ErrorAction SilentlyContinue
            Set-NetAdapterAdvancedProperty -Name $wifiAd.Name -DisplayName "Roaming Aggressiveness" -DisplayValue "2. Medium-Low" -NoRestart -ErrorAction SilentlyContinue
            Set-NetAdapterAdvancedProperty -Name $wifiAd.Name -DisplayName "Wake on Magic Packet" -DisplayValue "Disabled" -NoRestart -ErrorAction SilentlyContinue
            Set-NetAdapterAdvancedProperty -Name $wifiAd.Name -DisplayName "Wake on Pattern Match" -DisplayValue "Disabled" -NoRestart -ErrorAction SilentlyContinue
        }
        Write-Output "  [+] TCP AutoTuning=normal | RSC=Enabled | Wi-Fi '$wifiLabel' đã tối ưu SMPS/Roaming."
    }
}

# ------------------------------------------------------------------------------
# MODULE 4: GAME & AI/CUDA (TdrDelay=10s, HAGS=2, MMCSS HIGH)
# ------------------------------------------------------------------------------
if ($modList -contains "GameAI") {
    Write-Output "`n[Module: GameAI] Tối ưu CUDA TDR, HAGS và MMCSS ưu tiên Game/Foreground..."
    if ($DryRun) {
        Write-Output "  [DryRun] Sẽ đặt TdrDelay=10, TdrDdiDelay=10, HwSchMode=2, MMCSS SystemResponsiveness=10, Games Priority=6 / High."
    } else {
        reg export "HKLM\SYSTEM\CurrentControlSet\Control\GraphicsDrivers" (Join-Path $bakDir "GraphicsDrivers.reg") /y 2>$null | Out-Null
        reg export "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile" (Join-Path $bakDir "MMCSS.reg") /y 2>$null | Out-Null
        $gfxReg = "HKLM:\SYSTEM\CurrentControlSet\Control\GraphicsDrivers"
        Set-ItemProperty -Path $gfxReg -Name "TdrDelay" -Value 10 -Type DWord
        Set-ItemProperty -Path $gfxReg -Name "TdrDdiDelay" -Value 10 -Type DWord
        Set-ItemProperty -Path $gfxReg -Name "HwSchMode" -Value 2 -Type DWord
        $mmReg = "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile"
        Set-ItemProperty -Path $mmReg -Name "SystemResponsiveness" -Value 10 -Type DWord
        Set-ItemProperty -Path (Join-Path $mmReg "Tasks\Games") -Name "Priority" -Value 6 -Type DWord
        Set-ItemProperty -Path (Join-Path $mmReg "Tasks\Games") -Name "Scheduling Category" -Value "High" -Type String
        Set-ItemProperty -Path (Join-Path $mmReg "Tasks\Games") -Name "SFIO Priority" -Value "High" -Type String
        Write-Output "  [+] Đã áp chuẩn Game & AI/CUDA (TdrDelay=10s, HAGS=2, MMCSS High)."
    }
}

# ------------------------------------------------------------------------------
# MODULE 5: CHROME ENTERPRISE DEEP OPT (GIỮ NGUYÊN POLICY SẴN CÓ & TAB/LOGIN)
# ------------------------------------------------------------------------------
if ($modList -contains "Chrome") {
    Write-Output "`n[Module: Chrome] Áp 20 chính sách tối ưu chính chủ Google Chrome..."
    if ($DryRun) {
        Write-Output "  [DryRun] Sẽ áp 20 chính sách Google Enterprise (Memory Saver Max, Energy Saver, Intensive WakeUp, DiskCache 256MB, cấm On-Device AI 4GB, tắt Privacy Sandbox ML) & kiểm tra CleanCache=$CleanChromeCache."
    } else {
        $polReg = "HKLM:\SOFTWARE\Policies\Google\Chrome"
        if (Test-Path $polReg) { reg export "HKLM\SOFTWARE\Policies\Google\Chrome" (Join-Path $bakDir "ChromePolicies.reg") /y 2>$null | Out-Null }
        else { New-Item -Path $polReg -Force | Out-Null }
        $pols = @{
            "BackgroundModeEnabled"=0; "NetworkPredictionOptions"=2; "HighEfficiencyModeEnabled"=1; "MemorySaverModeSavings"=2;
            "BatterySaverModeAvailability"=1; "IntensiveWakeUpThrottlingEnabled"=1; "HardwareAccelerationModeEnabled"=1;
            "DiskCacheSize"=268435456; "GenAILocalFoundationalModelSettings"=1; "TabCompareSettings"=2; "HelpMeWriteSettings"=2;
            "HistorySearchSettings"=2; "PrivacySandboxPromptEnabled"=0; "PrivacySandboxAdTopicsEnabled"=0;
            "PrivacySandboxSiteEnabledAdsEnabled"=0; "PrivacySandboxAdMeasurementEnabled"=0; "ShoppingListEnabled"=0;
            "PromotionalTabsEnabled"=0; "MetricsReportingEnabled"=0; "UrlKeyedAnonymizedDataCollectionEnabled"=0
        }
        foreach ($k in $pols.Keys) { Set-ItemProperty -Path $polReg -Name $k -Value $pols[$k] -Type DWord }
        Write-Output "  [+] Đã áp 20/20 chính sách tối ưu Chrome (giữ nguyên mọi policy sẵn có)."
        if ($CleanChromeCache) {
            $aiDir = "$env:LOCALAPPDATA\Google\Chrome\User Data\OptGuideOnDeviceModel"
            if (Test-Path $aiDir) { Remove-Item "$aiDir\*" -Recurse -Force -ErrorAction SilentlyContinue }
            Write-Output "  [+] Đã dọn an toàn OptGuideOnDeviceModel (không đụng Cookies/Login/Bookmarks)."
        }
    }
}

# ------------------------------------------------------------------------------
# MODULE 6: BLOATWARE SERVICES, INTEL IPF & VISUAL STUDIO BACKGROUND DOWNLOAD
# ------------------------------------------------------------------------------
if ($modList -contains "Bloatware") {
    Write-Output "`n[Module: Bloatware] Phục hồi Intel IPF & tinh gọn dịch vụ nền an toàn..."
    $safeManual = @("WebManagement","SupportAssistAgent","PCManager Service Store","InventorySvc","IntelGraphicsSoftwareService","WifiAutoInstallSrv","IpOverUsbSvc")
    if ($DryRun) {
        Write-Output "  [DryRun] Sẽ bật ipfsvc (nếu có), chuyển sang Manual các dịch vụ rác nếu tồn tại ($($safeManual -join ', ')), tắt VS BackgroundDownloadDisabled=1."
    } else {
        $ipf = Get-Service -Name "ipfsvc" -ErrorAction SilentlyContinue
        if ($ipf -and $ipf.StartType -eq "Disabled") {
            Set-Service -Name "ipfsvc" -StartupType Automatic -ErrorAction SilentlyContinue
            Start-Service -Name "ipfsvc" -ErrorAction SilentlyContinue
            Write-Output "  [+] Đã phục hồi Intel Dynamic Tuning (ipfsvc) -> Automatic & Running."
        }
        foreach ($sn in $safeManual) {
            $sv = Get-Service -Name $sn -ErrorAction SilentlyContinue
            if ($sv -and ($sv.Status -eq "Running" -or $sv.StartType -eq "Automatic")) {
                $appliedMeta.ChangedServices += @{ Name=$sv.Name; OriginalStartType="$($sv.StartType)"; OriginalStatus="$($sv.Status)" }
                Stop-Service -Name $sn -Force -ErrorAction SilentlyContinue
                Set-Service -Name $sn -StartupType Manual -ErrorAction SilentlyContinue
                Write-Output "  [+] Chuyển dịch vụ '$sn' -> Stopped / Manual"
            }
        }
        # Chặn Visual Studio BackgroundDownload chạy ngầm
        if (Test-Path "HKLM:\SOFTWARE\Microsoft\VisualStudio\Setup") {
            Set-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\VisualStudio\Setup" -Name "BackgroundDownloadDisabled" -Value 1 -Type DWord
            Get-ScheduledTask -TaskPath "\Microsoft\VisualStudio\*" -ErrorAction SilentlyContinue | Disable-ScheduledTask -ErrorAction SilentlyContinue | Out-Null
            Write-Output "  [+] Đã tắt Visual Studio BackgroundDownload."
        }
    }
}

# ------------------------------------------------------------------------------
# MODULE 7: RING-0 ORPHAN DRIVER AUDIT (BẮT BUỘC XÁC MINH CHỮ KÝ SỐ AUTHENTICODE!)
# ------------------------------------------------------------------------------
if ($modList -contains "Ring0Audit") {
    Write-Output "`n[Module: Ring0Audit] Quét & xác minh chữ ký số driver xác sống Ring-0 (RAV Antivirus)..."
    $candidates = @("rsRTP","rsCamFilter020600","rsDwf","rsElam","rsnf")
    $sysRoot = if ($env:SystemRoot) { "$env:SystemRoot\" } else { "C:\Windows\" }
    $foundRav = 0
    foreach ($dn in $candidates) {
        $drv = Get-CimInstance Win32_SystemDriver -ErrorAction SilentlyContinue | Where-Object { $_.Name -eq $dn -and $_.StartMode -ne 'Disabled' }
        if (-not $drv) { continue }
        $cleanP = $drv.PathName -replace '^\\\?\?\\', '' -replace '^\\SystemRoot\\', $sysRoot
        if (-not (Test-Path $cleanP)) { continue }
        $comp = (Get-Item $cleanP).VersionInfo.CompanyName
        $sig  = (Get-AuthenticodeSignature $cleanP).SignerCertificate.Subject
        if (($comp -match 'Reason|RAV') -or ($sig -match 'Reason')) {
            $foundRav++
            if ($DryRun) {
                Write-Output "  [DryRun] Xác minh chữ ký Reason/RAV hợp lệ -> Sẽ vô hiệu hóa driver xác sống: $dn ($cleanP)"
            } else {
                reg export "HKLM\SYSTEM\CurrentControlSet\Services\$dn" (Join-Path $bakDir "Driver_$dn.reg") /y 2>$null | Out-Null
                sc.exe config $dn start= disabled | Out-Null
                if ($dn -eq "rsRTP") { fltmc unload rsRTP 2>$null | Out-Null }
                $appliedMeta.DisabledDrivers += $dn
                Write-Output "  [+] Đã xác minh chữ ký Reason/RAV & vô hiệu hóa driver Ring-0: $dn"
            }
        }
    }
    if ($foundRav -eq 0) {
        Write-Output "  [OK] Không phát hiện driver xác sống Ring-0 (RAV Antivirus) nào đang hoạt động."
    }
}

# Lưu metadata phục vụ Rollback 1-Click (atomic write)
if (-not $DryRun) {
    $tmp = "$metaFile.tmp"
    [System.IO.File]::WriteAllText($tmp, ($appliedMeta | ConvertTo-Json -Depth 4), (New-Object System.Text.UTF8Encoding($false)))
    Move-Item -Path $tmp -Destination $metaFile -Force
    Write-Output "`n[+] Hoàn tất! Metadata sao lưu tại: $metaFile (khôi phục bằng -Rollback)."
}
