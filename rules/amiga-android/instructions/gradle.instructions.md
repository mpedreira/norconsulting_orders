---
description: "Use when editing Android Gradle files or version catalogs and you need operational guidance aligned with the Android build rules."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "gradle", "version-catalog", "bom", "build"]
applyTo: "**/build.gradle.kts,**/build.gradle,**/settings.gradle.kts,**/gradle.properties,**/gradle/libs.versions.toml,**/libs.versions.toml"
---

# Gradle Instructions - [PROJECT_NAME]

Use this instruction as an operational companion to [../amiga-android-rules-build.md](../amiga-android-rules-build.md).
Keep policy and mandatory decisions in the top-level rules. Use this file for safe snippets, checks, and day-to-day commands.

## Before Editing

- Confirm whether the repository already centralizes plugins, SDK values, or dependency versions in convention plugins or shared build logic.
- If the project already imports the ITX BoM, add ITX libraries through the BoM instead of hard-coded versions.
- If the change affects local unit tests, stay aligned with [kotlin-tests.instructions.md](kotlin-tests.instructions.md): standard Android unit tests use JUnit 4, not JUnit 5 / Jupiter.

## Common Module Snippets

### Inditex plugins

```kotlin
plugins {
	id("inditex.publish")
	id("inditex.jacoco")
	id("inditex.sonar")
	id("inditex.spotless")
	id("inditex.versions")
	id("inditex.detekt")
	id("inditex.bom")
}
```

Adapt the final set to the module type and to any existing shared build logic.

### ITX BoM and catalog-based dependencies

```kotlin
dependencies {
	implementation(platform(libs.itx.bom))
	implementation(libs.itx.components)
	implementation(libs.itx.auth)
	implementation(libs.itx.network)
	implementation(libs.itx.observability)
}
```

Prefer `libs.*` aliases over raw dependency strings.
If an ITX dependency is already managed by the BoM, do not add an explicit version to that artifact.

### Android block

```kotlin
android {
	namespace = "com.inditex.<domain>.<feature>"
	compileSdk = libs.versions.compileSdk.get().toInt()

	defaultConfig {
		minSdk = libs.versions.minSdk.get().toInt()
		targetSdk = libs.versions.targetSdk.get().toInt()
		testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
	}
}
```

Keep shared SDK values centralized when the repository already follows that pattern.

### Unit-test dependency direction

```kotlin
dependencies {
	testImplementation(kotlin("test"))
	testImplementation(libs.mockk)
	testImplementation(libs.kotlinx.coroutines.test)
}
```

Do not add `useJUnitPlatform()` or Jupiter dependencies unless the repository has a documented exception.

## Version Catalog Guidance

- Keep versions, libraries, and plugin aliases in `gradle/libs.versions.toml` when the repository is catalog-driven.
- Prefer adding aliases over repeating coordinates in module files.
- Keep ITX aliases named by capability, not by transient implementation detail.

Minimal example:

```toml
[versions]
compileSdk = "35"
minSdk = "26"
targetSdk = "35"

[libraries]
itx-bom = { module = "com.inditex:itx-bom" }
```

## Common Commands

```bash
./gradlew assembleDebug
./gradlew testDebugUnitTest
./gradlew jacocoDebugFullCoverageReport
./gradlew spotlessApply
./gradlew check
./gradlew dependencyUpdates
```

Use the narrowest task that proves the change before escalating to a full build.

## Coverage and Local Setup

- Keep generated-code and DI exclusions in shared coverage configuration when the repository already has one.
- Never commit `local.properties`.
- Use `local.properties` only for machine-specific values such as `sdk.dir`, never for credentials or business configuration.

## Delegation

- Use [../amiga-android-rules-build.md](../amiga-android-rules-build.md) for build policy and required plugins.
- Use [../amiga-android-rules-itx-first.md](../amiga-android-rules-itx-first.md) before choosing custom libraries over ITX libraries.
- Use [kotlin-tests.instructions.md](kotlin-tests.instructions.md) and `#skill:android-testing` for Android unit-test workflow details.
