---
name: inditex-software-artifacts
description: Concise catalog of Inditex software artifacts by repository prefix. Use when an AI agent needs to identify the artifact type behind prefixes such as mic-*, spa-*, app-*, lib-*, iac-* or similar, infer the repository's technical purpose, classify artifacts within an Inditex software application, or decide what responsibilities to expect before exploring a repository.
---

# Inditex Software Artifacts

## Purpose

Classify Inditex software artifact repositories by prefix and understand their technical function in the Inditex ecosystem.

A software artifact is a GitHub repository associated with a software application. The repository prefix identifies its technical purpose and gives the first signal about the kind of code, configuration, runtime, or support material the repository is expected to contain.

## Fast Use

1. Extract the prefix before the first hyphen in the repository name.
2. Find the prefix in the catalog.
3. Load the dedicated reference only when more context is needed.
4. Use the ecosystem role to orient exploration, planning, ownership questions, and risk checks.

## Catalog

| Prefix | Technical purpose | Ecosystem role | Details |
| --- | --- | --- | --- |
| `anl-*` | Analysis repository | Analytical/support material | [anl.md](references/anl.md) |
| `app-*` | Application | Product/application contracts, docs, observability, and ownership | [app.md](references/app.md) |
| `cac-*` | Configuration-as-code | Versioned configuration | [cac.md](references/cac.md) |
| `cli-*` | Heavy client | Installed or locally executed client | [cli.md](references/cli.md) |
| `clr-*` | Command-line runner | CLI-executed automation/runtime | [clr.md](references/clr.md) |
| `doc-*` | Document manager | Documentation or document-management asset | [doc.md](references/doc.md) |
| `fun-*` | Serverless functions | Event-driven cloud function runtime | [fun.md](references/fun.md) |
| `fwk-*` | Framework for SW development | Shared development framework | [fwk.md](references/fwk.md) |
| `gh-*` | GitHub CLI extensions | GitHub CLI extension package | [gh.md](references/gh.md) |
| `gha-*` | GitHub Actions | Reusable CI/CD action | [gha.md](references/gha.md) |
| `ghw-*` | GitHub workflows | Reusable CI/CD workflow | [ghw.md](references/ghw.md) |
| `iac-*` | Infrastructure-as-code | Infrastructure automation | [iac.md](references/iac.md) |
| `job-*` | Batch process | Scheduled or triggered batch execution | [job.md](references/job.md) |
| `lib-*` | Library | Reusable code package | [lib.md](references/lib.md) |
| `mic-*` | Micro-service | Bounded backend service | [mic.md](references/mic.md) |
| `mlb-*` | Mobile library | Reusable mobile package | [mlb.md](references/mlb.md) |
| `mln-*` | Machine learning | ML code, model, pipeline, or runtime | [mln.md](references/mln.md) |
| `mob-*` | Mobile application | iOS, Android, or cross-platform app | [mob.md](references/mob.md) |
| `rtl-*` | Retool space | Retool/no-code application space | [rtl.md](references/rtl.md) |
| `spa-*` | Single-page application | Browser frontend application | [spa.md](references/spa.md) |
| `srv-*` | Server application | Backend/server runtime | [srv.md](references/srv.md) |
| `tst-*` | Test suite | Automated validation asset | [tst.md](references/tst.md) |
| `wsc-*` | Web service coordination | Web-service orchestration/integration | [wsc.md](references/wsc.md) |
| `wsd-*` | Webservice for DataAccess | Data-access service boundary | [wsd.md](references/wsd.md) |
