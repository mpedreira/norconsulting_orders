---
description: "Instructions for creating a BUG report. Useful in the Backlog agent."
---

### Bug Instructions

Whenever a **BUG** is requested, you must output the Jira description content using this template and process.

---

### Process

1.  Extract all relevant information from the user's request, including screenshots or logs if provided.
2.  Ask for any missing mandatory information before generating the ticket.
3.  Generate the bug description using the template below.
4.  Show the draft to the user for validation.
5.  After user validation
    - First, **create and persist the markdown `.md` file** in a single operation.
    - Second, **persist the ticket in JIRA**. Ask for validation before persisting in the `IOPPROSU` Jira project.
---

**The BUG could include the **Jira fields:**
   **→ Products/Enablers - Principal**  
   **→ Products/Enablers - Affected**  
   Ask the requester explicitly which **product enabler principal** and **product enabler affected** the change impacts.
   Use the list of valid product names from the [IOP - Mappable Products](docs/iop-functional-documentation/13-mappable-products.md) document to select the correct value.
---

### Jira Bug Description Template

**Título**: [Concise descriptive title]

**Resumen del problema:**
[Briefly describe the core issue.]

**Pasos para reproducir:**
1.  [Step 1]
2.  [Step 2]
3.  [Step 3]

**Resultado esperado:**
[What should have happened.]

**Resultado actual:**
[What actually happened.]

**Información adicional:**
*   **Referencia:** [e.g., 74-47XGP]
*   **Descripción:** [e.g., GORRA COLOR BLOCK SNOOPY 1T]
*   **Entorno:** [e.g., Produccion]
*   [Any other relevant data]

---

### Example of a created bug

This is the description of the bug [IOPPROSU-4724](https://jira.inditex.com/jira/browse/IOPPROSU-4724)

**Resumen del problema:**
El artículo con referencia `74-47XGP` ("GORRA COLOR BLOCK SNOOPY 1T") no aparece en el dashboard de Calidad, a pesar de estar marcado como un desarrollo compartido con dicho equipo (CC).

**Pasos para reproducir:**
1.  Acceder al dashboard de Calidad.
2.  Buscar o filtrar por la referencia `74-47XGP`.

**Resultado esperado:**
El artículo `74-47XGP` debería ser visible en el listado, ya que el equipo de Calidad (CC) es uno de los responsables.

**Resultado actual:**
El artículo no se encuentra en el dashboard.

**Información adicional del artículo:**
*   **Referencia:** `74-47XGP`
*   **Descripción:** `GORRA COLOR BLOCK SNOOPY 1T`
*   **Color:** `330 MULTICOLO`
*   **Equipos responsables:** MD, C, **CC**