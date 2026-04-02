# ============================================================
#  PPT Generator - PowerShell Setup Script
#  Prerequisites:
#    - Node.js 18+  (https://nodejs.org)
#    - gh CLI       (https://cli.github.com)  ->  gh auth login
#    - vercel CLI   ->  npm i -g vercel  ->  vercel login
# ============================================================

$ErrorActionPreference = "Stop"
$projectName = "ppt-generator"

Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "   PPT Generator - Deployment Setup" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 1: Verify prerequisites ───────────────────────────
Write-Host "[1/5] Checking prerequisites..." -ForegroundColor Yellow

$nodeMissing  = $null -eq (Get-Command node  -ErrorAction SilentlyContinue)
$ghMissing    = $null -eq (Get-Command gh    -ErrorAction SilentlyContinue)
$vercelMissing = $null -eq (Get-Command vercel -ErrorAction SilentlyContinue)

if ($nodeMissing) {
    Write-Host "  ERROR: Node.js not found. Install from https://nodejs.org" -ForegroundColor Red
    exit 1
}
if ($ghMissing) {
    Write-Host "  ERROR: gh CLI not found. Install from https://cli.github.com" -ForegroundColor Red
    Write-Host "         Then run: gh auth login" -ForegroundColor Red
    exit 1
}
if ($vercelMissing) {
    Write-Host "  WARNING: vercel CLI not found. Installing globally..." -ForegroundColor Magenta
    npm install -g vercel
}

Write-Host "  All prerequisites found." -ForegroundColor Green

# ── Step 2: Configure Gemini API Key ───────────────────────
Write-Host ""
Write-Host "[2/5] Gemini API Key setup..." -ForegroundColor Yellow

$envFile = Join-Path $PSScriptRoot ".env.local"
$currentKey = ""
if (Test-Path $envFile) {
    $currentKey = (Get-Content $envFile | Select-String "GEMINI_API_KEY=(.+)").Matches.Groups[1].Value
}

if ($currentKey -eq "" -or $currentKey -eq "your_google_ai_studio_key_here") {
    Write-Host ""
    Write-Host "  Get your free Gemini API key at:" -ForegroundColor Cyan
    Write-Host "  https://aistudio.google.com/app/apikey" -ForegroundColor Cyan
    Write-Host ""
    $apiKey = Read-Host "  Paste your GEMINI_API_KEY here"
    if ($apiKey -ne "") {
        Set-Content -Path $envFile -Value "GEMINI_API_KEY=$apiKey" -Encoding UTF8
        Write-Host "  .env.local updated." -ForegroundColor Green
    } else {
        Write-Host "  Skipped. Edit .env.local manually before running locally." -ForegroundColor Magenta
    }
} else {
    Write-Host "  GEMINI_API_KEY already set in .env.local" -ForegroundColor Green
}

# ── Step 3: Git setup ──────────────────────────────────────
Write-Host ""
Write-Host "[3/5] Setting up Git repository..." -ForegroundColor Yellow

$gitDir = Join-Path $PSScriptRoot ".git"
if (-not (Test-Path $gitDir)) {
    git -C $PSScriptRoot init
    Write-Host "  Git repository initialized." -ForegroundColor Green
} else {
    Write-Host "  Git repository already initialized." -ForegroundColor Green
}

git -C $PSScriptRoot add -A
$commitMsg = "feat: initial PPT Generator app with Gemini AI and pptxgenjs"
git -C $PSScriptRoot commit -m $commitMsg 2>&1 | Out-Null
Write-Host "  Initial commit created." -ForegroundColor Green

# ── Step 4: GitHub repository ─────────────────────────────
Write-Host ""
Write-Host "[4/5] Creating GitHub repository..." -ForegroundColor Yellow

$remoteExists = git -C $PSScriptRoot remote | Select-String "origin"
if ($remoteExists) {
    Write-Host "  Remote 'origin' already set. Pushing..." -ForegroundColor Magenta
    git -C $PSScriptRoot push -u origin main 2>&1 | Out-Null
} else {
    gh repo create $projectName --public --source=$PSScriptRoot --remote=origin --push
}

$ghUser = gh api user --jq ".login"
Write-Host "  GitHub: https://github.com/$ghUser/$projectName" -ForegroundColor Green

# ── Step 5: Vercel deployment ──────────────────────────────
Write-Host ""
Write-Host "[5/5] Deploying to Vercel..." -ForegroundColor Yellow
Write-Host ""
Write-Host "  Running: vercel (interactive)" -ForegroundColor Cyan
Write-Host "  -> Select: Link to existing project? NO" -ForegroundColor Cyan
Write-Host "  -> Project name: $projectName" -ForegroundColor Cyan
Write-Host "  -> Directory: ./" -ForegroundColor Cyan
Write-Host ""

Set-Location $PSScriptRoot
vercel

Write-Host ""
Write-Host "  Setting GEMINI_API_KEY on Vercel..." -ForegroundColor Yellow
$keyToSet = (Get-Content $envFile | Select-String "GEMINI_API_KEY=(.+)").Matches.Groups[1].Value
if ($keyToSet -and $keyToSet -ne "your_google_ai_studio_key_here") {
    echo $keyToSet | vercel env add GEMINI_API_KEY production
    echo $keyToSet | vercel env add GEMINI_API_KEY preview
    Write-Host "  GEMINI_API_KEY set on Vercel (production + preview)." -ForegroundColor Green
} else {
    Write-Host "  Skipped: Run 'vercel env add GEMINI_API_KEY production' manually." -ForegroundColor Magenta
}

Write-Host ""
Write-Host "  Deploying to production..." -ForegroundColor Yellow
vercel --prod

# ── Done ───────────────────────────────────────────────────
Write-Host ""
Write-Host "=================================================" -ForegroundColor Green
Write-Host "   Setup Complete!" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Local dev:   npm run dev" -ForegroundColor Cyan
Write-Host "  GitHub:      https://github.com/$ghUser/$projectName" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Next steps:" -ForegroundColor White
Write-Host "  1. Open .env.local and confirm your GEMINI_API_KEY" -ForegroundColor White
Write-Host "  2. Run 'npm run dev' and visit http://localhost:3000" -ForegroundColor White
Write-Host "  3. Push commits to GitHub for auto-deploy via Vercel" -ForegroundColor White
Write-Host ""
