# Renders Fileward's PNG icons and Open Graph preview images with
# System.Drawing (Windows PowerShell 5.1). The geometry matches
# public/logo-mark.svg (64x64 design grid): a cream page under a black
# seal on a signal-red field.
#   powershell -ExecutionPolicy Bypass -File scripts/make-images.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$pub = Join-Path $root 'public'
$og = Join-Path $pub 'og'
New-Item -ItemType Directory -Force $og | Out-Null

function C([string]$hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
function B([string]$hex) { New-Object System.Drawing.SolidBrush (C $hex) }

$RED = '#c4321d'; $CREAM = '#f8f1e3'; $PAPER = '#f1e8d8'; $INK = '#1c1a17'; $SKY = '#a7c3d6'; $MUTED = '#5a5249'

# The mark's foreground (page, seal, rule) in the 64-grid.
function DrawGlyph($g) {
  $g.FillRectangle((B $CREAM), 13, 10, 28, 42)
  $g.FillEllipse((B $INK), 28, 28, 26, 26)
  $g.FillRectangle((B $INK), 13, 56, 38, 3)
}

function NewCanvas([int]$w, [int]$h) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.TextRenderingHint = 'AntiAliasGridFit'
  return @($bmp, $g)
}

function Icon([int]$size, [string]$file, [float]$glyphScale) {
  $bmp, $g = NewCanvas $size $size
  $s = $size / 64.0
  $g.ScaleTransform($s, $s)
  $g.FillRectangle((B $RED), 0, 0, 64, 64)
  $g.TranslateTransform(32, 32)
  $g.ScaleTransform($glyphScale, $glyphScale)
  $g.TranslateTransform(-32, -34)
  DrawGlyph $g
  $bmp.Save((Join-Path $pub $file), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Icon 192 'icon-192.png' 1.0
Icon 512 'icon-512.png' 1.0
Icon 512 'icon-maskable-512.png' 0.72
Icon 180 'apple-touch-icon.png' 0.85

# Open Graph images (1200x630): cream paper, the title in a serif, a red
# colour field on the right holding the mark's page and seal.
$pages = @(
  @('home', 'Private file tools', 'that never upload your files'),
  @('merge-pdf', 'Merge PDF files', 'Combine PDFs in your browser'),
  @('split-pdf', 'Split PDF', 'Extract pages or split every page'),
  @('organize-pdf', 'Reorder PDF pages', 'Drag, rotate and delete pages'),
  @('redact-pdf', 'Redact PDF for real', 'The hidden text is actually gone'),
  @('compress-image', 'Compress images', 'Fit JPG, PNG and WebP under a size'),
  @('resize-image', 'Resize and convert', 'JPG, PNG, WebP and AVIF'),
  @('heic-to-jpg', 'HEIC to JPG', 'Convert iPhone photos in batches'),
  @('remove-photo-metadata', 'Remove photo metadata', 'Strip EXIF and GPS location'),
  @('how-do-i-know', 'How do I know?', 'Verify that nothing is uploaded')
)
foreach ($p in $pages) {
  $bmp, $g = NewCanvas 1200 630
  $g.FillRectangle((B $PAPER), 0, 0, 1200, 630)
  # colour field with a large page and seal
  $g.FillRectangle((B $RED), 780, 0, 420, 630)
  $g.FillRectangle((B $CREAM), 860, 150, 170, 250)
  $g.FillEllipse((B $INK), 950, 290, 170, 170)
  $g.FillRectangle((B $SKY), 860, 500, 120, 14)
  # brand
  $state = $g.Save()
  $g.TranslateTransform(80, 70)
  $g.ScaleTransform(0.9, 0.9)
  $g.FillRectangle((B $RED), 0, 0, 64, 64)
  DrawGlyph $g
  $g.Restore($state)
  $brandFont = New-Object System.Drawing.Font 'Georgia', 40, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('Fileward', $brandFont, (B $INK), 150, 74)
  $titleFont = New-Object System.Drawing.Font 'Georgia', 78, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
  $subFont = New-Object System.Drawing.Font 'Segoe UI', 36, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
  $smallFont = New-Object System.Drawing.Font 'Segoe UI Semibold', 28, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString($p[1], $titleFont, (B $INK), (New-Object System.Drawing.RectangleF 74, 230, 690, 200))
  $g.DrawString($p[2], $subFont, (B $MUTED), 80, 420)
  $g.FillRectangle((B $INK), 80, 500, 620, 2)
  $dot = [string][char]0x00B7
  $g.DrawString("Free  $dot  No upload  $dot  Works offline", $smallFont, (B $INK), 76, 520)
  $bmp.Save((Join-Path $og "$($p[0]).png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Write-Output 'Images written.'
