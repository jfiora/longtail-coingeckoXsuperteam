export type TabId = 'tape' | 'calls' | 'favorites' | 'ranks' | 'me';

export type LensFilter = 'trending' | 'stocks' | 'new' | 'called' | 'majors';

export interface AssetNewsItem {
  id: string;
  source: string;
  timeAgo: string;
  title: string;
  impact: 'BULLISH' | 'NEUTRAL' | 'RISK';
  takeaway: string;
}

export interface AssetIntelligence {
  verdictHeadline: string;
  confidencePct: number;
  rsi14: number;
  volumeDelta24h: string;
  rwaOraclePeg: string;
  institutionalFlow: string;
  targetPrice: string;
  invalidationPrice: string;
  invalidationCondition: string;
  supportLevels: string[];
  resistanceLevels: string[];
  news: AssetNewsItem[];
}

export type SafetyGrade = 'A' | 'B' | 'C' | 'F';

export type Timeframe = '5m' | '15m' | '1h' | '4h' | '1d';

export type CallSide = 'BULL' | 'BEAR' | 'RANGE';

export type CallHorizon = '15m' | '1h' | '4h' | '24h';

export type ConvictionLevel = 1 | 2 | 3;

export type CallOutcome = 'OPEN' | 'SEALED WIN' | 'SEALED MISS' | 'RANGE HELD';

export interface SafetyMetrics {
  grade: SafetyGrade;
  mintRevoked: boolean;
  freezeRevoked: boolean;
  top10Percent: number | null;
  liquidityUsd: number;
  poolAgeLabel: string;
  buyPressurePct: number;
  poolDispersionPct: number;
  summaryNote: string;
}

export interface EngineTimeframeSignal {
  side: CallSide;
  summarySimple: string;
  accuracyPct: number;
  sampleN: number;
  bosDeltaPct: string;
  sweepPrice: string;
  mssPrice: string;
  zoneLabel: string;
  fvgRange: string;
  wyckoffPhase: string;
  atrBandPct: number;
  chartPoints: number[];
  fvgBox: { x: number; y: number; width: number; height: number };
  sweepLineY: number;
  sweepLabel: string;
}

export interface Asset {
  id: string;
  ticker: string;
  name: string;
  mint: string;
  category: 'stock' | 'rwa' | 'meme' | 'major';
  tags: LensFilter[];
  price: number;
  changePct: number;
  liquidityLabel: string;
  heatCalls15m: number;
  crowdBullPct: number;
  sealyQuote: string;
  sparkPoints: number[];
  safety: SafetyMetrics;
  rwaSpreadLabel?: string;
  engineByTf: Record<Timeframe, EngineTimeframeSignal>;
  liveVolume24hUsd?: number;
  liveMarketCapUsd?: number;
  liveHigh24h?: number;
  liveLow24h?: number;
  isLiveCoinGecko?: boolean;
}

export interface SealedCall {
  id: string;
  callerHandle: string;
  callerVerified: boolean;
  isMine: boolean;
  assetId: string;
  ticker: string;
  assetName: string;
  safetyGrade: SafetyGrade;
  side: CallSide;
  horizon: CallHorizon;
  conviction: ConvictionLevel;
  entryPrice: number;
  currentPrice: number;
  exitPrice?: number;
  atrBandPct: number;
  remainingSecs: number;
  totalSecs: number;
  createdAtLabel: string;
  resolvedAtLabel?: string;
  outcome: CallOutcome;
  memoHash: string;
  txSignature: string;
  coSigns: number;
  fades: number;
  userStance?: 'cosign' | 'fade';
}

export interface CallerProfile {
  id: string;
  handle: string;
  displayAddress: string;
  isSeekerVerified: boolean;
  isBot?: boolean;
  seekerGenesisId?: string;
  accuracyPct: number;
  edgeVsEnginePct: number;
  totalN: number;
  streakW: number;
  avgGrade: string;
  byHorizon: Record<CallHorizon | 'all', { accuracyPct: number; edgePct: number; n: number }>;
  favoriteAssets: string[];
}

export interface MarqueeEvent {
  id: string;
  tag: 'SEALED' | 'WIN' | 'HEAT' | 'RWA';
  text: string;
  tone: 'crimson' | 'success' | 'neutral';
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  assetId?: string;
}
