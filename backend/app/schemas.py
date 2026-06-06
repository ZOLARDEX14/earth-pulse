from pydantic import BaseModel, field_serializer
from typing import List, Optional
from datetime import datetime

# --- News Schema ---
class NewsBase(BaseModel):
    title: str
    source: str
    summary: Optional[str] = None
    url: Optional[str] = None
    published_at: Optional[datetime] = None

class NewsCreate(NewsBase):
    event_id: int

class NewsResponse(NewsBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

    @field_serializer('published_at')
    def serialize_published_at(self, published_at: Optional[datetime], _info) -> Optional[str]:
        if published_at is None:
            return None
        if published_at.tzinfo is None:
            return published_at.isoformat() + 'Z'
        return published_at.isoformat()

# --- Market Impact Schema ---
class MarketImpactBase(BaseModel):
    asset: str
    impact: str # positive, negative, neutral
    confidence: int

class MarketImpactCreate(MarketImpactBase):
    event_id: int

class MarketImpactResponse(MarketImpactBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

# --- AI Analysis Schema ---
class AIAnalysisBase(BaseModel):
    summary: str
    root_cause: str
    potential_escalation: str
    risk_analysis: str
    global_impact: str
    regional_impact: str
    sector_impact: str
    confidence_score: int
    
    score_economic: int = 0
    score_political: int = 0
    score_military: int = 0
    score_energy: int = 0
    score_trade: int = 0
    score_technology: int = 0
    score_environmental: int = 0
    score_social: int = 0
    score_infrastructure: int = 0

class AIAnalysisCreate(AIAnalysisBase):
    event_id: int

class AIAnalysisResponse(AIAnalysisBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

# --- Event Schema ---
class EventBase(BaseModel):
    category: str
    title: str
    latitude: float
    longitude: float
    severity: str
    location_name: str
    affected_area: Optional[str] = None
    description: Optional[str] = None
    created_at: Optional[datetime] = None

class EventCreate(EventBase):
    pass

class EventResponse(EventBase):
    id: int
    news_items: List[NewsResponse] = []
    ai_analysis: Optional[AIAnalysisResponse] = None
    market_impacts: List[MarketImpactResponse] = []

    class Config:
        from_attributes = True

    @field_serializer('created_at')
    def serialize_created_at(self, created_at: Optional[datetime], _info) -> Optional[str]:
        if created_at is None:
            return None
        if created_at.tzinfo is None:
            return created_at.isoformat() + 'Z'
        return created_at.isoformat()
