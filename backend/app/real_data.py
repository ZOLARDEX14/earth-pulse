import urllib.request
import urllib.parse
import json
import datetime
import xml.etree.ElementTree as ET
import os
import re
import logging
from . import models, schemas
from .adapters import ADAPTER_REGISTRY

logger = logging.getLogger("EarthPulse.RealData")

# Fetch real-time market prices from Yahoo Finance
def fetch_real_market_prices():
    tickers = {
        "brent": "BZ=F",
        "gold": "GC=F",
        "usdthb": "THB=X",
        "btc": "BTC-USD",
        "gas": "NG=F"
    }
    prices = {}
    for key, ticker in tickers.items():
        url = f"https://query1.finance.yahoo.com/v8/finance/chart/{ticker}?interval=1m&range=1d"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        try:
            with urllib.request.urlopen(req) as response:
                data = json.loads(response.read().decode('utf-8'))
                result = data['chart']['result'][0]
                price = result['meta']['regularMarketPrice']
                prev_close = result['meta']['previousClose']
                change_pct = ((price - prev_close) / prev_close) * 100
                prices[key] = {
                    "val": round(price, 2),
                    "change": f"{'+' if change_pct >= 0 else ''}{change_pct:.2f}%",
                    "up": change_pct >= 0
                }
        except Exception as e:
            print(f"Error fetching price for {ticker}: {e}")
            prices[key] = None
    return prices

# Fetch real PM2.5 / Air Quality for key cities
def fetch_real_air_quality(lat, lon):
    url = f"https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&current=pm2_5"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            pm25 = data.get('current', {}).get('pm2_5', 25)
            return pm25
    except Exception as e:
        print(f"Error fetching air quality: {e}")
        return 25

# Local JSON Cache Path for geocoding
CACHE_FILE = os.path.join(os.path.dirname(__file__), "geocode_cache.json")

def load_geocode_cache():
    if os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading geocode cache: {e}")
    return {}

def save_geocode_cache(cache):
    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(cache, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"Error saving geocode cache: {e}")

GEO_CACHE = load_geocode_cache()

def geocode_location_online(place_name):
    global GEO_CACHE
    if not place_name:
        return None
    
    place_name_clean = place_name.strip()
    if place_name_clean in GEO_CACHE:
        return GEO_CACHE[place_name_clean]
        
    encoded_name = urllib.parse.quote(place_name_clean)
    url = f"https://nominatim.openstreetmap.org/search?q={encoded_name}&format=json&limit=1&accept-language=th"
    req = urllib.request.Request(url, headers={'User-Agent': 'EarthPulse/1.5'})
    
    try:
        # Rate limit Nominatim queries (1 second delay)
        import time
        time.sleep(1.0)
        
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            if data:
                result = data[0]
                lat = float(result.get("lat"))
                lon = float(result.get("lon"))
                thai_name = result.get("display_name", place_name_clean)
                
                parts = [p.strip() for p in thai_name.split(",") if p.strip()]
                if len(parts) > 3:
                    thai_name = f"{parts[0]}, {parts[-1]}"
                else:
                    thai_name = ", ".join(parts)
                
                coords = (lat, lon, thai_name)
                GEO_CACHE[place_name_clean] = coords
                save_geocode_cache(GEO_CACHE)
                return coords
    except Exception as e:
        print(f"Error geocoding {place_name_clean} online: {e}")
    return None

def extract_potential_locations(title, description):
    text = f"{title} {description}"
    candidates = re.findall(r'\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,})*\b', text)
    
    blacklist = {
        "bbc", "cnn", "al", "jazeera", "world", "news", "alert", "report", "breaking", "world news",
        "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
        "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december",
        "president", "minister", "prime", "secretary", "general", "governor", "mayor", "doctor",
        "trump", "biden", "putin", "zelensky", "netanyahu", "macron", "scholz", "sunak", "starmer", "xi", "jinping",
        "nato", "united nations", "european union", "white house", "pentagon", "kremlin", "un", "eu", "us", "uk",
        "parliament", "congress", "senate", "court", "police", "army", "navy", "air force", "military", "forces",
        "strike", "missile", "attack", "border", "conflict", "war", "death", "killed", "injured", "people", "man", "woman",
        "china", "russia", "ukraine", "israel", "gaza", "taiwan", "japan", "usa", "america"
    }
    
    valid_candidates = []
    for c in candidates:
        c_lower = c.lower()
        if c_lower not in blacklist and len(c) > 2:
            if not any(b in c_lower for b in ["bbc", "cnn", "jazeera", "news", "president", "minister"]):
                valid_candidates.append(c)
                
    return sorted(list(set(valid_candidates)), key=len, reverse=True)

# Predefined location coordinates dictionary (expanded)
location_coords = {
    "ukraine": (48.3794, 31.1656, "ประเทศยูเครน"),
    "kyiv": (50.4501, 30.5234, "กรุงเคียฟ, ประเทศยูเครน"),
    "kiev": (50.4501, 30.5234, "กรุงเคียฟ, ประเทศยูเครน"),
    "russia": (55.7558, 37.6173, "ประเทศรัสเซีย"),
    "moscow": (55.7558, 37.6173, "กรุงมอสโก, ประเทศรัสเซีย"),
    "gaza": (31.3547, 34.3088, "ฉนวนกาซา, ประเทศปาเลสไตน์"),
    "rafah": (31.2968, 34.2455, "เมืองราฟาห์, ฉนวนกาซา"),
    "west bank": (32.0261, 35.3027, "เขตเวสต์แบงก์"),
    "israel": (31.0461, 34.8516, "ประเทศอิสราเอล"),
    "tel aviv": (32.0853, 34.7818, "กรุงเทลอาวีฟ, ประเทศอิสราเอล"),
    "jerusalem": (31.7683, 35.2137, "กรุงเยรูซาเล็ม, ประเทศอิสราเอล"),
    "lebanon": (33.8547, 35.8623, "ประเทศเลบานอน"),
    "beirut": (33.8938, 35.5018, "กรุงเบรุต, ประเทศเลบอนอน"),
    "taiwan": (23.6978, 121.5301, "ประเทศไต้หวัน"),
    "taipei": (25.0330, 121.5654, "กรุงไทเป, ประเทศไต้หวัน"),
    "china": (35.8617, 104.1954, "ประเทศจีน"),
    "beijing": (39.9042, 116.4074, "กรุงปักกิ่ง, ประเทศจีน"),
    "shanghai": (31.2304, 121.4737, "นครเซี่ยงไฮ้, ประเทศจีน"),
    "yemen": (15.5527, 48.5164, "ประเทศเยเมน"),
    "sanaa": (15.3694, 44.1910, "กรุงซานา, ประเทศเยเมน"),
    "iran": (32.4279, 53.6880, "ประเทศอิหร่าน"),
    "tehran": (35.6892, 51.3890, "กรุงเตหะราน, ประเทศอิหร่าน"),
    "syria": (34.8021, 38.9968, "ประเทศซีเรีย"),
    "damascus": (33.5138, 36.2765, "กรุงดามัสกัส, ประเทศซีเรีย"),
    "south korea": (35.9078, 127.7669, "ประเทศเกาหลีใต้"),
    "seoul": (37.5665, 126.9780, "กรุงโซล, ประเทศเกาหลีใต้"),
    "north korea": (40.3399, 127.5101, "ประเทศเกาหลีเหนือ"),
    "pyongyang": (39.0392, 125.7625, "กรุงเปียงยาง, ประเทศเกาหลีเหนือ"),
    "korea": (37.5665, 126.9780, "คาบสมุทรเกาหลี"),
    "japan": (36.2048, 138.2529, "ประเทศญี่ปุ่น"),
    "tokyo": (35.6762, 139.6503, "กรุงโตเกียว, ประเทศญี่ปุ่น"),
    "osaka": (34.6937, 135.5023, "นครโอซาก้า, ประเทศญี่ปุ่น"),
    "united states": (37.0902, -95.7129, "สหรัฐอเมริกา"),
    "usa": (37.0902, -95.7129, "สหรัฐอเมริกา"),
    "america": (37.0902, -95.7129, "สหรัฐอเมริกา"),
    "washington": (38.8977, -77.0365, "วอชิงตัน ดี.ซี., สหรัฐอเมริกา"),
    "new york": (40.7128, -74.0060, "นครนิวยอร์ก, สหรัฐอเมริกา"),
    "california": (36.7783, -119.4179, "รัฐแคลิฟอร์เนีย, สหรัฐอเมริกา"),
    "us": (37.0902, -95.7129, "สหรัฐอเมริกา"),
    "u.s.": (37.0902, -95.7129, "สหรัฐอเมริกา"),
    "uk": (55.3781, -3.4360, "สหราชอาณาจักร"),
    "britain": (55.3781, -3.4360, "สหราชอาณาจักร"),
    "london": (51.5074, -0.1278, "กรุงลอนดอน, สหราชอาณาจักร"),
    "germany": (51.1657, 10.4515, "ประเทศเยอรมนี"),
    "berlin": (52.5200, 13.4050, "กรุงเบอร์ลิน, ประเทศเยอรมนี"),
    "munich": (48.1351, 11.5820, "เมืองมิวนิก, ประเทศเยอรมนี"),
    "france": (46.2276, 2.2137, "ประเทศฝรั่งเศส"),
    "paris": (48.8566, 2.3522, "กรุงปารีส, ประเทศฝรั่งเศส"),
    "india": (20.5937, 78.9629, "ประเทศอินเดีย"),
    "delhi": (28.6139, 77.2090, "กรุงนิวเดลี, ประเทศอินเดีย"),
    "mumbai": (19.0760, 72.8777, "เมืองมุมไบ, ประเทศอินเดีย"),
    "australia": (-25.2744, 133.7751, "ประเทศออสเตรเลีย"),
    "sydney": (-33.8688, 151.2093, "นครซิดนีย์, ประเทศออสเตรเลีย"),
    "canberra": (-35.2809, 149.1300, "กรุงแคนเบอร์รา, ประเทศออสเตรเลีย"),
    "canada": (56.1304, -106.3468, "ประเทศแคนาดา"),
    "ottawa": (45.4215, -75.6972, "กรุงออตตาวา, ประเทศแคนาดา"),
    "toronto": (43.6532, -79.3832, "นครโตรอนโต, ประเทศแคนาดา"),
    "brazil": (-14.2350, -51.9253, "ประเทศบราซิล"),
    "brasilia": (-15.7938, -47.8828, "กรุงบราซีเลีย, ประเทศบราซิล"),
    "rio de janeiro": (-22.9068, -43.1729, "นครริโอเดจาเนโร, ประเทศบราซิล"),
    "mexico": (23.6345, -102.5528, "ประเทศเม็กซิโก"),
    "singapore": (1.3521, 103.8198, "ประเทศสิงคโปร์"),
    "vietnam": (14.0583, 108.2772, "ประเทศเวียดนาม"),
    "hanoi": (21.0285, 105.8542, "กรุงฮานอย, ประเทศเวียดนาม"),
    "philippines": (12.8797, 121.7740, "ประเทศฟิลิปปินส์"),
    "manila": (14.5995, 120.9842, "กรุงมะนิลา, ประเทศฟิลิปปินส์"),
    "indonesia": (-0.7893, 113.9213, "ประเทศอินโดนีเซีย"),
    "jakarta": (-6.2088, 106.8456, "กรุงจาการ์ตา, ประเทศอินโดนีเซีย"),
    "thailand": (15.8700, 100.9925, "ประเทศไทย"),
    "bangkok": (13.7563, 100.5018, "กรุงเทพมหานคร, ประเทศไทย"),
    "iraq": (33.2232, 43.6793, "ประเทศอิรัก"),
    "baghdad": (33.3152, 44.3661, "กรุงแบกแดด, ประเทศอิรัก"),
    "turkey": (38.9637, 35.2433, "ประเทศตุรกี"),
    "ankara": (39.9334, 32.8597, "กรุงอังการา, ประเทศตุรกี"),
    "istanbul": (41.0082, 28.9784, "นครอิสตันบูล, ประเทศตุรกี"),
    "sudan": (12.8628, 30.2176, "ประเทศซูดาน"),
    "khartoum": (15.5007, 32.5599, "กรุงคาร์ทูม, ประเทศซูดาน"),
    "venezuela": (6.4238, -66.5897, "ประเทศเวเนซุเอลา"),
    "caracas": (10.4806, -66.9036, "กรุงการากัส, ประเทศเวเนซุเอลา"),
    "saudi arabia": (23.8859, 45.0792, "ประเทศซาอุดีอาระเบีย"),
    "riyadh": (24.7136, 46.6753, "กรุงริยาด, ประเทศซาอุดีอาระเบีย"),
    "egypt": (26.8206, 30.8025, "ประเทศอียิปต์"),
    "cairo": (30.0444, 31.2357, "กรุงไคโร, ประเทศอียิปต์"),
    "south africa": (-30.5595, 22.9375, "ประเทศแอฟริกาใต้"),
    "cape town": (-33.9249, 18.4241, "เมืองเคปทาวน์, ประเทศแอฟริกาใต้"),
    "pakistan": (30.3753, 69.3451, "ประเทศปากีสถาน"),
    "islamabad": (33.6844, 73.0479, "กรุงอิสลามาบัด, ประเทศปากีสถาน"),
    "afghanistan": (33.9391, 67.7100, "ประเทศอัฟกานิสถาน"),
    "kabul": (34.5553, 69.2075, "กรุงคาบูล, ประเทศอัฟกานิสถาน"),
    "greece": (39.0742, 21.8243, "ประเทศกรีซ"),
    "athens": (37.9838, 23.7275, "กรุงเอเธนส์, ประเทศกรีซ"),
    "italy": (41.8719, 12.5674, "ประเทศอิตาลี"),
    "rome": (41.9028, 12.4964, "กรุงโรม, ประเทศอิตาลี"),
    "spain": (40.4637, -3.7492, "ประเทศสเปน"),
    "madrid": (40.4168, -3.7038, "กรุงมาดริด, ประเทศสเปน"),
    "switzerland": (46.8182, 8.2275, "ประเทศสวิตเซอร์แลนด์"),
    "geneva": (46.2044, 6.1432, "เมืองเจนีวา, ประเทศสวิตเซอร์แลนด์"),
    "netherlands": (52.1326, 5.2913, "ประเทศเนเธอร์แลนด์"),
    "amsterdam": (52.3676, 4.9041, "กรุงอัมสเตอร์ดัม, ประเทศเนเธอร์แลนด์"),
    "belgium": (50.5039, 4.4699, "ประเทศเบลเยียม"),
    "brussels": (50.8503, 4.3517, "กรุงบรัสเซลส์, ประเทศเบลเยียม"),
    "poland": (51.9194, 19.1451, "ประเทศโปแลนด์"),
    "warsaw": (52.2297, 21.0122, "กรุงวอร์ซอ, ประเทศโปแลนด์"),
    "sweden": (60.1282, 18.6435, "ประเทศสวีเดน"),
    "stockholm": (59.3293, 18.0686, "กรุงสตอกโฮล์ม, ประเทศสวีเดน"),
    "finland": (61.9241, 25.7482, "ประเทศฟินแลนด์"),
    "helsinki": (60.1699, 24.9384, "กรุงเฮลซิงกิ, ประเทศฟินแลนด์"),
    "norway": (60.4720, 8.4689, "ประเทศนอร์เวย์"),
    "oslo": (59.9139, 10.7522, "กรุงออสโล, ประเทศนอร์เวย์"),
    "kenya": (-1.2921, 36.8219, "ประเทศเคนยา"),
    "nairobi": (-1.2921, 36.8219, "กรุงไนโรบี, ประเทศเคนยา"),
    "red sea": (20.0000, 38.0000, "น่านน้ำทะเลแดง"),
    "suez": (29.9668, 32.5498, "คลองสุเอซ"),
    "panama": (9.0820, -79.6914, "คลองปานามา"),
    "malacca": (2.5000, 101.5000, "ช่องแคบมะละกา")
}

def title_similarity(t1: str, t2: str) -> float:
    w1 = set(w.lower() for w in re.findall(r'\b\w{3,}\b', t1))
    w2 = set(w.lower() for w in re.findall(r'\b\w{3,}\b', t2))
    if not w1 or not w2:
        return 0.0
    return len(w1.intersection(w2)) / len(w1.union(w2))

# Deduplication and aggregation engine
def aggregate_and_deduplicate_events(db, items: list):
    new_events = []
    
    # Load existing events in last 48 hours to merge duplicates
    cutoff_time = datetime.datetime.utcnow() - datetime.timedelta(hours=48)
    active_events = db.query(models.Event).filter(models.Event.created_at >= cutoff_time).all()
    
    for item in items:
        # Geocode location if not resolved (e.g. generic RSS news needing geocode)
        if item["location_name"] == "ภูมิภาคโลก" and "_raw_text_for_geocoding" in item:
            raw_text = item["_raw_text_for_geocoding"]
            raw_text_lower = raw_text.lower()
            matched = False
            
            # 1. Match using offline dictionary first
            for key in sorted(location_coords.keys(), key=len, reverse=True):
                pattern = r'\b' + re.escape(key) + r'\b'
                if re.search(pattern, raw_text_lower):
                    item["latitude"], item["longitude"], item["location_name"] = location_coords[key]
                    matched = True
                    break
            
            # 2. Dynamic geocoding fallback
            if not matched:
                candidates = extract_potential_locations(item["title"], item["description"])
                for candidate in candidates:
                    online_coords = geocode_location_online(candidate)
                    if online_coords:
                        item["latitude"], item["longitude"], item["location_name"] = online_coords
                        matched = True
                        break
                        
            # 3. Fallback to global hubs based on title hash
            if not matched:
                default_hubs = [
                    (51.5074, -0.1278, "ภูมิภาคยุโรป (ลอนดอน)"),
                    (37.0902, -95.7129, "ภูมิภาคอเมริกาเหนือ (สหรัฐฯ)"),
                    (35.6762, 139.6503, "ภูมิภาคเอเชียตะวันออก (โตเกียว)"),
                    (1.3521, 103.8198, "ภูมิภาคเอเชียใต้ (สิงคโปร์)"),
                    (-25.2744, 133.7751, "ภูมิภาคโอเชียเนีย (ออสเตรเลีย)"),
                    (-14.2350, -51.9253, "ภูมิภาคอเมริกาใต้ (บราซิล)"),
                    (30.0444, 31.2357, "ภูมิภาคแอฟริกา (ไคโร)"),
                    (24.7136, 46.6753, "ภูมิภาคตะวันออกกลาง (ริยาด)")
                ]
                hub_idx = sum(ord(c) for c in item["title"]) % len(default_hubs)
                lat, lon, place_name = default_hubs[hub_idx]
                import random
                item["latitude"] = lat + random.uniform(-0.15, 0.15)
                item["longitude"] = lon + random.uniform(-0.15, 0.15)
                item["location_name"] = place_name

        # Deduplication matching check
        matching_event = None
        for e in active_events + new_events:
            # Criteria: same category, distance <= 2.5 degrees (approx 270km), time diff <= 36 hours, token overlap >= 0.18
            dist_lat = abs(e.latitude - item["latitude"])
            dist_lon = abs(e.longitude - item["longitude"])
            if dist_lon > 180:
                dist_lon = 360 - dist_lon
                
            time_diff = abs((e.created_at - item["published_at"]).total_seconds())
            
            if (e.category == item["category"] and 
                dist_lat <= 2.5 and dist_lon <= 2.5 and 
                time_diff <= 129600 and 
                title_similarity(e.title, item["title"]) >= 0.18):
                matching_event = e
                break
                
        if matching_event:
            # Event already exists! Merge news report.
            news_exists = db.query(models.News).filter(
                models.News.event_id == matching_event.id,
                models.News.title == item["title"]
            ).first()
            
            if not news_exists and matching_event.news_items:
                news_exists = any(n.title == item["title"] for n in matching_event.news_items)
                
            if not news_exists:
                new_news = models.News(
                    event_id=matching_event.id,
                    title=item["title"],
                    source=item["source"],
                    summary=item["description"],
                    url=item["url"],
                    published_at=item["published_at"]
                )
                db.add(new_news)
                
                if matching_event.id:
                    matching_event.news_items.append(new_news)
                
                # Recalculate confidence score
                num_sources = len(matching_event.news_items) + 1
                new_score = 75
                if num_sources == 2:
                    new_score = 88
                elif num_sources >= 3:
                    new_score = 98
                    
                if matching_event.ai_analysis:
                    matching_event.ai_analysis.confidence_score = new_score
                    
                    # Update summary prefix with aggregated sources list
                    sources_list = list(set([n.source for n in matching_event.news_items] + [item["source"]]))
                    sources_str = ", ".join(sources_list)
                    prefix = f"[รายงานรวมจาก {len(sources_list)} แหล่ง: {sources_str}] "
                    
                    clean_summary = re.sub(r'^\[รายงานรวมจาก.*?\]\s*', '', matching_event.ai_analysis.summary)
                    matching_event.ai_analysis.summary = prefix + clean_summary
                
                # Keep highest severity
                sev_hierarchy = {"low": 1, "medium": 2, "high": 3, "critical": 4}
                curr_sev = sev_hierarchy.get(matching_event.severity, 2)
                item_sev = sev_hierarchy.get(item["severity"], 2)
                if item_sev > curr_sev:
                    matching_event.severity = item["severity"]
                    
                db.commit()
                logger.info(f"Deduplicated event '{item['title']}' -> Merged into Event ID {matching_event.id} ({num_sources} sources)")
        else:
            # Create new event
            event = models.Event(
                category=item["category"],
                title=item["title"],
                latitude=item["latitude"],
                longitude=item["longitude"],
                severity=item["severity"],
                location_name=item["location_name"],
                affected_area=item["affected_area"],
                description=item["description"],
                created_at=item["published_at"]
            )
            db.add(event)
            db.commit()
            db.refresh(event)
            
            # News
            db_news = models.News(
                event_id=event.id,
                title=item["title"],
                source=item["source"],
                summary=item["description"],
                url=item["url"],
                published_at=item["published_at"]
            )
            db.add(db_news)
            
            # AI Analysis (base confidence = 75)
            category_thai = {
                "war": "สงครามและความตึงเครียดทางทหาร",
                "disaster": "ภัยพิบัติทางธรรมชาติ",
                "earthquake": "แผ่นดินไหวภัยพิบัติ",
                "wildfire": "ไฟป่ารุนแรง",
                "flood": "น้ำท่วมฉับพลัน",
                "hurricane": "พายุหมุนและไต้ฝุ่น",
                "volcano": "ภูเขาไฟปะทุ",
                "weather": "สภาพอากาศสุดขั้ว",
                "terrorism": "การก่อการร้ายทางความมั่นคง",
                "cyber": "ภัยคุกคามทางไซเบอร์",
                "economic": "ความผันผวนทางเศรษฐกิจและการเงิน",
                "maritime": "อุบัติภัยทางทะเลและการเดินเรือ",
                "aviation": "อุบัติภัยทางอากาศและการบิน",
                "disease": "การแพร่ระบาดของโรค",
                "politics": "การเมืองและการทูตระหว่างประเทศ",
                "infrastructure": "วิกฤตโครงสร้างพื้นฐานและไฟฟ้าดับ",
                "space": "สภาพอากาศอวกาศและดาวเทียม"
            }.get(item["category"], "เหตุความมั่นคงสากล")
            
            db_analysis = models.AIAnalysis(
                event_id=event.id,
                summary=f"รายงานข่าวกรองแรกรับทางด้าน {category_thai} ณ {item['location_name']}",
                root_cause="สืบเนื่องจากความผันผวนเชิงโครงสร้าง ความตึงเครียดทางยุทธศาสตร์ หรือภัยธรรมชาติสะสม",
                potential_escalation="อยู่ระหว่างประเมินสถานการณ์อย่างใกล้ชิด คาดมีโอกาสลุกลามระดับปานกลางร้อยละ 50 ในสัปดาห์นี้",
                risk_analysis=f"กระทบความปลอดภัยและห่วงโซ่อุปทานระดับภูมิภาคของ {item['location_name']}",
                global_impact="สร้างความกังวลชั่วคราวแก่ดัชนีโภคภัณฑ์และการขนส่งสินค้าในตลาดโลก",
                regional_impact="ประเทศในภูมิภาคยกระดับการควบคุมเพื่อลดความเสียหายร่วมกัน",
                sector_impact="ภาคธุรกิจพลังงาน เทคโนโลยี การบิน และประกันภัย เฝ้าระวังความผันผวนระยะสั้น",
                confidence_score=75,
                score_economic=60 if item["category"] == "economic" else 30,
                score_political=70 if item["category"] in ["war", "politics"] else 20,
                score_military=85 if item["category"] in ["war", "terrorism"] else 10,
                score_energy=75 if item["category"] in ["energy", "infrastructure"] else 20,
                score_trade=75 if item["category"] in ["trade", "maritime"] else 30,
                score_technology=85 if item["category"] == "cyber" else 15,
                score_environmental=90 if item["category"] in ["disaster", "earthquake", "wildfire", "flood", "hurricane", "volcano", "weather"] else 10,
                score_social=50,
                score_infrastructure=80 if item["category"] in ["infrastructure", "aviation", "maritime", "space"] else 30
            )
            db.add(db_analysis)
            
            # Market Impact
            asset_map = {
                "war": "Oil",
                "cyber": "Tech",
                "economic": "Stocks",
                "trade": "Shipping",
                "energy": "Oil",
                "maritime": "Shipping",
                "aviation": "Airlines",
                "disaster": "Gold",
                "earthquake": "Gold",
                "volcano": "Gold",
                "hurricane": "Shipping"
            }
            asset = asset_map.get(item["category"], "Bitcoin")
            db_market = models.MarketImpact(
                event_id=event.id,
                asset=asset,
                impact="positive" if item["category"] in ["energy", "economic"] else "negative",
                confidence=80
            )
            db.add(db_market)
            db.commit()
            
            new_events.append(event)
            logger.info(f"Aggregated event created: '{item['title']}' at {item['location_name']} (Source: {item['source']})")
            
    return new_events

# Main trigger to fetch all real world data (Plugin-based architecture)
def fetch_all_real_data(db):
    standardized_items = []
    
    # 1. Fetch raw data from all registered adapters
    for adapter in ADAPTER_REGISTRY:
        try:
            logger.info(f"Running adapter source: {adapter.get_source_name()}")
            raw_items = adapter.fetch_raw_data()
            logger.info(f"Source {adapter.get_source_name()} fetched {len(raw_items)} raw records.")
            for item in raw_items:
                standard = adapter.parse_to_standard(item)
                if standard:
                    standardized_items.append(standard)
        except Exception as e:
            logger.error(f"Error executing adapter {adapter.get_source_name()}: {e}")
            
    # 2. Run deduplication and aggregation on database
    new_events = aggregate_and_deduplicate_events(db, standardized_items)
    logger.info(f"Multi-Source Intel Aggregation complete. Synced {len(new_events)} unique aggregated events.")
    return new_events
