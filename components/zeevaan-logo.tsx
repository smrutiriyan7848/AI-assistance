import React from "react"
import { Stethoscope } from "lucide-react"

interface ZeevaanLogoProps {
  size?: number
  className?: string
}

/**
 * Zeevaan brand logo — orange gradient circle with a white stethoscope mark.
 * Designed to stay legible at small sizes and align with "AI Doctor" context.
 */
export function ZeevaanLogo({ size = 40, className }: ZeevaanLogoProps) {
  return (
    <span
      className={className}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        background: "linear-gradient(135deg, #ff7a33 0%, #e85b00 100%)",
        boxShadow: "0 10px 24px -14px rgba(255,107,0,0.85)",
      }}
    >
      <Stethoscope
        aria-hidden="true"
        style={{
          width: Math.max(14, Math.round(size * 0.55)),
          height: Math.max(14, Math.round(size * 0.55)),
          color: "white",
        }}
        strokeWidth={2.2}
      />
    </span>
  )
}
