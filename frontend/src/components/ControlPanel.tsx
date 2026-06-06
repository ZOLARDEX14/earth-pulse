"use client";

import React from "react";
import { MapLayerState } from "../types";
import { Shield, Eye, Settings, MapPin, Activity, Thermometer, CloudFog, Flame } from "lucide-react";

interface ControlPanelProps {
  layerState: MapLayerState;
  onChangeLayer: (name: keyof MapLayerState) => void;
}

export default function ControlPanel({ layerState, onChangeLayer }: ControlPanelProps) {
  
  const disasterLayers = [
    { key: "earthquake", label: "แผ่นดินไหว", icon: "🌋", color: "bg-red-500 shadow-red-500/50" },
    { key: "wildfire", label: "ไฟป่า", icon: "🔥", color: "bg-orange-500 shadow-orange-500/50" },
    { key: "storm", label: "พายุ / มรสุม", icon: "🌀", color: "bg-cyan-500 shadow-cyan-500/50" },
    { key: "flood", label: "น้ำท่วม", icon: "💧", color: "bg-blue-500 shadow-blue-500/50" },
    { key: "volcano", label: "ภูเขาไฟระเบิด", icon: "🌋", color: "bg-red-700 shadow-red-700/50" },
    { key: "pm25", label: "ฝุ่น PM2.5", icon: "😷", color: "bg-yellow-500 shadow-yellow-500/50" },
    { key: "heatwave", label: "คลื่นความร้อน", icon: "☀️", color: "bg-amber-600 shadow-amber-600/50" },
  ] as const;

  const heatmapLayers = [
    { key: "aqiHeatmap", label: "แผนที่ฝุ่นละออง AQI", icon: <CloudFog size={16} className="text-yellow-400" /> },
    { key: "tempHeatmap", label: "แผนที่อุณหภูมิผิวโลก", icon: <Thermometer size={16} className="text-red-400" /> },
    { key: "satelliteHotspots", label: "จุดความร้อนจากดาวเทียม", icon: <Flame size={16} className="text-orange-400" /> },
  ] as const;

  return (
    <div className="glass-panel w-72 h-full flex flex-col select-none text-gray-200">
      {/* Panel Header */}
      <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-black/20">
        <Settings size={18} className="text-brandCyan animate-pulse" />
        <span className="font-bold text-sm tracking-wider uppercase">เลเยอร์แสดงผล</span>
      </div>

      {/* Disaster Categories Section */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <div className="flex items-center gap-1.5 mb-2.5 text-[11px] text-gray-400 uppercase tracking-widest font-semibold">
            <MapPin size={12} className="text-gray-400" />
            <span>ตำแหน่งภัยพิบัติ</span>
          </div>
          <div className="space-y-1.5">
            {disasterLayers.map(({ key, label, icon, color }) => {
              const active = layerState[key];
              return (
                <button
                  key={key}
                  onClick={() => onChangeLayer(key)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-all duration-150 ${
                    active ? "bg-white/5 text-white" : "hover:bg-white/5 text-gray-400"
                  }`}
                >
                  {/* Status Indicator Dot */}
                  <span className={`w-2 h-2 rounded-full shadow-lg ${active ? color : "bg-gray-700"}`} />
                  
                  {/* Icon & Label */}
                  <span className="text-sm flex-1 flex items-center gap-2">
                    <span className="text-xs">{icon}</span>
                    <span>{label}</span>
                  </span>

                  {/* Eye Toggle Status */}
                  <Eye size={14} className={active ? "text-brandCyan" : "text-gray-600"} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/5 my-4" />

        {/* Heatmaps Section */}
        <div>
          <div className="flex items-center gap-1.5 mb-2.5 text-[11px] text-gray-400 uppercase tracking-widest font-semibold">
            <Activity size={12} className="text-gray-400" />
            <span>แผนที่ความร้อน (Heatmaps)</span>
          </div>
          <div className="space-y-1.5">
            {heatmapLayers.map(({ key, label, icon }) => {
              const active = layerState[key];
              return (
                <button
                  key={key}
                  onClick={() => onChangeLayer(key)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-all duration-150 ${
                    active ? "bg-cyan-500/10 text-white border border-cyan-500/20" : "hover:bg-white/5 text-gray-400 border border-transparent"
                  }`}
                >
                  {/* Icon */}
                  <div>{icon}</div>
                  
                  {/* Label */}
                  <span className="text-xs flex-1 truncate">{label}</span>

                  {/* Checkbox status */}
                  <div className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center transition-all ${
                    active ? "border-brandCyan bg-brandCyan/20" : "border-gray-600"
                  }`}>
                    {active && <div className="w-1.5 h-1.5 rounded-sm bg-brandCyan" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="p-4 border-t border-white/5 bg-black/10 text-[11px] text-gray-500 space-y-1">
        <div className="flex items-center gap-1">
          <Shield size={12} className="text-brandCyan" />
          <span>ระบบป้องกันภัยส่วนภูมิภาค</span>
        </div>
        <div>อัปเดตข้อมูลอัตโนมัติจากเครือข่ายดาวเทียมตรวจวัดสิ่งแวดล้อมโลก</div>
      </div>
    </div>
  );
}
