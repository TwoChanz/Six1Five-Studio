<#
.SYNOPSIS
  Creates the standard dev workspace folders and per-group git identity stubs.
.EXAMPLE
  .\init-workspace.ps1 -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
  [string]$Root = 'C:\dev',
  [string[]]$Groups = @('six1five', 'clients', 'personal', 'sandbox', '_archive', '_tools')
)

$ErrorActionPreference = 'Stop'

if ($Root -match 'OneDrive') {
  Write-Warning "Root '$Root' is inside OneDrive. Keep git repos outside synced folders."
}

foreach ($dir in @($Root) + ($Groups | ForEach-Object { Join-Path $Root $_ })) {
  if (Test-Path -LiteralPath $dir) {
    Write-Host "exists   $dir"
  } elseif ($PSCmdlet.ShouldProcess($dir, 'Create directory')) {
    New-Item -ItemType Directory -Path $dir | Out-Null
    Write-Host "created  $dir"
  }
}

# Per-group git identity: only for groups where the identity may differ.
$identityGroups = @('six1five', 'clients', 'personal')
$globalConfig = Join-Path $HOME '.gitconfig'

foreach ($group in $identityGroups) {
  $groupDir = Join-Path $Root $group
  $groupConfig = Join-Path $groupDir '.gitconfig'
  $gitdirKey = ($groupDir -replace '\\', '/').TrimEnd('/') + '/'

  if (-not (Test-Path -LiteralPath $groupConfig)) {
    if ($PSCmdlet.ShouldProcess($groupConfig, 'Create identity stub')) {
      if (-not (Test-Path -LiteralPath $groupDir)) { continue }
      Set-Content -LiteralPath $groupConfig -Encoding UTF8 -Value @(
        '# Fill in the identity to use for repos under this folder',
        '[user]',
        '    name = YOUR NAME',
        '    email = you@example.com'
      )
      Write-Host "created  $groupConfig  (edit name/email)"
    }
  }

  $include = "[includeIf `"gitdir:$gitdirKey`"]"
  $existing = if (Test-Path -LiteralPath $globalConfig) { Get-Content -LiteralPath $globalConfig -Raw } else { '' }
  if ($existing -notmatch [regex]::Escape($include)) {
    if ($PSCmdlet.ShouldProcess($globalConfig, "Add includeIf for $gitdirKey")) {
      $block = "`r`n$include`r`n    path = $(($groupConfig -replace '\\', '/'))`r`n"
      Add-Content -LiteralPath $globalConfig -Value $block -Encoding UTF8
      Write-Host "updated  $globalConfig (includeIf $gitdirKey)"
    }
  }
}

Write-Host "`nDone. Next: .\new-project.ps1 -Name <repo-name> -Group <group>"
