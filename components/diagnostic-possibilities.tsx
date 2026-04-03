import React from "react"
import { BriefcaseMedical, Info } from "lucide-react"

export interface DiagnosticPossibilitiesProps {
  title?: string;
  matchScore?: number;
  otherConditions?: Array<{ name: string; match: number }>;
}

export function DiagnosticPossibilities({ 
  title = "Common Cold", 
  matchScore = 85,
  otherConditions = [
    { name: "Seasonal Allergies", match: 40 },
    { name: "Bronchitis", match: 15 }
  ]
}: DiagnosticPossibilitiesProps) {
  return (
    <div className="w-full max-w-2xl rounded-[28px] border border-gray-100 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] p-6 md:p-8 dark:border-white/10 dark:bg-[rgba(15,18,26,0.88)] dark:shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)]">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#ffefe6] p-2 text-[#ff6b00] dark:bg-orange-500/10">
            <BriefcaseMedical className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">Diagnostic Possibilities</span>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-green-100 bg-[#f0fdf4] px-3 py-1.5 text-xs font-semibold text-[#16a34a] dark:border-green-400/20 dark:bg-green-500/10 dark:text-green-300">
          <div className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
          Analysis Complete
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-10 items-center">
        {/* Circle Progress */}
        <div className="relative shrink-0 w-36 h-36 flex items-center justify-center">
           <svg className="transform -rotate-90 w-36 h-36">
              <circle cx="72" cy="72" r="60" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-100 dark:text-white/10" />
              <circle cx="72" cy="72" r="60" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="377" strokeDashoffset={377 - (377 * matchScore) / 100} strokeLinecap="round" className="text-[#599f7d] transition-all duration-1000 ease-out" />
           </svg>
           <div className="absolute flex flex-col items-center">
             <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{matchScore}%</span>
             <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Confidence Score</span>
           </div>
        </div>
        
        {/* Bars */}
        <div className="flex-1 space-y-6 w-full">
          <div>
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm font-bold text-gray-900 dark:text-white">{title}</span>
              <span className="text-xs font-bold text-[#ff6b00]">{matchScore}% Match</span>
            </div>
            <div className="w-full h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
               <div className="h-full bg-gradient-to-r from-orange-300 to-[#ff5200] rounded-full relative transition-all duration-1000 ease-out" style={{ width: `${matchScore}%` }}>
                 <div className="absolute inset-0 bg-white/20 w-1/2 -skew-x-12" />
               </div>
            </div>
            <div className="text-[11px] text-[#ff6b00] font-bold flex items-center gap-1.5 justify-end mt-2 cursor-pointer hover:underline">
               <Info className="w-3.5 h-3.5" /> Show Reasoning
            </div>
          </div>
          
          {otherConditions.map((condition, idx) => (
            <div key={idx}>
              <div className={`flex justify-between items-end mb-2 ${idx === 0 ? 'opacity-70' : 'opacity-50'}`}>
                <span className={`text-sm ${idx === 0 ? 'font-semibold text-gray-600 dark:text-gray-300' : 'font-medium text-gray-500 dark:text-gray-400'}`}>{condition.name}</span>
                <span className={`text-xs font-bold ${idx === 0 ? 'text-gray-400 dark:text-gray-500' : 'text-gray-300 dark:text-gray-600'}`}>{condition.match}% Match</span>
              </div>
              <div className="w-full h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                 <div className={`h-full ${idx === 0 ? 'bg-gray-300 dark:bg-gray-500' : 'bg-gray-200 dark:bg-gray-700'} rounded-full transition-all duration-1000 ease-out`} style={{ width: `${condition.match}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:gap-0 dark:border-white/10">
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">Analysis based on reported symptoms & biometrics.</span>
        <button className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-100 dark:hover:bg-white/10">
          Compare Symptoms
        </button>
      </div>
    </div>
  )
}
