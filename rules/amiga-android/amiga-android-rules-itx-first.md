---
description: "Use when editing Android production code, XML, or build files in Inditex projects and you need ITX-first policy, project identification, or Geppetto verification."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "itx-libraries", "geppetto", "foundation"]
applyTo: "**/src/main/**/*.kt,**/src/main/**/*.java,**/*.xml,**/*.gradle.kts,**/*.gradle,**/settings.gradle.kts,**/application*.yml"
---

# Android ITX-First Rules

## Core mandate

The use of ITX libraries is not optional in Inditex Android projects.

Before writing custom UI, networking, authentication, localization, printing, observability, or utility code, check whether an ITX library or ITX component already solves the problem.

If an ITX solution exists, use it.
If no ITX solution exists after verification, document that explicitly before proposing custom code.

## Project identification

Treat the project as an Inditex Android project when one or more of these signals appear:

- `com.inditex.*` imports in source code
- ITX artifacts or BoM entries in `build.gradle.kts` or `libs.versions.toml`
- `application.yml` or brand/environment configuration files at project root
- existing use of `ITX*`, `mlb*`, or `ObservabilityManager`

Once identified, apply all Android ITX rules in this folder.

## ITX-first workflow

1. Search the reference table in this file for a matching capability.
2. Query Geppetto when available to verify the current API or integration guidance.
3. Check the UI rules file for ITX component replacements when the need is visual.
4. Consult Engineering Mobile Android docs when Geppetto or the local table is insufficient.

If an ITX solution is still not found, state:

`No ITX library found for [need]. Custom implementation provided. Verify with the ITX team if a library is planned.`

## Geppetto verification

When `mcp_geppetto_*` tools are available:

- verify constructors, parameters, setup flows, and usage examples before writing code
- trust Geppetto over the static table when live data conflicts with local guidance
- if Geppetto returns empty, retry with broader Android or capability terms before falling back
- if Geppetto errors or times out, use the local table and warn that live verification was not possible

Recommended query patterns:

```text
mcp_geppetto_generic_search -> "ITX[ComponentName] Android current API usage example"
mcp_geppetto_generic_search -> "ITX[ComponentName] constructor parameters Kotlin"
mcp_geppetto_generic_search -> "[user need description] Android ITX library"
mcp_geppetto_generic_search -> "MLBCOMPAND Android components"
```

## Response requirements

- Explain why an ITX solution is required in Inditex projects.
- Provide imports and integration points, not just component names.
- Do not assume signatures for ITX APIs without verification.
- Prefer replacement guidance over generic third-party recommendations.

## Offline reference table

Use this table as a fallback when live verification is unavailable.

### UI and foundation

| Key | Package / artifact | Capability |
|---|---|---|
| `MLBCOMPAND` | `com.inditex.mlbcompand.*` | UI components and design system |
| `MLBUTILAND` | `com.inditex.mlbutiland.*` | data utilities and helpers |
| `MLBOBSAND` | `com.inditex.mlbobsand.*` | observability and analytics |
| `MOBARCHAND` | `com.inditex.mlbarcrand.*` | architecture support and `ObservabilityManager` |

### Network, auth, and platform

| Key | Package / artifact | Capability |
|---|---|---|
| `ITXAUTHAND` | `com.inditex.itxauthand.*` | authentication and session management |
| `MLBDATAAND` | `com.inditex.mlbnetworkand.*` | network client and API communication |
| `MLBPNOTAND` | `com.inditex.mlbpushnotand.*` | push notifications |
| `ITXLOCAND` | `com.inditex.mlbl10nand.*` | localization and runtime L10N |

### Content and peripherals

| Key | Package / artifact | Capability |
|---|---|---|
| `MLBPDFAND` | `com.inditex.mlbpdfviewerand.*` | PDF viewing |
| `MLBREDAAND` | `com.inditex.mlbbarcodeand.*` | barcode and QR scanning |
| `MLBHWSCAND` | `com.inditex.mlbhwscannerand.*` | hardware scanner integration |
| `MLBPRINAND` | `com.inditex.mlbprinterand.*` | printer discovery and printing |
| `MLBACATAND` | `com.inditex.mlbassetsand.*` | assets catalog and CMS resources |
| `MLBGRPHAND` | `com.inditex.mlbchartsand.*` | charts and data visualization |

### User, store, and app management

| Key | Package / artifact | Capability |
|---|---|---|
| `MLBPROFAND` | `com.inditex.mlbuserprofand.*` | user profile |
| `MLBSTORAND` | `com.inditex.mlbstoreselectorand.*` | store selection |
| `MLBDEVIAND` | `com.inditex.mlbdeviceconfigand.*` | device configuration |
| `MLBSDAYAND` | `com.inditex.mlbstoredayand.*` | store day operations |
| `MLBRELNAND` | `com.inditex.mlbreleasenotesand.*` | release notes |
| `MLBRATEAND` | `com.inditex.mlbratingand.*` | app rating and feedback |
| `MLBMDMAND` | `com.inditex.mlbupdaterand.*` | MDM updater |
| `MLBBOMAND` | `com.inditex:itx-bom` | version alignment via BoM |

## Hard replacements

- Do not use direct `Retrofit.Builder()` when `ITXNetworkClient` is applicable.
- Do not create custom OAuth or token flows when `ITXAuthManager` is applicable.
- Do not use third-party charts, PDF, barcode, or printing libraries before checking ITX coverage.
- Do not create custom analytics wrappers when `ObservabilityManager` or ITX observability already covers the need.

## Companion files

- [amiga-android-rules-ui.md](amiga-android-rules-ui.md)
- [amiga-android-rules-architecture.md](amiga-android-rules-architecture.md)
- [amiga-android-rules-build.md](amiga-android-rules-build.md)