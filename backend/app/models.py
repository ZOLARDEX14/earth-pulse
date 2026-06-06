import datetime
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(50), nullable=False, index=True) # war, earthquake, wildfire, volcano, flood, storm, heatwave, pollution, economic, trade, energy, cyber
    title = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    severity = Column(String(20), nullable=False, index=True) # low, medium, high, critical
    location_name = Column(String(255), nullable=False)
    affected_area = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    news_items = relationship("News", back_populates="event", cascade="all, delete-orphan")
    ai_analysis = relationship("AIAnalysis", back_populates="event", uselist=False, cascade="all, delete-orphan")
    market_impacts = relationship("MarketImpact", back_populates="event", cascade="all, delete-orphan")

class News(Base):
    __tablename__ = "news"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    source = Column(String(100), nullable=False)
    summary = Column(Text, nullable=True)
    url = Column(String(512), nullable=True)
    published_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    event = relationship("Event", back_populates="news_items")

class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False, unique=True)
    summary = Column(Text, nullable=False)
    root_cause = Column(Text, nullable=False)
    potential_escalation = Column(Text, nullable=False)
    risk_analysis = Column(Text, nullable=False)
    global_impact = Column(Text, nullable=False)
    regional_impact = Column(Text, nullable=False)
    sector_impact = Column(Text, nullable=False)
    confidence_score = Column(Integer, nullable=False) # 0 to 100

    # Radar Chart Impact Scores (0 to 100)
    score_economic = Column(Integer, default=0)
    score_political = Column(Integer, default=0)
    score_military = Column(Integer, default=0)
    score_energy = Column(Integer, default=0)
    score_trade = Column(Integer, default=0)
    score_technology = Column(Integer, default=0)
    score_environmental = Column(Integer, default=0)
    score_social = Column(Integer, default=0)
    score_infrastructure = Column(Integer, default=0)

    # Relationships
    event = relationship("Event", back_populates="ai_analysis")

class MarketImpact(Base):
    __tablename__ = "market_impacts"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    asset = Column(String(100), nullable=False) # Gold, Oil, Gas, Bitcoin, etc.
    impact = Column(String(20), nullable=False) # positive, negative, neutral
    confidence = Column(Integer, nullable=False) # 0 to 100

    # Relationships
    event = relationship("Event", back_populates="market_impacts")
