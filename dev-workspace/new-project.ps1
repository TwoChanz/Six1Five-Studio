<#
.SYNOPSIS
  Creates a new project folder with baseline files and an initial git repo.
.EXAMPLE
  .\new-project.ps1 -Name radio-skills-trainer -Group six1five -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[a-z0-9]+(-[a-z0-9]+)*$')]
  [string]$Name,

  [ValidateSet('six1five', 'clients', 'personal', 'sandbox')]
  [string]$Group = 'sandbox',

  [string]$Root = 'C:\dev',
  [string]$NodeVersion = '22'
)

$ErrorActionPreference = 'Stop'
$project = Join-Path (Join-Path $Root $Group) $Name

if (Test-Path -LiteralPath $project) {
  throw "Project folder already exists: $project (refusing to overwrite)"
}

$files = [ordered]@{
  'README.md'      = "# $Name`r`n`r`n## What it is`r`n`r`n## Run`r`n`r`n## Test`r`n"
  '.gitignore'     = "node_modules`r`ndist`r`ncoverage`r`n.env`r`n.env.*`r`n!.env.example`r`n*.log`r`n.DS_Store`r`n"
  '.gitattributes' = "* text=auto eol=lf`r`n"
  '.editorconfig'  = "root = true`r`n`r`n[*]`r`nindent_style = space`r`nindent_size = 2`r`nend_of_line = lf`r`ncharset = utf-8`r`ninsert_final_newline = true`r`ntrim_trailing_whitespace = true`r`n"
  '.nvmrc'         = "$NodeVersion`r`n"
  '.env.example'   = "# Copy to .env (never commit .env). Document every variable here.`r`n"
  'docs\.gitkeep'  = ''
}

if ($PSCmdlet.ShouldProcess($project, 'Create project with baseline files and git init')) {
  New-Item -ItemType Directory -Path $project | Out-Null
  foreach ($rel in $files.Keys) {
    $path = Join-Path $project $rel
    $dir = Split-Path -Parent $path
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
    Set-Content -LiteralPath $path -Value $files[$rel] -Encoding UTF8 -NoNewline
  }
  Push-Location $project
  try {
    git init -b main | Out-Null
    git add -A
    git commit -m 'chore: initial project baseline' | Out-Null
  } finally {
    Pop-Location
  }
  Write-Host "created  $project"
  Write-Host 'Next: create a private GitHub repo and `git remote add origin <url>; git push -u origin main`.'
}
