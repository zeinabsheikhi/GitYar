$ErrorActionPreference = 'Stop'
$html = Get-Content -Raw -Encoding UTF8 index.html
if (-not (Test-Path style.css)) { throw 'Missing CSS' }
if (-not $html.Contains('موجود در انبار')) { throw 'Missing stock text' }
if (-not $html.Contains('<button')) { throw 'Missing button' }
if ($html -match '(?m)^(<<<<<<<|=======|>>>>>>>)') { throw 'Merge conflict' }
Write-Output 'Card checks passed'