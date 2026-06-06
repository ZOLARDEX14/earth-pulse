export type MapMode = 
  | "overview" 
  | "conflict" 
  | "disaster" 
  | "energy" 
  | "trade" 
  | "aviation" 
  | "economic" 
  | "cyber" 
  | "climate";

export type EventCategory = 
  | "war" 
  | "earthquake" 
  | "wildfire" 
  | "volcano" 
  | "flood" 
  | "storm" 
  | "heatwave" 
  | "pollution" 
  | "economic" 
  | "trade" 
  | "energy" 
  | "cyber"
  | "disaster"
  | "hurricane"
  | "weather"
  | "terrorism"
  | "maritime"
  | "aviation"
  | "disease"
  | "politics"
  | "infrastructure"
  | "space";

export interface AIImpactAnalysis {
  economic: number;      // 0-100
  political: number;     // 0-100
  military: number;      // 0-100
  energy: number;        // 0-100
  trade: number;         // 0-100
  technology: number;    // 0-100
  environmental: number; // 0-100
  social: number;        // 0-100
  infrastructure: number;// 0-100
}

export interface AIAnalysis {
  summary: string;
  root_cause: string;
  potential_escalation: string;
  risk_analysis: string;
  global_impact: string;
  regional_impact: string;
  sector_impact: string;
  confidence_score: number; // 0-100
  score_economic: number;
  score_political: number;
  score_military: number;
  score_energy: number;
  score_trade: number;
  score_technology: number;
  score_environmental: number;
  score_social: number;
  score_infrastructure: number;
  impact_scores?: AIImpactAnalysis;
}

export interface MarketImpact {
  asset: string; // Gold, Oil, Gas, Bitcoin, stocks, etc.
  impact: "positive" | "negative" | "neutral";
  confidence: number; // 0-100
}

export interface News {
  id: number;
  event_id: number;
  title: string;
  source: string;
  summary?: string;
  url?: string;
  published_at: string;
}

export interface WorldEvent {
  id: number;
  category: EventCategory;
  title: string;
  latitude: number;
  longitude: number;
  severity: "low" | "medium" | "high" | "critical";
  location_name: string;
  affected_area?: string;
  description?: string;
  created_at: string;
  news_items: News[];
  ai_analysis?: AIAnalysis;
  market_impacts: MarketImpact[];
}

export interface GlobalStatus {
  global_risk: number; // 0-100
  active_wars: number;
  disasters: number;
  economic_alerts: number;
  energy_alerts: number;
  cyber_alerts: number;
  breaking_events: number;
}

export interface MapLayerState {
  // Disasters
  earthquake: boolean;
  wildfire: boolean;
  storm: boolean;
  flood: boolean;
  volcano: boolean;
  heatwave: boolean;
  pollution: boolean;
  pm25: boolean;
  
  // Geopolitical
  conflicts: boolean;
  militaryBases: boolean;
  missileLaunches: boolean;
  
  // Infrastructure
  pipelines: boolean;
  shippingRoutes: boolean;
  flightPaths: boolean;
  powerGrids: boolean;
  
  // Overlays
  aqiHeatmap: boolean;
  tempHeatmap: boolean;
  satelliteHotspots: boolean;
  cyberBeams: boolean;
}

