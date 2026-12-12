@echo off
setlocal DisableDelayedExpansion
set "SPE_BAT=%~f0"
set "SPE_BAT_DIR=%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:SPE_BAT,[Text.Encoding]::UTF8); $p=[regex]::Split($t,'(?m)^:::PSBEGIN:::\r?$'); if($p.Count -lt 2){ Write-Host 'Tool file damaged.'; exit 1 }; Invoke-Expression $p[1]"
echo.
pause
exit /b
:::PSBEGIN:::
$ErrorActionPreference = 'Stop'
$OldOrigin  = 'wss://5090x.tailc3f34e.ts.net'
$NewOrigin  = 'wss://spe.tailc3f34e.ts.net'
$ConfigName = 'friend-wan.txt'
$latin1 = [Text.Encoding]::GetEncoding(28591)
try {
    Write-Host '=== SPE 連線網址更新工具 ===' -ForegroundColor Cyan
    $folder = $null
    foreach ($c in @($env:SPE_BAT_DIR, 'C:\Game\SPE')) {
        if ($c -and (Test-Path -LiteralPath (Join-Path $c $ConfigName) -PathType Leaf)) { $folder = $c; break }
    }
    if (-not $folder) {
        Add-Type -AssemblyName System.Windows.Forms
        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        $dialog.Description = '請選擇 SPE 的安裝資料夾（裡面有 Launcher.exe 和 friend-wan.txt）'
        if ($dialog.ShowDialog() -ne 'OK') { throw '已取消，沒有修改任何檔案。' }
        $folder = $dialog.SelectedPath
    }
    $folder = $folder.TrimEnd('\')
    $path = Join-Path $folder $ConfigName
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "這個資料夾找不到 $ConfigName，請確認選的是 SPE 的安裝資料夾。" }
    if (Test-Path -LiteralPath (Join-Path $folder 'friend-host.txt')) { throw '這是區網主機版的安裝，不需要更新。' }
    if ((Get-Item -LiteralPath $path).Length -gt 576) { throw '連線設定檔大小異常，沒有修改任何檔案。' }
    $running = @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($folder, [StringComparison]::OrdinalIgnoreCase) })
    if ($running.Count -gt 0) { throw '請先完全關閉 SPE 啟動器和遊戲，再重新執行這個工具。' }
    $text = [IO.File]::ReadAllText($path, $latin1)
    if ($text.Contains($NewOrigin)) { Write-Host '這個安裝已經是新的連線網址，不需要再更新。' -ForegroundColor Green; return }
    if (-not $text.Contains($OldOrigin)) { throw '連線設定不是預期的舊網址格式，沒有修改任何檔案。' }
    $backup = $path + '.bak-' + (Get-Date -Format 'yyyyMMddHHmmss')
    Copy-Item -LiteralPath $path -Destination $backup
    [IO.File]::WriteAllText($path, $text.Replace($OldOrigin, $NewOrigin), $latin1)
    $check = [IO.File]::ReadAllText($path, $latin1)
    if (-not $check.Contains($NewOrigin) -or $check.Contains($OldOrigin)) {
        Copy-Item -LiteralPath $backup -Destination $path -Force
        throw '寫入後檢查失敗，已還原成原本的設定。'
    }
    Write-Host "完成！已更新 $path" -ForegroundColor Green
    Write-Host "原本的設定已備份為 $backup"
    Write-Host '現在可以重新開啟 SPE。'
} catch {
    Write-Host ('失敗：' + $_.Exception.Message) -ForegroundColor Red
}
