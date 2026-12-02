# ========================================================
# BAR AURA - 輕量本機與手機 Wi-Fi HTTP 伺服器
# 無需安裝 Node.js 或 Python，原生 Windows PowerShell 即可運行
# ========================================================

param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Continue"

# 取得目前資料夾
$BaseDir = $PSScriptRoot
if (-not $BaseDir) {
    $BaseDir = (Get-Location).Path
}

# 取得本機區網 IPv4
$LocalIP = "127.0.0.1"
try {
    $ipLines = ipconfig | Select-String -Pattern "IPv4.*:\s*([0-9\.]+)"
    foreach ($line in $ipLines) {
        if ($line.Matches.Groups[1].Value -and $line.Matches.Groups[1].Value -notlike "127.*") {
            $LocalIP = $line.Matches.Groups[1].Value.Trim()
            break
        }
    }
} catch {
    $LocalIP = "10.125.93.248"
}

# MIME 字典
$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".gif"  = "image/gif"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".mp3"  = "audio/mpeg"
    ".wav"  = "audio/wav"
    ".txt"  = "text/plain; charset=utf-8"
}

# 建立 TCP 伺服器綁定 0.0.0.0
$listener = $null
try {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
    $listener.Start()
} catch {
    Write-Host "無法在通訊埠 $Port 啟動伺服器: $_" -ForegroundColor Red
    Write-Host "請嘗試更改通訊埠或確認是否有其他程式佔用。"
    exit 1
}

Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  ✦ BAR AURA 調酒心理測驗 - 手機連線伺服器已啟動 ✦" -ForegroundColor Yellow
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  💻 本機電腦網址 : http://localhost:$Port" -ForegroundColor Green
Write-Host "  📱 手機掃碼網址 : http://$LocalIP`:$Port" -ForegroundColor Magenta
Write-Host "----------------------------------------------------------------" -ForegroundColor DarkGray
Write-Host "  [連線小提示]" -ForegroundColor Yellow
Write-Host "  1. 請確保手機與這台電腦連接在『同一個 Wi-Fi 網路』或『手機個人熱點』。"
Write-Host "  2. 用手機相機掃描網頁首頁右下角的 QR Code，即可直接在手機上完整體驗 BAR AURA！"
Write-Host "  3. 按 Ctrl + C 可隨時停止伺服器。"
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "伺服器待命中，連線日誌：" -ForegroundColor Gray

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::UTF8)

        $requestLine = $reader.ReadLine()
        if ([string]::IsNullOrWhiteSpace($requestLine)) {
            $client.Close()
            continue
        }

        # 讀取剩餘標頭直到空行
        while ($true) {
            $h = $reader.ReadLine()
            if ([string]::IsNullOrEmpty($h)) { break }
        }

        # 解析 GET /path HTTP/1.1
        $parts = $requestLine.Split(" ")
        $method = $parts[0]
        $rawPath = if ($parts.Length -gt 1) { $parts[1] } else { "/" }

        # 移除查詢字串與 Hash
        $cleanPath = $rawPath.Split("?")[0].Split("#")[0]
        $cleanPath = [System.Uri]::UnescapeDataString($cleanPath)

        if ($cleanPath -eq "/" -or [string]::IsNullOrWhiteSpace($cleanPath)) {
            $cleanPath = "/index.html"
        }

        # 組合實體檔案路徑
        $relativeFile = $cleanPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
        $filePath = [System.IO.Path]::Combine($BaseDir, $relativeFile)

        $timestamp = (Get-Date).ToString("HH:mm:ss")

        if (Test-Path -Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $len = $bytes.Length

            $header = "HTTP/1.1 200 OK`r`n" +
                      "Content-Type: $mime`r`n" +
                      "Content-Length: $len`r`n" +
                      "Connection: close`r`n" +
                      "Access-Control-Allow-Origin: *`r`n" +
                      "Cache-Control: no-cache`r`n`r`n"
            $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)

            $stream.Write($headerBytes, 0, $headerBytes.Length)
            $stream.Write($bytes, 0, $bytes.Length)
            $stream.Flush()
            Write-Host "[$timestamp] 200 OK - $cleanPath ($([math]::Round($len/1024, 1)) KB)" -ForegroundColor DarkGreen
        } else {
            $notFoundBody = "<html><body><h1>404 Not Found</h1><p>BAR AURA file not found: $cleanPath</p></body></html>"
            $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($notFoundBody)
            $header = "HTTP/1.1 404 Not Found`r`n" +
                      "Content-Type: text/html; charset=utf-8`r`n" +
                      "Content-Length: $($bodyBytes.Length)`r`n" +
                      "Connection: close`r`n`r`n"
            $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
            $stream.Write($headerBytes, 0, $headerBytes.Length)
            $stream.Write($bodyBytes, 0, $bodyBytes.Length)
            $stream.Flush()
            Write-Host "[$timestamp] 404 Not Found - $cleanPath" -ForegroundColor DarkYellow
        }

        $client.Close()
    }
} finally {
    if ($listener) {
        $listener.Stop()
        Write-Host "伺服器已關閉。" -ForegroundColor Yellow
    }
}
