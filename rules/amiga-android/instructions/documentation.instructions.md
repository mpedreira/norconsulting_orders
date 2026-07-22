---
applyTo: "docs/**/*.adoc,docs/**/*.md,**/antora.yml,README.md"
---

# Documentation instructions

Guidelines for creating and maintaining documentation using AMIGA Tech Docs (Antora + AsciiDoc).

## Documentation stack

- **AMIGA Tech Docs (ATD)**: Inditex corporate documentation platform
- **Antora**: Static site generator for technical documentation
- **AsciiDoc**: Content format (.adoc files)
- **PlantUML + Kroki**: Diagram rendering (remote service)
- **AMIGA Tech Docs CLI 3.31.0**: Local build tooling

## Build-breaking rules (MUST follow)

These rules prevent FATAL build errors. Violating any of them will cause the Antora build to fail.

### PlantUML diagrams: ALWAYS use PNG format

The AMIGA playbook sets `kroki-default-options: inline`. SVG format triggers `$$read_svg_contents` which fails with `SecurityError: Jail is not an absolute path` because Antora resolves module paths as relative, not absolute.

```asciidoc
// FATAL error
[plantuml, my-diagram, svg]

// CORRECT
[plantuml, my-diagram, png]
```

### PlantUML: NEVER use preprocessor directives

`!define`, `!include`, `!includeurl`, `!import` inside `[plantuml]` blocks cause SecurityError in AsciiDoctor path resolution.

```asciidoc
// FATAL error
!define RECTANGLE class
!define ICONURL https://...
!include <stdlib>

// Use native PlantUML syntax only
rectangle "Name" as alias
```

### PlantUML: ALWAYS use a globally unique ID

```asciidoc
// No ID = build issues
[plantuml]

// Same ID in different files = collision
[plantuml, architecture, png]

// Unique ID: {module}-{topic}-{type}
[plantuml, arch-mvi-pattern, png]
```

### No backup/temp files in pages/ directories

Antora processes ALL files in `pages/`. Remove `.backup`, `.bak`, `.tmp`, `.old` files.

### No unescaped attribute references

`{variable}` is interpreted as AsciiDoc attribute. Use backticks `` `variable` `` or `\{variable\}` or `pass:[{variable}]`.

### Cross-references must point to existing files

```asciidoc
// Same module
xref:page-name.adoc[Link text]

// Different module
xref:module:page-name.adoc[Link text]

// NEVER use relative paths
xref:../overview/about.adoc[About]
```

### All blocks must be properly closed

Every `----`, `====`, `....` must have a matching closing delimiter. Unterminated blocks cause cascading rendering errors.

## Content integrity rules

### NEVER invent content

- No fabricated emails, team names, office hours, SLAs
- No fabricated metrics (ROI, percentages, cost savings)
- No fabricated channel URLs
- Inditex uses **Microsoft Teams**, NEVER Slack
- Use `_TODO: Add [information]_` for unknown data

### Page length: max 300 lines

Split pages proactively during planning, not after review:
1. Create `index.adoc` as overview linking to subpages
2. Each subpage: ONE topic, ~150-250 lines
3. Naming: `topic-subtopic.adoc` (e.g., `authentication-security.adoc`)

### Titles: lowercase (except proper nouns)

```asciidoc
// = Authentication Guide
// = Authentication guide
// = OAuth 2.0 configuration
```

### Navigation icons: first level ONLY

```
 What is it? Setup
️ Architecture Features
‍ Development Migration
 Release notes Known issues
 FAQs Contact & support
 How to Integrations
```

### Ordered lists: sequential numbering (1, 2, 3...)

Never skip numbers. AsciiDoc produces warnings.

### All blocks must be closed

Every `----`, `====`, `....` must have a matching closing delimiter.

## Project structure

```
docs/
├── src/
│ ├── antora.yml # Component config
│ └── modules/
│ ├── ROOT/ # Main entry + nav
│ ├── what_is_it/ # Overview + Value
│ ├── setup/ # Installation
│ ├── arch/ # ️ Architecture (MOB)
│ ├── features/ # Feature catalog (MOB)
│ ├── howto/ # Usage guides (MLB)
│ ├── development/ # ‍ Dev practices (MOB)
│ ├── migrations/ # Version migration
│ ├── release-notes/ # Changelog
│ ├── faq/ # Configuration FAQs
│ ├── issues/ # Troubleshooting
│ └── contact/ # Support
├── amiga-docs-playbook.yml # Production build
└── amiga-docs-playbook-local.yml # Local dev server
```

## AsciiDoc format

### Standard page header
```asciidoc
= Page title in lowercase
:page-show-toc: true
:page-show-breadcrumbs: true
:page-show-pagination: true

Introductory paragraph.
```

### Code blocks
```asciidoc
[source,kotlin]
----
class Example {
 suspend fun doSomething(): Result<Data> {
 return runCatching {
 // Implementation with error handling
 }
 }
}
----
```

Always include: language identifier, error handling, real class/method names, import statements when relevant.

### PlantUML diagram (CORRECT format)
```asciidoc
[plantuml, unique-module-topic-id, png]
----
@startuml
skinparam backgroundColor transparent
rectangle "Component A" as A
rectangle "Component B" as B
A --> B : interaction
@enduml
----
```

### Tables
```asciidoc
[cols="30%,70%"]
|===
| Header 1 | Header 2

| Cell 1
| Cell 2
|===
```

### Admonitions
```asciidoc
NOTE: Additional information.
TIP: Practical improvement tip.
IMPORTANT: Critical information.
WARNING: Potential issue warning.
CAUTION: May cause data loss or problems.
```

## Build commands

```bash
# Local development server (strict, processes local files)
cd docs && npm run start

# Production build (less strict, fetches from git tags)
cd docs && npm run build
```

**Important:** A change that passes `npm run build` may still fail `npm run start` because the local build processes current working files while the remote build uses tagged commits.

## Post-generation validation

```bash
# Verify no SVG PlantUML blocks
grep -rn "\[plantuml,.*svg\]" docs/src/modules --include="*.adoc"

# Verify no preprocessor directives
grep -rn "!define\|!include\|!import" docs/src/modules --include="*.adoc"

# Verify no backup files
find docs/src/modules -name "*.backup" -o -name "*.bak" -o -name "*.tmp"

# Build test
cd docs && npm run start
```

## File naming

- Pages: `kebab-case.adoc` (e.g., `quick-start.adoc`)
- Images: `descriptive_name.png` (e.g., `architecture_diagram.png`)
- Modules: `snake_case` (e.g., `release_notes`)

## Language

- All documentation in **English**
- Code comments in English
- Consistent terminology

## References

- [AMIGA Tech Docs](https://amiga-techdocs.docs.inditex.dev/tech-docs/latest/home.html)
- [AsciiDoc Syntax](https://docs.asciidoctor.org/asciidoc/latest/syntax-quick-reference/)
- [Antora Documentation](https://docs.antora.org/)
