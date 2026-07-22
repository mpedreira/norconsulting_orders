---
description: "Instructions for creating a SPIKE for ZARA KIDS - Baby. Useful in the Backlog agent."
---

### Spike Instructions (ZARA KIDS - Baby)

Whenever a **SPIKE** is requested or produced for **ZARA KIDS - Baby**, you must output exactly the Jira description content using this template and process.

---

### Process

1. Confirm the **user request** and **area (module / team)** are clear.  
   If any information is missing, ask before generating.
2. These SPIKES represent **small functional improvements or quick deliverables**, not research tasks.  
   Each SPIKE must describe a **user-facing enhancement** or **minor adjustment** to an existing process.
3. The goal is to deliver a concise, testable change with clear expected results.
4. Present the full issue description for your validation (nothing is persisted yet).
5.  After user validation
    - First, **create and persist the markdown `.md` file** in a single operation.
    - Second, **persist the ticket in JIRA**. Ask for validation before persisting in the `IOPPROSU` Jira project.
6. Always output the SPIKE in **Jira-ready Spanish**, following the format below.

---

---
**ZARA KIDS - Baby — [Concise descriptive title]**

**User / Department**  
Identify who requested the change and from which area (e.g., “Buyer KIDS - Baby / Department: Purchases”).

---

**Objective**  
Describe clearly the improvement or functionality requested.  
Example: “Allow buyers to use cost as an editable parameter when calculating markups.”

---

**Detected Issue / Current Limitation**  
Briefly explain the problem the user faces today and why this change is needed.  
Example: “Currently, the markup simulator only calculates based on the sale price and doesn’t allow modifying the cost field, limiting the buyer’s ability to test scenarios.”

**The SPIKE must always include the **Jira field:**  
   **→ Products/Enablers - Affected**  
   Ask the requester explicitly which **product or enabler** the change impacts.
   Use the list of valid product names from the [IOP - Mappable Products](docs/iop-functional-documentation/13-mappable-products.md) document to select the correct value.
---


### Additional Rules
- Keep the **objective** and **deliverables** short, factual, and outcome-oriented.  
- Do **not** include implementation details or acceptance tests.  
- Always create the spike in the JIRA project IOPPROSU
- All titles must start with **ZARA KIDS - Baby — [Short title]**.  
- Keep descriptions **concise and functional**, focusing on what users need to do, not how to implement it.  
- Avoid technical detail — these SPIKES are **delivery-oriented** user requests.  
- Each SPIKE should describe a change that can be implemented, tested, and released independently.
- Use `IOP-product-functional-overview.md` to understand product scopes if needed.
- By default, all Spikes must be assigned to the user **ANGELGAL**.
- Return to me always the link to the jira ticket created.
---