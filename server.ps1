$ErrorActionPreference = "Stop"
$root = (Resolve-Path $PSScriptRoot).Path
$prefix = "http://localhost:8085/"

$mimeTypes = @{
  ".html"  = "text/html; charset=utf-8"
  ".css"   = "text/css; charset=utf-8"
  ".js"    = "application/javascript; charset=utf-8"
  ".json"  = "application/json; charset=utf-8"
  ".png"   = "image/png"
  ".jpg"   = "image/jpeg"
  ".jpeg"  = "image/jpeg"
  ".webp"  = "image/webp"
  ".gif"   = "image/gif"
  ".svg"   = "image/svg+xml"
  ".woff2" = "font/woff2"
  ".woff"  = "font/woff"
  ".otf"   = "font/otf"
  ".ttf"   = "font/ttf"
  ".ico"   = "image/x-icon"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Output "Serving $root on $prefix"

try {
  while ($listener.IsListening) {
    $ctx = $null
    try {
      $ctx = $listener.GetContext()
      $relPath = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = "index.html" }
      $relPath = $relPath -replace '/', '\'

      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $root $relPath))
      if (-not $fullPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
        $ctx.Response.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        continue
      }

      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $ctx.Response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      if ($ext -in @(".html", ".css", ".js", ".json")) {
        $ctx.Response.Headers.Add("Cache-Control", "no-store")
      } else {
        $ctx.Response.Headers.Add("Cache-Control", "public, max-age=300")
      }
      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {
      # Abaikan koneksi browser yang dibatalkan agar server tetap berjalan
    } finally {
      if ($null -ne $ctx) {
        try { $ctx.Response.Close() } catch {}
      }
    }
  }
} finally {
  $listener.Stop()
}
