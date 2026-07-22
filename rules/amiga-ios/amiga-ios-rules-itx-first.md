---
description: "Use when editing iOS production Swift code or build files in Inditex projects and you need ITX-first policy, project identification, or Geppetto verification."
author: AMIGA Swift Team
version: 3.0
tags: ["amiga-swift", "ios", "itx-libraries", "geppetto", "foundation"]
applyTo: "**/*.swift,**/Package.swift,*.xcodeproj,application*.yml"
---

# iOS ITX-First Rules

## Core mandate

The use of ITX libraries is not optional in Inditex iOS projects.

Before writing custom UI, networking, authentication, localization, printing, observability, or utility code, check whether an ITX library or ITX component already solves the problem.

If an ITX solution exists, use it.
If no ITX solution exists after verification, document that explicitly before proposing custom code.

## Project identification

Treat the project as an Inditex iOS project when one or more of these signals appear:

- `import ITXComponents` or any `import ITX*` in source code
- ITX SPM dependencies in `Package.swift`
- `application.yml` or brand/environment configuration files at project root
- existing use of `BaseViewModel`, `BaseCoordinator`, or `ITXObservabilityManager`

Once identified, apply all iOS ITX rules in this folder.

## ITX-first workflow

1. Search the reference table in this file for a matching capability.
2. Query Geppetto when available to verify the current API or integration guidance.
3. Check the UI rules file for ITX component replacements when the need is visual.
4. Consult Engineering Mobile iOS docs when Geppetto or the local table is insufficient.

If an ITX solution is still not found, state:

`No ITX library found for [need]. Custom implementation provided. Verify with the ITX team if a library is planned.`

## Geppetto verification

When `mcp_geppetto_*` tools are available:

- verify constructors, parameters, setup flows, and usage examples before writing code
- trust Geppetto over the static table when live data conflicts with local guidance
- if Geppetto returns empty, retry with broader iOS or capability terms before falling back
- if Geppetto errors or times out, use the local table and warn that live verification was not possible

### Geppetto availability detection

Before using Geppetto, the agent **MUST** verify availability:

1. Search for tools matching the prefix `mcp_geppetto` in the available tool list.
2. If `mcp_geppetto_generic_search` (or any `mcp_geppetto_*` tool) is found → **Geppetto is available**. Proceed with queries.
3. If no matching tools are found → **Geppetto is NOT available**. Fall back to the reference table and warn the user.

### Recommended Geppetto query patterns

```text
mcp_geppetto_generic_search → "ITX[ComponentName] iOS current API usage example"
mcp_geppetto_generic_search → "ITX[ComponentName] init parameters Swift"
mcp_geppetto_generic_search → "[user need description] iOS ITX library"
mcp_geppetto_generic_search → "mlb[repo] iOS SPM import name"
mcp_geppetto_generic_search → "engineering mobile iOS [topic] documentation"
```

### Conflict resolution

| Scenario | Action |
|---|---|
| Geppetto returns **different data** than the reference table | **Trust Geppetto** (live data). Inform the user of the discrepancy. |
| Geppetto returns **empty results** | Retry with broader query terms. If still empty, fall back to reference table. |
| Geppetto returns an **error or timeout** | Fall back to reference table + warn the user. |
| Geppetto returns **partial data** | Use partial data combined with reference table. Inform the user. |

### Query frequency

- Query Geppetto **ONCE per component/library** at the **start of a task**.
- Cache the result mentally for the duration of the conversation.
- For multi-component tasks, batch-resolve all needed components at the beginning.

## Response requirements

- Explain why an ITX solution is required in Inditex projects.
- Provide imports and integration points, not just component names.
- Do not assume signatures for ITX APIs without verification.
- Prefer replacement guidance over generic third-party recommendations.

## Offline reference table

Use this table as a fallback when live verification is unavailable.

### Core libraries

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 1 | `mlb-itxcomponentsios` / `mlbcompios` | `ITXComponents` | UI components, DLS, design tokens (colors, typography, iconography, spacing) | components, DLS, UI kit |
| 2 | `mlb-itxdatautilsios` / `mlbutlsios` | `ITXDataUtils` | Base classes (`BaseViewModel`, `BaseCoordinator`), extensions, formatters | utils, utilities, data utils |
| 3 | `mlb-itxobservabilityios` / `mlbobsvios` | `ITXObservability` | Logging, HTTP metrics, screen load times, custom events, traces | observability, analytics, logging |

### Authentication & networking

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 4 | `mlb-itxauthenticationios` / `mlbauthios` | `ITXAuthentication` | SSO/OAuth2 login, token management, session handling | auth, SSO, login |
| 5 | `mlb-itxnetworkclientios` / `mlbntclios` | `ITXNetworkClient` | Async/await HTTP client with interceptor chain pattern | network, HTTP client |
| 6 | `mlb-itxsseclientios` / `mlbssecltios` | `ITXSSEClient` | Server-Sent Events via `ITXSSEConnector` | SSE, real-time, events |

### Localization & user profile

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 7 | `mlb-itxlocalizeios` / `mlbloclios` | `ITXLocalize` | Runtime text loading from L10N service | localize, L10N, i18n |
| 8 | `mlb-itxuserprofileios` / `mlbprofios` | `ITXUserProfile` | Profile views, user management | profile, user |

### Push notifications

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 9 | `mlb-itxpushnotificationios` / `mlbpnotios` | `ITXPushNotification` | Local & remote notification management | push, notifications |
| 10 | `mlb-itxoraclepushnotificationios` | `ITXOraclePushNotification` | Oracle Responsys integration | oracle push, responsys |

### Documents & scanning

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 11 | `mlb-itxpdfviewerios` / `mlbpdfios` | `ITXPDFViewer` | PDF display and interaction | PDF, document viewer |
| 12 | `mlb-itxbarcodeios` / `mlbbarcios` | `ITXBarcodeReader` | Barcode and QR code scanning | barcode, QR, scanner |
| 13 | `mlb-itxbarcodemlkitios` | `ITXBarcodeReaderMLKit` | ML-powered barcode/QR scanning | barcode MLKit |
| 14 | `mlb-itxprinterios` / `mlbprinios` | `ITXPrinter` | Printer discovery and printing | printer, printing |

### Assets & catalog

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 15 | `mlb-itxassetscatalogios` / `mlbacatios` | `ITXAssetsCatalog` | CMS resources | assets, CMS, catalog |
| 16 | `mlb-itxassetscatalogsvgkitios` | `ITXAssetsCatalogSVGKit` | SVG rendering support | SVG, assets SVG |

### Store operations

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 17 | `mlb-itxoamstoreios` / `mlbstorios` | `ITXOamStore` | Store selection and management | OAM, store selector |
| 18 | `mlb-itxstoremapsios` | `ITXStoreMaps` | Store location and indoor mapping | maps, store location |
| 19 | `mlb-itxstorecomponentsios` | `ITXStoreComponents` | Specialized store UI patterns | store UI |

### Charts & filters

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 20 | `mlb-itxchartsios` / `mlbcharios` | `ITXCharts` | Bar/pie charts, data visualization | charts, graphs |
| 21 | `mlb-itxfiltersios` / `filtersios` | `ITXFilters` | Dynamic filter bar | filters, filter bar |

### Infrastructure & updates

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 22 | `mlb-itxmdmupdaterios` / `mlbmdmios` | `ITXMDMUpdater` | App version management, forced/optional updates | MDM, updater |

### Crash reporting

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 23 | `mlb-itxcrashlyticsios` | `ITXCrashlytics` | Firebase Crashlytics integration | crashlytics |
| 24 | `mlb-itxcrashreporterios` / `mlbrelnios` | `ITXCrashReporter` | PLCrashReporter integration | crash reporter |

### Beacons

| # | GitHub Repo (SPM) | `import` Name | Description | Common Aliases |
|---|---|---|---|---|
| 25 | `mlb-itxbeaconcoreios` | `ITXBeaconCore` | Beacon foundation | beacon, BLE |
| 26 | `mlb-itxbeaconfeedbackios` | `ITXBeaconFeedback` | Beacon-based feedback | beacon feedback |
| 27 | `mlb-itxbeaconnewsios` | `ITXBeaconNews` | Beacon-based news delivery | beacon news |

## Hard replacements

- Do not use `URLSession.shared` directly when `ITXNetworkClient` is applicable.
- Do not create custom OAuth or token flows when `ITXAuthentication` is applicable.
- Do not use `Alamofire`, `Kingfisher`, or third-party charts/PDF/barcode/printing libraries before checking ITX coverage.
- Do not create custom analytics wrappers when `ITXObservabilityManager` already covers the need.
- Do not use `NSLocalizedString` when `ITXLocalize` is available.
- Do not use `AVFoundation` directly for barcode scanning when `ITXBarcodeReader` exists.
- Do not use `PDFKit` directly when `ITXPDFViewer` exists.

## Companion files

- [amiga-ios-rules-ui.md](amiga-ios-rules-ui.md)
- [amiga-ios-rules-architecture.md](amiga-ios-rules-architecture.md)
- [amiga-ios-rules-build.md](amiga-ios-rules-build.md)
