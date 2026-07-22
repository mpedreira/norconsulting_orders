# Confluence Rules

This document describes the rules to use Confluence via the MCP Atlassian server.

Use always this [Confluence URL](https://confluence.inditex.com/confluence) to access to the INDITEX Confluence documentation.

## Token Optimization

When calling Confluence MCP tools that accept an `output_format` parameter, follow these rules to minimize token usage:

- **Set `output_format=toon`** on these tools (metadata/list operations, ~20-27% savings):
  `confluence_get_spaces`, `confluence_search`, `confluence_get_page_children`, `confluence_get_comments`, `confluence_get_labels`, `confluence_get_attachments`, `confluence_download_attachment`, `confluence_get_space_pages`, `confluence_search_user`.

- **DO NOT set `output_format=toon`** on these tools (use default `json`):
  `confluence_get_page`, `confluence_get_page_by_title`.
  Reason: pages with HTML body content become **larger** with toon encoding (+3.5% for medium/large pages).

- **Write tools** (no `output_format` parameter):
  `confluence_add_comment`, `confluence_add_label`, `confluence_create_page`, `confluence_remove_label`, `confluence_update_page`.
