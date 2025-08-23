# Dev Log - radioapp

## [2025-08-22] Fix Clock SSR Hydration Error

**Resumen:**  
Solucionado error de hidratación en Next.js causado por la inicialización del reloj (`Clock`) con `new Date()` durante SSR, lo que generaba HTML inconsistente entre servidor y cliente.

**Detalles del cambio:**  
- Modificado [`src/components/Clock.tsx`](src/components/Clock.tsx:1) para que solo renderice el reloj tras el montaje en cliente, previniendo el HTML inconsistente.
- Ahora el reloj no causa error de hidratación y sigue funcionando en tiempo real.

**Archivos afectados:**  
- [`src/components/Clock.tsx`](src/components/Clock.tsx:1)

**Impacto:**  
La interfaz ahora es robusta, el error de Next.js desaparece y el componente sigue cumpliendo su función.

## [2025-08-22] Implementación módulo radio + anuncios programados con Next.js

**Resumen:**  
Desarrollada aplicación web Next.js que permite escuchar radios online usando Radio Browser API e insertar anuncios mp3 programados, con control total de reproducción y almacenamiento local.  
Se construyeron los siguientes módulos principales:
- **Clock:** Reloj tiempo real en UI
- **StationList:** Catálogo de emisoras conectadas a Radio Browser, selección inmediata
- **RadioPlayer:** Reproductor compatible que pausa automáticamente para reproducir anuncios programados
- **AdManagerModal:** Gestión completa de anuncios (subida mp3, título, descripción, horario, borrado, historial), persistente en localStorage, con lógica de disparo exacto a la hora programada
- Todo el flujo es modular (ver componentes en `/src/components/`).

**Decisiones de arquitectura y detalles:**
- Estado de anuncios y emisora seleccionado centralizado en `Home` [`src/app/page.tsx`](src/app/page.tsx:1).
- Uso de intervalos JavaScript (`setInterval`) para programar disparo automático de anuncios, evitando duplicidad con campo de historial (`playedAt`).
- Persistencia robusta usando localStorage y serialización base64/mp3.
- Diseño y componentes UI 100% con Tailwind.

**Archivos clave nuevos/modificados:**
- [`src/app/page.tsx`](src/app/page.tsx:1)
- [`src/components/StationList.tsx`](src/components/StationList.tsx:1)
- [`src/components/RadioPlayer.tsx`](src/components/RadioPlayer.tsx:1)
- [`src/components/AdManagerModal.tsx`](src/components/AdManagerModal.tsx:1)
- [`src/components/Clock.tsx`](src/components/Clock.tsx:1)

**Próximos pasos sugeridos:**
- Mejoras UX (notificaciones, validaciones extra)
- Agregar internacionalización (i18n)
- Despliegue y pruebas cross-platform

**Tareas completadas:**  
- MVP funcional de toda la solución conforme al requerimiento original y extras (persistencia, historial, reloj).

---

## [2025-08-22] Soporte robusto para favicons SVG en listado de emisoras

**Resumen:**
Ahora el componente StationList detecta y renderiza correctamente imágenes favicon en formato SVG o raster. El anterior enfoque usaba un único placeholder genérico; con el cambio, para las emisoras cuyos favicons son SVG se usa un placeholder SVG (`/placeholder-logo.svg`) y para PNG/JPG se usa `/placeholder-logo.png`.
Esto evita íconos rotos y asegura visualización consistente en todos los casos, incluyendo fallos de carga.

**Detalles del cambio:**
- Refactor en [`src/components/StationList.tsx`](src/components/StationList.tsx:1):
    - `StationFavicon` detecta extensión de favicon y selecciona el placeholder más adecuado.
    - Lógica documentada directamente en el código para claridad futura.

**Archivos afectados:**
- [`src/components/StationList.tsx`](src/components/StationList.tsx:1)

**Referencia tarea:**
- [`docs/2025-08-22-handle-svg-favicons.md`](docs/2025-08-22-handle-svg-favicons.md)
## [2025-08-22] Fix error: No QueryClient set (React Query Provider)

**Resumen:**  
Solucionado el error crítico donde `useQuery` lanzaba `Error: No QueryClient set, use QueryClientProvider to set one`. Se debía a una mala configuración del provider en el layout principal:

- Se intentaba usar `useQueryClient()` fuera de contexto React (incorrecto).
- Faltaba inicialización correcta y persistente de `QueryClient` en la raíz.

**Detalles del cambio:**  
- Se usó `useState(() => new QueryClient())` dentro de `RootLayout` en [`src/app/layout.tsx`](src/app/layout.tsx:1) para que la instancia sea única.
- Ahora, todo el árbol está envuelto en `<QueryClientProvider client={queryClient}>...</QueryClientProvider>`.
- Hooks de React Query (`useQuery`, etc.) ya funcionan en cualquier parte del frontend.

**Archivos afectados:**  
- [`src/app/layout.tsx`](src/app/layout.tsx:1)

**Revisión final (2025-08-22):**  
Se refactoriza el approach siguiendo buenas prácticas modernas Next.js:
- Se crea [`src/components/QueryProvider.tsx`](src/components/QueryProvider.tsx:1) como client-only y con React Query Devtools incluido para debug.
- El layout raíz solo importa y utiliza este provider, eliminando toda inicialización o gestión manual de `QueryClient`.
- Se añade devtools y se instala la dependencia.
- El código es más limpio, portable y compatible con layouts anidados.

**Referencia tarea (versión final):**  
- [`docs/2025-08-22-fix-react-query-provider.md`](docs/2025-08-22-fix-react-query-provider.md)
**Impacto:**  
- La aplicación ahora puede consumir datos usando React Query sin errores de contexto.
- Se desbloquea el uso de queries y mutaciones asincrónicas en todos los componentes.

**Referencia tarea:**  
- [`docs/2025-08-22-fix-react-query-provider.md`](docs/2025-08-22-fix-react-query-provider.md)
