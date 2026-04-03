import { cn } from "@/lib/utils"
import React from "react"
import { ZeevaanLogo } from "@/components/zeevaan-logo"
import { UserAvatar } from "@/components/user-avatar"
import { StreamingText } from "@/components/streaming-text"

export interface ChatMessageProps {
  role: "assistant" | "user"
  text?: React.ReactNode
  avatarGender?: string | null
  avatarName?: string
  children?: React.ReactNode
  isTyping?: boolean
  timestamp?: string
  /** When true (and role is assistant), text is revealed word-by-word. */
  streaming?: boolean
  /** Called when the streaming typewriter finishes. */
  onStreamComplete?: () => void
  /** When set with streaming, typewriter is driven by TTS word boundaries (sync mode). */
  streamVisibleLength?: number
}

export function ChatMessage({ role, text, avatarGender, avatarName, children, isTyping, timestamp, streaming, onStreamComplete, streamVisibleLength }: ChatMessageProps) {
  const isAssistant = role === "assistant"
  const showStreaming = isAssistant && streaming && typeof text === "string" && text.length > 0
  const useSyncTTS = showStreaming && streamVisibleLength !== undefined

  return (
    <div className={cn("flex w-full gap-4 max-w-4xl mx-auto my-6 px-4 md:px-8", isAssistant ? "flex-row" : "flex-row-reverse")}>
      {/* Avatar */}
      <div className="shrink-0 flex flex-col items-center mt-2">
        {isAssistant ? (
          <ZeevaanLogo size={40} />
        ) : (
          <UserAvatar gender={avatarGender} name={avatarName} className="w-10 h-10" />
        )}
      </div>

      {/* Bubble */}
      <div className={cn("flex w-full flex-col", isAssistant ? "items-start" : "items-end")}>
        {timestamp && (
          <div className="mb-1 px-1 text-[10px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
            {timestamp}
          </div>
        )}
        {text && (
          <div
            className={cn(
              "rounded-[20px] px-6 py-4 text-[15.5px] leading-relaxed relative",
              isAssistant 
                ? "max-w-[85%] rounded-tl-sm border border-orange-50/60 bg-white/90 text-gray-800 shadow-sm dark:border-white/10 dark:bg-[rgba(15,18,26,0.92)] dark:text-gray-100" 
                : "bg-gradient-to-b from-[#ff6b00] to-[#e85b00] text-white rounded-tr-sm max-w-[85%]"
            )}
            style={isAssistant ? undefined : { boxShadow: '0 8px 24px -8px rgba(255,107,0,0.45)' }}
          >
            {isTyping ? (
              <div className="flex items-center gap-1.5 h-6">
                <div className="w-2 h-2 rounded-full bg-[#ff6b00]/40 animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-[#ff6b00]/60 animate-pulse delay-150" />
                <div className="w-2 h-2 rounded-full bg-[#ff6b00]/80 animate-pulse delay-300" />
              </div>
            ) : showStreaming ? (
              <StreamingText
                fullText={text}
                onComplete={onStreamComplete}
                speedMs={70}
                unit="word"
                controlledVisibleLength={useSyncTTS ? streamVisibleLength : undefined}
              />
            ) : (
              text
            )}
          </div>
        )}
        
        {/* Children (Widgets) */}
        {children && (
          <div className="mt-4 w-full">
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
