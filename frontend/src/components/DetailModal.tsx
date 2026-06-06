"use client";

import React, { useState } from "react";
import { WorldEvent } from "../types";
import { X, Globe, MapPin, Compass, AlertCircle, Newspaper, ExternalLink, Cpu, LineChart, TrendingUp, Info } from "lucide-react";

interface DetailModalProps {
  event: WorldEvent | null;
  onClose: () => void;
}

export default function DetailModal({ event, onClose }: DetailModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<"analysis" | "news">("analysis");

  if (!event) return null;

  const severityStyles = {
    low: { border: "border-green-500/30", text: "text-green-400", bg: "bg-green-500/10", label: "เฝ้าระวังปกติ (LOW)" },
    medium: { border: "border-yellow-500/30", text: "text-yellow-400", bg: "bg-yellow-500/10", label: "ปานกลาง (MEDIUM)" },
    high: { border: "border-orange-500/30", text: "text-orange-400", bg: "bg-orange-500/10", label: "รุนแรง (HIGH)" },
    critical: { border: "border-red-500/30", text: "text-red-400", bg: "bg-red-500/10", label: "วิกฤตความมั่นคง (CRITICAL)" },
  };

  const style = severityStyles[event.severity] || severityStyles.medium;

  const getEventSourceInfo = () => {
    if (event.category === "earthquake") {
      const usgsNews = event.news_items.find(n => n.source.includes("USGS"));
      return {
        name: "USGS (กรมสำรวจธรณีวิทยาสหรัฐอเมริกา)",
        url: usgsNews?.url || "https://earthquake.usgs.gov",
        logo: "🇺🇸",
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
      };
    }
    if (event.title.startsWith("[GDACS]")) {
      const gdacsNews = event.news_items.find(n => n.source.includes("GDACS"));
      return {
        name: "GDACS (ระบบแจ้งเตือนและประสานงานภัยพิบัติสากล - UN/EU)",
        url: gdacsNews?.url || "https://www.gdacs.org",
        logo: "🇪🇺",
        color: "text-blue-400 bg-blue-500/10 border-blue-500/20"
      };
    }
    const bbcNews = event.news_items.find(n => n.source.includes("BBC"));
    if (bbcNews) {
      return {
        name: "BBC World News (สำนักข่าวบีบีซี - สหราชอาณาจักร)",
        url: bbcNews.url || "https://www.bbc.com/news",
        logo: "🇬🇧",
        color: "text-red-400 bg-red-500/10 border-red-500/20"
      };
    }
    if (event.news_items.length > 0) {
      const firstNews = event.news_items[0];
      return {
        name: `${firstNews.source} (แหล่งอ้างอิงข่าวสาร)`,
        url: firstNews.url || "https://earth-pulse.worldmonitor.app",
        logo: "🌐",
        color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
      };
    }
    return {
      name: "ศูนย์เฝ้าระวัง Earth Pulse (ระบบสัญญาสตรีมจำลอง)",
      url: "https://earth-pulse.worldmonitor.app",
      logo: "📡",
      color: "text-gray-400 bg-gray-500/10 border-gray-500/20"
    };
  };

  const srcInfo = getEventSourceInfo();

  const categoryIcons = {
    war: "⚔️",
    cyber: "👾",
    earthquake: "🫨",
    wildfire: "🔥",
    volcano: "🌋",
    flood: "🌊",
    storm: "🌀",
    heatwave: "☀️",
    pollution: "😷",
    economic: "📊",
    trade: "🚢",
    energy: "⚡",
    disaster: "🚨",
    hurricane: "🌀",
    weather: "⛈️",
    terrorism: "💣",
    maritime: "⚓",
    aviation: "✈️",
    disease: "☣️",
    politics: "🏛️",
    infrastructure: "🏭",
    space: "🛰️"
  };

  // --- SVG Radar Chart Generator ---
  const renderRadarChart = () => {
    if (!event.ai_analysis) return null;

    const analysis = event.ai_analysis;
    const scores = [
      { name: "เศรษฐกิจ (Eco)", val: analysis.score_economic || 0 },
      { name: "การเมือง (Pol)", val: analysis.score_political || 0 },
      { name: "การทหาร (Mil)", val: analysis.score_military || 0 },
      { name: "พลังงาน (Ene)", val: analysis.score_energy || 0 },
      { name: "การค้า (Tra)", val: analysis.score_trade || 0 },
      { name: "เทคโนโลยี (Tec)", val: analysis.score_technology || 0 },
      { name: "สิ่งแวดล้อม (Env)", val: analysis.score_environmental || 0 },
      { name: "สังคม (Soc)", val: analysis.score_social || 0 },
      { name: "โครงสร้างพื้นฐาน (Inf)", val: analysis.score_infrastructure || 0 },
    ];

    const cx = 110;
    const cy = 100;
    const r = 65;
    const numAxes = scores.length;

    // Helper coordinates
    const getCoordinates = (index: number, value: number) => {
      const angle = index * (2 * Math.PI / numAxes) - Math.PI / 2;
      const x = cx + r * (value / 100) * Math.cos(angle);
      const y = cy + r * (value / 100) * Math.sin(angle);
      return { x, y };
    };

    // 1. Grid Background (Polygons at 25, 50, 75, 100%)
    const grids = [25, 50, 75, 100].map((level) => {
      const points = Array.from({ length: numAxes })
        .map((_, i) => {
          const { x, y } = getCoordinates(i, level);
          return `${x},${y}`;
        })
        .join(" ");
      return (
        <polygon
          key={level}
          points={points}
          fill="none"
          stroke="#334155"
          strokeWidth="0.5"
          strokeDasharray="2,2"
        />
      );
    });

    // 2. Axes Lines & Labels
    const axes = scores.map((axis, i) => {
      const outerCoord = getCoordinates(i, 100);
      const labelCoord = getCoordinates(i, 120); // Push label slightly outwards
      return (
        <g key={axis.name}>
          <line
            x1={cx}
            y1={cy}
            x2={outerCoord.x}
            y2={outerCoord.y}
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text
            x={labelCoord.x}
            y={labelCoord.y}
            fill="#94a3b8"
            fontSize="7.5"
            fontFamily="monospace"
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            {axis.name}
          </text>
        </g>
      );
    });

    // 3. User Data Polygon
    const dataPoints = scores
      .map((axis, i) => {
        const { x, y } = getCoordinates(i, axis.val);
        return `${x},${y}`;
      })
      .join(" ");

    return (
      <div className="flex flex-col items-center bg-black/40 border border-white/5 rounded p-3 space-y-1">
        <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono flex items-center gap-1">
          <LineChart size={12} />
          <span>ดัชนีผลกระทบ 9 มิติ (AI Impact Radar)</span>
        </div>
        <svg width="220" height="200" className="mx-auto select-none">
          {/* Grids */}
          {grids}
          {/* Axes */}
          {axes}
          {/* Data area */}
          <polygon
            points={dataPoints}
            fill="rgba(6, 182, 212, 0.2)"
            stroke="#06b6d4"
            strokeWidth="1.5"
            className="animate-pulse"
          />
          {/* Data points dots */}
          {scores.map((axis, i) => {
            const { x, y } = getCoordinates(i, axis.val);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="2.5"
                fill="#06b6d4"
                stroke="#050505"
                strokeWidth="1"
              />
            );
          })}
        </svg>
        <div className="text-[9px] text-gray-500 text-center font-mono">
          ความแม่นยำโมเดล: {analysis.confidence_score}% · อัปเดตล่าสุดเรียลไทม์
        </div>
      </div>
    );
  };

  return (
    <div className="absolute top-0 right-0 z-30 w-96 h-full bg-[#050505]/95 border-l border-[#334155] flex flex-col shadow-2xl animate-slideIn text-gray-200 backdrop-blur-md">
      
      {/* Header */}
      <div className="p-4 border-b border-[#334155] flex items-center justify-between bg-black/50">
        <div className="flex items-center gap-2">
          <span className="text-xl">{categoryIcons[event.category] || "⚠️"}</span>
          <span className="font-bold text-xs uppercase tracking-widest text-gray-400 font-mono">INTEL SUMMARY</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-all border border-transparent hover:border-white/10"
        >
          <X size={16} />
        </button>
      </div>

      {/* Tabs */}
      <div className="h-9 border-b border-[#334155] bg-black/30 flex text-xs">
        <button
          onClick={() => setActiveSubTab("analysis")}
          className={`flex-1 font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeSubTab === "analysis"
              ? "border-cyan-500 text-cyan-400 bg-white/5"
              : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Cpu size={12} />
          วิเคราะห์ระดับลึก (AI Analysis)
        </button>
        <button
          onClick={() => setActiveSubTab("news")}
          className={`flex-1 font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeSubTab === "news"
              ? "border-cyan-500 text-cyan-400 bg-white/5"
              : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Newspaper size={12} />
          ข่าวสารที่เกี่ยวข้อง ({event.news_items.length})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
        
        {/* Title Section */}
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-white leading-normal font-sans">{event.title}</h2>
          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${style.bg} ${style.border} ${style.text}`}>
              {style.label}
            </span>
            <span className="text-[10px] font-mono text-gray-500 uppercase">
              ID: EP-{event.id}
            </span>
          </div>
        </div>

        {activeSubTab === "analysis" ? (
          <>
            {/* Metadata Info */}
            <div className="bg-[#0b0f19]/80 border border-[#1e293b] rounded p-3 space-y-2 text-[11px] font-mono">
              <div className="flex items-center gap-2">
                <MapPin size={12} className="text-cyan-400 shrink-0" />
                <span className="text-gray-500 font-semibold shrink-0">พิกัดสถานที่:</span>
                <span className="text-gray-300 truncate">{event.location_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Compass size={12} className="text-cyan-400 shrink-0" />
                <span className="text-gray-500 font-semibold shrink-0">GPS COORDINATES:</span>
                <span className="text-cyan-300 select-all">{event.latitude.toFixed(4)}° N, {event.longitude.toFixed(4)}° E</span>
              </div>
              {event.affected_area && (
                <div className="flex items-start gap-2">
                  <Globe size={12} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span className="text-gray-500 font-semibold shrink-0">อาณาเขตได้รับผลกระทบ:</span>
                  <span className="text-gray-300 font-sans leading-relaxed">{event.affected_area}</span>
                </div>
              )}
              {/* Global Reference Link */}
              <div className="flex items-start gap-2 border-t border-[#1e293b] pt-2 mt-2">
                <ExternalLink size={12} className="text-cyan-400 shrink-0 mt-0.5" />
                <span className="text-gray-500 font-semibold shrink-0">แหล่งอ้างอิงสากล:</span>
                <div className="flex flex-col gap-1.5">
                  <span className={`text-[9px] px-2 py-0.5 rounded border font-bold font-sans ${srcInfo.color}`}>
                    {srcInfo.logo} {srcInfo.name}
                  </span>
                  {srcInfo.url && (
                    <a
                      href={srcInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold uppercase flex items-center gap-1 tracking-wider hover:underline"
                    >
                      <span>ตรวจสอบข้อมูลอ้างอิง</span>
                      <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* AI Core Insight Text */}
            {event.ai_analysis && (
              <div className="bg-cyan-950/20 border border-cyan-900/30 rounded p-3 space-y-2">
                <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono flex items-center gap-1">
                  <Cpu size={12} />
                  <span>ประเมินสาเหตุและดัชนีชี้วัด</span>
                </div>
                <p className="text-[11px] leading-relaxed text-gray-300">
                  {event.ai_analysis.summary}
                </p>
                <div className="border-t border-white/5 pt-2 mt-2 space-y-2 text-[11px] font-sans">
                  <div>
                    <span className="text-cyan-400 font-bold">ต้นเหตุเชิงลึก (Root Cause):</span>{" "}
                    <span className="text-gray-300">{event.ai_analysis.root_cause}</span>
                  </div>
                  <div>
                    <span className="text-red-400 font-bold">ความขัดแย้งยืดเยื้อ (Escalation):</span>{" "}
                    <span className="text-gray-300">{event.ai_analysis.potential_escalation}</span>
                  </div>
                  <div>
                    <span className="text-amber-400 font-bold">ประเมินผลกระทบ (Risk Analysis):</span>{" "}
                    <span className="text-gray-300">{event.ai_analysis.risk_analysis}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Radar Chart */}
            {renderRadarChart()}

            {/* Market Impact list */}
            <div className="bg-black/30 border border-white/5 rounded p-3 space-y-2">
              <div className="text-[10px] font-bold text-purple-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <TrendingUp size={12} />
                <span>ผลกระทบด้านราคาและพลังงาน (Market Impact)</span>
              </div>
              {event.market_impacts.length === 0 ? (
                <div className="text-[10px] text-gray-600 italic">ไม่มีข้อมูลผลกระทบการเงินส่งต่อ</div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {event.market_impacts.map((mi, idx) => {
                    const impactColors = {
                      positive: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                      negative: "text-red-400 bg-red-500/10 border-red-500/20",
                      neutral: "text-gray-400 bg-gray-500/10 border-gray-500/20"
                    };
                    const impactLabels = {
                      positive: "ขยับขึ้น (Positive)",
                      negative: "ลดลง (Negative)",
                      neutral: "ทรงตัว (Neutral)"
                    };
                    return (
                      <div key={idx} className="bg-black/40 border border-white/5 p-2 rounded flex flex-col justify-between font-mono text-[10px]">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white uppercase">{mi.asset}</span>
                          <span className="text-gray-500 font-semibold">{mi.confidence}% CONF</span>
                        </div>
                        <span className={`mt-1.5 px-1 py-0.5 text-[9px] rounded text-center border font-bold ${impactColors[mi.impact as "positive" | "negative" | "neutral"]}`}>
                          {impactLabels[mi.impact as "positive" | "negative" | "neutral"]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AI Impact detail tags */}
            {event.ai_analysis && (
              <div className="border-t border-white/5 pt-3 space-y-2 text-[11px] font-sans">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                  ขอบเขตผลกระทบแบ่งตามมิติ
                </div>
                <div className="space-y-1.5 text-gray-300">
                  <div className="bg-black/20 p-2 rounded border border-white/5">
                    <span className="font-bold text-gray-400">ผลกระทบระดับโลก:</span>{" "}
                    {event.ai_analysis.global_impact}
                  </div>
                  <div className="bg-black/20 p-2 rounded border border-white/5">
                    <span className="font-bold text-gray-400">ผลกระทบระดับภูมิภาค:</span>{" "}
                    {event.ai_analysis.regional_impact}
                  </div>
                  <div className="bg-black/20 p-2 rounded border border-white/5">
                    <span className="font-bold text-gray-400">กลุ่มอุตสาหกรรมเป้าหมาย:</span>{" "}
                    {event.ai_analysis.sector_impact}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Related News Tab */
          <div className="space-y-3">
            {event.news_items.length === 0 ? (
              <div className="text-xs text-gray-500 text-center py-8 bg-black/20 rounded">
                ไม่มีข่าวด่วนเพิ่มเติมสำหรับเหตุการณ์ย่อยนี้
              </div>
            ) : (
              <div className="space-y-2.5">
                {event.news_items.map((news) => {
                  const getSourceStyle = (src: string) => {
                    if (src.includes("USGS")) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                    if (src.includes("GDACS")) return "text-blue-400 bg-blue-500/10 border-blue-500/20";
                    if (src.includes("BBC")) return "text-red-400 bg-red-500/10 border-red-500/20";
                    return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
                  };
                  return (
                    <div key={news.id} className="bg-black/40 p-3 rounded border border-white/5 hover:border-cyan-500/30 transition-all space-y-2 text-xs">
                      <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono">
                        <span className={`px-1.5 py-0.5 rounded border text-[8px] font-bold ${getSourceStyle(news.source)}`}>
                          {news.source}
                        </span>
                        <span>
                          {new Date(news.published_at).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-200 hover:text-white leading-snug">
                        {news.title}
                      </h4>
                      {news.summary && (
                        <p className="text-[11px] text-gray-400 leading-relaxed font-sans font-medium">
                          {news.summary}
                        </p>
                      )}
                      {news.url && (
                        <a
                          href={news.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-bold uppercase hover:underline"
                        >
                          <span>อ่านข้อมูลอ้างอิงต้นฉบับ</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Footer watermark */}
      <div className="p-3 border-t border-[#334155] bg-black/60 text-center text-[9px] text-gray-600 font-mono">
        WORLD MONITOR INTELLIGENCE CO. · SECURE DATA STREAM
      </div>
    </div>
  );
}
