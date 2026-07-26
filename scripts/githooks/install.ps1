<#
.SYNOPSIS
    vault-forge :: instala a camada de enforcement e VERIFICA que ela ficou ativa.

.DESCRIPTION
    Contra-mecanismo do risco R03: `git clone` nao traz configuracao local, entao
    `core.hooksPath` nao e herdado e a copia nova roda sem veto nenhum — sem sintoma.
    Este script configura e RELE a configuracao (read-back). "O comando respondeu OK"
    nao e prova de nada.

.PARAMETER HooksPath
    Diretorio dos hooks, relativo a raiz do repositorio. Padrao: .githooks

.PARAMETER ImmutableZone
    Caminho da zona imutavel, relativo a raiz. Varias zonas: separe por ':'.

.PARAMETER LogFile
    Caminho do log append-only. Padrao: log.md

.PARAMETER DryRun
    Mostra o que seria feito e sai com 0. Nao escreve nada.

.EXAMPLE
    .\install.ps1 -ImmutableZone "06-Fontes-Raw" -LogFile "log.md"

.NOTES
    Exit codes: 0 = instalado e verificado | 1 = falha / read-back divergente
#>
[CmdletBinding()]
param(
    [string]$HooksPath = ".githooks",
    [string]$ImmutableZone = "",
    [string]$LogFile = "",
    [switch]$DryRun,
    [switch]$Quiet
)

$ErrorActionPreference = 'Stop'

function Say([string]$Message) { if (-not $Quiet) { Write-Host $Message } }
function Fail([string]$Message) {
    Write-Host "install.ps1: ERRO — $Message" -ForegroundColor Red
    exit 1
}

# ------------------------------------------------------------ pre-flight ----

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Fail "git nao encontrado no PATH (VETO-2)."
}

$repoRoot = & git rev-parse --show-toplevel 2>$null
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($repoRoot)) {
    Fail "nao estamos dentro de um repositorio git (VETO-2)."
}
$repoRoot = $repoRoot.Trim()
Set-Location -LiteralPath $repoRoot

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Say "vault-forge :: instalacao do enforcement"
Say "  repo........: $repoRoot"
Say "  hooksPath...: $HooksPath"

# --------------------------------------------------------------- dry-run ----

if ($DryRun) {
    Say ""
    Say "[DRY-RUN] as acoes abaixo NAO serao executadas:"
    Say "  New-Item -ItemType Directory -Force $HooksPath"
    Say "  copiar pre-commit de $scriptDir para $HooksPath/pre-commit"
    Say "  git config core.hooksPath $HooksPath"
    if ($ImmutableZone) { Say "  git config vaultforge.immutablezone $ImmutableZone" }
    if ($LogFile)       { Say "  git config vaultforge.logfile $LogFile" }
    Say "  read-back: git config --get core.hooksPath"
    exit 0
}

# --------------------------------------------------------------- install ----

$changed = $false

if (-not (Test-Path -LiteralPath $HooksPath)) {
    New-Item -ItemType Directory -Force -Path $HooksPath | Out-Null
    $changed = $true
}

$srcHook = Join-Path $scriptDir "pre-commit"
$dstHook = Join-Path $HooksPath "pre-commit"

if (Test-Path -LiteralPath $srcHook) {
    $srcFull = (Resolve-Path -LiteralPath $srcHook).Path
    $dstFull = if (Test-Path -LiteralPath $dstHook) { (Resolve-Path -LiteralPath $dstHook).Path } else { "" }
    if ($srcFull -eq $dstFull) {
        Say "  pre-commit ja esta no destino."
    } elseif ((Test-Path -LiteralPath $dstHook) -and
              ((Get-FileHash -LiteralPath $srcHook).Hash -eq (Get-FileHash -LiteralPath $dstHook).Hash)) {
        Say "  pre-commit ja instalado e identico."
    } else {
        Copy-Item -LiteralPath $srcHook -Destination $dstHook -Force
        $changed = $true
    }
} elseif (-not (Test-Path -LiteralPath $dstHook)) {
    Fail "pre-commit nao encontrado em $scriptDir nem em $HooksPath"
}

$currentHooksPath = (& git config --get core.hooksPath 2>$null)
if ($null -ne $currentHooksPath) { $currentHooksPath = $currentHooksPath.Trim() }
if ($currentHooksPath -ne $HooksPath) { $changed = $true }

& git config core.hooksPath $HooksPath
if ($LASTEXITCODE -ne 0) { Fail "falha ao configurar core.hooksPath" }

# Rastro local de execucao dos scripts (insumo do check de bypass). Nunca versionado.
$ignoreFile = ".gitignore"
$existing = if (Test-Path -LiteralPath $ignoreFile) { Get-Content -LiteralPath $ignoreFile } else { @() }
foreach ($pattern in @(".vaultforge/hook-runs.log", ".vaultforge/script-runs.log")) {
    if ($existing -notcontains $pattern) {
        Add-Content -LiteralPath $ignoreFile -Value $pattern
        Say "  .gitignore += $pattern"
        $changed = $true
    }
}

if ($ImmutableZone) {
    $cur = (& git config --get vaultforge.immutablezone 2>$null)
    if ($null -ne $cur) { $cur = $cur.Trim() }
    if ($cur -ne $ImmutableZone) { $changed = $true }
    & git config vaultforge.immutablezone $ImmutableZone
    if ($LASTEXITCODE -ne 0) { Fail "falha ao gravar vaultforge.immutablezone" }
}
if ($LogFile) {
    $cur = (& git config --get vaultforge.logfile 2>$null)
    if ($null -ne $cur) { $cur = $cur.Trim() }
    if ($cur -ne $LogFile) { $changed = $true }
    & git config vaultforge.logfile $LogFile
    if ($LASTEXITCODE -ne 0) { Fail "falha ao gravar vaultforge.logfile" }
}

# Em Windows o bit de execucao nao existe; o git usa o modo registrado no indice.
# Se o hook ja for versionado, garantimos o modo 100755.
& git update-index --chmod=+x $dstHook 2>$null | Out-Null

# -------------------------------------------------------------- read-back ---

Say ""
Say "read-back:"

$readHooksPath = (& git config --get core.hooksPath 2>$null)
if ($null -ne $readHooksPath) { $readHooksPath = $readHooksPath.Trim() }
$shown = if ([string]::IsNullOrEmpty($readHooksPath)) { "<vazio>" } else { $readHooksPath }
Say "  core.hooksPath lido de volta.: '$shown'"

if ($readHooksPath -ne $HooksPath) {
    Write-Host "install.ps1: READ-BACK FALHOU — core.hooksPath = '$shown', esperado '$HooksPath'." -ForegroundColor Red
    Write-Host "             Os hooks NAO estao ativos." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path -LiteralPath $dstHook)) {
    Write-Host "install.ps1: READ-BACK FALHOU — $dstHook nao existe." -ForegroundColor Red
    exit 1
}

$readZone = (& git config --get vaultforge.immutablezone 2>$null)
if ($null -ne $readZone) { $readZone = $readZone.Trim() }
$zoneShown = if ([string]::IsNullOrEmpty($readZone)) { "<nao configurada>" } else { $readZone }
Say "  vaultforge.immutablezone.....: '$zoneShown'"

$hasFileCfg = Test-Path -LiteralPath ".vaultforge/config"
$hasEnvCfg  = -not [string]::IsNullOrEmpty($env:VAULTFORGE_IMMUTABLE_ZONE)

if ([string]::IsNullOrEmpty($readZone) -and -not $hasFileCfg -and -not $hasEnvCfg) {
    Write-Host "install.ps1: READ-BACK FALHOU — nenhuma zona imutavel configurada." -ForegroundColor Red
    Write-Host "             O hook vai bloquear TODOS os commits ate isso ser resolvido." -ForegroundColor Red
    Write-Host "             Rode novamente com -ImmutableZone <pasta>." -ForegroundColor Red
    exit 1
}

Say ""
if (-not $changed) {
    Say "OK — nada a fazer: ja estava instalado e o read-back confere."
    exit 2
}
Say "OK — hooks instalados e verificados por leitura de retorno."
Say "     Teste adversarial obrigatorio (F5): provoque uma violacao e confirme exit 1."
exit 0
