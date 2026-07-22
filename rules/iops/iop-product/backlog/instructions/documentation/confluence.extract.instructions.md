---
description: "Instructions for extracting documentation from Confluence. Useful in the Documentation agent."
---

### Using Confluence MCP (flow)

Process:

1. **Attempt to open and fetch content over each link**,
      * Fetch each link content as .md file using **Confluence MCP**.
      * Create a "slugified" filename from the title (e.g., "Main Feature" -> `main-feature.md`).
      * **Save the full content** of the `.md` file inside the `docs/functional-documentation` folder in a single operation.
      
2. **If the extraction fails or returns an error**, 
       - Ask the user: "The Confluence extraction did not complete successfully. Would you like to try again using the Confluence tools, or switch to the Chrome MCP extraction method?"
       - **If the user choose Confluence**, use **Confluence MCP (flow) steps** to extract documentation pages.
       - **If the user choose Chrome MCP**, use **Chrome MCP (browser flow) steps** to extract documentation pages.