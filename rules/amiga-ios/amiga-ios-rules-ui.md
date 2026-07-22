---
description: "Use when editing iOS SwiftUI code and you need ITX components, design system tokens, list rules, or UI replacement guidance."
author: AMIGA Swift Team
version: 3.0
tags: ["amiga-swift", "ios", "ui", "swiftui", "design-system", "itx-components"]
applyTo: "**/*.swift"
---

# iOS UI Rules

## Mandatory UI policy

- Prefer ITX components over native SwiftUI components.
- Use ITX design tokens over hard-coded color, spacing, or typography values.
- Include SwiftUI previews with ITX Components for reusable UI.
- Always include accessibility labels on interactive elements.

## Direct replacements

| Instead of | Use |
|---|---|
| `Button("Title") { }` (unstyled) | `Button("Title") { }.buttonStyle(ITXPrimaryButtonStyle())` |
| `TextField("Input", text:)` | `ITXTextFieldView(style: .border(placeholder:), text:, errorMessage:)` |
| `List { }` / `LazyVStack` | `ITXListView + ITXListSectionView + ITXListRowView` |
| `Color.blue` / `Color.red` / `Color.green` | `Color(.dynamic.content1)` / `Color(.dynamic.semanticDanger)` / `Color(.dynamic.semanticSuccess)` |
| `UIColor.systemBlue` | `Color(.dynamic.content1)` |
| `Font.system(size:)` / `.font(.title)` | `ITXTypography.titleMd.font` / `ITXTypography.bodyMd.font` |
| `Image(systemName:)` / SF Symbols | `Image(ITXIconography.Category.name.image)` |
| `URLSession.shared` | `ITXNetworkClientImpl(interceptors: [...])` |
| `NSLocalizedString` | `ITXLocalize` |
| `Alert` / `.alert()` | Native `.alert()` (ITXAlert is deprecated) |

## Design system tokens

### Colors

- `Color(.dynamic.content1)` for primary text
- `Color(.dynamic.content2)` for secondary text
- `Color(.dynamic.background1)` for main backgrounds
- `Color(.dynamic.background2)` for secondary backgrounds
- `Color(.dynamic.border1)` for main borders
- `Color(.dynamic.semanticDanger)` / `semanticSuccess` / `semanticWarning` / `semanticHighlight` for semantic states
- `Color(.dynamic.contentHover)` / `contentActive` / `contentDisabled` for interaction states
- `Color(.light.content1)` / `Color(.dark.content1)` to force a specific mode

### Typography

| Style | Usage |
|---|---|
| `titleLg` / `titleMd` / `titleSm` / `titleXsm` | Screen headers and titles |
| `bodyLg` / `bodyLgHigh` / `bodyMd` / `bodyMdHigh` | Main content text |
| `detailMd` / `detailMdHigh` | Secondary content and details |
| `labelLg` / `labelLgHigh` / `labelMd` / `labelMdHigh` | Labels and captions |

```swift
Text("Title").font(ITXTypography.titleLg.font)
Text("Body").font(ITXTypography.bodyMd.font)
Text("With max size").font(ITXTypography.bodyMd.font(maxSize: 20))
// UIKit: label.font = ITXTypography.bodyMd.uiFont
```

### Spacing

Use `ITXSize` tokens instead of hard-coded dimensions:

```swift
.padding(ITXSize.size4.value)  // 16pt
.spacing(ITXSize.size2.value)  // 8pt
```

### Iconography

Categories: Accessibility, Actions, Alerts, Arrows, Business, Care, Communication, Connectivity, Controls, Design, Flags, Graphics, Packaging, Payments, Products, Sections, Shapes, SocialMedia, Spaces, Sustainability, Transport, Weather.

```swift
Image(ITXIconography.Design.camera.image)
Image(ITXIconography.Arrows.chevronRight.image)
Image(ITXIconography.Alerts.information.image)
// Filled variant: ITXIconography.Design.cameraFilled.image
// UIKit: ITXIconography.Controls.volumeUp.uiImage
```

## Lists and navigation

- Use `ITXListView + ITXListSectionView + ITXListRowView` for standard lists.
- Use `ITXTabBar` with `ITXTabBarItem` for bottom navigation.
- Use `ITXTabs` for tab selectors.
- Use `ITXNavigationBar` for top navigation with titles and actions.
- Use `ITXNavigationStack` with `.itxNavigationTitle()` and `.itxNavigationSubtitle()`.

## High-frequency component triggers

| Need | Preferred ITX component |
|---|---|
| button / action | `Button("").buttonStyle(ITXPrimaryButtonStyle())` |
| icon button | `Button("").buttonStyle(ITXPrimaryIconButtonStyle(icon:))` |
| input / form field | `ITXTextFieldView(style: .border(placeholder:))` |
| password | `ITXTextFieldView(style: .password(placeholder:))` |
| multiline input | `ITXMultilineTextfieldView(style: .border())` |
| search | `ITXSearchField` |
| list / items | `ITXListView + ITXListSectionView + ITXListRowView` |
| bottom sheet | `.transparentFullScreenCover` + `ITXSheetViewRepresentable` |
| toast | `ITXToast(model: ITXToastModel(message:, titleButton:, type:))` |
| banner | `.itxBanner(isPresented:, content: ITXBannerBasicContent())` |
| loading / spinner | `ITXLoader(type:, isDark:)` |
| progress | `ITXProgressBarViewRepresentable` |
| skeleton | `.skeleton(active:, type:, colors:)` |
| tabs | `ITXTabs(options:, selectedIndex:, completionHandler:)` |
| tab bar | `ITXTabBar(selectedTab:, tabs:)` |
| switch / toggle | `ITXSwitch(isOn:, isEnabled:)` |
| checkbox | `ITXCheckBoxRepresentable(isChecked:)` |
| stepper | `ITXStepper` |
| slider | `ITXSliderViewRepresentable(minValue:, maxValue:)` |
| chips / tags | `ChipView(identifier:, title:)` |
| badge | `ITXBadge` |
| pin pad | `ITXPinPadViewRepresentable` |
| color selector | `ITXColorSelector` / `ITXColorSelectorCompact` |
| grid | `ITXGridControllerRepresentable` |
| chat | `ITXMessageChat` / `ITXFooterChat` / `ChatTextEditorView` |
| calendar | `ITXCalendar` |
| card | `ITXCard` / `ITXArticleCard` |
| divider | `ITXDivider` |
| media upload | `ITXMediaUploader` |
| floating bar | `ITXFloatingBar` |
| action sheet | `.actionSheet(title:, message:, actions:, isPresented:)` |

## Known exceptions

| Native Component | Reason | Notes |
|---|---|---|
| `Alert` / `.alert()` | `ITXAlert` is deprecated | Use native SwiftUI `.alert()` modifier |

## UIViewRepresentable usage

Use `UIViewRepresentable` wrappers ONLY when the ITX library provides them explicitly:
- `ITXBarcodeReaderRepresentable`
- `ITXBarChartRepresentable`
- `ITXSplashViewRepresentable`
- `ITXGridControllerRepresentable`
- `ITXPrinterPicker`

Do not create custom `UIViewRepresentable` if a native SwiftUI ITX component exists.

## UI anti-patterns

- Do not use native SwiftUI components without ITX styling when ITX equivalents exist.
- Do not hard-code spacing, color, or font size when ITX tokens exist.
- Do not use `LazyVStack` or `List` as the default answer for lists in an ITX project.
- Do not introduce custom loaders, dialogs, or empty states before checking ITX equivalents.
- Do not use `Image(systemName:)` when ITXIconography provides the icon.

## Companion files

- [amiga-ios-rules-itx-first.md](amiga-ios-rules-itx-first.md)
- [amiga-ios-rules-architecture.md](amiga-ios-rules-architecture.md)
