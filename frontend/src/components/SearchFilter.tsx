"use client";

import React from "react";
import { Search, SlidersHorizontal, ShieldAlert } from "lucide-react";

interface SearchFilterProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  typeFilter: string;
  onTypeChange: (type: string) => void;
  severityFilter: string;
  onSeverityChange: (severity: string) => void;
}

export default function SearchFilter({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeChange,
  severityFilter,
  onSeverityChange,
}: SearchFilterProps) {

  const disasterTypes = [
    { value: "all", label: "ทุกประเภท" },
    { value: "war", label: "⚔️ สงคราม/ความมั่นคง" },
    { value: "cyber", label: "👾 ภัยไซเบอร์" },
    { value: "earthquake", label: "🫨 แผ่นดินไหว" },
    { value: "wildfire", label: "🔥 ไฟป่า" },
    { value: "flood", label: "🌊 น้ำท่วม" },
    { value: "storm", label: "🌀 พายุ" },
    { value: "hurricane", label: "🌀 พายุหมุน/ไต้ฝุ่น" },
    { value: "volcano", label: "🌋 ภูเขาไฟระเบิด" },
    { value: "weather", label: "⛈️ สภาพอากาศสุดขั้ว" },
    { value: "terrorism", label: "💣 การก่อการร้าย" },
    { value: "economic", label: "📊 เศรษฐกิจและการเงิน" },
    { value: "maritime", label: "⚓ ภัยพิบัติทางทะเล" },
    { value: "aviation", label: "✈️ ภัยพิบัติทางอากาศ" },
    { value: "disease", label: "☣️ โรคระบาด" },
    { value: "politics", label: "🏛️ การเมืองและการทูต" },
    { value: "infrastructure", label: "🏭 โครงสร้างพื้นฐาน" },
    { value: "space", label: "🛰️ สภาพอากาศอวกาศ" },
    { value: "disaster", label: "🚨 ภัยพิบัติธรรมชาติ" },
  ];

  const severities = [
    { value: "all", label: "ทุกระดับความรุนแรง" },
    { value: "low", label: "🟢 ปกติ" },
    { value: "medium", label: "🟡 ปานกลาง" },
    { value: "high", label: "🟠 รุนแรง" },
    { value: "critical", label: "🔴 วิกฤต" },
  ];

  return (
    <div className="glass-panel w-full p-3 flex flex-col md:flex-row items-center gap-3 text-sm text-gray-200">
      
      {/* Brand Kicker inside search */}
      <div className="flex items-center gap-2 border-r border-white/10 pr-3.5 hidden md:flex shrink-0">
        <ShieldAlert size={20} className="text-brandCyan animate-pulse" />
        <span className="font-bold text-base bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          EARTH PULSE
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative flex-1 w-full">
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
          <Search size={16} />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ค้นหาตามพิกัด, ประเทศ, เมือง หรือประเภทภัยพิบัติ..."
          className="w-full bg-black/40 border border-white/5 focus:border-brandCyan/40 focus:ring-1 focus:ring-brandCyan/20 rounded pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 outline-none transition-all"
        />
      </div>

      {/* Filter Controls */}
      <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
        
        {/* Disaster Type Selector */}
        <div className="relative w-1/2 md:w-44">
          <select
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full bg-black/40 border border-white/5 focus:border-brandCyan/40 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer appearance-none transition-all"
          >
            {disasterTypes.map((t) => (
              <option key={t.value} value={t.value} className="bg-background text-white">
                {t.label}
              </option>
            ))}
          </select>
          <span className="absolute right-3 inset-y-0 flex items-center pointer-events-none text-gray-500 text-[10px]">
            ▼
          </span>
        </div>

        {/* Severity Selector */}
        <div className="relative w-1/2 md:w-44">
          <select
            value={severityFilter}
            onChange={(e) => onSeverityChange(e.target.value)}
            className="w-full bg-black/40 border border-white/5 focus:border-brandCyan/40 rounded px-3 py-2 text-xs text-white outline-none cursor-pointer appearance-none transition-all"
          >
            {severities.map((s) => (
              <option key={s.value} value={s.value} className="bg-background text-white">
                {s.label}
              </option>
            ))}
          </select>
          <span className="absolute right-3 inset-y-0 flex items-center pointer-events-none text-gray-500 text-[10px]">
            ▼
          </span>
        </div>

        {/* Sliders Indicator */}
        <div className="p-2 border border-white/5 rounded bg-black/20 text-gray-400 hidden md:block">
          <SlidersHorizontal size={14} />
        </div>
      </div>
    </div>
  );
}
