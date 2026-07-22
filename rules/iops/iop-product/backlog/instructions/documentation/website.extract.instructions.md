---
description: "Instructions for extracting documentation from a website. Useful in the Documentation agent."
---

### Using Chrome MCP (browser flow)**

Process:

1.  **Request the following information**:
        *   **Navigation instructions**: How is the index accessed? (e.g., "hamburger menu in the top-left corner," "sidebar navigation," "links in the footer").
        *   **Authentication handling**: Ask if the site requires a login. If so, warn that you will ask them to log in manually when the time comes.
2.  **Open the provided URL** using browser tools (Chrome MCP).
3.  **Manage authentication**: If the site redirects to a login page, pause and **ask the user to log in** in their own browser. Wait for their confirmation to continue.
4.  **Navigate to the index** following the user's instructions.
5.  **Get all links** from the index. Filter out links that are not documentation (e.g., "Logout," "Profile," "Settings").
6.  **Iterate over each link**, 
    *   Navigate to the page
    *   Extract the page **title**.
    *   Extract the **original URL**.
    *   Extract the **modification date** if visible.
    *   Extract the **main content** from the page body.
    *   Create a "slugified" filename from the title (e.g., "Main Feature" -> `main-feature.md`).
    *   **Build the full file content**, including YAML frontmatter, H1 title, and the body text.
            ```markdown
            ---
            title: "Extracted Page Title"
            url: "Original page URL"
            date: "Extraction or modification date"
            ---

            # Extracted Page Title

            ...extracted content...
            ```
    *   **Save the full content** to a new `.md` file inside the `docs/functional-documentation` folder in a single operation.