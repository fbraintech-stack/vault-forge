<#
.SYNOPSIS
    vault-forge :: gera um resumo periodico a partir do log append-only do vault.

.DESCRIPTION
    Le o log cronologico do vault, filtra as entradas dentro da janela de dias
    pedida, agrupa por tipo de operacao e grava um resumo em markdown.

    CORRECAO DE BUG (versao generalizada):
      A versao original capturava o tipo da entrada com o padrao  (\w+).
      Em .NET, \w NAO casa hifen. Entradas com tipo composto — 'migracao-zona',
      'bypass-VETO-3', 'schema-evolution', 'auto-commit' — falhavam em SILENCIO,
      de duas maneiras conforme o que viesse depois do hifen:
        - se o resto da linha nao casasse, a entrada inteira era DESCARTADA e
          jamais aparecia no resumo;
        - se casasse, o tipo era TRUNCADO ('migracao-zona' -> 'migracao') e a
          agregacao por tipo passava a contar categorias que nao existem.
      Em nenhum dos dois casos havia mensagem de erro: o relatorio simplesmente
      mentia, e justo sobre as operacoes mais criticas (migracao e bypass sao
      exatamente as que tem tipo composto).
      O padrao correto e  ([\w-]+).

    Formato de entrada esperado no log (uma linha por operacao):
      ## [YYYY-MM-DD] <tipo> | <titulo> | <detalhe opcional>

    Nada aqui e especifico de um vault: caminhos, janela e formato vem por
    parametro ou de .vaultforge/config.

.PARAMETER VaultPath
    Raiz do vault. Padrao: diretorio atual.

.PARAMETER Days
    Tamanho da janela em dias, contados a partir de -EndDate. Padrao: 7.

.PARAMETER EndDate
    Data final da janela (yyyy-MM-dd). Padrao: hoje. Informe para tornar a
    execucao deterministica (util em teste de idempotencia).

.PARAMETER LogFile
    Caminho do log, relativo ao vault. Padrao: config LOG_FILE ou 'log.md'.

.PARAMETER OutFile
    Arquivo de saida. Padrao: '<VaultPath>/07-Diario/resumo-<inicio>_a_<fim>.md'
    ou o diretorio definido em SUMMARY_DIR.

.PARAMETER DryRun
    Nao escreve nada. Imprime o resumo que seria gravado. Saida deterministica:
    nao contem relogio, portanto duas execucoes seguidas produzem bytes iguais.

.EXAMPLE
    .\Gerar-Resumo-Semana.ps1 -VaultPath "C:\vaults\meu-vault" -Days 7

.EXAMPLE
    .\Gerar-Resumo-Semana.ps1 -VaultPath . -DryRun -EndDate 2026-07-26

.NOTES
    Exit codes:
      0  resumo gerado (ou impresso em -DryRun)
      1  falha (log ausente, saida nao gravavel, parametro invalido)
      2  nada a fazer (nenhuma entrada na janela)
#>
[CmdletBinding()]
param(
    [string]$VaultPath = ".",
    [int]$Days = 7,
    [string]$EndDate = "",
    [string]$LogFile = "",
    [string]$OutFile = "",
    [switch]$DryRun,
    [switch]$Quiet
)

$ErrorActionPreference = 'Stop'

function Say([string]$m) { if (-not $Quiet) { Write-Host $m } }
function Fail([string]$m) {
    Write-Host "Gerar-Resumo-Semana: ERRO — $m" -ForegroundColor Red
    exit 1
}

if ($Days -lt 1) { Fail "-Days precisa ser >= 1 (recebido: $Days)." }
if (-not (Test-Path -LiteralPath $VaultPath)) { Fail "VaultPath inexistente: $VaultPath" }

$vaultRoot = (Resolve-Path -LiteralPath $VaultPath).Path

# ------------------------------------------------------------ configuracao --

$configFile = Join-Path $vaultRoot ".vaultforge/config"
$cfg = @{}
if (Test-Path -LiteralPath $configFile) {
    foreach ($line in Get-Content -LiteralPath $configFile) {
        if ($line -match '^\s*([A-Z_]+)\s*=\s*(.*?)\s*$') { $cfg[$Matches[1]] = $Matches[2] }
    }
}
function Cfg([string]$Key, [string]$Default) {
    if ($cfg.ContainsKey($Key) -and $cfg[$Key]) { return $cfg[$Key] }
    return $Default
}

if (-not $LogFile) { $LogFile = Cfg 'LOG_FILE' 'log.md' }
$logPath = Join-Path $vaultRoot $LogFile
if (-not (Test-Path -LiteralPath $logPath)) { Fail "log nao encontrado: $logPath" }

$summaryDir = Cfg 'SUMMARY_DIR' '07-Diario'
$runLogPath = Join-Path $vaultRoot ".vaultforge/script-runs.log"

# ------------------------------------------------------------------ janela --

if ($EndDate) {
    try { $end = [datetime]::ParseExact($EndDate, 'yyyy-MM-dd', $null) }
    catch { Fail "-EndDate invalido: '$EndDate'. Use yyyy-MM-dd." }
} else {
    $end = (Get-Date).Date
}
$start = $end.AddDays(-($Days - 1))

$startS = $start.ToString('yyyy-MM-dd')
$endS   = $end.ToString('yyyy-MM-dd')

# ------------------------------------------------------------------ parse ---
#
# BUG CORRIGIDO AQUI: ([\w-]+) no lugar de (\w+).
# '\w' nao inclui '-', entao tipos compostos eram truncados sem aviso.
#
$entryPattern = '^\#\#\s*\[(\d{4}-\d{2}-\d{2})\]\s*([\w-]+)\s*\|\s*(.*)$'

$entries = @()
$lineNo = 0
foreach ($line in (Get-Content -LiteralPath $logPath -Encoding UTF8)) {
    $lineNo++
    $m = [regex]::Match($line, $entryPattern)
    if (-not $m.Success) { continue }

    $dateStr = $m.Groups[1].Value
    try { $d = [datetime]::ParseExact($dateStr, 'yyyy-MM-dd', $null) } catch { continue }
    if ($d -lt $start -or $d -gt $end) { continue }

    $rest = $m.Groups[3].Value
    $parts = $rest -split '\s*\|\s*', 2
    $entries += [pscustomobject]@{
        Data    = $dateStr
        Tipo    = $m.Groups[2].Value      # 'migracao-zona' preservado por inteiro
        Titulo  = $parts[0].Trim()
        Detalhe = if ($parts.Count -gt 1) { $parts[1].Trim() } else { "" }
        Linha   = $lineNo
    }
}

if ($entries.Count -eq 0) {
    Say "nada a fazer: nenhuma entrada de log entre $startS e $endS."
    exit 2
}

# ----------------------------------------------------------------- resumo ---

$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('---')
[void]$sb.AppendLine('type: resumo-periodo')
[void]$sb.AppendLine("periodo_inicio: $startS")
[void]$sb.AppendLine("periodo_fim: $endS")
[void]$sb.AppendLine("entradas: $($entries.Count)")
[void]$sb.AppendLine('fonte: log')
[void]$sb.AppendLine('---')
[void]$sb.AppendLine('')
[void]$sb.AppendLine("# Resumo do periodo $startS a $endS")
[void]$sb.AppendLine('')
[void]$sb.AppendLine("Total de entradas no log: **$($entries.Count)**")
[void]$sb.AppendLine('')

[void]$sb.AppendLine('## Por tipo de operacao')
[void]$sb.AppendLine('')
[void]$sb.AppendLine('| Tipo | Entradas |')
[void]$sb.AppendLine('|---|---:|')
foreach ($g in ($entries | Group-Object Tipo | Sort-Object Name)) {
    [void]$sb.AppendLine("| $($g.Name) | $($g.Count) |")
}
[void]$sb.AppendLine('')

[void]$sb.AppendLine('## Por dia')
[void]$sb.AppendLine('')
foreach ($g in ($entries | Group-Object Data | Sort-Object Name)) {
    [void]$sb.AppendLine("### $($g.Name)")
    [void]$sb.AppendLine('')
    foreach ($e in ($g.Group | Sort-Object Linha)) {
        $linha = "- **$($e.Tipo)** — $($e.Titulo)"
        if ($e.Detalhe) { $linha += " — $($e.Detalhe)" }
        [void]$sb.AppendLine($linha)
    }
    [void]$sb.AppendLine('')
}

$conteudo = $sb.ToString()

# ------------------------------------------------------------------ saida ---

if (-not $OutFile) {
    $OutFile = Join-Path (Join-Path $vaultRoot $summaryDir) "resumo-${startS}_a_${endS}.md"
}

if ($DryRun) {
    Say "[DRY-RUN] destino: $OutFile"
    Say "[DRY-RUN] $($entries.Count) entrada(s) entre $startS e $endS"
    Say "----------------------------------------------------------"
    Say $conteudo
    Say "----------------------------------------------------------"
    Say "[DRY-RUN] nada foi escrito."
    exit 0
}

$outDir = Split-Path -Parent $OutFile
if ($outDir -and -not (Test-Path -LiteralPath $outDir)) {
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
}

try {
    # Idempotente: reescrever com o mesmo periodo produz exatamente o mesmo arquivo.
    Set-Content -LiteralPath $OutFile -Value $conteudo -Encoding UTF8 -NoNewline
} catch {
    Fail "nao consegui gravar $OutFile — $($_.Exception.Message)"
}

# Log de execucao em arquivo (requisito de guardrail: VETO-9).
try {
    $runLogDir = Split-Path -Parent $runLogPath
    if (-not (Test-Path -LiteralPath $runLogDir)) {
        New-Item -ItemType Directory -Force -Path $runLogDir | Out-Null
    }
    $stamp = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    Add-Content -LiteralPath $runLogPath -Encoding UTF8 `
        -Value "$stamp`tGerar-Resumo-Semana`t$startS..$endS`t$($entries.Count) entradas`t$OutFile"
} catch {
    Say "aviso: nao consegui gravar o log de execucao em $runLogPath"
}

Say "resumo gravado: $OutFile"
Say "  periodo..: $startS a $endS"
Say "  entradas.: $($entries.Count)"
Say "  tipos....: $((($entries | Group-Object Tipo | Sort-Object Name).Name) -join ', ')"
exit 0
