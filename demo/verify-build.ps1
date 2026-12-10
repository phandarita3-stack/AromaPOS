# PowerShell script to verify the build before deploying to Render
Write-Host "🔍 Verifying build for Render deployment..." -ForegroundColor Cyan

# Check if Docker is installed
Write-Host "`n1. Checking Docker installation..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "   ✓ Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Docker not found. Please install Docker Desktop." -ForegroundColor Red
    exit 1
}

# Check if Dockerfile exists
Write-Host "`n2. Checking Dockerfile..." -ForegroundColor Yellow
if (Test-Path "Dockerfile") {
    Write-Host "   ✓ Dockerfile found" -ForegroundColor Green
} else {
    Write-Host "   ✗ Dockerfile not found" -ForegroundColor Red
    exit 1
}

# Check if pom.xml exists
Write-Host "`n3. Checking pom.xml..." -ForegroundColor Yellow
if (Test-Path "pom.xml") {
    Write-Host "   ✓ pom.xml found" -ForegroundColor Green
} else {
    Write-Host "   ✗ pom.xml not found" -ForegroundColor Red
    exit 1
}

# Check if render.yaml exists
Write-Host "`n4. Checking render.yaml..." -ForegroundColor Yellow
if (Test-Path "render.yaml") {
    Write-Host "   ✓ render.yaml found" -ForegroundColor Green
} else {
    Write-Host "   ⚠ render.yaml not found in demo directory" -ForegroundColor Yellow
    Write-Host "   Note: render.yaml should be in the root of your repository" -ForegroundColor Yellow
}

# Try to build Docker image
Write-Host "`n5. Building Docker image (this may take a few minutes)..." -ForegroundColor Yellow
Write-Host "   Building with tag: coffee-pos-test" -ForegroundColor Cyan

try {
    docker build -t coffee-pos-test . 2>&1 | Write-Host
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ Docker build successful!" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Docker build failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "   ✗ Docker build error: $_" -ForegroundColor Red
    exit 1
}

# Check if image was created
Write-Host "`n6. Verifying Docker image..." -ForegroundColor Yellow
$image = docker images coffee-pos-test -q
if ($image) {
    Write-Host "   ✓ Docker image created successfully" -ForegroundColor Green
    
    # Get image size
    $imageInfo = docker images coffee-pos-test --format "{{.Size}}"
    Write-Host "   Image size: $imageInfo" -ForegroundColor Cyan
} else {
    Write-Host "   ✗ Docker image not found" -ForegroundColor Red
    exit 1
}

# Success summary
Write-Host "`n✅ Build verification complete!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Push your code to Git repository" -ForegroundColor White
Write-Host "2. Connect repository to Render" -ForegroundColor White
Write-Host "3. Deploy using Blueprint (render.yaml)" -ForegroundColor White
Write-Host "4. Add secret environment variables in Render dashboard" -ForegroundColor White
Write-Host "`nOptional: Test locally with:" -ForegroundColor Cyan
Write-Host "docker run -p 8080:8080 coffee-pos-test" -ForegroundColor Yellow

Write-Host "`n📚 Read RENDER_DEPLOYMENT.md for detailed instructions" -ForegroundColor Cyan
