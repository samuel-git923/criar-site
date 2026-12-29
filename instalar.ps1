# Instala a skill criar-site e os dois agentes em ~/.claude (Windows).
$ErrorActionPreference = 'Stop'
$destino = Join-Path $env:USERPROFILE '.claude'
$skill = Join-Path $destino 'skills\criar-site'
$notas = Join-Path $skill 'referencias\aprendizados.md'
# Em uma atualizacao, as anotacoes da pessoa sao mantidas.
$guardadas = $null
if (Test-Path -LiteralPath $notas) { $guardadas = [IO.File]::ReadAllBytes($notas) }
New-Item -ItemType Directory -Force -Path $skill, (Join-Path $destino 'agents') | Out-Null
Copy-Item -Path (Join-Path $PSScriptRoot 'skills\criar-site\*') -Destination $skill -Recurse -Force
Copy-Item -Path (Join-Path $PSScriptRoot 'agents\*.md') -Destination (Join-Path $destino 'agents') -Force
if ($null -ne $guardadas) { [IO.File]::WriteAllBytes($notas, $guardadas) }
Write-Host "Skill criar-site instalada em $skill"
Write-Host 'Abra uma conversa nova no Claude Code e digite /criar-site'
