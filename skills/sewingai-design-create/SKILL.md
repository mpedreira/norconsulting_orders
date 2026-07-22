---
name: sewingai-design-create
description: >
  Create a SewingAI prototype screen through SewingAI MCP tools plus the local wait helper in scripts/mock-wait-for-design-completion.js. Use when an agent needs to create one screen from a prompt, gate checks without terminal sleep, poll efficiently, and fetch the final generated screen. Keywords: create sewing design, sewingai, prototype, screen, MCP, prompt, polling, script, wait helper.
---

# Create Design

## Overview

Use this skill when the goal is to create a single prototype screen through the SewingAI MCP tools.

This skill is intentionally narrow and efficient.

Available design systems in the current SewingAI runtime:

- `IOPDS` - IOP Design System
- `ZARA` - Zara
- `ZARAHOME` - Zara Home
- `BERSHKA` - Bershka
- `STRADIVARIUS` - Stradivarius
- `PULLANDBEAR` - Pull&Bear
- `OYSHO` - Oysho
- `LEFTIES` - Lefties
- `MASSIMODUTTI` - Massimo Dutti

If no design system is specified, or the provided key is not registered, the runtime falls back to `IOPDS`.

- Create the design once.
- Send one prototype prompt correctly.
- Wait quietly for about 30 seconds before the first validation.
- Poll only the minimum state needed.
- Use the local wait helper in `scripts/` to decide when a check is allowed.
- Return the final created screen.

## When to use

Trigger this skill when the user asks for any of the following:

- create one screen in SewingAI;
- create a prototype screen remotely;
- send a prompt to SewingAI and bring back the generated screen;
- use MCP tools to generate a screen without dealing with streaming.

Typical keywords:

- `create design`
- `prototype design`
- `screen`
- `remote prompt`
- `sewingai`
- `design chat`

## Required MCP tools

Use only these tools for the core flow:

1. `createDesignChat`
2. `sendPrototypeChatMessage`
3. `getDesignById`
4. `listDesignScreens`
5. `getDesignScreen`

Optional:

1. `getDesignChat` only if the user also wants the textual assistant output.

Required local helper asset:

1. `scripts/mock-wait-for-design-completion.js`

Do not widen the flow unless the user asks for it.

## Minimal workflow

### Step 1. Create the prototype design

- `prototype`

Call `createDesignChat` with:

```json
{
	"creationType": "prototype",
	"designData": {
		"title": "Zara Home screen",
		"designSystem": "ZARAHOME",
		"metadata": {}
	},
	"userPrompt": "Create the first screen for a Zara Home experience"
}
```

Use the exact registered keys when you want to target a specific design system: `IOPDS`, `ZARA`, `ZARAHOME`, `BERSHKA`, `STRADIVARIUS`, `PULLANDBEAR`, `OYSHO`, `LEFTIES`, or `MASSIMODUTTI`.

Persist from the response:

- `id` as `prototypeId`
- `title`

### Step 2. Send the prompt correctly

Call `sendPrototypeChatMessage` with:

```json
{
	"designId": "<designId>",
	"message": "Create a single desktop screen for Zara Home with a premium editorial hero, category highlights, and a curated products section.",
	"threadId": "<designId>",
	"designInstructions": "Generate only one screen. Prioritize layout quality and realistic merchandising.",
	"attachments": []
}
```

Rules for the prompt:

- put the actual generation request in `message`;
- set `threadId` equal to `designId`;
- use `designInstructions` only for short control hints;
- ask explicitly for one screen if the user wants one screen.

### Step 3. Gate the first validation with the helper script

After `sendPrototypeChatMessage`, do not validate immediately. Capture a `startedAt` timestamp and use the helper script to gate the first `getDesignById`.

Initial gate command:

```bash
node $(dirname "$SKILL_PATH")/scripts/mock-wait-for-design-completion.js \
	--design-id=<designId> \
	--started-at=<startedAt> \
	--initial-delay-ms=30000 \
	--poll-interval-ms=15000 \
	--timeout-ms=180000 \
	--complete-after-ms=45000
```

Interpretation:

- `waiting-initial-delay`: do not call `getDesignById` yet; call the helper again later.
- `poll-ready`: exactly one `getDesignById` is allowed.
- `completed`: it is worth checking the design or screens immediately.
- `timed-out`: stop and report the timeout.
- `invalid-request`: stop and fix the helper invocation.

The important rule is the quiet window itself: no immediate MCP polling, no repeated `getDesignById` before the helper allows it, and no extra status churn.

Example helper result before the first check:

```json
{
	"status": "waiting-initial-delay",
	"designId": "<uuid>",
	"shouldPollDesign": false,
	"done": false,
	"nextRecommendedCheckAt": "2026-06-23T10:22:20.000Z"
}
```

### Step 4. Poll only until execution finishes

Call `getDesignById` only after the helper returns `poll-ready` or `completed`.

If `activeStreamId` is still present, record a fresh `startedAt` for that check and reuse the helper to gate the next status read.

Stop polling when `activeStreamId` is no longer present.

Do not rely on `workMode` alone.

Follow-up gate command after a status check that still has `activeStreamId`:

```bash
node $(dirname "$SKILL_PATH")/scripts/mock-wait-for-design-completion.js \
	--design-id=<designId> \
	--started-at=<lastCheckAt> \
	--initial-delay-ms=15000 \
	--poll-interval-ms=15000 \
	--timeout-ms=180000 \
	--complete-after-ms=45000
```

Loop rule:

- `waiting-initial-delay`: call the helper again later and do not hit MCP status endpoints yet.
- `poll-ready`: do one `getDesignById`.
- `completed`: stop status polling and move to screen retrieval.
- `timed-out`: stop and report the timeout.

### Step 5. Obtain the final created screen

Call `listDesignScreens`.

If at least one screen exists, take the relevant `screenId` and then call `getDesignScreen`.

Use `getDesignScreen` as the source of truth for the final result.

Build the final prototype URL with the `prototypeId` captured from `createDesignChat` using this exact pattern:

```text
https://devtools.inditex.com/sewingai/web/prototype/<prototypeId>
```

Return from that final screen at least:

- `id`
- `title`
- `prototypeUrl`
- `htmlContent`
- viewport or size metadata if present

## Efficient decision rules

1. Use only the five core tools unless the user explicitly asks for more.
2. Create once and send one well-formed prompt.
3. Capture `startedAt` immediately after `sendPrototypeChatMessage` is accepted.
4. Use the helper script to gate the first status check.
5. Reuse the helper script to gate each follow-up status check.
6. Stop polling as soon as `activeStreamId` disappears.
7. Read the final result from `getDesignScreen`, not only from `listDesignScreens`.
8. When responding to the user, always include the final prototype URL built as `https://devtools.inditex.com/sewingai/web/prototype/<prototypeId>`.

## Guardrails

- Do not introduce tooling outside the five MCP tools and `scripts/mock-wait-for-design-completion.js`.
- Do not use `sendDesignChatMessage` for this flow.
- Do not expect streaming.
- Do not issue `getDesignById` before the helper says `poll-ready` or `completed`.
- Do not treat helper timing as the source of truth for final screen content.
- Do not treat design creation as proof that the screen already exists.
- Do not stop at `listDesignScreens` if the goal is the final screen content.
- Do not guess the final URL from any value other than the `prototypeId` returned by `createDesignChat`.

## Local Helper Contract

The local helper asset used by this skill is:

- `scripts/mock-wait-for-design-completion.js`

Purpose:

- model the future `waitForDesignCompletion` state contract;
- return deterministic JSON states from timestamps;
- gate MCP checks without using terminal sleep.

Suggested states:

- `waiting-initial-delay`
- `poll-ready`
- `completed`
- `timed-out`
- `invalid-request`

Suggested arguments:

- `--design-id`
- `--started-at`
- `--initial-delay-ms`
- `--poll-interval-ms`
- `--timeout-ms`
- `--complete-after-ms`

Example shape:

```json
{
	"status": "poll-ready",
	"designId": "<uuid>",
	"shouldPollDesign": true,
	"done": false,
	"nextRecommendedPollAt": "2026-06-23T10:22:05.000Z"
}
```

Example commands:

```bash
started_at="$(node -p 'new Date().toISOString()')"

node $(dirname "$SKILL_PATH")/scripts/mock-wait-for-design-completion.js \
	--design-id=123e4567-e89b-12d3-a456-426614174000 \
	--started-at="$started_at" \
	--initial-delay-ms=30000 \
	--poll-interval-ms=15000 \
	--timeout-ms=180000 \
	--complete-after-ms=45000
```

```bash
last_check_at="$(node -p 'new Date().toISOString()')"

node $(dirname "$SKILL_PATH")/scripts/mock-wait-for-design-completion.js \
	--design-id=123e4567-e89b-12d3-a456-426614174000 \
	--started-at="$last_check_at" \
	--initial-delay-ms=15000 \
	--poll-interval-ms=15000 \
	--timeout-ms=180000 \
	--complete-after-ms=45000
```

## Fast reference

1. `createDesignChat`
2. `sendPrototypeChatMessage`
3. capture `startedAt`
4. call `scripts/mock-wait-for-design-completion.js`
5. when helper returns `poll-ready` or `completed`, call `getDesignById`
6. if still active, capture a fresh `lastCheckAt`, rerun the helper, and repeat step 5
7. `listDesignScreens`
8. `getDesignScreen`

## Example prompts that should trigger this skill

- `create one Zara Home screen through SewingAI MCP and return the final screen`
- `generate a prototype screen from this prompt and fetch the created screen`
- `use SewingAI MCP tools to create a single screen and wait between checks`
