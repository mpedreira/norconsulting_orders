---
description: "Instructions for converting complex Jira descriptions to clean Markdown. Useful in the Backlog agent."
---

**Objetivo del documento**
Definir reglas estrictas, completas y reproducibles para convertir descripciones reales de Jira (incluyendo tablas, formatos wiki, imágenes, 22 acceptance criteria, encabezados, listas y bloques técnicos) a Markdown limpio, legible y compatible con nuestra documentación.

Estas instrucciones se basan explícitamente en el ejemplo real proporcionado del issue **ICPRRMM‑10967**.
---

## 1. Principios generales

1. Mantener **el orden original** del contenido.
2. Convertir siempre **todas las tablas**, aunque tengan muchas columnas o más de 20 filas, en tablas de Acceptance Criteria.
3. Conservar **títulos (h1, h2, h3...)**, énfasis, cursivas y negritas.
4. Convertir imágenes `!name.png|width=...,height=...!` a Markdown: `![name](attachments/name.png)`.
5. Eliminar todo HTML sobrante, saltos rotos, espacios invisibles y caracteres inconsistentes.
6. Cuando un contenido mezcle wiki + texto normal, procesar **wiki primero**.

---

## 2. Conversión de encabezados Jira → Markdown

| Formato Jira | Markdown |
| ------------ | -------- |
| `h1.`        | `# `     |
| `h2.`        | `## `    |
| `h3.`        | `### `   |
| `h4.`        | `#### `  |
| `h5.`        | `##### ` |

**Ejemplo real:**
`h1. 2. Acceptance Criteria` → `# 2. Acceptance Criteria`

---

## 3. Conversión de tablas (caso crítico: tabla de los 22 Acceptance Criteria)

Las tablas Jira utilizan:

* Encabezado: `||Header||Header2||...||`
* Filas: `|col1|col2|...|`

### Reglas obligatorias

1. Generar tabla Markdown **GFM**:

   ```md
   | Col1 | Col2 | ... |
   |------|------|-----|
   | ...  | ...  | ... |
   ```
2. Convertir **TODAS** las columnas, aunque la fila esté rota en múltiples líneas.
3. Las filas que contengan saltos o líneas con “And” deben combinarse dentro de su celda.
4. Preservar siempre textos enfatizados `{_}text{_}` → `_italic_`.
5. No eliminar información, aunque Jira tenga filas vacías.

### Caso especial: tabla con 22 Acceptance Criteria

Cada fila debe terminar siendo **UNA FILA Markdown válida**, combinando todas las líneas multirrenglón en el contenido de la celda.

### Ejemplo reconstruido (simplificado)

Entrada Jira:

```
||AC||Scenario||Given||When||Then||
|01|Display filter bar ...|
  And this behavior applies ...|
```

Markdown:

```md
| AC | Scenario | Given | When | Then |
|----|----------|--------|-------|-------|
| 01 | Display filter bar ... | I am viewing ... | the filter bar is displayed | a maximum of 4 filters are shown ...<br>And this behavior applies to all screen sizes |
```

Regla: **Usar `<br>` dentro de la celda** cuando la fila original tiene saltos internos.

---

## 4. Conversión de enfatizados Jira → Markdown

| Jira           | Markdown   |
| -------------- | ---------- |
| `*bold*`       | `**bold**` |
| `{_}italic{_}` | `_italic_` |
| `*And*`        | `**And**`  |

Preservar énfasis incluso dentro de celdas de tabla.

---

## 5. Conversión de imágenes

Entrada Jira:

```
!image-2025-06-23-18-43-56-419.png|width=621,height=364!
```

Markdown:

```
![image-2025-06-23-18-43-56-419.png](attachments/image-2025-06-23-18-43-56-419.png)
```

Reglas:

1. Ignorar ancho/alto.
2. El nombre del archivo debe coincidir exactamente.
3. Guardar la imagen en `attachments/`.

---

## 6. Listas, bullets y numeraciones

### Listas Jira → Markdown

* `#` numeración → `1.` `2.` etc.
* `*` bullet → `- `

Reglas:

* Mantener indentación.
* No mezclar estilos.

---

## 7. Enlaces Jira → Markdown

Entrada:

```
[Feedback message|https://www.figma.com/...]
```

Markdown:

```
[Feedback message](https://www.figma.com/...)
```

Regla: Si el texto del enlace está vacío, usar la URL como texto.

---

## 8. Secciones largas narrativas (ej: “Tech Notes”, “Details”, “Technical details”)

Reglas:

* Mantener títulos convertidos.
* No eliminar indentación original.
* No colapsar líneas que aporten significado.

Ejemplo:
`h1. 3. Tech Notes` → `# 3. Tech Notes`

---

## 9. Manejo de ejemplos reales de API, contratos y código

Si aparece contenido en formato de lista:

```
# {fromHandoverDate}: Start date ...
```

Convertir a:

```md
- **fromHandoverDate**: Start date ...
```

Si es JSON o código, envolver en fences:

````md
```json
{ "example": true }
````

```

---

## 10. Conversión de texto técnico con llaves dobles `{{field}}`
Reglas:
- Mantener llaves: `{{field}}` → ``{{field}}`` (inline code)

Ejemplo:
```

Only those lines whose {{serviceDate}} falls...

```
Markdown:
```

Only those lines whose `{{serviceDate}}` falls...

```

---

## 11. Traducciones (tablas especiales al final)
Entrada:
```

||Spanish||English||
|HANDOVER|HANDOVER|

````
Markdown:
```md
| Spanish | English |
|---------|---------|
| HANDOVER | HANDOVER |
````

Reglas:

* Las tablas de traducción siguen mismas reglas que cualquier otra tabla.

---

## 12. Validaciones obligatorias antes de guardar el `.md`

1. Todas las tablas deben tener la misma cantidad de columnas por fila.
2. No quedar ningún `||header||` sin convertir.
3. No quedar ninguna fila colgando sin separador.
4. No dejar imágenes en formato Jira.
5. No dejar `{_}` sin transformar.
6. No dejar saltos sueltos dentro de tablas.
7. No perder ninguna línea del contenido original.

---

## 13. Estructura final recomendada del `.md`

1. Título (summary)
2. Metadata opcional (issue-key, estado…)
3. Narrative
4. Acceptance Criteria (con tabla completamente reconstruida)
5. Tech Notes
6. Details
7. Imágenes
8. Traducciones

---

## 14. Errores comunes a evitar

❌ Dejar filas de tabla partidas sin unir.
❌ Perder celdas completas (muy frecuente en tablas con más de 20 filas).
❌ No convertir imágenes.
❌ No respetar negritas y cursivas.
❌ Convertir mal encabezados (especialmente `h1.` que se repite).
❌ Eliminar filas vacías que sí contienen información.

---

## 15. Objetivo final

Generar Markdown **perfecto**, **estructurado**, **legible**, **sin pérdida de información**, y totalmente consistente incluso en los casos más complejos como el del issue **ICPRRMM‑10967**.

---

**Fin del documento de instrucciones.**