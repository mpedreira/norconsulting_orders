---
title: "IOP Training for Implementers – Sizes and Transportation"
url: "#iop-training-sizes-transportation"
date: "2025-11-25"
---

# IOP Training for Implementers – Sizes and Transportation

## 1. Overview

This session covered key concepts for IOP implementers regarding **size curves** and **transportation simulation**, including how comparables are used for purchase calculations and logistics.

## 2. Size Curves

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

## 3. Transportation Simulation

- **Unified in IOP**: Calculates both transportation costs and delivery dates (Hannover shipment, invoicing, service cycles).
- **Comparable Types for Simulation**:
  - **Automatic calculation**
  - **Average data**
  - **Manual input**
- **Key Notes**:
  - If a comparable is missing, manual input may be required in exceptional cases.
  - The simulation considers volumetry and packaging method for transport.
  - Repeated orders use existing comparables from the item record, unless sales data are insufficient.

## 4. Best Practices & Tips

1. Ensure the same size system is used when selecting comparables.
2. Verify size curve results against pre-order rankings.
3. For repeat orders, consider ATP stock to distribute sizes correctly.
4. Check all sales criteria (first weeks, best-selling weeks) to validate comparable selection.
5. Transportation simulations should account for packaging and volume differences.

## 5. Session Wrap-Up

- Some scenarios require manual review due to exceptions (e.g., accessories or costumes).