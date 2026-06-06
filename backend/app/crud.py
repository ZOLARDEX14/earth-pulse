import random
import datetime
from sqlalchemy.orm import Session
from . import models, schemas

# Fetch events with filters (category, query, severity)
def get_events(db: Session, category: str = None, query: str = None, severity: str = None):
    q = db.query(models.Event)
    if category and category != "all" and category != "overview":
        q = q.filter(models.Event.category == category)
    if severity and severity != "all":
        q = q.filter(models.Event.severity == severity)
    if query:
        search_filter = f"%{query}%"
        q = q.filter(
            models.Event.title.ilike(search_filter) |
            models.Event.location_name.ilike(search_filter) |
            models.Event.description.ilike(search_filter)
        )
    return q.order_by(models.Event.created_at.desc()).all()

def get_event(db: Session, event_id: int):
    return db.query(models.Event).filter(models.Event.id == event_id).first()

def create_event(db: Session, event: schemas.EventCreate):
    db_event = models.Event(**event.model_dump())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

def create_news(db: Session, news: schemas.NewsCreate):
    db_news = models.News(**news.model_dump())
    db.add(db_news)
    db.commit()
    db.refresh(db_news)
    return db_news

def create_ai_analysis(db: Session, ai_analysis: schemas.AIAnalysisCreate):
    db_analysis = models.AIAnalysis(**ai_analysis.model_dump())
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis

def create_market_impact(db: Session, market_impact: schemas.MarketImpactCreate):
    db_impact = models.MarketImpact(**market_impact.model_dump())
    db.add(db_impact)
    db.commit()
    db.refresh(db_impact)
    return db_impact

# Seeding database
def seed_initial_data(db: Session):
    if db.query(models.Event).count() > 0:
        return

    events_data = [
        {
            "category": "war",
            "title": "ความตึงเครียดในภูมิภาคตะวันออกกลางและวิกฤตเส้นทางเดินเรือทะเลแดง",
            "latitude": 12.5833,
            "longitude": 43.3333,
            "severity": "critical",
            "location_name": "ช่องแคบบับเอลมันเดบ, ประเทศเยเมน",
            "affected_area": "เขตแดนตะวันออกกลาง คาบสมุทรอาหรับ และเส้นทางเดินเรือทะเลแดง",
            "description": "เกิดการโจมตีเรือสินค้าในเส้นทางช่องแคบบับเอลมันเดบและทะเลแดง ทำให้กองทัพพันธมิตรตะวันตกส่งเรือคุ้มกันและทำการโจมตีทางอากาศต่อจุดยุทธศาสตร์ ส่งผลให้บริษัทเดินเรือรายใหญ่ต้องเปลี่ยนเส้นทางอ้อมผ่านทวีปแอฟริกา",
            "news": [
                {
                    "title": "US and UK launch strikes on Houthi targets in Yemen",
                    "source": "BBC World News",
                    "summary": "Military forces launched targeted air strikes against military facilities in Yemen in response to persistent attacks on maritime vessels.",
                    "url": "https://www.bbc.com/news/world-middle-east-67938340"
                },
                {
                    "title": "Red Sea attacks: How key shipping route is being disrupted",
                    "source": "BBC World News",
                    "summary": "An analysis of how shipping channels in the Red Sea have been compromised, forcing vessels to reroute and delaying global supply chains.",
                    "url": "https://www.bbc.com/news/world-middle-east-67614911"
                }
            ],
            "analysis": {
                "summary": "ความตึงเครียดทางการทหารขยายตัวจากการโจมตีน่านน้ำยุทธศาสตร์ ส่งผลให้ค่าประกันภัยสินค้าพุ่งสูงและสายอุปทานโลกชะงัก",
                "root_cause": "ความตึงเครียดทางภูมิรัฐศาสตร์และกลุ่มติดอาวุธในภูมิภาคคาบสมุทรอาหรับ",
                "potential_escalation": "มีโอกาสร้อยละ 80 ที่จะมีการปะทะทางอากาศและส่งกองเรือรบลาดตระเวนเพิ่มเติมในระยะ 30 วันข้างหน้า",
                "risk_analysis": "ความเสี่ยงระดับสูงต่อการขนส่งสินค้าทั่วโลกและการขนส่งพลังงานผ่านคลองสุเอซ",
                "global_impact": "ค่าขนส่งตู้คอนเทนเนอร์เพิ่มขึ้น 2-3 เท่าเนื่องจากการเดินทางผ่านแหลมกู๊ดโฮปใช้เวลาเพิ่มขึ้น 10-14 วัน",
                "regional_impact": "เศรษฐกิจของประเทศรอบทะเลแดงได้รับผลกระทบจากรายได้ค่าผ่านทางคลองสุเอซที่ลดลงอย่างรุนแรง",
                "sector_impact": "อุตสาหกรรมขนส่งทางเรือ (Shipping) และราคาน้ำมัน (Oil) ได้รับผลกระทบเชิงบวกด้านราคาในขณะที่ธุรกิจค้าปลีกได้รับผลกระทบเชิงลบจากสินค้าล่าช้า",
                "confidence_score": 96,
                "score_economic": 88, "score_political": 92, "score_military": 95, "score_energy": 85, "score_trade": 94, "score_technology": 30, "score_environmental": 15, "score_social": 50, "score_infrastructure": 80
            },
            "markets": [
                {"asset": "Oil", "impact": "positive", "confidence": 95},
                {"asset": "Gold", "impact": "positive", "confidence": 90},
                {"asset": "Shipping", "impact": "positive", "confidence": 95},
                {"asset": "Stocks", "impact": "negative", "confidence": 75}
            ]
        },
        {
            "category": "cyber",
            "title": "ความล้มเหลวของระบบไอทีทั่วโลกจากการอัปเดตซอฟต์แวร์ความปลอดภัย CrowdStrike",
            "latitude": 30.2672,
            "longitude": -97.7431,
            "severity": "critical",
            "location_name": "รัฐเท็กซัส, ประเทศสหรัฐอเมริกา",
            "affected_area": "ระบบคอมพิวเตอร์ โรงพยาบาล สนามบิน และการเงินทั่วโลก",
            "description": "ความผิดพลาดในไฟล์อัปเดตระบบตรวจจับภัยคุกคามของ CrowdStrike Falcon บนระบบปฏิบัติการ Windows ส่งผลให้คอมพิวเตอร์และเซิร์ฟเวอร์นับล้านเครื่องเกิดจอฟ้า (BSOD) ทำให้ระบบการบิน ธนาคาร และโครงสร้างพื้นฐานชะงักงันทั่วโลก",
            "news": [
                {
                    "title": "CrowdStrike IT outage: What happened and how did a software update cause global chaos?",
                    "source": "TechCrunch",
                    "summary": "An in-depth explanation of the faulty update released by cybersecurity firm CrowdStrike that caused millions of Windows machines to crash worldwide.",
                    "url": "https://techcrunch.com/2024/07/19/crowdstrike-update-outage-global-it-chaos/"
                },
                {
                    "title": "Global cyber outage grounds flights, hits banks and businesses",
                    "source": "Reuters",
                    "summary": "A massive IT system failure crippled aviation services, financial institutions, and communications channels across multiple continents.",
                    "url": "https://www.reuters.com/technology/global-cyber-outage-grounds-flights-hits-banks-telecoms-2024-07-19/"
                }
            ],
            "analysis": {
                "summary": "วิกฤตระบบไอทีหยุดทำงานทั่วประเทศ ส่งผลกระทบความเชื่อมั่นต่อระบบการอัปเดตอัตโนมัติของสถาปัตยกรรมคลาวด์",
                "root_cause": "การเขียนหน่วยความจำผิดพลาด (Memory Safety corruption) ในไดรเวอร์ระดับเคอร์เนลของ Falcon Sensor",
                "potential_escalation": "ความเสี่ยงต่ำที่จะเกิดเหตุการณ์ลักษณะเดียวกันเนื่องจากมาตรการตรวจสอบความปลอดภัยของแพลตฟอร์มถูกคุมเข้มขึ้นอย่างเฉียบพลัน",
                "risk_analysis": "ระบบนิเวศน์ดิจิทัลพึ่งพาผู้บริการความปลอดภัยแบบรวมศูนย์เพียงรายเดียวสร้างความเสี่ยงแบบ Single Point of Failure",
                "global_impact": "สนามบินและโรงพยาบาลทั่วโลกต้องหยุดทำงานชั่วคราว สร้างความเสียหายทางการค้าโดยรวมมูลค่านับพันล้านดอลลาร์",
                "regional_impact": "สถาบันการเงินในยุโรปและอเมริกาเร่งกู้คืนระบบแบบ Manual เพื่อไม่ให้ฐานข้อมูลพังทลาย",
                "sector_impact": "อุตสาหกรรมเทคโนโลยี (Tech) และสายการบิน (Airlines) ติดลบอย่างรุนแรง ขณะที่ผู้แข่งขันด้านไอทีรายอื่นได้รับความสนใจมากขึ้น",
                "confidence_score": 98,
                "score_economic": 92, "score_political": 70, "score_military": 40, "score_energy": 60, "score_trade": 85, "score_technology": 98, "score_environmental": 10, "score_social": 80, "score_infrastructure": 96
            },
            "markets": [
                {"asset": "Tech", "impact": "negative", "confidence": 95},
                {"asset": "Airlines", "impact": "negative", "confidence": 92},
                {"asset": "Gold", "impact": "positive", "confidence": 75}
            ]
        },
        {
            "category": "earthquake",
            "title": "แผ่นดินไหวรุนแรงขนาด 7.4 ริกเตอร์ ในเมืองฮัวเหลียน ประเทศไต้หวัน",
            "latitude": 23.8210,
            "longitude": 121.5721,
            "severity": "critical",
            "location_name": "เมืองฮัวเหลียน, ประเทศไต้หวัน",
            "affected_area": "เกาะไต้หวันทั้งหมด รวมถึงพื้นที่ชายฝั่งมณฑลฝูเจี้ยนของจีนและเกาะโอกินาวาของญี่ปุ่น",
            "description": "เกิดแผ่นดินไหวใต้ทะเลขนาด 7.4 ลึก 34.8 กิโลเมตร ห่างจากเมืองฮัวเหลียนไปทางใต้ ส่งผลให้อาคารหลายสิบแห่งถล่มและเกิดดินถล่มในพื้นที่ภูเขา รวมทั้งระบบรถไฟด่วนและสายการผลิตเซมิคอนดักเตอร์ต้องหยุดชะงักชั่วคราว",
            "news": [
                {
                    "title": "M 7.4 - 18 km SSW of Hualien City, Taiwan (USGS Report)",
                    "source": "USGS Earthquake Report",
                    "summary": "Detailed tectonic summary and seismic data regarding the April 2024 Hualien earthquake, including peak ground acceleration and fault parameters.",
                    "url": "https://earthquake.usgs.gov/earthquakes/eventpage/us7000m1ia"
                },
                {
                    "title": "Taiwan hit by strongest earthquake in 25 years",
                    "source": "BBC World News",
                    "summary": "At least nine people were killed and hundreds injured after a powerful earthquake struck the east coast of Taiwan, shaking buildings across Taipei.",
                    "url": "https://www.bbc.com/news/world-asia-68719999"
                }
            ],
            "analysis": {
                "summary": "แผ่นดินไหวรุนแรงที่สุดในรอบ 25 ปีทดสอบขีดความสามารถการรับมือภัยพิบัติของไต้หวันและส่งผลต่อซัพพลายเชนชิปโลก",
                "root_cause": "การชนกันของแผ่นเปลือกโลกฟิลิปปินส์และแผ่นเปลือกโลกยูเรเซียตามรอยเลื่อนฮัวเหลียน",
                "potential_escalation": "มีโอกาสร้อยละ 50 ที่จะเกิดดินถล่มต่อเนื่องและอาฟเตอร์ช็อกขนาด 5.0+ ในสัปดาห์แรกหลังเกิดเหตุ",
                "risk_analysis": "โครงสร้างพื้นฐานไต้หวันได้รับการออกแบบมาอย่างแข็งแกร่งช่วยจำกัดขอบเขตความเสียหายไม่ให้พังพินาศวงกว้าง",
                "global_impact": "ความกังวลชิปขาดแคลนส่งผลให้ราคาหุ้นกลุ่มเทคโนโลยีหลักของโลกแกว่งตัวระยะสั้น",
                "regional_impact": "มีการประกาศเตือนภัยสึนามิระยะสั้นในพื้นที่โอกินาวา ประเทศญี่ปุ่น และฟิลิปปินส์",
                "sector_impact": "เครื่องจักรความละเอียดสูงหยุดการผลิตชั่วคราว กระทบผู้พัฒนาเซมิคอนดักเตอร์ (Tech) และบริษัทผลิตชิปยักษ์ใหญ่",
                "confidence_score": 95,
                "score_economic": 70, "score_political": 45, "score_military": 20, "score_energy": 30, "score_trade": 80, "score_technology": 85, "score_environmental": 90, "score_social": 75, "score_infrastructure": 85
            },
            "markets": [
                {"asset": "Tech", "impact": "negative", "confidence": 90},
                {"asset": "Gold", "impact": "neutral", "confidence": 70}
            ]
        },
        {
            "category": "energy",
            "title": "การระเบิดและจุดรั่วไหลของท่อส่งก๊าซธรรมชาติ Nord Stream ในทะเลบอลติก",
            "latitude": 55.5416,
            "longitude": 15.7486,
            "severity": "critical",
            "location_name": "ทะเลบอลติก, ประเทศเดนมาร์ก",
            "affected_area": "ทะเลบอลติก เขตเศรษฐกิจพิเศษของเดนมาร์กและสวีเดน และระบบส่งพลังงานยุโรป",
            "description": "ตรวจพบแรงสั่นสะเทือนใต้น้ำและการรั่วไหลขนาดใหญ่ของท่อส่งก๊าซธรรมชาติ Nord Stream 1 และ Nord Stream 2 ในทะเลบอลติก คาดว่าเกิดจากการวินาศกรรมใต้น้ำด้วยระเบิด ส่งผลกระทบอย่างถาวรต่อการส่งมอบก๊าซธรรมชาติจากรัสเซียไปยังทวีปยุโรป",
            "news": [
                {
                    "title": "Nord Stream pipeline leaks: What we know so far",
                    "source": "Al Jazeera",
                    "summary": "An overview of the gas leaks detected on the pipelines connecting Russia to Germany, amid speculations of deliberate sabotage.",
                    "url": "https://www.aljazeera.com/news/2022/9/28/nord-stream-gas-leaks-sabotage-what-we-know-so-far"
                },
                {
                    "title": "Nord Stream leaks: Denmark and Sweden report underwater blasts",
                    "source": "BBC World News",
                    "summary": "Seismologists recorded subsea explosions near the island of Bornholm, confirming structural damage caused by explosive devices.",
                    "url": "https://www.bbc.com/news/world-europe-63044747"
                }
            ],
            "analysis": {
                "summary": "การวินาศกรรมครั้งประวัติศาสตร์ต่อโครงสร้างพื้นฐานพลังงานของยุโรป ยุติความหวังการฟื้นฟูการส่งก๊าซธรรมชาติจากสหพันธรัฐรัสเซีย",
                "root_cause": "การลักลอบวินาศกรรมใต้น้ำโดยใช้วัตถุระเบิดแรงสูงที่ติดตั้งบริเวณท่อส่งลึก 80 เมตร",
                "potential_escalation": "สงครามไฮบริด (Hybrid Warfare) ต่อสายส่งไฟและท่อส่งก๊าซใต้ทะเลในภูมิภาคยุโรปเหนือขยายวงกว้าง",
                "risk_analysis": "ความมั่นคงทางพลังงานของเยอรมนีและยุโรปเข้าสู่ภาวะวิกฤตเฉียบพลัน ต้องเร่งสร้างสถานีรับก๊าซธรรมชาติเหลว (LNG)",
                "global_impact": "ราคาก๊าซธรรมชาติและน้ำมันดิบโลกผันผวนอย่างรุนแรงเนื่องจากขาดแคลนพลังงานในตลาดยุโรป",
                "regional_impact": "ยุโรปเกิดการเปลี่ยนแปลงโครงสร้างการนำเข้าพลังงานและต้องพึ่งพาก๊าซจากสหรัฐฯ และนอร์เวย์แทน",
                "sector_impact": "ราคาก๊าซธรรมชาติ (Gas) พุ่งทะยานขึ้นอย่างรวดเร็ว ส่วนกลุ่มผู้ผลิตท่อและพลังงานหมุนเวียนได้รับความน่าเชื่อถือเพิ่มสูงขึ้น",
                "confidence_score": 94,
                "score_economic": 90, "score_political": 95, "score_military": 85, "score_energy": 98, "score_trade": 88, "score_technology": 50, "score_environmental": 70, "score_social": 60, "score_infrastructure": 96
            },
            "markets": [
                {"asset": "Gas", "impact": "positive", "confidence": 98},
                {"asset": "Oil", "impact": "positive", "confidence": 92},
                {"asset": "Stocks", "impact": "negative", "confidence": 80}
            ]
        },
        {
            "category": "economic",
            "title": "ธนาคารกลางสหรัฐฯ (FED) ปรับขึ้นอัตราดอกเบี้ยนโยบายสูงสุดในรอบ 20 ปี",
            "latitude": 38.8977,
            "longitude": -77.0365,
            "severity": "medium",
            "location_name": "วอชิงตัน ดี.ซี., ประเทศสหรัฐอเมริกา",
            "affected_area": "ระบบการเงินโลก ตลาดหุ้น ตราสารหนี้ และอัตราแลกเปลี่ยนค่าเงินบาท",
            "description": "คณะกรรมการนโยบายการเงินของธนาคารกลางสหรัฐฯ มีมติปรับขึ้นและคงอัตราดอกเบี้ยนโยบายอยู่ในระดับร้อยละ 5.25 - 5.50 เพื่อควบคุมความเสี่ยงของเงินเฟ้อที่ยังทรงตัวในระดับสูง ส่งผลให้เกิดภาวะสินเชื่อตึงตัวและค่าเงินดอลลาร์สหรัฐแข็งค่าขึ้นอย่างรวดเร็ว",
            "news": [
                {
                    "title": "Fed raises interest rates by 0.25 percentage point, signals more hikes ahead",
                    "source": "CNBC",
                    "summary": "Federal Reserve policy decision raises benchmark interest rates to the highest level in over two decades to achieve its 2% inflation target.",
                    "url": "https://www.cnbc.com/2023/07/26/fed-meeting-july-2023-interest-rate-decision.html"
                },
                {
                    "title": "US inflation falls but remains above target, keeping Fed on alert",
                    "source": "Yahoo Finance",
                    "summary": "Consumer price index reports indicate persistent economic strength, suggesting interest rates will remain higher for longer.",
                    "url": "https://finance.yahoo.com/news/us-cpi-inflation-report-may-2024-123048897.html"
                }
            ],
            "analysis": {
                "summary": "นโยบายการเงินตึงตัวระดับประวัติศาสตร์ส่งผลกระทบต่อเนื่องยังกลุ่มตลาดเกิดใหม่ (Emerging Markets) และกดดันต้นทุนดอกเบี้ยของภาคเอกชน",
                "root_cause": "อัตราเงินเฟ้อที่เกิดจากมาตรการกระตุ้นเศรษฐกิจช่วงโควิด-19 และราคาพลังงานที่พุ่งสูงจากความขัดแย้งภูมิรัฐศาสตร์",
                "potential_escalation": "มีโอกาสร้อยละ 40 ที่เศรษฐกิจสหรัฐฯ จะก้าวเข้าสู่ภาวะถดถอยเบาบาง (Soft Landing หรือ Mild Recession) ในปีหน้า",
                "risk_analysis": "ความเสี่ยงต่อสภาพคล่องของธุรกิจขนาดเล็กและประเทศกำลังพัฒนาที่มีสัดส่วนหนี้ต่างประเทศสูง",
                "global_impact": "ค่าเงินท้องถิ่นของเอเชียอ่อนค่าลงเนื่องจากมีเงินทุนไหลออกไปยังสินทรัพย์สกุลดอลลาร์สหรัฐที่ให้ผลตอบแทนสูงกว่า",
                "regional_impact": "ธนาคารกลางต่าง ๆ ในเอเชียต้องปรับขึ้นอัตราดอกเบี้ยตามเพื่อลดทอนแรงกดดันด้านอัตราแลกเปลี่ยน",
                "sector_impact": "ธนาคารและสถาบันการเงินได้ประโยชน์จากส่วนต่างดอกเบี้ยกู้ยืม ขณะที่กลุ่มเทคโนโลยีและอสังหาริมทรัพย์ได้รับผลกระทบเชิงลบ",
                "confidence_score": 93,
                "score_economic": 96, "score_political": 65, "score_military": 10, "score_energy": 50, "score_trade": 75, "score_technology": 55, "score_environmental": 15, "score_social": 65, "score_infrastructure": 40
            },
            "markets": [
                {"asset": "Stocks", "impact": "negative", "confidence": 90},
                {"asset": "Gold", "impact": "negative", "confidence": 80},
                {"asset": "Bitcoin", "impact": "negative", "confidence": 85}
            ]
        },
        {
            "category": "wildfire",
            "title": "วิกฤตฝุ่นพิษ PM2.5 และไฟป่าในภาคเหนือของไทย คุณภาพอากาศแย่ที่สุดในโลก",
            "latitude": 18.7883,
            "longitude": 98.9853,
            "severity": "high",
            "location_name": "จังหวัดเชียงใหม่, ประเทศไทย",
            "affected_area": "เชียงใหม่ ลำพูน เชียงราย และพื้นที่ชายฝั่งลุ่มน้ำโขงตอนบน",
            "description": "เกิดไฟป่ากระจายตัวหลายร้อยจุดในเขตป่าสงวนดอยสุเทพ-ปุย และพื้นที่ป่าอนุรักษ์ภาคเหนือ ประกอบกับการเผาป่าเกษตรและหมอกควันข้ามแดน ส่งผลให้ดัชนีคุณภาพอากาศ (AQI) ทะยานเกิน 300 อยู่ในเกณฑ์อันตรายร้ายแรงอย่างยาวนาน",
            "news": [
                {
                    "title": "Chiang Mai air pollution worsens, ranks as world's most polluted city",
                    "source": "Bangkok Post",
                    "summary": "Wildfires and agricultural burning shroud the northern capital in toxic haze, causing severe respiratory issues for residents.",
                    "url": "https://www.bangkokpost.com/thailand/general/2764959/chiang-mai-air-pollution-worst-in-world"
                },
                {
                    "title": "Wildfires rage in Chiang Mai forest reserves, firefighters race to contain hotspots",
                    "source": "Thai PBS World",
                    "summary": "Forestry teams and military personnel struggle to contain multiple fire spots in mountain terrains due to dry air and strong winds.",
                    "url": "https://www.thaipbs.or.th/news/content/338290"
                }
            ],
            "analysis": {
                "summary": "วิกฤตภัยพิบัติทางสภาพอากาศในภาคเหนือส่งผลโดยตรงต่อสุขภาพของประชาชนและทำให้ตัวเลขการท่องเที่ยวในฤดูกาลไฮซีซั่นหดตัว",
                "root_cause": "สภาพอากาศแล้งจัดจากปรากฏการณ์เอลนีโญ การเผาป่าหาของป่า และการเผาเศษพืชเกษตรแบบแปลงใหญ่",
                "potential_escalation": "หมอกควันจะยังคงหนาแน่นจนกว่าจะมีพายุฤดูร้อนหรือฝนตกลงมาชะล้างปริมาณฝุ่นในชั้นบรรยากาศ",
                "risk_analysis": "การขาดแคลนหน้ากากกรองฝุ่นและห้องปลอดฝุ่นในพื้นที่ชนบทสร้างผลกระทบต่อประชากรกลุ่มเปราะบางอย่างรุนแรง",
                "global_impact": "ชื่อเสียงการเป็นแหล่งท่องเที่ยวระดับโลกของเชียงใหม่ถูกลดความเชื่อมั่นจากปัญหามลภาวะสิ่งแวดล้อมสะสม",
                "regional_impact": "เกิดความร่วมมือและข้อขัดแย้งข้ามพรมแดนในกลุ่มประเทศลุ่มแม่น้ำโขงเกี่ยวกับการจัดการมลพิษจากเกษตรกรรม",
                "sector_impact": "ธุรกิจการท่องเที่ยวและโรงแรมในภาคเหนือทรุดตัวหนัก ขณะที่ผู้จัดจำหน่ายเครื่องกรองอากาศและหน้ากาก N95 มียอดขายเติบโต",
                "confidence_score": 92,
                "score_economic": 65, "score_political": 60, "score_military": 15, "score_energy": 20, "score_trade": 40, "score_technology": 35, "score_environmental": 96, "score_social": 85, "score_infrastructure": 50
            },
            "markets": [
                {"asset": "Stocks", "impact": "negative", "confidence": 75},
                {"asset": "Tech", "impact": "positive", "confidence": 70}
            ]
        },
        {
            "category": "storm",
            "title": "พายุไซโคลนรุนแรงพัดถล่มและน้ำท่วมฉับพลันชายฝั่งบังกลาเทศและอินเดีย",
            "latitude": 22.3468,
            "longitude": 88.5417,
            "severity": "high",
            "location_name": "รัฐเบงกอลตะวันตก, ประเทศอินเดีย",
            "affected_area": "อ่าวเบงกอล บังกลาเทศตอนใต้ และรัฐเบงกอลตะวันตกของประเทศอินเดีย",
            "description": "พายุไซโคลน Remal เคลื่อนตัวพัดเข้าสู่แนวชายฝั่งด้วยความเร็วลมสูงสุด 120 กิโลเมตรต่อชั่วโมง ทำให้เกิดคลื่นพายุหนุนซัดฝั่ง (Storm Surge) ความสูงกว่า 3 เมตร ส่งผลให้น้ำท่วมบ้านเรือน พื้นที่การเกษตรราบคาบ และเกิดไฟฟ้าดับเป็นบริเวณกว้าง",
            "news": [
                {
                    "title": "GDACS Tropical Cyclone REMAL-24 Alert Report",
                    "source": "GDACS Alerts",
                    "summary": "Comprehensive cyclone track data, warning levels, population exposure, and humanitarian impact assessments for Cyclone Remal.",
                    "url": "https://www.gdacs.org/report.aspx?eventid=1001066&eventtype=TC"
                },
                {
                    "title": "Cyclone Remal: Millions without power after deadly storm hits India and Bangladesh",
                    "source": "BBC World News",
                    "summary": "Severe storm claims lives, destroys thousands of mud homes, and leaves millions of people without electricity in coastal districts.",
                    "url": "https://www.bbc.com/news/articles/cw001r5l8ppo"
                }
            ],
            "analysis": {
                "summary": "ภัยพิบัติทางทะเลสร้างความเดือดร้อนให้แก่ประชาชนในพื้นที่ชายฝั่งต่ำของอ่าวเบงกอลกว่า 8 แสนคนต้องอพยพด่วน",
                "root_cause": "อุณหภูมิผิวน้ำทะเลในอ่าวเบงกอลสูงขึ้นผิดปกติเนื่องจากการเปลี่ยนแปลงสภาพภูมิอากาศ กระตุ้นพายุทวีกำลังรวดเร็ว",
                "potential_escalation": "พายุจะอ่อนกำลังลงเป็นพายุดีเปรสชันเมื่อเคลื่อนเข้าลึกในแผ่นดิน แต่ความเสี่ยงดินถล่มและน้ำท่วมขังยังทรงตัวระดับสูง",
                "risk_analysis": "เขื่อนกันคลื่นพังทลายหลายจุดทำให้น้ำเค็มทะลักเข้าท่วมแผ่นดิน ส่งผลเสียต่อดินการเกษตรกรรมในระยะยาว",
                "global_impact": "การส่งออกสินค้าเกษตรบางส่วนจากอินเดียและบังกลาเทศอาจชะลอตัวลงเนื่องจากท่าเรือปิดทำชั่วคราว",
                "regional_impact": "รัฐบาลอินเดียและบังกลาเทศต้องระดมกำลังพลและหน่วยบรรเทาสาธารณภัยเข้าแจกจ่ายอาหารและฟื้นฟูเสาไฟ",
                "sector_impact": "กลุ่มขนส่งและโลจิสติกส์ติดขัดชั่วคราว (Shipping) ขณะที่ความต้องการปูนซีเมนต์และวัสดุก่อสร้างจะเพิ่มขึ้นในการบูรณะช่วงฟื้นฟู",
                "confidence_score": 94,
                "score_economic": 55, "score_political": 40, "score_military": 25, "score_energy": 45, "score_trade": 60, "score_technology": 15, "score_environmental": 95, "score_social": 88, "score_infrastructure": 85
            },
            "markets": [
                {"asset": "Shipping", "impact": "negative", "confidence": 85},
                {"asset": "Stocks", "impact": "negative", "confidence": 70}
            ]
        },
        {
            "category": "volcano",
            "title": "ภูเขาไฟรูอังปะทุรุนแรงในประเทศอินโดนีเซีย ประกาศเตือนภัยสึนามิและอพยพประชาชน",
            "latitude": 2.3033,
            "longitude": 125.3742,
            "severity": "high",
            "location_name": "เกาะรูอัง, ประเทศอินโดนีเซีย",
            "affected_area": "จังหวัดสุลาเวสีเหนือ เกาะรูอัง เกาะทากูรันดัง และเขตน่านฟ้าการบินตะวันออกของอินโดนีเซีย",
            "description": "ภูเขาไฟรูอังเกิดการปะทุระเบิดพ่นเเถ้าถ่านหนาทึบและหินลาวาพุ่งสูงสู่ชั้นบรรยากาศกว่า 2 กิโลเมตร ทำให้ต้องปิดสนามบินหลักในพื้นที่และประกาศยกระดับเตือนภัยสูงสุดเนื่องจากความกังวลว่าภูเขาไฟบางส่วนอาจถล่มลงทะเลซึ่งสามารถก่อให้เกิดคลื่นยักษ์สึนามิ",
            "news": [
                {
                    "title": "GDACS Volcano Ruang Alert Report",
                    "source": "GDACS Alerts",
                    "summary": "Eruption magnitude, ash dispersion models, population risk calculations, and satellite observations for Mount Ruang volcano.",
                    "url": "https://www.gdacs.org/report.aspx?eventid=28828"
                },
                {
                    "title": "Indonesia Ruang volcano: Thousands evacuated after spectacular eruptions",
                    "source": "BBC World News",
                    "summary": "Authorities declare emergency after spectacular lava plumes force thousands to flee. Flight warning issued for airlines in the area.",
                    "url": "https://www.bbc.com/news/world-asia-68841457"
                }
            ],
            "analysis": {
                "summary": "การระเบิดของภูเขาไฟในเขตวงแหวนแห่งไฟส่งผลชะงักงันต่อเที่ยวบินเชิงพาณิชย์ข้ามแดนและสร้างภัยพิบัติเถ้าถ่านทับถมแก่ชุมชนโดยรอบ",
                "root_cause": "การสะสมตัวของแมกมาแรงดันสูงใต้แนวภูเขาไฟรูปกรวยสลับชั้นในแอ่งแปซิฟิก",
                "potential_escalation": "มีโอกาสร้อยละ 30 ที่จะเกิดสึนามิท้องถิ่นขนาดเล็กหากมีแนวลาวาถล่มชายฝั่งเพิ่มขึ้นในระยะสัปดาห์นี้",
                "risk_analysis": "การอพยพที่ทันท่วงทีช่วยจำกัดสถิติผู้เสียชีวิต แต่สร้างสภาวะผู้อพยพไร้ที่พำนักหลายหมื่นคน",
                "global_impact": "เส้นทางการบินพาณิชย์เชื่อมต่อออสเตรเลีย-เอเชียตะวันออกต้องปรับเปลี่ยนน่านฟ้าเพื่อหลบเลี่ยงความเสียหายจากเถ้าภูเขาไฟต่อเครื่องยนต์",
                "regional_impact": "มาเลเซียและฟิลิปปินส์เฝ้าระวังมลพิษทางอากาศและทิศทางลมที่อาจหอบเถ้าถ่านเข้าสู่ดินแดน",
                "sector_impact": "ธุรกิจสายการบินเชิงพาณิชย์ (Airlines) ได้รับผลกระทบทางลบจากการยกเลิกเที่ยวบิน ขณะที่ราคาแร่ธาตุบางประเภทอาจปรับตัวรับสภาวะเหมืองปิด",
                "confidence_score": 93,
                "score_economic": 40, "score_political": 30, "score_military": 10, "score_energy": 15, "score_trade": 55, "score_technology": 20, "score_environmental": 98, "score_social": 80, "score_infrastructure": 75
            },
            "markets": [
                {"asset": "Airlines", "impact": "negative", "confidence": 90},
                {"asset": "Shipping", "impact": "neutral", "confidence": 75}
            ]
        },
        {
            "category": "heatwave",
            "title": "คลื่นความร้อนรุนแรงปกคลุมยุโรปใต้ สั่งปิดสถานที่ท่องเที่ยวหลักและโรงเรียนชั่วคราว",
            "latitude": 37.9838,
            "longitude": 23.7275,
            "severity": "high",
            "location_name": "กรุงเอเธนส์, ประเทศกรีซ",
            "affected_area": "คาบสมุทรบอลข่าน อิตาลีตอนใต้ กรีซ และสเปน",
            "description": "คลื่นความร้อนแผ่ปกคลุมแถบทะเลเมดิเตอร์เรเนียน ทำให้อุณหภูมิในกรีซและยุโรปตอนใต้พุ่งสูงทะลุ 44 องศาเซลเซียส ทางการกรีซประกาศปิดโบราณสถานวิหารพาร์เธนอนในช่วงบ่ายเพื่อปกป้องนักท่องเที่ยว และมีการแจ้งเตือนภัยแดงเรื่องปัญหาสุขภาพเฉียบพลัน",
            "news": [
                {
                    "title": "Greece closes Acropolis during hottest hours of day as heatwave hits Europe",
                    "source": "BBC World News",
                    "summary": "Historic monuments in Athens restrict access as temperatures hit 40C, with emergency services deployed to treat heatstroke victims.",
                    "url": "https://www.bbc.com/news/world-middle-east-66190777"
                },
                {
                    "title": "Europe heatwave: Records could be broken as temperatures soar",
                    "source": "BBC World News",
                    "summary": "Meteorological agencies warn that the Cerberus anticyclone will bring sweltering conditions across Italy, Spain, and Greece.",
                    "url": "https://www.bbc.com/news/world-europe-66179373"
                }
            ],
            "analysis": {
                "summary": "สภาวะคลื่นความร้อนทุบสถิติสะท้อนความเสี่ยงจากสภาพภูมิอากาศสุดขั้วในทวีปยุโรป และสร้างความตึงตัวแก่ระบบกริดไฟฟ้า",
                "root_cause": "การเคลื่อนตัวของมวลอากาศร้อนแรงดันสูงจากทะเลทรายซาฮาราขึ้นสู่ทางเหนือร่วมกับวิกฤตโลกร้อน",
                "potential_escalation": "สภาพความร้อนจัดจะคงอยู่อีกประมาณ 2 สัปดาห์ ก่อนที่กระแสลมขั้วโลกจะพัดความกดอากาศต่ำเข้ามาบรรเทา",
                "risk_analysis": "ความเสี่ยงการเกิดไฟป่าธรรมชาติในพื้นที่แถบเมดิเตอร์เรเนียนเพิ่มสูงขึ้นสู่ระดับเตือนภัยสูงสุด",
                "global_impact": "กระตุ้นความต้องการสำรองก๊าซธรรมชาติและน้ำมันพลังงานเพื่อป้อนความต้องการเครื่องปรับอากาศในยุโรป",
                "regional_impact": "ระบบกริดส่งไฟฟ้าหลักของสเปนและอิตาลีเผชิญภาระโหลดไฟฟ้าสูงสุดในประวัติศาสตร์",
                "sector_impact": "ราคาพลังงานไฟและก๊าซ (Gas/Utilities) ขยับบวก ขณะที่ธุรกิจบริการและการท่องเที่ยวกลางแจ้งติดขัดเล็กน้อย",
                "confidence_score": 95,
                "score_economic": 60, "score_political": 40, "score_military": 5, "score_energy": 88, "score_trade": 50, "score_technology": 30, "score_environmental": 97, "score_social": 70, "score_infrastructure": 75
            },
            "markets": [
                {"asset": "Gas", "impact": "positive", "confidence": 90},
                {"asset": "Stocks", "impact": "negative", "confidence": 65}
            ]
        },
        {
            "category": "trade",
            "title": "วิกฤตความตึงเครียดของเส้นทางขนส่งสินค้าคลองสุเอซจากการโจมตีและความเสี่ยงความมั่นคง",
            "latitude": 29.9668,
            "longitude": 32.5498,
            "severity": "high",
            "location_name": "คลองสุเอซ, ประเทศอียิปต์",
            "affected_area": "คลองสุเอซ เส้นทางเดินเรือเอเชีย-ยุโรป และการค้าระหว่างประเทศร้อยละ 12 ของโลก",
            "description": "ปริมาณเรือบรรทุกสินค้าและตู้คอนเทนเนอร์ที่สัญจรผ่านคลองสุเอซลดลงอย่างฮวบฮาบกว่าร้อยละ 40 เนื่องจากสายการเดินเรือหลักตัดสินใจเลี่ยงการเดินผ่านน่านน้ำทะเลแดงเพื่อหนีการโจมตี ส่งผลให้ระยะเวลาขนส่งและการปล่อยไอเสียเพิ่มขึ้นทั่วโลก",
            "news": [
                {
                    "title": "Red Sea, Suez Canal and Panama Canal disruptions shake global supply chains",
                    "source": "UNCTAD Report",
                    "summary": "UN report detailing the compounding effects of conflict in the Red Sea and drought in the Panama Canal on global trade channels.",
                    "url": "https://unctad.org/news/red-sea-suez-canal-and-panama-canal-trade-disruptions-shake-global-supply-chains"
                },
                {
                    "title": "Red Sea shipping disruptions threaten retailers' inventories",
                    "source": "Reuters",
                    "summary": "Global retailers warn of delays in spring merchandise arrivals as ships detour around Africa, pushing freight rates higher.",
                    "url": "https://www.reuters.com/business/cop/red-sea-shipping-disruptions-threaten-retailers-inventories-2024-01-04/"
                }
            ],
            "analysis": {
                "summary": "การหยุดชะงักงันของคลองขนส่งทางเรือหลักสองแห่งพร้อมกันสร้างแรงกดดันเงินเฟ้อรอบใหม่และกดดันผู้มีอำนาจบริหารท่าเรือทั่วโลก",
                "root_cause": "การโจมตีจากขีปนาวุธในช่องแคบบับเอลมันเดบ ประกอบกับปัญหาความแห้งแล้งของแหล่งน้ำในคลองปานามา",
                "potential_escalation": "อัตราค่าระวางเรือตู้ขนส่ง (Freight Rates) จะยืนตัวสูงไปตลอดไตรมาส จนกว่ากองทัพเรือพันธมิตรจะรับประกันความมั่นคงน่านน้ำได้เด็ดขาด",
                "risk_analysis": "ความล่าช้าของห่วงโซ่อุปทานอาหารสด ชิ้นส่วนอิเล็กทรอนิกส์ และสินค้าบริโภคส่งผลกระทบต่อเนื่องยังภาคบริการขายปลีก",
                "global_impact": "กระตุ้นราคาดัชนีระวางเรือคอนเทนเนอร์โลกให้สูงขึ้นอย่างรวดเร็ว ส่งผลกระทบต่อต้นทุนนำเข้าของยุโรปและอเมริกาเหนือ",
                "regional_impact": "รายได้เศรษฐกิจของอียิปต์จากค่าธรรมเนียมผ่านทางตกต่ำลงอย่างรวดเร็ว ก่อวิกฤตขาดแคลนเงินตราต่างประเทศ",
                "sector_impact": "ดัชนีหุ้นเดินเรือ (Shipping) พุ่งรับผลกำไรเพิ่มจากค่าระวางเรือที่ขยับขึ้น ขณะที่ธุรกิจยานยนต์และสิ่งทอประสบปัญหาสินค้าตกค้าง",
                "confidence_score": 96,
                "score_economic": 85, "score_political": 75, "score_military": 60, "score_energy": 70, "score_trade": 98, "score_technology": 25, "score_environmental": 40, "score_social": 55, "score_infrastructure": 90
            },
            "markets": [
                {"asset": "Shipping", "impact": "positive", "confidence": 95},
                {"asset": "Oil", "impact": "positive", "confidence": 85},
                {"asset": "Stocks", "impact": "negative", "confidence": 80}
            ]
        },
        {
            "category": "economic",
            "title": "วิกฤตสถาบันการเงินล้มละลาย Silicon Valley Bank (SVB) ส่งแรงกระเพื่อมทั่วสหรัฐฯ และโลก",
            "latitude": 37.4419,
            "longitude": -122.1430,
            "severity": "high",
            "location_name": "รัฐแคลิฟอร์เนีย, ประเทศสหรัฐอเมริกา",
            "affected_area": "ระบบธนาคารสหรัฐฯ บริษัทสตาร์ทอัพเทคโนโลยี และกองทุนร่วมลงทุนร่วมทุนสากล",
            "description": "หน่วยงานกำกับดูแลของสหรัฐฯ สั่งปิดกิจการธนาคาร Silicon Valley Bank หลังประสบปัญหาการแห่ถอนเงินอย่างเฉียบพลันจากความไม่มั่นคงสภาพคล่อง นับเป็นการล้มละลายของธนาคารครั้งใหญ่ที่สุดเป็นอันดับสองในประวัติศาสตร์สหรัฐฯ สร้างความระส่ำระสายแก่ภาคการเงินโลก",
            "news": [
                {
                    "title": "Silicon Valley Bank shut down by regulators in largest bank failure since 2008",
                    "source": "CNBC",
                    "summary": "State regulators and the FDIC close SVB after capital raise attempts fail, sparking fears of broader banking contagion.",
                    "url": "https://www.cnbc.com/2023/03/10/silicon-valley-bank-shut-down-by-regulators.html"
                },
                {
                    "title": "SVB collapse: US government steps in to protect depositors",
                    "source": "BBC World News",
                    "summary": "US Treasury, Federal Reserve, and FDIC announce emergency actions to guarantee all deposits at SVB to restore system confidence.",
                    "url": "https://www.bbc.com/news/business-64936306"
                }
            ],
            "analysis": {
                "summary": "ความล้มเหลวของธนาคารสะท้อนให้เห็นผลกระทบของวงจรการปรับขึ้นอัตราดอกเบี้ยอย่างรวดเร็วต่อพอร์ตพันธบัตรสะสม",
                "root_cause": "การขาดทุนจากการขายหลักทรัพย์คลังที่ลดค่าลงจากดอกเบี้ยขาขึ้น ร่วมกับความเสี่ยงกระจุกตัวของพอร์ตสตาร์ทอัพ",
                "potential_escalation": "ความเสี่ยงการแห่ถอนเงินในสถาบันการเงินระดับภูมิภาคแห่งอื่น (Bank Run) สามารถระงับได้ด้วยการรับประกันเงินฝากของรัฐบาล",
                "risk_analysis": "เกิดความผันผวนต่อสภาวะระดมทุนของบริษัทเทคโนโลยีนวัตกรรมและกลุ่มเวนเจอร์แคปิตอลอย่างน้อย 6 เดือน",
                "global_impact": "ตลาดหุ้นทั่วโลกร่วงดิ่งเพื่อทดสอบเสถียรภาพเงินทุน และดึงให้ราคาพันธบัตรรัฐบาลพุ่งรับแรงซื้อหนีความเสี่ยง",
                "regional_impact": "ธนาคารกลางสหรัฐฯ ต้องเปิดตัวโครงการเงินกู้พิเศษ (BTFP) เพื่อเสริมสภาพคล่องระบบสถาบันการเงิน",
                "sector_impact": "ธุรกิจกลุ่มเทคโนโลยี (Tech) และธนาคารย่อยติดลบหนัก ขณะที่ทองคำ (Gold) ได้ประโยชน์ในฐานะสินทรัพย์ปลอดภัย",
                "confidence_score": 97,
                "score_economic": 98, "score_political": 70, "score_military": 10, "score_energy": 25, "score_trade": 50, "score_technology": 80, "score_environmental": 10, "score_social": 60, "score_infrastructure": 65
            },
            "markets": [
                {"asset": "Stocks", "impact": "negative", "confidence": 95},
                {"asset": "Gold", "impact": "positive", "confidence": 90},
                {"asset": "Tech", "impact": "negative", "confidence": 88},
                {"asset": "Bitcoin", "impact": "positive", "confidence": 80}
            ]
        },
        {
            "category": "cyber",
            "title": "การโจมตีทางไซเบอร์แบบแรนซัมแวร์ต่อระบบท่อส่งน้ำมันหลัก Colonial Pipeline ในสหรัฐฯ",
            "latitude": 33.7490,
            "longitude": -84.3880,
            "severity": "high",
            "location_name": "รัฐจอร์เจีย, ประเทศสหรัฐอเมริกา",
            "affected_area": "ระบบท่อส่งเชื้อเพลิงฝั่งตะวันออกของสหรัฐอเมริกา และระบบขนส่งหลัก",
            "description": "กลุ่มอาชญากรไซเบอร์ DarkSide ทำการยิงมัลแวร์เรียกค่าไถ่ปิดล็อกเครือข่ายไอทีของ Colonial Pipeline ซึ่งเป็นผู้ดำเนินงานท่อส่งเชื้อเพลิงขนาดใหญ่ที่สุดในสหรัฐฯ บังคับให้บริษัทต้องปิดระบบท่อส่งน้ำมันทั้งหมดชั่วคราว ส่งผลให้น้ำมันขาดแคลนและราคาน้ำมันขายปลีกพุ่งสูงสุดในรอบหลายปี",
            "news": [
                {
                    "title": "Colonial Pipeline cyberattack: Everything you need to know",
                    "source": "TechCrunch",
                    "summary": "An analysis of the ransomware attack that disabled a major energy artery in the US, highlighting critical infrastructure vulnerabilities.",
                    "url": "https://techcrunch.com/2021/05/10/colonial-pipeline-cyberattack/"
                },
                {
                    "title": "Colonial Pipeline restarts operations after devastating ransomware attack",
                    "source": "CNBC",
                    "summary": "The pipeline operators gradually restore fuel supply after paying a $4.4 million ransom in cryptocurrency to hacker group.",
                    "url": "https://www.cnbc.com/2021/05/12/colonial-pipeline-restarts-operations-after-cyberattack.html"
                }
            ],
            "analysis": {
                "summary": "การโจมตีทางไซเบอร์ครั้งใหญ่ที่สุดต่อระบบพื้นฐานพลังงานของประเทศ ชี้ให้เห็นถึงความเสี่ยงต่อความมั่นคงแห่งชาติจากกลุ่มแรนซัมแวร์อาชีพ",
                "root_cause": "การเจาะเข้าสู่ระบบผ่านช่องโหว่ VPN ที่ไม่มีการใช้ระบบยืนยันตัวตนแบบหลายปัจจัย (MFA)",
                "potential_escalation": "มีอัตราเสี่ยงที่จะเกิดเหตุการณ์เจาะระบบเรียกค่าไถ่แบบประสานงานกับกลุ่มก๊าซ ไฟฟ้า และประปา ทวีความรุนแรงทั่วโลก",
                "risk_analysis": "ระบบไอทีธุรกิจเชื่อมต่อกับเครือข่ายไอทีปฏิบัติการทำให้ต้องปิดท่อส่งทั้งหมดเพื่อป้องกันมัลแวร์แพร่ระบาด",
                "global_impact": "กระตุ้นความตื่นตัวของรัฐบาลทั่วโลกในการประกาศมาตรฐานกฎเกณฑ์ควบคุมการจ่ายค่าไถ่ทางไซเบอร์",
                "regional_impact": "ผู้บริโภคฝั่งตะวันออกของสหรัฐฯ แห่กักตุนน้ำมัน ทำให้สถานีบริการหลายพันแห่งไม่มีเชื้อเพลิงจำหน่ายชั่วคราว",
                "sector_impact": "ราคาน้ำมัน (Oil) และบริการไซเบอร์ซีเคียวริตี้ (Tech) ได้ประโยชน์ทางบวก ขณะที่ธุรกิจขนส่งทางอากาศและทางบกติดขัดชั่วคราว",
                "confidence_score": 96,
                "score_economic": 78, "score_political": 85, "score_military": 50, "score_energy": 94, "score_trade": 65, "score_technology": 98, "score_environmental": 20, "score_social": 75, "score_infrastructure": 95
            },
            "markets": [
                {"asset": "Oil", "impact": "positive", "confidence": 92},
                {"asset": "Tech", "impact": "positive", "confidence": 85},
                {"asset": "Stocks", "impact": "negative", "confidence": 70}
            ]
        }
    ]

    for e_data in events_data:
        # Create Event
        event_obj = models.Event(
            category=e_data["category"],
            title=e_data["title"],
            latitude=e_data["latitude"],
            longitude=e_data["longitude"],
            severity=e_data["severity"],
            location_name=e_data["location_name"],
            affected_area=e_data["affected_area"],
            description=e_data["description"],
            created_at=datetime.datetime.utcnow() - datetime.timedelta(hours=random.randint(1, 24))
        )
        db.add(event_obj)
        db.commit()
        db.refresh(event_obj)

        # Create News Items
        for n_data in e_data["news"]:
            news_obj = models.News(
                event_id=event_obj.id,
                title=n_data["title"],
                source=n_data["source"],
                summary=n_data["summary"],
                url=n_data["url"],
                published_at=datetime.datetime.utcnow() - datetime.timedelta(hours=random.randint(1, 24))
            )
            db.add(news_obj)

        # Create AI Analysis
        analysis_data = e_data["analysis"]
        analysis_obj = models.AIAnalysis(
            event_id=event_obj.id,
            summary=analysis_data["summary"],
            root_cause=analysis_data["root_cause"],
            potential_escalation=analysis_data["potential_escalation"],
            risk_analysis=analysis_data["risk_analysis"],
            global_impact=analysis_data["global_impact"],
            regional_impact=analysis_data["regional_impact"],
            sector_impact=analysis_data["sector_impact"],
            confidence_score=analysis_data["confidence_score"],
            score_economic=analysis_data["score_economic"],
            score_political=analysis_data["score_political"],
            score_military=analysis_data["score_military"],
            score_energy=analysis_data["score_energy"],
            score_trade=analysis_data["score_trade"],
            score_technology=analysis_data["score_technology"],
            score_environmental=analysis_data["score_environmental"],
            score_social=analysis_data["score_social"],
            score_infrastructure=analysis_data["score_infrastructure"]
        )
        db.add(analysis_obj)

        # Create Market Impacts
        for m_data in e_data["markets"]:
            market_obj = models.MarketImpact(
                event_id=event_obj.id,
                asset=m_data["asset"],
                impact=m_data["impact"],
                confidence=m_data["confidence"]
            )
            db.add(market_obj)

    db.commit()

# Dynamic simulation helper to yield a fresh random event
def generate_random_event():
    categories = [
        "war", "earthquake", "wildfire", "volcano", "flood", 
        "storm", "heatwave", "pollution", "economic", "trade", "energy", "cyber"
    ]
    selected_cat = random.choice(categories)
    severities = ["low", "medium", "high", "critical"]
    severity = random.choice(severities)

    # Restrict locations geographically to match the event type realistically
    category_locations = {
        "war": [
            {"name": "กรุงเคียฟ, ประเทศยูเครน", "lat": 50.4501, "lon": 30.5234},
            {"name": "กรุงมอสโก, ประเทศรัสเซีย", "lat": 55.7558, "lon": 37.6173},
            {"name": "กรุงเทลอาวีฟ, ประเทศอิสราเอล", "lat": 32.0853, "lon": 34.7818},
            {"name": "ฉนวนกาซา, ประเทศปาเลสไตน์", "lat": 31.3547, "lon": 34.3088},
            {"name": "กรุงเตหะราน, ประเทศอิหร่าน", "lat": 35.6892, "lon": 51.3890},
            {"name": "กรุงซานา, ประเทศเยเมน", "lat": 15.3694, "lon": 44.1910},
            {"name": "ช่องแคบไต้หวัน, ประเทศไต้หวัน", "lat": 24.0000, "lon": 119.5000},
            {"name": "ชายแดนเกาหลีเหนือ-เกาหลีใต้", "lat": 37.9556, "lon": 126.9780}
        ],
        "earthquake": [
            {"name": "เมืองฮัวเหลียน, ประเทศไต้หวัน", "lat": 23.8210, "lon": 121.5721},
            {"name": "กรุงโตเกียว, ประเทศญี่ปุ่น", "lat": 35.6762, "lon": 139.6503},
            {"name": "เกาะสุมาตรา, ประเทศอินโดนีเซีย", "lat": -0.5897, "lon": 102.2707},
            {"name": "กรุงมะนิลา, ประเทศฟิลิปปินส์", "lat": 14.5995, "lon": 120.9842},
            {"name": "นครอิสตันบูล, ประเทศตุรกี", "lat": 41.0082, "lon": 28.9784},
            {"name": "กรุงเอเธนส์, ประเทศกรีซ", "lat": 37.9838, "lon": 23.7275}
        ],
        "volcano": [
            {"name": "เกาะรูอัง, ประเทศอินโดนีเซีย", "lat": 2.3033, "lon": 125.3742},
            {"name": "ภูเขาไฟมายอน, ประเทศฟิลิปปินส์", "lat": 13.2548, "lon": 123.6861},
            {"name": "ภูเขาไฟเอตนา, ประเทศอิตาลี", "lat": 37.7510, "lon": 14.9934},
            {"name": "ภูเขาไฟฟูจิ, ประเทศญี่ปุ่น", "lat": 35.3606, "lon": 138.7274}
        ],
        "wildfire": [
            {"name": "เชียงใหม่, ประเทศไทย", "lat": 18.7883, "lon": 98.9853},
            {"name": "รัฐแคลิฟอร์เนีย, ประเทศสหรัฐอเมริกา", "lat": 36.7783, "lon": -119.4179},
            {"name": "นครซิดนีย์, ประเทศออสเตรเลีย", "lat": -33.8688, "lon": 151.2093},
            {"name": "นครแวนคูเวอร์, ประเทศแคนาดา", "lat": 49.2827, "lon": -123.1207},
            {"name": "กรุงเอเธนส์, ประเทศกรีซ", "lat": 37.9838, "lon": 23.7275},
            {"name": "ป่าแอมะซอน, ประเทศบราซิล", "lat": -3.4653, "lon": -62.2159}
        ],
        "flood": [
            {"name": "กรุงเทพมหานคร, ประเทศไทย", "lat": 13.7563, "lon": 100.5018},
            {"name": "เชียงใหม่, ประเทศไทย", "lat": 18.7883, "lon": 98.9853},
            {"name": "กรุงจาการ์ตา, ประเทศอินโดนีเซีย", "lat": -6.2088, "lon": 106.8456},
            {"name": "กรุงฮานอย, ประเทศเวียดนาม", "lat": 21.0285, "lon": 105.8542},
            {"name": "กรุงมะนิลา, ประเทศฟิลิปปินส์", "lat": 14.5995, "lon": 120.9842},
            {"name": "กรุงธากา, ประเทศบังกลาเทศ", "lat": 23.8103, "lon": 90.4125},
            {"name": "เมืองมุมไบ, ประเทศอินเดีย", "lat": 19.0760, "lon": 72.8777}
        ],
        "storm": [
            {"name": "กรุงไทเป, ประเทศไต้หวัน", "lat": 25.0330, "lon": 121.5654},
            {"name": "กรุงมะนิลา, ประเทศฟิลิปปินส์", "lat": 14.5995, "lon": 120.9842},
            {"name": "กรุงฮานอย, ประเทศเวียดนาม", "lat": 21.0285, "lon": 105.8542},
            {"name": "กรุงโตเกียว, ประเทศญี่ปุ่น", "lat": 35.6762, "lon": 139.6503},
            {"name": "กรุงธากา, ประเทศบังกลาเทศ", "lat": 23.8103, "lon": 90.4125},
            {"name": "รัฐฟลอริดา, ประเทศสหรัฐอเมริกา", "lat": 27.6648, "lon": -81.5158}
        ],
        "heatwave": [
            {"name": "กรุงนิวเดลี, ประเทศอินเดีย", "lat": 28.6139, "lon": 77.2090},
            {"name": "กรุงไคโร, ประเทศอียิปต์", "lat": 30.0444, "lon": 31.2357},
            {"name": "กรุงริยาด, ประเทศซาอุดีอาระเบีย", "lat": 24.7136, "lon": 46.6753},
            {"name": "กรุงมาดริด, ประเทศสเปน", "lat": 40.4168, "lon": -3.7038},
            {"name": "กรุงเทพมหานคร, ประเทศไทย", "lat": 13.7563, "lon": 100.5018},
            {"name": "นครซิดนีย์, ประเทศออสเตรเลีย", "lat": -33.8688, "lon": 151.2093}
        ],
        "pollution": [
            {"name": "กรุงเทพมหานคร, ประเทศไทย", "lat": 13.7563, "lon": 100.5018},
            {"name": "เชียงใหม่, ประเทศไทย", "lat": 18.7883, "lon": 98.9853},
            {"name": "กรุงนิวเดลี, ประเทศอินเดีย", "lat": 28.6139, "lon": 77.2090},
            {"name": "กรุงปักกิ่ง, ประเทศจีน", "lat": 39.9042, "lon": 116.4074},
            {"name": "กรุงโซล, ประเทศเกาหลีใต้", "lat": 37.5665, "lon": 126.9780},
            {"name": "กรุงไคโร, ประเทศอียิปต์", "lat": 30.0444, "lon": 31.2357}
        ],
        "economic": [
            {"name": "วอชิงตัน ดี.ซี., ประเทศสหรัฐอเมริกา", "lat": 38.8977, "lon": -77.0365},
            {"name": "นครนิวยอร์ก, ประเทศสหรัฐอเมริกา", "lat": 40.7128, "lon": -74.0060},
            {"name": "กรุงลอนดอน, สหราชอาณาจักร", "lat": 51.5074, "lon": -0.1278},
            {"name": "กรุงโตเกียว, ประเทศญี่ปุ่น", "lat": 35.6762, "lon": 139.6503},
            {"name": "กรุงเบอร์ลิน, ประเทศเยอรมนี", "lat": 52.5200, "lon": 13.4050},
            {"name": "กรุงปารีส, ประเทศฝรั่งเศส", "lat": 48.8566, "lon": 2.3522},
            {"name": "ประเทศสิงคโปร์", "lat": 1.3521, "lon": 103.8198},
            {"name": "กรุงปักกิ่ง, ประเทศจีน", "lat": 39.9042, "lon": 116.4074},
            {"name": "เมืองเจนีวา, ประเทศสวิตเซอร์แลนด์", "lat": 46.2044, "lon": 6.1432}
        ],
        "trade": [
            {"name": "ประเทศสิงคโปร์", "lat": 1.3521, "lon": 103.8198},
            {"name": "ช่องแคบมะละกา, ประเทศมาเลเซีย", "lat": 2.5000, "lon": 101.5000},
            {"name": "คลองสุเอซ, ประเทศอียิปต์", "lat": 29.9668, "lon": 32.5498},
            {"name": "คลองปานามา, ประเทศปานามา", "lat": 9.0820, "lon": -79.6914},
            {"name": "นครเซี่ยงไฮ้, ประเทศจีน", "lat": 31.2304, "lon": 121.4737},
            {"name": "เมืองรอตเทอร์ดาม, ประเทศเนเธอร์แลนด์", "lat": 51.9244, "lon": 4.4777}
        ],
        "energy": [
            {"name": "รัฐเท็กซัส, ประเทศสหรัฐอเมริกา", "lat": 31.9686, "lon": -99.9018},
            {"name": "กรุงเคียฟ, ประเทศยูเครน", "lat": 50.4501, "lon": 30.5234},
            {"name": "กรุงมอสโก, ประเทศรัสเซีย", "lat": 55.7558, "lon": 37.6173},
            {"name": "กรุงริยาด, ประเทศซาอุดีอาระเบีย", "lat": 24.7136, "lon": 46.6753},
            {"name": "กรุงลอนดอน, สหราชอาณาจักร", "lat": 51.5074, "lon": -0.1278},
            {"name": "กรุงโตเกียว, ประเทศญี่ปุ่น", "lat": 35.6762, "lon": 139.6503}
        ],
        "cyber": [
            {"name": "วอชิงตัน ดี.ซี., ประเทศสหรัฐอเมริกา", "lat": 38.8977, "lon": -77.0365},
            {"name": "กรุงลอนดอน, สหราชอาณาจักร", "lat": 51.5074, "lon": -0.1278},
            {"name": "กรุงปักกิ่ง, ประเทศจีน", "lat": 39.9042, "lon": 116.4074},
            {"name": "กรุงมอสโก, ประเทศรัสเซีย", "lat": 55.7558, "lon": 37.6173},
            {"name": "ประเทศสิงคโปร์", "lat": 1.3521, "lon": 103.8198},
            {"name": "เมืองเจนีวา, ประเทศสวิตเซอร์แลนด์", "lat": 46.2044, "lon": 6.1432}
        ]
    }

    # Select location specifically for the chosen category to ensure geographical realism
    loc = random.choice(category_locations[selected_cat])

    titles = {
        "war": f"ตรวจพบการซ้อมรบทางอากาศระดับสูงบริเวณพื้นที่ {loc['name']}",
        "earthquake": f"เกิดแผ่นดินไหวขนาด {round(random.uniform(4.0, 7.2), 1)} ริกเตอร์ ใกล้ {loc['name']}",
        "wildfire": f"พบจุดความร้อนเตือนภัยไฟป่าลามทุ่งบริเวณชานเมือง {loc['name']}",
        "volcano": f"เฝ้าระวังเขม่าควันพวยพุ่งจากภูเขาไฟใต้ทะเลใกล้ {loc['name']}",
        "flood": f"ระดับน้ำท่วมฉับพลันหลากเข้าพื้นที่การเกษตรโดยรอบ {loc['name']}",
        "storm": f"พายุหมุนโซนร้อนก่อตัวและเคลื่อนเข้าใกล้แนวฝั่ง {loc['name']}",
        "heatwave": f"ดัชนีความร้อนวิกฤตพุ่งสูงสุดรอบ 10 ปี ณ บริเวณ {loc['name']}",
        "pollution": f"ดัชนีฝุ่น PM2.5 ทะยานสู่จุดแดงอันตรายเฉียบพลัน ณ {loc['name']}",
        "economic": f"ความผันผวนของตลาดการเงินและความกังวลเงินเฟ้อเกิดขึ้น ณ {loc['name']}",
        "trade": f"รายงานตู้สินค้าตกค้างและการขนส่งทางเรือชะงักงัน ณ {loc['name']}",
        "energy": f"ระบบสายส่งกำลังกระแสสูงขัดข้องชั่วคราวครอบคลุมพื้นที่ {loc['name']}",
        "cyber": f"ตรวจพบบล็อกความพยายามเจาะระบบฐานข้อมูลสาธารณะ ณ {loc['name']}"
    }

    title = titles[selected_cat]

    event_data = {
        "category": selected_cat,
        "title": title,
        "latitude": loc["lat"] + random.uniform(-0.05, 0.05),
        "longitude": loc["lon"] + random.uniform(-0.05, 0.05),
        "severity": severity,
        "location_name": loc["name"],
        "affected_area": "ขอบเขตรอบพิกัดการตรวจวัด 20-50 กิโลเมตร",
        "description": f"ระบบประมวลผล Earth Pulse สังเคราะห์พบภัยพิกัดเสี่ยงประเภท {selected_cat} ที่มีผลกระทบด้านความมั่นคงและเศรษฐกิจระดับ {severity.upper()} ขอแนะนำให้ติดตามความคืบหน้าอย่างใกล้ชิด",
        "created_at": datetime.datetime.utcnow()
    }

    return event_data
