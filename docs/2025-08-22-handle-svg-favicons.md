# 2025-08-22: Handle SVG Favicons in StationList

## Context
Some radio station favicons are served as SVG files, while others use PNG, JPG, or WEBP formats. Previously, favicon rendering in `StationList` defaulted to a single fallback, with no format distinction. SVG rendering with cropping and style classes (like `object-cover`) may cause visual issues or missing images if SVGs fail to load.

## Action Plan
- Detect station favicon extension and branch fallback logic for SVG vs PNG/JPG.
- Use `/placeholder-logo.svg` as a fallback for SVG favicons, `/placeholder-logo.png` for others.
- Maintain existing style for all formats.
- Clearly comment logic for maintainability.

## Files Changed
- `src/components/StationList.tsx`

## Implementation

- Refactored `StationFavicon` function:
    - Detects `.svg` favicon URLs (case-insensitive).
    - Selects SVG placeholder or PNG fallback accordingly.
    - Comments document design and reasoning.

## Observations

- No new dependencies introduced.
- UI now handles SVG favicons gracefully, improving consistency and preventing broken icon rendering.

## Status

- **Completed:** 2025-08-22
