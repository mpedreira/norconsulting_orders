---
title: "IOP - Business Rules & Constraints"
url: "#8-business-rules--constraints"
date: "2025-11-19"
---

# 8. Business Rules & Constraints

### 8.1 Product & MOKA Rules

| Rule | Description | System Enforcement |
|------|-------------|-------------------|
| **Product without MOKA** | Products can exist before any purchase negotiation | ✅ Allowed |
| **MOKA creation = Article formalization** | Once MOKA created, legacy article moves from "Draft" to "Formalized" | ✅ Automatic |
| **One product, multiple MOKAs** | Same product can have different MOKAs (different suppliers/countries) | ✅ Supported |
| **MOKA = one supplier** | Each MOKA tied to single supplier | ✅ Enforced |
| **Double reference linking** | Two MOKAs can be linked as "double reference" = same product | ✅ Semi-manual |
| **Product-MOKA sync** | Product data changes must sync to all related MOKAs | ⚠️ Partial (ongoing work) |

### 8.2 Purchase Order Rules

| Rule | Description | System Enforcement |
|------|-------------|-------------------|
| **Max 10 parallel orders** | Cannot create more than 10 orders simultaneously (performance limit) | ✅ UI enforced |
| **Formalization = commitment** | Formalized order cannot be canceled, only edited via Legacy | ⚠️ Manual override needed |
| **Order number sync** | IOP order number = PREPE order number | ✅ Automatic |
| **Fabric assignment types** | Own Purchase / Nominated / Vertical Supplier | ✅ Validated |
| **Date hierarchy** | Handover ≤ Service ≤ Invoicing | ⚠️ Soft validation |
| **Size curve required** | All orders must have size distribution | ✅ Mandatory field |

### 8.3 Sample Management Rules

| Rule | Description | System Enforcement |
|------|-------------|-------------------|
| **Sample must be requested** | Sample without request = No QR code = Traceability issues | ⚠️ Warning only |
| **QR code required** | All samples should have QR for scanning | ⚠️ Strongly recommended |
| **One quality sample per product** | Designer marks ONE sample for quality validation | ✅ UI enforced |
| **Supplier feedback sequence** | Supplier can only respond to requests, not initiate | ✅ Enforced |
| **Sample discard notification** | Discarded samples notify supplier automatically | ✅ Automatic |

### 8.4 Collection Rules

| Rule | Description | System Enforcement |
|------|-------------|-------------------|
| **Gap → one collection** | Gap cannot be shared across collections | ✅ Enforced |
| **Gaps created within collection** | Cannot create external gap and assign later | ✅ UI flow enforced |
| **Collection = one buying group** | All products in collection must share buying group | ✅ Validated |
| **Color variant uniqueness** | Same color variant cannot appear in 2 collections (same campaign) | ✅ Legacy constraint |
| **Lane family filter** | Products auto-sort to lanes based on family | ✅ Automatic |

### 8.5 Sharing & Visibility Rules

| Rule | Description | System Enforcement |
|------|-------------|-------------------|
| **Design auto-share** | All developments visible to same-hierarchy designers | ✅ Automatic |
| **Purchase auto-share** | All products visible to buyers in same department | ✅ Automatic |
| **Quality manual share** | Designer must explicitly share with Quality | ✅ Manual action |
| **Supplier share requirements** | Must select: supplier, office, colors, technical sheet | ✅ Wizard enforced |
| **Local office visibility** | Office sees products shared with suppliers in their country | ✅ Automatic |

### 8.6 Legacy Integration Rules

| Rule | Description | Impact |
|------|-------------|--------|
| **Color change in PREPE** | Changing color in legacy breaks IOP sync | ⚠️ Major issue (frequent) |
| **Formalized article edit** | Once formalized in legacy, family cannot change in IOP | ⚠️ Workflow blocker |
| **Legacy master data sync** | Changes to suppliers, fabrics in legacy may not reflect in IOP | ⚠️ Data inconsistency |
| **Double reference management** | Creating/breaking double refs in legacy creates orphan products in IOP | ⚠️ Data pollution |
