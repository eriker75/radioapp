# [2025-08-22] Fix: Add QueryClientProvider root for React Query

## Contexto

Al intentar usar `useQuery` en [`src/components/StationList.tsx`](src/components/StationList.tsx:1) se presentaba el error:

\`\`\`
Error: No QueryClient set, use QueryClientProvider to set one
\`\`\`
Esto ocurre si no se coloca `<QueryClientProvider>` de React Query envolviendo el árbol principal. Además, la instancia de `QueryClient` se inicializaba incorrectamente con `useQueryClient()` fuera del componente raíz, lo cual no es válido.

## Plan y solución

**Versión final implementada tras retroalimentación del usuario (mejor best-practice Next.js):**

- Se creó un componente [`src/components/QueryProvider.tsx`](src/components/QueryProvider.tsx:1) que:
  - Es un "client component" (empieza con `"use client";`)
  - Crea internamente el QueryClient por render
  - Envuélve toda la UI con `<QueryClientProvider client={queryClient}>...`
  - Hace disponibles las devtools de React Query con `<ReactQueryDevtools />`
- El layout raíz [`src/app/layout.tsx`](src/app/layout.tsx:1) ahora simplemente envuelve el `children` con `QueryProvider`.
- Se instaló el paquete `@tanstack/react-query-devtools` como dependencia.
- Se retiró todo rastro previo de QueryClient/manuales desde el layout, para mantener la separación de concerns y facilitar el mantenimiento.

**Comando usado para devtools:**

\`\`\`bash
npm install @tanstack/react-query-devtools
\`\`\`

- Verificado que el error desaparezca y `useQuery` funciona en toda la app, con herramientas de debug disponibles.

## Archivos modificados

- [`src/app/layout.tsx`](src/app/layout.tsx:1)
- [`src/components/QueryProvider.tsx`](src/components/QueryProvider.tsx:1)
- [`package.json`](package.json:1)

## Observaciones

- El error impedía usar React Query (TanStack) en toda la UI.
- Ahora todos los hooks bajo esta jerarquía pueden utilizar `useQuery` y `useMutation` correctamente.
- Se facilita el debug y el approach es fácilmente portable a layouts anidados.

## Estado de la tarea

- Plan: ✅
- Doing: ✅
- Completed: ✅
