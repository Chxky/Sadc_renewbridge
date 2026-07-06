param(
    [string]$ProjectId
)

Write-Host "=== Firebase Setup Script ===" -ForegroundColor Cyan

# 1. Check if firebase-tools is installed
$firebaseInstalled = $null -ne (Get-Command "firebase" -ErrorAction SilentlyContinue)
if (-not $firebaseInstalled) {
    Write-Host "[!] firebase-tools is not installed." -ForegroundColor Yellow
    $installChoice = Read-Host "Would you like to install it globally via npm? (y/n)"
    if ($installChoice -eq "y") {
        npm install -g firebase-tools
        if ($?) {
            Write-Host "[+] firebase-tools installed successfully." -ForegroundColor Green
        } else {
            Write-Host "[!] Failed to install firebase-tools. Please install it manually: npm install -g firebase-tools" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "[!] firebase-tools is required. Install it manually: npm install -g firebase-tools" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "[+] firebase-tools is installed." -ForegroundColor Green
}

# 2. Get Firebase project ID
if (-not $ProjectId) {
    $ProjectId = Read-Host "Enter your Firebase project ID"
}

if (-not $ProjectId) {
    Write-Host "[!] Project ID cannot be empty." -ForegroundColor Red
    exit 1
}

# 3. Create / overwrite .firebaserc
$firebasercPath = Join-Path $PSScriptRoot "..\backend\.firebaserc"
$firebasercContent = @"
{
  "projects": {
    "default": "$ProjectId"
  }
}
"@
Set-Content -Path $firebasercPath -Value $firebasercContent -NoNewline
Write-Host "[+] Created $firebasercPath with project: $ProjectId" -ForegroundColor Green

# 4. Generate .env file for the admin dashboard
$envDir = Join-Path $PSScriptRoot "..\admin-dashboard"
if (-not (Test-Path $envDir)) {
    New-Item -ItemType Directory -Path $envDir -Force | Out-Null
}

$envPath = Join-Path $envDir ".env"
$envContent = @"
# Firebase
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=$ProjectId.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=$ProjectId
VITE_FIREBASE_STORAGE_BUCKET=$ProjectId.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Backend API URL (Cloud Functions)
VITE_API_BASE_URL=https://us-central1-$ProjectId.cloudfunctions.net/api
"@
Set-Content -Path $envPath -Value $envContent -NoNewline
Write-Host "[+] Created $envPath with placeholder values for project: $ProjectId" -ForegroundColor Green

# 5. Print next steps
Write-Host ""
Write-Host "=== Next Steps ===" -ForegroundColor Cyan
Write-Host "1. Create or select a Firebase project at https://console.firebase.google.com"
Write-Host "2. Enable Authentication (Email/Password and Phone providers recommended)"
Write-Host "3. Enable Firestore Database (start in test mode, then update security rules)"
Write-Host "4. (Optional) Enable Storage for file uploads"
Write-Host "5. Deploy Firestore indexes:     cd backend && firebase deploy --only firestore:indexes"
Write-Host "6. Deploy Firestore rules:       cd backend && firebase deploy --only firestore:rules"
Write-Host "7. Deploy Cloud Functions:       cd backend && firebase deploy --only functions"
Write-Host "8. Update the admin-dashboard .env with your actual Firebase config values from Project Settings > General > Your apps > Web app"
Write-Host ""
Write-Host "Done." -ForegroundColor Cyan
