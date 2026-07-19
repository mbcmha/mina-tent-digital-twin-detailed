param([string]$RepositoryName = "mina-tent-digital-twin")
$ErrorActionPreference = "Stop"
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw "Git is required." }
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw "Install GitHub CLI from https://cli.github.com" }
gh auth status
if (-not (Test-Path .git)) { git init; git branch -M main }
git add .
git commit -m "Launch Mina Tent Digital Twin"
if (-not (git remote)) { gh repo create $RepositoryName --public --source=. --remote=origin --push } else { git push -u origin main }
Write-Host "Published. In GitHub, open Settings > Pages and select GitHub Actions."
