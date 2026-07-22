---
description: "Use when editing Android UI code or layout XML and you need ITX components, design system tokens, list rules, or UI replacement guidance."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "ui", "compose", "design-system", "itx-components"]
applyTo: "**/src/main/**/*.kt,**/src/main/**/*.java,**/src/main/res/**/*.xml"
---

# Android UI Rules

## Mandatory UI policy

- Prefer ITX components over direct Material 3 components.
- Wrap UI in `ITXAppTheme`.
- Prefer ITX design tokens over hard-coded color, spacing, or typography values.
- Include previews for reusable UI when the codebase already uses preview workflows.

## Direct replacements

| Instead of | Use |
|---|---|
| `Button`, `OutlinedButton`, `FilledTonalButton` | `ITXButton` |
| `TextField` | `ITXTextField` |
| `Card` | `ITXCard` or `ITXArticleCard` |
| `LazyColumn` for standard lists | `ITXList + ITXListItem` |
| `MaterialTheme {}` | `ITXAppTheme {}` |
| `Color(0x...)` or `Color.Blue` | `MaterialTheme.colorScheme.*` |
| `16.dp`, `24.dp` | `MaterialTheme.spacing.size4`, `size6` |
| `fontSize = ...sp` | `MaterialTheme.typography.*` |
| `Icons.Default.*` for product UI | ITX iconography `R.drawable.ic_*` |

## Design system tokens

### Colors

- `MaterialTheme.colorScheme.content1()` for primary text
- `MaterialTheme.colorScheme.content2()` for secondary text
- `MaterialTheme.colorScheme.background1()` for main backgrounds
- `MaterialTheme.colorScheme.semanticDanger` / `semanticSuccess` / `semanticWarning` for semantic states

### Typography

- `headlineLarge` for top-level page headers
- `titleMedium` for section titles
- `bodyMedium` or `bodyLarge` for content
- `labelSmall` or `labelLargeHigh` for supporting labels and emphasis

### Spacing

- `size1` = 4dp
- `size2` = 8dp
- `size4` = 16dp
- `size6` = 24dp
- `size8` = 40dp

## Lists and navigation

- Use `ITXList + ITXListItem` for standard selectable or navigable lists.
- Use `ITXListItemType.CHECKBOX` for multi-selection.
- Use `ITXListItemType.RADIO` for single selection.
- Use `ITXTopBar`, `ITXBottomBar`, `ITXNavigationBottomBar`, `ITXNavigationRail`, or `ITXNavigationSideBar` before composing custom navigation chrome.

## High-frequency component triggers

| Need | Preferred ITX component |
|---|---|
| button / action | `ITXButton` |
| icon-only action | `ITXIconButton` |
| input / form field | `ITXTextField` |
| password | `ITXPasswordTextField` |
| search | `ITXSearchField` |
| list / items | `ITXList + ITXListItem` |
| dialog / modal | `ITXDialog` |
| bottom sheet | `ITXSheet` |
| snackbar / toast | `ITXSnackbar` |
| loading / spinner | `ITXLoader` |
| tabs | `ITXTabs` |
| switch / toggle | `ITXSwitch` or `ITXSwitchButton` |
| chips / tags | `ITXChips` |
| slider | `ITXSlider` |
| remote image | `ITXRemoteImage` |
| video | `ITXRemoteVideoPlayer` or `ITXLocalVideoPlayer` |
| animation | `ITXRemoteLottie` or `ITXLocalLottie` |
| empty or feedback state | `ITXFeedbackState` or `ITXFeedbackTemplate` |

## Component families

- Actions and inputs: `ITXButton`, `ITXIconButton`, `ITXTextField`, `ITXPasswordTextField`, `ITXSelect`, `ITXDatePickerTextField`, `ITXPin`
- Lists and navigation: `ITXList`, `ITXListItem`, `ITXTopBar`, `ITXBottomBar`, `ITXNavigationRail`, `ITXTabs`
- Feedback and progress: `ITXLoader`, `ITXProgressBar`, `ITXSkeleton`, `ITXSnackbar`, `ITXDialog`, `ITXSheet`, `ITXTooltip`
- Media and content: `ITXRemoteImage`, `ITXRemoteVideoPlayer`, `ITXAvatar`, `ITXDivider`, `ITXArticleCard`, `ITXChatMessage`
- Templates: `ITXSplashTemplate`, `ITXLoginScreenTemplate`, `ITXFeedbackTemplate`, `ITXGridTemplate`

## UI anti-patterns

- Do not use Material 3 by default just because it is available in Compose.
- Do not hard-code spacing, color, or font size when ITX tokens exist.
- Do not use `LazyColumn` as the default answer for lists in an ITX project.
- Do not introduce custom loaders, dialogs, or empty states before checking ITX equivalents.

## Companion files

- [amiga-android-rules-itx-first.md](amiga-android-rules-itx-first.md)
- [amiga-android-rules-architecture.md](amiga-android-rules-architecture.md)