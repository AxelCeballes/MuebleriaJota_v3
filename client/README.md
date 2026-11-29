# Cliente — Hermanos Jota

Frontend de React 19 + Vite + React Router DOM del e-commerce de mueblería Hermanos Jota.

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm install` | Instala dependencias del cliente |
| `npm run dev` | Inicia Vite en modo desarrollo (puerto 5173, reenvía `/api` al backend local) |
| `npm run build` | Genera la versión de producción en `dist` |
| `npm run preview` | Previsualiza localmente el build de producción |
| `npm test` | Ejecuta los tests con Vitest |
| `npm run lint` | Analiza el código con oxlint |
| `npm run test:watch` | Tests en modo interactivo |

## Variables de entorno

| Variable | Descripción | Requerido |
|---|---|---|
| `VITE_API_BASE` | URL base de la API (sin barra final). Vacío en desarrollo = proxy de Vite a `http://localhost:3000`. En producción, URL pública del backend (ej. Render). | No (vacío = proxy local) |

> Nunca ponga `JWT_SECRET` ni ningún secreto en variables `VITE_*`.

## Convenciones

- Estado global de productos y carrito en `client/src/App.jsx` (con `AuthProvider` → `BrowserRouter` → catálogo → `CartProvider` → `AppContent`).
- El carrito persiste en `localStorage` (`carrito`, ids de producto) y se vacía sólo con pedido confirmado.
- Usa `resolverImagenUrl` para resolver imágenes de GridFS o rutas estáticas.
- Mensajes visibles en español rioplatense.

Para el contexto completo del proyecto ver el [`README.md`](../README.md) y las instrucciones en [`AGENTS.md`](../AGENTS.md).
