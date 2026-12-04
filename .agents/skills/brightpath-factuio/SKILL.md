---
name: brightpath-factuio
description: >-
  Fan Factuio work out to Cursor cloud agents via brightpath (not Daytona/E2B).
  Use when the user says fan out, brightpath, cloud agents, parallel Factuio
  slices, multi-agent Factuio, or runs /brightpath-factuio. Defaults repo
  BrightforestX/factuio, sandbox bootstrap, sequential agent launch.
---

# Brightpath → Factuio cloud agents

Default path for **parallel / multi-slice** Factuio work. Single-file local edits stay local.

## Defaults

| Item | Value |
|------|--------|
| Repo | `https://github.com/BrightforestX/factuio` |
| Branch | `main` |
| Binary | `$BRIGHTPATH` or `…/brightpath_cli/brightpath` |
| Auth | source `brightpath_cli/.env` (`CURSOR_API_KEY` / `BRIGHTPATH_API_KEY`) — never commit |
| Model | `composer-2.5` |
| Launch | sequential `brightpath agent launch` via `scripts/brightpath-launch.mjs` (not flaky `agent batch`) |

Sandbox contract: sibling Factuio repo `sandbox/AGENTS.md` (boot `scripts/sandbox-up.sh` inside each cloud agent).

## Steps

1. **Prompts file** — write or extend `factuio/.brightpath/<wave>.txt` (one prompt per non-comment line).
2. **Prefix every prompt** with:
   `Boot in-sandbox stack via \`scripts/sandbox-up.sh\`; use \`sandbox/env.sandbox\`; do not call shared cloud Surreal. Then: `
3. **Dry-run cost:**
   ```bash
   source "$BRIGHTPATH_CLI/.env"  # or path below
   export BRIGHTPATH_API_KEY="${BRIGHTPATH_API_KEY:-$CURSOR_API_KEY}"
   BP="${BRIGHTPATH:-/Users/clifforddalsoniii/Documents/Brightforest/projects/apps/cli/brightpath_cli/brightpath}"
   "$BP" run --dry-run --rounds 1 --agents-per-round N \
     --prompts-file factuio/.brightpath/<wave>.txt \
     --repo https://github.com/BrightforestX/factuio
   ```
4. **Launch:**
   ```bash
   cd factuio && node scripts/brightpath-launch.mjs .brightpath/<wave>.txt
   ```
   IDs land in `~/.grok/long-running-background-tasks/brightpath-factuio-*.ids.json`.
5. **Poll:** `"$BP" agent status <id>`; on FINISHED, `gh pr list --repo BrightforestX/factuio` and `"$BP" agent logs <id>`.
6. **Canary:** `cd factuio && node scripts/brightpath-canary.mjs` before a large wave.

## Rules

- Soft-pass forbidden. Durable Surreal/Redis greens require sandbox preflight in the agent VM.
- Do not use Daytona/E2B/Northflank as the default fan-out for Factuio.
- Do not put API keys in `.brightpath.yaml` or the prompts file.

