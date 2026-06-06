import asyncio
import logging
import random
from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Set
from .database import engine, get_db, Base
from . import crud, schemas

# Initialize database models (auto-create tables if sqlite is used)
Base.metadata.create_all(bind=engine)

# Configure logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("EarthPulse")

app = FastAPI(
    title="Earth Pulse API",
    description="ระบบติดตามความมั่นคงและภัยพิบัติทั่วโลกแบบเรียลไทม์ (Real-Time Global Intelligence & Disaster Tracker)",
    version="1.5.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to seed database if empty and fetch real-world data
@app.on_event("startup")
def startup_event():
    from .database import SessionLocal
    db = SessionLocal()
    try:
        crud.seed_initial_data(db)
        logger.info("Database seeded with fallback data.")
        # Trigger initial sync of real-world data
        from .real_data import fetch_all_real_data
        fetch_all_real_data(db)
        logger.info("Real-world data synced successfully on startup.")
    except Exception as e:
        logger.error(f"Error seeding database or syncing real data: {e}")
    finally:
        db.close()

# Connection Manager for WebSockets
class ConnectionManager:
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        logger.info(f"WebSocket client connected. Active: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info(f"WebSocket client disconnected. Active: {len(self.active_connections)}")

    async def broadcast(self, data: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(data)
            except Exception as e:
                logger.error(f"Error sending WebSocket broadcast: {e}")

manager = ConnectionManager()

# Background task to simulate real-time live events and push to clients
async def simulate_live_events():
    from .database import SessionLocal
    while True:
        await asyncio.sleep(8) # Trigger a new mock event every 8 seconds
        if manager.active_connections:
            db = SessionLocal()
            try:
                mock_data = crud.generate_random_event()
                # Insert into DB
                db_event = crud.create_event(db, schemas.EventCreate(**mock_data))
                
                # Add mock news item
                mock_news = {
                    "event_id": db_event.id,
                    "title": f"รายงานด่วน: ยกระดับสถานการณ์เกี่ยวกับเหตุการณ์ {db_event.category} ในพื้นที่ {db_event.location_name}",
                    "source": "ศูนย์ข่าว Earth Pulse",
                    "summary": f"เกิดเหตุการณ์ความสำคัญด้าน {db_event.category} ยืนยันพิกัด ณ {db_event.location_name} โดยหน่วยข่าวกรองประเมินภัยความรุนแรงอยู่ในระดับ {db_event.severity.upper()}",
                    "url": "https://earth-pulse.worldmonitor.app/alerts"
                }
                crud.create_news(db, schemas.NewsCreate(**mock_news))
                
                # Add mock AI Analysis
                mock_ai = {
                    "event_id": db_event.id,
                    "summary": f"บทประเมินโดยสังเขปเกี่ยวกับ {db_event.title} โดยชี้ให้เห็นช่องโหว่ความมั่นคง",
                    "root_cause": "ความเปราะบางของสัญญาทวิภาคี ความขัดแย้งพลังงาน หรือภัยพิบัติสิ่งแวดล้อมสะสม",
                    "potential_escalation": "มีโอกาสร้อยละ 55 ที่ความขัดแย้งหรือสภาวะปิดจะตึงเครียดขึ้นใน 48 ชั่วโมงถัดไป",
                    "risk_analysis": "ความเสี่ยงทางเศรษฐกิจและภัยพิบัติมีความคาบเกี่ยวกันสูงในศูนย์กลางซัพพลายเชนสำคัญ",
                    "global_impact": "ดัชนีความเชื่อมั่นของนักลงทุนและการขนส่งทางอากาศชะลอตัวลงเล็กน้อย",
                    "regional_impact": "ประเทศในกลุ่มอาเซียนยกระดับเฝ้าระวังภัยพิบัติและความปลอดภัยไซเบอร์ร่วมกัน",
                    "sector_impact": "ความต้องการทองคำและพลังงานสำรองขยับสูงขึ้นเพื่อชดเชยค่าความเสี่ยงเชิงโครงสร้าง",
                    "confidence_score": random.randint(75, 98),
                    "score_economic": random.randint(20, 98),
                    "score_political": random.randint(20, 98),
                    "score_military": random.randint(20, 98),
                    "score_energy": random.randint(20, 98),
                    "score_trade": random.randint(20, 98),
                    "score_technology": random.randint(20, 98),
                    "score_environmental": random.randint(20, 98),
                    "score_social": random.randint(20, 98),
                    "score_infrastructure": random.randint(20, 98)
                }
                crud.create_ai_analysis(db, schemas.AIAnalysisCreate(**mock_ai))

                # Add mock Market Impact
                assets = ["Gold", "Oil", "Gas", "Bitcoin", "Tech", "Stocks", "Shipping", "Defense"]
                selected_assets = random.sample(assets, k=random.randint(1, 3))
                for asset in selected_assets:
                    mock_market = {
                        "event_id": db_event.id,
                        "asset": asset,
                        "impact": random.choice(["positive", "negative", "neutral"]),
                        "confidence": random.randint(60, 95)
                    }
                    crud.create_market_impact(db, schemas.MarketImpactCreate(**mock_market))
                
                # Fetch full response format to broadcast
                full_event = crud.get_event(db, db_event.id)
                response_data = schemas.EventResponse.from_orm(full_event).model_dump(mode='json')

                # Broadcast to all connected clients
                logger.info(f"Broadcasting live event: {db_event.title}")
                await manager.broadcast(response_data)
            except Exception as e:
                logger.error(f"Simulation error: {e}")
            finally:
                db.close()

# Start background simulator task and real data sync
@app.on_event("startup")
async def start_simulator():
    asyncio.create_task(simulate_live_events())
    
    # Run periodic real-world data sync every 2 minutes in background
    async def periodic_real_sync():
        from .database import SessionLocal
        from .real_data import fetch_all_real_data
        while True:
            await asyncio.sleep(120) # Sync every 2 minutes
            db = SessionLocal()
            try:
                logger.info("Triggering periodic background sync of real-world data...")
                new_events = fetch_all_real_data(db)
                if new_events:
                    logger.info(f"Sync complete. Broadcasting {len(new_events)} new real-world events...")
                    for event in new_events:
                        # Fetch full response format to broadcast
                        full_event = crud.get_event(db, event.id)
                        if full_event:
                            response_data = schemas.EventResponse.from_orm(full_event).model_dump(mode='json')
                            await manager.broadcast(response_data)
            except Exception as e:
                logger.error(f"Error in background real data sync: {e}")
            finally:
                db.close()
                
    asyncio.create_task(periodic_real_sync())


# --- API Routes ---

@app.get("/api/events", response_model=List[schemas.EventResponse])
def read_events(
    category: str = Query(None, description="หมวดหมู่เหตุการณ์ (war, earthquake, wildfire, volcano, flood, storm, heatwave, pollution, economic, trade, energy, cyber)"),
    query: str = Query(None, description="ค้นหาจากชื่อสถานที่หรือรายละเอียด"),
    severity: str = Query(None, description="ระดับความรุนแรง (low, medium, high, critical)"),
    db: Session = Depends(get_db)
):
    """ดึงข้อมูลรายการเหตุการณ์ความมั่นคงและภัยพิบัติทั้งหมดตามตัวกรอง"""
    return crud.get_events(db, category=category, query=query, severity=severity)

@app.get("/api/events/{event_id}", response_model=schemas.EventResponse)
def read_event(event_id: int, db: Session = Depends(get_db)):
    """ดึงรายละเอียดข้อมูลเหตุการณ์รายตัว"""
    from fastapi import HTTPException
    db_event = crud.get_event(db, event_id=event_id)
    if db_event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return db_event

@app.post("/api/events", response_model=schemas.EventResponse)
def report_event(event: schemas.EventCreate, db: Session = Depends(get_db)):
    """รายงาน/เพิ่มข้อมูลเหตุการณ์ใหม่เข้าระบบ"""
    return crud.create_event(db, event=event)

@app.get("/api/markets")
def read_markets():
    """ดึงข้อมูลราคาพลังงานและสินค้าโภคภัณฑ์จริงแบบเรียลไทม์จาก Yahoo Finance"""
    from .real_data import fetch_real_market_prices
    prices = fetch_real_market_prices()
    
    # Fallback to simulated base prices if API fails or is slow
    fallback_prices = {
        "brent": {"val": 78.50, "change": "+1.2%", "up": True},
        "gold": {"val": 2350.20, "change": "+0.8%", "up": True},
        "usdthb": {"val": 36.42, "change": "-0.15%", "up": False},
        "btc": {"val": 67800.00, "change": "+2.4%", "up": True},
        "gas": {"val": 2.85, "change": "+4.1%", "up": True}
    }
    
    for key in fallback_prices.keys():
        if key not in prices or prices[key] is None:
            prices[key] = fallback_prices[key]
            
    return prices


# WebSocket connection
@app.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection open and wait for client messages if any
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
