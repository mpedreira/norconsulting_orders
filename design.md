# Design Direction

## Goal
Create an operations console for orders data with a visual language inspired by inditex.com, adapted to data-dense workflows. The UI must feel premium and editorial but remain practical for filtering, reviewing and exporting datasets.

## Core Visual Principles
- Editorial hierarchy: large serif headlines plus restrained sans-serif body text.
- Neutral palette: warm off-white backgrounds, charcoal text, subtle stone borders.
- Spacious rhythm: generous section paddings and consistent breathing room around filters and tables.
- Structured density: compact table rows with clear separators and high legibility.
- Motion with restraint: quick reveal transitions on page and panel load only.

## Typography
- Display: Times New Roman or equivalent serif stack.
- Body/UI: Avenir Next or equivalent humanist sans-serif stack.
- Mono data snippets: SF Mono style stack.

## Color Tokens
- Main background: warm light neutral.
- Panel background: pure white.
- Accent: near-black for active states and strong controls.
- Borders: two levels, regular and emphasized.
- Error: deep muted red, never fluorescent.

## Layout
- Max content width around 1200px.
- Persistent top bar with product identity.
- Primary nav tabs for Pedidos, Incidencias, Centros and Catalogo.
- Every page uses the same sequence: title, filters, actions, data table.

## Component Rules
- Filters use a responsive grid with min width constraints.
- Action bar is always single-level and wraps on mobile.
- Export controls are visible near data context.
- Tables must keep sticky visual structure through consistent header tone and border rhythm.
- Empty/error/loading states are text-first and explicit.

## Responsive Behavior
- Desktop: full width data views with horizontal scroll for wide tables.
- Mobile: reduced paddings, wrapped action controls, no hidden critical actions.
- Keep one-handed reach in mind for primary actions.

## Accessibility
- Sufficient text contrast on neutral backgrounds.
- Do not rely on color only to indicate status.
- Maintain keyboard focus visibility in forms and nav.
- Use semantic elements for tables and headings.

## Scope Notes
- This design direction intentionally references the tone of inditex.com without copying corporate page layouts.
- The console remains an operational tool first; style should support speed and clarity.
