Write-Host "=== Seed Demo Data Script ===" -ForegroundColor Cyan

# 1. Read the current Firebase project from .firebaserc
$firebasercPath = Join-Path $PSScriptRoot "..\backend\.firebaserc"
if (-not (Test-Path $firebasercPath)) {
    Write-Host "[!] .firebaserc not found at $firebasercPath" -ForegroundColor Red
    Write-Host "    Run scripts/setup-firebase.ps1 first to configure your Firebase project." -ForegroundColor Yellow
    exit 1
}

try {
    $firebaserc = Get-Content $firebasercPath -Raw | ConvertFrom-Json
    $projectId = $firebaserc.projects.default
} catch {
    Write-Host "[!] Failed to parse .firebaserc. Ensure it contains valid JSON." -ForegroundColor Red
    exit 1
}

if (-not $projectId) {
    Write-Host "[!] Could not determine Firebase project from .firebaserc." -ForegroundColor Red
    exit 1
}

Write-Host "[+] Using Firebase project: $projectId" -ForegroundColor Green

# 2. Call the seedDemoData Cloud Function
Write-Host "[*] Calling firebase functions:call seedDemoData --project $projectId ..." -ForegroundColor Yellow
firebase functions:call seedDemoData --project $projectId
if ($?) {
    Write-Host "[+] seedDemoData function executed successfully." -ForegroundColor Green
} else {
    Write-Host "[!] Failed to call seedDemoData. Make sure the function is deployed." -ForegroundColor Red
    Write-Host "    Deploy functions first: cd backend && firebase deploy --only functions" -ForegroundColor Yellow
    exit 1
}

# 3. Print verification instructions
Write-Host ""
Write-Host "=== Verify Demo Data ===" -ForegroundColor Cyan
Write-Host "1. Open Firebase Console: https://console.firebase.google.com/project/$projectId/firestore"
Write-Host "2. Check the following collections for seeded data:"
Write-Host "   - users (admin + regular users)"
Write-Host "   - facilities (health facilities with load-shedding info)"
Write-Host "   - facilityStatusLogs (status change history)"
Write-Host "   - loadsheddingSchedules (scheduled outages)"
Write-Host "   - alerts (generated alerts for users)"
Write-Host "   - solarQuotes (sample solar installer quotes)"
Write-Host ""
Write-Host "To re-seed, simply run this script again." -ForegroundColor Cyan
Write-Host "Done." -ForegroundColor Cyan
