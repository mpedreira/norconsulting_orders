# IOP (Inditex Open Platform) - Functional Documentation

## Document Information
- **Project**: IOP - Inditex Open Platform
- **Version**: 1.0
- **Date**: 19 November 2025
- **Status**: Draft

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Business Context](#business-context)
3. [Functional Domains](#functional-domains)
4. [Core Entities](#core-entities)
5. [User Roles](#user-roles)
6. [End-to-End Process Flow](#end-to-end-process-flow)
7. [Key Workflows](#key-workflows)
8. [Business Rules & Constraints](#business-rules--constraints)
9. [Integration with Legacy Systems](#integration-with-legacy-systems)
10. [Current Implantation Status](#current-implantation-status)
11. [Roadmap & Future Capabilities](#roadmap--future-capabilities)

---

## 1. Executive Summary

### 1.1 Project Overview
IOP (Inditex Open Platform) is Inditex's strategic platform for digitizing and modernizing the end-to-end product lifecycle management process across all brands (Zara, Pull&Bear, Massimo Dutti, Bershka, Stradivarius, Oysho, Zara Home).

### 1.2 Business Objectives
- **Unify scattered workflows**: Consolidate 4+ legacy applications (Zara 1, PREPE, Maestro de Artículos, etc.) into a single web-based platform
- **Accelerate time-to-market**: Reduce product development and purchasing cycles
- **Enhance collaboration**: Enable real-time coordination between designers, buyers, quality teams, suppliers, and local offices
- **Eliminate manual processes**: Replace email/WhatsApp communications and Excel-based workflows with centralized digital processes
- **Improve visibility**: Provide end-to-end transparency from product concept to store delivery

### 1.3 Success Metrics (Q1 2025)
- **1,085 purchase orders/week** created through IOP (55% of total Zara orders)
- **200+ product developments/week** managed digitally
- **100+ active designers** creating developments
- **500+ technical files** uploaded weekly
- Target: **100% adoption** across all Zara departments by end of 2025

---

## 2. Business Context

### 2.1 Inditex's Competitive Advantage
- **Fast fashion leadership**: Ability to respond quickly to market demands and trends
- **Vertical integration**: Control from design to distribution
- **Rapid product lifecycle**: From concept to store in weeks (vs. months for competitors)
- **Flexible supply chain**: Multi-circuit sourcing (long/short/factory)

### 2.2 Current Pain Points (Being Addressed)
1. **Fragmented tooling**: Designers, buyers, quality teams using different non-integrated systems
2. **Manual coordination**: Heavy reliance on email, WhatsApp, and Excel
3. **Limited visibility**: No single source of truth for product status
4. **Slow legacy systems**: Pre-installed desktop applications with poor performance
5. **Lack of supplier integration**: Minimal digital collaboration with external providers

### 2.3 Business Departments Structure
```
INDITEX
├── Brands (Zara, Pull&Bear, Massimo Dutti, etc.)
│   └── Sections (Woman, Man, Kids, etc.)
│       └── Departments/Buying Groups
│           └── Buying Codes (Team level)
│               └── Roles:
│                   ├── Buyers (Compradores) - Epicenter of process
│                   ├── Designers (Diseñadores)
│                   ├── Quality (Calidad)
│                   ├── Merchandisers
│                   ├── Pattern Makers (Patronistas)
│                   ├── Trend Analysts
│                   └── Controllers (Control de Gestión)
```

---

## 3. Functional Domains

### 3.1 Domain Map

| Domain | Purpose | Primary Users | Status |
|--------|---------|---------------|--------|
| **Planning (Planificación)** | Campaign planning, sales projections, purchase scheduling | Buyers, Controllers | MVP Q2 2025 |
| **Development (Desarrollo)** | Product design, sample management, technical specifications | Designers | Deployed (Global, Man) |
| **Inspiration (Inspiración)** | Trend research, mood boards, creative references | Designers | Deployed |
| **Collections (Colecciones)** | Collection planning, need structuring, product grouping | Buyers, Designers, Merchandisers | MVP deployed |
| **Purchasing (Compra)** | Order creation, supplier negotiation, cost simulation | Buyers | Deployed (55% adoption) |
| **Pattern Making (Patronaje)** | Pattern creation, measurements, fit specifications | Pattern Makers | Limited deployment |
| **Quality (Calidad)** | Sample validation, production inspection, defect management | Quality Teams | Deployed |
| **Invoicing (Facturación)** | Store delivery scheduling, article grouping for distribution | Distribution Controllers | Legacy system |
| **Shipment Tracking (Seguimiento de Reparto)** | Distribution monitoring, delivery status | Buyers, Commercial teams | Deployed |
| **Supplier Portal (Portal Proveedor)** | Supplier collaboration, sample submission, order visibility | External Suppliers | Deployed |

---

## 4. Core Entities

### 4.1 Entity Relationship Overview

```
Campaign (Campaña)
    ├── Collections (Colecciones)
    │   └── Lanes (Carriles) - Structural sections
    │       └── Gaps (Huecos) - Needs/placeholders
    │           └── Candidate Products
    │
    ├── Products (Productos)
    │   ├── Design Variants (Variantes de diseño / Colores)
    │   ├── Variant Groups (Grupos de Variantes)
    │   ├── References (Referencias)
    │   └── MOKAs (Modelo-Color-Quality/Talla)
    │
    └── Purchase Orders (Pedidos)
        ├── Deliveries (Entregas)
        ├── Fabrics Assignment (Asignación de Tejidos)
        └── Transport Conditions (Condiciones de Transporte)
```

### 4.2 Product Entity Deep Dive

**Product (Producto)**
- Central entity in IOP
- Created by Designer OR Buyer
- Can exist without MOKA (pre-purchase phase)
- Lifecycle states: Development → Purchase Intention → Ordered → In Production → Delivered

**Design Variant (Variante de Diseño / Color)**
- Represents different versions of the same product concept
- Usually mapped to color, but can represent fit variations, prints, etc.
- Created during design phase

**Variant Group (Grupo de Variantes)**
- Groups multiple MOKAs that are commercialized together
- Example: Same shirt made in different factories = same variant group
- Corresponds to "double reference" concept in legacy systems

**MOKA (Modelo-Color-Quality)**
- Represents a purchasable unit
- Generated when: Product + Supplier + Negotiation + Sizes are defined
- Legacy equivalent: "Artículo" in PREPE/Maestro
- Contains:
  - Price negotiation
  - Supplier assignment
  - Size range
  - Manufacturing specifications

**Reference (Referencia)**
- Individual sellable SKU (size + color combination)
- Created when MOKA is formalized
- Example: Shirt Blue Size M = 1 reference

### 4.3 Purchase Order Entity

**Purchase Order (Pedido)**
- Number synchronized with legacy PREPE system
- Contains:
  - **Dates**: Handover, Service, Invoicing
  - **Quantities**: By size (size curve)
  - **Cost**: Negotiated price + transport costs
  - **Supplier**: Factory or external provider
  - **Transport conditions**: Sea/Air/Truck, Regular/Express
  - **Fabric assignments**: If applicable
  - **Operations**: Post-arrival treatments (ironing, etc.)

**States**:
- Draft (Borrador)
- Simulated (Simulación)
- Formalized (Formalizado)
- Sent to Supplier (Enviado)
- In Production
- Shipped
- Received at CD

### 4.4 Sample Entity

**Sample (Muestra)**
- Physical product prototype
- Types:
  - **Design samples**: Pre-purchase, for presentation
  - **Quality samples**: Post-purchase, for production validation
- Lifecycle:
  - Requested → In Transit → Received → Reviewed → Approved/Rejected
- Must have QR code (generated by IOP) for traceability
- Managed by different teams depending on stage:
  - Design phase: Designer + Supplier
  - Quality phase: Quality team + Supplier

---

## 5. User Roles

### 5.1 Internal Roles

| Role | Spanish Name | Responsibilities | Primary Tools |
|------|--------------|------------------|---------------|
| **Buyer** | Comprador | Purchase orchestration, supplier negotiation, cost management | Planning, Purchasing, Shipment Tracking |
| **Designer** | Diseñador | Product creation, sample management, technical specifications | Development, Inspiration, Collections |
| **Quality Specialist** | Calidad | Sample validation, production inspection, defect management | Quality module |
| **Pattern Maker** | Patronista | Pattern creation, measurements, fit specifications | Pattern Making module |
| **Merchandiser** | Merchandiser/Merchant | Collection planning, assortment strategy | Collections |
| **Controller** | Control de Gestión | Sales/purchase planning, KPI tracking, budget control | Planning, Analytics |
| **Local Office** | Oficina Local | Supplier intermediation, quality checks, logistics coordination | Supplier Portal (partial) |

### 5.2 External Roles

| Role | Responsibilities | Access |
|------|------------------|--------|
| **Supplier** | Sample creation, production, delivery | Supplier Portal (mirror of internal data) |
| **Nominated Supplier** | Fabric/component provision to final supplier | Limited visibility |

### 5.3 Role Collaboration Matrix

| Process Phase | Designer | Buyer | Quality | Pattern Maker | Supplier | Local Office |
|---------------|----------|-------|---------|---------------|----------|--------------|
| Inspiration | Lead | - | - | - | - | - |
| Development | Lead | Consult | - | Support | Collaborate | Support |
| Sample Creation | Coordinate | - | - | Support | Execute | Intermediate |
| Purchase Intention | Support | Lead | - | - | - | - |
| Cost Negotiation | - | Lead | - | - | Collaborate | Support |
| Quality Validation | - | - | Lead | - | Respond | Inspect |
| Production | - | Monitor | Monitor | - | Execute | Inspect |
| Defect Management | - | Decide | Lead | - | Resolve | Report |

---

## 6. End-to-End Process Flow

### 6.1 Process Overview

```
┌─────────────┐
│  CAMPAIGN   │ Central & Dept define sales/product targets
│  PLANNING   │
└──────┬──────┘
       │
       ├─────────────────┬─────────────────┐
       ▼                 ▼                 ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ INSPIRATION  │   │ COLLECTIONS  │   │  PLANNING    │
│ (Optional)   │   │ (Optional)   │   │ (Zara 1)     │
└──────┬───────┘   └──────┬───────┘   └──────┬───────┘
       │                  │                  │
       └──────────┬───────┴──────────────────┘
                  ▼
       ┌──────────────────┐
       │   DEVELOPMENT    │ Designer creates product + requests samples
       │   (Desarrollo)   │
       └──────┬───────────┘
              │
              ├─── Share with → Supplier → Sample Creation
              ├─── Share with → Pattern Maker → Pattern/Measurements
              │
              ▼
       ┌──────────────────┐
       │   PRESENTATION   │ Director approves → "Purchase Intention OK"
       └──────┬───────────┘
              │
              ├──────────────────────┬──────────────────────┐
              ▼                      ▼                      ▼
       ┌─────────────┐        ┌─────────────┐       ┌─────────────┐
       │   QUALITY   │        │   BUYER     │       │  PATTERN    │
       │ (Parallel)  │        │ (Parallel)  │       │ (Parallel)  │
       └──────┬──────┘        └──────┬──────┘       └──────┬──────┘
              │                      │                      │
              │ Sample validation    │ Cost negotiation     │ Fit validation
              │                      │                      │
              └──────────┬───────────┴──────────────────────┘
                         ▼
              ┌──────────────────┐
              │ PURCHASE ORDER   │ Buyer creates order(s)
              │    (Pedido)      │
              └──────┬───────────┘
                     │
                     ▼
              ┌──────────────────┐
              │   PRODUCTION     │ Supplier manufactures
              └──────┬───────────┘
                     │
                     ├─── Quality Inspections (Origin QC)
                     │
                     ▼
              ┌──────────────────┐
              │    SHIPMENT      │
              └──────┬───────────┘
                     │
                     ▼
              ┌──────────────────┐
              │ ARRIVAL AT CD    │ Distribution Center
              │  (Meco, Arteixo, │
              │ Zaragoza, Elche) │
              └──────┬───────────┘
                     │
                     ├─── Quality Inspection (CD)
                     │   ├─── OK → Continue
                     │   └─── FAIL → Block/Re-operation/Return
                     │
                     ▼
              ┌──────────────────┐
              │   INVOICING      │ Group articles for store delivery
              │ (Facturación)    │
              └──────┬───────────┘
                     │
                     ▼
              ┌──────────────────┐
              │  DISTRIBUTION    │ 2 cycles/week to stores
              │   (Reparto)      │
              └──────────────────┘
```

### 6.2 Key Decision Points

| Decision Point | Who Decides | Impact |
|----------------|-------------|--------|
| **Purchase Intention OK** | Department Director + Buyer | Triggers quality involvement, production planning |
| **Sample Approval** | Quality Team | Allows production start |
| **Production OK** | Quality Team | Authorizes shipment |
| **CD Quality Check** | CD Quality Team | Blocks/allows distribution |
| **Re-operation vs Return** | Buyer | Cost implications, delivery delays |
| **Formalize Order** | Buyer | Commits to purchase, generates legal obligation |

---

## 7. Key Workflows

### 7.1 Product Development Workflow (Desarrollo)

**Scenario**: Designer creates a new shirt design

**Steps**:
1. **Create Product** (Mandatory fields: Buying hierarchy level, Family)
   - Designer enters product basic info
   - System generates Product ID
   - State: "Not started"

2. **Configure Product**
   - Add color variant(s)
   - Set size system (Letters/Numbers)
   - Assign campaign

3. **Upload Technical Sheet** (Ficha Técnica)
   - PDF with design specifications
   - Shared automatically with assigned suppliers

4. **Share with Supplier**
   - Select supplier(s)
   - Choose colors to share
   - Option to assign local office
   - System sends notification to supplier

5. **Request Sample** (Solicitar Muestra)
   - Define target date
   - Select colors for sample
   - Mark if quality review needed
   - System generates QR code for sample

6. **Sample Arrival & Review**
   - Supplier ships sample with QR code
   - Designer scans QR → direct access to product
   - Upload sample photos
   - Coordinate presentation

7. **Purchase Intention OK**
   - Presentation to Department Director
   - If approved → Share with Quality team
   - System marks designated sample for quality

8. **Production Coordination**
   - Quality validates samples
   - Buyer negotiates costs (parallel)
   - Pattern maker creates specs (if internal production)

### 7.2 Purchase Order Creation Workflow (Compra)

**Scenario**: Buyer creates first purchase order for a product

**Steps**:

1. **Initiate Order** (from Product or Planning)
   - Option A: From Planning view (Zara 1 file)
   - Option B: From Product detail
   - Option C: Create new product inline

2. **Product Confirmation**
   - Validate product family
   - Confirm campaign
   - Select or create design variant (color)

3. **MOKA Creation**
   - Select/create supplier
   - Define buyer code
   - Set local office (auto-filled based on supplier country)
   - Enter sale price
   - Set product attributes (denim, tariff group, lot units)
   - System creates References in IOP
   - System creates draft Article in legacy (PREPE)

4. **Size Curve Definition**
   - Select comparable product (AI recommendation available)
   - Choose vente criteria (accumulated, best 3 weeks, season only, season+sales)
   - Apply market filters (if special purchase)
   - Set quantities per size
   - System creates Purchase Order in IOP + PREPE

5. **Dates & Quantities**
   - Set handover date (when supplier delivers)
   - Set service date (when available at CD)
   - Invoicing date (when needed for facturación)
   - Delivery quantity

6. **Cost & Transport Simulation**
   - System proposes transport option based on:
     - Origin country
     - Destination
     - Historical data
   - Adjust origin, destination, transport mode (sea/air/truck)
   - Adjust service type (regular/express)
   - System calculates total cost

7. **Fabric Assignment** (if applicable)
   - Assign fabrics if type = "Own Purchase" or "Nominated"
   - Specify fabric quantity per garment
   - Link to fabric supplier

8. **Review & Create**
   - System validates label configuration
   - Create order
   - Order visible in Purchase Order list
   - Order synced to PREPE with same order number

**Post-Creation Actions**:
- Edit order (before formalization)
- Formalize order (commits to purchase)
- Send to supplier (notification)
- Create additional deliveries
- Create repeat orders (faster with pre-filled data)

### 7.3 Multi-Order Creation (Repeat Purchase)

**Scenario**: Buyer creates 2 additional orders for same product/supplier

**Advantages**:
- Reuses MOKA data
- Pre-fills size curve
- Reuses transport simulation
- Reuses fabric assignments
- **Speed**: 3 clicks to create 2 orders

**Steps**:
1. From product detail → Create Orders
2. Select "Create 2 orders"
3. System auto-fills all previous order data
4. Adjust dates & quantities (only required change)
5. Optionally adjust size curve based on sales performance
6. Optionally adjust transport if urgency changed
7. Create → 2 orders ready instantly

### 7.4 Collection Planning Workflow (Colecciones)

**Scenario**: Merchandiser plans a new collection for Spring 2025

**Steps**:

1. **Create Collection**
   - Name: "Spring 2025 Urban"
   - Buying group: Global A-TEMPORARY
   - Arrival to store date: May 2025
   - Campaign: Verano 25

2. **Structure Collection (Lanes)**
   - Create lane: "Upper Part" (Camisas, Chalecos)
   - Create lane: "Lower Part" (Pantalones, Bermudas)
   - Create lane: "Accessories"
   - Products auto-sort into lanes by family

3. **Define Needs (Gaps)**
   - Create gap: "Linen shirt"
     - Family: Shirts
     - Optional: Add reference image
   - Create gap: "Casual pants"
     - Family: Pants
   - Create multi-family gap: "Linen garment"
     - Families: Shirts OR Vests (undecided yet)

4. **Add Candidate Products**
   - Designers add development proposals to gaps
   - Buyer reviews candidates
   - System filters by buying group automatically

5. **Select Final Products**
   - Choose winning candidate
   - OR search & associate any product directly
   - Gap converts to final product

6. **Monitor Collection Status**
   - View collection with lanes + products
   - Indicators show: Gaps filled, Total products, Candidate count
   - Navigate to product details (Development or Purchase views)

**Rules**:
- Gap can only exist in ONE collection
- Gap must be created WITHIN collection (not externally)
- Final product can appear in multiple collections (under review)
- Same color variant can only be in one collection per campaign (legacy constraint)

### 7.5 Quality Sample Review Workflow (Calidad)

**Scenario**: Quality team validates samples before production

**Steps**:

1. **Sample Assignment**
   - Designer marks sample for quality review
   - Quality team receives notification
   - Sample appears in Quality dashboard

2. **Sample Physical Receipt**
   - Sample arrives with QR code
   - QC scans code → navigates to product/sample
   - Logs receipt in system

3. **Fitting Session**
   - Coordinate meeting: Buyer, Designer, Quality, Pattern Maker
   - Model wears sample
   - Team discusses fit, fabric, construction

4. **Log Feedback**
   - Quality uploads photos
   - Records observations:
     - Fabric OK / Not OK
     - Buttons to change
     - Fit adjustments needed
     - Measurements table
   - Mark elements validated

5. **Supplier Communication**
   - Quality sends feedback to supplier through IOP
   - Supplier responds with corrections
   - System maintains conversation history

6. **Production OK**
   - When all elements validated
   - Quality marks "OK for Production"
   - Allows buyer to formalize orders

**Production Phase Inspections**:
- **Pre-production sample**: Before mass production starts
- **Inline inspection**: During production (mid-point)
- **Final inspection**: Before shipment
- Performed by Origin QC teams at supplier location

---

## 8. Business Rules & Constraints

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

---

## 9. Integration with Legacy Systems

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

---

## 10. Current Implantation Status

### 10.1 Deployment by Department (as of Q1 2025)

| Department | Development | Purchasing | Collections | Quality | Pattern | Status |
|------------|-------------|-----------|-------------|---------|---------|--------|
| **Global (Caballero)** | ✅ Full | ✅ Full | ✅ Pilot | ✅ Full | ⚠️ Limited | Production (High adoption) |
| **Man** | ✅ Full | ✅ Full | ✅ Pilot | ✅ Full | ⚠️ Limited | Production (High adoption) |
| **Basic (Señora)** | ⚠️ Limited | ✅ Full | 🔄 Starting | ✅ Full | ⚠️ Limited | Rolling out |
| **Circular (Caballero)** | 🔄 Starting | ✅ Partial | ❌ Planned | ✅ Full | ❌ Not started | Early adoption |
| **Denim (Caballero)** | 🔄 Starting | ✅ Partial | ❌ Planned | ✅ Full | ❌ Not started | Early adoption |
| **Circular (Señora)** | 🔄 Starting | ⚠️ Limited | ❌ Planned | ⚠️ Limited | ❌ Not started | Pilot |
| **Stradivarius** | 🔄 Starting | ⚠️ Limited | ❌ Planned | ⚠️ Limited | ❌ Not started | Pilot |
| **Zara Home** | ❌ Not started | 🔄 Small pilot | ❌ Not started | ❌ Not started | ❌ Not started | Planned Q2 2025 |
| **Other brands** | ❌ Not started | ❌ Not started | ❌ Not started | ❌ Not started | ❌ Not started | Future |

Legend:
- ✅ Full: Complete deployment, high adoption
- ⚠️ Limited: Deployed but low/selective adoption
- 🔄 Starting: Pilot/training phase
- ❌ Not started: Not yet deployed

### 10.2 Usage Metrics (Week of Q1 2025)

| Metric | Value | Target | Achievement |
|--------|-------|--------|-------------|
| Purchase Orders/week (IOP) | 1,085 | 2,000 | 54% |
| Purchase Orders/week (Legacy) | 915 | 0 | - |
| IOP Adoption Rate | 55% | 100% | 55% |
| Product Developments/week | ~200 | 300 | 67% |
| Active Designers | 100+ | All designers | Partial |
| Technical Files Uploaded/week | 500+ | All files | Growing |

### 10.3 User Feedback Summary

**Most Valued Features**:
1. ✅ Unified workspace (no switching between 4+ apps)
2. ✅ Web-based (no installation needed)
3. ✅ Faster order creation (especially repeat orders)
4. ✅ Supplier collaboration through portal
5. ✅ Real-time visibility across teams

**Top Pain Points**:
1. ❌ Color changes in legacy break sync (highest priority fix)
2. ❌ Fabric assignment sync failures
3. ❌ Cannot edit formalized orders in IOP (must use legacy)
4. ❌ Family field locked after MOKA creation
5. ❌ Duplicate products created when Designer + Buyer work separately

**Implantation Challenges**:
1. User training: Users accustomed to legacy flows
2. Change management: Resistance to new workflows
3. Data migration: Historical data cleanup
4. Supplier onboarding: External users need training
5. Local office integration: Less priority, often forgotten

---

## 11. Roadmap & Future Capabilities

### 11.1 Q2 2025 Priorities (May-June)

| Initiative | Purpose | Impact | Status |
|------------|---------|--------|--------|
| **Multi-delivery wizard** | Create 1 order with multiple delivery dates | Simplifies complex orders | ✅ May 2025 |
| **Planning 1.0** | Campaign planning within IOP (reduce Zara 1 dependency) | Strategic reduction of legacy | 🔄 June 2025 |
| **Collections multi-department** | Allow cross-department collections | Enables coordinated launches | 🔄 June 2025 |
| **Product editing** | Edit product after MOKA creation | Unblocks workflows | 🔄 June 2025 |
| **Improved search** | Search products by pattern code, attributes, etc. | User productivity | 🔄 May-June 2025 |
| **Product cloning** | Duplicate products for faster creation | User productivity | 🔄 Q2 2025 |
| **Zara Home pilot** | Launch purchasing in compatible Zara Home dept | Brand expansion | 🔄 May 2025 |
| **Desdoble visibility** | View split orders created in legacy | Data completeness | 🔄 June 2025 |

### 11.2 H2 2025 Strategic Goals

| Goal | Description | Business Value |
|------|-------------|----------------|
| **Reduce legacy dependency** | Eliminate need to use PREPE, Maestro for most operations | User experience, cost reduction |
| **Cost simulator (standalone)** | Simulate costs WITHOUT creating orders/MOKAs | Better planning, informed decisions |
| **Negotiation in IOP** | Move supplier cost negotiation from email to platform | Transparency, auditability |
| **Components & Materials** | Digitize bill of materials (BOM) | Enables cost breakdown (Escandallo) |
| **Partial validations** | Track which elements of sample are validated | Quality process efficiency |
| **Notifications & alerts** | Proactive alerts for changes, tasks, blocking issues | User productivity |
| **Smart comparable** | Improved AI recommendations for size curves | Forecasting accuracy |

### 11.3 Future Vision (2026+)

**Strategic Platform Evolution**:

1. **Full Legacy Retirement**
   - Zara 1: ✅ Replaced by Planning 2.0
   - PREPE: ✅ Replaced by Purchasing 2.0
   - Maestro: ✅ Replaced by Product Master Data
   - Target: End of 2026

2. **Advanced Analytics**
   - Real-time sales impact on planning
   - Predictive demand modeling
   - Supplier performance scoring
   - Cost optimization recommendations

3. **Extended Supplier Collaboration**
   - Supplier-initiated proposals
   - Digital sample approval
   - Real-time production tracking
   - Automated quality defect resolution

4. **Multi-Brand Expansion**
   - Pull&Bear full deployment: 2025
   - Massimo Dutti: 2025-2026
   - Bershka, Stradivarius, Oysho: 2026
   - Zara Home (full): 2026

5. **API Economy**
   - Open APIs for external integrations
   - Mobile apps for field teams
   - ERP integration (SAP)
   - Third-party tool ecosystem

---

## 12. Glossary of Terms

| Term (Spanish) | Term (English) | Definition |
|----------------|----------------|------------|
| Campaña | Campaign | Commercial period (e.g., Verano 2025 = Summer 2025) |
| Comprador | Buyer | Central role orchestrating purchases and supplier negotiations |
| Diseñador | Designer | Creates product concepts and technical specifications |
| Calidad | Quality | Team validating samples and production |
| Patronista | Pattern Maker | Creates patterns and measurements |
| Proveedor | Supplier | External manufacturer of products |
| Oficina Local | Local Office | Inditex office in supplier country (intermediary role) |
| MOKA / Mokako | Model-Color-Quality | Purchasable product unit (model + color + specs) |
| Artículo | Article | Legacy term for MOKA |
| Hueco | Gap | Placeholder for planned product need in collection |
| Carril | Lane | Structural section within collection |
| Muestra | Sample | Physical product prototype |
| Ficha Técnica | Technical Sheet | Design specifications document |
| Pedido | Purchase Order | Order to supplier |
| Entrega | Delivery | Delivery within purchase order |
| Handover | Handover Date | When supplier delivers to agreed location |
| Fecha de Servicio | Service Date | When product available at Inditex CD |
| Escandallo | Cost Breakdown | Detailed component costs |
| Despiece | Bill of Materials | List of components/materials |
| Circuito Largo | Long Circuit | Distant suppliers (China, Bangladesh, etc.) |
| Circuito Corto | Short Circuit | Near suppliers (Turkey, Morocco) |
| Fábricas / De Casa | Factories / In-house | Inditex group companies (Tempe, Pions, Cisco, etc.) |
| Tejido | Fabric | Raw material |
| Tejido Nominado | Nominated Fabric | Inditex buys fabric, delivered directly to garment supplier |
| Tejido de Compra Propia | Own Purchase Fabric | Inditex buys and stocks fabric |
| Proveedor Vertical | Vertical Supplier | Supplier provides all materials |
| CD | Distribution Center | Warehouse (Meco, Arteixo, Zaragoza, Elche, León) |
| Facturación | Invoicing / Store Delivery Grouping | Grouping articles for store shipment (2 cycles/week) |
| Reparto | Distribution | Delivery to stores |
| Reoperación | Re-operation | Fixing defective merchandise |
| Zara 1 | (Legacy system name) | Planning and simulation tool |
| PREPE / Prepedido | (Legacy system name) | Purchase order management |
| Comparable | Comparable Product | Similar past product used for sales forecasting |
| Curva de Tallas | Size Curve | Distribution of quantities across sizes |
| Objetivo de Modelaje | Product Count Target | Max number of different products |
| Objetivo de Ventas | Sales Target | Revenue goal |
| Mesa Central | Central Board | Top-level department management |
| Control de Gestión | Controllers | Planning and KPI tracking team |
| Doble Referencia | Double Reference | Two MOKAs sold as one product |
| OK de Compra | Purchase Intention OK | Approval to proceed with purchase |
| Variante de Diseño | Design Variant | Different version of product (usually color) |
| QC | Quality Controller | Inspector at supplier location |
| Color 2, Color 800 | (Color codes) | Temporary/fictitious colors used before final decision |

---

# IOP (Inditex Open Platform) - Functional Documentation

## Document Information
- **Project**: IOP - Inditex Open Platform
- **Version**: 1.0
- **Date**: 19 November 2025
- **Status**: Draft

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Business Context](#business-context)
3. [Functional Domains](#functional-domains)
4. [Core Entities](#core-entities)
5. [User Roles](#user-roles)
6. [End-to-End Process Flow](#end-to-end-process-flow)
7. [Key Workflows](#key-workflows)
8. [Business Rules & Constraints](#business-rules--constraints)
9. [Integration with Legacy Systems](#integration-with-legacy-systems)
10. [Current Implantation Status](#current-implantation-status)
11. [Roadmap & Future Capabilities](#roadmap--future-capabilities)

---

## 1. Executive Summary

### 1.1 Project Overview
IOP (Inditex Open Platform) is Inditex's strategic platform for digitizing and modernizing the end-to-end product lifecycle management process across all brands (Zara, Pull&Bear, Massimo Dutti, Bershka, Stradivarius, Oysho, Zara Home).

### 1.2 Business Objectives
- **Unify scattered workflows**: Consolidate 4+ legacy applications (Zara 1, PREPE, Maestro de Artículos, etc.) into a single web-based platform
- **Accelerate time-to-market**: Reduce product development and purchasing cycles
- **Enhance collaboration**: Enable real-time coordination between designers, buyers, quality teams, suppliers, and local offices
- **Eliminate manual processes**: Replace email/WhatsApp communications and Excel-based workflows with centralized digital processes
- **Improve visibility**: Provide end-to-end transparency from product concept to store delivery

### 1.3 Success Metrics (Q1 2025)
- **1,085 purchase orders/week** created through IOP (55% of total Zara orders)
- **200+ product developments/week** managed digitally
- **100+ active designers** creating developments
- **500+ technical files** uploaded weekly
- Target: **100% adoption** across all Zara departments by end of 2025

---

## 2. Business Context

### 2.1 Inditex's Competitive Advantage
- **Fast fashion leadership**: Ability to respond quickly to market demands and trends
- **Vertical integration**: Control from design to distribution
- **Rapid product lifecycle**: From concept to store in weeks (vs. months for competitors)
- **Flexible supply chain**: Multi-circuit sourcing (long/short/factory)

### 2.2 Current Pain Points (Being Addressed)
1. **Fragmented tooling**: Designers, buyers, quality teams using different non-integrated systems
2. **Manual coordination**: Heavy reliance on email, WhatsApp, and Excel
3. **Limited visibility**: No single source of truth for product status
4. **Slow legacy systems**: Pre-installed desktop applications with poor performance
5. **Lack of supplier integration**: Minimal digital collaboration with external providers

### 2.3 Business Departments Structure
```
INDITEX
├── Brands (Zara, Pull&Bear, Massimo Dutti, etc.)
│   └── Sections (Woman, Man, Kids, etc.)
│       └── Departments/Buying Groups
│           └── Buying Codes (Team level)
│               └── Roles:
│                   ├── Buyers (Compradores) - Epicenter of process
│                   ├── Designers (Diseñadores)
│                   ├── Quality (Calidad)
│                   ├── Merchandisers
│                   ├── Pattern Makers (Patronistas)
│                   ├── Trend Analysts
│                   └── Controllers (Control de Gestión)
```

---

## 3. Functional Domains

### 3.1 Domain Map

| Domain | Purpose | Primary Users | Status |
|--------|---------|---------------|--------|
| **Planning (Planificación)** | Campaign planning, sales projections, purchase scheduling | Buyers, Controllers | MVP Q2 2025 |
| **Development (Desarrollo)** | Product design, sample management, technical specifications | Designers | Deployed (Global, Man) |
| **Inspiration (Inspiración)** | Trend research, mood boards, creative references | Designers | Deployed |
| **Collections (Colecciones)** | Collection planning, need structuring, product grouping | Buyers, Designers, Merchandisers | MVP deployed |
| **Purchasing (Compra)** | Order creation, supplier negotiation, cost simulation | Buyers | Deployed (55% adoption) |
| **Pattern Making (Patronaje)** | Pattern creation, measurements, fit specifications | Pattern Makers | Limited deployment |
| **Quality (Calidad)** | Sample validation, production inspection, defect management | Quality Teams | Deployed |
| **Invoicing (Facturación)** | Store delivery scheduling, article grouping for distribution | Distribution Controllers | Legacy system |
| **Shipment Tracking (Seguimiento de Reparto)** | Distribution monitoring, delivery status | Buyers, Commercial teams | Deployed |
| **Supplier Portal (Portal Proveedor)** | Supplier collaboration, sample submission, order visibility | External Suppliers | Deployed |

---

## 4. Core Entities

### 4.1 Entity Relationship Overview

```
Campaign (Campaña)
    ├── Collections (Colecciones)
    │   └── Lanes (Carriles) - Structural sections
    │       └── Gaps (Huecos) - Needs/placeholders
    │           └── Candidate Products
    │
    ├── Products (Productos)
    │   ├── Design Variants (Variantes de diseño / Colores)
    │   ├── Variant Groups (Grupos de Variantes)
    │   ├── References (Referencias)
    │   └── MOKAs (Modelo-Color-Quality/Talla)
    │
    └── Purchase Orders (Pedidos)
        ├── Deliveries (Entregas)
        ├── Fabrics Assignment (Asignación de Tejidos)
        └── Transport Conditions (Condiciones de Transporte)
```

### 4.2 Product Entity Deep Dive

**Product (Producto)**
- Central entity in IOP
- Created by Designer OR Buyer
- Can exist without MOKA (pre-purchase phase)
- Lifecycle states: Development → Purchase Intention → Ordered → In Production → Delivered

**Design Variant (Variante de Diseño / Color)**
- Represents different versions of the same product concept
- Usually mapped to color, but can represent fit variations, prints, etc.
- Created during design phase

**Variant Group (Grupo de Variantes)**
- Groups multiple MOKAs that are commercialized together
- Example: Same shirt made in different factories = same variant group
- Corresponds to "double reference" concept in legacy systems

**MOKA (Modelo-Color-Quality)**
- Represents a purchasable unit
- Generated when: Product + Supplier + Negotiation + Sizes are defined
- Legacy equivalent: "Artículo" in PREPE/Maestro
- Contains:
  - Price negotiation
  - Supplier assignment
  - Size range
  - Manufacturing specifications

**Reference (Referencia)**
- Individual sellable SKU (size + color combination)
- Created when MOKA is formalized
- Example: Shirt Blue Size M = 1 reference

### 4.3 Purchase Order Entity

**Purchase Order (Pedido)**
- Number synchronized with legacy PREPE system
- Contains:
  - **Dates**: Handover, Service, Invoicing
  - **Quantities**: By size (size curve)
  - **Cost**: Negotiated price + transport costs
  - **Supplier**: Factory or external provider
  - **Transport conditions**: Sea/Air/Truck, Regular/Express
  - **Fabric assignments**: If applicable
  - **Operations**: Post-arrival treatments (ironing, etc.)

**States**:
- Draft (Borrador)
- Simulated (Simulación)
- Formalized (Formalizado)
- Sent to Supplier (Enviado)
- In Production
- Shipped
- Received at CD

### 4.4 Sample Entity

**Sample (Muestra)**
- Physical product prototype
- Types:
  - **Design samples**: Pre-purchase, for presentation
  - **Quality samples**: Post-purchase, for production validation
- Lifecycle:
  - Requested → In Transit → Received → Reviewed → Approved/Rejected
- Must have QR code (generated by IOP) for traceability
- Managed by different teams depending on stage:
  - Design phase: Designer + Supplier
  - Quality phase: Quality team + Supplier

---

## 5. User Roles

### 5.1 Internal Roles

| Role | Spanish Name | Responsibilities | Primary Tools |
|------|--------------|------------------|---------------|
| **Buyer** | Comprador | Purchase orchestration, supplier negotiation, cost management | Planning, Purchasing, Shipment Tracking |
| **Designer** | Diseñador | Product creation, sample management, technical specifications | Development, Inspiration, Collections |
| **Quality Specialist** | Calidad | Sample validation, production inspection, defect management | Quality module |
| **Pattern Maker** | Patronista | Pattern creation, measurements, fit specifications | Pattern Making module |
| **Merchandiser** | Merchandiser/Merchant | Collection planning, assortment strategy | Collections |
| **Controller** | Control de Gestión | Sales/purchase planning, KPI tracking, budget control | Planning, Analytics |
| **Local Office** | Oficina Local | Supplier intermediation, quality checks, logistics coordination | Supplier Portal (partial) |

### 5.2 External Roles

| Role | Responsibilities | Access |
|------|------------------|--------|
| **Supplier** | Sample creation, production, delivery | Supplier Portal (mirror of internal data) |
| **Nominated Supplier** | Fabric/component provision to final supplier | Limited visibility |

### 5.3 Role Collaboration Matrix

| Process Phase | Designer | Buyer | Quality | Pattern Maker | Supplier | Local Office |
|---------------|----------|-------|---------|---------------|----------|--------------|
| Inspiration | Lead | - | - | - | - | - |
| Development | Lead | Consult | - | Support | Collaborate | Support |
| Sample Creation | Coordinate | - | - | Support | Execute | Intermediate |
| Purchase Intention | Support | Lead | - | - | - | - |
| Cost Negotiation | - | Lead | - | - | Collaborate | Support |
| Quality Validation | - | - | Lead | - | Respond | Inspect |
| Production | - | Monitor | Monitor | - | Execute | Inspect |
| Defect Management | - | Decide | Lead | - | Resolve | Report |

---

## 6. End-to-End Process Flow

### 6.1 Process Overview

```
┌─────────────┐
│  CAMPAIGN   │ Central & Dept define sales/product targets
│  PLANNING   │
└──────┬──────┘
       │
       ├─────────────────┬─────────────────┐
       ▼                 ▼                 ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ INSPIRATION  │   │ COLLECTIONS  │   │  PLANNING    │
│ (Optional)   │   │ (Optional)   │   │ (Zara 1)     │
└──────┬───────┘   └──────┬───────┘   └──────┬───────┘
       │                  │                  │
       └──────────┬───────┴──────────────────┘
                  ▼
       ┌──────────────────┐
       │   DEVELOPMENT    │ Designer creates product + requests samples
       │   (Desarrollo)   │
       └──────┬───────────┘
              │
              ├─── Share with → Supplier → Sample Creation
              ├─── Share with → Pattern Maker → Pattern/Measurements
              │
              ▼
       ┌──────────────────┐
       │   PRESENTATION   │ Director approves → "Purchase Intention OK"
       └──────┬───────────┘
              │
              ├──────────────────────┬──────────────────────┐
              ▼                      ▼                      ▼
       ┌─────────────┐        ┌─────────────┐       ┌─────────────┐
       │   QUALITY   │        │   BUYER     │       │  PATTERN    │
       │ (Parallel)  │        │ (Parallel)  │       │ (Parallel)  │
       └──────┬──────┘        └──────┬──────┘       └──────┬──────┘
              │                      │                      │
              │ Sample validation    │ Cost negotiation     │ Fit validation
              │                      │                      │
              └──────────┬───────────┴──────────────────────┘
                         ▼
              ┌──────────────────┐
              │ PURCHASE ORDER   │ Buyer creates order(s)
              │    (Pedido)      │
              └──────┬───────────┘
                     │
                     ▼
              ┌──────────────────┐
              │   PRODUCTION     │ Supplier manufactures
              └──────┬───────────┘
                     │
                     ├─── Quality Inspections (Origin QC)
                     │
                     ▼
              ┌──────────────────┐
              │    SHIPMENT      │
              └──────┬───────────┘
                     │
                     ▼
              ┌──────────────────┐
              │ ARRIVAL AT CD    │ Distribution Center
              │  (Meco, Arteixo, │
              │ Zaragoza, Elche) │
              └──────┬───────────┘
                     │
                     ├─── Quality Inspection (CD)
                     │   ├─── OK → Continue
                     │   └─── FAIL → Block/Re-operation/Return
                     │
                     ▼
              ┌──────────────────┐
              │   INVOICING      │ Group articles for store delivery
              │ (Facturación)    │
              └──────┬───────────┘
                     │
                     ▼
              ┌──────────────────┐
              │  DISTRIBUTION    │ 2 cycles/week to stores
              │   (Reparto)      │
              └──────────────────┘
```

### 6.2 Key Decision Points

| Decision Point | Who Decides | Impact |
|----------------|-------------|--------|
| **Purchase Intention OK** | Department Director + Buyer | Triggers quality involvement, production planning |
| **Sample Approval** | Quality Team | Allows production start |
| **Production OK** | Quality Team | Authorizes shipment |
| **CD Quality Check** | CD Quality Team | Blocks/allows distribution |
| **Re-operation vs Return** | Buyer | Cost implications, delivery delays |
| **Formalize Order** | Buyer | Commits to purchase, generates legal obligation |

---

## 7. Key Workflows

### 7.1 Product Development Workflow (Desarrollo)

**Scenario**: Designer creates a new shirt design

**Steps**:
1. **Create Product** (Mandatory fields: Buying hierarchy level, Family)
   - Designer enters product basic info
   - System generates Product ID
   - State: "Not started"

2. **Configure Product**
   - Add color variant(s)
   - Set size system (Letters/Numbers)
   - Assign campaign

3. **Upload Technical Sheet** (Ficha Técnica)
   - PDF with design specifications
   - Shared automatically with assigned suppliers

4. **Share with Supplier**
   - Select supplier(s)
   - Choose colors to share
   - Option to assign local office
   - System sends notification to supplier

5. **Request Sample** (Solicitar Muestra)
   - Define target date
   - Select colors for sample
   - Mark if quality review needed
   - System generates QR code for sample

6. **Sample Arrival & Review**
   - Supplier ships sample with QR code
   - Designer scans QR → direct access to product
   - Upload sample photos
   - Coordinate presentation

7. **Purchase Intention OK**
   - Presentation to Department Director
   - If approved → Share with Quality team
   - System marks designated sample for quality

8. **Production Coordination**
   - Quality validates samples
   - Buyer negotiates costs (parallel)
   - Pattern maker creates specs (if internal production)

### 7.2 Purchase Order Creation Workflow (Compra)

**Scenario**: Buyer creates first purchase order for a product

**Steps**:

1. **Initiate Order** (from Product or Planning)
   - Option A: From Planning view (Zara 1 file)
   - Option B: From Product detail
   - Option C: Create new product inline

2. **Product Confirmation**
   - Validate product family
   - Confirm campaign
   - Select or create design variant (color)

3. **MOKA Creation**
   - Select/create supplier
   - Define buyer code
   - Set local office (auto-filled based on supplier country)
   - Enter sale price
   - Set product attributes (denim, tariff group, lot units)
   - System creates References in IOP
   - System creates draft Article in legacy (PREPE)

4. **Size Curve Definition**
   - Select comparable product (AI recommendation available)
   - Choose vente criteria (accumulated, best 3 weeks, season only, season+sales)
   - Apply market filters (if special purchase)
   - Set quantities per size
   - System creates Purchase Order in IOP + PREPE

5. **Dates & Quantities**
   - Set handover date (when supplier delivers)
   - Set service date (when available at CD)
   - Invoicing date (when needed for facturación)
   - Delivery quantity

6. **Cost & Transport Simulation**
   - System proposes transport option based on:
     - Origin country
     - Destination
     - Historical data
   - Adjust origin, destination, transport mode (sea/air/truck)
   - Adjust service type (regular/express)
   - System calculates total cost

7. **Fabric Assignment** (if applicable)
   - Assign fabrics if type = "Own Purchase" or "Nominated"
   - Specify fabric quantity per garment
   - Link to fabric supplier

8. **Review & Create**
   - System validates label configuration
   - Create order
   - Order visible in Purchase Order list
   - Order synced to PREPE with same order number

**Post-Creation Actions**:
- Edit order (before formalization)
- Formalize order (commits to purchase)
- Send to supplier (notification)
- Create additional deliveries
- Create repeat orders (faster with pre-filled data)

### 7.3 Multi-Order Creation (Repeat Purchase)

**Scenario**: Buyer creates 2 additional orders for same product/supplier

**Advantages**:
- Reuses MOKA data
- Pre-fills size curve
- Reuses transport simulation
- Reuses fabric assignments
- **Speed**: 3 clicks to create 2 orders

**Steps**:
1. From product detail → Create Orders
2. Select "Create 2 orders"
3. System auto-fills all previous order data
4. Adjust dates & quantities (only required change)
5. Optionally adjust size curve based on sales performance
6. Optionally adjust transport if urgency changed
7. Create → 2 orders ready instantly

### 7.4 Collection Planning Workflow (Colecciones)

**Scenario**: Merchandiser plans a new collection for Spring 2025

**Steps**:

1. **Create Collection**
   - Name: "Spring 2025 Urban"
   - Buying group: Global A-TEMPORARY
   - Arrival to store date: May 2025
   - Campaign: Verano 25

2. **Structure Collection (Lanes)**
   - Create lane: "Upper Part" (Camisas, Chalecos)
   - Create lane: "Lower Part" (Pantalones, Bermudas)
   - Create lane: "Accessories"
   - Products auto-sort into lanes by family

3. **Define Needs (Gaps)**
   - Create gap: "Linen shirt"
     - Family: Shirts
     - Optional: Add reference image
   - Create gap: "Casual pants"
     - Family: Pants
   - Create multi-family gap: "Linen garment"
     - Families: Shirts OR Vests (undecided yet)

4. **Add Candidate Products**
   - Designers add development proposals to gaps
   - Buyer reviews candidates
   - System filters by buying group automatically

5. **Select Final Products**
   - Choose winning candidate
   - OR search & associate any product directly
   - Gap converts to final product

6. **Monitor Collection Status**
   - View collection with lanes + products
   - Indicators show: Gaps filled, Total products, Candidate count
   - Navigate to product details (Development or Purchase views)

**Rules**:
- Gap can only exist in ONE collection
- Gap must be created WITHIN collection (not externally)
- Final product can appear in multiple collections (under review)
- Same color variant can only be in one collection per campaign (legacy constraint)

### 7.5 Quality Sample Review Workflow (Calidad)

**Scenario**: Quality team validates samples before production

**Steps**:

1. **Sample Assignment**
   - Designer marks sample for quality review
   - Quality team receives notification
   - Sample appears in Quality dashboard

2. **Sample Physical Receipt**
   - Sample arrives with QR code
   - QC scans code → navigates to product/sample
   - Logs receipt in system

3. **Fitting Session**
   - Coordinate meeting: Buyer, Designer, Quality, Pattern Maker
   - Model wears sample
   - Team discusses fit, fabric, construction

4. **Log Feedback**
   - Quality uploads photos
   - Records observations:
     - Fabric OK / Not OK
     - Buttons to change
     - Fit adjustments needed
     - Measurements table
   - Mark elements validated

5. **Supplier Communication**
   - Quality sends feedback to supplier through IOP
   - Supplier responds with corrections
   - System maintains conversation history

6. **Production OK**
   - When all elements validated
   - Quality marks "OK for Production"
   - Allows buyer to formalize orders

**Production Phase Inspections**:
- **Pre-production sample**: Before mass production starts
- **Inline inspection**: During production (mid-point)
- **Final inspection**: Before shipment
- Performed by Origin QC teams at supplier location

---

## 8. Business Rules & Constraints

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

---

## 9. Integration with Legacy Systems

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

---

## 10. Current Implantation Status

### 10.1 Deployment by Department (as of Q1 2025)

| Department | Development | Purchasing | Collections | Quality | Pattern | Status |
|------------|-------------|-----------|-------------|---------|---------|--------|
| **Global (Caballero)** | ✅ Full | ✅ Full | ✅ Pilot | ✅ Full | ⚠️ Limited | Production (High adoption) |
| **Man** | ✅ Full | ✅ Full | ✅ Pilot | ✅ Full | ⚠️ Limited | Production (High adoption) |
| **Basic (Señora)** | ⚠️ Limited | ✅ Full | 🔄 Starting | ✅ Full | ⚠️ Limited | Rolling out |
| **Circular (Caballero)** | 🔄 Starting | ✅ Partial | ❌ Planned | ✅ Full | ❌ Not started | Early adoption |
| **Denim (Caballero)** | 🔄 Starting | ✅ Partial | ❌ Planned | ✅ Full | ❌ Not started | Early adoption |
| **Circular (Señora)** | 🔄 Starting | ⚠️ Limited | ❌ Planned | ⚠️ Limited | ❌ Not started | Pilot |
| **Stradivarius** | 🔄 Starting | ⚠️ Limited | ❌ Planned | ⚠️ Limited | ❌ Not started | Pilot |
| **Zara Home** | ❌ Not started | 🔄 Small pilot | ❌ Not started | ❌ Not started | ❌ Not started | Planned Q2 2025 |
| **Other brands** | ❌ Not started | ❌ Not started | ❌ Not started | ❌ Not started | ❌ Not started | Future |

Legend:
- ✅ Full: Complete deployment, high adoption
- ⚠️ Limited: Deployed but low/selective adoption
- 🔄 Starting: Pilot/training phase
- ❌ Not started: Not yet deployed

### 10.2 Usage Metrics (Week of Q1 2025)

| Metric | Value | Target | Achievement |
|--------|-------|--------|-------------|
| Purchase Orders/week (IOP) | 1,085 | 2,000 | 54% |
| Purchase Orders/week (Legacy) | 915 | 0 | - |
| IOP Adoption Rate | 55% | 100% | 55% |
| Product Developments/week | ~200 | 300 | 67% |
| Active Designers | 100+ | All designers | Partial |
| Technical Files Uploaded/week | 500+ | All files | Growing |

### 10.3 User Feedback Summary

**Most Valued Features**:
1. ✅ Unified workspace (no switching between 4+ apps)
2. ✅ Web-based (no installation needed)
3. ✅ Faster order creation (especially repeat orders)
4. ✅ Supplier collaboration through portal
5. ✅ Real-time visibility across teams

**Top Pain Points**:
1. ❌ Color changes in legacy break sync (highest priority fix)
2. ❌ Fabric assignment sync failures
3. ❌ Cannot edit formalized orders in IOP (must use legacy)
4. ❌ Family field locked after MOKA creation
5. ❌ Duplicate products created when Designer + Buyer work separately

**Implantation Challenges**:
1. User training: Users accustomed to legacy flows
2. Change management: Resistance to new workflows
3. Data migration: Historical data cleanup
4. Supplier onboarding: External users need training
5. Local office integration: Less priority, often forgotten

---

## 11. Roadmap & Future Capabilities

### 11.1 Q2 2025 Priorities (May-June)

| Initiative | Purpose | Impact | Status |
|------------|---------|--------|--------|
| **Multi-delivery wizard** | Create 1 order with multiple delivery dates | Simplifies complex orders | ✅ May 2025 |
| **Planning 1.0** | Campaign planning within IOP (reduce Zara 1 dependency) | Strategic reduction of legacy | 🔄 June 2025 |
| **Collections multi-department** | Allow cross-department collections | Enables coordinated launches | 🔄 June 2025 |
| **Product editing** | Edit product after MOKA creation | Unblocks workflows | 🔄 June 2025 |
| **Improved search** | Search products by pattern code, attributes, etc. | User productivity | 🔄 May-June 2025 |
| **Product cloning** | Duplicate products for faster creation | User productivity | 🔄 Q2 2025 |
| **Zara Home pilot** | Launch purchasing in compatible Zara Home dept | Brand expansion | 🔄 May 2025 |
| **Desdoble visibility** | View split orders created in legacy | Data completeness | 🔄 June 2025 |

### 11.2 H2 2025 Strategic Goals

| Goal | Description | Business Value |
|------|-------------|----------------|
| **Reduce legacy dependency** | Eliminate need to use PREPE, Maestro for most operations | User experience, cost reduction |
| **Cost simulator (standalone)** | Simulate costs WITHOUT creating orders/MOKAs | Better planning, informed decisions |
| **Negotiation in IOP** | Move supplier cost negotiation from email to platform | Transparency, auditability |
| **Components & Materials** | Digitize bill of materials (BOM) | Enables cost breakdown (Escandallo) |
| **Partial validations** | Track which elements of sample are validated | Quality process efficiency |
| **Notifications & alerts** | Proactive alerts for changes, tasks, blocking issues | User productivity |
| **Smart comparable** | Improved AI recommendations for size curves | Forecasting accuracy |

### 11.3 Future Vision (2026+)

**Strategic Platform Evolution**:

1. **Full Legacy Retirement**
   - Zara 1: ✅ Replaced by Planning 2.0
   - PREPE: ✅ Replaced by Purchasing 2.0
   - Maestro: ✅ Replaced by Product Master Data
   - Target: End of 2026

2. **Advanced Analytics**
   - Real-time sales impact on planning
   - Predictive demand modeling
   - Supplier performance scoring
   - Cost optimization recommendations

3. **Extended Supplier Collaboration**
   - Supplier-initiated proposals
   - Digital sample approval
   - Real-time production tracking
   - Automated quality defect resolution

4. **Multi-Brand Expansion**
   - Pull&Bear full deployment: 2025
   - Massimo Dutti: 2025-2026
   - Bershka, Stradivarius, Oysho: 2026
   - Zara Home (full): 2026

5. **API Economy**
   - Open APIs for external integrations
   - Mobile apps for field teams
   - ERP integration (SAP)
   - Third-party tool ecosystem

---

## 12. Glossary of Terms

| Term (Spanish) | Term (English) | Definition |
|----------------|----------------|------------|
| Campaña | Campaign | Commercial period (e.g., Verano 2025 = Summer 2025) |
| Comprador | Buyer | Central role orchestrating purchases and supplier negotiations |
| Diseñador | Designer | Creates product concepts and technical specifications |
| Calidad | Quality | Team validating samples and production |
| Patronista | Pattern Maker | Creates patterns and measurements |
| Proveedor | Supplier | External manufacturer of products |
| Oficina Local | Local Office | Inditex office in supplier country (intermediary role) |
| MOKA / Mokako | Model-Color-Quality | Purchasable product unit (model + color + specs) |
| Artículo | Article | Legacy term for MOKA |
| Hueco | Gap | Placeholder for planned product need in collection |
| Carril | Lane | Structural section within collection |
| Muestra | Sample | Physical product prototype |
| Ficha Técnica | Technical Sheet | Design specifications document |
| Pedido | Purchase Order | Order to supplier |
| Entrega | Delivery | Delivery within purchase order |
| Handover | Handover Date | When supplier delivers to agreed location |
| Fecha de Servicio | Service Date | When product available at Inditex CD |
| Escandallo | Cost Breakdown | Detailed component costs |
| Despiece | Bill of Materials | List of components/materials |
| Circuito Largo | Long Circuit | Distant suppliers (China, Bangladesh, etc.) |
| Circuito Corto | Short Circuit | Near suppliers (Turkey, Morocco) |
| Fábricas / De Casa | Factories / In-house | Inditex group companies (Tempe, Pions, Cisco, etc.) |
| Tejido | Fabric | Raw material |
| Tejido Nominado | Nominated Fabric | Inditex buys fabric, delivered directly to garment supplier |
| Tejido de Compra Propia | Own Purchase Fabric | Inditex buys and stocks fabric |
| Proveedor Vertical | Vertical Supplier | Supplier provides all materials |
| CD | Distribution Center | Warehouse (Meco, Arteixo, Zaragoza, Elche, León) |
| Facturación | Invoicing / Store Delivery Grouping | Grouping articles for store shipment (2 cycles/week) |
| Reparto | Distribution | Delivery to stores |
| Reoperación | Re-operation | Fixing defective merchandise |
| Zara 1 | (Legacy system name) | Planning and simulation tool |
| PREPE / Prepedido | (Legacy system name) | Purchase order management |
| Comparable | Comparable Product | Similar past product used for sales forecasting |
| Curva de Tallas | Size Curve | Distribution of quantities across sizes |
| Objetivo de Modelaje | Product Count Target | Max number of different products |
| Objetivo de Ventas | Sales Target | Revenue goal |
| Mesa Central | Central Board | Top-level department management |
| Control de Gestión | Controllers | Planning and KPI tracking team |
| Doble Referencia | Double Reference | Two MOKAs sold as one product |
| OK de Compra | Purchase Intention OK | Approval to proceed with purchase |
| Variante de Diseño | Design Variant | Different version of product (usually color) |
| QC | Quality Controller | Inspector at supplier location |
| Color 2, Color 800 | (Color codes) | Temporary/fictitious colors used before final decision |

---

## 14. Sizes and transport

## 14.1 Overview

This session covered key concepts for IOP implementers regarding **size curves** and **transportation simulation**, including how comparables are used for purchase calculations and logistics.

## 14.2 Size Curves

- **Purpose**: Determine how much to purchase based on sales of comparable articles.
- **Sales Reference**: Sales can be checked in ranking modals by color and size to verify that the size curve data aligns with actual sales.
- **Stock Adjustment**:
  - When the “stock shortage” option is enabled, the system adjusts the curve to prevent stockouts.
  - The adjustment is a rough estimate of units needed for unmet demand.
- **Comparables**:
  - Used in two scenarios:
    1. **Size curve calculation** – requires an article similar to the one being purchased.
    2. **Transportation simulation** – requires an article with similar volume.
  - Not all comparables valid for size curves are valid for logistics due to packaging differences.
- **Common Issues**:
  - Missing comparables often due to different size systems.
  - New size systems invalidate old references.
  - Repeat orders consider ATP (Available to Promise) stock and previous shipments.

## 14.3 Transportation Simulation

- **Unified in IOP**: Calculates both transportation costs and delivery dates (Hannover shipment, invoicing, service cycles).
- **Comparable Types for Simulation**:
  - **Automatic calculation**
  - **Average data**
  - **Manual input**
- **Key Notes**:
  - If a comparable is missing, manual input may be required in exceptional cases.
  - The simulation considers volumetry and packaging method for transport.
  - Repeated orders use existing comparables from the item record, unless sales data are insufficient.

## 14.4 Best Practices & Tips

1. Ensure the same size system is used when selecting comparables.
2. Verify size curve results against pre-order rankings.
3. For repeat orders, consider ATP stock to distribute sizes correctly.
4. Check all sales criteria (first weeks, best-selling weeks) to validate comparable selection.
5. Transportation simulations should account for packaging and volume differences.

## 14.5 Session Wrap-Up

- Some scenarios require manual review due to exceptions (e.g., accessories or costumes).

---

# 15. Project Keys

- ICACPDVOP - AP-ACL PDV Reoperations
- ICACRMMOV - AP-ACL RM Movements
- ICPRAPM - AP-Allocation plan management
- ICBCDEMG - AP-BCN DEMAND MGMT
- ICBCPROVIS - AP-BCN PROVISION
- ICBCRPM - AP-BCN RAW MATERIAL PLANNING
- BUYERSHELL - AP-Buyer Shell
- ICBCSUSCHE - AP-BCN SUSTAINABILITY CHEMICAL
- ICPRCC - AP-Commercial capacity
- ICBCCM - AP-BCN CONFIG MGMT
- ICPRCPV - AP-Commercial provider
- ICPRCSU - AP-Commercial sourcing unit
- ICPRCUM - AP-Commercial customer
- ICBCCOLREG - AP-BCN COLLECTION REGULATION
- ICPRCVI - AP-Commercial visit
- ICPRCHATCO - AP-IOP Chatbot Connector
- ICBCCS - AP-BCN CORE SERVICES
- ICBCCONNEC - AP-BCN CONNECT
- ICACDEBMG - AP-ACL DEBIT MGMT
- ICPRDCD - AP-DESIGN AND COMPOSITION DATA
- ICBCDCD - AP-BCN DESIGN AND COMPOSITION DATA
- ICPRCPDP - AP-Commercial PDP
- ICBCDESINS - AP-BCN DESIGN INSTRUCTIONS
- ICPRDPAT - AP-DESIGN PATTERNS
- ICPRDESINS - AP-DESIGN INSTRUCTIONS
- ICPRAAM - AP-Article attribute management
- ICBCASMNG - AP-BCN ASSORTMENT MGMT
- ICPRFCFWUP - AP-FABRIC FOLLOW UP
- ICPRFCMGMT - AP-FABRIC MGMT
- ICBCFACTPR - AP-BCN FACTORY PROFILE
- ICPRFCWSH - AP-FABRIC WAREHOUSE
- ICBCFIPLAN - AP-BCN FINANCIAL PLANNING
- ICBCFPACL - AP-BCN FP ACL
- ICPRFPGRID - AP-FINANCIAL PLANNING GRID
- ICPRGALMNG - AP-GALLERY MGMT
- ICBCPDP - AP-BCN PDP
- ICBCINSPEC - AP-BCN INSPECTION
- ICBCARTRK - AP-BCN LAB ARTWORK TRACKING
- ICBCMASTEX - AP-BCN MASTER EXTENDED
- ICBCCONFIG - AP-BCN CONFIG
- TMSSCANNER - AP-TMS Scanner
- ICPRMYNOW - AP-MY NOW
- ICPRASSIST - AP-IOP Assistant
- ICBCUSERPR - AP-BCN USER PREFERENCES
- ICBCACLZAR - AP-BCN ACL ZARA
- BCSUPSHIPM - AP-BCN SUPPLIER SHIPMENT
- ICPRLQC - AP-LABORATORY QUALITY CONTROL
- ICBCMED - AP-BCN MEDIA
- ICBCMEDIA - AP-BCN MEDIA
- ICBCNEGORD - AP-BCN NEGOTIATION ORDER
- ICBCOV - AP-BCN OVERVIEW
- ICBCPPACLS - AP-BCN PP ACLS
- ICPRDIRPLA - AP-IOP Planning
- ICACPROD - AP-ACL Production
- ICBCPRODT - AP-BCN PRODUCT
- ICBCPCM - AP-BCN PURCHASE CONDITION MGMT
- ICPRPCIP - AP-PURCHASE CIP
- ICBCPCIP - AP-BCN PURCHASE CIP
- ICPRSITDEP - AP-IOP Sittings dependents
- ICPRPDP - AP-Purchase PDP
- ICPRDISPLA - AP-IOP Display
- ICBCSCHENG - AP-BCN SCHEDULING ENGINE
- ICPRCPP - AP-PURCHASE PRE-COSTING
- ICBCPRODN - AP-BCN PRODUCTION
- ICPRFPPCRT - AP-PURCHASING FP PRECOSTING REPORT
- ICBCPRDPLA - AP-BCN PRODUCT PLANNING
- ICBCPURENT - AP-BCN PURCHASING ENTITIES
- ICPRFPPFOR - AP-PURCHASING FP FORECAST
- ICPRFPPMOD - AP-PURCHASING FP MODEL
- ICBCPURPLA - AP-BCN PURCHASING PLANNING
- ICPRFPPROD - AP-PURCHASING FP PRODUCT
- ICPRFPPREC - AP-PURCHASING FP PRECOSTING
- ICPRPSEM - AP-PURCHASING SEM
- ICPRFPRPPM - AP-PURCHASING FP RPPM
- ICPRPPINSE - AP-PURCHASING PP INSERT
- ICBCQACRTL - AP-BCN QUALITY CONTROL
- ICPRRMM - AP-RAW MATERIAL MASTER
- ICPRRMPN - AP-RAW MATERIAL PLANNING
- ICBCRSKTRK - AP-BCN RISK TRACKING
- ICPRRMSRCH - AP-RAW MATERIAL SEARCH
- ICBCSELCAT - AP-BCN SELECTION CATALOG
- SCALMAPR - AP-Scalpers & Mappers
- ICPRSM - AP-SOURCING MASTER
- ITSUPSHIPM - AP-ITX SUPPLIER SHIPMENT
- ICPRFPSCVW - AP-PURCHASING FP SCENARIO VIEW
- ICACSUSINT - AP-ACL Sustainability Integration
- ICPRSUSPLA - AP-SUSTAINABILITY PLANNING
- ICBCSUSTRA - AP-BCN SUSTAINABILITY TRACEABILITY
- ICPRSUSEVA - AP-SUSTAINABILITY EVALUATION
- ICBCTEAMS - AP-BCN TEAMS
- ICBCSUSCON - AP-BCN SUSTAINABILITY CONNECT
- ICBCSUSWW - AP-BCN SUSTAINABILITY WASTE WATER
- ICACPRODN - AP-ACL Production
- SSP - AP-SSP
- UJOURNEYCF - AP-User Journey CF
- IOPBCCOMP - AP-IOP BC Components
- IOPCOMPRAS - AP-IOP Compras
- IOPTRANSP - AP-IOP Transporte
- TMSIOPTR - AP-TMS IOP Transporte
- EXCELENCIAP - Excelencia Operacional
- IOPPROSU - AP-IOP Product Support

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-19 | AI Agent | Initial comprehensive functional documentation |

**Confidentiality**: Internal use only - Inditex
**Next Review Date**: 2025-12-19
**Document Owner**: IOP Product Team
