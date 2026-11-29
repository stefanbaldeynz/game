# Draws Valinor's icon, the star of Fëanor (an eight-pointed star of gold in a ring of red flames), into app\valinor.ico at every size Windows asks for.
# build.ps1 puts it into Valinor.exe. Run it again only to change the picture:  .\make-icon.ps1 ; .\build.ps1
Add-Type -AssemblyName System.Drawing
$here = $PSScriptRoot

function Get-Flame([double]$a, [double]$r0, [double]$r1, [double]$w, [double]$c) {
  # one flame from radius r0 out to r1 along angle a, w wide at its root, curling sideways by c; as points round its edge
  $pts = New-Object System.Collections.Generic.List[System.Drawing.PointF]
  $ca = [Math]::Cos($a); $sa = [Math]::Sin($a); $n = 24
  foreach ($side in 1, -1) {
    for ($i = 0; $i -le $n; $i++) {
      $t = if ($side -eq 1) { $i / $n } else { 1 - $i / $n }
      $r = $r0 + ($r1 - $r0) * $t
      $half = $w * [Math]::Pow(1 - $t, 0.85) * [Math]::Min(1, $t * 3.5 + .45)
      $off = $c * [Math]::Sin($t * [Math]::PI * 1.6) * $t + $side * $half
      $pts.Add((New-Object System.Drawing.PointF ([float]($r * $ca - $off * $sa)), ([float]($r * $sa + $off * $ca))))
    }
  }
  return $pts.ToArray()
}
function Get-Star([double]$long, [double]$short, [double]$inner) {
  # eight points: long ones up, down and to the sides, short ones between, the notches between them at inner
  $pts = New-Object System.Collections.Generic.List[System.Drawing.PointF]
  for ($k = 0; $k -lt 16; $k++) {
    $a = $k * [Math]::PI / 8 - [Math]::PI / 2
    $r = if ($k % 2) { $inner } elseif ($k % 4 -eq 0) { $long } else { $short }
    $pts.Add((New-Object System.Drawing.PointF ([float]($r * [Math]::Cos($a))), ([float]($r * [Math]::Sin($a)))))
  }
  return $pts.ToArray()
}
function New-Emblem([int]$size) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'; $g.Clear([System.Drawing.Color]::Transparent)
  $g.TranslateTransform($size / 2, $size / 2); $s = $size / 2 * .98; $g.ScaleTransform($s, $s)
  $red = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 200, 26, 10))
  $rim = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 244, 84, 34)), ([float](3.2 / $s + .025))
  # sixteen flames: long ones behind the star's points, short ones between, all curling the same way round
  for ($k = 0; $k -lt 16; $k++) {
    $a = $k * [Math]::PI / 8 - [Math]::PI / 2
    $f = if ($k % 2) { Get-Flame $a .46 .78 .075 .09 } else { Get-Flame $a .3 1 .12 .13 }
    $g.FillPolygon($red, $f); $g.DrawPolygon($rim, $f)
  }
  $gold = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 247, 148, 29))
  $edge = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 214, 98, 14)), ([float](2 / $s + .012))
  $light = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 255, 206, 104))
  $st = Get-Star .66 .4 .16; $g.FillPolygon($gold, $st); $g.DrawPolygon($edge, $st)
  $g.FillPolygon($light, (Get-Star .5 .28 .08))
  $g.Dispose(); return $bmp
}

# an .ico of PNG pictures, one per size
$sizes = 16, 24, 32, 48, 64, 128, 256
$pngs = foreach ($z in $sizes) { $b = New-Emblem $z; $ms = New-Object System.IO.MemoryStream; $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $b.Dispose(); , $ms.ToArray() }
$out = New-Object System.IO.MemoryStream; $w = New-Object System.IO.BinaryWriter $out
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $z = $sizes[$i]; $d = if ($z -ge 256) { 0 } else { $z }
  $w.Write([byte]$d); $w.Write([byte]$d); $w.Write([byte]0); $w.Write([byte]0); $w.Write([uint16]1); $w.Write([uint16]32)
  $w.Write([uint32]$pngs[$i].Length); $w.Write([uint32]$offset); $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
[System.IO.File]::WriteAllBytes("$here\valinor.ico", $out.ToArray())
"Drew $here\valinor.ico"
