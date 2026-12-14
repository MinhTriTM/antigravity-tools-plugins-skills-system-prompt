<#
.SYNOPSIS
    Áp dụng lại toàn bộ gói Việt hóa Antigravity (System Prompts, Plugin Manifests, Rules, UI/i18n, Locale) lên máy cục bộ.
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\scripts\restore-vi-localization.ps1
#>
param(
    [string]$GeminiHome = "$env:USERPROFILE\.gemini",
    [string]$UserHome   = "$env:USERPROFILE"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$PluginsDir = Join-Path $GeminiHome "config\plugins"
$PluginDataDir = Join-Path $GeminiHome "antigravity-cli\plugin_data"

Write-Host "=== ÁP DỤNG GÓI VIỆT HÓA ANTIGRAVITY ===" -ForegroundColor Cyan

# 1. System Prompts
if (Test-Path "$RepoRoot\system-prompts\GEMINI.md") {
    Copy-Item "$RepoRoot\system-prompts\GEMINI.md" "$GeminiHome\GEMINI.md" -Force
    Write-Host "[OK] Đã cập nhật GEMINI.md" -ForegroundColor Green
}
if (Test-Path "$RepoRoot\system-prompts\AGENTS.md") {
    Copy-Item "$RepoRoot\system-prompts\AGENTS.md" "$UserHome\AGENTS.md" -Force
    Write-Host "[OK] Đã cập nhật AGENTS.md" -ForegroundColor Green
}

# 2. Helper sao chép theo cấu trúc tương đối
function Copy-RelativeTree {
    param([string]$SourceRoot, [string]$TargetRoot, [string]$Label)
    if (-not (Test-Path $SourceRoot)) { return }
    $count = 0
    Get-ChildItem $SourceRoot -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($SourceRoot.Length).TrimStart('\')
        $dst = Join-Path $TargetRoot $rel
        $dstDir = Split-Path -Parent $dst
        if (Test-Path $dstDir) {
            Copy-Item $_.FullName $dst -Force
            $count++
        }
    }
    Write-Host "[OK] Đã áp dụng $count tệp $Label" -ForegroundColor Green
}

Copy-RelativeTree "$RepoRoot\localization-vi\plugin-manifests" $PluginsDir "plugin.json"
Copy-RelativeTree "$RepoRoot\localization-vi\plugin-rules"     $PluginsDir "rules/*.md"
Copy-RelativeTree "$RepoRoot\localization-vi\plugin-ui-i18n"   $PluginsDir "UI/i18n sidecar"
Copy-RelativeTree "$RepoRoot\localization-vi\plugin-data"      $PluginDataDir "cấu hình locale (plugin_data)"

Write-Host "`nHoàn tất! Hãy khởi động lại phiên Antigravity để nạp đầy đủ ngôn ngữ Tiếng Việt." -ForegroundColor Yellow
