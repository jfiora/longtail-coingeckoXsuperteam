# MacroStrategy — Design System & Product Architecture

> **Version:** 2.0  
> **Platforms:** Web (React 19 + TypeScript + Tailwind CSS v4 + Motion) & Native Android (Kotlin + Jetpack Compose Material 3 + Jetpack Glance)  
> **Language Policy:** 100% English across all UI labels, data, charts, and shareable cards.  
> **Core Positioning:** Institutional-grade onchain conviction desk meets high-conviction MicroStrategy/Michael Saylor satire ("Form 8-K" filings, laser-eyed Chairman Flame mascot, 24/7 tokenized stocks & RWAs, zero deletes).

---

## 1. Brand Identity & Creative Direction

### 1.1 Aesthetic Philosophy: *Obsidian Crimson × Wall Street Filing × Digital Energy*
MacroStrategy balances two deliberate tensions:
1. **Light Editorial Precision (Daylight Surfaces):** Warm ivory-blush paper (`#FFF8F7`) with pure white hairline-bordered containers (`#FFFFFF`), deep espresso-charcoal ink (`#271817`), and surgical crimson accents (`#930019` / `#B81D2B`). Inspired by SEC EDGAR filings, modern wealth-desk apps, and tactile physical receipts.
2. **Explosive Obsidian-Crimson & Flame Hero Moments:** High-contrast dark monoliths (`#130B0A` → `#260904`, `#7A0018` → `#090103`) reserved strictly for focal conviction moments — **Hot Right Now**, **Brief Hero Monolith**, **Splash Emblem**, and **Form 8-K X Share Cards**.

### 1.2 Brand Lockup
- **Wordmark:** `MacroStrategy` set in `Space Grotesk` Bold (`-0.02em` tracking) paired with a crisp superscript-aligned **Bitcoin-Orange Square Badge (`M`)** (`#F7931A` / `#FF6B00`, `16×16px`, `3px–4px` radius, `Space Mono` Bold `#FFFFFF`).
- **Tagline / Filing Stamp:** `FORM 8-K` · `CONVICTION TREASURY · 0 DELETES`
- **Brand Tone:** Direct, witty, zero jargon on primary surfaces (Tape), institutional precision on deep-dive analytics (Brief & Check & Call), satirical Wall Street executive flair on social share cards.

### 1.3 Mascot: **Chairman Flame** (HotBot × Michael Saylor Parody)
Implemented natively as an animated SVG (`src/components/SealyMascot.tsx`) and Jetpack Compose `Canvas` (`OrbitalSealyMascot` in `MotionPrimitives.kt`).

| Element | Visual Specification | Animation |
|---|---|---|
| **Outer Flame Body** | Sculpted flame with slicked-back executive crest; vertical gradient `#FFE45E` → `#F7931A` → `#FF3B1F` → `#B80024` | Gentle sway (`-1.5°` to `+2.0°`, 2.3s) + vertical breathing (`scaleY: 0.985–1.035`) |
| **Inner Golden Core** | Warm flame belly `#FFF8C9` → `#FFD23F` → `#F7931A` + left specular sheen `#FFF5CC` (`46%`) | Anchored to flame body |
| **Executive Suit** | Obsidian jacket `#262029` → `#0E0B10` with `#3A3140` border, crisp `#FFFFFF` V-shirt collar, sharp **Bitcoin-orange power tie** (`#F7931A`), and right lapel pin (`#F7931A`) | Moves cohesively with flame torso |
| **Red Laser Eyes** | Dark eye sockets (`#16080B`), glowing crimson irises (`#FF1744`), white-hot core (`#FFFFFF`), animated 4-point cross star flares | `wave`: blinks every 3.8s + pulsing star flares (`1.15s`) |
| **Full-Conviction Mode (`variant="stamp"`)** | Adds fierce angled CEO brows + blazing horizontal white-to-crimson laser beams (`#FFFFFF` → `#FF1744` → transparent) | Continuous high-energy pulse (`0.7s`) — used on Splash, Hot Right Now, and Sealing moments |
| **Digital-Energy Sparks** | Floating ember particles (`#F7931A` & `#FF3B30`) rising off the crown | Staggered float & opacity loop (`1.7s` / `2.1s`) |

**Sizes:** `sm` (`32px` / `28.dp`), `md` (`44px` / `44.dp`), `lg` (`80px` / `76.dp`).

---

## 2. Color System & Semantic Tokens

### 2.1 Core Brand & Semantic Palette (Web CSS `@theme` ↔ Android `ReceiptsColors`)

| Semantic Role | Hex | Web Token (`index.css`) | Android Token (`ReceiptsTheme.kt`) | Usage |
|---|---|---|---|---|
| **Primary Crimson** | `#930019` | `--color-light-primary` | `ReceiptsColors.Primary` | Primary CTAs, bearish delta, destructive emphasis, active tabs |
| **Vibrant Crimson** | `#B81D2B` | `--color-crimson` | `ReceiptsColors.Crimson` | Wax seals, Brief gradients, active radar rings, pinned accents |
| **Crimson Soft** | `#FFEDEB` | `--color-crimson-soft` | `ReceiptsColors.CrimsonSoft` | Active nav pills, soft badges, subtle ambient mesh glows |
| **Secondary Terracotta** | `#9D4140` | `--color-light-secondary` | `ReceiptsColors.Secondary` | Secondary interactive emphasis |
| **Secondary Container** | `#FFDAD8` | `--color-light-secondary-container` | `ReceiptsColors.SecondaryContainer` | Tinted soft badges & chip highlights |
| **Tertiary Teal** | `#004D63` | `--color-light-tertiary` | `ReceiptsColors.Tertiary` | Institutional / RWA / technical info accents |
| **Tertiary Container** | `#E0F4FF` | `--color-light-tertiary-container` | `ReceiptsColors.TertiaryContainer` | RWA / informational soft backgrounds |

### 2.2 Warm Ivory Surface Hierarchy (Daylight Mode)

| Surface Level | Hex | Web Token | Android Token | Usage |
|---|---|---|---|---|
| **Canvas Background** | `#FFF8F7` | `--color-light-background` | `ReceiptsColors.Background` | Global app canvas + `bg-cyber-dots` (`rgba(147,0,25,0.08)` 1px dot matrix every 18px) |
| **Lowest (Pure Card)** | `#FFFFFF` | `--color-light-surface-container-lowest` | `ReceiptsColors.SurfaceContainerLowest` | Primary cards, Live Markets list container, sticky headers |
| **Low (Inset / Input)** | `#FFF0EF` | `--color-light-surface-container-low` | `ReceiptsColors.SurfaceContainerLow` | Search inputs, subtle row hovers, inactive icon buttons |
| **Default Container** | `#FFE9E7` | `--color-light-surface-container` | `ReceiptsColors.SurfaceContainer` | Grouped secondary panels |
| **High Container** | `#FEE2E0` | `--color-light-surface-container-high` | `ReceiptsColors.SurfaceContainerHigh` | Pressed/elevated containers |
| **Highest Container** | `#F9DCDA` | `--color-light-surface-container-highest` | `ReceiptsColors.SurfaceContainerHighest` | Deepest warm blush accents |
| **On Surface (Primary Ink)** | `#271817` | `--color-light-on-surface` | `ReceiptsColors.OnSurface` | Headlines, prices, primary copy |
| **On Surface Variant** | `#5B403F` | `--color-light-on-surface-variant` | `ReceiptsColors.OnSurfaceVariant` | Subtitles, timestamps, secondary labels |
| **Outline** | `#8F706E` | `--color-light-outline` | `ReceiptsColors.Outline` | Focused dividers & borders |
| **Outline Variant** | `#E3BEBC` | `--color-light-outline-variant` | `ReceiptsColors.OutlineVariant` | Hairline dividers (`0.5dp` / `1px` at `35%–55%` opacity) |

### 2.3 Financial Status & Safety Grade Colors

| State | Foreground | Container | On-Container | Usage |
|---|---|---|---|---|
| **Bullish / Win / Grade A–B** | `#15803D` (`#5DF2A2` / `#34D399` on dark) | `#DCFCE7` | `#14532D` | Positive 24h delta, positive Weekend Gap, UP sentiment, `SEALED WIN` |
| **Bearish / Miss / Down** | `#930019` (`#FF6B81` / `#FF7A45` on dark) | `#FFEDEB` | `#930019` | Negative 24h delta, negative Weekend Gap, DOWN sentiment, `SEALED MISS` |
| **Warning / Grade C** | `#B45309` | `#FEF3C7` | `#78350F` | Moderate caution, thin liquidity, Range calls |
| **Danger / Grade F (High Risk)** | `#BA1A1A` | `#FFDAD6` | `#93000A` | Mint authority active / High Risk tokens |

### 2.4 Accent & Partner Palettes

| Palette | Hex Values | Where Used |
|---|---|---|
| **Strategy Bitcoin Flame** | `#F7931A` (BTC Orange), `#FF6B00` (Ember), `#FFE45E` (Gold Core), `#FF1744` (Laser Red) | `M` brand square, Chairman Flame mascot, active filter underline, Weekend Gap badge, starred favorites |
| **Obsidian Hero Dark** | `#130B0A` → `#1E100C` → `#260904` (Tape Hot Pick) · `#120B0D` (Splash Emblem) | High-contrast focal cards on light canvas |
| **Crimson Brief Monolith** | `#7A0018` → `#240108` → `#0A0103`, accent `#FF335C`, soft rose `#FFD5DF` | Center **Brief** tab hero monolith & Convex Bottom Nav FAB |
| **Phantom Wallet** | `#512DA8` (Deep Purple), `#AB9FF2` (Phantom Lavender) | Phantom wallet header chip, connect modal, transaction signing banner |
| **Share Card Themes (3)** | 1. **Strategy₿:** `#12100E` → `#09090B` → `#1D0F04` + `#F7931A`<br>2. **Form 8-K:** `#7A0018` → `#240108` → `#0A0103` + `#FF335C`<br>3. **EDGAR Press:** `#FFFFFF` → `#FAF7F4` → `#F3ECE6` + `#D90429` & `#F7931A` | `ShareReceiptModal` & `ShareReceiptCardDialog` (1080×1350 PNG export for X) |

---

## 3. Typography System

### 3.1 Font Families
- **Display / Headline / Title (`--font-headline`):** `"Space Grotesk"`, sans-serif — geometric, punchy, architectural authority.
- **Body / Label (`--font-body`):** `"Spline Sans"`, sans-serif — warm readability for copy, takeaways, and news.
- **Financial / Technical Monospace (`--font-mono`):** `"Space Mono"`, monospace — **always paired with `tabular-nums` (`fontFeatureSettings = "tnum"`)** for zero jitter on live 15-second CoinGecko ticks, countdowns, and percentages.

### 3.2 Type Scale (Web & Android Parity)

| Token | Size / Line-Height | Weight | Letter Spacing | Font Family | Usage |
|---|---|---|---|---|---|
| `display-lg` (Desktop) | `40px / 46px` | `700` | `-0.5px` | Space Grotesk | Hero price/ticker callouts on large canvases |
| `display-lg-mobile` / `displayLarge` | `28px–30px / 34px` | `700–900` | `-0.4px` | Space Grotesk | Hot Right Now ticker (`$NVDAx`), Splash title, Brief ticker |
| `headline-lg` | `34px / 40px` | `700` | `-0.3px` | Space Grotesk | Immersive Brief hero price |
| `headline-md` / `headlineMedium` | `20px–22px / 26px` | `600–700` | `-0.1px` | Space Grotesk | Spotlight price, modal titles |
| `title-lg` / `titleLarge` | `18px–19px / 24px` | `600–700` | `0px` | Space Grotesk | App bar brand, section headers (`Live Markets`, `Weekend Gap`) |
| `title-md` / `titleMedium` | `15px–16px / 20px` | `600–700` | `0px` | Space Grotesk | Asset tickers in list rows, card headers |
| `body-md` / `bodyMedium` | `14px / 20px` | `400` | `0px` | Spline Sans | Search inputs, news headlines, thesis copy |
| `body-sm` / `bodySmall` | `12px / 16px` | `400` | `0px` | Spline Sans | Asset full names, helper hints, timestamps |
| `label-lg` / `labelLarge` | `14px / 18px` | `600–700` | `0.1px` | Spline Sans | Filter tabs, primary CTA buttons |
| `label-sm` / `labelSmall` | `11px / 14px` | `600–700` | `0.3px–1.2px` | Spline Sans / Mono | Uppercase micro-labels (`HOT RIGHT NOW`, `FORM 8-K`) |
| `mono-md` / `MonoMd` | `14px–16px / 18px` | `700` | `-0.2px` | Space Mono (`tnum`) | Row live prices, Weekend Gap percentages |
| `mono-sm` / `MonoSm` | `10px–11.5px / 14px` | `400–700` | `0px` | Space Mono (`tnum`) | 24h %, Fri Close reference, Solana tx hashes, countdowns |

---

## 4. Layout, Spacing, Radii & Elevation

### 4.1 Responsive Architecture
- **Mobile-First Primary Canvas:** Single-column portrait flow (`max-w-[440px]` centered shell on web; full-bleed edge-to-edge on Android) with `16px` horizontal page margin (`--spacing-page-margin`) and `112px` bottom clearance for the floating Convex Bottom Navigation bar.
- **Desktop Companion Layout (`lg:` 12-column grid):**
  - Left 7 columns: Primary phone-proportioned interactive desk canvas.
  - Right 5 columns (sticky): 5-tab pill switcher, live **Android Home-Screen PnL Widget preview**, and quick community/filing status cards.

### 4.2 Spacing Scale
- `gutter-xs`: `4px` · `gutter-sm`: `8px` · `gutter-md`: `12px` · `gutter-lg`: `16px` · `gutter-xl`: `24px` · `section`: `32px`.
- **Touch Target Minimum:** All interactive controls (buttons, stars, tabs, filter pills) enforce `≥ 36px–44px` hit areas.

### 4.3 Corner Radii & Borders
- **Small badges / `M` emblem:** `3px–4px` (`--radius-sm: 8px` for stamp badges)
- **Inputs & Compact CTA buttons:** `12px–14px` (`--radius-DEFAULT`)
- **Weekend Gap Tiles & Sub-cards:** `16px–18px` (`--radius-md`)
- **Primary Containers & List Cards:** `20px–22px` (`--radius-lg`)
- **Hero Monoliths (Hot Right Now, Brief Card, Modals):** `26px–28px` (`--radius-xl`)
- **Pills & Avatars:** `9999px` (`CircleShape` / `rounded-full`)
- **Hairline Dividers:** `0.5dp` / `1px` using `outline-variant` at `35%–55%` opacity. No heavy box shadows on list items — use crisp hairlines and subtle elevation shadows only on dark hero monoliths and floating navigation.

---

## 5. Motion & Interaction Choreography

All animations respect `@media (prefers-reduced-motion: reduce)` on Web and spring physics (`Spring.DampingRatioMediumBouncy`, `stiffness: 360–460`) across both platforms.

| Primitive | Web Implementation | Android Compose (`MotionPrimitives.kt`) | Purpose |
|---|---|---|---|
| **Tactile Press Bounce** | `whileTap={{ scale: 0.94–0.98 }}` | `Modifier.springBounceClick(scaleDown)` | Every button, card, star, and nav tab |
| **Staggered Entrance** | `delay: idx * 0.035s` spring | `Modifier.staggeredSlideIn(index)` | Market rows, call receipts, rank items |
| **Price Tick Pop** | `.animate-tick-pop` (`scale 1 → 1.08 → 1`) | `animateFloatAsState(1.04f)` | Real-time 15s CoinGecko price update highlight |
| **Wax Seal Stamp Slam** | `.animate-seal` (`1.6x, -14° → 1x, -4°`) | `WaxSealStampBadge` | `FORM 8-K`, `SEALED WIN`, `SEALED MISS` stamps |
| **Sparkline / Chart Reveal** | `stroke-dashoffset` draw (`1.0s–1.1s`) | `AnimatedSparkline` / `AnimatedSmcChart` | Smooth left-to-right path reveal on load & timeframe switch |
| **Glass Sheen Sweep** | `.animate-sheen` (`3.8s`) | `Modifier.glassSheenSweep()` | Subtle holographic sheen on collector share cards |
| **Swipe-Card Deck Physics** | `drag="x"` + `drag="y"` (`PanInfo` + `useMotionValue`) | `detectHorizontalDragGestures` + vertical swipe-up | **Brief** screen: swipe Left/Right for next favorite ticker, swipe Up to expand Immersive Brief |
| **3D Holographic Tilt** | `useMotionValue` + `useSpring` (`rotateX`/`rotateY`) | Interactive tilt preview | **Share Receipt Modal** interactive card tilt |

---

## 6. Navigation Architecture

### 6.1 Convex Bottom Navigation Bar (5 Tabs)
Elevated floating frosted-glass dock with a **protruding Crimson Center Action Hub** (`Brief`):

| Position | Tab ID | Label | Icon (Material Symbols) | Role |
|---|---|---|---|---|
| 1 | `tape` | **Tape** | `candlestick_chart` | Direct live markets, Weekend Gap monitor, Hot Right Now |
| 2 | `calls` | **Calls** | `verified` | Open & sealed onchain calls feed, Fade/Co-Sign, Share |
| 3 (Center Raised) | `favorites` | **Brief** | `star` (Filled inside raised crimson gradient orb `#6E0014` → `#B81D2B`) | Flagship swipeable executive brief for pinned favorites |
| 4 | `ranks` | **Ranks** | `leaderboard` | Caller leaderboard, accuracy & edge vs engine, horizon filters |
| 5 | `me` | **Me** | `person` | Compact trader profile, Phantom wallet, PnL widget & alerts |

*Note:* Entering **Immersive Brief** (swiping up on the Brief card) hides the bottom nav for full-screen distraction-free reading.

---

## 7. Complete Screen & Component Inventory

### 7.1 Primary Screens (Web ↔ Android Parity)

| # | Screen | Web File (`src/components/`) | Android File (`ui/screens/`) | Key Modules & Features |
|---|---|---|---|---|
| 1 | **Splash Screen** | `SplashScreen.tsx` | `SplashScreen.kt` | Expanding orange/crimson radar rings, spinning dashed seal, dark obsidian crest with laser-beaming **Chairman Flame**, `MacroStrategy M` + `FORM 8-K` slam stamp, 4-step spring progress rail (`Charging laser eyes...` → `Ready to seal conviction`). |
| 2 | **Tape** (Home) | `TapeView.tsx` | `TapeScreen.kt` | **Minimal Header** (Chairman Flame, `MacroStrategy M`, live CoinGecko sync clock, Phantom button, QR scan, direct search) · **Plain-English Underlined Filters** (`All`, `Stocks & Gold`, `Hot Now`, `Crypto`) · **Weekend Gap Strip** (live 24/7 vs Friday 4pm ET NYSE close tiles for `NVDAx`, `TSLAx`, `SPYx`, `AAPLx`, `PAXG`) · **Hot Right Now Dark Card** (`% say UP` / `% say DOWN` bar + 1-tap `Make a Call`) · **Live Markets List** (monogram, ticker, plain category, full name + inline `· Wknd ±X.XX%`, 7d sparkline, live price & 24h %, orange Star pin) · Custom contract address lookup. |
| 3 | **Brief** (Center Hub) | `FavoritesView.tsx` | `FavoritesScreen.kt` | **Explosive Minimalist Crimson Monolith Card** (centered summary card on open with full-bleed kinetic sparkline wave, live CoinGecko price, conviction verdict, target & invalidation levels) · **Left/Right Swipe** between pinned tickers (`NVDAx`, `TSLAx`, `ONDO`, `SPYx`, `PAXG`, etc.) · **Swipe Up → Full-Screen Immersive Brief** (interactive 15m/1h/4h/1d CoinGecko charts, RSI-14, volume delta, RWA oracle peg, institutional flow, support/resistance ladder, exact invalidation trigger, curated market news with `BULLISH`/`NEUTRAL`/`RISK` impact tags, 1-tap `Seal Call`). |
| 4 | **Check & Call** (Asset Detail & Execution) | `CheckAndCallView.tsx` | `CheckAndCallScreen.kt` | 3-second SPL/RWA safety audit (Grade `A–F`, mint/freeze authority, top-10 concentration, liquidity, pool age) · Multi-timeframe SMC/Wyckoff engine chart (`5m`–`1d` with FVG shaded box & dashed sweep line) · 1-tap Call Builder (`BULL` / `RANGE` / `BEAR`, Horizon `15m`/`1h`/`4h`/`24h`, Conviction `1x`/`2x`/`3x`) · Onchain Solana Memo signing via Phantom wallet. |
| 5 | **Calls** (Sealed Ledger) | `CallsView.tsx` | `CallsScreen.kt` | Filterable tabs (`All`, `Mine`, `Open`, `Resolved`) · Live 1-second countdown timers with real-time CoinGecko PnL % · Instant `Resolve Now` simulation · Community `Co-Sign` & `Fade` counts · 1-tap **Inspect Receipt** & **Share Form 8-K Card**. |
| 6 | **Ranks** (Leaderboard) | `RanksView.tsx` | `RanksScreen.kt` | Horizon filter (`All`, `15m`, `1h`, `4h`, `24h`) · Ranked caller table with Seeker Verified badges, accuracy %, edge vs engine %, win streaks, sample size (`N`), Follow toggle, and pinned user rank summary (`#28`). |
| 7 | **Me** (Profile) | `MeView.tsx` | `MeScreen.kt` | Streamlined, low-clutter profile: Phantom wallet card + Devnet SOL faucet, concise personal scorecard (accuracy, edge, resolved history), Android Home-Screen Widget preview trigger, Push Tension Alert & Daily Recap toggles, quick Share on past receipts. |

### 7.2 Modals, Dialogs & Reusable Components

| Component | Web File | Android File | Functionality |
|---|---|---|---|
| **Share Form 8-K Card** | `ShareReceiptModal.tsx` | `ShareReceiptCardDialog.kt` | Viral MicroStrategy-parody X share studio: **3 Collector Themes** (`Strategy₿`, `Form 8-K`, `EDGAR Press`), **3 Satirical Copy Tones** (`Form 8-K`, `Saylor Dispatch`, `21/21 Plan`), interactive 3D tilt preview, live **1080×1350 HD PNG Canvas export**, download/copy, and direct **`Post Filing on X`** intent. |
| **Phantom Wallet Connect** | `PhantomWalletModal.tsx` | `PhantomWalletDialog.kt` | Real `window.solana` (Web) & Phantom Deep-Link / Mobile Wallet Adapter (Android) connection, address shortening, SOL balance display, transaction memo signing status. |
| **Scan Mint / QR Modal** | `ScanMintModal.tsx` | `ScanMintScreen.kt` | Animated crimson scan-line viewfinder + live CoinGecko directory search (`/api/coingecko/search`) to inspect any Solana mint or ticker. |
| **Receipt Detail Modal** | `ReceiptDetailModal.tsx` | `ReceiptDetailDialog.kt` | Immutable onchain proof inspector: Solana Memo hash, tx signature, entry/exit prices, ATR band check, resolution timestamp. |
| **Fade / Co-Sign Modal** | `FadeCosignModal.tsx` | `FadeCosignDialog.kt` | Counter-call / co-sign confirmation modal to take the opposite or same side of a community caller's sealed call. |
| **Android PnL Home Widget** | `AndroidWidgetCard.tsx` | `widget/ReceiptsPnlWidget.kt` | Jetpack Glance home-screen widget (plus live web companion preview) showing MacroStrategy `M` header, open call count, live PnL %, and countdown. |
| **Chairman Flame Mascot** | `SealyMascot.tsx` | `MotionPrimitives.kt` (`OrbitalSealyMascot`) | Reusable animated Saylor-flame mascot in `wave` (blinking laser flares) and `stamp` (full horizontal laser beams) modes. |
| **Push Tension Banner** | Inline in `App.tsx` | Inline in `MainActivity.kt` | Floating top notification toast for 5m resolution warnings, faucet airdrops, and 00:00 UTC Daily Recaps. |

---

## 8. Real-Time Data & Market Engine Architecture

### 8.1 Live CoinGecko Pro API Integration
- **Server Proxy (`server.ts`):** Authenticated CoinGecko Pro API v3 (`https://pro-api.coingecko.com/api/v3` via `x-cg-pro-api-key` in `.env`, with automatic Demo tier fallback) + 15-second in-memory cache and `/simple/price` resilience fallback.
- **Endpoints:**
  - `GET /api/coingecko/markets` — Live spot price, 24h %, volume, market cap, 24h high/low, 7d sparkline, **Friday 4:00 PM ET Close**, and **Weekend Gap %**.
  - `GET /api/coingecko/chart/:assetId?days=1|7|30` — Live historical price series for Brief & Technical Analysis charts.
  - `GET /api/coingecko/search?q=...` — Live token directory lookup for Scanner.
- **Android Client (`CoinGeckoApiClient.kt`):** Direct Pro/Demo API client polling every 15s via Kotlin Coroutines (`ReceiptsViewModel.kt`).

### 8.2 Tracked Asset Catalog (9 Live CoinGecko Feeds)

| Asset ID | Ticker | Full Name | Category | CoinGecko ID |
|---|---|---|---|---|
| `nvdax` | `NVDAx` | NVIDIA Tokenized Stock | Stock (24/7) | `nvidia-xstock` |
| `tslax` | `TSLAx` | Tesla Tokenized Stock | Stock (24/7) | `tesla-xstock` |
| `aaplx` | `AAPLx` | Apple Tokenized Stock | Stock (24/7) | `apple-xstock` |
| `spyx` | `SPYx` | S&P 500 Tokenized ETF | Stock (24/7) | `sp500-xstock` |
| `paxg` | `PAXG` | PAX Gold (Spot Gold) | Gold / RWA (24/7) | `pax-gold` |
| `ondo` | `ONDO` | Ondo Finance | RWA | `ondo-finance` |
| `wif` | `WIF` | dogwifhat | Crypto | `dogwifcoin` |
| `bonk` | `BONK` | Bonk | Crypto | `bonk` |
| `popcat` | `POPCAT` | Popcat | Crypto | `popcat` |

### 8.3 Real Weekend Gap Calculation (DST-Safe NYSE Clock)
- Uses `America/New_York` time (`Intl.DateTimeFormat` on Web/Server, `TimeZone.getTimeZone("America/New_York")` on Android) to detect the exact NYSE Weekend Window (**Friday 16:00 ET → Monday 09:30 ET**).
- Walks CoinGecko's live 7-day hourly sparkline (`sparkline_in_7d.price`) back to the exact **Friday 16:00 ET** candle to extract `fridayClosePrice` and compute:
  $$\text{Weekend Gap \%} = \frac{\text{Live Spot Price} - \text{Friday 4pm ET Close}}{\text{Friday 4pm ET Close}} \times 100$$

---

## 9. Strict Design System Rules (Do's & Don'ts)

### Do's
- **Always use `tabular-nums`** (`font-mono tabular-nums` / `fontFeatureSettings = "tnum"`) on every price, percentage, Weekend Gap, and countdown timer.
- **Keep Tape jargon-free:** Use plain English (`All`, `Stocks & Gold`, `Hot Now`, `Crypto`, `84% say UP`, `Make a Call`, `Weekend Gap`) and save deep SMC/Wyckoff/Oracle metrics for **Brief** and **Check & Call**.
- **Reserve dark obsidian-crimson monoliths** for focal hero moments (Splash emblem, Hot Right Now card, Brief hero card, Share cards) so the warm ivory canvas breathes.
- **Maintain 100% Web ↔ Android Kotlin parity** whenever tokens, mascot details, screens, or API fields evolve.

### Don'ts
- **Never leak non-English copy** into any UI string, seed data, badge, or share card.
- **Avoid pill soup & decorative pulsing dots** on metadata rows; use clean underlined tabs, hairline dividers (`outline-variant/40`), and typographic hierarchy instead.
- **Never hardcode API keys** in tracked source files or expose secrets to browser bundles (always proxy via `/api/*` using server `.env` or Android `BuildConfig`).
- **Never simulate fake jitter over live CoinGecko spot prices** once the real-time feed is active.
