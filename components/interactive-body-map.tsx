"use client";

import React, { useState, useCallback } from "react";
import { Maximize2, Check, ZoomIn, ZoomOut } from "lucide-react";
import { useTranslations } from "@/lib/use-translations";

interface BodyRegion {
  id: string
  label: string
  path: string
  center: { x: number; y: number }
  rect?: { x: number; y: number; w: number; h: number }
}

/* ── Full-body regions (default mode) ── */
const FULL_BODY_REGIONS: BodyRegion[] = [
  {
    id: "head",
    label: "Head",
    path: "M 148,8 C 130,8 116,22 114,40 L 113,56 C 113,74 128,88 148,88 C 168,88 183,74 183,56 L 182,40 C 180,22 166,8 148,8 Z",
    center: { x: 148, y: 48 },
  },
  {
    id: "neck",
    label: "Neck",
    path: "M 136,88 L 136,108 C 136,112 140,114 148,114 C 156,114 160,112 160,108 L 160,88 Z",
    center: { x: 148, y: 100 },
  },
  {
    id: "left-shoulder",
    label: "Left Shoulder",
    path: "M 136,108 L 100,120 C 92,123 88,128 86,134 L 98,132 L 120,122 L 136,114 Z",
    center: { x: 110, y: 120 },
  },
  {
    id: "right-shoulder",
    label: "Right Shoulder",
    path: "M 160,108 L 196,120 C 204,123 208,128 210,134 L 198,132 L 176,122 L 160,114 Z",
    center: { x: 186, y: 120 },
  },
  {
    id: "chest",
    label: "Chest",
    path: "M 120,114 L 120,170 C 120,172 124,174 148,174 C 172,174 176,172 176,170 L 176,114 C 176,112 168,110 148,110 C 128,110 120,112 120,114 Z",
    center: { x: 148, y: 144 },
  },
  {
    id: "upper-abdomen",
    label: "Upper Abdomen",
    path: "M 120,174 L 118,210 C 118,212 128,214 148,214 C 168,214 178,212 178,210 L 176,174 Z",
    center: { x: 148, y: 194 },
  },
  {
    id: "lower-abdomen",
    label: "Lower Abdomen",
    path: "M 118,214 L 116,258 C 116,262 128,264 148,264 C 168,264 180,262 180,258 L 178,214 Z",
    center: { x: 148, y: 238 },
  },
  {
    id: "left-arm",
    label: "Left Arm",
    path: "M 86,134 L 74,200 L 66,260 L 60,300 L 50,340 C 48,348 52,352 58,350 L 68,312 L 78,260 L 88,200 L 98,134 Z",
    center: { x: 74, y: 230 },
  },
  {
    id: "right-arm",
    label: "Right Arm",
    path: "M 210,134 L 222,200 L 230,260 L 236,300 L 246,340 C 248,348 244,352 238,350 L 228,312 L 218,260 L 208,200 L 198,134 Z",
    center: { x: 222, y: 230 },
  },
  {
    id: "hip",
    label: "Hip / Pelvis",
    path: "M 116,258 L 112,290 C 112,296 126,300 148,300 C 170,296 184,296 184,290 L 180,258 Z",
    center: { x: 148, y: 278 },
  },
  {
    id: "left-thigh",
    label: "Left Thigh",
    path: "M 112,290 L 106,360 L 108,400 L 118,400 L 126,360 L 132,300 C 126,300 118,296 112,290 Z",
    center: { x: 118, y: 345 },
  },
  {
    id: "right-thigh",
    label: "Right Thigh",
    path: "M 184,290 L 190,360 L 188,400 L 178,400 L 170,360 L 164,300 C 170,300 178,296 184,290 Z",
    center: { x: 178, y: 345 },
  },
  {
    id: "left-leg",
    label: "Left Leg",
    path: "M 106,400 L 102,460 L 100,510 L 98,540 C 96,548 100,554 108,554 L 112,540 L 114,510 L 116,460 L 118,400 Z",
    center: { x: 108, y: 470 },
  },
  {
    id: "right-leg",
    label: "Right Leg",
    path: "M 190,400 L 194,460 L 196,510 L 198,540 C 200,548 196,554 188,554 L 184,540 L 182,510 L 180,460 L 178,400 Z",
    center: { x: 188, y: 470 },
  },
]

/* ── Abdomen-focused regions (9-region grid) ── */
const ABDOMEN_REGIONS: BodyRegion[] = [
  // Row 1: Upper
  {
    id: "right-hypochondrium",
    label: "Right Hypochondrium",
    path: "",
    rect: { x: 52, y: 122, w: 91, h: 99 },
    center: { x: 97, y: 171 },
  },
  {
    id: "epigastric",
    label: "Epigastric Region",
    path: "",
    rect: { x: 147, y: 122, w: 86, h: 99 },
    center: { x: 190, y: 171 },
  },
  {
    id: "left-hypochondrium",
    label: "Left Hypochondrium",
    path: "",
    rect: { x: 237, y: 122, w: 91, h: 99 },
    center: { x: 283, y: 171 },
  },
  // Row 2: Middle
  {
    id: "right-lumbar",
    label: "Right Lumbar",
    path: "",
    rect: { x: 52, y: 225, w: 91, h: 92 },
    center: { x: 97, y: 271 },
  },
  {
    id: "umbilical",
    label: "Umbilical Region",
    path: "",
    rect: { x: 147, y: 225, w: 86, h: 92 },
    center: { x: 190, y: 271 },
  },
  {
    id: "left-lumbar",
    label: "Left Lumbar",
    path: "",
    rect: { x: 237, y: 225, w: 91, h: 92 },
    center: { x: 283, y: 271 },
  },
  // Row 3: Lower
  {
    id: "right-iliac",
    label: "Right Iliac Region",
    path: "",
    rect: { x: 52, y: 321, w: 91, h: 97 },
    center: { x: 97, y: 369 },
  },
  {
    id: "hypogastrium",
    label: "Hypogastrium",
    path: "",
    rect: { x: 147, y: 321, w: 86, h: 97 },
    center: { x: 190, y: 369 },
  },
  {
    id: "left-iliac",
    label: "Left Iliac Region",
    path: "",
    rect: { x: 237, y: 321, w: 91, h: 97 },
    center: { x: 283, y: 369 },
  },
]

interface InteractiveBodyMapProps {
  title?: string
  onConfirm?: (bodyPart: string, painLevel: number) => void
  isInteractive?: boolean
  mode?: "full-body" | "abdomen"
}

export function InteractiveBodyMap({
  title,
  onConfirm,
  isInteractive = true,
  mode = "full-body",
}: InteractiveBodyMapProps) {
  const { t } = useTranslations();
  const regions = mode === "abdomen" ? ABDOMEN_REGIONS : FULL_BODY_REGIONS;
  const viewBox = mode === "abdomen" ? "0 0 380 500" : "0 0 296 570"

  const [selectedRegion, setSelectedRegion] = useState<BodyRegion | null>(null)
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null)
  const [painLevel, setPainLevel] = useState(5)
  const [zoom, setZoom] = useState(1)
  const [confirmed, setConfirmed] = useState(false)

  const handleRegionClick = useCallback(
    (region: BodyRegion) => {
      if (!isInteractive || confirmed) return
      setSelectedRegion(region)
      setPainLevel(5)
    },
    [isInteractive, confirmed]
  )

  const handleConfirm = useCallback(() => {
    if (selectedRegion && onConfirm) {
      setConfirmed(true)
      onConfirm(selectedRegion.label, painLevel)
    }
  }, [selectedRegion, painLevel, onConfirm])

  const painColor = painLevel <= 3 ? "#22c55e" : painLevel <= 6 ? "#f59e0b" : "#ef4444"
  const painGradient =
    painLevel <= 3
      ? "from-green-400 to-green-500"
      : painLevel <= 6
      ? "from-amber-400 to-orange-500"
      : "from-red-400 to-red-600"

  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-[rgba(15,18,26,0.88)] dark:shadow-[0_20px_70px_-35px_rgba(0,0,0,0.9)]">
      {/* Header */}
      <div className="relative z-20 flex items-center justify-between border-b border-gray-50 bg-white px-6 py-4 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-2.5">
          <div className="rounded-full bg-[#ffefe6] p-1.5 text-[#ff6b00] dark:bg-orange-500/10">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="12" cy="5" r="1.5" />
              <path d="m9 20 3-6 3 6" />
              <path d="m6 8 6-2 6 2" />
              <path d="M12 10v4" />
            </svg>
          </div>
          <span className="text-[15px] font-bold tracking-tight text-gray-900 dark:text-white">
            {title || (mode === "abdomen" ? t("widget.abdominalPainMap") : t("widget.interactiveBodyMap"))}
          </span>
        </div>
        <button className="text-gray-400 transition-colors hover:text-gray-900 dark:hover:text-white">
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Map Area */}
      <div
        className="relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#fdfaf8] to-[#f8f4f0] dark:from-[#11141d] dark:to-[#0b0d14]"
        style={{ height: mode === "abdomen" ? "420px" : "480px" }}
      >
        {/* Zoom Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-1.5 z-20">
          <button
            onClick={() => setZoom((z) => Math.min(z + 0.15, 1.6))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-100 bg-white text-gray-500 shadow-sm transition-all hover:text-gray-900 hover:shadow-md active:scale-95 dark:border-white/10 dark:bg-white/10 dark:text-gray-300 dark:hover:text-white"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z - 0.15, 0.7))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-100 bg-white text-gray-500 shadow-sm transition-all hover:text-gray-900 hover:shadow-md active:scale-95 dark:border-white/10 dark:bg-white/10 dark:text-gray-300 dark:hover:text-white"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        {/* SVG Body / Abdomen Grid */}
        <svg
          viewBox={viewBox}
          className="transition-transform duration-300 ease-out"
          style={{
            height: "88%",
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
          }}
        >
          <defs>
            <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2ddd8" />
              <stop offset="100%" stopColor="#cdc7c0" />
            </linearGradient>
            <linearGradient id="torsoGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbe2d1" />
              <stop offset="50%" stopColor="#f3ccad" />
              <stop offset="100%" stopColor="#dfa77e" />
            </linearGradient>
            <linearGradient id="torsoGradDark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cda58a" />
              <stop offset="50%" stopColor="#a77a5b" />
              <stop offset="100%" stopColor="#87583a" />
            </linearGradient>
            <filter id="bodyShadow">
              <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.08" />
            </filter>
            <filter id="torsoShadow">
              <feDropShadow dx="0" dy="12" stdDeviation="16" floodOpacity="0.06" />
            </filter>
            <radialGradient id="painPulse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="boxGlow" cx="50%" cy="50%" r="70%">
              <stop offset="0%" stopColor="#ff5500" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#ff8800" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="massiveGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff5500" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#ff7b00" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Abdomen mode: zoomed-in torso view */}
          {mode === "abdomen" && (
            <g opacity="1" filter="url(#torsoShadow)">
              {/* Torso Base */}
              <path
                d="M 40,20
                   C 120,50 260,50 340,20
                   C 380,100 370,160 340,220
                   C 330,260 330,300 360,350
                   C 390,420 330,480 240,490
                   C 210,500 170,500 140,490
                   C 50,480 -10,420 20,350
                   C 50,300 50,260 40,220
                   C 10,160 0,100 40,20
                   Z"
                fill="url(#bodyGrad)"
                stroke="rgba(0,0,0,0.05)"
                strokeWidth="1.5"
                className="fill-[url(#torsoGrad)] dark:fill-[url(#torsoGradDark)]"
              />
              {/* Pectoral Lines (Chest) */}
              <path 
                d="M 100,110 Q 145,135 190,120 Q 235,135 280,110" 
                fill="none" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                className="stroke-black/10 dark:stroke-black/20"
              />
              {/* Navel */}
              <circle 
                cx="190" 
                cy="271" 
                r="4.5" 
                className="fill-black/10 dark:fill-black/20"
              />
              {/* Anatomical Grid Lines (Subtle) */}
              <path
                d="M 145,120 L 145,420 M 235,120 L 235,420 M 50,223 L 330,223 M 50,319 L 330,319"
                fill="none"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                className="stroke-black/10 dark:stroke-black/20"
              />
            </g>
          )}

          {/* Massive Orange Glow behind boxes but front of body when selected */}
          {mode === "abdomen" && selectedRegion && (
            <circle 
              cx={selectedRegion.center.x} 
              cy={selectedRegion.center.y} 
              r="220" 
              fill="url(#massiveGlow)" 
              className="pointer-events-none transition-all duration-700 ease-in-out mix-blend-screen" 
            />
          )}

          {/* Body regions */}
          {regions.map((region) => {
            const isSelected = selectedRegion?.id === region.id
            const isHovered = hoveredRegion === region.id

            return (
              <g key={region.id}>
                {region.rect && mode === "abdomen" ? (
                  <rect
                    x={region.rect.x}
                    y={region.rect.y}
                    width={region.rect.w}
                    height={region.rect.h}
                    rx={12}
                    fill={isSelected ? "url(#boxGlow)" : isHovered ? "rgba(255,107,0,0.12)" : "rgba(255,255,255,0.15)"}
                    strokeWidth={isSelected ? 2 : 1.5}
                    className={`transition-all duration-300 cursor-pointer ${
                      isSelected || isHovered
                        ? "stroke-[#ff6b00]"
                        : "stroke-black/10 dark:stroke-white/10 dark:fill-white/5"
                    }`}
                    onClick={() => handleRegionClick(region)}
                    onMouseEnter={() => setHoveredRegion(region.id)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    style={{ pointerEvents: isInteractive && !confirmed ? "auto" : "none" }}
                  />
                ) : (
                  <path
                    d={region.path}
                    fill={
                      isSelected
                        ? `${painColor}22`
                        : isHovered
                        ? "#ff6b0018"
                        : "url(#bodyGrad)"
                    }
                    stroke={
                      isSelected
                        ? painColor
                        : isHovered
                        ? "#ff6b00"
                        : "#b8b0a8"
                    }
                    strokeWidth={isSelected ? 2.5 : isHovered ? 2 : 1}
                    className="transition-all duration-200 cursor-pointer"
                    filter={isSelected ? undefined : "url(#bodyShadow)"}
                    onClick={() => handleRegionClick(region)}
                    onMouseEnter={() => setHoveredRegion(region.id)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    style={{ pointerEvents: isInteractive && !confirmed ? "auto" : "none" }}
                  />
                )}

                {/* Abdomen Mode: Centered Text & Checkmark */}
                {mode === "abdomen" && region.rect && (
                  <>
                    <text
                      x={region.center.x}
                      y={region.center.y - 6}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      className={`transition-colors pointer-events-none ${
                        isSelected ? "fill-white" : "fill-[#5c4033] dark:fill-white/80"
                      }`}
                    >
                      {region.label.split(" ")[0]}
                    </text>
                    <text
                      x={region.center.x}
                      y={region.center.y + 10}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      className={`transition-colors pointer-events-none ${
                        isSelected ? "fill-white" : "fill-[#5c4033] dark:fill-white/80"
                      }`}
                    >
                      {region.label.split(" ").slice(1).join(" ")}
                    </text>
                    {isSelected && (
                      <g transform={`translate(${region.rect.x + region.rect.w - 18}, ${region.rect.y + 18})`} className="pointer-events-none">
                        <circle cx="0" cy="0" r="8" fill="white" />
                        <path d="M -3 0 L -1 2 L 3 -2" fill="none" stroke="#ff6b00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    )}
                  </>
                )}

                {/* Full-body Pain marker */}
                {isSelected && mode !== "abdomen" && (
                  <>
                    <circle
                      cx={region.center.x}
                      cy={region.center.y}
                      r={20}
                      fill="url(#painPulse)"
                      className="animate-ping"
                      style={{ animationDuration: "2s" }}
                    />
                    <circle
                      cx={region.center.x}
                      cy={region.center.y}
                      r={14}
                      fill={`${painColor}20`}
                      stroke={painColor}
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={region.center.x}
                      cy={region.center.y}
                      r={7}
                      fill={painColor}
                      stroke="white"
                      strokeWidth="3"
                      className="drop-shadow-md"
                    />
                  </>
                )}

                {/* Hover label (full body mode only) */}
                {mode === "full-body" && isHovered && !isSelected && (
                  <text
                    x={region.center.x}
                    y={region.center.y - 16}
                      textAnchor="middle"
                      className="pointer-events-none select-none fill-gray-600 text-[10px] font-bold dark:fill-gray-300"
                      style={{ fontSize: "10px" }}
                  >
                    {region.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {/* Tooltip Card */}
        {selectedRegion && (
          <div
            className="absolute z-20 w-[220px] rounded-2xl border border-gray-100 bg-white/95 p-5 text-gray-900 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.18)] backdrop-blur-lg transition-all duration-300 dark:border-white/10 dark:bg-[rgba(9,11,16,0.9)] dark:text-gray-100 dark:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.95)]"
            style={{
              top: "20px",
              right: "16px",
            }}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="text-[14px] font-bold text-gray-900 dark:text-white">{selectedRegion.label}</h4>
                <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">
                  {mode === "abdomen" ? t("bodyMap.abdominalRegion") : t("bodyMap.bodyRegion")}
                </span>
              </div>
              {mode !== "abdomen" && (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                  style={{ backgroundColor: painColor }}
                >
                  {painLevel}
                </div>
              )}
            </div>

            {mode !== "abdomen" && (
              <>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-gray-500">
                    PAIN LEVEL
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: painColor }}>
                    {painLevel}/10
                  </span>
                </div>

                {/* Visual slider track */}
                <div className="relative my-2 h-[6px] w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${painGradient} transition-all duration-200`}
                    style={{ width: `${(painLevel / 10) * 100}%` }}
                  />
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={painLevel}
                  onChange={(e) => setPainLevel(parseInt(e.target.value))}
                  disabled={!isInteractive || confirmed}
                  className="w-full h-[6px] appearance-none cursor-pointer absolute opacity-0"
                  style={{ marginTop: "-14px", position: "relative" }}
                />
                <div className="mt-1 flex justify-between text-[10px] font-medium text-gray-400 dark:text-gray-500">
                  <span>Mild</span>
                  <span>Severe</span>
                </div>
              </>
            )}

            {isInteractive && !confirmed && (
              <button
                onClick={handleConfirm}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#ff6b00] py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md transition-all hover:bg-[#eb5f00] active:scale-95"
              >
                <Check className="w-3.5 h-3.5" /> Confirm & Continue
              </button>
            )}

            {confirmed && (
              <div className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-green-200 bg-green-50 py-2.5 text-xs font-bold uppercase tracking-wide text-green-700 dark:border-green-400/20 dark:bg-green-500/10 dark:text-green-300">
                <Check className="w-3.5 h-3.5" /> Confirmed
              </div>
            )}
          </div>
        )}

        {/* Instruction text */}
        {!selectedRegion && isInteractive && (
          <div className="absolute bottom-6 left-0 right-0 text-center">
            <span className="rounded-full border border-gray-100 bg-white/80 px-4 py-2 text-[11px] font-bold tracking-wide text-gray-400 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-[rgba(9,11,16,0.78)] dark:text-gray-400">
              {mode === "abdomen"
                ? "👆 Tap the region where you feel pain"
                : "👆 Tap on a body part to mark your pain"}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
