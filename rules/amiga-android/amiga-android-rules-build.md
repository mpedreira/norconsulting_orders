---
description: "Use when editing Android build files, version catalogs, manifests, or ProGuard rules and you need Inditex plugin, BoM, or packaging guidance."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "gradle", "bom", "plugins", "manifest", "proguard"]
applyTo: "**/build.gradle.kts,**/build.gradle,**/settings.gradle.kts,**/gradle.properties,**/gradle/libs.versions.toml,**/libs.versions.toml,**/AndroidManifest.xml,**/proguard*.pro"
---

# Android Build Rules

## Dependency management

- Use the ITX BoM for ITX library version alignment.
- Do not hard-code explicit ITX library versions when BoM is in use.
- Prefer `libs.*` aliases from the version catalog over raw dependency strings.
- Keep Android build constants centralized in the catalog or shared build logic when the project already follows that pattern.

```kotlin
dependencies {
    implementation(platform(libs.itx.bom))
    implementation(libs.itx.components)
    implementation(libs.itx.auth)
    implementation(libs.itx.network)
    implementation(libs.itx.observability)
}
```

## Required Inditex plugins

Apply the Inditex quality and automation plugins instead of re-implementing the same configuration manually.

- `inditex.publish`
- `inditex.jacoco`
- `inditex.sonar`
- `inditex.spotless`
- `inditex.versions`
- `inditex.detekt`
- `inditex.bom`

## Build configuration policy

- Use the version catalog for plugin and library coordinates when the project is catalog-driven.
- Keep `compileSdk`, `minSdk`, and similar shared values centralized where possible.
- Avoid module-specific drift in quality tooling unless there is a documented exception.

## Manifest and packaging essentials

- Declare only the permissions and activities required by the chosen ITX libraries.
- Keep auth and networking entries aligned with the actual ITX integrations used by the app.
- Use ProGuard or R8 rules that preserve required ITX classes without broadening them more than needed.

Minimal examples:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

```proguard
-keep class com.inditex.** { *; }
-keepclassmembers class com.inditex.** { *; }
```

## Build anti-patterns

- Mixing BoM-managed ITX dependencies with explicit hard-coded ITX versions
- Replacing Inditex plugins with manual Jacoco, Sonar, or formatting configuration without a strong reason
- Adding direct third-party network or auth setup before checking ITX integration
- Letting manifest or ProGuard entries drift away from the libraries actually in use

## Delegation

- Use [instructions/gradle.instructions.md](instructions/gradle.instructions.md) for detailed Gradle snippets and operational build commands.
- Use [amiga-android-rules-itx-first.md](amiga-android-rules-itx-first.md) when choosing the correct ITX library before editing build files.