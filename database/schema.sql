-- Database schema update for WORLD PULSE
-- Dropping old tables to rebuild with full geopolitical/disaster schema

DROP TABLE IF EXISTS market_impacts CASCADE;
DROP TABLE IF EXISTS ai_analyses CASCADE;
DROP TABLE IF EXISTS news CASCADE;
DROP TABLE IF EXISTS events CASCADE;

-- 1. Table for World Events
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL, -- war, earthquake, wildfire, volcano, flood, storm, heatwave, pollution, economic, trade, energy, cyber
    title VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    severity VARCHAR(20) NOT NULL, -- low, medium, high, critical
    location_name VARCHAR(255) NOT NULL,
    affected_area VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_severity ON events(severity);
CREATE INDEX idx_events_location ON events(location_name);

-- 2. Table for Related News
CREATE TABLE news (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    source VARCHAR(100) NOT NULL,
    summary TEXT,
    url VARCHAR(512),
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Table for AI Analysis
CREATE TABLE ai_analyses (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL UNIQUE REFERENCES events(id) ON DELETE CASCADE,
    summary TEXT NOT NULL,
    root_cause TEXT NOT NULL,
    potential_escalation TEXT NOT NULL,
    risk_analysis TEXT NOT NULL,
    global_impact TEXT NOT NULL,
    regional_impact TEXT NOT NULL,
    sector_impact TEXT NOT NULL,
    confidence_score INTEGER NOT NULL, -- 0 to 100
    
    -- Radar Chart Impact Scores (0 to 100)
    score_economic INTEGER DEFAULT 0,
    score_political INTEGER DEFAULT 0,
    score_military INTEGER DEFAULT 0,
    score_energy INTEGER DEFAULT 0,
    score_trade INTEGER DEFAULT 0,
    score_technology INTEGER DEFAULT 0,
    score_environmental INTEGER DEFAULT 0,
    score_social INTEGER DEFAULT 0,
    score_infrastructure INTEGER DEFAULT 0
);

-- 4. Table for Market Impacts
CREATE TABLE market_impacts (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    asset VARCHAR(100) NOT NULL, -- Gold, Oil, Gas, Bitcoin, Ethereum, Defense, Airlines, Shipping, Tech, Agriculture
    impact VARCHAR(20) NOT NULL, -- positive, negative, neutral
    confidence INTEGER NOT NULL -- 0 to 100
);

-- --- SEED DATA ---

-- Event 1: Military conflict in Middle East (War category)
INSERT INTO events (id, category, title, latitude, longitude, severity, location_name, affected_area, description, created_at)
VALUES (1, 'war', 'ความตึงเครียดทางทหารและขีปนาวุธโจมตีในตะวันออกกลางทวีความรุนแรง', 32.0853, 34.7818, 'critical', 'กรุงเทลอาวีฟ, ประเทศอิสราเอล', 'เขตแดนตะวันออกกลาง คาบสมุทรอาหรับ และเส้นทางเดินเรือทะเลแดง', 'เกิดการสู้รบและโจมตีด้วยขีปนาวุธบริเวณพรมแดนหลายจุด ส่งผลให้หลายประเทศยกระดับเตือนภัยสูงสุดและเกิดความตึงเครียดทางทหารในพื้นที่น่านน้ำสำคัญ สายการบินสั่งยกเลิกเที่ยวบินผ่านน่านฟ้าทั้งหมด', NOW() - INTERVAL '15 minutes');

-- Event 2: Cyber Attack on SEA infrastructure
INSERT INTO events (id, category, title, latitude, longitude, severity, location_name, affected_area, description, created_at)
VALUES (2, 'cyber', 'การโจมตีทางไซเบอร์แบบแรนซัมแวร์ในโครงข่ายระบบจำหน่ายไฟฟ้าอาเซียน', 14.5995, 120.9842, 'high', 'กรุงมะนิลา, ประเทศฟิลิปปินส์', 'ระบบควบคุมพลังงานไฟฟ้าภูมิภาคเอเชียตะวันออกเฉียงใต้', 'กลุ่มแฮกเกอร์ไม่ทราบฝ่ายยิงมัลแวร์โจมตีระบบ SCADA ของโรงไฟฟ้าหลัก ส่งผลกระทบให้เกิดไฟฟ้าดับชั่วคราวในพื้นที่บางส่วน และระบบจ่ายกำลังไฟฟ้าขัดข้อง กำลังเร่งกู้คืนระบบความปลอดภัยข้อมูล', NOW() - INTERVAL '1 hour');

-- Event 3: Natural disaster (Earthquake)
INSERT INTO events (id, category, title, latitude, longitude, severity, location_name, affected_area, description, created_at)
VALUES (3, 'earthquake', 'แผ่นดินไหวรุนแรงขนาด 6.4 ริกเตอร์ บริเวณน่านน้ำไต้หวัน', 23.6978, 121.5301, 'high', 'เมืองฮัวเหลียน, ประเทศไต้หวัน', 'เกาะไต้หวันตอนกลางและจังหวัดใกล้เคียง รวมถึงสั่นสะเทือนถึงฟิลิปปินส์ตอนเหนือ', 'ศูนย์เฝ้าระวังธรณีวิทยาตรวจพบแผ่นดินไหวใต้ทะเลขนาด 6.4 ลึก 12 กิโลเมตร มีรายงานแรงสั่นสะเทือนทำให้ตึกสั่นไหวและชำรุดเสียหายบางจุด ทางการสั่งระงับรถไฟด่วนและเร่งตรวจสอบความปลอดภัยของโรงงานผลิตเซมิคอนดักเตอร์', NOW() - INTERVAL '2 hours');

-- Event 4: Energy interruption (Oil leakage in Malacca)
INSERT INTO events (id, category, title, latitude, longitude, severity, location_name, affected_area, description, created_at)
VALUES (4, 'energy', 'ท่อส่งก๊าซธรรมชาติใต้ทะเลชำรุดบริเวณช่องแคบมะละกา', 2.5000, 101.5000, 'high', 'ช่องแคบมะละกา, ประเทศมาเลเซีย', 'เส้นทางท่อก๊าซเชื่อมต่อสิงคโปร์-มาเลเซีย และเรือส่งสินค้าหลัก', 'ตรวจพบรอยรั่วและความดันก๊าซธรรมชาติลดลงผิดปกติในท่อส่งหลัก คาดว่าเกิดจากอุบัติเหตุการทอดสมอเรือสินค้าขนาดใหญ่ การส่งมอบพลังงานลดลงชั่วคราวร้อยละ 15 ทางเทคนิคกำลังเตรียมส่งโดรนสำรวจใต้ทะเลเข้าซ่อมแซม', NOW() - INTERVAL '3 hours');

-- Event 5: Economic Event (FED policy changes)
INSERT INTO events (id, category, title, latitude, longitude, severity, location_name, affected_area, description, created_at)
VALUES (5, 'economic', 'ธนาคารกลางสหรัฐฯ (FED) แถลงด่วนคงอัตราดอกเบี้ยและเตือนวิกฤตเงินเฟ้อสะสม', 38.8977, -77.0365, 'medium', 'วอชิงตัน ดี.ซี., ประเทศสหรัฐอเมริกา', 'ตลาดการเงิน พันธบัตร และอัตราแลกเปลี่ยนทั่วโลก', 'ประธานธนาคารกลางสหรัฐฯ แถลงผลการประชุมนโยบายการเงิน มีมติคงอัตราดอกเบี้ยนโยบายอยู่ในระดับสูงเพื่อควบคุมอัตราเงินเฟ้อที่ยังขยับตัวต่อเนื่อง ส่งผลให้ตลาดหุ้นเอเชียและดัชนีดอลลาร์เปิดตัวลดลงชั่วคราว', NOW() - INTERVAL '5 hours');

-- Event 6: Wildfire in forest
INSERT INTO events (id, category, title, latitude, longitude, severity, location_name, affected_area, description, created_at)
VALUES (6, 'wildfire', 'ไฟป่าดอยสะเก็ดเผาไหม้ลุกลามกว่า 500 ไร่ ฝุ่นควันทวีความหนาแน่น', 18.8700, 99.1400, 'high', 'อ.ดอยสะเก็ด, เชียงใหม่, ประเทศไทย', 'ผืนป่าสงวนดอยสะเก็ดและกลุ่มควันปกคลุมพื้นที่อยู่อาศัยฝั่งทิศตะวันออกของเชียงใหม่', 'ไฟป่าลุกลามอย่างรวดเร็วในคืนที่ผ่านมาเนื่องจากเศษใบไม้แห้งสะสม เจ้าหน้าที่ป่าไม้ประสานงานร่วมทหารในพื้นที่เข้าทุบไฟและโปรยสารเคมีดับไฟ แต่ความร้อนและควันหนาแน่นยังขัดขวางการดับไฟเต็มพิกัด', NOW() - INTERVAL '7 hours');


-- News Seed data
INSERT INTO news (event_id, title, source, summary, url, published_at)
VALUES 
(1, 'กระทรวงกลาโหมสั่งยกระดับการป้องกันภัยทางอากาศขั้นสูงสุด', 'อัลจาซีรา', 'กองทัพสั่งปิดน่านฟ้ายุทธศาสตร์รอบพรมแดนทันทีเพื่อความปลอดภัยหลังโดนโจมตี', 'https://aljazeera.com/live-news/1', NOW() - INTERVAL '10 minutes'),
(1, 'ราคาน้ำมันดิบ Brent ทะยานทะลุ $80 รับข่าวสงคราม', 'Bloomberg News', 'ตลาดพลังงานตื่นตัวกังวลเส้นทางลำเลียงน้ำมันในทะเลแดงถูกโจมตี', 'https://bloomberg.com/energy/1', NOW() - INTERVAL '5 minutes'),
(2, 'กระทรวงดิจิทัลฟิลิปปินส์ประสานงานทีมความมั่นคงไซเบอร์พันธมิตรช่วยกู้ระบบ', 'TechCrunch', 'ยันระบบควบคุมไฟฟ้าไม่ได้รับความเสียหายถาวร คาดกลุ่มแฮกเกอร์เรียกค่าไถ่เพื่อกดดันทางการ', 'https://techcrunch.com/cyber/2', NOW() - INTERVAL '40 minutes'),
(3, 'TSMC แถลงยืนยันเตาเผาเซมิคอนดักเตอร์ยังปลอดภัยจากแผ่นดินไหว', 'รอยเตอร์', 'มีพนักงานบางส่วนอพยพตามมาตรการป้องกัน แต่ระบบเครื่องจักรความละเอียดสูงหยุดการทำงานอัตโนมัติชั่วคราวเพื่อตรวจสอบพิกัด', 'https://reuters.com/taiwan/3', NOW() - INTERVAL '1.5 hours');


-- AI Analysis Seed data
INSERT INTO ai_analyses (event_id, summary, root_cause, potential_escalation, risk_analysis, global_impact, regional_impact, sector_impact, confidence_score, score_economic, score_political, score_military, score_energy, score_trade, score_technology, score_environmental, score_social, score_infrastructure)
VALUES 
(1, 'ความขัดแย้งขยายวงกว้างจากการใช้โดรนและขีปนาวุธพิสัยไกลโจมตีเขตที่อยู่อาศัยและจุดพลังงานสำคัญ', 
 'ความขัดแย้งทางประวัติศาสตร์และพันธมิตรทางทหารในภูมิภาคคาบเกี่ยวการชิงดุลอำนาจ', 
 'มีโอกาสร้อยละ 75 ที่กองทัพพันธมิตรตะวันตกจะส่งกองเรือคุ้มกันสินค้าเข้าสู่น่านน้ำทะเลแดงเพิ่มขึ้น', 
 'ความเสี่ยงระดับวิกฤตสูงสุดเนื่องจากเชื่อมต่อกับคลังน้ำมันสำรองของโลกร้อยละ 20', 
 'ซัพพลายเชนการค้าทั่วโลกชะลอตัวเนื่องจากเรือขนส่งต้องอ้อมผ่านแหลมกู๊ดโฮป แอฟริกาใต้', 
 'เกิดการแบ่งขั้วความร่วมมือทางการเมืองระหว่างประเทศและอัตราเงินเฟ้อในตะวันออกกลางพุ่งสูง', 
 'กลุ่มธุรกิจกลาโหมและพลังงานได้รับประโยชน์เชิงกำไรขณะที่กลุ่มขนส่งและการท่องเที่ยวถูกลดระดับความเชื่อมั่น', 
 95, 
 85, 90, 95, 88, 92, 45, 20, 60, 75),

(2, 'การโจมตีระบบไฟฟ้าแบบประสานงานเล็งเป้าหมายเพื่อสร้างความขัดข้องเชิงโครงสร้างพื้นฐาน', 
 'การใช้ช่องโหว่ความปลอดภัย zero-day ในเฟิร์มแวร์อุปกรณ์ควบคุมอัจฉริยะ SCADA', 
 'คาดว่าจะมีการยิงแคมเปญมัลแวร์ลักษณะคล้ายกันไปยังโครงข่ายก๊าซและประปาในเขตประเทศใกล้เคียง', 
 'ระดับความเสี่ยงสูงเนื่องจากระบบพลังงานพึ่งพิงระบบเครือข่ายไอทีเชื่อมโยงข้ามแดน', 
 'กระตุ้นให้เกิดความตระหนักเกี่ยวกับมาตรฐานความปลอดภัยทางไซเบอร์ในกลุ่มอุตสาหกรรมพลังงานแห่งอนาคต', 
 'สิงคโปร์และมาเลเซียเร่งตรวจสอบและบล็อกไอพีแอดเดรสต้องสงสัยจากเครือข่ายภายนอกประเทศ', 
 'ผลกระทบเชิงลบต่อนักลงทุนกลุ่มดิจิทัลโซลูชันและผู้ให้บริการคลาวด์ขณะที่บริการด้าน Cyber security ได้รับความต้องการสูงขึ้น', 
 88, 
 60, 50, 30, 80, 45, 95, 10, 55, 90);


-- Market Impacts Seed data
INSERT INTO market_impacts (event_id, asset, impact, confidence)
VALUES 
(1, 'Oil', 'positive', 95),
(1, 'Gold', 'positive', 90),
(1, 'Bitcoin', 'negative', 75),
(1, 'Defense', 'positive', 92),
(1, 'Airlines', 'negative', 85),
(1, 'Shipping', 'negative', 80),
(2, 'Tech', 'negative', 70),
(2, 'Utilities', 'negative', 85),
(3, 'Tech', 'negative', 90),
(3, 'Gold', 'neutral', 60),
(4, 'Gas', 'positive', 88),
(4, 'Shipping', 'negative', 75),
(5, 'Stocks', 'negative', 85),
(5, 'Gold', 'negative', 70),
(5, 'Bitcoin', 'negative', 80);
