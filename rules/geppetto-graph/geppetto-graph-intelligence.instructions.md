---
description: "Use when navigating unfamiliar code and choosing between built-in search/read and direct Geppetto Graph (gpto) MCP exploration"
author: Geppetto Team
version: 2.2
tags: ["gpto", "geppetto-graph","code-intelligence", "codebase-exploration", "impact-analysis"]
applyTo: "**/*"
---

# Geppetto Graph MCP Code Intelligence

For Swift/iOS, `geppetto-graph-swift` is the canonical skill. For other
languages and general graph use, `geppetto-graph-explore` is the canonical skill.
This always-on file carries only the routing heuristic and does not duplicate
skill guidance.

## When to reach for Geppetto Graph (gpto)

gpto MCP tools answer structural questions from a pre-built graph: where code lives, what a
file or directory declares, which module owns a symbol, who conforms to a
protocol, and what graph evidence exists before a change. Route by task shape,
not by whether you already know a name.

## Swift/iOS routing

If working in a Swift/iOS repo and the task involves understanding unfamiliar
code, load `#skill:geppetto-graph-swift`.

Load it even if you already know a symbol or path, when the question is about:

- which module/target owns a symbol
- what a file or directory declares
- full surface of a type split across extensions
- who conforms to a protocol
- class/protocol hierarchy
- confirmed caller/impact evidence before a change

Skip it only when the next step is obviously a direct source operation:

- exact literal/string/API syntax search
- known small file read
- simple grep already gives the answer

## General routing

- **Direct source operation** (exact literal, known small file, simple grep answer)
  → use built-in search/read. Faster and cheaper.
- **Location, structure, ownership, relationships, or blast radius is unknown**
  → use `#skill:geppetto-graph-explore` (or `#skill:geppetto-graph-swift` for
  Swift/iOS).
- **Before editing or asserting how code behaves** → confirm exact source with built-in file reads. gpto snippets are orientation, never the source of truth.

If the gpto MCP tools are unavailable, fall back to built-in search and file reads.
