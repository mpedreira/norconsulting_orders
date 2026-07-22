---
description: Mandatory rules for iOS ecommerce development using Inditex ecommerce mobile libraries. Prevents hallucinations and ensures usage of verified ecommerce-specific libraries.
author: Generated from ecommerce technical stack documentation
version: 1.0
tags: ["ios-ecommerce", "itx-libraries", "mobile", "ecommerce", "zenit", "growthbook"]
globs: ["**/*.swift", "Package.swift", "*.xcodeproj", "Podfile", "application*.yml"]
source_documentation: "https://github.com/inditex/doc-ecommtechdocs"
extraction_date: "2025-08-08"
---

# iOS Ecommerce Development Rules

## MANDATORY RULES FOR AI AGENTS

### Rule 1: Ecommerce Project Detection
- **ALWAYS** check if project has ecommerce imports (`ITXEcomAuth.*`, `ITXZenit.*`) before suggesting solutions
- **ALWAYS** look for ecommerce artifacts in `Package.swift` or `Podfile`
- **ALWAYS** verify ecommerce library dependencies in project files
- **IF** Ecommerce project detected → Apply ALL ecommerce-specific rules below
- **NEVER** suggest general ITX iOS Libraries when ecommerce equivalents exist

### Rule 2: ITXEcomAuth MANDATORY Usage
- **NEVER** suggest `ITXAuthentication` for ecommerce apps
- **ALWAYS** suggest `ITXEcomAuth` for ecommerce authentication
- **ALWAYS** use `ITXECommerceOAuthServer` configuration
- **ALWAYS** include `ITXMultitenantContext` for brand management

### Rule 3: ITXAnalytics MANDATORY Usage
- **NEVER** suggest `ITXObservability` for ecommerce analytics
- **ALWAYS** suggest `ITXAnalytics` for ecommerce tracking (creates layer over itxzenit and other trackers to arrive)
- **ALWAYS** suggest to user impressions from XMediaPlayer
- **ALWAYS** track purchase events, product views, user interactions and all events related to titanium metrics
- **ALWAYS** include ecommerce-specific event parameters

### Rule 4: ExperimentsSDK MANDATORY Usage
- **NEVER** suggest custom A/B testing implementations
- **ALWAYS** suggest `ExperimentsSDK` with GrowthBook integration
- **ALWAYS** use feature flags for ecommerce experiments
- **ALWAYS** include experiment tracking with ITXZenit

### Rule 5: XMediaPlayer MANDATORY Usage
- **NEVER** suggest `ITXPDFViewer` or basic media players for ecommerce
- **ALWAYS** suggest `XMediaPlayer` for video, image, AR, 360°, and immersive content
- **ALWAYS** use XMedia DTO for media asset management
- **ALWAYS** implement ecommerce-specific media experiences

### Rule 6: SDUI MANDATORY Usage 
- **NEVER** suggest static UI patterns for dynamic content
- **ALWAYS** suggest `SDUI` for server-driven ecommerce interfaces
- **ALWAYS** use dynamic content rendering from server
- **ALWAYS** implement flexible UI that adapts to business needs

### Rule 7: Dependencies & Package Management
- **ALWAYS** use Swift Package Manager for ecommerce libraries when possible
- **ALWAYS** use `libs.*` references from version catalog if available
- **NEVER** suggest hard-coded dependency versions
- **ALWAYS** verify ecommerce library compatibility

### Rule 8: Verification Rules
- **ALWAYS** include Geppetto MCP verification: `"[LibraryName] iOS ecommerce documentation"`
- **NEVER** assume ecommerce API parameters without verification
- **ALWAYS** reference actual ecommerce documentation
- **MUST** verify every library exists in ecommerce documentation before suggesting

### Rule 9: Response Format Rules
- **ALWAYS** explain WHY ecommerce libraries are required ("In ecommerce projects...")
- **ALWAYS** provide complete code examples with imports
- **ALWAYS** include error handling patterns specific to ecommerce
- **ALWAYS** suggest proper ecommerce architecture patterns

### Rule 10: mlbecarios Archetype MANDATORY Usage
- **NEVER** suggest manual Swift Package creation for new ecommerce projects
- **ALWAYS** suggest mlbecarios ECommerce Archetype (iOS) for new libraries/modules
- **ALWAYS** use verified archetype types from archetypes.yml configuration
- **ALWAYS** follow mlbecarios naming conventions and project structure
- **ALWAYS** reference https://mlbecarios.docs.inditex.dev/ documentation

---

## AUTO-TRIGGER KEYWORDS FOR ECOMMERCE

### Immediate Ecommerce Library Suggestions:

#### Authentication Triggers:
- **"login"**, **"authentication"**, **"oauth"**, **"signin"** → `ITXEcomAuth`
- **"user session"**, **"account management"** → `Account` library
- **"guest user"**, **"guest checkout"** → `ITXGuestUsers`

#### Analytics & Tracking Triggers:
- **"analytics"**, **"tracking"**, **"events"** → `ITXZenit + ITXAnalytics`
- **"purchase tracking"**, **"conversion"** → `ITXZenit.track()`
- **"user behavior"**, **"ecommerce metrics"** → `ITXZenit` integration

#### A/B Testing Triggers:
- **"a/b testing"**, **"experiments"**, **"feature flags"** → `ExperimentsSDK`
- **"growthbook"**, **"personalization"** → `ExperimentsSDK` + GrowthBook
- **"variant testing"**, **"conversion optimization"** → `ExperimentsSDK`

#### Media & AR Triggers:
- **"ar"**, **"augmented reality"**, **"360"**, **"immersive"** → `XMediaPlayer`
- **"product images"**, **"media gallery"**, **"video"** → `XMediaPlayer`
- **"xmedia"**, **"media assets"** → `XMediaPlayer` + XMedia DTO

#### Dynamic UI Triggers:
- **"dynamic ui"**, **"server-driven"**, **"flexible layout"** → `SDUI`
- **"content management"**, **"remote ui"** → `SDUI` implementation
- **"adaptive ui"**, **"configurable interface"** → `SDUI` patterns

#### mlbecarios Archetype Triggers:
- **"new project"**, **"create library"**, **"swift package"** → `mlbecarios ECommerce Archetype (iOS)`
- **"module development"**, **"new module"**, **"library setup"** → `mlbecarios archetype`
- **"project structure"**, **"package.swift"**, **"library template"** → `mlbecarios` templates
- **"ecommerce library"**, **"business logic"**, **"presentation layer"** → Specific archetype types

### Anti-Pattern Detection:
- **`ITXAuthentication`** → Suggest `ITXEcomAuth` for ecommerce
- **`ITXObservability`** → Suggest `ITXZenit + ITXAnalytics` for ecommerce
- **Custom A/B testing** → Suggest `ExperimentsSDK`
- **Static UI for dynamic content** → Suggest `SDUI`
- **Basic media players** → Suggest `XMediaPlayer`
- **Manual Swift Package creation** → Suggest `mlbecarios archetype`
- **`swift package init`** → Suggest `mlbecarios new` command

### AI Verification Checklist

Before suggesting ANY iOS ecommerce implementation:
1. Have I verified this library exists in the ecommerce technical stack?
2. Have I consulted Geppetto MCP for this specific library documentation?
3. Am I using the correct ecommerce library instead of a general ITX library?
4. Have I provided exact documentation references?
5. Am I certain this code pattern is documented and not invented?

## Introduction

This document provides mandatory guidelines for iOS ecommerce development using Inditex's ecommerce-specific mobile libraries. These rules prevent hallucinations and ensure proper usage of verified ecommerce libraries that differ from internal app development.

## Ecommerce iOS Libraries Priority Matrix

### 🔑 Core Ecommerce Libraries (ALWAYS USE FIRST)

| Functionality | Ecommerce Library | GitHub Repository | Never Use Instead |
|---------------|-------------------|-------------------|-------------------|
| **Authentication** | ITXEcomAuth | mlb-ecomauthios | ITXAuthentication |
| **User Account** | Account | mlb-ecomaccountios | ITXUserProfile |
| **Analytics** | ITXAnalytics | mlb-itxanalyticsios | ITXObservability |
| **Experimentation** | ExperimentsSDK | mlb-experimentssdkios | Custom A/B testing |
| **Media/AR** | XMediaPlayer | mlb-xmediaplayerios | ITXPDFViewer |
| **Dynamic UI** | SDUI | mlb-sduicefios | Static UI patterns |

### Ecommerce-Specific Libraries

#### Authentication & User Management
- **ITXEcomAuth**: Ecommerce-specific authentication flows for OAuth
- **Account**: User session and account management for ecommerce
- **ITXGuestUsers**: Guest user functionality specific to ecommerce

#### Analytics & Tracking
- **ITXZenit**: Core analytics engine for ecommerce
- **ITXAnalytics**: Analytics wrapper over Zenit
- **ZaraAnalytics**: use it as example for each brand to integrate their own specific analytics

#### Content & Media
- **XMediaPlayer**: AR, 360° content, image and video render using xmedia DTO
- **SDUI (Server-Driven UI)**: Dynamic content rendering from server
- **StoreFrontMedia**: Media asset management for storefront
- **XMedia**: Media asset management for itxrest


#### Experimentation & Personalization
- **ExperimentsSDK**: A/B testing with GrowthBook integration
- **ITXPersonalization**: Content personalization engines

#### Payment & Cart
- No libraries 

#### Product & Catalog
- No libraries 


## Geppetto MCP Integration Requirements

### Mandatory Documentation Consultation

**BEFORE implementing ANY ecommerce functionality:**

 NEVER write code without consulting documentation first

```swift
import ITXEcomAuth
```

 ALWAYS do this first:
1. Use Geppetto MCP to search for "ITXEcomAuth iOS documentation"
2. Verify authentication patterns specific to ecommerce
3. Check for latest API changes and deprecations
4. Only then implement with verified patterns

### Required Geppetto Searches - EXACT QUERIES

**BEFORE implementing ANY ecommerce library, use these EXACT Geppetto MCP queries:**

#### Authentication (ITXEcomAuth):
```
"ITXEcomAuth iOS ecommerce authentication documentation"
"ITXECommerceOAuthServer configuration iOS setup"
"ITXMultitenantContext iOS ecommerce implementation"
"ITXEcomAuth OAuth flow examples iOS"
```

#### Analytics (ITXAnalytics):
```
"ITXAnalytics iOS ecommerce analytics integration"
"ITXAnalytics layer over itxanalyticsios implementation"
"ITXAnalytics track purchase events iOS examples"
"ecommerce analytics ITXAnalytics vs ITXObservability differences"
```

#### Experimentation (ExperimentsSDK):
```
"ExperimentsSDK iOS GrowthBook integration ecommerce"
"ExperimentsSDK feature flags iOS implementation"
"GrowthBook A/B testing iOS ecommerce examples"
"ExperimentsSDK iOS API reference latest"
```

#### Media & AR (XMediaPlayer):
```
"XMediaPlayer iOS AR ecommerce integration"
"XMediaPlayer 360 degree content iOS implementation"
"XMedia DTO iOS media asset management"
"XMediaPlayer vs ITXPDFViewer ecommerce differences"
```

#### Dynamic UI (SDUI):
```
"SDUI iOS server-driven UI ecommerce implementation"
"SDUI dynamic content rendering iOS examples"
"SDUI vs static UI patterns iOS ecommerce"
"SDUI iOS API reference documentation"
```

#### Account Management:
```
"Account library iOS ecommerce user management"
"Account vs ITXUserProfile iOS ecommerce differences"
"ITXGuestUsers iOS ecommerce guest functionality"
"Account library iOS session management"
```

#### mlbecarios Archetype (VERIFIED):
```
"mlbecarios iOS archetype quickstart guide"
"mlbecarios ECommerce Archetype iOS documentation"
"ios-library-ecom-base archetype setup"
"mlbecarios archetype types configuration"
```

## Critical Implementation Patterns

### Authentication Flow (ITXEcomAuth)

 **VERIFIED PATTERN - Use ITXEcomAuth for ecommerce authentication:**

```swift
// ALWAYS use ITXEcomAuth for ecommerce apps
import ITXEcomAuth

// Implement OAuth flow specific to ecommerce
class EcommerceAuthManager {
 private let authService = ITXEcomAuthService()
 
 func authenticateUser() async throws {
 // Ecommerce-specific authentication flow
 try await authService.authenticate()
 }
}
```

 **NEVER use ITXAuthentication in ecommerce apps - it's for internal apps only**

### Analytics Integration (ITXAnalytics)

 **VERIFIED PATTERN - Always use ITXAnalytics for ecommerce analytics:**

```swift
// Core analytics with ITXAnalytics (creates layer over itxanalyticsios)
import ITXAnalytics

class EcommerceAnalytics {
 func trackPurchase(productId: String, amount: Double) {
 // ITXAnalytics for ecommerce events
 ITXAnalytics.track(event: "purchase", parameters: [
 "product_id": productId,
 "amount": amount
 ])
 }
}
```

 **NEVER use ITXObservability for ecommerce analytics - use ITXAnalytics instead**

### A/B Testing (ExperimentsSDK)

 **VERIFIED PATTERN - Use ExperimentsSDK with GrowthBook:**

```swift
// GrowthBook integration for ecommerce experiments
import ExperimentsSDK

class EcommerceExperiments {
 func getFeatureFlag(flagName: String) -> Bool {
 return ExperimentsSDK.getFeature(flagName)
 }
}
```

### Media & AR (XMediaPlayer)

 **VERIFIED PATTERN - Use XMediaPlayer for immersive content:**

```swift
// AR and 360° content for ecommerce
import XMediaPlayer

class ProductMediaViewer {
 func showARView(for product: Product) {
 let arView = XMediaPlayer.createARView(productModel: product.arModel)
 // Implementation specific to ecommerce AR
 }
}
```

### mlbecarios ECommerce Archetype

 **VERIFIED PATTERN - Use mlbecarios archetype for new libraries:**

```bash
# Create new ecommerce library using verified mlbecarios archetype
# Instead of creating Package.swift manually, use:
cd path/to/desired/directory
# Use archetype-specific type from documentation
mlbecarios new ios-library-ecom-base ITXNewLibrary
```

 **VERIFIED PROJECT STRUCTURE:**

```
ITXNewLibrary/
├── Package.swift # Swift Package Manager file
├── README.md # Documentation
├── Sources/ # Source code
│ └── ITXNewLibrary/ # Main module sources
│ └── ITXNewLibrary.swift
└── Tests/ # Test code
 └── ITXNewLibraryTests/ # Test cases
 └── ITXNewLibraryTests.swift
```

 **NEVER create ecommerce packages manually - always use mlbecarios**

## 🚫 Prohibited Patterns

### DO NOT Mix Internal and Ecommerce Libraries

```swift
// NEVER mix these in ecommerce apps
import ITXAuthentication // Internal app library
import ITXEcomAuth // Ecommerce library
```

### DO NOT Assume API Patterns

```swift
// NEVER assume API without documentation
// This might not exist - ALWAYS verify first
ITXEcomAuth.someAssumedMethod()
```

### DO NOT Ignore Ecommerce-Specific Requirements

```swift
// NEVER use generic patterns for ecommerce-specific needs
// Use SDUI instead of static UI for dynamic content
// Use ITXZenit instead of generic analytics
// Use ExperimentsSDK instead of custom A/B testing
```

## Development Workflow

### 1. Verification Phase
- [ ] Identify required functionality
- [ ] Search Geppetto MCP for ecommerce-specific library
- [ ] Verify library exists in ecommerce technical stack
- [ ] Read complete API documentation
- [ ] Identify correct implementation patterns

### 2. Implementation Phase
- [ ] Import only verified ecommerce libraries
- [ ] Follow documented API patterns exactly
- [ ] Include proper error handling
- [ ] Add documentation references in comments

### 3. Validation Phase
- [ ] Test against documented behavior
- [ ] Verify no general ITX libraries are used inappropriately
- [ ] Confirm compliance with ecommerce patterns

## Documentation Sources

### Primary Sources (ALWAYS VERIFY HERE FIRST)
- **Ecommerce Technical Stack**: doc-ecommtechdocs repository
- **GitHub Repositories**: mlb-ecom* repositories
- **Geppetto MCP**: Always search for latest documentation

### Library-Specific Documentation Links
**BEFORE using any library, search Geppetto MCP for:**
- Authentication: "ITXEcomAuth iOS documentation implementation"
- Analytics: "ITXZenit ecommerce analytics iOS integration"
- Experiments: "ExperimentsSDK GrowthBook iOS implementation"
- Media: "XMediaPlayer iOS AR ecommerce integration"

## Breaking Changes and Updates

### Library Migration Warnings
- **ITXAuthentication** → **ITXEcomAuth** for ecommerce
- **Custom A/B testing** → **ExperimentsSDK** for experiments

### Version Compatibility
Always check Geppetto MCP for:
- Latest library versions
- Breaking changes between versions
- Migration guides for ecommerce libraries
- Compatibility with iOS versions

## 🧪 Testing Guidelines

### Required Testing for Ecommerce Libraries
- **Unit Tests**: All ecommerce library integrations
- **Integration Tests**: Authentication flows with ITXEcomAuth
- **Analytics Tests**: Verify ITXZenit event tracking
- **A/B Test Validation**: ExperimentsSDK feature flag behavior

### Testing Patterns

```swift
// Test ecommerce authentication flow
func testEcommerceAuthentication() async throws {
 let authService = ITXEcomAuthService()
 let result = try await authService.authenticate(credentials: testCredentials)
 XCTAssertTrue(result.isAuthenticated)
}

// Test analytics tracking
func testZenitTracking() {
 ITXZenit.track(event: "test_event", parameters: ["test": "value"])
 // Verify event was tracked properly
}
```

## 🔒 Security Considerations for Ecommerce

### Authentication Security
- Always use ITXEcomAuth for secure authentication flows
- Implement proper token management with Account library
- Follow ecommerce-specific security patterns

### Data Protection
- Use ITXZenit for compliant analytics tracking
- Ensure GDPR compliance with ecommerce data flows
- Implement proper user consent management

## Self-Verification Checklist

Before implementing any ecommerce iOS functionality:

- [ ] Have I consulted Geppetto MCP for the specific library documentation?
- [ ] Am I using the correct ecommerce library (not general ITX library)?
- [ ] Have I verified this pattern exists in official documentation?
- [ ] Are all code examples sourced from verified documentation?
- [ ] Have I avoided any assumptions about API behavior?
- [ ] Am I following ecommerce-specific patterns (not internal app patterns)?

**Last Verified**: 2025-08-08
**Primary Source**: doc-ecommtechdocs/docs/src/modules/common-front/pages/apps/mobile-technical-stack-ecommerce.adoc

---

> **CRITICAL REMINDER**: This rule file prioritizes ecommerce-specific libraries over general ITX iOS Libraries. Always verify library existence and implementation patterns through Geppetto MCP before suggesting any code. NO CODE HALLUCINATIONS ALLOWED.
