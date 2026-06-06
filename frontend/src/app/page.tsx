"use client";

import React, { useEffect, useState, useRef } from "react";
import { WorldEvent, MapLayerState, MapMode, GlobalStatus, MarketImpact } from "../types";
import DisasterMap from "../components/DisasterMap";
import DetailModal from "../components/DetailModal";
import { 
  Globe, Radio, Shield, Settings, Maximize, Search, Link as LinkIcon, 
  Play, Video, Newspaper, Cpu, AlertTriangle, Compass, HelpCircle,
  Plus, Minus, Home, RotateCw, TrendingUp, AlertOctagon, Terminal,
  X, ExternalLink
} from "lucide-react";

// Client-side fallback seed data for World Pulse
const SEED_EVENTS: WorldEvent[] = [
  {
    id: 1,
    category: "war",
    title: "ความตึงเครียดทางทหารและขีปนาวุธโจมตีในตะวันออกกลางทวีความรุนแรง",
    latitude: 32.0853,
    longitude: 34.7818,
    severity: "critical",
    location_name: "กรุงเทลอาวีฟ, ประเทศอิสราเอล",
    affected_area: "เขตแดนตะวันออกกลาง คาบสมุทรอาหรับ และเส้นทางเดินเรือทะเลแดง",
    description: "เกิดการสู้รบและโจมตีด้วยขีปนาวุธบริเวณพรมแดนหลายจุด ส่งผลให้หลายประเทศยกระดับเตือนภัยสูงสุดและเกิดความตึงเครียดทางทหารในพื้นที่น่านน้ำสำคัญ สายการบินสั่งยกเลิกเที่ยวบินผ่านน่านฟ้าทั้งหมด",
    created_at: new Date(Date.now() - 900000).toISOString(),
    news_items: [
      {
        id: 101,
        event_id: 1,
        title: "กระทรวงกลาโหมสั่งยกระดับการป้องกันภัยทางอากาศขั้นสูงสุด",
        source: "อัลจาซีรา",
        summary: "กองทัพสั่งปิดน่านฟ้ายุทธศาสตร์รอบพรมแดนทันทีเพื่อความปลอดภัยหลังโดนโจมตี",
        url: "https://aljazeera.com",
        published_at: new Date(Date.now() - 600000).toISOString()
      },
      {
        id: 102,
        event_id: 1,
        title: "ราคาน้ำมันดิบ Brent ทะยานทะลุ $80 รับข่าวสงคราม",
        source: "Bloomberg News",
        summary: "ตลาดพลังงานตื่นตัวกังวลเส้นทางลำเลียงน้ำมันในทะเลแดงถูกโจมตี",
        url: "https://bloomberg.com",
        published_at: new Date(Date.now() - 300000).toISOString()
      }
    ],
    ai_analysis: {
      summary: "ความขัดแย้งขยายวงกว้างจากการใช้โดรนและขีปนาวุธพิสัยไกลโจมตีเขตที่อยู่อาศัยและจุดพลังงานสำคัญ",
      root_cause: "ความขัดแย้งทางประวัติศาสตร์และพันธมิตรทางทหารในภูมิภาคคาบเกี่ยวการชิงดุลอำนาจ",
      potential_escalation: "มีโอกาสร้อยละ 75 ที่กองทัพพันธมิตรตะวันตกจะส่งกองเรือคุ้มกันสินค้าเข้าสู่น่านน้ำทะเลแดงเพิ่มขึ้น",
      risk_analysis: "ความเสี่ยงระดับวิกฤตสูงสุดเนื่องจากเชื่อมต่อกับคลังน้ำมันสำรองของโลกร้อยละ 20",
      global_impact: "ซัพพลายเชนการค้าทั่วโลกชะลอตัวเนื่องจากเรือขนส่งต้องอ้อมผ่านแหลมกู๊ดโฮป แอฟริกาใต้",
      regional_impact: "เกิดการแบ่งขั้วความร่วมมือทางการเมืองระหว่างประเทศและอัตราเงินเฟ้อในตะวันออกกลางพุ่งสูง",
      sector_impact: "กลุ่มธุรกิจกลาโหมและพลังงานได้รับประโยชน์เชิงกำไรขณะที่กลุ่มขนส่งและการท่องเที่ยวถูกลดระดับความเชื่อมั่น",
      confidence_score: 95,
      score_economic: 85,
      score_political: 90,
      score_military: 95,
      score_energy: 88,
      score_trade: 92,
      score_technology: 45,
      score_environmental: 20,
      score_social: 60,
      score_infrastructure: 75
    },
    market_impacts: [
      { asset: "Oil", impact: "positive", confidence: 95 },
      { asset: "Gold", impact: "positive", confidence: 90 },
      { asset: "Bitcoin", impact: "negative", confidence: 75 },
      { asset: "Defense", impact: "positive", confidence: 92 },
      { asset: "Airlines", impact: "negative", confidence: 85 },
      { asset: "Shipping", impact: "negative", confidence: 80 }
    ]
  },
  {
    id: 2,
    category: "cyber",
    title: "การโจมตีทางไซเบอร์แบบแรนซัมแวร์ในโครงข่ายระบบจำหน่ายไฟฟ้าอาเซียน",
    latitude: 14.5995,
    longitude: 120.9842,
    severity: "high",
    location_name: "กรุงมะนิลา, ประเทศฟิลิปปินส์",
    affected_area: "ระบบควบคุมพลังงานไฟฟ้าภูมิภาคเอเชียตะวันออกเฉียงใต้",
    description: "กลุ่มแฮกเกอร์ไม่ทราบฝ่ายยิงมัลแวร์โจมตีระบบ SCADA ของโรงไฟฟ้าหลัก ส่งผลกระทบให้เกิดไฟฟ้าดับชั่วคราวในพื้นที่บางส่วน และระบบจ่ายกำลังไฟฟ้าขัดข้อง กำลังเร่งกู้คืนระบบความปลอดภัยข้อมูล",
    created_at: new Date(Date.now() - 3600000).toISOString(),
    news_items: [
      {
        id: 103,
        event_id: 2,
        title: "กระทรวงดิจิทัลฟิลิปปินส์ประสานงานทีมความมั่นคงไซเบอร์พันธมิตรช่วยกู้ระบบ",
        source: "TechCrunch",
        summary: "ยันระบบควบคุมไฟฟ้าไม่ได้รับความเสียหายถาวร คาดกลุ่มแฮกเกอร์เรียกค่าไถ่เพื่อกดดันทางการ",
        url: "https://techcrunch.com",
        published_at: new Date(Date.now() - 2400000).toISOString()
      }
    ],
    ai_analysis: {
      summary: "การโจมตีระบบไฟฟ้าแบบประสานงานเล็งเป้าหมายเพื่อสร้างความขัดข้องเชิงโครงสร้างพื้นฐาน",
      root_cause: "การใช้ช่องโหว่ความปลอดภัย zero-day ในเฟิร์มแวร์อุปกรณ์ควบคุมอัจฉริยะ SCADA",
      potential_escalation: "คาดว่าจะมีการยิงแคมเปญมัลแวร์ลักษณะคล้ายกันไปยังโครงข่ายก๊าซและประปาในเขตประเทศใกล้เคียง",
      risk_analysis: "ระดับความเสี่ยงสูงเนื่องจากระบบพลังงานพึ่งพิงระบบเครือข่ายไอทีเชื่อมโยงข้ามแดน",
      global_impact: "กระตุ้นให้เกิดความตระหนักเกี่ยวกับมาตรฐานความปลอดภัยทางไซเบอร์ในกลุ่มอุตสาหกรรมพลังงานแห่งอนาคต",
      regional_impact: "สิงคโปร์และมาเลเซียเร่งตรวจสอบและบล็อกไอพีแอดเดรสต้องสงสัยจากเครือข่ายภายนอกประเทศ",
      sector_impact: "ผลกระทบเชิงลบต่อนักลงทุนกลุ่มดิจิทัลโซลูชันและผู้ให้บริการคลาวด์ขณะที่บริการด้าน Cyber security ได้รับความต้องการสูงขึ้น",
      confidence_score: 88,
      score_economic: 60,
      score_political: 50,
      score_military: 30,
      score_energy: 80,
      score_trade: 45,
      score_technology: 95,
      score_environmental: 10,
      score_social: 55,
      score_infrastructure: 90
    },
    market_impacts: [
      { asset: "Tech", impact: "negative", confidence: 70 },
      { asset: "Utilities", impact: "negative", confidence: 85 }
    ]
  },
  {
    id: 3,
    category: "earthquake",
    title: "แผ่นดินไหวรุนแรงขนาด 6.4 ริกเตอร์ บริเวณน่านน้ำไต้หวัน",
    latitude: 23.6978,
    longitude: 121.5301,
    severity: "high",
    location_name: "เมืองฮัวเหลียน, ประเทศไต้หวัน",
    affected_area: "เกาะไต้หวันตอนกลางและจังหวัดใกล้เคียง รวมถึงสั่นสะเทือนถึงฟิลิปปินส์ตอนเหนือ",
    description: "ศูนย์เฝ้าระวังธรณีวิทยาตรวจพบแผ่นดินไหวใต้ทะเลขนาด 6.4 ลึก 12 กิโลเมตร มีรายงานแรงสั่นสะเทือนทำให้ตึกสั่นไหวและชำรุดเสียหายบางจุด ทางการสั่งระงับรถไฟด่วนและเร่งตรวจสอบความปลอดภัยของโรงงานผลิตเซมิคอนดักเตอร์",
    created_at: new Date(Date.now() - 7200000).toISOString(),
    news_items: [
      {
        id: 104,
        event_id: 3,
        title: "TSMC แถลงยืนยันเตาเผาเซมิคอนดักเตอร์ยังปลอดภัยจากแผ่นดินไหว",
        source: "รอยเตอร์",
        summary: "มีพนักงานบางส่วนอพยพตามมาตรการป้องกัน แต่ระบบเครื่องจักรความละเอียดสูงหยุดการทำงานอัตโนมัติชั่วคราวเพื่อตรวจสอบพิกัด",
        url: "https://reuters.com",
        published_at: new Date(Date.now() - 5400000).toISOString()
      }
    ],
    market_impacts: [
      { asset: "Tech", impact: "negative", confidence: 90 },
      { asset: "Gold", impact: "neutral", confidence: 60 }
    ]
  },
  {
    id: 4,
    category: "energy",
    title: "ท่อส่งก๊าซธรรมชาติใต้ทะเลชำรุดบริเวณช่องแคบมะละกา",
    latitude: 2.5000,
    longitude: 101.5000,
    severity: "high",
    location_name: "ช่องแคบมะละกา, ประเทศมาเลเซีย",
    affected_area: "เส้นทางท่อก๊าซเชื่อมต่อสิงคโปร์-มาเลเซีย และเรือส่งสินค้าหลัก",
    description: "ตรวจพบรอยรั่วและความดันก๊าซธรรมชาติลดลงผิดปกติในท่อส่งหลัก คาดว่าเกิดจากอุบัติเหตุการทอดสมอเรือสินค้าขนาดใหญ่ การส่งมอบพลังงานลดลงชั่วคราวร้อยละ 15 ทางเทคนิคกำลังเตรียมส่งโดรนสำรวจใต้ทะเลเข้าซ่อมแซม",
    created_at: new Date(Date.now() - 10800000).toISOString(),
    news_items: [],
    market_impacts: [
      { asset: "Gas", impact: "positive", confidence: 88 },
      { asset: "Shipping", impact: "negative", confidence: 75 }
    ]
  }
];

export default function DashboardPage() {
  const [events, setEvents] = useState<WorldEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState<"live" | "fallback" | "connecting">("connecting");
  const [currentTime, setCurrentTime] = useState("");
  const [activeMode, setActiveMode] = useState<MapMode>("overview");

  // Countdown timer for 2-minute database updates
  const [timeLeft, setTimeLeft] = useState(120);
  const [lastSyncTime, setLastSyncTime] = useState("");
  const [showSourcesModal, setShowSourcesModal] = useState(false);

  // Layers panel search filter
  const [layerSearch, setLayerSearch] = useState("");

  // Map settings
  const [layerState, setLayerState] = useState<MapLayerState>({
    earthquake: true,
    wildfire: true,
    storm: true,
    flood: true,
    volcano: true,
    pm25: true,
    heatwave: true,
    pollution: true,
    conflicts: true,
    militaryBases: false,
    missileLaunches: true,
    pipelines: true,
    shippingRoutes: true,
    flightPaths: false,
    powerGrids: false,
    aqiHeatmap: false,
    tempHeatmap: false,
    satelliteHotspots: false,
    cyberBeams: true
  });

  const [selectedEvent, setSelectedEvent] = useState<WorldEvent | null>(null);
  const [newEventId, setNewEventId] = useState<number | null>(null);

  // Tabs for sub panels
  const [activeNewsTab, setActiveNewsTab] = useState("DDPM");
  const [activeMiddleTab, setActiveMiddleTab] = useState("webcams"); // webcams or livefeed
  const [activeWebcamRegion, setActiveWebcamRegion] = useState("ALL");

  // Live market price indices simulation
  const [prices, setPrices] = useState({
    brent: { val: 78.50, change: "+1.2%", up: true },
    gold: { val: 2350.20, change: "+0.8%", up: true },
    usdthb: { val: 36.42, change: "-0.15%", up: false },
    btc: { val: 67800.00, change: "+2.4%", up: true },
    gas: { val: 2.85, change: "+4.1%", up: true }
  });

  const socketRef = useRef<WebSocket | null>(null);

  // Live clock updater (UTC + 7 Thai local time & UTC display)
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const formatDigit = (n: number) => n < 10 ? `0${n}` : n;
      const days = ["อาทิตย์ (SUN)", "จันทร์ (MON)", "อังคาร (TUE)", "พุธ (WED)", "พฤหัสฯ (THU)", "ศุกร์ (FRI)", "เสาร์ (SAT)"];
      const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
      
      const dayStr = days[d.getDay()];
      const date = formatDigit(d.getDate());
      const month = months[d.getMonth()];
      const year = d.getFullYear() + 543; // Buddhist Era
      const hrs = formatDigit(d.getHours());
      const mins = formatDigit(d.getMinutes());
      const secs = formatDigit(d.getSeconds());

      setCurrentTime(`${dayStr} · ${date} ${month} ${year} · ${hrs}:${mins}:${secs} น.`);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch real market prices from Yahoo Finance
  const fetchMarketPrices = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/markets");
      if (res.ok) {
        const data = await res.json();
        setPrices(data);
      }
    } catch (e) {
      console.warn("Failed to fetch market prices:", e);
    }
  };

  useEffect(() => {
    fetchMarketPrices();
    const timer = setInterval(fetchMarketPrices, 10000); // Fetch real prices every 10 seconds
    return () => clearInterval(timer);
  }, []);


  // Fetch events
  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/events");
      if (!res.ok) throw new Error("Offline");
      const data = await res.json();
      setEvents(data);
      setBackendStatus("live");
      
      const now = new Date();
      const formatDigit = (n: number) => n < 10 ? `0${n}` : n;
      setLastSyncTime(`${formatDigit(now.getHours())}:${formatDigit(now.getMinutes())}:${formatDigit(now.getSeconds())}`);
    } catch (e) {
      console.warn("FastAPI backend offline. Using fallback local mode.");
      setEvents(SEED_EVENTS);
      setBackendStatus("fallback");
      
      const now = new Date();
      const formatDigit = (n: number) => n < 10 ? `0${n}` : n;
      setLastSyncTime(`${formatDigit(now.getHours())}:${formatDigit(now.getMinutes())}:${formatDigit(now.getSeconds())}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Periodic 10-minute sync countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          fetchEvents();
          return 120; // Reset to 2 minutes (120 seconds)
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // WebSocket Connection
  useEffect(() => {
    const connectWS = () => {
      const ws = new WebSocket("ws://localhost:8000/ws/live");
      socketRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const newEvent: WorldEvent = JSON.parse(event.data);
          setEvents(prev => {
            if (prev.some(e => e.id === newEvent.id)) return prev;
            return [newEvent, ...prev];
          });
          setNewEventId(newEvent.id);
          setTimeout(() => setNewEventId(null), 6000);
        } catch (err) {
          console.error("Error processing websocket message:", err);
        }
      };

      ws.onclose = () => {
        setTimeout(connectWS, 5000); // Reconnect
      };
    };

    connectWS();
    return () => socketRef.current?.close();
  }, []);

  const toggleLayer = (name: keyof MapLayerState) => {
    setLayerState(prev => ({ ...prev, [name]: !prev[name] }));
  };

  // 9 Map Modes config
  const mapModes: { key: MapMode; label: string; icon: string }[] = [
    { key: "overview", label: "ภาพรวมโลก", icon: "🌐" },
    { key: "conflict", label: "พื้นที่ขัดแย้ง", icon: "⚔️" },
    { key: "disaster", label: "ภัยพิบัติรุนแรง", icon: "🌊" },
    { key: "energy", label: "ท่อก๊าซ & พลังงาน", icon: "⚡" },
    { key: "trade", label: "เส้นทางขนส่ง", icon: "🚢" },
    { key: "aviation", label: "การบินพลเรือน", icon: "✈️" },
    { key: "economic", label: "เศรษฐกิจโลก", icon: "📊" },
    { key: "cyber", label: "ภัยความมั่นคงไซเบอร์", icon: "👾" },
    { key: "climate", label: "ภูมิอากาศ & มลพิษ", icon: "🌡️" },
  ];

  const layersConfig = [
    { key: "conflicts", label: "พื้นที่สงคราม / ยึดครอง (CONFLICTS)", category: "geopolitical" },
    { key: "missileLaunches", label: "พิกัดยิงขีปนาวุธ (MISSILE TRACK)", category: "geopolitical" },
    { key: "earthquake", label: "ศูนย์กลางแผ่นดินไหว (EARTHQUAKES)", category: "disasters" },
    { key: "wildfire", label: "จุดเสี่ยงไฟป่ารุนแรง (WILDFIRES)", category: "disasters" },
    { key: "storm", label: "เส้นทางพายุหมุน (STORMS)", category: "disasters" },
    { key: "flood", label: "น้ำท่วมฉับพลัน (FLOODS)", category: "disasters" },
    { key: "volcano", label: "ภูเขาไฟปะทุ (VOLCANOES)", category: "disasters" },
    { key: "pm25", label: "ฝุ่นละอองมลพิษ PM2.5 (AQI DUST)", category: "disasters" },
    { key: "heatwave", label: "คลื่นความร้อนระอุ (HEATWAVES)", category: "disasters" },
    { key: "pipelines", label: "ท่อส่งก๊าซ & พลังงานหลัก (PIPELINES)", category: "infrastructure" },
    { key: "shippingRoutes", label: "เส้นทางขนส่งเดินเรือ (SHIPPING LANES)", category: "infrastructure" },
    { key: "flightPaths", label: "เส้นทางการบินพลเรือน (FLIGHT PATHS)", category: "infrastructure" },
    { key: "cyberBeams", label: "การตรวจจับการเจาะระบบ (CYBER ATTACKS)", category: "infrastructure" },
    { key: "satelliteHotspots", label: "จุดสแกนความร้อนดาวเทียม (HOTSPOTS)", category: "heatmaps" },
    { key: "tempHeatmap", label: "แผนที่อุณหภูมิผิวโลก (TEMPERATURE)", category: "heatmaps" },
    { key: "aqiHeatmap", label: "แผนที่ฝุ่นมลพิษสะสม (AQI OVERLAY)", category: "heatmaps" },
  ] as const;

  const filteredLayers = layersConfig.filter(layer => 
    layer.label.toLowerCase().includes(layerSearch.toLowerCase())
  );

  // Extract all market impacts from current events list
  const activeMarketImpacts: MarketImpact[] = [];
  events.forEach(e => {
    if (e.market_impacts) {
      e.market_impacts.forEach(mi => {
        // Only keep high confidence or unique
        if (!activeMarketImpacts.some(item => item.asset === mi.asset)) {
          activeMarketImpacts.push(mi);
        }
      });
    }
  });

  return (
    <div className="w-screen h-screen flex flex-col bg-[#050505] overflow-hidden select-none text-gray-300 font-sans">
      
      {/* 1. Cyber Banner (Header Alarm / Live Alert Ticker) */}
      <div className="bg-red-950/60 text-red-400 border-b border-red-900/40 text-[10px] md:text-xs py-1 px-4 flex items-center justify-between shadow-md font-mono select-none">
        <div className="flex items-center gap-2 overflow-hidden">
          <AlertOctagon size={12} className="animate-pulse text-red-500 shrink-0" />
          <span className="font-bold text-red-500 tracking-widest shrink-0">[CRITICAL WATCH]</span>
          <div className="ticker-text font-bold text-[10px] md:text-xs flex items-center gap-8 pl-2">
            <span>⚠️ ตะวันออกกลาง: ขีปนาวุธโจมตีเตือนภัยสูงสุดในกรุงเทลอาวีฟ ความตึงเครียดทางยุทธศาสตร์ขยายวงกว้าง</span>
            <span>👾 ไซเบอร์: อาเซียนเร่งสกัดแรนซัมแวร์เจาะระบบกริดพลังงานไฟฟ้าหลัก ดำเนินมาตรการกู้ภัยด่วน</span>
            <span>🌊 ภัยพิบัติ: พายุโซนร้อนก่อตัวในอ่าวไทยตอนบน คลื่นทะลุ 3 เมตร สั่งงดเดินเรือรอบสัปดาห์</span>
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-2 shrink-0 border-l border-red-900/40 pl-3">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span>RISK ALERT LEVEL: HIGH</span>
        </div>
      </div>

      {/* 2. Top Navigation Bar */}
      <header className="h-12 border-b border-[#334155] flex items-center justify-between px-4 bg-black/80 z-20">
        {/* Left Side: System Status / Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded bg-cyan-500/10 border border-cyan-400 flex items-center justify-center animate-pulse">
              <span className="w-1.5 h-1.5 rounded-sm bg-cyan-400" />
            </div>
            <span className="font-extrabold text-white text-base tracking-widest font-mono">WORLD PULSE</span>
            <span className="text-[9px] text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/20 px-1.5 py-0.5 rounded font-mono font-bold tracking-wider">COMMAND CENTER v1.5</span>
          </div>

          <div className="h-5 w-[1px] bg-[#334155]" />

          {/* Live System Indicator */}
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${backendStatus === "live" ? "bg-emerald-500 animate-pulse" : "bg-yellow-500"} `} />
            <span className="text-[10px] text-gray-400 font-mono font-bold uppercase">
              {backendStatus === "live" ? "DATASTREAM: LIVE" : "DATASTREAM: LOCAL_FALLBACK"}
            </span>
          </div>
        </div>

        {/* Center Clock (Thai Local Format) */}
        <div className="hidden md:block text-xs font-mono font-bold text-cyan-400 bg-cyan-950/20 border border-cyan-900/20 px-3 py-1 rounded">
          {currentTime || "LOADING CLOCK..."}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          <div className="relative hidden lg:block">
            <span className="absolute inset-y-0 left-2.5 flex items-center text-gray-500"><Search size={11} /></span>
            <input 
              type="text" 
              placeholder="ค้นหาจุดพิกัดหรือเมือง..."
              className="bg-black border border-[#334155] rounded pl-7 pr-3 py-1 text-[10px] text-white focus:outline-none w-40 focus:w-56 focus:border-cyan-500 transition-all font-sans font-medium"
            />
          </div>

          {/* Countdown & Last Sync Timer */}
          <div className="hidden sm:flex items-center gap-2 font-mono text-[9px] md:text-[10px] text-gray-400 bg-black/40 border border-[#334155] rounded px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
            <span className="font-semibold text-gray-300">ซิงค์อัปเดตถัดไป: {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}</span>
            {lastSyncTime && (
              <span className="text-gray-600 border-l border-[#334155] pl-2">
                ล่าสุด: {lastSyncTime}
              </span>
            )}
          </div>

          <button 
            onClick={() => {
              fetchEvents();
              setTimeLeft(120); // Reset timer on manual sync
            }}
            className="bg-black/60 hover:bg-white/5 border border-[#334155] rounded px-3 py-1 text-[10px] text-gray-400 hover:text-white transition-all flex items-center gap-1.5 font-bold font-mono"
          >
            <RotateCw size={11} className={loading ? "animate-spin text-cyan-400" : ""} />
            <span>SYNC DATA</span>
          </button>

          <button
            onClick={() => setShowSourcesModal(true)}
            className="bg-cyan-950/25 hover:bg-cyan-900/40 border border-cyan-800/40 hover:border-cyan-700/60 rounded px-3 py-1 text-[10px] text-cyan-400 hover:text-cyan-300 transition-all flex items-center gap-1.5 font-bold font-mono"
          >
            <Globe size={11} className="animate-pulse" />
            <span>ฐานข้อมูลสากล</span>
          </button>

          <button className="text-gray-500 hover:text-white transition-all"><Settings size={15} /></button>
        </div>
      </header>

      {/* 3. Horizontal Map Modes Selector */}
      <div className="h-10 border-b border-[#334155] bg-black/60 flex items-center justify-start px-4 overflow-x-auto gap-2 scrollbar-none z-10 shrink-0">
        <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest border-r border-[#334155] pr-3 shrink-0">MAP MODES</span>
        {mapModes.map(mode => (
          <button
            key={mode.key}
            onClick={() => {
              setActiveMode(mode.key);
              setSelectedEvent(null);
            }}
            className={`px-3 py-1 rounded text-[10px] font-bold font-sans tracking-wide transition-all border flex items-center gap-1.5 shrink-0 ${
              activeMode === mode.key
                ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                : "bg-black/40 border-[#334155] text-gray-400 hover:text-white hover:bg-[#334155]/20"
            }`}
          >
            <span>{mode.icon}</span>
            <span>{mode.label}</span>
          </button>
        ))}
      </div>

      {/* 4. Main Core Section: Split Map, Floating Panels, and Bottom Panels */}
      <div className="flex-1 flex flex-col relative min-h-0">
        
        {/* UPPER PORTION: Map View */}
        <div className="flex-1 relative min-h-0 z-0 bg-[#050505]">
          <DisasterMap
            events={events}
            activeMode={activeMode}
            layerState={layerState}
            selectedEvent={selectedEvent}
            onSelectEvent={setSelectedEvent}
          />

          {/* Floating Left: Layers Configuration Panel */}
          <div className="absolute top-4 left-4 z-10 w-64 bg-[#050505]/90 border border-[#334155] rounded-xl shadow-2xl flex flex-col max-h-[75%] backdrop-blur-md overflow-hidden">
            <div className="px-3 py-2 border-b border-[#334155] flex items-center justify-between bg-black/40">
              <span className="font-extrabold text-[10px] uppercase tracking-wider text-gray-200 font-mono flex items-center gap-1.5">
                <Terminal size={12} className="text-cyan-400" />
                ชั้นข้อมูลการเฝ้าระวัง (LAYERS)
              </span>
              <HelpCircle size={12} className="text-gray-500 cursor-pointer hover:text-white" />
            </div>

            {/* Layer Filter Search */}
            <div className="p-2 border-b border-[#334155] bg-black/20">
              <input
                type="text"
                placeholder="กรองชั้นข้อมูล..."
                value={layerSearch}
                onChange={(e) => setLayerSearch(e.target.value)}
                className="w-full bg-black/60 border border-[#334155] rounded-lg px-2.5 py-1 text-[9px] text-white focus:outline-none focus:border-cyan-500 placeholder-gray-600 font-medium"
              />
            </div>

            {/* Layers Checkboxes */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
              {filteredLayers.map(({ key, label }) => {
                const checked = layerState[key];
                return (
                  <div
                    key={key}
                    onClick={() => toggleLayer(key)}
                    className="flex items-center gap-2.5 py-1 px-1.5 rounded-lg hover:bg-white/5 cursor-pointer text-left transition-all"
                  >
                    <div className={`custom-checkbox ${checked ? "checked" : ""}`}>
                      {checked && <div className="w-1.5 h-1.5 bg-cyan-400 rounded-sm" />}
                    </div>
                    <span className="text-[9px] font-bold text-gray-400 select-none truncate">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-2 border-t border-[#334155] bg-black/40 text-[8px] text-gray-600 flex items-center justify-between font-mono">
              <span>PULSE DATABASE STABLE</span>
              <span>SECURE</span>
            </div>
          </div>

          {/* Floating Right: Market Impact Panel */}
          <div className="absolute top-4 right-4 z-10 w-56 bg-[#050505]/95 border border-[#334155] rounded-xl shadow-2xl flex flex-col max-h-[75%] backdrop-blur-md overflow-hidden">
            <div className="px-3 py-2 border-b border-[#334155] flex items-center justify-between bg-black/40">
              <span className="font-extrabold text-[10px] uppercase tracking-wider text-purple-400 font-mono flex items-center gap-1.5">
                <TrendingUp size={12} />
                แนวโน้มราคาสินค้า (MARKETS)
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-thin">
              {activeMarketImpacts.length === 0 ? (
                <div className="text-[10px] text-gray-600 italic text-center py-4">ไม่มีสัญญาณผลกระทบการเงิน ณ ขณะนี้</div>
              ) : (
                activeMarketImpacts.map((mi, index) => {
                  const colors = {
                    positive: { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400", label: "ขึ้น" },
                    negative: { bg: "bg-red-500/10", border: "border-red-500/20", text: "text-red-400", label: "ลง" },
                    neutral: { bg: "bg-gray-500/10", border: "border-gray-500/20", text: "text-gray-400", label: "ปกติ" }
                  };
                  const col = colors[mi.impact as "positive" | "negative" | "neutral"] || colors.neutral;

                  return (
                    <div key={index} className="bg-black/40 border border-white/5 rounded-lg p-2 flex items-center justify-between font-mono text-[10px]">
                      <div>
                        <div className="font-extrabold text-white uppercase">{mi.asset}</div>
                        <div className="text-[8px] text-gray-500">CONF: {mi.confidence}%</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${col.bg} ${col.border} ${col.text}`}>
                        {col.label}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Map Legend Overlay (Bottom-Center) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-[#050505]/90 border border-[#334155] rounded-xl px-4 py-2 text-[9px] font-bold tracking-wider flex items-center gap-4 shadow-2xl backdrop-blur-md pointer-events-none">
            <span className="text-cyan-400 uppercase border-r border-[#334155] pr-3 font-mono">คำอธิบายเหตุการณ์</span>
            <div className="flex items-center gap-4 text-gray-400 font-sans">
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" /><span>สงคราม/ก่อการร้าย</span></div>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#00f5ff]" /><span>ไซเบอร์</span></div>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#f87171]" /><span>ภัยพิบัติ/แผ่นดินไหว</span></div>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" /><span>ขนส่ง/การบิน</span></div>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" /><span>การเงิน/ระบาด</span></div>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#facc15]" /><span>พลังงาน/อวกาศ</span></div>
            </div>
          </div>
        </div>

        {/* LOWER PORTION: Three-Column Panels */}
        <div className="h-72 border-t border-[#334155] grid grid-cols-1 lg:grid-cols-3 bg-[#050505] z-10 shrink-0">
          
          {/* COLUMN 1: LIVE BROADCAST & HEADLINES */}
          <div className="border-r border-[#334155] flex flex-col min-w-0">
            {/* Header Tabs */}
            <div className="h-8 border-b border-[#334155] flex items-center px-2 bg-black/40 overflow-x-auto gap-1">
              <div className="flex items-center gap-1 text-[9px] uppercase tracking-widest font-extrabold text-[#ef4444] border-r border-[#334155] pr-2.5 shrink-0 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                <span>LIVE TV CHANNELS</span>
              </div>
              {["TMD TV", "DDPM ALERTS", "THAIRATH", "BBC WORLD", "CNN"].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveNewsTab(tab)}
                  className={`text-[9px] font-bold px-2 py-0.5 rounded transition-all shrink-0 ${
                    activeNewsTab === tab ? "bg-white/5 text-white" : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* News Media Simulation */}
            <div className="flex-1 p-3 flex gap-3 min-h-0 bg-black/20">
              {/* Simulated TV Screen */}
              <div className="cam-container w-48 h-full rounded-xl border border-[#334155] flex flex-col justify-between p-2 select-none relative overflow-hidden bg-black">
                <div className="cam-scanlines animate-scanlines" />
                
                {/* Overlay Text */}
                <div className="flex justify-between items-center text-[8px] font-mono text-cyan-400 z-10">
                  <span className="flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span>BROADCASTING</span>
                  </span>
                  <span>{activeNewsTab} FEED</span>
                </div>

                {/* Main animated graphic */}
                <div className="flex-1 flex flex-col items-center justify-center relative z-10 space-y-1">
                  <div className="w-10 h-10 border border-cyan-400/20 rounded-full flex items-center justify-center animate-pulse">
                    <Radio size={18} className="text-cyan-400 animate-bounce" />
                  </div>
                  <div className="text-[8px] text-gray-500 font-mono tracking-widest uppercase text-center">
                    GLOBAL FEED STREAM
                  </div>
                  <div className="text-[9px] text-white font-bold text-center font-sans px-1 text-ellipsis overflow-hidden line-clamp-2 leading-tight">
                    {activeNewsTab === "TMD TV" ? "เฝ้าระวังพายุโซนร้อนมู่หลานถล่มอ่าวไทย" :
                     activeNewsTab === "DDPM ALERTS" ? "ปภ. สั่งเตรียมรับมือน้ำป่าไหลหลาก" :
                     "สถานการณ์ความมั่นคงและเศรษฐกิจระดับวิกฤต"}
                  </div>
                </div>

                {/* Video Footer */}
                <div className="text-[8px] font-mono text-gray-500 z-10 flex justify-between items-center border-t border-white/5 pt-1">
                  <span>CAM-01 SUWARN</span>
                  <span>FPS: 30.0</span>
                </div>
              </div>

              {/* Ticker / Price lists (Equity Movers simulation) */}
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div className="text-[9px] font-extrabold text-cyan-400 uppercase tracking-widest font-mono border-b border-white/5 pb-1 flex items-center gap-1">
                  <TrendingUp size={10} />
                  ดัชนีผลกระทบพลังงานและการเงิน
                </div>
                
                <div className="space-y-1 py-1 font-mono text-[9px] md:text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-semibold">BRENT CRUDE</span>
                    <span className={prices.brent.up ? "text-emerald-400" : "text-red-400"}>
                      ${prices.brent.val.toFixed(2)} ({prices.brent.change})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-semibold">GOLD SPOT</span>
                    <span className={prices.gold.up ? "text-emerald-400" : "text-red-400"}>
                      ${prices.gold.val.toLocaleString()} ({prices.gold.change})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-semibold">USD / THB</span>
                    <span className={prices.usdthb.up ? "text-emerald-400" : "text-red-400"}>
                      {prices.usdthb.val.toFixed(2)} ({prices.usdthb.change})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-semibold">GAS FUTURES</span>
                    <span className={prices.gas.up ? "text-emerald-400" : "text-red-400"}>
                      ${prices.gas.val.toFixed(2)} ({prices.gas.change})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-semibold">BITCOIN (BTC)</span>
                    <span className={prices.btc.up ? "text-emerald-400" : "text-red-400"}>
                      ${prices.btc.val.toLocaleString()} ({prices.btc.change})
                    </span>
                  </div>
                </div>

                {/* Simulated Ticker tape */}
                <div className="h-6 bg-red-950/20 border border-red-900/30 rounded-lg overflow-hidden flex items-center relative select-none">
                  <div className="ticker-text text-[9px] font-bold text-red-400 flex items-center gap-8 pl-4">
                    <span>⚠️ ข่าวด่วน: เกิดพายุโซนร้อนมู่หลานพัดเข้าชายฝั่ง คลื่นสูงงดออกเรือเล็ก</span>
                    <span>🌋 ระวังอาฟเตอร์ช็อกขนาด 3.2 ในรัฐฉานพม่าต่อเนื่องในระยะ 24 ชั่วโมงนี้</span>
                    <span>😷 ฝุ่น PM2.5 เกินมาตรฐานระดับวิกฤตสีแดงบริเวณภาคเหนือตอนบน</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Column 1 */}
            <div className="h-6 border-t border-[#334155] px-3 bg-black/40 flex items-center text-[9px] font-mono text-gray-500">
              <span>WORLD PULSE MONITORING ENGINE · LIVE FEED</span>
            </div>
          </div>

          {/* COLUMN 2: LIVE WEBCAMS & EVENT FEED */}
          <div className="border-r border-[#334155] flex flex-col min-w-0">
            {/* Header Tabs */}
            <div className="h-8 border-b border-[#334155] flex items-center justify-between px-2 bg-black/40">
              <div className="flex items-center gap-1.5">
                <Video size={12} className="text-cyan-400" />
                <span className="font-extrabold text-[9px] uppercase tracking-wider text-gray-200 font-mono">
                  กล้องสด & การแจ้งเตือน (FEEDS)
                </span>
              </div>
              <div className="flex items-center gap-1 bg-black border border-[#334155] rounded-lg p-0.5">
                <button
                  onClick={() => setActiveMiddleTab("webcams")}
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-md transition-all ${
                    activeMiddleTab === "webcams" ? "bg-cyan-500/10 text-cyan-400" : "text-gray-500"
                  }`}
                >
                  กล้องวงจรปิด
                </button>
                <button
                  onClick={() => setActiveMiddleTab("livefeed")}
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-md transition-all ${
                    activeMiddleTab === "livefeed" ? "bg-cyan-500/10 text-cyan-400" : "text-gray-500"
                  }`}
                >
                  เหตุการณ์ล่าสุด
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 p-3 overflow-y-auto min-h-0 bg-black/20">
              {activeMiddleTab === "webcams" ? (
                /* 4-Box Webcams View */
                <div className="grid grid-cols-2 gap-2 h-full">
                  {/* Cam 1 */}
                  <div className="cam-container rounded-xl border border-[#334155] flex flex-col justify-between p-1.5 text-[8px] font-mono relative overflow-hidden bg-black">
                    <div className="cam-scanlines animate-scanlines" />
                    <div className="flex justify-between items-center text-cyan-400 z-10 font-bold">
                      <span className="flex items-center gap-0.5">
                        <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
                        <span>REC</span>
                      </span>
                      <span>BANGKOK SHIELD</span>
                    </div>
                    <div className="flex-1 flex items-center justify-center opacity-30 text-[9px] text-gray-500">
                      TRAFFIC & POLLUTION OBS
                    </div>
                    <div className="flex justify-between items-center text-gray-600 z-10">
                      <span>LAT: 13.75N</span>
                      <span>UTC+7 LIVE</span>
                    </div>
                  </div>

                  {/* Cam 2 */}
                  <div className="cam-container rounded-xl border border-[#334155] flex flex-col justify-between p-1.5 text-[8px] font-mono relative overflow-hidden bg-black">
                    <div className="cam-scanlines animate-scanlines" />
                    <div className="flex justify-between items-center text-cyan-400 z-10 font-bold">
                      <span className="flex items-center gap-0.5">
                        <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
                        <span>REC</span>
                      </span>
                      <span>CHIANG MAI FOREST</span>
                    </div>
                    <div className="flex-1 flex items-center justify-center opacity-30 text-[9px] text-gray-500">
                      THERMAL FIRE OBS
                    </div>
                    <div className="flex justify-between items-center text-gray-600 z-10">
                      <span>LAT: 18.78N</span>
                      <span>UTC+7 LIVE</span>
                    </div>
                  </div>

                  {/* Cam 3 */}
                  <div className="cam-container rounded-xl border border-[#334155] flex flex-col justify-between p-1.5 text-[8px] font-mono relative overflow-hidden bg-black">
                    <div className="cam-scanlines animate-scanlines" />
                    <div className="flex justify-between items-center text-cyan-400 z-10 font-bold">
                      <span className="flex items-center gap-0.5">
                        <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
                        <span>REC</span>
                      </span>
                      <span>TAIWAN TSMC OBS</span>
                    </div>
                    <div className="flex-1 flex items-center justify-center opacity-30 text-[9px] text-gray-500">
                      SEISMIC & GRIDS WATCH
                    </div>
                    <div className="flex justify-between items-center text-gray-600 z-10">
                      <span>LAT: 24.52N</span>
                      <span>UTC+8 LIVE</span>
                    </div>
                  </div>

                  {/* Cam 4 */}
                  <div className="cam-container rounded-xl border border-[#334155] flex flex-col justify-between p-1.5 text-[8px] font-mono relative overflow-hidden bg-black">
                    <div className="cam-scanlines animate-scanlines" />
                    <div className="flex justify-between items-center text-cyan-400 z-10 font-bold">
                      <span className="flex items-center gap-0.5">
                        <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
                        <span>REC</span>
                      </span>
                      <span>MALACCA SHIP OBS</span>
                    </div>
                    <div className="flex-1 flex items-center justify-center opacity-30 text-[9px] text-gray-500">
                      MARITIME PIPELINE OBS
                    </div>
                    <div className="flex justify-between items-center text-gray-600 z-10">
                      <span>LAT: 2.50N</span>
                      <span>UTC+7 LIVE</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Live Event Feed List */
                <div className="space-y-2 max-h-full scrollbar-thin">
                  {events.map((event) => {
                    const isNew = event.id === newEventId;
                    const isSelected = selectedEvent?.id === event.id;
                    const typeIcons = {
                      war: "⚔️", cyber: "👾", earthquake: "🫨", wildfire: "🔥", volcano: "🌋", 
                      flood: "🌊", storm: "🌀", heatwave: "☀️", pollution: "😷", economic: "📊", 
                      trade: "🚢", energy: "⚡",
                      disaster: "🚨", hurricane: "🌀", weather: "⛈️", terrorism: "💣",
                      maritime: "⚓", aviation: "✈️", disease: "☣️", politics: "🏛️",
                      infrastructure: "🏭", space: "🛰️"
                    };
                    
                    return (
                      <div
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all duration-150 flex items-center justify-between ${
                          isSelected
                            ? "bg-cyan-500/10 border-cyan-500"
                            : isNew
                            ? "bg-red-500/10 border-red-500 animate-pulse"
                            : "bg-black/40 border-[#334155] hover:bg-white/5"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs">{typeIcons[event.category] || "⚠️"}</span>
                            <span className="text-[10px] font-extrabold text-gray-200 truncate">{event.title}</span>
                          </div>
                          <span className="text-[8px] font-mono text-gray-500">{event.location_name} · {new Date(event.created_at).toLocaleTimeString("th-TH")}</span>
                        </div>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded border uppercase shrink-0 font-bold ml-2 ${
                          event.severity === "critical" ? "border-red-500/30 text-red-400 bg-red-500/10" :
                          event.severity === "high" ? "border-orange-500/30 text-orange-400 bg-orange-500/10" :
                          event.severity === "medium" ? "border-yellow-500/30 text-yellow-400 bg-yellow-500/10" :
                          "border-green-500/30 text-green-400 bg-green-500/10"
                        }`}>
                          {event.severity === "critical" ? "วิกฤต" : event.severity === "high" ? "สูง" : event.severity === "medium" ? "ปานกลาง" : "ต่ำ"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Column 2 */}
            <div className="h-6 border-t border-[#334155] px-3 bg-black/40 flex items-center text-[9px] font-mono text-gray-500">
              <span>WEBCAM SOURCE: HIGH RESOLUTION COMMAND ORBITS</span>
            </div>
          </div>

          {/* COLUMN 3: AI INSIGHTS & BRIEFINGS */}
          <div className="flex flex-col min-w-0">
            {/* Header */}
            <div className="h-8 border-b border-[#334155] flex items-center justify-between px-3 bg-black/40">
              <div className="flex items-center gap-1.5">
                <Cpu size={12} className="text-[#10b981] animate-pulse" />
                <span className="font-extrabold text-[9px] uppercase tracking-wider text-gray-200 font-mono">
                  บทประเมินความมั่นคงอัจฉริยะ (AI BRIEF)
                </span>
              </div>
              <span className="text-[8px] px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/20 text-[#10b981] font-mono font-bold uppercase animate-pulse">
                CLAUDE ANALYTICS
              </span>
            </div>

            {/* Content Area */}
            <div className="flex-1 p-3 flex flex-col justify-between min-h-0 bg-black/20 space-y-2">
              {/* World Brief Box */}
              <div className="bg-black/60 border border-[#334155] p-3 rounded-xl flex-1 flex flex-col justify-between min-h-0">
                <div className="text-[9px] font-extrabold text-gray-500 uppercase font-mono tracking-widest flex items-center gap-1">
                  <AlertTriangle size={10} className="text-yellow-500" />
                  บทสรุปความปลอดภัยสถานการณ์โลก
                </div>
                <p className="text-[11px] leading-relaxed text-gray-300 font-semibold py-1.5 overflow-y-auto scrollbar-thin">
                  "ตรวจพบจุดวิกฤตสูงในสองมิติ: ความตึงเครียดทางยุทธศาสตร์ในตะวันออกกลาง คุกคามสิทธิ์การผ่านทางเดินเรือและการค้าในทะเลแดง ส่งผลทางอ้อมให้ราคาน้ำมันและทองคำทะยานตัวขึ้นอย่างชัดเจน ขณะเดียวกัน กลุ่มโจมตีไซเบอร์แรนซัมแวร์ในอาเซียนเพิ่มแรงกดดันต่อโรงไฟฟ้าหลัก กำลังเร่งประสานการบล็อกพิกัดเพื่อกู้เสถียรภาพระบบ"
                </p>
                <div className="flex items-center justify-between text-[8px] text-gray-500 border-t border-white/5 pt-1.5 font-mono">
                  <span>RISK LEVEL: 74/100 (HIGH)</span>
                  <span>CONFIDENCE: 92%</span>
                </div>
              </div>

              {/* Stats Counters */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-black/40 border border-[#334155] rounded-lg p-1.5 text-center font-mono">
                  <div className="text-[8px] text-gray-500">ACTIVE WAR</div>
                  <div className="text-xs font-extrabold text-red-500 font-mono mt-0.5">1 SEC</div>
                </div>
                <div className="bg-black/40 border border-[#334155] rounded-lg p-1.5 text-center font-mono">
                  <div className="text-[8px] text-gray-500">CYBER THREAT</div>
                  <div className="text-xs font-extrabold text-cyan-400 font-mono mt-0.5">4 ALERTS</div>
                </div>
                <div className="bg-black/40 border border-[#334155] rounded-lg p-1.5 text-center font-mono">
                  <div className="text-[8px] text-gray-500">GLOBAL RISK INDEX</div>
                  <div className="text-xs font-extrabold text-red-400 font-mono mt-0.5">268</div>
                </div>
              </div>
            </div>

            {/* Footer Column 3 */}
            <div className="h-6 border-t border-[#334155] px-3 bg-black/40 flex items-center justify-between text-[9px] font-mono text-gray-500">
              <span>ANALYSIS ENGINE: DEEPMIND AI CLUSTERS</span>
              <span>SYS_STABILITY_100%</span>
            </div>
          </div>

        </div>

        {/* Global Floating Side Drawer (Detail Modal) */}
        <DetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />

        {/* Global Data Sources Info Modal */}
        {showSourcesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="w-[520px] bg-[#050505] border border-cyan-500/30 rounded-2xl shadow-[0_0_25px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden text-gray-200">
              {/* Modal Header */}
              <div className="p-4 border-b border-[#334155] flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-2">
                  <Globe className="text-cyan-400 animate-pulse" size={16} />
                  <span className="font-extrabold text-xs uppercase tracking-widest text-cyan-400 font-mono">GLOBAL DATA SOURCES & CITATIONS</span>
                </div>
                <button
                  onClick={() => setShowSourcesModal(false)}
                  className="p-1 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-all border border-transparent hover:border-white/10"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh] text-xs">
                <div className="bg-cyan-950/20 border border-cyan-900/30 p-3 rounded-lg space-y-1.5 leading-relaxed font-sans">
                  <div className="font-bold text-cyan-300">📡 รายงานที่มาของฐานข้อมูลภัยพิบัติและความมั่นคงโลก</div>
                  <p className="text-[11px] text-gray-400">
                    ระบบทำการเชื่อมต่อดึงข้อมูลข่าวสารและดัชนีภัยความมั่นคงแบบเรียลไทม์จากศูนย์ข้อมูลสากลรอบโลก คัดแยกหมวดหมู่และวิเคราะห์ดัชนีชี้วัด 9 มิติโดยระบบปัญญาประดิษฐ์อัตโนมัติ โดยระบบหลังบ้านจะรันลูปอัปเดตและเขียนฐานข้อมูลใหม่ทุกๆ 2 นาที (120 วินาที)
                  </p>
                </div>

                <div className="space-y-3">
                  {/* USGS */}
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-start gap-3 hover:border-cyan-500/20 transition-all">
                    <span className="text-2xl shrink-0 mt-0.5">🇺🇸</span>
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>USGS Earthquakes Feed</span>
                        <a href="https://earthquake.usgs.gov" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-0.5 text-[10px] font-semibold">
                          <span>LINK</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        สำนักงานสำรวจธรณีวิทยาแห่งสหรัฐอเมริกา (United States Geological Survey - รัฐบาลสหรัฐฯ) รายงานข้อมูลธรณีวิทยาและวัดค่าแรงสั่นสะเทือนแผ่นดินไหวขนาด 4.5+ ริกเตอร์ทั่วโลกแบบเรียลไทม์
                      </p>
                    </div>
                  </div>

                  {/* GDACS */}
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-start gap-3 hover:border-cyan-500/20 transition-all">
                    <span className="text-2xl shrink-0 mt-0.5">🇪🇺</span>
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>GDACS Disaster Feed</span>
                        <a href="https://www.gdacs.org" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-0.5 text-[10px] font-semibold">
                          <span>LINK</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        ระบบเตือนภัยและประสานงานภัยพิบัติสากล (Global Disaster Alert and Coordination System) ภายใต้ความร่วมมือขององค์การสหประชาชาติ (UN) และคณะกรรมาธิการยุโรป (EC) ตรวจจับพายุหมุน พายุโซนร้อน น้ำท่วม ไฟป่า และภูเขาไฟปะทุ
                      </p>
                    </div>
                  </div>

                  {/* BBC News */}
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-start gap-3 hover:border-cyan-500/20 transition-all">
                    <span className="text-2xl shrink-0 mt-0.5">🇬🇧</span>
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>BBC World News RSS</span>
                        <a href="https://www.bbc.com/news" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-0.5 text-[10px] font-semibold">
                          <span>LINK</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        สำนักข่าวบีบีซีเวิลด์นิวส์ (British Broadcasting Corporation - สหราชอาณาจักร) รายงานสถานการณ์เหตุการณ์ความตึงเครียดทางทหารและชายแดน (War), ภัยคุกคามกริดพลังงาน (Energy), เส้นทางลำเลียงขนส่งสินค้า (Trade) และภัยความมั่นคงไซเบอร์ (Cyber)
                      </p>
                    </div>
                  </div>

                  {/* Yahoo Finance */}
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-start gap-3 hover:border-cyan-500/20 transition-all">
                    <span className="text-2xl shrink-0 mt-0.5">📊</span>
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>Yahoo Finance Chart API</span>
                        <a href="https://finance.yahoo.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-0.5 text-[10px] font-semibold">
                          <span>LINK</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        รายงานการดึงราคาตลาดดัชนีสินค้าโภคภัณฑ์และพลังงานของตลาดโลก ได้แก่ น้ำมันดิบ Brent, ทองคำ Spot, อัตราแลกเปลี่ยนค่าเงินบาท (USD/THB), แก๊สธรรมชาติ และบิตคอยน์ (Bitcoin) เพื่อคำนวณระดับความตื่นตัวของตลาดทุนต่อภัยพิบัติ
                      </p>
                    </div>
                  </div>

                  {/* Open-Meteo */}
                  <div className="bg-black/40 border border-white/5 p-3 rounded-lg flex items-start gap-3 hover:border-cyan-500/20 transition-all">
                    <span className="text-2xl shrink-0 mt-0.5">😷</span>
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>Open-Meteo Air Quality</span>
                        <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-0.5 text-[10px] font-semibold">
                          <span>LINK</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        ระบบฐานข้อมูลสภาพอากาศยุโรป รายงานข้อมูลฝุ่นมลพิษ PM2.5 และดัชนีคุณภาพอากาศสะสมของเมืองหลักทั่วโลกรวมถึงประเทศไทย เพื่อติดตามภัยพิบัติมลภาวะแบบเรียลไทม์
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-3 border-t border-[#334155] bg-black/60 text-center text-[10px] font-mono text-gray-500">
                AUTO-SYNC INTERVAL: 120 SECONDS · SECURE DATA MATRIX
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
