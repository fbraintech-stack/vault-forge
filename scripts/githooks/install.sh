#!/usr/bin/env bash
# vault-forge :: githooks/install.sh
#
# Installs the enforcement layer and VERIFIES it landed (read-back).
# This is the counter-measure for R03: a clone on a new machine does not inherit
# core.hooksPath, so the copy runs with zero vetoes and nobody notices.
#
# Usage:
#   ./install.sh [--hooks-path <dir>] [--immutable-zone <path>] [--log-file <path>]
#                [--dry-run] [--quiet]
#
# Exit codes:
#   0  hooks installed AND read-back confirmed
#   1  failure (not a repo, git missing, read-back mismatch, hook not executable)
#   2  nothing to do (already installed and verified)

set -u

HOOKS_PATH=""
IMMUTABLE_ZONE=""
LOG_FILE=""
DRY_RUN=0
QUIET=0

while [ $# -gt 0 ]; do
    case "$1" in
        --hooks-path)      HOOKS_PATH="${2:-}"; shift 2 ;;
        --immutable-zone)  IMMUTABLE_ZONE="${2:-}"; shift 2 ;;
        --log-file)        LOG_FILE="${2:-}"; shift 2 ;;
        --dry-run)         DRY_RUN=1; shift ;;
        --quiet)           QUIET=1; shift ;;
        -h|--help)         sed -n '2,20p' "$0"; exit 0 ;;
        *) echo "install.sh: opção desconhecida: $1" >&2; exit 1 ;;
    esac
done

say() { [ "$QUIET" -eq 1 ] || echo "$@"; }
die() { echo "install.sh: ERRO — $*" >&2; exit 1; }

command -v git >/dev/null 2>&1 || die "git não encontrado no PATH (VETO-2)."

REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null) \
    || die "não estamos dentro de um repositório git (VETO-2)."
cd "$REPO_ROOT" || die "não consegui entrar em $REPO_ROOT"

SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)

# Default: the .githooks directory at the root of the vault repo.
[ -n "$HOOKS_PATH" ] || HOOKS_PATH=".githooks"

say "vault-forge :: instalação do enforcement"
say "  repo........: $REPO_ROOT"
say "  hooksPath...: $HOOKS_PATH"

# ------------------------------------------------------------- dry-run ------

if [ "$DRY_RUN" -eq 1 ]; then
    say ""
    say "[DRY-RUN] as ações abaixo NÃO serão executadas:"
    say "  mkdir -p $HOOKS_PATH"
    say "  copiar pre-commit de $SCRIPT_DIR para $HOOKS_PATH/pre-commit"
    say "  chmod +x $HOOKS_PATH/pre-commit"
    say "  git config core.hooksPath $HOOKS_PATH"
    [ -n "$IMMUTABLE_ZONE" ] && say "  git config vaultforge.immutablezone $IMMUTABLE_ZONE"
    [ -n "$LOG_FILE" ]       && say "  git config vaultforge.logfile $LOG_FILE"
    say "  read-back: git config --get core.hooksPath"
    exit 0
fi

# ------------------------------------------------------------- install ------

CHANGED=0

[ -d "$HOOKS_PATH" ] || CHANGED=1
mkdir -p "$HOOKS_PATH" || die "não consegui criar $HOOKS_PATH"

if [ -f "$SCRIPT_DIR/pre-commit" ]; then
    if [ "$SCRIPT_DIR/pre-commit" -ef "$HOOKS_PATH/pre-commit" ] 2>/dev/null; then
        say "  pre-commit já está no destino."
    elif [ -f "$HOOKS_PATH/pre-commit" ] \
         && cmp -s "$SCRIPT_DIR/pre-commit" "$HOOKS_PATH/pre-commit"; then
        say "  pre-commit já instalado e idêntico."
    else
        cp "$SCRIPT_DIR/pre-commit" "$HOOKS_PATH/pre-commit" \
            || die "não consegui copiar o pre-commit para $HOOKS_PATH"
        CHANGED=1
    fi
else
    [ -f "$HOOKS_PATH/pre-commit" ] \
        || die "pre-commit não encontrado em $SCRIPT_DIR nem em $HOOKS_PATH"
fi

[ -x "$HOOKS_PATH/pre-commit" ] || CHANGED=1
chmod +x "$HOOKS_PATH/pre-commit" 2>/dev/null || true

[ "$(git config --get core.hooksPath 2>/dev/null || true)" = "$HOOKS_PATH" ] || CHANGED=1
git config core.hooksPath "$HOOKS_PATH" || die "falha ao configurar core.hooksPath"

# Rastro local de execução do hook (insumo do check de bypass). Nunca versionado.
for pattern in ".vaultforge/hook-runs.log" ".vaultforge/script-runs.log"; do
    if [ ! -f .gitignore ] || ! grep -Fxq "$pattern" .gitignore 2>/dev/null; then
        printf '%s\n' "$pattern" >> .gitignore
        say "  .gitignore += $pattern"
        CHANGED=1
    fi
done

if [ -n "$IMMUTABLE_ZONE" ]; then
    [ "$(git config --get vaultforge.immutablezone 2>/dev/null || true)" = "$IMMUTABLE_ZONE" ] || CHANGED=1
    git config vaultforge.immutablezone "$IMMUTABLE_ZONE" \
        || die "falha ao gravar vaultforge.immutablezone"
fi
if [ -n "$LOG_FILE" ]; then
    [ "$(git config --get vaultforge.logfile 2>/dev/null || true)" = "$LOG_FILE" ] || CHANGED=1
    git config vaultforge.logfile "$LOG_FILE" || die "falha ao gravar vaultforge.logfile"
fi

# ------------------------------------------------------------ read-back -----
# "A ferramenta respondeu OK" não é prova. Só a releitura do estado real é.

say ""
say "read-back:"

READ_HOOKS_PATH=$(git config --get core.hooksPath 2>/dev/null || true)
say "  core.hooksPath lido de volta.: '${READ_HOOKS_PATH:-<vazio>}'"

if [ "$READ_HOOKS_PATH" != "$HOOKS_PATH" ]; then
    echo "install.sh: READ-BACK FALHOU — core.hooksPath = '${READ_HOOKS_PATH:-<vazio>}'," >&2
    echo "            esperado '$HOOKS_PATH'. Os hooks NÃO estão ativos." >&2
    exit 1
fi

if [ ! -f "$HOOKS_PATH/pre-commit" ]; then
    echo "install.sh: READ-BACK FALHOU — $HOOKS_PATH/pre-commit não existe." >&2
    exit 1
fi

if [ ! -x "$HOOKS_PATH/pre-commit" ]; then
    echo "install.sh: READ-BACK FALHOU — $HOOKS_PATH/pre-commit não é executável." >&2
    echo "            Rode: chmod +x $HOOKS_PATH/pre-commit" >&2
    exit 1
fi

READ_ZONE=$(git config --get vaultforge.immutablezone 2>/dev/null || true)
say "  vaultforge.immutablezone.....: '${READ_ZONE:-<não configurada>}'"

if [ -z "$READ_ZONE" ] && [ ! -f ".vaultforge/config" ] \
   && [ -z "${VAULTFORGE_IMMUTABLE_ZONE:-}" ]; then
    echo "install.sh: READ-BACK FALHOU — nenhuma zona imutável configurada." >&2
    echo "            O hook vai bloquear TODOS os commits até isso ser resolvido." >&2
    echo "            Rode novamente com --immutable-zone <pasta>." >&2
    exit 1
fi

say ""
if [ "$CHANGED" -eq 0 ]; then
    say "OK — nada a fazer: já estava instalado e o read-back confere."
    exit 2
fi
say "OK — hooks instalados e verificados por leitura de retorno."
say "     Teste adversarial obrigatório (F5): provoque uma violação e confirme exit 1."
exit 0
