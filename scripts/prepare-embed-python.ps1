# Prepare the official CPython embeddable runtime and copy the backend's
# installed packages into it. This intentionally does not create or use a
# PyInstaller executable, which Windows Smart App Control can block.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$pyDir = Join-Path $root "backend\python"
$pyExe = Join-Path $pyDir "python.exe"
$version = "3.14.3"
$zipName = "python-$version-embed-amd64.zip"
$zipUrl = "https://www.python.org/ftp/python/$version/$zipName"
$zipPath = Join-Path $env:TEMP $zipName

if (-not (Test-Path $pyExe)) {
  New-Item -ItemType Directory -Force -Path $pyDir | Out-Null
  Write-Host "Downloading $zipUrl"
  curl.exe -L --fail --retry 3 -o $zipPath $zipUrl
  if ($LASTEXITCODE -ne 0) { throw "Python embeddable download failed ($LASTEXITCODE)" }
  Expand-Archive -LiteralPath $zipPath -DestinationPath $pyDir -Force
}

$pth = @"
python314.zip
.
..
Lib\site-packages
import site
"@
Set-Content -Path (Join-Path $pyDir "python314._pth") -Value $pth -Encoding ascii

$src = Join-Path $root "backend\.venv\Lib\site-packages"
$dst = Join-Path $pyDir "Lib\site-packages"
if (-not (Test-Path $src)) {
  throw "Missing $src. Create the backend venv and install requirements before packaging."
}
New-Item -ItemType Directory -Force -Path $dst | Out-Null

$skip = '^(pip|setuptools|pyinstaller|pyinstaller_hooks_contrib|altgraph|pefile|pywin32_ctypes)(-|$)|^(PyInstaller|pyinstaller_hooks_contrib|_pyinstaller_hooks_contrib|altgraph|ordlookup|win32ctypes|pkg_resources|_distutils_hack|__pycache__|pefile\.py|peutils\.py|distutils-precedence\.pth)$'
Get-ChildItem $src -Force | Where-Object { $_.Name -notmatch $skip } | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $dst $_.Name) -Recurse -Force
}
Get-ChildItem $dst -Recurse -Directory -Filter __pycache__ -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force

Write-Host "Embeddable Python ready: $pyExe"
Get-AuthenticodeSignature $pyExe | Format-List Status, SignerCertificate
