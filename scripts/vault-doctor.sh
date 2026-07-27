#!/usr/bin/env bash
# vault-forge :: vault-doctor.sh
#
# Health-check de um vault mantido por LLM. Somente leitura — nunca escreve no vault.
#
# Uso:
#   ./vault-doctor.sh [--strict] [--check=<ID>] [--dry-run] [--quiet] [--root <dir>]
#
# Exit codes:
#   0  todos os checks executados deram PASS
#   1  ha ao menos um FAIL   (com --strict, WARN tambem conta como FAIL)
#   2  ha WARN e nenhum FAIL
#
# Configuracao: .vaultforge/config na raiz do vault (KEY=VALUE por linha).
#   IMMUTABLE_ZONE=06-Fontes           # obrigatorio p/ C09/C17/C20
#   LOG_FILE=log.md
#   INDEX_FILE=index.md
#   SCHEMA_FILE=00-Sistema/AGENTS.md
#   TYPES_FILE=00-Sistema/types.yaml
#   TEMPLATES_DIR=00-Sistema/Templates
#   WIKI_DIRS=01-Area:02-Outra          # pastas de wiki, separadas por ':'
#   CONTRACT_DIRS=00-Sistema:01-Area    # pastas de topo permitidas pelo contrato
#   UI_STATE_FILES=.obsidian/workspace.json
#   LOG_MAX_LINES=800
#   REQUIRED_HEADINGS=Zonas:Operacoes canonicas:Nomenclatura:Frontmatter:Vetos ativos:Comandos
#   DAILY_NOTES_FILE=.obsidian/daily-notes.json   # usado por C21

set -u

STRICT=0
ONLY=""
DRY_RUN=0
QUIET=0
ROOT="."

while [ $# -gt 0 ]; do
    case "$1" in
        --strict)   STRICT=1; shift ;;
        --check=*)  ONLY="${1#--check=}"; shift ;;
        --check)    ONLY="${2:-}"; shift 2 ;;
        --dry-run)  DRY_RUN=1; shift ;;
        --quiet)    QUIET=1; shift ;;
        --root)     ROOT="${2:-.}"; shift 2 ;;
        -h|--help)  sed -n '2,26p' "$0"; exit 0 ;;
        *) echo "vault-doctor: opcao desconhecida: $1" >&2; exit 1 ;;
    esac
done

cd "$ROOT" 2>/dev/null || { echo "vault-doctor: raiz inacessivel: $ROOT" >&2; exit 1; }

CONFIG_FILE="${VAULTFORGE_CONFIG:-.vaultforge/config}"

cfg() {
    # cfg KEY [default]
    local v=""
    if [ -f "$CONFIG_FILE" ]; then
        v=$(sed -n "s/^[[:space:]]*$1[[:space:]]*=[[:space:]]*//p" "$CONFIG_FILE" \
            | sed 's/[[:space:]]*$//' | head -n 1)
    fi
    if [ -z "$v" ]; then v="${2:-}"; fi
    printf '%s' "$v"
}

IMMUTABLE_ZONE=$(cfg IMMUTABLE_ZONE "")
LOG_FILE=$(cfg LOG_FILE "log.md")
INDEX_FILE=$(cfg INDEX_FILE "index.md")
SCHEMA_FILE=$(cfg SCHEMA_FILE "00-Sistema/AGENTS.md")
TYPES_FILE=$(cfg TYPES_FILE "00-Sistema/types.yaml")
TEMPLATES_DIR=$(cfg TEMPLATES_DIR "00-Sistema/Templates")
WIKI_DIRS=$(cfg WIKI_DIRS "")
CONTRACT_DIRS=$(cfg CONTRACT_DIRS "")
UI_STATE_FILES=$(cfg UI_STATE_FILES "")
LOG_MAX_LINES=$(cfg LOG_MAX_LINES "800")
REQUIRED_HEADINGS=$(cfg REQUIRED_HEADINGS "Zonas:Operacoes:Nomenclatura:Frontmatter:Vetos:Comandos")
DAILY_NOTES_FILE=$(cfg DAILY_NOTES_FILE ".obsidian/daily-notes.json")

PASS_N=0; WARN_N=0; FAIL_N=0

out() { [ "$QUIET" -eq 1 ] || echo "$@"; }

result() {
    # result <ID> <PASS|WARN|FAIL> <mensagem>
    local id="$1" verdict="$2"; shift 2
    case "$verdict" in
        PASS) PASS_N=$((PASS_N+1)) ;;
        WARN) WARN_N=$((WARN_N+1)) ;;
        FAIL) FAIL_N=$((FAIL_N+1)) ;;
    esac
    out "$(printf '%-5s %-4s %s' "$id" "$verdict" "$*")"
}

want() {
    # want <ID> -> 0 se este check deve rodar
    [ -z "$ONLY" ] && return 0
    case "$1" in
        "$ONLY") return 0 ;;
    esac
    return 1
}

# Lista de arquivos markdown "de wiki" (exclui schema, raw, runs do kit e ocultos).
wiki_files() {
    local dirs="$WIKI_DIRS" d rest
    if [ -n "$dirs" ]; then
        rest="$dirs"
        while [ -n "$rest" ]; do
            d="${rest%%:*}"
            if [ "$d" = "$rest" ]; then rest=""; else rest="${rest#*:}"; fi
            [ -d "$d" ] && find "$d" -type f -name '*.md' 2>/dev/null
        done
    else
        find . -type f -name '*.md' \
            -not -path './.*' \
            -not -path "./_kit/*" \
            ${IMMUTABLE_ZONE:+-not -path "./${IMMUTABLE_ZONE%/}/*"} \
            -not -path "./${TEMPLATES_DIR%/}/*" 2>/dev/null
    fi
}

# Converte um formato moment (plano) em ERE ancorado. Ecoa vazio e retorna 1 se
# encontrar um token que nao sabe traduzir — melhor nao verificar do que
# produzir divergencia falsa.
fmt_to_regex() {
    local f="$1" out="" i=0 n ch c2 run
    n=${#f}
    while [ "$i" -lt "$n" ]; do
        ch=$(printf '%s' "$f" | cut -c $((i+1)))
        case "$ch" in
            [A-Za-z])
                run=""
                while [ "$i" -lt "$n" ]; do
                    c2=$(printf '%s' "$f" | cut -c $((i+1)))
                    [ "$c2" = "$ch" ] || break
                    run="$run$c2"; i=$((i+1))
                done
                case "$run" in
                    YYYY|GGGG)                  out="$out[0-9]{4}" ;;
                    YY|MM|DD|HH|hh|mm|ss|WW|GG) out="$out[0-9]{2}" ;;
                    M|D|H|h|m|s|W)              out="$out[0-9]{1,2}" ;;
                    MMM|MMMM|ddd|dddd)          out="$out[A-Za-z]+" ;;
                    *) return 1 ;;
                esac
                ;;
            .)  out="$out\\."; i=$((i+1)) ;;
            *)  out="$out$ch"; i=$((i+1)) ;;
        esac
    done
    printf '^%s$' "$out"
}

immutable_files() {
    [ -n "$IMMUTABLE_ZONE" ] || return 0
    local rest="$IMMUTABLE_ZONE" z
    while [ -n "$rest" ]; do
        z="${rest%%:*}"
        if [ "$z" = "$rest" ]; then rest=""; else rest="${rest#*:}"; fi
        [ -d "$z" ] && find "$z" -type f 2>/dev/null
    done
}

out "vault-forge :: vault-doctor  (raiz: $(pwd))"
out "-------------------------------------------------------------"

if [ "$DRY_RUN" -eq 1 ]; then
    out "[DRY-RUN] checks que seriam executados:"
    out "  C01 C02 C03 C04 C05 C06 C07 C08 C12 C14 C17 C19 C20 C21"
    out "  (somente leitura — o doctor nunca escreve no vault)"
    exit 0
fi

# ---------------------------------------------------------------- C01 -------
if want C01; then
    if [ ! -f "$SCHEMA_FILE" ]; then
        result C01 FAIL "VETO-6 · $SCHEMA_FILE nao existe. Sem schema nao existe vault."
    else
        missing=""
        rest="$REQUIRED_HEADINGS"
        while [ -n "$rest" ]; do
            h="${rest%%:*}"
            if [ "$h" = "$rest" ]; then rest=""; else rest="${rest#*:}"; fi
            [ -z "$h" ] && continue
            grep -qi -- "$h" "$SCHEMA_FILE" || missing="$missing '$h'"
        done
        if [ -n "$missing" ]; then
            result C01 FAIL "VETO-6 · $SCHEMA_FILE sem as secoes obrigatorias:$missing"
        else
            result C01 PASS "$SCHEMA_FILE presente e com as secoes obrigatorias"
        fi
    fi
fi

# ---------------------------------------------------------------- C02 -------
if want C02; then
    if [ ! -f "$TYPES_FILE" ]; then
        result C02 FAIL "$TYPES_FILE nao existe. Sem manifesto de tipos nao ha lint possivel."
    else
        unknown=""
        for f in $(wiki_files); do
            t=$(awk 'NR==1 && $0!="---"{exit} NR>1{if($0=="---")exit; if($0 ~ /^type:[[:space:]]*/){sub(/^type:[[:space:]]*/,""); gsub(/"/,""); gsub(/'"'"'/,""); print; exit}}' "$f")
            [ -z "$t" ] && continue
            grep -q -- "$t" "$TYPES_FILE" || unknown="$unknown $f($t)"
        done
        if [ -n "$unknown" ]; then
            result C02 FAIL "VETO-11 · type: ausente de $TYPES_FILE em:$unknown"
        else
            result C02 PASS "todo type: usado no vault existe em $TYPES_FILE"
        fi
    fi
fi

# ---------------------------------------------------------------- C03 -------
if want C03; then
    bad=""
    for f in $(wiki_files); do
        first=$(head -n 1 "$f" 2>/dev/null)
        if [ "$first" != "---" ]; then
            bad="$bad $f(sem-frontmatter)"
            continue
        fi
        # dois blocos de abertura => template aplicado em duplicata (armadilha A1)
        opens=$(awk 'NR<=2 && $0=="---"{c++} END{print c+0}' "$f")
        if [ "${opens:-0}" -ge 2 ]; then
            bad="$bad $f(frontmatter-duplicado)"
            continue
        fi
        grep -q '^type:' "$f" || bad="$bad $f(sem-campo-type)"
    done
    if [ -n "$bad" ]; then
        result C03 FAIL "frontmatter invalido em:$bad"
    else
        result C03 PASS "todas as paginas de wiki tem frontmatter com campo type"
    fi
fi

# ---------------------------------------------------------------- C04 -------
if want C04; then
    bad=""
    for f in $(wiki_files); do
        m=$(awk 'NR==1 && $0!="---"{exit} NR>1{if($0=="---")exit; print}' "$f" \
            | grep -c -e '<%' -e '{{' || true)
        [ "${m:-0}" -gt 0 ] && bad="$bad $f"
    done
    if [ -n "$bad" ]; then
        result C04 FAIL "VETO-4 · macro de template em frontmatter publicado:$bad"
    else
        result C04 PASS "zero macros de template em frontmatter de pagina publicada"
    fi
fi

# ---------------------------------------------------------------- C05 -------
if want C05; then
    names=$(find . -type f -name '*.md' -not -path './.*' 2>/dev/null \
            | sed 's|.*/||; s|\.md$||' | sort -u)
    broken=""
    for f in $(wiki_files); do
        for lnk in $(grep -o '\[\[[^]]*\]\]' "$f" 2>/dev/null \
                     | sed 's/^\[\[//; s/\]\]$//; s/|.*$//; s/#.*$//; s|.*/||' \
                     | sed 's/[[:space:]]*$//' | sort -u); do
            [ -z "$lnk" ] && continue
            printf '%s\n' "$names" | grep -Fxq "$lnk" || broken="$broken $f->[[$lnk]]"
        done
    done
    if [ -n "$broken" ]; then
        result C05 FAIL "links internos quebrados:$broken"
    else
        result C05 PASS "zero links internos quebrados"
    fi
fi

# ---------------------------------------------------------------- C06 -------
if want C06; then
    if [ ! -f "$INDEX_FILE" ]; then
        result C06 FAIL "VETO-12 · $INDEX_FILE nao existe"
    elif [ -z "$WIKI_DIRS" ]; then
        result C06 WARN "C06 nao configurado: defina WIKI_DIRS em $CONFIG_FILE"
    else
        idx=$(grep -o '\[\[[^]]*\]\]' "$INDEX_FILE" 2>/dev/null \
              | sed 's/^\[\[//; s/\]\]$//; s/|.*$//; s/#.*$//; s|.*/||' | sort -u)
        fsn=$(wiki_files | sed 's|.*/||; s|\.md$||' | sort -u)
        faltando=$(comm -13 <(printf '%s\n' "$idx") <(printf '%s\n' "$fsn") | tr '\n' ' ')
        sobrando=$(comm -23 <(printf '%s\n' "$idx") <(printf '%s\n' "$fsn") | tr '\n' ' ')
        if [ -n "$(printf '%s' "$faltando$sobrando" | tr -d ' ')" ]; then
            result C06 FAIL "VETO-12 · indice divergente | ausentes-no-indice: ${faltando:-nenhum}| inexistentes-no-disco: ${sobrando:-nenhum}"
        else
            result C06 PASS "index.md reconciliado com o filesystem (dois sentidos)"
        fi
    fi
fi

# ---------------------------------------------------------------- C07 -------
if want C07; then
    if [ -z "$CONTRACT_DIRS" ]; then
        result C07 WARN "C07 nao configurado: defina CONTRACT_DIRS em $CONFIG_FILE"
    else
        extra=""
        for d in */; do
            d="${d%/}"
            case "$d" in .*|_kit) continue ;; esac
            found=0; rest="$CONTRACT_DIRS"
            while [ -n "$rest" ]; do
                c="${rest%%:*}"
                if [ "$c" = "$rest" ]; then rest=""; else rest="${rest#*:}"; fi
                [ "${c%/}" = "$d" ] && found=1
            done
            [ "$found" -eq 0 ] && extra="$extra $d"
        done
        ausentes=""; rest="$CONTRACT_DIRS"
        while [ -n "$rest" ]; do
            c="${rest%%:*}"
            if [ "$c" = "$rest" ]; then rest=""; else rest="${rest#*:}"; fi
            [ -z "$c" ] && continue
            [ -d "${c%/}" ] || ausentes="$ausentes $c"
        done
        if [ -n "$extra$ausentes" ]; then
            result C07 FAIL "VETO-11 · drift | fora do contrato:${extra:- nenhum} | do contrato e ausentes:${ausentes:- nenhum}"
        else
            result C07 PASS "arvore de topo == contrato (diff bidirecional vazio)"
        fi
    fi
fi

# ---------------------------------------------------------------- C08 -------
if want C08; then
    hp=$(git config --get core.hooksPath 2>/dev/null || true)
    if [ -z "$hp" ]; then
        result C08 FAIL "VETO-2 · core.hooksPath NAO configurado — este clone roda SEM veto nenhum. Rode githooks/install.sh"
    elif [ ! -f "$hp/pre-commit" ]; then
        result C08 FAIL "VETO-2 · core.hooksPath='$hp' mas $hp/pre-commit nao existe"
    elif [ ! -x "$hp/pre-commit" ]; then
        result C08 FAIL "VETO-2 · $hp/pre-commit existe mas nao e executavel"
    else
        result C08 PASS "core.hooksPath='$hp' e pre-commit presente e executavel"
    fi
fi

# ---------------------------------------------------------------- C12 -------
if want C12; then
    if [ ! -f "$LOG_FILE" ]; then
        result C12 FAIL "$LOG_FILE nao existe"
    elif ! git rev-parse HEAD >/dev/null 2>&1; then
        result C12 WARN "sem HEAD ainda; C12 sera avaliavel apos o primeiro commit"
    else
        rem=$(git diff HEAD -U0 -- "$LOG_FILE" 2>/dev/null | sed -n 's/^-\([^-].*\)$/\1/p' | grep -c . || true)
        if [ "${rem:-0}" -gt 0 ]; then
            result C12 FAIL "VETO-15 · $rem linha(s) removida(s) de $LOG_FILE (append-only)"
        else
            result C12 PASS "$LOG_FILE sem remocao de linhas"
        fi
    fi
fi

# ---------------------------------------------------------------- C14 -------
if want C14; then
    if [ -z "$UI_STATE_FILES" ]; then
        result C14 WARN "C14 nao configurado: defina UI_STATE_FILES em $CONFIG_FILE"
    else
        nao_ignorado=""; rest="$UI_STATE_FILES"
        while [ -n "$rest" ]; do
            u="${rest%%:*}"
            if [ "$u" = "$rest" ]; then rest=""; else rest="${rest#*:}"; fi
            [ -z "$u" ] && continue
            git check-ignore -q "$u" 2>/dev/null || nao_ignorado="$nao_ignorado $u"
        done
        if [ -n "$nao_ignorado" ]; then
            result C14 WARN "estado de UI versionado (armadilha A3):$nao_ignorado — feche com: echo '<arquivo>' >> .gitignore && git rm --cached <arquivo>"
        else
            result C14 PASS "arquivos de estado de UI ignorados pelo git"
        fi
    fi
fi

# ---------------------------------------------------------------- C17 -------
if want C17; then
    if [ -z "$IMMUTABLE_ZONE" ] || [ ! -f "$LOG_FILE" ]; then
        result C17 WARN "C17 exige IMMUTABLE_ZONE configurada e $LOG_FILE presente"
    else
        nunca=""
        for f in $(immutable_files); do
            b=$(basename "$f")
            grep -Fq "$b" "$LOG_FILE" 2>/dev/null || nunca="$nunca $b"
        done
        if [ -n "$nunca" ]; then
            result C17 WARN "fonte depositada e nunca ingerida:$nunca — feche com: *ingest <fonte>"
        else
            result C17 PASS "toda fonte da zona imutavel aparece no $LOG_FILE"
        fi
    fi
fi

# ---------------------------------------------------------------- C19 -------
if want C19; then
    if [ ! -f "$LOG_FILE" ]; then
        result C19 WARN "$LOG_FILE nao existe"
    else
        n=$(wc -l < "$LOG_FILE" | tr -d ' ')
        if [ "$n" -gt "$LOG_MAX_LINES" ]; then
            result C19 WARN "$LOG_FILE com $n linhas (limite $LOG_MAX_LINES) — rotacione por periodo"
        else
            result C19 PASS "$LOG_FILE com $n linhas (limite $LOG_MAX_LINES)"
        fi
    fi
fi

# ---------------------------------------------------------------- C20 -------
if want C20; then
    if [ -z "$IMMUTABLE_ZONE" ]; then
        result C20 WARN "C20 exige IMMUTABLE_ZONE configurada"
    else
        raw_names=$(immutable_files | sed 's|.*/||; s|\.[^.]*$||' | sort -u)
        suspeitas=""
        for f in $(wiki_files); do
            grep -Eq '(R\$|US\$|[0-9]+([.,][0-9]+)?%|[0-9]{4}-[0-9]{2}-[0-9]{2})' "$f" || continue
            grep -q 'hipótese\|hipotese\|!question\|nao-confirmado\|não confirmado' "$f" && continue
            linked=0
            for lnk in $(grep -o '\[\[[^]]*\]\]' "$f" 2>/dev/null \
                         | sed 's/^\[\[//; s/\]\]$//; s/|.*$//; s/#.*$//; s|.*/||'); do
                printf '%s\n' "$raw_names" | grep -Fxq "$lnk" && { linked=1; break; }
            done
            [ "$linked" -eq 0 ] && suspeitas="$suspeitas $f"
        done
        if [ -n "$suspeitas" ]; then
            result C20 WARN "VETO-7 · fato duro sem link para fonte nem marcacao de hipotese:$suspeitas"
        else
            result C20 PASS "todo fato duro tem fonte linkada ou marcacao de hipotese"
        fi
    fi
fi

# ---------------------------------------------------------------- C21 -------
# Formato de data das dailies: requisito funcional, nao preferencia estetica.
# Formato com '/' quebra os comandos 'Daily notes: Open previous/next daily note'.
if want C21; then
    if [ ! -f "$DAILY_NOTES_FILE" ]; then
        result C21 WARN "$DAILY_NOTES_FILE nao existe — o formato das dailies fica no default e sem protecao contra mudanca futura. Feche com: crie o arquivo com {\"folder\": \"<pasta-do-diario>\", \"format\": \"YYYY-MM-DD\"}"
    else
        dn_fmt=$(sed -n 's/.*"format"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$DAILY_NOTES_FILE" | head -n 1)
        dn_dir=$(sed -n 's/.*"folder"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$DAILY_NOTES_FILE" | head -n 1)
        c21_fail=""; c21_warn=""

        # 1. format declarado explicitamente
        if [ -z "$dn_fmt" ]; then
            c21_warn="$c21_warn format-ausente(o default funciona, mas o requisito fica desprotegido; declare \"format\": \"YYYY-MM-DD\" em $DAILY_NOTES_FILE)"
        else
            # 2. format plano, sem separador de pasta
            case "$dn_fmt" in
                */*) c21_fail="$c21_fail format='$dn_fmt'-tem-barra(quebra 'Daily notes: Open previous/next daily note'; troque por \"YYYY-MM-DD\" e mova as dailies para uma pasta unica)" ;;
            esac
        fi

        # 3. pasta declarada existe (mesma classe da armadilha A9)
        if [ -n "$dn_dir" ] && [ ! -d "$dn_dir" ]; then
            c21_fail="$c21_fail folder='$dn_dir'-nao-existe(armadilha A9; crie a pasta ou corrija o caminho em $DAILY_NOTES_FILE)"
        fi

        # 4. nomes dos arquivos batem com o format declarado (nao-recursivo:
        #    subpastas do diario, como Resumos/, tem nomenclatura propria)
        if [ -n "$dn_fmt" ] && [ -z "$c21_fail" ] && [ -n "$dn_dir" ] && [ -d "$dn_dir" ]; then
            rx=$(fmt_to_regex "$dn_fmt") || rx=""
            if [ -z "$rx" ]; then
                c21_warn="$c21_warn token-nao-reconhecido-em-'$dn_fmt'(divergencia de nomes NAO verificada)"
            else
                total=0; diverg=0; exemplos=""
                for df in "$dn_dir"/*.md; do
                    [ -f "$df" ] || continue
                    total=$((total+1))
                    b=$(basename "$df" .md)
                    if ! printf '%s\n' "$b" | grep -Eq "$rx"; then
                        diverg=$((diverg+1))
                        [ "$diverg" -le 3 ] && exemplos="$exemplos $b"
                    fi
                done
                if [ "$diverg" -gt 0 ]; then
                    c21_warn="$c21_warn $diverg-de-$total-daily(s)-fora-do-format(ex.:$exemplos — dailies orfas que a navegacao nao alcanca; renomeie-as para '$dn_fmt' ou ajuste o format)"
                fi
            fi
        fi

        if [ -n "$c21_fail" ]; then
            result C21 FAIL "daily notes:$c21_fail"
        elif [ -n "$c21_warn" ]; then
            result C21 WARN "daily notes:$c21_warn"
        else
            result C21 PASS "daily notes: format='$dn_fmt' plano${dn_dir:+, pasta '$dn_dir' existe}${dn_dir:+, nomes conferem}"
        fi
    fi
fi

# -------------------------------------------------------------- veredicto ---

out "-------------------------------------------------------------"
out "PASS=$PASS_N  WARN=$WARN_N  FAIL=$FAIL_N"

if [ "$FAIL_N" -gt 0 ]; then
    out "veredicto: FAIL"
    exit 1
fi
if [ "$WARN_N" -gt 0 ]; then
    if [ "$STRICT" -eq 1 ]; then
        out "veredicto: FAIL (--strict: WARN conta como FAIL)"
        exit 1
    fi
    out "veredicto: WARN"
    exit 2
fi
out "veredicto: PASS"
exit 0
