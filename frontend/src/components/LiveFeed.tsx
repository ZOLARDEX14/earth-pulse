"use client";

import React from "react";
import { WorldEvent } from "../types";
import { Bell } from "lucide-react";

interface LiveFeedProps {
  events: WorldEvent[];
  selectedEvent: WorldEvent | null;
  onSelectEvent: (event: WorldEvent) => void;
  newEventId: number | null; // For flashing animation on new real-time items
}

export default function LiveFeed({
  events,
  selectedEvent,
  onSelectEvent,
  newEventId,
}: LiveFeedProps) {

  // Helper to format severity in Thai
  const severityBadge = (sev: WorldEvent["severity"]) => {
    const configs = {
      low: { bg: "bg-green-500/10 text-green-400 border-green-500/20", label: "ปกติ" },
      medium: { bg: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20", label: "ปานกลาง" },
      high: { bg: "bg-orange-500/10 text-orange-400 border-orange-500/20", label: "รุนแรง" },
      critical: { bg: "bg-red-500/10 text-red-400 border-red-500/20", label: "วิกฤต" },
    };
    const c = configs[sev] || configs.medium;
    return (
      <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${c.bg}`}>
        {c.label}
      </span>
    );
  };

  const typeIcons = {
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

  // Format relative time in Thai
  const timeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const secs = Math.floor((Date.now() - date.getTime()) / 1000);
    if (secs < 5) return "เมื่อสักครู่";
    if (secs < 60) return `${secs} วินาทีที่แล้ว`;
    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins} นาทีที่แล้ว`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    return date.toLocaleDateString("th-TH", { month: "short", day: "numeric" });
  };

  return (
    <div className="glass-panel w-full h-44 flex flex-col select-none text-gray-200">
      {/* Header */}
      <div className="px-4 py-2 bg-black/30 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-cyan-400 animate-bounce" />
          <span className="font-bold text-xs uppercase tracking-wider">
            Live Alert Feed (สัญญาณสดจากทั่วโลก)
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          <span>CONNECTED TO PULSE STREAM</span>
        </div>
      </div>

      {/* Horizontal Scroller */}
      <div className="flex-1 overflow-x-auto flex items-center gap-3.5 px-4 py-3 scrollbar-thin">
        {events.length === 0 ? (
          <div className="w-full text-center text-xs text-gray-500 py-6">
            ไม่พบเหตุการณ์ที่ค้นหา
          </div>
        ) : (
          events.map((event) => {
            const isSelected = selectedEvent?.id === event.id;
            const isNew = event.id === newEventId;
            const icon = typeIcons[event.category] || "⚠️";

            return (
              <button
                key={event.id}
                onClick={() => onSelectEvent(event)}
                className={`flex-shrink-0 w-72 h-[100px] text-left p-3 rounded transition-all duration-200 flex flex-col justify-between border ${
                  isSelected
                    ? "bg-cyan-500/10 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)] text-white"
                    : isNew
                    ? "bg-red-500/10 border-red-500 animate-pulse text-white shadow-[0_0_10px_rgba(239,68,68,0.15)]"
                    : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10"
                }`}
              >
                {/* Meta Row */}
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">{icon}</span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {event.location_name.split(",")[0]}
                    </span>
                  </div>
                  {severityBadge(event.severity)}
                </div>

                {/* Title */}
                <div className="text-xs font-semibold line-clamp-2 text-gray-200 group-hover:text-white leading-snug">
                  {event.title}
                </div>

                {/* Bottom Row */}
                <div className="flex items-center justify-between w-full text-[10px] text-gray-500 font-mono">
                  <span>
                    Lat: {event.latitude.toFixed(2)} Lon: {event.longitude.toFixed(2)}
                  </span>
                  <span>{timeAgo(event.created_at)}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
