import abc
import os
import re
import time
import json
import logging
import datetime
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from typing import List, Dict, Any, Optional

logger = logging.getLogger("EarthPulse.Adapters")

CACHE_DIR = os.path.join(os.path.dirname(__file__), "cache")
os.makedirs(CACHE_DIR, exist_ok=True)

# Helper function to fetch URL with retry and caching
def fetch_url_with_retry_and_cache(url: str, cache_name: str, ttl_seconds: int = 300, max_retries: int = 3) -> Optional[bytes]:
    cache_path = os.path.join(CACHE_DIR, cache_name)
    
    # 1. Check if cache exists and is fresh
    if os.path.exists(cache_path):
        mtime = os.path.getmtime(cache_path)
        if time.time() - mtime < ttl_seconds:
            logger.info(f"Loading from cache (fresh): {cache_name}")
            try:
                with open(cache_path, "rb") as f:
                    return f.read()
            except Exception as e:
                logger.error(f"Error reading cache {cache_name}: {e}")

    # 2. Fetch from network with retries
    req = urllib.request.Request(url, headers={'User-Agent': 'EarthPulseIntelAggregator/1.5 (Windows; U; Windows NT 10.0; th-TH)'})
    
    for attempt in range(1, max_retries + 1):
        try:
            logger.info(f"Fetching {url} (Attempt {attempt}/{max_retries})")
            with urllib.request.urlopen(req, timeout=10) as response:
                content = response.read()
                
                # Write to cache
                try:
                    with open(cache_path, "wb") as f:
                        f.write(content)
                except Exception as ce:
                    logger.error(f"Failed to write cache {cache_name}: {ce}")
                    
                return content
        except Exception as e:
            logger.warn(f"Error fetching {url} on attempt {attempt}: {e}")
            if attempt < max_retries:
                # Exponential backoff
                time.sleep(attempt * 1.5)
            else:
                logger.error(f"Failed to fetch {url} after {max_retries} attempts.")

    # 3. Fallback to expired cache if network fails
    if os.path.exists(cache_path):
        logger.warn(f"Network failed. Falling back to expired cache for {cache_name}")
        try:
            with open(cache_path, "rb") as f:
                return f.read()
        except Exception as e:
            logger.error(f"Error reading expired cache {cache_name}: {e}")
            
    return None

class BaseIntelligenceAdapter(abc.ABC):
    @abc.abstractmethod
    def get_source_name(self) -> str:
        """Return the name of the intelligence source."""
        pass

    @abc.abstractmethod
    def fetch_raw_data(self) -> List[Dict[str, Any]]:
        """Fetch raw items from the source."""
        pass

    @abc.abstractmethod
    def parse_to_standard(self, raw_item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Parse raw item to standard dictionary. Return None if not matching criteria."""
        pass


# 1. USGS Earthquake Adapter
class USGSEarthquakeAdapter(BaseIntelligenceAdapter):
    def get_source_name(self) -> str:
        return "USGS Earthquakes"

    def fetch_raw_data(self) -> List[Dict[str, Any]]:
        url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson"
        content = fetch_url_with_retry_and_cache(url, "usgs_earthquakes.json", ttl_seconds=120)
        if not content:
            return []
        try:
            data = json.loads(content.decode('utf-8'))
            return data.get('features', [])
        except Exception as e:
            logger.error(f"Error decoding USGS JSON: {e}")
            return []

    def parse_to_standard(self, raw_item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        props = raw_item.get('properties', {})
        geom = raw_item.get('geometry', {})
        coords = geom.get('coordinates', [])
        if len(coords) < 2:
            return None
            
        lon, lat = coords[0], coords[1]
        mag = props.get('mag', 0)
        place = props.get('place', 'ไม่ทราบพิกัด')
        
        severity = "low"
        if mag >= 6.5:
            severity = "critical"
        elif mag >= 5.5:
            severity = "high"
        elif mag >= 4.8:
            severity = "medium"

        published_at = datetime.datetime.utcnow()
        if props.get('time'):
            published_at = datetime.datetime.utcfromtimestamp(props.get('time') / 1000.0)

        return {
            "category": "earthquake",
            "title": f"แผ่นดินไหวขนาด {mag} ริกเตอร์ บริเวณ {place}",
            "description": f"เกิดเหตุแผ่นดินไหวระดับความลึก {coords[2] if len(coords) > 2 else 10} กม. ตรวจวัดความแรงได้ {mag} ริกเตอร์ในเขตภูมิภาค",
            "latitude": lat,
            "longitude": lon,
            "location_name": place,
            "severity": severity,
            "url": props.get('url', 'https://earthquake.usgs.gov'),
            "published_at": published_at,
            "source": self.get_source_name(),
            "affected_area": f"ครอบคลุมอาณาเขตรัศมีประมาณ {int(mag*10)} กิโลเมตรจากจุดศูนย์กลาง",
            "meta": {"mag": mag, "depth": coords[2] if len(coords) > 2 else 10}
        }


# 2. GDACS Natural Disaster Adapter
class GdacsAdapter(BaseIntelligenceAdapter):
    def get_source_name(self) -> str:
        return "GDACS Alert Feed"

    def fetch_raw_data(self) -> List[Dict[str, Any]]:
        url = "https://www.gdacs.org/xml/rss.xml"
        content = fetch_url_with_retry_and_cache(url, "gdacs_disasters.xml", ttl_seconds=180)
        if not content:
            return []
        try:
            root = ET.fromstring(content)
            channel = root.find('channel')
            if channel is None:
                return []
            return channel.findall('item')
        except Exception as e:
            logger.error(f"Error parsing GDACS XML: {e}")
            return []

    def parse_to_standard(self, raw_item: ET.Element) -> Optional[Dict[str, Any]]:
        title = raw_item.find('title').text if raw_item.find('title') is not None else 'ภัยพิบัติเตือนภัยสากล'
        description = raw_item.find('description').text if raw_item.find('description') is not None else ''
        link = raw_item.find('link').text if raw_item.find('link') is not None else 'https://www.gdacs.org'
        
        lat_elem = raw_item.find('{http://www.w3.org/2003/01/geo/wgs84_pos#}lat')
        lon_elem = raw_item.find('{http://www.w3.org/2003/01/geo/wgs84_pos#}long')
        event_type_elem = raw_item.find('{http://www.gdacs.org/schema/2.0/}eventtype')
        severity_elem = raw_item.find('{http://www.gdacs.org/schema/2.0/}severity')
        
        if lat_elem is None or lon_elem is None:
            return None
            
        lat = float(lat_elem.text)
        lon = float(lon_elem.text)
        
        gdacs_type = event_type_elem.text if event_type_elem is not None else ''
        category_map = {
            'EQ': 'earthquake',
            'TC': 'hurricane', # Maps to Hurricanes & Typhoons
            'FL': 'flood',
            'VO': 'volcano',   # Maps to Volcanic Activity
            'WF': 'wildfire'
        }
        category = category_map.get(gdacs_type, 'disaster')
        
        gdacs_severity = severity_elem.text if severity_elem is not None else 'Green'
        severity_map = {
            'Green': 'low',
            'Orange': 'high',
            'Red': 'critical'
        }
        severity = severity_map.get(gdacs_severity, 'medium')

        pub_date_str = raw_item.find('pubDate').text if raw_item.find('pubDate') is not None else None
        published_at = datetime.datetime.utcnow()
        if pub_date_str:
            try:
                import email.utils
                dt = email.utils.parsedate_to_datetime(pub_date_str)
                if dt.tzinfo is not None:
                    dt = dt.astimezone(datetime.timezone.utc).replace(tzinfo=None)
                published_at = dt
            except Exception as pe:
                logger.error(f"Error parsing GDACS date '{pub_date_str}': {pe}")

        return {
            "category": category,
            "title": title,
            "description": description,
            "latitude": lat,
            "longitude": lon,
            "location_name": title.split("in")[-1].strip() if "in" in title else "พิกัดเฝ้าระวังภัยพิบัติ",
            "severity": severity,
            "url": link,
            "published_at": published_at,
            "source": self.get_source_name(),
            "affected_area": "ประเมินขอบเขตรอบภูมิภาคตรวจวัดความสำคัญด้านมนุษยธรรม"
        }


# 3. Generic RSS News Adapter (instantiated for BBC, CNN, Al Jazeera, etc.)
class RssNewsAdapter(BaseIntelligenceAdapter):
    def __init__(self, feed_url: str, source_name: str):
        self.feed_url = feed_url
        self.source_name = source_name
        # Sanitize cache filename
        self.cache_name = "feed_" + re.sub(r'[^a-zA-Z0-9_]', '_', source_name).lower() + ".xml"

    def get_source_name(self) -> str:
        return self.source_name

    def fetch_raw_data(self) -> List[Dict[str, Any]]:
        content = fetch_url_with_retry_and_cache(self.feed_url, self.cache_name, ttl_seconds=300)
        if not content:
            return []
        try:
            root = ET.fromstring(content)
            channel = root.find('channel')
            if channel is None:
                return []
            return channel.findall('item')
        except Exception as e:
            logger.error(f"Error parsing RSS {self.source_name} XML: {e}")
            return []

    def parse_to_standard(self, raw_item: ET.Element) -> Optional[Dict[str, Any]]:
        title = raw_item.find('title').text if raw_item.find('title') is not None else ''
        description = raw_item.find('description').text if raw_item.find('description') is not None else ''
        link = raw_item.find('link').text if raw_item.find('link') is not None else ''
        pub_date_str = raw_item.find('pubDate').text if raw_item.find('pubDate') is not None else None
        
        # Categorize by keyword scanning (supporting 17 requested categories)
        category = self._categorize(title, description)
        if not category:
            return None

        # Determine severity
        severity = "medium"
        critical_keywords = ["critical", "emergency", "crisis", "outbreak", "death toll", "casualties", "tsunami", "nuclear", "war declared", "hacked major", "blackout city"]
        high_keywords = ["heavy damage", "warned", "threatens", "clash", "alert", "killed", "injured", "outage"]
        
        title_desc = f"{title} {description}".lower()
        if any(k in title_desc for k in critical_keywords):
            severity = "critical"
        elif any(k in title_desc for k in high_keywords):
            severity = "high"
        elif "minor" in title_desc or "low risk" in title_desc:
            severity = "low"

        # Default coordinates and location name
        lat, lon = 13.7563, 100.5018
        location_name = "ภูมิภาคโลก"
        
        published_at = datetime.datetime.utcnow()
        if pub_date_str:
            try:
                import email.utils
                dt = email.utils.parsedate_to_datetime(pub_date_str)
                if dt.tzinfo is not None:
                    dt = dt.astimezone(datetime.timezone.utc).replace(tzinfo=None)
                published_at = dt
            except Exception as pe:
                logger.error(f"Error parsing pubDate '{pub_date_str}': {pe}")

        return {
            "category": category,
            "title": title,
            "description": description,
            "latitude": lat,
            "longitude": lon,
            "location_name": location_name,
            "severity": severity,
            "url": link,
            "published_at": published_at,
            "source": self.get_source_name(),
            "affected_area": f"สืบทราบพิกัดพื้นที่อ้างอิงจากบทวิเคราะห์ข่าวสารสากล",
            "_raw_text_for_geocoding": f"{title} {description}" # Internal marker for geocoding pipeline
        }

    def _categorize(self, title: str, description: str) -> Optional[str]:
        title_desc = f"{title} {description}".lower()
        
        # Keyword mapping lists matching the 17 category keywords
        keywords = {
            "war": ["military", "clash", "forces", "strike", "missile", "soldier", "army", "combat", "war", "attack", "defense", "shelling", "troop", "bomb", "troops", "invasion"],
            "disaster": ["natural disaster", "landslide", "avalanche", "drought", "mudslide", "famine"],
            "earthquake": ["earthquake", "quake", "tremor", "seismic", "aftershock"],
            "wildfire": ["wildfire", "bushfire", "forest fire", "fires raging"],
            "flood": ["flood", "flooding", "inundation", "deluge", "submerged"],
            "hurricane": ["hurricane", "typhoon", "cyclone", "tropical storm", "monsoon"],
            "volcano": ["volcano", "eruption", "lava", "volcanic", "ash plume"],
            "weather": ["weather alert", "blizzard", "heavy rain", "tornado", "meteorological", "heatwave", "extreme heat"],
            "terrorism": ["terrorism", "terrorist", "bomb blast", "hostage", "hijack", "suicide bomber", "terror attack", "isis", "al-qaeda"],
            "cyber": ["cyber", "hack", "ransomware", "malware", "ddos", "data breach", "hacker", "cybersecurity", "spyware", "zero-day"],
            "economic": ["inflation", "interest rate", "fed", "stocks", "market", "recession", "economic", "finance", "treasury", "tariff", "trade war", "bank collapse", "fiscal"],
            "maritime": ["shipwreck", "sinking vessel", "cargo leak", "oil spill", "collision sea", "maritime", "freighter", "ship collision", "cargo ship"],
            "aviation": ["plane crash", "aviation", "helicopter crash", "flight emergency", "mid-air", "airplane accident", "runway collision"],
            "disease": ["outbreak", "epidemic", "pandemic", "virus", "infection", "bird flu", "cholera", "measles", "disease", "quarantine", "covid", "ebola"],
            "politics": ["politics", "diplomacy", "summit", "treaty", "election", "vote", "minister", "president", "sanctions", "government", "bilateral", "diplomatic"],
            "infrastructure": ["power outage", "grid failure", "blackout", "water supply disruption", "bridge collapse", "infrastructure", "pipeline explosion", "train derailment"],
            "space": ["solar flare", "geomagnetic storm", "satellite", "space debris", "rocket launch", "asteroid", "cosmos", "solar storm"]
        }

        for cat, keys in keywords.items():
            if any(k in title_desc for k in keys):
                return cat
                
        return None


# 4. NewsApiMockAdapter (for custom JSON APIs and plugin capability testing)
class NewsApiMockAdapter(BaseIntelligenceAdapter):
    def get_source_name(self) -> str:
        return "Global Intelligence JSON API (Mock)"

    def fetch_raw_data(self) -> List[Dict[str, Any]]:
        # Simulated JSON response with some of the new categories (space, disease, terrorism, weather, infrastructure)
        # In a real adapter, this would use fetch_url_with_retry_and_cache on a live endpoint.
        simulated_response = [
            {
                "id": "mock_api_001",
                "category": "space",
                "headline": " geomagnetic storm class X9 solar flare disrupts satellite GPS grids",
                "details": "A massive class X9 solar flare was ejected from active solar region. Seismologists and space weather monitors warn of geomagnetic storms affecting low-Earth orbit satellites, satellite communications, and power grids.",
                "coords": {"lat": 64.1265, "lon": -21.8174}, # Reykjavik, Iceland (Aurorazone)
                "place": "กรุงเรคยาวิก, ประเทศไอซ์แลนด์",
                "severity_level": "critical",
                "info_url": "https://www.swpc.noaa.gov",
                "pub_time": datetime.datetime.utcnow().isoformat()
            },
            {
                "id": "mock_api_002",
                "category": "disease",
                "headline": "Ebola virus disease outbreak reported in Western Congo region",
                "details": "World Health Organization declares emergency response as 12 cases of Ebola virus disease are confirmed in rural Congo. Healthcare teams are setting up quarantines and tracking vectors.",
                "coords": {"lat": -0.2280, "lon": 15.8277}, # Congo
                "place": "สาธารณรัฐคองโก",
                "severity_level": "high",
                "info_url": "https://www.who.int",
                "pub_time": (datetime.datetime.utcnow() - datetime.timedelta(hours=2)).isoformat()
            },
            {
                "id": "mock_api_003",
                "category": "terrorism",
                "headline": "Terrorist attack inside government complex in Mogadishu",
                "details": "Armed militants detonated a suicide bomb car and entered a administrative facility in Mogadishu. Security forces are currently engaged in a gun battle. Heavy casualties reported.",
                "coords": {"lat": 2.0469, "lon": 45.3182}, # Mogadishu, Somalia
                "place": "กรุงโมกาดิชู, ประเทศโซมาเลีย",
                "severity_level": "critical",
                "info_url": "https://www.reuters.com",
                "pub_time": (datetime.datetime.utcnow() - datetime.timedelta(hours=4)).isoformat()
            },
            {
                "id": "mock_api_004",
                "category": "weather",
                "headline": "Extreme Heatwave alert triggers red alarms in New Delhi",
                "details": "Temperatures hit 47.5 degrees Celsius in India capital region. Authorities declare emergency health measures, advising citizens to remain indoors. Electricity demand shoots up causing transformer blowns.",
                "coords": {"lat": 28.6139, "lon": 77.2090}, # New Delhi, India
                "place": "กรุงนิวเดลี, ประเทศอินเดีย",
                "severity_level": "high",
                "info_url": "https://mausam.imd.gov.in",
                "pub_time": (datetime.datetime.utcnow() - datetime.timedelta(hours=5)).isoformat()
            },
            {
                "id": "mock_api_005",
                "category": "infrastructure",
                "headline": "Massive train derailment and chemical spill in Ohio",
                "details": "A freight train carrying vinyl chloride derailed in Ohio, causing a toxic fire. Emergency teams ordered evacuations for residents within a 2-mile radius to mitigate dangerous chemical exposure.",
                "coords": {"lat": 40.8306, "lon": -80.5292}, # East Palestine, Ohio, USA
                "place": "รัฐโอไฮโอ, ประเทศสหรัฐอเมริกา",
                "severity_level": "critical",
                "info_url": "https://www.epa.gov",
                "pub_time": (datetime.datetime.utcnow() - datetime.timedelta(hours=6)).isoformat()
            }
        ]
        return simulated_response

    def parse_to_standard(self, raw_item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        pub_time = datetime.datetime.utcnow()
        if raw_item.get("pub_time"):
            try:
                pub_time = datetime.datetime.fromisoformat(raw_item.get("pub_time"))
            except:
                pass
                
        return {
            "category": raw_item.get("category", "disaster"),
            "title": raw_item.get("headline", ""),
            "description": raw_item.get("details", ""),
            "latitude": raw_item.get("coords", {}).get("lat", 0.0),
            "longitude": raw_item.get("coords", {}).get("lon", 0.0),
            "location_name": raw_item.get("place", "ไม่ทราบพิกัด"),
            "severity": raw_item.get("severity_level", "medium"),
            "url": raw_item.get("info_url", "https://www.reuters.com"),
            "published_at": pub_time,
            "source": self.get_source_name(),
            "affected_area": f"ขอบเขตการเตือนภัยโดยสำนักงานประเมินความเสี่ยง"
        }


# ADAPTER REGISTRY for the plugin architecture
ADAPTER_REGISTRY: List[BaseIntelligenceAdapter] = [
    USGSEarthquakeAdapter(),
    GdacsAdapter(),
    RssNewsAdapter("http://feeds.bbci.co.uk/news/world/rss.xml", "BBC World News"),
    RssNewsAdapter("http://rss.cnn.com/rss/edition_world.rss", "CNN World News"),
    RssNewsAdapter("https://www.aljazeera.com/xml/rss/all.xml", "Al Jazeera News"),
    NewsApiMockAdapter() # Shows ease of adding custom API source plugins
]
