# Receipts: referencia de estilos del front

**Solo referencia. No se compila, no se linta, no se importa desde `mobile/` ni `api-rs/`.**

Salió del prototipo de Google AI Studio de Joaquín para "Receipts" (Producto v3, ver `docs/plans/product-v3.md`). Es la fuente visual para portar el tema a la app real (Expo + React Native + TypeScript en `mobile/`).

| Archivo | Para qué sirve |
|---|---|
| `tokens.css` | Tokens de Tailwind: colores (fondo #FFF8F7, crimson #B81D2B, primary #930019), tipografías (Space Grotesk, Spline Sans, Space Mono), radios y espaciados |
| `android/ReceiptsTheme.kt` | Los mismos tokens en Compose |
| `design/*.html` | Una pantalla por archivo: Tape, Check / Swipe Call, Calls / Sealed Receipt, Ranks, Me, Scan Mint QR, Fade / Co-sign, widget Android de PnL |
| `components/*.tsx` | Componentes web del prototipo (React), para ver estructura y estados |
| `types.ts`, `data/seedData.ts` | Tipos y datos de ejemplo del prototipo |

Reglas:
- Tema claro + crimson (el sistema visual aprobado el 5/12). Sin modo oscuro.
- No se copió el `server.ts` del prototipo, ni Gemini, ni claves. Los datos reales salen de nuestra API.
- Las imágenes del mascot (Sealy) apuntan a URLs de Google; no están versionadas acá.
- El nombre de la app sigue pendiente: no renombrar.
- Abrí los `.html` en un navegador para verlos (cargan Tailwind y fuentes por CDN).
