# Task: Fix Clock Hydration Error

**Date:** 2025-08-22  
**Related file:** src/components/Clock.tsx

## Context

A hydration mismatch error was occurring in the `Clock` component. The cause was due to rendering the current time during server-side rendering (`useState(new Date())`), so the initial HTML generated on the server didn't match the client, leading to hydration failure in Next.js.

## Plan

- Update the `Clock` component to only render the actual time after it has mounted on the client, using a `mounted` state.
- Ensure that the time value is never rendered during SSR.
- Test that the error is resolved and log all actions and their effect.

## Files to modify

- src/components/Clock.tsx

## Observations

Next.js hydration issues are common with dynamic per-client values. Ensuring no client-specific data is rendered on the server resolves this type of bug.
