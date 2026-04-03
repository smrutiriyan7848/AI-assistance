import React from "react"
import { User } from "lucide-react"

interface UserAvatarProps {
  gender?: string | null
  name?: string
  className?: string
}

export function UserAvatar({ gender, name, className }: UserAvatarProps) {
  if (!gender) {
    return (
      <div className={`flex items-center justify-center overflow-hidden rounded-full bg-gray-100 border-2 border-white shadow-sm ring-1 ring-gray-100 text-gray-400 dark:bg-white/10 dark:border-white/10 dark:ring-white/10 dark:text-gray-500 ${className || "w-10 h-10"}`}>
        <User className="w-5 h-5" />
      </div>
    )
  }

  // Simple deterministic color based on name length/chars
  const hue = name ? (name.length * 45 + name.charCodeAt(0) * 15) % 360 : 200
  const bgColor = `hsl(${hue}, 70%, 85%)`

  return (
    <div 
      className={`flex items-center justify-center overflow-hidden rounded-full border-2 border-white shadow-sm ring-1 ring-gray-100 dark:border-white/10 dark:ring-white/10 ${className || "w-10 h-10"}`}
      style={{ backgroundColor: bgColor }}
    >
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full mt-2">
        {/* Base Body */}
        <path d="M 20 100 C 20 70 80 70 80 100" fill="currentColor" className="text-gray-600/[0.15]" />
        
        {/* Face */}
        <circle cx="50" cy="45" r="22" fill="#ffdbb4" />
        
        {/* Eyes */}
        <circle cx="42" cy="42" r="3" fill="#4a4a4a" />
        <circle cx="58" cy="42" r="3" fill="#4a4a4a" />
        
        {/* Mouth */}
        <path d="M 45 52 Q 50 56 55 52" stroke="#4a4a4a" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Gender specific styling */}
        {gender === "Male" && (
          <>
            {/* Short Hair */}
            <path d="M 26 40 Q 30 20 50 18 Q 70 20 74 40 L 70 28 Q 50 15 30 28 Z" fill="#3a2f28" />
            <path d="M 28 35 Q 50 20 72 35 L 50 25 Z" fill="#3a2f28" />
          </>
        )}
        
        {gender === "Female" && (
          <>
            {/* Long Hair */}
            <path d="M 26 45 Q 30 15 50 18 Q 70 15 74 45 L 80 70 Q 50 80 20 70 Z" fill="#4a3028" />
            <circle cx="50" cy="45" r="22" fill="#ffdbb4" /> {/* Redraw face over back hair */}
            <path d="M 26 45 Q 30 15 50 18 Q 70 15 74 45 L 70 30 Q 50 15 30 30 Z" fill="#4a3028" /> {/* Bangs */}
            
            {/* Redraw eyes and mouth for female */}
            <circle cx="42" cy="42" r="3" fill="#4a4a4a" />
            <circle cx="58" cy="42" r="3" fill="#4a4a4a" />
            <path d="M 46 52 Q 50 55 54 52" stroke="#d55858" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        )}

        {gender !== "Male" && gender !== "Female" && (
          <>
            {/* Neutral Hair / Beanie */}
            <path d="M 26 35 C 26 10 74 10 74 35 Z" fill="#6ba4d8" />
            <rect x="24" y="32" width="52" height="8" rx="4" fill="#5a90c2" />
          </>
        )}
      </svg>
    </div>
  )
}
