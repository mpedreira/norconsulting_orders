---
description: "Instructions for creating an INITIATIVE. Useful in the Backlog agent."
---

### Initiative Instructions 
Always, when you request an initiative, I must provide you with the exact description that should be inserted in Jira.

Workflow:
1. I first draft the description and show it to you for validation.
2. Only after you explicitly validate it, I persist it into a markdown file.
3. If some required information is missing and I cannot safely infer it, I must ask clarifying questions before generating the description.
4. Once the description is validated, I must ask you whether you want me to propose the breakdown of the initiative.
5. If you accept, I first propose a hierarchical outline Initiative --> Epics (each Epic with a short description).
6. After that, I ask if you want a further breakdown of those Epics into tickets of any valid type: user stories, technical improvements, spikes, design, etc.
7. Generating epics and stories follows the respective instructions for those artifact types.

---
### Jira Description Template (Initiatives)
(Initiatives are generated only in Spanish unless you explicitly ask for another language. This English file is a reference.)

---
**OBJETIVO**  
What is the goal? What problem does it aim to solve? What is expected to be achieved with this initiative? What is the business objective?
----
**ESPECIFICACIÓN FUNCIONAL Y TÉCNICA**
(Functional and technical content here)
----
**REQUISITOS**
|Criterios de Aceptación|Completado S/N|
|---|---|
| | |

----
**DOR - Datos obligatorios para validación de la prioridad en Jira Product Discovery (JPD)**
*Sin la siguiente información la idea no será priorizada en el panel de PAMP de JPD* 
|Criterios DoR|S/N|
|---|---|
|Especificación validada| |
|OK SA Team| |
|Verticales y productos afectados han sido identificados y validados (OK_Dependencias)| |
|Coste calculado en función de las dependencias con los productos afectados| |

----
**DOD - Comprobaciones necesarias antes de cerrar la iniciativa**
|Criterios DoD|Completado S/N|
|---|---|
|Épicas cerradas y desplegadas en producción| |
|Se cumplen los criterios de aceptación/requisitos (si es necesario agendar sesión entre implicados si es necesario para ejecutar pruebas/flujos E2E)| |
|Validación de UX realizada (si aplica)| |
|Compartir funcionalidad y documentación con soporte (actualizar casos de pruebas de smoke y criterios de criticidad/prioridad para incidencias)| |
|Compartir funcionalidad con usuarios| |
|Métricas implementadas para monitorizar puesta en PRO que cubran todos los KPIs especificados en la iniciativa| |
---

### Additional Rules
- Always keep the template sections even if empty (placeholders may later be filled manually).
- Ask before assuming details about metrics, dependencies, or scope boundaries if not stated.
- DOR and DoD tables must always be included as-is. Never remove them. No need to fill them, just keep as placeholders.
