<#
.SYNOPSIS
    vault-forge :: health-check de um vault mantido por LLM. Somente leitura.

.DESCRIPTION
    Executa os checks automatizaveis do kit e emite PASS / WARN / FAIL por check,
    com exit code agregado. Nunca escreve no vault.

.PARAMETER Strict
    WARN passa a contar como FAIL (usado no gate de aceite, fase F8).

.PARAMETER Check
    Roda apenas um check (ex.: -Check C08).

.PARAMETER DryRun
    Lista os checks que rodariam e sai com 0.

.EXAMPLE
    .\vault-doctor.ps1 -Root "C:\vaults\meu-vault" -Strict

.NOTES
    Exit codes: 0 = tudo PASS | 1 = ha FAIL | 2 = ha WARN e nenhum FAIL
    Configuracao: .vaultforge/config na raiz do vault (KEY=VALUE por linha).
#>
[CmdletBinding()]
param(
    [string]$Root = ".",
    [switch]$Strict,
    [string]$Check = "",
    [switch]$DryRun,
    [switch]$Quiet
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Root)) {
    Write-Host "vault-doctor: raiz inacessivel: $Root" -ForegroundColor Red
    exit 1
}
Set-Location -LiteralPath $Root

$configFile = if ($env:VAULTFORGE_CONFIG) { $env:VAULTFORGE_CONFIG } else { ".vaultforge/config" }
$cfg = @{}
if (Test-Path -LiteralPath $configFile) {
    foreach ($line in Get-Content -LiteralPath $configFile) {
        if ($line -match '^\s*([A-Z_]+)\s*=\s*(.*?)\s*$') { $cfg[$Matches[1]] = $Matches[2] }
    }
}
function Cfg([string]$Key, [string]$Default = "") {
    if ($cfg.ContainsKey($Key) -and $cfg[$Key]) { return $cfg[$Key] }
    return $Default
}

$immutableZone   = Cfg 'IMMUTABLE_ZONE'   ''
$logFile         = Cfg 'LOG_FILE'         'log.md'
$indexFile       = Cfg 'INDEX_FILE'       'index.md'
$schemaFile      = Cfg 'SCHEMA_FILE'      '00-Sistema/AGENTS.md'
$typesFile       = Cfg 'TYPES_FILE'       '00-Sistema/types.yaml'
$templatesDir    = Cfg 'TEMPLATES_DIR'    '00-Sistema/Templates'
$wikiDirs        = (Cfg 'WIKI_DIRS'       '')  -split ':' | Where-Object { $_ }
$contractDirs    = (Cfg 'CONTRACT_DIRS'   '')  -split ':' | Where-Object { $_ }
$uiStateFiles    = (Cfg 'UI_STATE_FILES'  '')  -split ':' | Where-Object { $_ }
$immutableZones  = $immutableZone -split ':' | Where-Object { $_ }
$logMaxLines     = [int](Cfg 'LOG_MAX_LINES' '800')
$requiredHeads   = (Cfg 'REQUIRED_HEADINGS' 'Zonas:Operacoes:Nomenclatura:Frontmatter:Vetos:Comandos') -split ':' | Where-Object { $_ }
$dailyNotesFile  = Cfg 'DAILY_NOTES_FILE'  '.obsidian/daily-notes.json'

$script:passN = 0; $script:warnN = 0; $script:failN = 0

function Say([string]$m) { if (-not $Quiet) { Write-Host $m } }

function Result([string]$Id, [string]$Verdict, [string]$Message) {
    switch ($Verdict) {
        'PASS' { $script:passN++ }
        'WARN' { $script:warnN++ }
        'FAIL' { $script:failN++ }
    }
    $color = switch ($Verdict) { 'PASS' { 'Green' } 'WARN' { 'Yellow' } 'FAIL' { 'Red' } }
    if (-not $Quiet) {
        Write-Host ("{0,-5} {1,-4} {2}" -f $Id, $Verdict, $Message) -ForegroundColor $color
    }
}

function Want([string]$Id) { return ([string]::IsNullOrEmpty($Check)) -or ($Check -eq $Id) }

function Get-WikiFiles {
    if ($wikiDirs.Count -gt 0) {
        $out = @()
        foreach ($d in $wikiDirs) {
            if (Test-Path -LiteralPath $d) {
                $out += Get-ChildItem -LiteralPath $d -Recurse -File -Filter *.md -ErrorAction SilentlyContinue
            }
        }
        return $out
    }
    $excl = @('_kit') + $immutableZones + @($templatesDir)
    return Get-ChildItem -Path . -Recurse -File -Filter *.md -ErrorAction SilentlyContinue |
        Where-Object {
            $rel = (Resolve-Path -LiteralPath $_.FullName -Relative) -replace '^\.[\\/]', '' -replace '\\', '/'
            if ($rel -like '.*') { return $false }
            foreach ($e in $excl) {
                if ($e -and ($rel -like "$($e.TrimEnd('/'))/*")) { return $false }
            }
            return $true
        }
}

# Converte um formato moment (plano) em regex ancorada. Devolve $null se
# encontrar um token que nao sabe traduzir — melhor nao verificar do que
# produzir divergencia falsa. Espelha fmt_to_regex() do vault-doctor.sh.
function ConvertTo-DateNameRegex([string]$Fmt) {
    $out = ''
    $i = 0
    while ($i -lt $Fmt.Length) {
        $ch = $Fmt[$i]
        if ([char]::IsLetter($ch)) {
            $run = ''
            while ($i -lt $Fmt.Length -and $Fmt[$i] -ceq $ch) { $run += $Fmt[$i]; $i++ }
            if     ($run -cin @('YYYY','GGGG'))                            { $out += '[0-9]{4}' }
            elseif ($run -cin @('YY','MM','DD','HH','hh','mm','ss','WW','GG')) { $out += '[0-9]{2}' }
            elseif ($run -cin @('M','D','H','h','m','s','W'))              { $out += '[0-9]{1,2}' }
            elseif ($run -cin @('MMM','MMMM','ddd','dddd'))                { $out += '[A-Za-z]+' }
            else { return $null }
        } elseif ($ch -eq '.') {
            $out += '\.'; $i++
        } else {
            $out += [regex]::Escape([string]$ch); $i++
        }
    }
    return "^$out$"
}

function Get-ImmutableFiles {
    $out = @()
    foreach ($z in $immutableZones) {
        if (Test-Path -LiteralPath $z) {
            $out += Get-ChildItem -LiteralPath $z -Recurse -File -ErrorAction SilentlyContinue
        }
    }
    return $out
}

function Get-Frontmatter([string]$Path) {
    $lines = Get-Content -LiteralPath $Path -ErrorAction SilentlyContinue
    if (-not $lines -or $lines.Count -eq 0) { return $null }
    if ($lines[0].Trim() -ne '---') { return $null }
    $fm = @()
    for ($i = 1; $i -lt $lines.Count; $i++) {
        if ($lines[$i].Trim() -eq '---') { return ,$fm }
        $fm += $lines[$i]
    }
    return $null   # frontmatter aberto e nunca fechado
}

function Get-WikiLinks([string]$Path) {
    $text = Get-Content -LiteralPath $Path -Raw -ErrorAction SilentlyContinue
    if (-not $text) { return @() }
    $m = [regex]::Matches($text, '\[\[([^\]]+)\]\]')
    return $m | ForEach-Object {
        ($_.Groups[1].Value -split '\|')[0] -replace '#.*$', '' -replace '^.*/', ''
    } | ForEach-Object { $_.Trim() } | Where-Object { $_ } | Select-Object -Unique
}

Say "vault-forge :: vault-doctor  (raiz: $((Get-Location).Path))"
Say "-------------------------------------------------------------"

if ($DryRun) {
    Say "[DRY-RUN] checks que seriam executados:"
    Say "  C01 C02 C03 C04 C05 C06 C07 C08 C12 C14 C17 C19 C20 C21"
    Say "  (somente leitura — o doctor nunca escreve no vault)"
    exit 0
}

# ------------------------------------------------------------------ C01 -----
if (Want 'C01') {
    if (-not (Test-Path -LiteralPath $schemaFile)) {
        Result 'C01' 'FAIL' "VETO-6 · $schemaFile nao existe. Sem schema nao existe vault."
    } else {
        $content = Get-Content -LiteralPath $schemaFile -Raw
        $missing = $requiredHeads | Where-Object { $content -notmatch [regex]::Escape($_) }
        if ($missing) {
            Result 'C01' 'FAIL' "VETO-6 · $schemaFile sem as secoes obrigatorias: $($missing -join ', ')"
        } else {
            Result 'C01' 'PASS' "$schemaFile presente e com as secoes obrigatorias"
        }
    }
}

# ------------------------------------------------------------------ C02 -----
if (Want 'C02') {
    if (-not (Test-Path -LiteralPath $typesFile)) {
        Result 'C02' 'FAIL' "$typesFile nao existe. Sem manifesto de tipos nao ha lint possivel."
    } else {
        $typesRaw = Get-Content -LiteralPath $typesFile -Raw
        $unknown = @()
        foreach ($f in Get-WikiFiles) {
            $fm = Get-Frontmatter $f.FullName
            if (-not $fm) { continue }
            $typeLine = $fm | Where-Object { $_ -match '^\s*type:\s*\S' } | Select-Object -First 1
            if (-not $typeLine) { continue }
            $m = [regex]::Match($typeLine, '^\s*type:\s*(.+?)\s*$')
            if (-not $m.Success) { continue }
            $t = $m.Groups[1].Value.Trim().Trim('"').Trim("'")
            if ($typesRaw -notmatch [regex]::Escape($t)) { $unknown += "$($f.Name)($t)" }
        }
        if ($unknown.Count -gt 0) {
            Result 'C02' 'FAIL' "VETO-11 · type: ausente de ${typesFile}: $($unknown -join ', ')"
        } else {
            Result 'C02' 'PASS' "todo type: usado no vault existe em $typesFile"
        }
    }
}

# ------------------------------------------------------------------ C03 -----
if (Want 'C03') {
    $bad = @()
    foreach ($f in Get-WikiFiles) {
        $lines = Get-Content -LiteralPath $f.FullName -ErrorAction SilentlyContinue
        if (-not $lines -or $lines.Count -eq 0 -or $lines[0].Trim() -ne '---') {
            $bad += "$($f.Name)(sem-frontmatter)"; continue
        }
        # dois '---' consecutivos no topo => template aplicado em duplicata (armadilha A1)
        if ($lines.Count -ge 2 -and $lines[1].Trim() -eq '---') {
            $bad += "$($f.Name)(frontmatter-duplicado)"; continue
        }
        $fm = Get-Frontmatter $f.FullName
        if (-not $fm) { $bad += "$($f.Name)(frontmatter-nao-fechado)"; continue }
        if (-not ($fm | Where-Object { $_ -match '^\s*type:' })) {
            $bad += "$($f.Name)(sem-campo-type)"
        }
    }
    if ($bad.Count -gt 0) {
        Result 'C03' 'FAIL' "frontmatter invalido em: $($bad -join ', ')"
    } else {
        Result 'C03' 'PASS' "todas as paginas de wiki tem frontmatter com campo type"
    }
}

# ------------------------------------------------------------------ C04 -----
if (Want 'C04') {
    $bad = @()
    foreach ($f in Get-WikiFiles) {
        $fm = Get-Frontmatter $f.FullName
        if (-not $fm) { continue }
        if ($fm | Where-Object { $_ -match '<%' -or $_ -match '\{\{' }) { $bad += $f.Name }
    }
    if ($bad.Count -gt 0) {
        Result 'C04' 'FAIL' "VETO-4 · macro de template em frontmatter publicado: $($bad -join ', ')"
    } else {
        Result 'C04' 'PASS' "zero macros de template em frontmatter de pagina publicada"
    }
}

# ------------------------------------------------------------------ C05 -----
if (Want 'C05') {
    $names = Get-ChildItem -Path . -Recurse -File -Filter *.md -ErrorAction SilentlyContinue |
        ForEach-Object { $_.BaseName } | Select-Object -Unique
    $nameSet = @{}
    foreach ($n in $names) { $nameSet[$n] = $true }
    $broken = @()
    foreach ($f in Get-WikiFiles) {
        foreach ($lnk in (Get-WikiLinks $f.FullName)) {
            if (-not $nameSet.ContainsKey($lnk)) { $broken += "$($f.Name)->[[$lnk]]" }
        }
    }
    if ($broken.Count -gt 0) {
        Result 'C05' 'FAIL' "links internos quebrados: $($broken -join ', ')"
    } else {
        Result 'C05' 'PASS' "zero links internos quebrados"
    }
}

# ------------------------------------------------------------------ C06 -----
if (Want 'C06') {
    if (-not (Test-Path -LiteralPath $indexFile)) {
        Result 'C06' 'FAIL' "VETO-12 · $indexFile nao existe"
    } elseif ($wikiDirs.Count -eq 0) {
        Result 'C06' 'WARN' "C06 nao configurado: defina WIKI_DIRS em $configFile"
    } else {
        $idx = Get-WikiLinks $indexFile
        $fsn = Get-WikiFiles | ForEach-Object { $_.BaseName } | Select-Object -Unique
        $faltando = $fsn | Where-Object { $idx -notcontains $_ }
        $sobrando = $idx | Where-Object { $fsn -notcontains $_ }
        if ($faltando.Count -gt 0 -or $sobrando.Count -gt 0) {
            $a = if ($faltando) { $faltando -join ', ' } else { 'nenhum' }
            $b = if ($sobrando) { $sobrando -join ', ' } else { 'nenhum' }
            Result 'C06' 'FAIL' "VETO-12 · indice divergente | ausentes-no-indice: $a | inexistentes-no-disco: $b"
        } else {
            Result 'C06' 'PASS' "index.md reconciliado com o filesystem (dois sentidos)"
        }
    }
}

# ------------------------------------------------------------------ C07 -----
if (Want 'C07') {
    if ($contractDirs.Count -eq 0) {
        Result 'C07' 'WARN' "C07 nao configurado: defina CONTRACT_DIRS em $configFile"
    } else {
        $onDisk = Get-ChildItem -Path . -Directory -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -notlike '.*' -and $_.Name -ne '_kit' } |
            ForEach-Object { $_.Name }
        $wanted = $contractDirs | ForEach-Object { $_.TrimEnd('/') }
        $extra    = $onDisk | Where-Object { $wanted -notcontains $_ }
        $ausentes = $wanted | Where-Object { $onDisk -notcontains $_ }
        if ($extra.Count -gt 0 -or $ausentes.Count -gt 0) {
            $a = if ($extra) { $extra -join ', ' } else { 'nenhum' }
            $b = if ($ausentes) { $ausentes -join ', ' } else { 'nenhum' }
            Result 'C07' 'FAIL' "VETO-11 · drift | fora do contrato: $a | do contrato e ausentes: $b"
        } else {
            Result 'C07' 'PASS' "arvore de topo == contrato (diff bidirecional vazio)"
        }
    }
}

# ------------------------------------------------------------------ C08 -----
if (Want 'C08') {
    $hp = (& git config --get core.hooksPath 2>$null)
    if ($null -ne $hp) { $hp = $hp.Trim() }
    if ([string]::IsNullOrEmpty($hp)) {
        Result 'C08' 'FAIL' "VETO-2 · core.hooksPath NAO configurado — este clone roda SEM veto nenhum. Rode githooks/install.ps1"
    } elseif (-not (Test-Path -LiteralPath (Join-Path $hp 'pre-commit'))) {
        Result 'C08' 'FAIL' "VETO-2 · core.hooksPath='$hp' mas $hp/pre-commit nao existe"
    } else {
        Result 'C08' 'PASS' "core.hooksPath='$hp' e pre-commit presente"
    }
}

# ------------------------------------------------------------------ C12 -----
if (Want 'C12') {
    if (-not (Test-Path -LiteralPath $logFile)) {
        Result 'C12' 'FAIL' "$logFile nao existe"
    } else {
        & git rev-parse HEAD 2>$null | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Result 'C12' 'WARN' "sem HEAD ainda; C12 sera avaliavel apos o primeiro commit"
        } else {
            $diff = & git diff HEAD -U0 -- $logFile 2>$null
            $rem = @($diff | Where-Object { $_ -match '^-[^-]' }).Count
            if ($rem -gt 0) {
                Result 'C12' 'FAIL' "VETO-15 · $rem linha(s) removida(s) de $logFile (append-only)"
            } else {
                Result 'C12' 'PASS' "$logFile sem remocao de linhas"
            }
        }
    }
}

# ------------------------------------------------------------------ C14 -----
if (Want 'C14') {
    if ($uiStateFiles.Count -eq 0) {
        Result 'C14' 'WARN' "C14 nao configurado: defina UI_STATE_FILES em $configFile"
    } else {
        $naoIgnorado = @()
        foreach ($u in $uiStateFiles) {
            & git check-ignore -q $u 2>$null
            if ($LASTEXITCODE -ne 0) { $naoIgnorado += $u }
        }
        if ($naoIgnorado.Count -gt 0) {
            Result 'C14' 'WARN' "estado de UI versionado (armadilha A3): $($naoIgnorado -join ', ') — feche com: git rm --cached <arquivo> e adicione ao .gitignore"
        } else {
            Result 'C14' 'PASS' "arquivos de estado de UI ignorados pelo git"
        }
    }
}

# ------------------------------------------------------------------ C17 -----
if (Want 'C17') {
    if ($immutableZones.Count -eq 0 -or -not (Test-Path -LiteralPath $logFile)) {
        Result 'C17' 'WARN' "C17 exige IMMUTABLE_ZONE configurada e $logFile presente"
    } else {
        $logText = Get-Content -LiteralPath $logFile -Raw
        $nunca = @()
        foreach ($f in Get-ImmutableFiles) {
            if ($logText -notmatch [regex]::Escape($f.Name)) { $nunca += $f.Name }
        }
        if ($nunca.Count -gt 0) {
            Result 'C17' 'WARN' "fonte depositada e nunca ingerida: $($nunca -join ', ') — feche com: *ingest <fonte>"
        } else {
            Result 'C17' 'PASS' "toda fonte da zona imutavel aparece no $logFile"
        }
    }
}

# ------------------------------------------------------------------ C19 -----
if (Want 'C19') {
    if (-not (Test-Path -LiteralPath $logFile)) {
        Result 'C19' 'WARN' "$logFile nao existe"
    } else {
        $n = (Get-Content -LiteralPath $logFile | Measure-Object -Line).Lines
        if ($n -gt $logMaxLines) {
            Result 'C19' 'WARN' "$logFile com $n linhas (limite $logMaxLines) — rotacione por periodo"
        } else {
            Result 'C19' 'PASS' "$logFile com $n linhas (limite $logMaxLines)"
        }
    }
}

# ------------------------------------------------------------------ C20 -----
if (Want 'C20') {
    if ($immutableZones.Count -eq 0) {
        Result 'C20' 'WARN' "C20 exige IMMUTABLE_ZONE configurada"
    } else {
        $rawNames = @{}
        foreach ($f in Get-ImmutableFiles) { $rawNames[$f.BaseName] = $true }
        $suspeitas = @()
        foreach ($f in Get-WikiFiles) {
            $text = Get-Content -LiteralPath $f.FullName -Raw -ErrorAction SilentlyContinue
            if (-not $text) { continue }
            if ($text -notmatch '(R\$|US\$|[0-9]+([.,][0-9]+)?%|[0-9]{4}-[0-9]{2}-[0-9]{2})') { continue }
            if ($text -match '(?i)(hip[oó]tese|!question|n[aã]o[- ]confirmado)') { continue }
            $linked = $false
            foreach ($lnk in (Get-WikiLinks $f.FullName)) {
                if ($rawNames.ContainsKey($lnk)) { $linked = $true; break }
            }
            if (-not $linked) { $suspeitas += $f.Name }
        }
        if ($suspeitas.Count -gt 0) {
            Result 'C20' 'WARN' "VETO-7 · fato duro sem link para fonte nem marcacao de hipotese: $($suspeitas -join ', ')"
        } else {
            Result 'C20' 'PASS' "todo fato duro tem fonte linkada ou marcacao de hipotese"
        }
    }
}

# ------------------------------------------------------------------ C21 -----
# Formato de data das dailies: requisito funcional, nao preferencia estetica.
# Formato com '/' quebra os comandos 'Daily notes: Open previous/next daily note'.
if (Want 'C21') {
    if (-not (Test-Path -LiteralPath $dailyNotesFile)) {
        Result 'C21' 'WARN' "$dailyNotesFile nao existe — o formato das dailies fica no default e sem protecao contra mudanca futura. Feche com: crie o arquivo com {`"folder`": `"<pasta-do-diario>`", `"format`": `"YYYY-MM-DD`"}"
    } else {
        $dnRaw = Get-Content -LiteralPath $dailyNotesFile -Raw -ErrorAction SilentlyContinue
        if (-not $dnRaw) { $dnRaw = '' }
        $dnFmt = ''
        $mFmt = [regex]::Match($dnRaw, '"format"\s*:\s*"([^"]*)"')
        if ($mFmt.Success) { $dnFmt = $mFmt.Groups[1].Value }
        $dnDir = ''
        $mDir = [regex]::Match($dnRaw, '"folder"\s*:\s*"([^"]*)"')
        if ($mDir.Success) { $dnDir = $mDir.Groups[1].Value }

        $c21Fail = @()
        $c21Warn = @()

        # 1. format declarado explicitamente
        if ([string]::IsNullOrEmpty($dnFmt)) {
            $c21Warn += "format-ausente(o default funciona, mas o requisito fica desprotegido; declare `"format`": `"YYYY-MM-DD`" em $dailyNotesFile)"
        } elseif ($dnFmt -like '*/*') {
            # 2. format plano, sem separador de pasta
            $c21Fail += "format='$dnFmt'-tem-barra(quebra 'Daily notes: Open previous/next daily note'; troque por `"YYYY-MM-DD`" e mova as dailies para uma pasta unica)"
        }

        # 3. pasta declarada existe (mesma classe da armadilha A9)
        if ($dnDir -and -not (Test-Path -LiteralPath $dnDir)) {
            $c21Fail += "folder='$dnDir'-nao-existe(armadilha A9; crie a pasta ou corrija o caminho em $dailyNotesFile)"
        }

        # 4. nomes dos arquivos batem com o format declarado (nao-recursivo:
        #    subpastas do diario, como Resumos/, tem nomenclatura propria)
        if ($dnFmt -and $c21Fail.Count -eq 0 -and $dnDir -and (Test-Path -LiteralPath $dnDir)) {
            $rx = ConvertTo-DateNameRegex $dnFmt
            if ($null -eq $rx) {
                $c21Warn += "token-nao-reconhecido-em-'$dnFmt'(divergencia de nomes NAO verificada)"
            } else {
                $dailies = @(Get-ChildItem -LiteralPath $dnDir -File -Filter *.md -ErrorAction SilentlyContinue)
                $fora = @($dailies | Where-Object { $_.BaseName -notmatch $rx })
                if ($fora.Count -gt 0) {
                    $ex = ($fora | Select-Object -First 3 | ForEach-Object { $_.BaseName }) -join ' '
                    $c21Warn += "$($fora.Count)-de-$($dailies.Count)-daily(s)-fora-do-format(ex.: $ex — dailies orfas que a navegacao nao alcanca; renomeie-as para '$dnFmt' ou ajuste o format)"
                }
            }
        }

        if ($c21Fail.Count -gt 0) {
            Result 'C21' 'FAIL' "daily notes: $($c21Fail -join ' ')"
        } elseif ($c21Warn.Count -gt 0) {
            Result 'C21' 'WARN' "daily notes: $($c21Warn -join ' ')"
        } else {
            $extra = if ($dnDir) { ", pasta '$dnDir' existe, nomes conferem" } else { "" }
            Result 'C21' 'PASS' "daily notes: format='$dnFmt' plano$extra"
        }
    }
}

# --------------------------------------------------------------- veredicto --

Say "-------------------------------------------------------------"
Say "PASS=$($script:passN)  WARN=$($script:warnN)  FAIL=$($script:failN)"

if ($script:failN -gt 0) { Say "veredicto: FAIL"; exit 1 }
if ($script:warnN -gt 0) {
    if ($Strict) { Say "veredicto: FAIL (-Strict: WARN conta como FAIL)"; exit 1 }
    Say "veredicto: WARN"; exit 2
}
Say "veredicto: PASS"
exit 0
