---
title: "IOP - Integration with Legacy Systems"
url: "#9-integration-with-legacy-systems"
date: "2025-11-19"
---

# 9. Integration with Legacy Systems

### 9.1 Legacy System Landscape

| Legacy System | Purpose | IOP Interaction | Sync Direction |
|---------------|---------|-----------------|----------------|
| **Zara 1** | Campaign planning, sales projections | Read projections, create products from files | Legacy → IOP |
| **PREPE (Prepedido)** | Purchase order management | Bidirectional sync of orders | IOP ↔ Legacy |
| **Maestro de Artículos** | Master article data | Create/update MOKAs and references | IOP → Legacy |
| **Gestión de Entregas** | Delivery management (post-formalization) | Read-only after formalization | Legacy → IOP |
| **Facturación** | Store delivery grouping | Read product/order data | Legacy → IOP |
| **ONE** | Sales analytics | Read sales data for planning | Legacy → IOP |
| **DISTRIC** | Distribution to stores | No direct sync | Separate system |

### 9.2 Data Synchronization Matrix

| IOP Action | Legacy Impact | Sync Method | Latency |
|------------|---------------|-------------|---------|
| Create Product | Nothing (until MOKA created) | N/A | N/A |
| Create MOKA | Creates Formalized Article in Maestro | Real-time API | < 2 seconds |
| Create Purchase Order | Creates Order in PREPE | Real-time API | < 2 seconds |
| Edit Order (pre-formalization) | Updates PREPE order | Real-time API | < 2 seconds |
| Formalize Order | Locks PREPE order | Real-time API | < 2 seconds |
| Edit Order (post-formalization) | Must use Gestión de Entregas | Manual in legacy | N/A |
| Assign Fabric | Creates fabric link in PREPE | Real-time API | < 2 seconds |
| Create Size Curve | Updates PREPE order quantities | Real-time API | < 2 seconds |

### 9.3 Key Integration Challenges

| Challenge | Description | Current Status | Mitigation |
|-----------|-------------|----------------|------------|
| **Color changes** | Legacy color modifications break IOP-Legacy sync | ⚠️ High frequency issue | User training, improve error messages |
| **Concurrent edits** | Same order edited in IOP + Legacy simultaneously | ⚠️ Occasional conflicts | Lock mechanism in progress |
| **Double reference** | Legacy double-ref changes create orphan IOP products | ⚠️ Data pollution | Automated cleanup + alerts |
| **Fabric sync failures** | Fabric assignments sometimes fail to sync | ⚠️ Medium frequency | Retry mechanism, manual reconciliation |
| **Family edit lock** | Cannot change family after MOKA creation | ⚠️ Workflow blocker | Allow pre-MOKA editing (implemented Q2 2025) |
