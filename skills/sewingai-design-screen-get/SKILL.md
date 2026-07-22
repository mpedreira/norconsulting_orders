---
name: sewingai-design-screen-get
description: >
  Retrieve SewingAI design screen HTML content from a design URL. Use when the user provides a SewingAI prototype design link with screen query parameters and needs to fetch one or more screens. Calls getDesignScreen via MCP for each screen ID. Keywords: get sewing design screen, sewingai, prototype, screen, MCP, htmlContent, URL, fetch screen, retrieve design.
---

# Get Design Screen

## Overview

Use this skill when the goal is to retrieve one or more existing screens from a SewingAI prototype given a prototype URL.

The URL follows this pattern:

```
https://{host}/sewingai/web/prototype/{prototypeId}?screen={screenId1},{screenId2},...
```

The host can vary depending on the environment (dev, pre, pro). Do not hardcode or validate the host.

The `prototypeId` is extracted from the URL path and used as the `designId` parameter in MCP calls.

The `screen` query parameter contains one or more screen IDs separated by commas.

## When to use

Trigger this skill when the user:

- shares a SewingAI prototype design URL that contains a `?screen=` query parameter;
- asks to retrieve, fetch, or get screens from a design prototype;
- asks to see the HTML content of one or more screens from a design prototype link.

Typical keywords:

- `get screen`
- `fetch screen`
- `retrieve design`
- `screen HTML`
- `design prototype URL`
- `design link`
- `sewingai screen`

## Required MCP tools

Use only this tool for the core flow:

1. `getDesignScreen`

## Workflow

### Step 1. Parse the prototype URL

Extract from the URL:

- `prototypeId` — the UUID in the path segment after `/prototype/`.
- Screen IDs — split the value of the `screen` query parameter by `,` to obtain individual screen IDs.

Example:

```
https://devtools.inditex.com/sewingai/web/prototype/a3b1c2d4-5e6f-4789-90ab-cdef12345678?screen=b4c2d3e5-6f70-4890-a1bc-def234567890,c5d3e4f6-7081-4901-b2cd-ef0345678901
```

Yields:

- `prototypeId`: `a3b1c2d4-5e6f-4789-90ab-cdef12345678`
- Screen IDs: `b4c2d3e5-6f70-4890-a1bc-def234567890`, `c5d3e4f6-7081-4901-b2cd-ef0345678901`

### Step 2. Fetch each screen

For each screen ID, call `getDesignScreen` with:

```json
{
  "designId": "<prototypeId>",
  "screenId": "<screenId>"
}
```

Where `designId` equals the `prototypeId` extracted from the URL path.

Make one call per screen ID.

If a call fails for a particular screen, report the error for that screen and continue fetching the remaining screens.

### Step 3. Return the results

For each successfully retrieved screen, return:

1. **Screen metadata**: `id`, `title`, `deviceType`, `width`, `height`, `imageUrl`.
2. **Raw HTML content**: the `htmlContent` field exactly as returned.
3. **Descriptive summary**: interpret the HTML content and provide a brief description of the screen layout, sections, and components.

Expected response shape per screen:

```json
{
  "id": "b4c2d3e5-6f70-4890-a1bc-def234567890",
  "designId": "a3b1c2d4-5e6f-4789-90ab-cdef12345678",
  "title": "Login",
  "htmlContent": "<section class=\"login\"><h1>Sign in</h1></section>",
  "imageUrl": "https://storage.example.com/screens/b4c2d3e5/preview.png",
  "deviceType": "mobile",
  "positionX": 0,
  "positionY": 0,
  "width": 375,
  "height": 812,
  "createdAt": "2026-01-15T10:05:00.000Z",
  "updatedAt": "2026-01-15T10:30:00.000Z"
}
```

The `htmlContent` field is the primary output to consume.
