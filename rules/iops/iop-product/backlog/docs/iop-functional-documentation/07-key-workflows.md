---
title: "IOP - Key Workflows"
url: "#7-key-workflows"
date: "2025-11-19"
---

# 7. Key Workflows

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
