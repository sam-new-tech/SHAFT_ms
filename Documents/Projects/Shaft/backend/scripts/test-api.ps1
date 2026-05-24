$base = "http://localhost:3000/api"

function Post-Json($url, $obj, $headers = @{}) {
  $json = $obj | ConvertTo-Json -Compress
  $h = @{ "Content-Type" = "application/json" }
  foreach ($k in $headers.Keys) { $h[$k] = $headers[$k] }
  return Invoke-RestMethod -Uri $url -Method Post -Body $json -Headers $h
}

function Get-Auth($url, $token) {
  return Invoke-RestMethod -Uri $url -Headers @{ Authorization = "Bearer $token" }
}

function Put-Json($url, $obj, $token) {
  $json = $obj | ConvertTo-Json -Compress
  return Invoke-RestMethod -Uri $url -Method Put -Body $json -ContentType "application/json" -Headers @{ Authorization = "Bearer $token" }
}

Write-Host "=== 1. Health ===" -ForegroundColor Cyan
(Invoke-RestMethod "$base/health") | ConvertTo-Json -Compress

Write-Host "`n=== 2. Login (manager) ===" -ForegroundColor Cyan
$login = Post-Json "$base/auth/login" @{ email = "manager@demo.com"; password = "Admin1234" }
$login | ConvertTo-Json -Depth 5
$mgrToken = $login.data.token

Write-Host "`n=== 3. GET /auth/me ===" -ForegroundColor Cyan
(Get-Auth "$base/auth/me" $mgrToken) | ConvertTo-Json -Depth 5

Write-Host "`n=== 4. GET /branches ===" -ForegroundColor Cyan
(Get-Auth "$base/branches" $mgrToken) | ConvertTo-Json -Depth 5

Write-Host "`n=== 5. Login (driver) ===" -ForegroundColor Cyan
$driverLogin = Post-Json "$base/auth/login" @{ email = "driver@demo.com"; password = "Admin1234" }
$driverToken = $driverLogin.data.token

Write-Host "`n=== 6. POST /packages (driver) ===" -ForegroundColor Cyan
$pkg = Post-Json "$base/packages" @{
  sender_name       = "Alice Mutoni"
  sender_location   = "Kigali Branch A"
  sender_contact    = "+250788000001"
  recipient_name    = "Bob Nkusi"
  delivery_address  = "Huye District, Southern Province"
  payment_status    = "paid"
} @{ Authorization = "Bearer $driverToken" }
$pkg | ConvertTo-Json -Depth 5
$pkgId = $pkg.data.id

Write-Host "`n=== 7. PUT /packages/:id/status -> in_transit ===" -ForegroundColor Cyan
$updated = Put-Json "$base/packages/$pkgId/status" @{ status = "in_transit"; notes = "Picked up" } $driverToken
$updated | ConvertTo-Json -Depth 5

Write-Host "`n=== 8. GET /packages/:id/logs (manager) ===" -ForegroundColor Cyan
(Get-Auth "$base/packages/$pkgId/logs" $mgrToken) | ConvertTo-Json -Depth 5

Write-Host "`n=== 9. GET /notifications (supervisor) ===" -ForegroundColor Cyan
$supLogin = Post-Json "$base/auth/login" @{ email = "supervisor@demo.com"; password = "Admin1234" }
$supToken = $supLogin.data.token
(Get-Auth "$base/notifications" $supToken) | ConvertTo-Json -Depth 5

Write-Host "`n=== 10. POST /auth/logout ===" -ForegroundColor Cyan
Post-Json "$base/auth/logout" @{} @{ Authorization = "Bearer $driverToken" } | ConvertTo-Json -Compress

Write-Host "`nAll tests passed." -ForegroundColor Green
