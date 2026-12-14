# ==============================================================================
# TOOL 1: ĐỌC & CHẤM ĐIỂM SỨC KHỎE HỆ THỐNG WINDOWS 11 (7 TẦNG, 0-100 ĐIỂM)
# Chế độ: 100% Read-Only | KHÔNG đánh thức dGPU | Không hardcode phần cứng
# Sử dụng:
#   .\sys_audit.ps1
#   .\sys_audit.ps1 -ExportMarkdown ".\audit.md" -ExportJson ".\audit.json"
# ==============================================================================
param(
    [string]$ExportMarkdown = "",
    [string]$ExportJson = ""
)

$ErrorActionPreference = "SilentlyContinue"
$startTime = Get-Date
$findings  = [System.Collections.ArrayList]::new()

function Add-Finding {
    param(
        [ValidateSet("CRITICAL", "HIGH", "MEDIUM", "INFO")] [string]$Severity,
        [string]$Layer,
        [string]$Issue,
        [string]$Action
    )
    [void]$findings.Add([PSCustomObject]@{
        Severity = $Severity
        Layer    = $Layer
        Issue    = $Issue
        Action   = $Action
    })
}

function Get-DeviceDState {
    param([string]$InstanceId)
    if (-not $InstanceId) { return -1 }
    $pd = (Get-PnpDeviceProperty -InstanceId $InstanceId -KeyName 'DEVPKEY_Device_PowerData').Data
    if ($pd -and $pd.Length -ge 8) { return [int]$pd[4] }
    return -1
}

function Get-PowerCfgAcDc {
    param([string]$SubGuid, [string]$SettingGuid)
    $q = powercfg /qh SCHEME_CURRENT $SubGuid $SettingGuid 2>$null
    $acM = $q | Select-String "Current AC Power Setting Index:\s+(0x[0-9a-f]+)"
    $dcM = $q | Select-String "Current DC Power Setting Index:\s+(0x[0-9a-f]+)"
    return @{
        AC = if ($acM) { [Convert]::ToInt32($acM.Matches[0].Groups[1].Value, 16) } else { $null }
        DC = if ($dcM) { [Convert]::ToInt32($dcM.Matches[0].Groups[1].Value, 16) } else { $null }
    }
}

# ------------------------------------------------------------------------------
# THU THẬP THÔNG TIN CƠ BẢN
# ------------------------------------------------------------------------------
$cs   = Get-CimInstance Win32_ComputerSystem
$bios = Get-CimInstance Win32_BIOS
$os   = Get-CimInstance Win32_OperatingSystem
$cpu  = Get-CimInstance Win32_Processor | Select-Object -First 1
$ramTotGB  = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
$ramUsedGB = [math]::Round(($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / 1MB, 2)
$uptimeHrs = [math]::Round(((Get-Date) - $os.LastBootUpTime).TotalHours, 2)

# ------------------------------------------------------------------------------
# TẦNG 1: PIN, NHIỆT ĐỘ SSD & PHẦN CỨNG LƯU TRỮ (15 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL1 = 15
$batObj = Get-CimInstance Win32_Battery | Select-Object -First 1
$batWmi = Get-CimInstance -Namespace root\wmi -Class BatteryStatus | Select-Object -First 1
$batStatic = Get-CimInstance -Namespace root\wmi -Class BatteryStaticData | Select-Object -First 1
$batFull   = Get-CimInstance -Namespace root\wmi -Class BatteryFullChargedCapacity | Select-Object -First 1
$batCycle  = Get-CimInstance -Namespace root\wmi -Class BatteryCycleCount | Select-Object -First 1

$batInfo = [PSCustomObject]@{
    HasBattery = ($null -ne $batObj)
    PowerMode  = if ($batWmi -and -not $batWmi.PowerOnline) { "DC (Pin)" } else { "AC (Sạc)" }
    ChargePct  = if ($batObj) { $batObj.EstimatedChargeRemaining } else { $null }
    DischargeW = if ($batWmi) { [math]::Round($batWmi.DischargeRate / 1000, 2) } else { 0 }
    HealthPct  = $null
    CycleCount = if ($batCycle) { $batCycle.CycleCount } else { $null }
}
$designCap = if ($batStatic -and $batStatic.DesignedCapacity -gt 0) { $batStatic.DesignedCapacity } elseif ($batObj -and $batObj.DesignCapacity -gt 0) { $batObj.DesignCapacity } else { 0 }
$fullCap   = if ($batFull -and $batFull.FullChargedCapacity -gt 0) { $batFull.FullChargedCapacity } else { 0 }
# Fallback chuẩn ACPI Kernel (powercfg /batteryreport /xml) khi WMI BatteryStaticData bị rỗng trên một số máy OEM/Build 26300
if ($batObj -and ($designCap -le 0 -or $fullCap -le 0)) {
    $tmpBatXml = Join-Path $env:TEMP ("winsysopt_bat_{0}.xml" -f $PID)
    powercfg /batteryreport /xml /output $tmpBatXml 2>$null | Out-Null
    if (Test-Path $tmpBatXml) {
        try {
            [xml]$bxml = Get-Content $tmpBatXml -Raw -Encoding UTF8
            $bnode = $bxml.BatteryReport.Batteries.Battery | Select-Object -First 1
            if ($bnode) {
                if ($designCap -le 0 -and [int]$bnode.DesignCapacity -gt 0) { $designCap = [int]$bnode.DesignCapacity }
                if ($fullCap -le 0 -and [int]$bnode.FullChargeCapacity -gt 0) { $fullCap = [int]$bnode.FullChargeCapacity }
                if ($null -eq $batInfo.CycleCount -and [int]$bnode.CycleCount -gt 0) { $batInfo.CycleCount = [int]$bnode.CycleCount }
            }
        } catch {}
        Remove-Item $tmpBatXml -Force -ErrorAction SilentlyContinue
    }
}
if ($designCap -gt 0 -and $fullCap -gt 0) {
    $batInfo.HealthPct = [math]::Round(($fullCap / $designCap) * 100, 1)
    if ($batInfo.HealthPct -lt 65) {
        $scoreL1 -= 4
        Add-Finding "HIGH" "Tầng 1 (Pin)" "Pin đã chai $([math]::Round(100 - $batInfo.HealthPct,1))% (còn $($batInfo.HealthPct)%, $($batInfo.CycleCount) chu kỳ)." "Đặt giới hạn sạc BIOS 50%-80% (hoặc Primarily AC Use) ngay để chặn chai pin."
    } elseif ($batInfo.HealthPct -lt 80) {
        $scoreL1 -= 2
        Add-Finding "MEDIUM" "Tầng 1 (Pin)" "Sức khỏe pin còn $($batInfo.HealthPct)%." "Khuyến nghị bật Charge Limit 80% trong BIOS/OEM."
    }
}
if ($batInfo.PowerMode -eq "DC (Pin)" -and $batInfo.DischargeW -gt 22) {
    $scoreL1 -= 4
    Add-Finding "CRITICAL" "Tầng 1 (Pin)" "Công suất xả hiện tại rất cao ($($batInfo.DischargeW) W trên pin)." "Kiểm tra dGPU D3cold, tiến trình ăn CPU nền và bật hồ sơ tiết kiệm pin."
}

$disksInfo = @()
Get-PhysicalDisk | ForEach-Object {
    $rel = $_ | Get-StorageReliabilityCounter
    $t = if ($rel -and $rel.Temperature -gt 0) { $rel.Temperature } else { $null }
    $disksInfo += [PSCustomObject]@{ Model = $_.FriendlyName; TempC = $t; TempMaxC = $rel.TemperatureMax }
    if ($t -and $t -ge 65) {
        $scoreL1 -= 4
        Add-Finding "HIGH" "Tầng 1 (SSD)" "SSD '$($_.FriendlyName)' đang nóng $($t)°C." "Giảm ghi nền (MemoryCompression, DisableLastAccess, dọn dung lượng trống >20%)."
    } elseif ($t -and $t -ge 55) {
        $scoreL1 -= 2
        Add-Finding "MEDIUM" "Tầng 1 (SSD)" "SSD '$($_.FriendlyName)' hơi ấm ($($t)°C)." "Theo dõi tải ghi nền và thông gió."
    }
}
$volsInfo = @()
Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | ForEach-Object {
    if ($_.Size -le 0) { return }
    $freePct = [math]::Round(($_.FreeSpace / $_.Size) * 100, 1)
    $freeGB  = [math]::Round($_.FreeSpace / 1GB, 2)
    $volsInfo += [PSCustomObject]@{ Drive = $_.DeviceID; FreeGB = $freeGB; FreePct = $freePct }
    if ($freePct -lt 12) {
        $scoreL1 -= 3
        Add-Finding "HIGH" "Tầng 1 (SSD)" "Phân vùng $($_.DeviceID) chỉ còn trống $freeGB GB ($freePct%) -> tăng mạnh WAF mòn SSD." "Giải phóng dung lượng trống tối thiểu 15-20% trên phân vùng $($_.DeviceID)."
    }
}
$scoreL1 = [Math]::Max(0, $scoreL1)

# ------------------------------------------------------------------------------
# TẦNG 2: ĐỒ HỌA HYBRID, dGPU D3COLD & DIRECTX/CUDA (20 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL2 = 20
$dgpu = Get-PnpDevice -Class Display -Status OK | Where-Object { $_.InstanceId -match 'VEN_10DE|VEN_1002' -and $_.FriendlyName -notmatch 'Radeon\(TM\) Graphics' } | Select-Object -First 1
$dgpuState = if ($dgpu) { Get-DeviceDState $dgpu.InstanceId } else { -1 }
$dgpuLabel = switch ($dgpuState) { 1 {"D0 (Active)"} 4 {"D3 (Sleeping/0W)"} default {"N/A"} }

$nvPollers = @()
if ($dgpu -and $dgpu.InstanceId -match 'VEN_10DE') {
    Get-Process | ForEach-Object {
        $p = $_
        try {
            $mods = $p.Modules | Where-Object { $_.ModuleName -match 'nvml|nvcuda' }
            if ($mods) { $nvPollers += "$($p.ProcessName)(PID:$($p.Id))" }
        } catch {}
    }
    if ($batInfo.PowerMode -eq "DC (Pin)" -and $dgpuState -eq 1) {
        $scoreL2 -= 8
        Add-Finding "CRITICAL" "Tầng 2 (dGPU)" "dGPU '$($dgpu.FriendlyName)' đang thức D0 trên pin. Tiến trình nạp NVML/CUDA: $($nvPollers -join ', ')." "Cắt tiến trình polling NVML nền khi chạy pin (Event ID 105) và kiểm tra đồng bộ Display Driver + NPCF."
    } elseif ($nvPollers.Count -gt 0 -and $batInfo.PowerMode -eq "DC (Pin)") {
        $scoreL2 -= 3
        Add-Finding "MEDIUM" "Tầng 2 (dGPU)" "Phát hiện tiến trình nạp NVML/CUDA trên pin: $($nvPollers -join ', ')." "Đảm bảo không có app giám sát nền polling GPU liên tục."
    }
}
$gfxReg = Get-ItemProperty "HKLM:\SYSTEM\CurrentControlSet\Control\GraphicsDrivers"
$hags   = $gfxReg.HwSchMode
$tdr    = $gfxReg.TdrDelay
if ($dgpu -and (-not $tdr -or $tdr -lt 8)) {
    $scoreL2 -= 2
    Add-Finding "MEDIUM" "Tầng 2 (CUDA/GPU)" "TdrDelay đang mặc định (2s), dễ crash driver khi chạy AI/CUDA nặng." "Đặt TdrDelay=10s và TdrDdiDelay=10s trong module GameAI."
}
$scoreL2 = [Math]::Max(0, $scoreL2)

# ------------------------------------------------------------------------------
# TẦNG 3: NHÂN WINDOWS, CPU PPM, INTERRUPT STEERING & RAM (20 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL3 = 20
$activeSchemeLine = (powercfg /getactivescheme) -join ' '
$SUB_PROC = "54533251-82be-4824-96c1-47b60b740d00"
$SUB_INT  = "48672f38-7a9a-4bb2-8bf8-3d85be19de4e"
$boostVal  = Get-PowerCfgAcDc $SUB_PROC "be337238-0d82-4146-a960-4f3749d470c7"
$heteroVal = Get-PowerCfgAcDc $SUB_PROC "93b8b6dc-0698-4d1c-9ee4-0644e900c85d"
$intVal    = Get-PowerCfgAcDc $SUB_INT  "2bfc24f9-5ea2-4801-8213-3dbae01aa39d"

if ($boostVal.DC -eq 2) {
    $scoreL3 -= 4
    Add-Finding "HIGH" "Tầng 3 (CPU PPM)" "Boost Mode trên pin (DC) đang để Aggressive (2) -> nhảy Vcore gây đốt pin & nóng máy." "Chuyển Boost DC sang Efficient Aggressive (4) hoặc Disabled (0) qua module KernelPower."
}
if ($null -ne $heteroVal.DC -and $heteroVal.DC -notin @(3,4)) {
    $scoreL3 -= 2
    Add-Finding "MEDIUM" "Tầng 3 (CPU Hybrid)" "Heterogeneous Scheduling trên DC đang là $($heteroVal.DC) thay vì Prefer Efficient (4)." "Đặt Hetero Scheduling DC = 4 để ưu tiên E-cores."
}
if ($null -ne $intVal.DC -and $intVal.DC -eq 0) {
    $scoreL3 -= 2
    Add-Finding "MEDIUM" "Tầng 3 (Interrupt)" "Interrupt Steering Mode trên DC đang để Default (0)." "Đặt DC = 2 (Any unparked processor with time delay) để giữ P-cores ngủ sâu."
}

$mm = Get-MMAgent
$pf = Get-CimInstance Win32_PageFileUsage | Select-Object -First 1
if (-not $mm.MemoryCompression) {
    $scoreL3 -= 5
    Add-Finding "HIGH" "Tầng 3 (RAM)" "MemoryCompression đang TẮT trên máy $ramTotGB GB RAM -> tăng mạnh swap ra SSD." "Bật Enable-MMAgent -MemoryCompression -PageCombining qua module MemoryStorage."
}

$cSamp = @((Get-Counter -Counter '\Processor Information(_Total)\% Processor Time','\Processor Information(_Total)\Processor Frequency','\Processor Information(_Total)\% C3 Time').CounterSamples)
$cpuPct  = if ($cSamp.Count -ge 1) { [math]::Round($cSamp[0].CookedValue, 1) } else { 0 }
$cpuFreq = if ($cSamp.Count -ge 2) { [math]::Round($cSamp[1].CookedValue, 0) } else { 0 }
$c3Pct   = if ($cSamp.Count -ge 3) { [math]::Round($cSamp[2].CookedValue, 1) } else { 0 }
$sysP1 = Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object { $_.IDProcess -eq 4 } | Select-Object -First 1
Start-Sleep -Milliseconds 250
$sysP2 = Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object { $_.IDProcess -eq 4 } | Select-Object -First 1
$sysCpuPct = if ($sysP1 -and $sysP2 -and $cpu.NumberOfLogicalProcessors -gt 0) {
    [math]::Round((($sysP1.PercentProcessorTime + $sysP2.PercentProcessorTime) / 2.0) / $cpu.NumberOfLogicalProcessors, 2)
} else { 0 }
if ($sysCpuPct -ge 5.0) {
    $scoreL3 -= 4
    Add-Finding "HIGH" "Tầng 3 (Ring-0)" "Tiến trình nhân System (PID 4) đang chiếm $sysCpuPct% CPU (nghi vòng lặp driver Ring-0)." "Chạy 'powercfg /energy /duration 5' kiểm tra module .sys (vd nvlddmkm.sys) bên trong System PID 4."
}
$scoreL3 = [Math]::Max(0, $scoreL3)

# ------------------------------------------------------------------------------
# TẦNG 4: LƯU TRỮ NVMe, MINIFILTERS RING-0 & BYPASSIO (15 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL4 = 15
$sysDrive = if ($env:SystemDrive) { $env:SystemDrive } else { "C:" }
$dlaStr  = (fsutil behavior query DisableLastAccess) -join ' '
$dlaOk   = ($dlaStr -match 'DisableLastAccess\s*=\s*(1|3)')
$bypStr  = (fsutil bypassio state $sysDrive) -join ' | '
$bypOk   = ($bypStr -match 'currently supported')

if (-not $dlaOk) {
    $scoreL4 -= 4
    Add-Finding "HIGH" "Tầng 4 (NTFS)" "NTFS DisableLastAccess chưa tắt (mỗi lần đọc file đều phát sinh ghi metadata xuống SSD)." "Chạy 'fsutil behavior set DisableLastAccess 1' qua module MemoryStorage."
}
if (-not $bypOk) {
    $scoreL4 -= 6
    $blkDrv = if ($bypStr -match 'Driver:\s*([^\|\r\n]+)') { $matches[1].Trim() } else { "Unknown" }
    Add-Finding "CRITICAL" "Tầng 4 (BypassIO)" "Windows 11 BypassIO / DirectStorage bị CHẶN trên ổ C: bởi minifilter '$blkDrv'." "Xác minh chữ ký số driver '$blkDrv'; nếu là driver xác sống AV cũ thì vô hiệu hóa qua module Ring0Audit."
}
$orphanRav = @(Get-CimInstance Win32_SystemDriver | Where-Object { $_.Name -in @('rsRTP','rsCamFilter020600','rsDwf','rsElam','rsnf') -and $_.StartMode -ne 'Disabled' })
if ($orphanRav.Count -gt 0) {
    $scoreL4 -= 5
    Add-Finding "HIGH" "Tầng 4 (Ring-0)" "Phát hiện $($orphanRav.Count) driver xác sống Ring-0 của RAV Antivirus vẫn chưa tắt: $($orphanRav.Name -join ', ')." "Chạy module Ring0Audit để xác minh chữ ký số và vô hiệu hóa."
}
$scoreL4 = [Math]::Max(0, $scoreL4)

# ------------------------------------------------------------------------------
# TẦNG 5: MẠNG KERNEL & MODERN STANDBY S0ix (10 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL5 = 10
$tcpSet = Get-NetTCPSetting -SettingName Internet
$offSet = Get-NetOffloadGlobalSetting
$wifiAd = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and ($_.InterfaceDescription -match 'Wi-Fi|Wireless|AX|BE|AC') } | Select-Object -First 1
$smpsVal = "N/A"; $roamVal = "N/A"
if ($wifiAd) {
    $smpsVal = (Get-NetAdapterAdvancedProperty -Name $wifiAd.Name -DisplayName "MIMO Power Save Mode").DisplayValue
    $roamVal = (Get-NetAdapterAdvancedProperty -Name $wifiAd.Name -DisplayName "Roaming Aggressiveness").DisplayValue
    if ($smpsVal -eq "No SMPS") {
        $scoreL5 -= 2
        Add-Finding "MEDIUM" "Tầng 5 (Wi-Fi)" "Card Wi-Fi '$($wifiAd.Name)' đang tắt MIMO Power Save (No SMPS)." "Đổi sang Auto SMPS qua module Network."
    }
}
if ($tcpSet.AutoTuningLevelLocal -eq "Disabled") {
    $scoreL5 -= 3
    Add-Finding "HIGH" "Tầng 5 (TCP/IP)" "TCP AutoTuningLevelLocal đang bị Disabled -> bóp băng thông & kéo dài thời gian phát sóng Wi-Fi." "Bật 'netsh int tcp set global autotuninglevel=normal' qua module Network."
}
if ($offSet.ReceiveSegmentCoalescing -eq "Disabled") {
    $scoreL5 -= 2
    Add-Finding "MEDIUM" "Tầng 5 (Network)" "ReceiveSegmentCoalescing (RSC) đang Disabled -> tăng ngắt IRQ mạng lên CPU." "Bật RSC qua module Network."
}
$SUB_NONE = "fea3413e-7e05-4911-9a71-700331f1c294"
$stNet = Get-PowerCfgAcDc $SUB_NONE "f15576e8-98b7-4186-b944-eafa664402d9"
if ($null -ne $stNet.DC -and $stNet.DC -ne 0) {
    $scoreL5 -= 3
    Add-Finding "HIGH" "Tầng 5 (Standby)" "Modern Standby vẫn mở mạng trên pin (Standby Network DC=$($stNet.DC)) -> dễ gây nóng balo & tụt pin." "Đặt SUB_NONE f15576e8-... DC=0 và Disconnected Standby DC=1 qua module KernelPower."
}
$scoreL5 = [Math]::Max(0, $scoreL5)

# ------------------------------------------------------------------------------
# TẦNG 6: DỊCH VỤ NỀN, CHROME & ỨNG DỤNG (10 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL6 = 10
$ipf = Get-Service -Name "ipfsvc"
if ($ipf -and $ipf.Status -ne "Running") {
    $scoreL6 -= 3
    Add-Finding "HIGH" "Tầng 6 (Intel IPF)" "Dịch vụ Intel Dynamic Tuning (ipfsvc) đang $($ipf.Status)/$($ipf.StartType)." "Khôi phục ipfsvc sang Automatic & Running qua module Bloatware."
}
$bloatRunning = @(Get-Service -Name "WebManagement","SupportAssistAgent","PCManager Service Store","WifiAutoInstallSrv","IpOverUsbSvc","McAfee WebAdvisor" | Where-Object { $_.Status -eq 'Running' })
if ($bloatRunning.Count -gt 0) {
    $scoreL6 -= [Math]::Min(4, $bloatRunning.Count * 2)
    Add-Finding "MEDIUM" "Tầng 6 (Dịch vụ)" "Còn $($bloatRunning.Count) dịch vụ nền không cần thiết đang chạy: $($bloatRunning.Name -join ', ')." "Chuyển sang Manual & dừng qua module Bloatware."
}
$vsBg = Get-Process -Name "BackgroundDownload"
if ($vsBg) {
    $scoreL6 -= 1
    Add-Finding "MEDIUM" "Tầng 6 (VS Update)" "Visual Studio BackgroundDownload.exe đang chạy ngầm." "Đặt BackgroundDownloadDisabled=1 và tắt Scheduled Task."
}
$chromeUd = "$env:LOCALAPPDATA\Google\Chrome\User Data"
$chromeAiMb = 0
$chromePolCnt = 0
if (Test-Path "HKLM:\SOFTWARE\Policies\Google\Chrome") {
    $chromePolCnt = ((Get-ItemProperty "HKLM:\SOFTWARE\Policies\Google\Chrome").PSObject.Properties | Where-Object { $_.Name -notmatch '^PS' }).Count
}
if (Test-Path (Join-Path $chromeUd "OptGuideOnDeviceModel")) {
    $chromeAiMb = [math]::Round(((Get-ChildItem (Join-Path $chromeUd "OptGuideOnDeviceModel") -Recurse -File | Measure-Object Length -Sum).Sum / 1MB), 1)
    if ($chromeAiMb -gt 500) {
        $scoreL6 -= 2
        Add-Finding "MEDIUM" "Tầng 6 (Chrome)" "Chrome đang lưu mô hình AI cục bộ OptGuideOnDeviceModel nặng $chromeAiMb MB." "Chạy module Chrome (-CleanChromeCache) để khóa GenAILocalFoundationalModelSettings=1 và dọn an toàn."
    }
}
$scoreL6 = [Math]::Max(0, $scoreL6)

# ------------------------------------------------------------------------------
# TẦNG 7: ĐỘ ỔN ĐỊNH, EVENT LOG & TERMINAL RENDERER (10 ĐIỂM)
# ------------------------------------------------------------------------------
$scoreL7 = 10
$since24h = (Get-Date).AddHours(-24)
$sysErrs = @(Get-WinEvent -FilterHashtable @{LogName='System'; Level=1,2; StartTime=$since24h} -MaxEvents 200)
if ($sysErrs.Count -gt 50) {
    $scoreL7 -= 4
    Add-Finding "HIGH" "Tầng 7 (EventLog)" "Có $($sysErrs.Count) lỗi Critical/Error trong System Log 24h qua." "Kiểm tra bão lỗi Event Log để ngăn CPU/Disk tiêu thụ vô ích."
} elseif ($sysErrs.Count -gt 15) {
    $scoreL7 -= 2
    Add-Finding "MEDIUM" "Tầng 7 (EventLog)" "Có $($sysErrs.Count) lỗi Error trong System Log 24h qua." "Rà soát các provider gây lỗi lặp."
}
$wtCfg = "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState\settings.json"
if (Test-Path $wtCfg) {
    $wtRaw = Get-Content $wtCfg -Raw -Encoding UTF8
    if ($wtRaw -match '"rendering\.software"\s*:\s*true') {
        $scoreL7 -= 4
        Add-Finding "CRITICAL" "Tầng 7 (Terminal)" "Windows Terminal đang bật 'rendering.software: true' (WARP CPU rasterizer đốt 30-60% CPU!)." "Đổi ngay sang 'rendering.software: false' để dùng tăng tốc phần cứng iGPU."
    }
}
$errDevs = @(Get-CimInstance Win32_PnPEntity | Where-Object { $_.ConfigManagerErrorCode -ne 0 })
if ($errDevs.Count -gt 3) {
    $scoreL7 -= 2
    Add-Finding "MEDIUM" "Tầng 7 (DeviceMgr)" "Có $($errDevs.Count) thiết bị đang báo lỗi trong Device Manager." "Kiểm tra gỡ thiết bị ảo cũ không còn phần mềm."
}
$scoreL7 = [Math]::Max(0, $scoreL7)

# ------------------------------------------------------------------------------
# TỔNG HỢP ĐIỂM SỐ & XẾP HẠNG (0 - 100)
# ------------------------------------------------------------------------------
$totalScore = $scoreL1 + $scoreL2 + $scoreL3 + $scoreL4 + $scoreL5 + $scoreL6 + $scoreL7
$grade = if ($totalScore -ge 90) { "S (Xuất sắc - Tối ưu tầng sâu)" }
    elseif ($totalScore -ge 80)  { "A (Rất tốt)" }
    elseif ($totalScore -ge 65)  { "B (Khá - Còn dư địa tối ưu)" }
    elseif ($totalScore -ge 50)  { "C (Trung bình - Nên tối ưu ngay)" }
    else                         { "D (Kém - Đang hao pin/tài nguyên nặng)" }

$reportObj = [PSCustomObject]@{
    Timestamp   = $startTime.ToString("o")
    Host        = [PSCustomObject]@{ Model="$($cs.Manufacturer) $($cs.Model)"; BIOS=$bios.SMBIOSBIOSVersion; OS="$($os.Caption) (Build $($os.BuildNumber))"; CPU=$cpu.Name; RAM_GB=$ramTotGB; RAM_Used_GB=$ramUsedGB; Uptime_Hours=$uptimeHrs }
    TotalScore  = $totalScore
    Grade       = $grade
    LayerScores = [PSCustomObject]@{
        L1_Battery_Hardware   = "$scoreL1/15"
        L2_GPU_D3cold_CUDA    = "$scoreL2/20"
        L3_Kernel_CPU_RAM     = "$scoreL3/20"
        L4_Storage_BypassIO   = "$scoreL4/15"
        L5_Network_Standby    = "$scoreL5/10"
        L6_Services_Chrome    = "$scoreL6/10"
        L7_Stability_Terminal = "$scoreL7/10"
    }
    Metrics = [PSCustomObject]@{
        Battery            = $batInfo
        Disks              = $disksInfo
        Volumes            = $volsInfo
        dGPU               = if ($dgpu) { "$($dgpu.FriendlyName) => $dgpuLabel" } else { "None" }
        HAGS_TdrDelay      = "HwSchMode=$hags | TdrDelay=${tdr}s"
        CPU_Live           = "Load=$cpuPct% | Freq=${cpuFreq}MHz | C3=$c3Pct% | SystemPID4=$sysCpuPct%"
        RAM_Swap           = "Used=$ramUsedGB/$ramTotGB GB | PagefileUsed=$($pf.CurrentUsage)/$($pf.AllocatedBaseSize) MB | MemComp=$($mm.MemoryCompression) | PageComb=$($mm.PageCombining)"
        BypassIO_NTFS      = "BypassIO=$bypOk | DisableLastAccess_OK=$dlaOk"
        Network            = "AutoTuning=$($tcpSet.AutoTuningLevelLocal) | RSC=$($offSet.ReceiveSegmentCoalescing) | WiFi_SMPS=$smpsVal | Roaming=$roamVal"
        Chrome             = "Policies=$chromePolCnt | OnDeviceAI_MB=$chromeAiMb"
        SystemErrors_24h   = $sysErrs.Count
        DeviceMgrErrors    = $errDevs.Count
    }
    Findings = $findings
}

# In kết quả trực quan ra Console
Write-Output "========================================================================"
Write-Output "  WIN-SYSTEM-OPTIMIZER: BÁO CÁO ĐỌC & ĐÁNH GIÁ SỨC KHỎE HỆ THỐNG (7 TẦNG)"
Write-Output "========================================================================"
Write-Output "Thiết bị  : $($reportObj.Host.Model) | BIOS $($reportObj.Host.BIOS) | Build $($os.BuildNumber)"
Write-Output "Phần cứng : $($reportObj.Host.CPU) | RAM $ramUsedGB/$ramTotGB GB | Uptime ${uptimeHrs}h"
Write-Output "TỔNG ĐIỂM : $totalScore / 100  ==>  XẾP HẠNG: $grade"
Write-Output "------------------------------------------------------------------------"
$healthStr = if ($null -ne $batInfo.HealthPct) { "$($batInfo.HealthPct)%" } else { "N/A" }
$chargeStr = if ($null -ne $batInfo.ChargePct) { "$($batInfo.ChargePct)%" } else { "N/A" }
Write-Output ("  [T1] Pin & Nhiệt độ SSD     : {0,6}  | {1} ({2}, {3}W, Health={4})" -f "$scoreL1/15", $batInfo.PowerMode, $chargeStr, $batInfo.DischargeW, $healthStr)
Write-Output ("  [T2] dGPU D3cold & CUDA     : {0,6}  | {1} | HAGS={2}, Tdr={3}s" -f "$scoreL2/20", $reportObj.Metrics.dGPU, $hags, $tdr)
Write-Output ("  [T3] Kernel CPU/PPM & RAM   : {0,6}  | {1} | PagefileUsed=$($pf.CurrentUsage)MB | MemComp=$($mm.MemoryCompression)" -f "$scoreL3/20", $reportObj.Metrics.CPU_Live)
Write-Output ("  [T4] NVMe BypassIO & Ring-0 : {0,6}  | BypassIO=$bypOk | DisableLastAccessOK=$dlaOk" -f "$scoreL4/15")
Write-Output ("  [T5] Mạng Kernel & Standby  : {0,6}  | AutoTuning=$($tcpSet.AutoTuningLevelLocal) | RSC=$($offSet.ReceiveSegmentCoalescing) | SMPS=$smpsVal" -f "$scoreL5/10")
Write-Output ("  [T6] Dịch vụ & Chrome       : {0,6}  | ChromePolicies=$chromePolCnt | OnDeviceAI=${chromeAiMb}MB | BloatRunning=$($bloatRunning.Count)" -f "$scoreL6/10")
Write-Output ("  [T7] Ổn định & Terminal     : {0,6}  | SystemErrors24h=$($sysErrs.Count) | DevMgrErrors=$($errDevs.Count)" -f "$scoreL7/10")
Write-Output "------------------------------------------------------------------------"
if ($findings.Count -eq 0) {
    Write-Output "  [OK] Không phát hiện nút thắt nghiêm trọng nào — Hệ thống đạt trạng thái tối ưu!"
} else {
    Write-Output "DANH SÁCH PHÁT HIỆN & KHUYẾN NGHỊ ($($findings.Count) mục):"
    $findings | Sort-Object @{E={switch($_.Severity){"CRITICAL"{0}"HIGH"{1}"MEDIUM"{2}default{3}}}} | ForEach-Object {
        Write-Output "  [$($_.Severity)] ($($_.Layer)) $($_.Issue)"
        Write-Output "      -> Khuyến nghị: $($_.Action)"
    }
}
Write-Output "========================================================================"

# Xuất JSON an toàn (atomic write) nếu có yêu cầu
if ($ExportJson) {
    $parent = Split-Path $ExportJson -Parent
    if ($parent -and -not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
    $tmpJ = "$ExportJson.tmp"
    [System.IO.File]::WriteAllText($tmpJ, ($reportObj | ConvertTo-Json -Depth 5), (New-Object System.Text.UTF8Encoding($false)))
    Move-Item -Path $tmpJ -Destination $ExportJson -Force
    Write-Output "[+] Đã xuất báo cáo JSON: $ExportJson"
}

# Xuất Markdown an toàn (atomic write) nếu có yêu cầu
if ($ExportMarkdown) {
    $parent = Split-Path $ExportMarkdown -Parent
    if ($parent -and -not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
    $bt = [char]96
    $cpuLiveCell = $reportObj.Metrics.CPU_Live.Replace(' | ', ', ')
    $dgpuCell    = $reportObj.Metrics.dGPU.Replace('|', '/')
    $diskSummary = ($disksInfo | ForEach-Object { "$($_.Model): $(if($_.TempC){"$($_.TempC)°C"}else{'N/A'})" }) -join '; '
    $md = @()
    $md += "# Báo Cáo Đánh Giá Sức Khỏe Hệ Thống Windows 11 (7 Tầng)"
    $md += ""
    $md += "- **Thời điểm**: $($startTime.ToString('yyyy-MM-dd HH:mm:ss'))"
    $md += "- **Thiết bị**: $($reportObj.Host.Model) | BIOS ${bt}$($reportObj.Host.BIOS)${bt} | $($reportObj.Host.OS)"
    $md += "- **Phần cứng**: $($reportObj.Host.CPU) | RAM ${bt}$ramUsedGB / $ramTotGB GB${bt} | Uptime ${bt}${uptimeHrs}h${bt}"
    $md += "- **TỔNG ĐIỂM**: **${bt}$totalScore / 100${bt}** — **$grade**"
    $md += ""
    $md += "## 1. Bảng Điểm Chi Tiết 7 Tầng"
    $md += "| Tầng | Điểm | Chỉ số đo thực tế |"
    $md += "| :--- | :---: | :--- |"
    $md += "| T1. Pin & Nhiệt độ SSD | **$scoreL1/15** | $($batInfo.PowerMode), $chargeStr, Xả $($batInfo.DischargeW)W, Sức khỏe $healthStr; SSD: $diskSummary |"
    $md += "| T2. dGPU D3cold & CUDA | **$scoreL2/20** | $dgpuCell; HwSchMode=$hags, TdrDelay=${tdr}s |"
    $md += "| T3. Kernel CPU/PPM & RAM | **$scoreL3/20** | $cpuLiveCell; PagefileUsed=$($pf.CurrentUsage)MB; MemComp=$($mm.MemoryCompression) |"
    $md += "| T4. NVMe BypassIO & Ring-0 | **$scoreL4/15** | BypassIO=$bypOk; DisableLastAccessOK=$dlaOk |"
    $md += "| T5. Mạng Kernel & Standby | **$scoreL5/10** | AutoTuning=$($tcpSet.AutoTuningLevelLocal); RSC=$($offSet.ReceiveSegmentCoalescing); SMPS=$smpsVal |"
    $md += "| T6. Dịch vụ & Chrome | **$scoreL6/10** | ChromePolicies=$chromePolCnt; OnDeviceAI=${chromeAiMb}MB; BloatRunning=$($bloatRunning.Count) |"
    $md += "| T7. Ổn định & Terminal | **$scoreL7/10** | Errors24h=$($sysErrs.Count); DevMgrErrors=$($errDevs.Count) |"
    $md += ""
    $md += "## 2. Phát Hiện & Khuyến Nghị Hành Động"
    if ($findings.Count -eq 0) {
        $md += "- Hệ thống đang ở trạng thái rất sạch và tối ưu."
    } else {
        foreach ($f in ($findings | Sort-Object @{E={switch($_.Severity){"CRITICAL"{0}"HIGH"{1}"MEDIUM"{2}default{3}}}})) {
            $md += "- **[${bt}$($f.Severity)${bt}] $($f.Layer)**: $($f.Issue) — *Khuyến nghị*: $($f.Action)"
        }
    }
    $tmpM = "$ExportMarkdown.tmp"
    [System.IO.File]::WriteAllText($tmpM, ($md -join "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
    Move-Item -Path $tmpM -Destination $ExportMarkdown -Force
    Write-Output "[+] Đã xuất báo cáo Markdown: $ExportMarkdown"
}
