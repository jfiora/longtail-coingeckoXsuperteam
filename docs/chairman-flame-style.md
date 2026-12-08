# Chairman Flame & MacroStrategy — Guía Maestra de Estilo y Construcción

> **Propósito:** Documentar con precisión milimétrica cómo construir a **Chairman Flame** (la mascota oficial de MacroStrategy) y todo el lenguaje visual que lo rodea (lockup, paleta, gradientes, animaciones, sellos y superficies), para que pueda reproducirse de forma idéntica en React Native, Web, Jetpack Compose o piezas gráficas de difusión.  
> **Fuente canónica en código:** [`chairman-flame.tsx`](../mobile/src/features/design/ui/chairman-flame.tsx) · [`macro-brand-lockup.tsx`](../mobile/src/features/design/ui/macro-brand-lockup.tsx) · [`splash-overlay.tsx`](../mobile/src/features/design/ui/splash-overlay.tsx) · [`theme.ts`](../mobile/src/theme/theme.ts)

---

## 1. Concepto del Personaje

**Chairman Flame** es una parodia ejecutiva de alta convicción (fusión entre *HotBot* y *Michael Saylor*):
- **Cuerpo:** Llama digital esculpida con cresta ejecutiva peinada hacia atrás y núcleo dorado incandescente.
- **Vestimenta:** Traje sastre color obsidiana, camisa blanca de cuello en V, **corbata Bitcoin Orange (`#F7931A`)** y pin naranja en la solapa derecha.
- **Mirada:** Ojos láser rojo neón (`#FF1744`) con destellos en cruz de 4 puntas; en modo `stamp` dispara rayos láser horizontales completos y frunce cejas ejecutivas.
- **Actitud:** Media sonrisa confiada (*executive smirk*). Cero estética de caricatura infantil o meme barato; líneas limpias, gradientes cálidos sobre sastre oscuro.

### Variantes y dónde usar cada una

| Prop | Valores | Uso exacto en la app |
|---|---|---|
| `variant` | `'wave'` *(default)* | Estado de vigilancia normal: headers de `Tape` y `Ranks`, modal `ScanMintModal`, vista previa `AndroidWidgetModal`. |
| `variant` | `'stamp'` | Estado **Full-Conviction**: `SplashOverlay`, card `HOT RIGHT NOW`, headers de `Theses` y `Me`, y bloque `Seal Thesis`. |
| `size` | `'sm'` (`32px` box / `28px` SVG) | Inline en headers de cards compactas (`HOT RIGHT NOW`, `AndroidWidgetModal`). |
| `size` | `'md'` (`44px` box / `40px` SVG) | Headers principales (`Tape`, `Theses`, `Ranks`, `Me`, `Seal Thesis`). |
| `size` | `'lg'` (`80px` box / `76px` SVG) | Hero moments (`SplashOverlay`, `ScanMintModal` viewfinder). |
| `orbit` | `true` *(default)* / `false` | Anillo orbital punteado giratorio. Usar `false` cuando ya hay otro marco o anillo alrededor (ej. `SplashOverlay`, `Tape` header, `HOT RIGHT NOW`, `ScanMintModal`). |

---

## 2. Especificación Geométrica de Chairman Flame (`viewBox="0 0 64 64"`)

### 2.1 Dimensiones de Contenedor

| Tamaño | Caja (`wrapper`) | `<Svg>` | Radio del `RadialGlow` trasero (`box * 1.45`) |
|---|---:|---:|---:|
| `sm` | `32 × 32` | `28 × 28` | `46.4` |
| `md` | `44 × 44` | `40 × 40` | `63.8` |
| `lg` | `80 × 80` | `76 × 76` | `116.0` |

### 2.2 Capas Externas al `<Svg>` (de atrás hacia adelante)

1. **Aura Ambiental (`Animated.View` + `RadialGlow`):**
   - `opacity` animada con `flarePulse`.
   - `color`: `#FF1744` (`brand.laserRed`) si `variant === 'stamp'`, o `#F7931A` (`brand.btcOrange`) si `variant === 'wave'`.
   - `opacity` del gradiente radial: `0.55` en el centro (`0%`), `0.165` al `60%`, `0` al `100%`.
2. **Anillo Orbital (`orbit === true`):**
   - Borde circular (`borderRadius: box / 2`), `borderWidth: 1`, `borderStyle: 'dashed'`, color `rgba(247, 147, 26, 0.5)`.
   - Gira `0deg → 360deg` continuamente.
3. **Contenedor del SVG (`zIndex: 2`):**
   - Animado verticalmente con `bobY`.

---

### 2.3 Gradientes (`<Defs>`)

| ID lógico | Tipo | Coordenadas / Geometría | Stops exactos |
|---|---|---|---|
| `glowGrad` | `RadialGradient` | `cx="50%" cy="54%" r="50%"` | `0%` `#FFE14D` (`0.82`) → `100%` `#FF2E2E` (`0`) |
| `outerGrad` | `LinearGradient` | `x1="50%" y1="4%" x2="50%" y2="96%"` | `0%` `#FFE45E` → `32%` `#F7931A` → `72%` `#FF3B1F` → `100%` `#B80024` |
| `coreGrad` | `LinearGradient` | `x1="50%" y1="12%" x2="50%" y2="96%"` | `0%` `#FFF8C9` → `56%` `#FFD23F` → `100%` `#F7931A` |
| `suitGrad` | `LinearGradient` | `x1="50%" y1="0%" x2="50%" y2="100%"` | `0%` `#262029` → `100%` `#0E0B10` |
| `laserLeft` | `LinearGradient` | `x1="100%" y1="50%" x2="0%" y2="50%"` | `0%` `#FFFFFF` (`0.98`) → `22%` `#FF1744` (`0.95`) → `100%` `#FF1744` (`0`) |
| `laserRight` | `LinearGradient` | `x1="0%" y1="50%" x2="100%" y2="50%"` | `0%` `#FFFFFF` (`0.98`) → `22%` `#FF1744` (`0.95`) → `100%` `#FF1744` (`0`) |

---

### 2.4 Capas Internas del SVG (Orden Z Estricto, de abajo hacia arriba)

1. **Chispas de energía digital (*Rising Sparks*):**
   - Chispa izquierda: `<Circle cx="16" cy="13" r="2.1" fill="#F7931A" opacity="0.88" />`
   - Chispa derecha: `<Circle cx="49" cy="15" r="1.8" fill="#FF3B30" opacity="0.88" />`
2. **Resplandor central (*Ambient Core Glow*):**
   - `<Circle cx="32" cy="36" r="21" fill="url(#glowGrad)" />`
3. **Llama exterior (*Outer Sculpted Flame Body*):**
   - `fill="url(#outerGrad)"`
   - `d="M35.5 5.5 C36.2 13.5 44.5 17.2 46.8 26.8 C48.4 24.1 49.6 21.4 49.6 21.4 C53.8 27.6 54.6 35.4 52.0 43.2 C49.4 51.0 41.6 57.5 32 57.5 C21.8 57.5 14.3 51.4 11.8 43.0 C9.5 35.3 11.6 27.0 17.4 20.8 C17.5 23.6 18.8 26.2 20.6 27.8 C20.4 18.5 26.8 10.6 35.5 5.5 Z"`
4. **Núcleo dorado (*Inner Golden Flame Belly*):**
   - `fill="url(#coreGrad)"`
   - `d="M32.8 20.5 C34.4 26.2 41.0 29.8 42.2 37.2 C43.2 44.2 39.2 50.5 32 50.5 C24.8 50.5 20.8 44.2 21.8 37.2 C23.0 30.2 28.8 26.2 32.8 20.5 Z"`
5. **Brillo especular izquierdo (*Left Specular Sheen*):**
   - `d="M17.2 33.5 C16.4 38.2 17.6 42.4 20.2 45.2"`
   - `fill="none" stroke="#FFF5CC" strokeOpacity="0.46" strokeLinecap="round" strokeWidth="2.2"`
6. **Traje sastre ejecutivo (*Executive Tailored Suit*):**
   - **Saco:** `d="M14.8 47.6 C18.4 45.2 24.4 44.4 32 44.4 C39.6 44.4 45.6 45.2 49.2 47.6 C47.2 54.4 40.4 58.6 32 58.6 C23.6 58.6 16.8 54.4 14.8 47.6 Z"`, `fill="url(#suitGrad)" stroke="#3A3140" strokeWidth="0.9"`
   - **Cuello V camisa:** `d="M25.6 44.6 L32 54.4 L38.4 44.6 Z"`, `fill="#FFFFFF"`
   - **Solapa izquierda:** `d="M25.6 44.6 L21.6 48.2 L25.2 50.0 L23.4 51.8 L31.2 55.6 L25.6 44.6 Z"`, `fill="#1D1821"`
   - **Solapa derecha:** `d="M38.4 44.6 L42.4 48.2 L38.8 50.0 L40.6 51.8 L32.8 55.6 L38.4 44.6 Z"`, `fill="#1D1821"`
   - **Nudo de corbata:** `<Polygon fill="#F7931A" points="30.4,45.6 33.6,45.6 32.8,48.0 31.2,48.0" />`
   - **Pala de corbata:** `<Polygon fill="#F7931A" points="31.2,48.0 32.8,48.0 34.0,55.2 32.0,57.4 30.0,55.2" />`
   - **Pin de solapa:** `<Circle cx="40.8" cy="49.4" r="1.25" fill="#F7931A" />`
7. **Sonrisa (*Executive Smirk*):**
   - `fill="none" stroke="#1A0A0D" strokeLinecap="round" strokeWidth="1.9"`
   - En `wave`: `d="M28.4 40.8 Q32 43.3 35.6 40.4"`
   - En `stamp`: `d="M28.6 41.2 Q32.2 42.9 35.8 40.3"`
8. **Ojos láser (*Glowing Red Laser Eyes*):**
   - Cuenca izquierda: `<Rect x="22.8" y="30.4" width="5.8" height="6.8" rx="2.9" fill="#16080B" />` + iris `<Circle cx="25.7" cy="33.8" r="2.2" fill="#FF1744" />` + pupila `<Circle cx="25.7" cy="33.8" r="1.05" fill="#FFF2F4" />`
   - Cuenca derecha: `<Rect x="35.4" y="30.4" width="5.8" height="6.8" rx="2.9" fill="#16080B" />` + iris `<Circle cx="38.3" cy="33.8" r="2.2" fill="#FF1744" />` + pupila `<Circle cx="38.3" cy="33.8" r="1.05" fill="#FFF2F4" />`
9. **Destellos estrella 4 puntas (*4-Point Laser Star Flares*):**
   - Ojo izquierdo: `d="M25.7 28.4 L26.5 33.0 L31.2 33.8 L26.5 34.6 L25.7 39.2 L24.9 34.6 L20.2 33.8 L24.9 33.0 Z"`, `fill="#FF1744" fillOpacity="0.88"` + `<Circle cx="25.7" cy="33.8" r="1.25" fill="#FFFFFF" />`
   - Ojo derecho: `d="M38.3 28.4 L39.1 33.0 L43.8 33.8 L39.1 34.6 L38.3 39.2 L37.5 34.6 L32.8 33.8 L37.5 33.0 Z"`, `fill="#FF1744" fillOpacity="0.88"` + `<Circle cx="38.3" cy="33.8" r="1.25" fill="#FFFFFF" />`
10. **Modo Full-Conviction (`variant === 'stamp'` únicamente):**
    - **Rayo izquierdo:** `<Polygon fill="url(#laserLeft)" points="25.7,32.5 -4,30.2 -4,37.4 25.7,35.1" />` + `<Line x1="25.7" y1="33.8" x2="2" y2="33.8" stroke="#FFFFFF" strokeOpacity="0.85" strokeLinecap="round" strokeWidth="1.15" />`
    - **Rayo derecho:** `<Polygon fill="url(#laserRight)" points="38.3,32.5 68,30.2 68,37.4 38.3,35.1" />` + `<Line x1="38.3" y1="33.8" x2="62" y2="33.8" stroke="#FFFFFF" strokeOpacity="0.85" strokeLinecap="round" strokeWidth="1.15" />`
    - **Cejas ejecutivas:**
      - Izquierda: `<Line x1="22.0" y1="28.4" x2="28.8" y2="30.4" stroke="#16080B" strokeLinecap="round" strokeWidth="2.1" />`
      - Derecha: `<Line x1="42.0" y1="28.4" x2="35.2" y2="30.4" stroke="#16080B" strokeLinecap="round" strokeWidth="2.1" />`

---

## 3. Snippet SVG Canónico (Modo `stamp`)

Útil para exportar assets vectoriales, favicons o renders en Web:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128">
  <defs>
    <radialGradient id="glowGrad" cx="50%" cy="54%" r="50%">
      <stop offset="0%" stop-color="#FFE14D" stop-opacity="0.82" />
      <stop offset="100%" stop-color="#FF2E2E" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="outerGrad" x1="50%" y1="4%" x2="50%" y2="96%">
      <stop offset="0%" stop-color="#FFE45E" />
      <stop offset="32%" stop-color="#F7931A" />
      <stop offset="72%" stop-color="#FF3B1F" />
      <stop offset="100%" stop-color="#B80024" />
    </linearGradient>
    <linearGradient id="coreGrad" x1="50%" y1="12%" x2="50%" y2="96%">
      <stop offset="0%" stop-color="#FFF8C9" />
      <stop offset="56%" stop-color="#FFD23F" />
      <stop offset="100%" stop-color="#F7931A" />
    </linearGradient>
    <linearGradient id="suitGrad" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#262029" />
      <stop offset="100%" stop-color="#0E0B10" />
    </linearGradient>
    <linearGradient id="laserLeft" x1="100%" y1="50%" x2="0%" y2="50%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98" />
      <stop offset="22%" stop-color="#FF1744" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#FF1744" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="laserRight" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98" />
      <stop offset="22%" stop-color="#FF1744" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#FF1744" stop-opacity="0" />
    </linearGradient>
  </defs>

  <circle cx="16" cy="13" r="2.1" fill="#F7931A" opacity="0.88" />
  <circle cx="49" cy="15" r="1.8" fill="#FF3B30" opacity="0.88" />
  <circle cx="32" cy="36" r="21" fill="url(#glowGrad)" />

  <path d="M35.5 5.5 C36.2 13.5 44.5 17.2 46.8 26.8 C48.4 24.1 49.6 21.4 49.6 21.4 C53.8 27.6 54.6 35.4 52.0 43.2 C49.4 51.0 41.6 57.5 32 57.5 C21.8 57.5 14.3 51.4 11.8 43.0 C9.5 35.3 11.6 27.0 17.4 20.8 C17.5 23.6 18.8 26.2 20.6 27.8 C20.4 18.5 26.8 10.6 35.5 5.5 Z" fill="url(#outerGrad)" />
  <path d="M32.8 20.5 C34.4 26.2 41.0 29.8 42.2 37.2 C43.2 44.2 39.2 50.5 32 50.5 C24.8 50.5 20.8 44.2 21.8 37.2 C23.0 30.2 28.8 26.2 32.8 20.5 Z" fill="url(#coreGrad)" />
  <path d="M17.2 33.5 C16.4 38.2 17.6 42.4 20.2 45.2" fill="none" stroke="#FFF5CC" stroke-linecap="round" stroke-opacity="0.46" stroke-width="2.2" />

  <g>
    <path d="M14.8 47.6 C18.4 45.2 24.4 44.4 32 44.4 C39.6 44.4 45.6 45.2 49.2 47.6 C47.2 54.4 40.4 58.6 32 58.6 C23.6 58.6 16.8 54.4 14.8 47.6 Z" fill="url(#suitGrad)" stroke="#3A3140" stroke-width="0.9" />
    <path d="M25.6 44.6 L32 54.4 L38.4 44.6 Z" fill="#FFFFFF" />
    <path d="M25.6 44.6 L21.6 48.2 L25.2 50.0 L23.4 51.8 L31.2 55.6 L25.6 44.6 Z" fill="#1D1821" />
    <path d="M38.4 44.6 L42.4 48.2 L38.8 50.0 L40.6 51.8 L32.8 55.6 L38.4 44.6 Z" fill="#1D1821" />
    <polygon fill="#F7931A" points="30.4,45.6 33.6,45.6 32.8,48.0 31.2,48.0" />
    <polygon fill="#F7931A" points="31.2,48.0 32.8,48.0 34.0,55.2 32.0,57.4 30.0,55.2" />
    <circle cx="40.8" cy="49.4" r="1.25" fill="#F7931A" />
  </g>

  <path d="M28.6 41.2 Q32.2 42.9 35.8 40.3" fill="none" stroke="#1A0A0D" stroke-linecap="round" stroke-width="1.9" />

  <rect x="22.8" y="30.4" width="5.8" height="6.8" rx="2.9" fill="#16080B" />
  <circle cx="25.7" cy="33.8" r="2.2" fill="#FF1744" />
  <circle cx="25.7" cy="33.8" r="1.05" fill="#FFF2F4" />

  <rect x="35.4" y="30.4" width="5.8" height="6.8" rx="2.9" fill="#16080B" />
  <circle cx="38.3" cy="33.8" r="2.2" fill="#FF1744" />
  <circle cx="38.3" cy="33.8" r="1.05" fill="#FFF2F4" />

  <path d="M25.7 28.4 L26.5 33.0 L31.2 33.8 L26.5 34.6 L25.7 39.2 L24.9 34.6 L20.2 33.8 L24.9 33.0 Z" fill="#FF1744" fill-opacity="0.88" />
  <circle cx="25.7" cy="33.8" r="1.25" fill="#FFFFFF" />
  <path d="M38.3 28.4 L39.1 33.0 L43.8 33.8 L39.1 34.6 L38.3 39.2 L37.5 34.6 L32.8 33.8 L37.5 33.0 Z" fill="#FF1744" fill-opacity="0.88" />
  <circle cx="38.3" cy="33.8" r="1.25" fill="#FFFFFF" />

  <polygon fill="url(#laserLeft)" points="25.7,32.5 -4,30.2 -4,37.4 25.7,35.1" />
  <line x1="25.7" y1="33.8" x2="2" y2="33.8" stroke="#FFFFFF" stroke-opacity="0.85" stroke-linecap="round" stroke-width="1.15" />
  <polygon fill="url(#laserRight)" points="38.3,32.5 68,30.2 68,37.4 38.3,35.1" />
  <line x1="38.3" y1="33.8" x2="62" y2="33.8" stroke="#FFFFFF" stroke-opacity="0.85" stroke-linecap="round" stroke-width="1.15" />
  <line x1="22.0" y1="28.4" x2="28.8" y2="30.4" stroke="#16080B" stroke-linecap="round" stroke-width="2.1" />
  <line x1="42.0" y1="28.4" x2="35.2" y2="30.4" stroke="#16080B" stroke-linecap="round" stroke-width="2.1" />
</svg>
```

---

## 4. Coreografía de Movimiento (UI Thread + Reduced Motion)

Todas las animaciones corren exclusivamente en el UI thread con `react-native-reanimated` y respetan `useReducedMotion()`.

### 4.1 Loops de `ChairmanFlame`

| Propiedad | Trayectoria | Duración | Curva | Notas |
|---|---|---|---|---|
| `bobY` | `0 → -2.2px → 0` | `1000ms` + `1000ms` | `Easing.inOut(Easing.ease)` | Flotación vertical sutil |
| `flarePulse` | `0.88 → 1.0 → 0.68` | `600ms` + `600ms` | `Easing.inOut(Easing.ease)` | Pulso del `RadialGlow` trasero |
| `orbitDeg` | `0deg → 360deg` | `8000ms` | `Easing.linear` | Solo si `orbit === true` |

### 4.2 Escenario de Lanzamiento (`SplashOverlay`)

La pantalla de apertura muestra **únicamente** a Chairman Flame (sin wordmark ni subtítulos que compitan) sobre el fondo `#FFF8F7` con `CyberDotsBackdrop`:
- **Stage:** `164 × 164` centrado, glow trasero `colors.crimsonSoft` (`#FFEDEB`, `size: 320`, `opacity: 0.8`).
- **3 `RadarRing` concéntricos:** borde `2px` `rgba(247, 147, 26, 0.4)`, delays `0ms`, `550ms`, `1100ms`, cada uno animando `scale: 0.65 → 1.95` y `opacity: 0.65 → 0` en `2000ms` (`Easing.out(Easing.ease)`).
- **Sello punteado (`dashedSeal`):** `inset: 6`, borde `2px dashed rgba(184, 29, 43, 0.5)`, rotación `0 → 360deg` en `10000ms` lineal.
- **Medallón (`crest`):** círculo `#120B0D`, borde `2px rgba(247, 147, 26, 0.45)`, `padding: 12`, sombra `0 18px 45px rgba(255, 23, 68, 0.28)`. Entra con `scale: 0.45 → 1` (`withDelay(60, withSpring(1, { damping: 16, stiffness: 260 }))`).
- **Salida:** `FadeOut.duration(260)` tras `1500ms` (o al tocar la pantalla).

---

## 5. Ecosistema Visual de Marca (`MacroBrandLockup` y Primitivas)

### 5.1 Brand Lockup (`MacroBrandLockup`)

| Tamaño | Wordmark (`SpaceGrotesk_700Bold`, `-0.4` tracking) | Cuadrado `[M]` (`SpaceMono_700Bold`, `#FFFFFF`) | Color de `[M]` | `marginTop` de `[M]` |
|---|---|---|---|---|
| `sm` | `15px / 18px` | `15 × 15`, `radius: 3`, texto `8.5px` | `#FF6B00` (`brand.ember`) | `-3` |
| `md` | `19px / 22px` | `16 × 16`, `radius: 3`, texto `9px` | `#FF6B00` (`brand.ember`) | `-3` |
| `lg` | `30px / 34px` | `20 × 20`, `radius: 4`, texto `11px` | `#F7931A` (`brand.btcOrange`) | `-6` |

- **Modo claro:** wordmark en `#271817` (`colors.onSurface`).
- **Modo oscuro (`dark = true`):** wordmark en `#FFF8F8` (`brand.briefText`).
- **Sello `FORM 8-K` (`show8k = true`):** píldora inclinada `-5deg`, fondo `#FFEDEB`, borde `1.5px #B81D2B`, `radius: 6`, texto `SpaceMono_700Bold` `9.5px`, `letterSpacing: 0.9`.

### 5.2 Sistema de Colores Completo

#### Superficies y Semántica (`colors`)
- **Canvas Daylight:** `#FFF8F7` (*Warm Ivory*) + `CyberDotsBackdrop` (`1.4×1.4px` cada `18px` en `rgba(147, 0, 25, 0.08)`).
- **Jerarquía de contenedores:** `#FFFFFF` (`Lowest`) → `#FFF0EF` (`Low`) → `#FFE9E7` (`Default`) → `#FEE2E0` (`High`) → `#F9DCDA` (`Highest`).
- **Tintas:** `#271817` (primaria), `#5B403F` (variante), `#8F706E` (outline), `rgba(227, 190, 188, 0.6)` (`hairline`).
- **Marca / Verificación:** `#930019` (`primary`), `#B81D2B` (`crimson`), `#FFEDEB` (`crimsonSoft`), `rgba(184, 29, 43, 0.2)` (`crimsonLine`).
- **Estado financiero:**
  - Alcista / Confirmado: `#15803D` sobre `#DCFCE7` (texto `#14532D`).
  - Bajista / Caída: **`#004D63` (`tertiary`) sobre `#E0F4FF`** en badges/tendencias. *(Regla: el carmesí representa marca/verificación o pérdida de tesis/sellado miss, nunca se usa para decorar cualquier baja menor sin criterio).*
  - Alerta / Rango / Contradicción: `#B45309` sobre `#FEF3C7` (texto `#78350F`).
  - Peligro / Grado F: `#BA1A1A` sobre `#FFDAD6` (texto `#93000A`).

#### Tokens Extendidos (`brand`)
- **Llama & Bitcoin:** `#F7931A` (`btcOrange`), `#FF6B00` (`ember`), `#FFE45E` (`goldCore`), `#FFF8C9` (`flameCoreLight`), `#FFD23F` (`flameMidGold`), `#FF3B1F` (`flameRed`), `#B80024` (`flameDeep`), `#FF1744` (`laserRed`).
- **Monolitos Oscuros:**
  - *Hot Right Now:* `#1C0508 → #120406 → #260904`.
  - *Brief Stage:* fondo `#090103`, header `#0D0104`, card `#C8062B → #8F001B → #230108`, acento `#FF335C`, rosa `#FFD5DF`.
  - *Acentos sobre oscuro:* `#5DF2A2` (`mintGlow`), `#FF6B81` (`roseNeg`), `#FFB84D` (`amberWarn`).
- **Wallet MWA / Phantom:** `#512DA8` (`phantomPurple`) y `#AB9FF2` (`phantomLavender`).

#### Temas de Share Cards (`shareCardThemes`)
1. **Strategy₿ (`orange`):** `#12100E → #09090B → #1D0F04`, borde `rgba(247, 147, 26, 0.42)`, acento `#F7931A`, bloque `[M]` `#F7931A` con tinta `#09090B`.
2. **Crimson Seal (`crimson`):** `#7A0018 → #240108 → #0A0103`, borde `rgba(255, 130, 152, 0.36)`, acento `#FF335C`, bloque `[M]` `#FF335C` con tinta `#FFFFFF`.
3. **Editorial (`edgar`):** `#FFFFFF → #FAF7F4 → #F3ECE6`, borde `rgba(20, 14, 15, 0.18)`, tinta `#110C0D`, acento `#D90429`, bloque `[M]` `#F7931A` con tinta `#FFFFFF`.

### 5.3 Primitivas Reutilizables
- **`DaylightCard`:** Fondo `rgba(255, 255, 255, 0.92)`, `borderRadius: 20`, `borderCurve: 'continuous'`, `borderWidth: 1`, `padding: 16`. Con `crimsonBorder`, borde `rgba(184, 29, 43, 0.25)` y sombra `0 12px 36px rgba(147, 0, 25, 0.09)`.
- **`SheenSweep`:** Franja blanca (`rgba(255, 255, 255, 0.35)`, `width: 72`, `skewX: -20deg`) que barre de izquierda a derecha en `1500ms` cada `3800ms`.
- **`WaxSealBadge`:** Sello inclinado `-4deg`, borde `2px`, `SpaceMono_700Bold` `10px` uppercase (`letterSpacing: 1.1`).
- **`VerdictStamp`:** Animación firma de impacto: `scale 2.2 → 1.0` + `rotate -14deg → -4deg` con spring `{ damping: 14, stiffness: 260, mass: 1.1 }`, `translateY: 3 → 0`, anillo de tinta expandiendo (`1 → 1.35`, `opacity: 0.28 → 0`) y `Haptics.impactAsync(Heavy)` + notificación `Success`/`Warning` a los `120ms`.

### 5.4 Tipografía
- **Display / Titulares:** `SpaceGrotesk_700Bold`, `SpaceGrotesk_600SemiBold`
- **Cuerpo / Labels UI:** `SplineSans_400Regular`, `SplineSans_500Medium`, `SplineSans_600SemiBold`, `SplineSans_700Bold`
- **Números / Hashes / Badges / Timestamps:** `SpaceMono_400Regular`, `SpaceMono_700Bold` **siempre con `fontVariant: ['tabular-nums']`** para cero salto visual al actualizar precios o contadores.

---

## 6. Reglas de Oro (Do's & Don'ts)

### Do's
- Respetar el **orden Z exacto** de Chairman Flame para que el cuello V y la corbata queden encima del torso de la llama y los rayos láser encima de los ojos.
- Mantener el contraste: canvas claro `#FFF8F7` dominante y monolitos oscuros reservados solo para momentos focales.
- Usar `useId()` en gradientes SVG para evitar colisiones cuando haya múltiples instancias de `ChairmanFlame` o `RadialGlow` en la misma pantalla.
- Respetar siempre `useReducedMotion()`.

### Don'ts
- No deformar la proporción `64×64` del viewBox ni cambiar la inclinación de los sellos (`-4deg` para `WaxSealBadge` / `VerdictStamp`, `-5deg` para `FORM 8-K`).
- No añadir texto ni subtítulos debajo de Chairman Flame dentro de `SplashOverlay`.
- No usar animaciones estilo casino/confeti ni tipografías sin `tabular-nums` en cifras financieras.
- No introducir texto en español en componentes visuales ni omitir `Data by CoinGecko API` en tarjetas exportadas.
