"use client";

import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { WorldEvent, MapLayerState, MapMode, EventCategory } from "../types";

let lastMapZoom = 3.5;
let lastMapCenter: [number, number] = [100.5018, 13.7563];

const categoryStyles: Record<EventCategory, { color: string; icon: string }> = {
  war: { color: "#ef4444", icon: "⚔️" },
  cyber: { color: "#00f5ff", icon: "👾" },
  earthquake: { color: "#f87171", icon: "🫨" },
  wildfire: { color: "#f97316", icon: "🔥" },
  volcano: { color: "#dc2626", icon: "🌋" },
  flood: { color: "#3b82f6", icon: "🌊" },
  storm: { color: "#06b6d4", icon: "🌀" },
  heatwave: { color: "#ea580c", icon: "☀️" },
  pollution: { color: "#eab308", icon: "😷" },
  economic: { color: "#10b981", icon: "📊" },
  trade: { color: "#a855f7", icon: "🚢" },
  energy: { color: "#facc15", icon: "⚡" },
  disaster: { color: "#f87171", icon: "🚨" },
  hurricane: { color: "#06b6d4", icon: "🌀" },
  weather: { color: "#0ea5e9", icon: "⛈️" },
  terrorism: { color: "#f43f5e", icon: "💣" },
  maritime: { color: "#2563eb", icon: "⚓" },
  aviation: { color: "#8b5cf6", icon: "✈️" },
  disease: { color: "#10b981", icon: "☣️" },
  politics: { color: "#6366f1", icon: "🏛️" },
  infrastructure: { color: "#eab308", icon: "🏭" },
  space: { color: "#d946ef", icon: "🛰️" },
};

const isLayerEnabled = (category: EventCategory, state: MapLayerState): boolean => {
  const map: Record<EventCategory, keyof MapLayerState | "always"> = {
    war: "conflicts",
    cyber: "cyberBeams",
    earthquake: "earthquake",
    wildfire: "wildfire",
    volcano: "volcano",
    flood: "flood",
    storm: "storm",
    heatwave: "heatwave",
    pollution: "pollution",
    economic: "always",
    trade: "shippingRoutes",
    energy: "pipelines",
    disaster: "earthquake",
    hurricane: "storm",
    weather: "storm",
    terrorism: "conflicts",
    maritime: "shippingRoutes",
    aviation: "flightPaths",
    disease: "pollution",
    politics: "conflicts",
    infrastructure: "powerGrids",
    space: "satelliteHotspots"
  };
  const key = map[category];
  if (key === "always") return true;
  return state[key] ?? true;
};

const hexToRgba = (hex: string, alpha: number) => {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Web Mercator coordinate projection helper
const getScreenPos = (
  lng: number,
  lat: number,
  centerLng: number,
  centerLat: number,
  zoom: number,
  width: number,
  height: number
) => {
  // Handle longitude wrap-around for smooth panning past 180/-180
  let diffLng = lng - centerLng;
  diffLng = ((diffLng + 180) % 360 + 360) % 360 - 180;
  const projectedLng = centerLng + diffLng;

  // Convert to normalized Mercator space (0 to 1)
  const x = (projectedLng + 180) / 360;
  const radLat = (lat * Math.PI) / 180;
  // Standard Mercator projection y-axis calculation
  const y = (1 - Math.log(Math.tan(Math.PI / 4 + radLat / 2)) / Math.PI) / 2;

  const cx = (centerLng + 180) / 360;
  const radCenterLat = (centerLat * Math.PI) / 180;
  const cy = (1 - Math.log(Math.tan(Math.PI / 4 + radCenterLat / 2)) / Math.PI) / 2;

  // Scale factor: world dimensions at zoom Z is 512 * 2^zoom
  const worldSize = 512 * Math.pow(2, zoom);

  const screenX = width / 2 + (x - cx) * worldSize;
  const screenY = height / 2 + (y - cy) * worldSize;

  return { x: screenX, y: screenY };
};

interface DisasterMapProps {
  events: WorldEvent[];
  activeMode: MapMode;
  layerState: MapLayerState;
  selectedEvent: WorldEvent | null;
  onSelectEvent: (event: WorldEvent) => void;
}

export default function DisasterMap({
  events,
  activeMode,
  layerState,
  selectedEvent,
  onSelectEvent,
}: DisasterMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const activePopupRef = useRef<maplibregl.Popup | null>(null);
  const animationRef = useRef<number | null>(null);

  // Memoize filtered events to avoid re-calculating on every animation frame
  const filteredEvents = React.useMemo(() => {
    return events.filter(event => {
      if (activeMode === "conflict") return ["war", "terrorism", "politics"].includes(event.category);
      if (activeMode === "disaster") {
        return ["earthquake", "wildfire", "storm", "flood", "volcano", "heatwave", "disaster", "hurricane", "weather"].includes(event.category);
      }
      if (activeMode === "energy") return ["energy", "infrastructure"].includes(event.category);
      if (activeMode === "trade") return ["trade", "maritime"].includes(event.category);
      if (activeMode === "economic") return event.category === "economic";
      if (activeMode === "cyber") return event.category === "cyber";
      if (activeMode === "climate") {
        return ["pollution", "heatwave", "space", "weather", "disease"].includes(event.category);
      }
      if (activeMode === "aviation") return event.category === "aviation";
      return true; // overview
    });
  }, [events, activeMode]);

  // Keep references to access the latest state in async loop / event handlers
  const filteredEventsRef = useRef<WorldEvent[]>([]);
  useEffect(() => {
    filteredEventsRef.current = filteredEvents;
  }, [filteredEvents]);

  const layerStateRef = useRef<MapLayerState>(layerState);
  useEffect(() => {
    layerStateRef.current = layerState;
  }, [layerState]);

  // Handle canvas sizing for DPR support
  const resizeCanvas = () => {
    if (!canvasRef.current || !mapContainer.current) return;
    const canvas = canvasRef.current;
    const container = mapContainer.current;
    const w = container.clientWidth;
    const h = container.clientHeight;

    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  };

  // Canvas drawing function for high-performance markers rendering
  const drawMarkers = () => {
    if (!map.current || !canvasRef.current || !mapContainer.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = mapContainer.current.clientWidth;
    const h = mapContainer.current.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    // Clear and scale
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);

    const mapCenter = map.current.getCenter();
    const mapZoom = map.current.getZoom();
    const centerLng = mapCenter.lng;
    const centerLat = mapCenter.lat;

    const coordinateCounts: Record<string, number> = {};
    const timestamp = Date.now();

    filteredEventsRef.current.forEach(event => {
      // Layer enabled check
      const isEnabled = isLayerEnabled(event.category, layerStateRef.current);
      if (!isEnabled) return;

      let lng = event.longitude;
      let lat = event.latitude;
      const coordKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;

      // Calculate spiral offset for clustered coordinates
      if (coordinateCounts[coordKey] !== undefined) {
        coordinateCounts[coordKey]++;
        const count = coordinateCounts[coordKey];
        const angle = count * 0.9;
        const distance = 0.08 * Math.sqrt(count);
        lng += distance * Math.cos(angle);
        lat += distance * Math.sin(angle);
      } else {
        coordinateCounts[coordKey] = 0;
      }

      // Convert coordinate using Web Mercator Projection formula
      const pos = getScreenPos(lng, lat, centerLng, centerLat, mapZoom, w, h);

      // Frustum culling: skip rendering if offscreen
      if (pos.x < -50 || pos.x > w + 50 || pos.y < -50 || pos.y > h + 50) {
        return;
      }

      const sizeMultiplier = {
        low: 18,
        medium: 24,
        high: 30,
        critical: 36
      }[event.severity] || 24;

      const style = categoryStyles[event.category] || { color: "#10b981", icon: "⚠️" };

      // 1. Neon pulsing ring
      const pulseScale = (timestamp % 1800) / 1800; // loop animation every 1.8s
      const currentScale = 0.6 + pulseScale * (2.4 - 0.6);
      const currentOpacity = 0.9 * (1 - pulseScale);

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, (sizeMultiplier / 2) * currentScale, 0, 2 * Math.PI);
      ctx.fillStyle = hexToRgba(style.color, currentOpacity);
      ctx.fill();

      // 2. Main core circle
      const radius = (sizeMultiplier / 2) * 0.85;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = style.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#050505";
      ctx.stroke();

      // 3. Category Emoji Icon Text
      ctx.font = `bold ${sizeMultiplier * 0.45}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(style.icon, pos.x, pos.y);
    });

    ctx.restore();
  };

  // 1. Initialize MapLibre GL Map
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    // Dark Matter basemap style (CARTO Dark Matter)
    const mapStyle = {
      version: 8,
      sources: {
        "cartodb-dark": {
          type: "raster",
          tiles: [
            "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
            "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
            "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
            "https://d.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
          ],
          tileSize: 256,
          attribution: "© OpenStreetMap contributors, © CARTO"
        }
      },
      layers: [
        {
          id: "cartodb-dark-layer",
          type: "raster",
          source: "cartodb-dark",
          minzoom: 0,
          maxzoom: 20
        }
      ]
    };

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: mapStyle as any,
      center: lastMapCenter,
      zoom: lastMapZoom,
      minZoom: 1.5,
      maxZoom: 15,
    });

    map.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");

    map.current.on("moveend", () => {
      if (map.current) {
        const center = map.current.getCenter();
        lastMapCenter = [center.lng, center.lat];
      }
    });

    map.current.on("zoomend", () => {
      if (map.current) {
        lastMapZoom = map.current.getZoom();
      }
    });

    // Handle map clicks to trigger popup selection
    map.current.on("click", (e) => {
      if (!map.current || !mapContainer.current) return;
      const clickPt = e.point;
      const mapCenter = map.current.getCenter();
      const mapZoom = map.current.getZoom();
      const w = mapContainer.current.clientWidth;
      const h = mapContainer.current.clientHeight;
      const centerLng = mapCenter.lng;
      const centerLat = mapCenter.lat;

      let clickedEvent: WorldEvent | null = null;
      let minDistance = 20; // click detection radius (in pixels)

      const coordinateCounts: Record<string, number> = {};

      filteredEventsRef.current.forEach(event => {
        const isEnabled = isLayerEnabled(event.category, layerStateRef.current);
        if (!isEnabled) return;

        let lng = event.longitude;
        let lat = event.latitude;
        const coordKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;

        if (coordinateCounts[coordKey] !== undefined) {
          coordinateCounts[coordKey]++;
          const count = coordinateCounts[coordKey];
          const angle = count * 0.9;
          const distance = 0.08 * Math.sqrt(count);
          lng += distance * Math.cos(angle);
          lat += distance * Math.sin(angle);
        } else {
          coordinateCounts[coordKey] = 0;
        }

        const pos = getScreenPos(lng, lat, centerLng, centerLat, mapZoom, w, h);
        const dist = Math.hypot(clickPt.x - pos.x, clickPt.y - pos.y);

        const sizeMultiplier = {
          low: 18,
          medium: 24,
          high: 30,
          critical: 36
        }[event.severity] || 24;

        const hitRadius = Math.max(sizeMultiplier / 2 + 6, 15);

        if (dist < hitRadius && dist < minDistance) {
          minDistance = dist;
          clickedEvent = event;
        }
      });

      if (clickedEvent) {
        onSelectEvent(clickedEvent);
      }
    });

    // Handle cursor style change on hover
    map.current.on("mousemove", (e) => {
      if (!map.current || !mapContainer.current) return;
      const mousePt = e.point;
      const mapCenter = map.current.getCenter();
      const mapZoom = map.current.getZoom();
      const w = mapContainer.current.clientWidth;
      const h = mapContainer.current.clientHeight;
      const centerLng = mapCenter.lng;
      const centerLat = mapCenter.lat;

      let hovering = false;
      const coordinateCounts: Record<string, number> = {};

      for (const event of filteredEventsRef.current) {
        const isEnabled = isLayerEnabled(event.category, layerStateRef.current);
        if (!isEnabled) continue;

        let lng = event.longitude;
        let lat = event.latitude;
        const coordKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;

        if (coordinateCounts[coordKey] !== undefined) {
          coordinateCounts[coordKey]++;
          const count = coordinateCounts[coordKey];
          const angle = count * 0.9;
          const distance = 0.08 * Math.sqrt(count);
          lng += distance * Math.cos(angle);
          lat += distance * Math.sin(angle);
        } else {
          coordinateCounts[coordKey] = 0;
        }

        const pos = getScreenPos(lng, lat, centerLng, centerLat, mapZoom, w, h);
        const dist = Math.hypot(mousePt.x - pos.x, mousePt.y - pos.y);

        const sizeMultiplier = {
          low: 18,
          medium: 24,
          high: 30,
          critical: 36
        }[event.severity] || 24;

        const hitRadius = Math.max(sizeMultiplier / 2 + 6, 15);

        if (dist < hitRadius) {
          hovering = true;
          break;
        }
      }

      map.current.getCanvas().style.cursor = hovering ? "pointer" : "";
    });

    // Resize canvas on map dimensions changes
    map.current.on("resize", () => {
      resizeCanvas();
    });

    map.current.on("load", () => {
      resizeCanvas();
      setMapLoaded(true);
      const m = map.current;
      if (!m) return;

      // Add heatmap sources (GeoJSON placeholders)
      m.addSource("heatmap-source", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      });

      // Add Heatmap Layer
      m.addLayer({
        id: "heatmap-layer",
        type: "heatmap",
        source: "heatmap-source",
        maxzoom: 9,
        paint: {
          "heatmap-weight": ["get", "weight"],
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 9, 3],
          "heatmap-color": [
            "interpolate",
            ["linear"],
            ["heatmap-value"],
            0, "rgba(0,0,0,0)",
            0.2, "rgba(0, 255, 255, 0.15)",
            0.4, "rgba(0, 255, 127, 0.3)",
            0.6, "rgba(255, 255, 0, 0.5)",
            0.8, "rgba(255, 127, 0, 0.7)",
            1.0, "rgba(239, 68, 68, 0.85)"
          ] as any,
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 10, 9, 35],
          "heatmap-opacity": 0.6
        }
      });

      // Add Sources and Layers for Overlays (Pipelines, Trade, Aviation, Cyber)
      // Energy Mode: Pipelines
      m.addSource("pipelines-source", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            // Strait of Malacca Pipeline
            {
              type: "Feature",
              properties: { name: "Malacca Gas Pipe", status: "active" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [98.5, 3.5], [100.5, 2.5], [101.5, 2.0], [103.8, 1.3]
                ]
              }
            },
            // Myanmar-China Gas Pipeline
            {
              type: "Feature",
              properties: { name: "Myanmar-China Gas", status: "active" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [93.5, 20.1], [96.2, 21.9], [99.0, 24.0], [102.7, 25.0]
                ]
              }
            },
            // Gulf of Thailand pipeline
            {
              type: "Feature",
              properties: { name: "Erawan-Rayong Pipeline", status: "active" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [101.3, 9.2], [101.5, 11.0], [101.2, 12.6]
                ]
              }
            }
          ]
        }
      });

      m.addLayer({
        id: "pipelines-layer",
        type: "line",
        source: "pipelines-source",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#facc15",
          "line-width": 2.5,
          "line-opacity": 0.65,
          "line-dasharray": [2, 2]
        }
      });

      // Trade Mode: Shipping Routes
      m.addSource("shipping-source", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            // East Asia Route
            {
              type: "Feature",
              properties: { density: "critical" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [103.8, 1.25], [105.0, 3.0], [109.0, 10.0], [115.0, 18.0], [121.0, 24.0], [126.0, 33.0], [139.0, 35.5]
                ]
              }
            },
            // Indian Ocean Route
            {
              type: "Feature",
              properties: { density: "high" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [103.8, 1.25], [100.0, 1.0], [95.0, 2.0], [80.0, 6.0], [60.0, 12.0], [43.0, 12.5]
                ]
              }
            }
          ]
        }
      });

      m.addLayer({
        id: "shipping-layer",
        type: "line",
        source: "shipping-source",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#38bdf8",
          "line-width": 1.5,
          "line-opacity": 0.5,
        }
      });

      // Cyber Mode: Cyber attack arcs
      m.addSource("cyber-source", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: { type: "attack" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [120.9842, 14.5995], [100.5018, 13.7563] // Manila to Bangkok
                ]
              }
            },
            {
              type: "Feature",
              properties: { type: "attack" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [121.5654, 25.0330], [103.8198, 1.3521] // Taipei to Singapore
                ]
              }
            },
            {
              type: "Feature",
              properties: { type: "attack" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [108.20, 16.05], [100.5018, 13.7563] // Vietnam to Bangkok
                ]
              }
            }
          ]
        }
      });

      m.addLayer({
        id: "cyber-layer",
        type: "line",
        source: "cyber-source",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#06b6d4",
          "line-width": 2,
          "line-opacity": 0.8,
        }
      });

      // Aviation Mode: Flight Paths
      m.addSource("aviation-source", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: { code: "TG600" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [100.75, 13.69], [105.0, 15.0], [110.0, 18.0], [114.15, 22.3] // BKK to HKG
                ]
              }
            },
            {
              type: "Feature",
              properties: { code: "SQ975" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [100.75, 13.69], [101.5, 8.0], [103.0, 4.0], [103.99, 1.35] // BKK to SIN
                ]
              }
            }
          ]
        }
      });

      m.addLayer({
        id: "aviation-layer",
        type: "line",
        source: "aviation-source",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#a855f7",
          "line-width": 1.5,
          "line-opacity": 0.5,
        }
      });

      // Conflict Mode: Frontlines
      m.addSource("conflict-source", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            // Border tension lines
            {
              type: "Feature",
              properties: { type: "tension" },
              geometry: {
                type: "LineString",
                coordinates: [
                  [34.5, 31.5], [35.0, 32.5], [35.5, 33.2]
                ]
              }
            }
          ]
        }
      });

      m.addLayer({
        id: "conflict-layer",
        type: "line",
        source: "conflict-source",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#ef4444",
          "line-width": 3,
          "line-opacity": 0.7,
        }
      });
    });

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (activePopupRef.current) {
        activePopupRef.current.remove();
        activePopupRef.current = null;
      }
    };
  }, []);

  // Helper to open a MapLibre GL popup at specific coordinates
  const openPopup = (event: WorldEvent, lng: number, lat: number, style: any, sizeMultiplier: number) => {
    if (!map.current) return;
    
    // Close existing popup if any
    if (activePopupRef.current) {
      activePopupRef.current.remove();
    }
    
    // Prepare popup content in Thai
    const newsHTML = event.news_items && event.news_items.length > 0
      ? event.news_items.map(news => `
          <div style="margin-top: 5px; padding: 6px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 6px;">
            <div style="font-weight: bold; color: #f3f4f6; font-size: 9px; line-height: 1.3;">${news.title}</div>
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 8px; color: #9ca3af; margin-top: 4px; font-family: monospace;">
              <span style="font-weight: bold; color: ${
                news.source.includes("USGS") ? "#10b981" :
                news.source.includes("GDACS") ? "#3b82f6" :
                news.source.includes("BBC") ? "#ef4444" : "#06b6d4"
              }">${news.source}</span>
              ${news.url ? `<a href="${news.url}" target="_blank" rel="noopener noreferrer" style="color: #06b6d4; text-decoration: none; font-weight: bold; cursor: pointer;">เปิดข่าว ↗</a>` : ""}
            </div>
          </div>
        `).join("")
      : `<div style="font-size: 9px; color: #4b5563; font-style: italic; margin-top: 6px; text-align: center;">ไม่มีข้อมูลข่าวสารแนบอ้างอิง</div>`;

    const popupHTML = `
      <div style="width: 240px; font-family: system-ui, -apple-system, sans-serif; cursor: default;">
        <div style="display: flex; align-items: center; gap: 6px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 6px; margin-bottom: 6px;">
          <span style="font-size: 14px;">${style.icon}</span>
          <span style="font-weight: bold; font-size: 11px; color: #ffffff; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px;" title="${event.title}">${event.title}</span>
        </div>
        <div style="font-size: 10px; color: #d1d5db; line-height: 1.4; margin-bottom: 6px; max-height: 60px; overflow-y: auto;">
          ${event.description || "ไม่มีรายละเอียดสถานการณ์"}
        </div>
        <div style="font-size: 9px; font-family: monospace; color: #9ca3af; display: flex; align-items: center; gap: 4px; background: rgba(0,0,0,0.3); padding: 4px; border-radius: 4px;">
          📍 <span style="font-weight: bold; color: #06b6d4;">${event.location_name}</span>
        </div>
        <div style="margin-top: 8px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 6px;">
          <div style="font-size: 9px; font-weight: bold; color: #06b6d4; display: flex; align-items: center; gap: 4px;">📰 ข้อมูลข่าวและหลักฐานอ้างอิง:</div>
          <div style="max-height: 90px; overflow-y: auto; margin-top: 4px; padding-right: 2px;">
            ${newsHTML}
          </div>
        </div>
      </div>
    `;

    const popup = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: true,
      className: "custom-maplibre-popup",
      maxWidth: "300px",
      offset: [0, -sizeMultiplier / 2]
    })
      .setLngLat([lng, lat])
      .setHTML(popupHTML)
      .addTo(map.current);

    // Listen to when popup is closed by user
    popup.on("close", () => {
      if (activePopupRef.current === popup) {
        activePopupRef.current = null;
      }
    });

    activePopupRef.current = popup;
  };

  // 2. Fly to Selected Event
  useEffect(() => {
    if (!map.current || !selectedEvent) return;
    map.current.flyTo({
      center: [selectedEvent.longitude, selectedEvent.latitude],
      zoom: 6.5,
      speed: 1.2,
      essential: true
    });
  }, [selectedEvent]);

  // 3. Open Popup for Selected Event
  useEffect(() => {
    if (!map.current || !selectedEvent || !mapLoaded) {
      if (activePopupRef.current) {
        activePopupRef.current.remove();
        activePopupRef.current = null;
      }
      return;
    }

    const sizeMultiplier = {
      low: 18,
      medium: 24,
      high: 30,
      critical: 36
    }[selectedEvent.severity] || 24;

    const style = categoryStyles[selectedEvent.category] || { color: "#10b981", icon: "⚠️" };

    // Calculate exact spiral position for popup anchor
    let lng = selectedEvent.longitude;
    let lat = selectedEvent.latitude;
    const coordinateCounts: Record<string, number> = {};

    for (const ev of filteredEvents) {
      // check enabled status
      const isEnabled = isLayerEnabled(ev.category, layerState);
      if (!isEnabled) continue;

      let evLng = ev.longitude;
      let evLat = ev.latitude;
      const coordKey = `${evLat.toFixed(2)},${evLng.toFixed(2)}`;

      let finalLng = evLng;
      let finalLat = evLat;

      if (coordinateCounts[coordKey] !== undefined) {
        coordinateCounts[coordKey]++;
        const count = coordinateCounts[coordKey];
        const angle = count * 0.9;
        const distance = 0.08 * Math.sqrt(count);
        finalLng += distance * Math.cos(angle);
        finalLat += distance * Math.sin(angle);
      } else {
        coordinateCounts[coordKey] = 0;
      }

      if (ev.id === selectedEvent.id) {
        lng = finalLng;
        lat = finalLat;
        break;
      }
    }

    openPopup(selectedEvent, lng, lat, style, sizeMultiplier);

  }, [selectedEvent, filteredEvents, mapLoaded, layerState]);

  // 4. Set up Canvas Render Loop at 60fps for Neon Pulse and position updates
  useEffect(() => {
    const renderLoop = () => {
      drawMarkers();
      animationRef.current = requestAnimationFrame(renderLoop);
    };

    if (mapLoaded) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      renderLoop();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [mapLoaded]);

  // 5. Handle Heatmaps & Overlays Visibility based on Active Mode
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    const m = map.current;

    // Heatmap points source
    const source = m.getSource("heatmap-source") as maplibregl.GeoJSONSource;
    if (source) {
      const features: any[] = [];

      // If climate/disaster active, or heatmap layers checked in layerState
      if (layerState.aqiHeatmap || activeMode === "climate") {
        features.push(
          { type: "Feature", properties: { weight: 0.9 }, geometry: { type: "Point", coordinates: [100.5018, 13.7563] } }, // Bangkok
          { type: "Feature", properties: { weight: 1.0 }, geometry: { type: "Point", coordinates: [98.9853, 18.7883] } }   // Chiang Mai
        );
      }

      if (layerState.tempHeatmap || activeMode === "climate") {
        features.push(
          { type: "Feature", properties: { weight: 0.8 }, geometry: { type: "Point", coordinates: [102.74, 17.88] } },  // Udon Thani
          { type: "Feature", properties: { weight: 0.95 }, geometry: { type: "Point", coordinates: [77.20, 28.61] } }   // New Delhi
        );
      }

      if (layerState.satelliteHotspots || activeMode === "disaster") {
        features.push(
          { type: "Feature", properties: { weight: 0.9 }, geometry: { type: "Point", coordinates: [97.96, 19.30] } },   // Mae Hong Son
          { type: "Feature", properties: { weight: 0.8 }, geometry: { type: "Point", coordinates: [112.95, -2.53] } }   // Kalimantan
        );
      }

      source.setData({ type: "FeatureCollection", features });
    }

    // Toggle overlay lines layers visibility depending on the active map mode
    m.setLayoutProperty("pipelines-layer", "visibility", (activeMode === "energy" || layerState.pipelines) ? "visible" : "none");
    m.setLayoutProperty("shipping-layer", "visibility", (activeMode === "trade" || layerState.shippingRoutes) ? "visible" : "none");
    m.setLayoutProperty("cyber-layer", "visibility", (activeMode === "cyber" || layerState.cyberBeams) ? "visible" : "none");
    m.setLayoutProperty("aviation-layer", "visibility", (activeMode === "aviation" || layerState.flightPaths) ? "visible" : "none");
    m.setLayoutProperty("conflict-layer", "visibility", (activeMode === "conflict" || layerState.conflicts) ? "visible" : "none");

    const isAnyHeatmapActive = layerState.aqiHeatmap || layerState.tempHeatmap || layerState.satelliteHotspots || activeMode === "climate";
    m.setLayoutProperty("heatmap-layer", "visibility", isAnyHeatmapActive ? "visible" : "none");

  }, [activeMode, layerState, mapLoaded]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" />
      
      {/* Canvas layer overlay for high performance and custom Mercator coordinates tracking */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* Map Command Center Overlay Details */}
      <div className="absolute top-4 right-16 z-20 flex flex-col gap-1 items-end pointer-events-none font-mono text-[9px] text-gray-500 bg-black/60 px-2 py-1.5 rounded border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>PROJECTION: MERCATOR</span>
        </div>
        <div>GRID STABILITY: 100%</div>
        <div>active_mode: {activeMode.toUpperCase()}</div>
      </div>

      <div className="absolute bottom-2 left-2 z-20 text-[9px] text-gray-600 bg-black/60 px-1.5 py-0.5 rounded font-mono border border-white/5">
        MapLibre GL · CARTO Dark Basemap
      </div>
    </div>
  );
}
