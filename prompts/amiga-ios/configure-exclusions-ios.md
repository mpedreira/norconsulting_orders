---
mode: 'prompt'
description: "Use when you need to configure Xcode and Sonar coverage exclusions for an iOS project while preserving meaningful unit-test coverage metrics."
---

# Configure Coverage Exclusions — iOS

> **Canonical skill**: `#skill:ios-coverage-analysis` in `Exclusions` mode
> **Shared contract**: `skills/mobile-shared/references/mobile-coverage-exclusions-contract.md`
> **Reference authority**:
> - `skills/ios-coverage-analysis/references/exclusion-categories.md`
> - `skills/ios-coverage-analysis/references/sonar-config.md`
> **Optional validation skills**: `#skill:ios-testing`, `#skill:ios-coverage-analysis`

Configure code coverage exclusions for Xcode or SPM projects to keep coverage metrics focused on unit-testable Swift code.

## Preflight

Before modifying files, validate all of the following:

1. The iOS exclusions references listed above are available.
2. The project shape can be resolved as Xcode workspace, Xcode project, or Swift package.
3. `sonar-project.properties` exists or can be created safely when Sonar is used.
4. Xcode scheme or target coverage configuration can be inspected or documented.

If any preflight item fails, stop before editing files and report the blocker.

## Workflow

1. Follow `skills/mobile-shared/references/mobile-coverage-exclusions-contract.md` and the iOS exclusions references as the operational authority.
2. Detect workspace, project, or SPM shape before proposing exclusions.
3. Scan for exclusion candidates using the canonical iOS categories.
4. Update Sonar coverage exclusions and, when applicable, document or align Xcode scheme coverage settings.
5. Keep effective exclusions logically aligned across local coverage and Sonar analysis.
6. Validate the resulting configuration and recalculate the realistic target after exclusions.

## Mandatory Outcomes

1. Every exclusion added is evidence-based and justified.
2. Xcode and Sonar coverage intent remain logically aligned.
3. No unit-testable ViewModels, UseCases, Repositories, Managers, or other business logic are excluded only to improve the metric.
4. The summary states project shape, files modified, applied categories, and any validation blocker.

## Output Contract

Return:

1. Project shape
2. Files modified
3. Exclusion categories applied
4. Validation performed or blockers found
5. Updated realistic coverage target