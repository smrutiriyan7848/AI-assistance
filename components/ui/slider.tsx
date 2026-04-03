import * as React from "react"
import { cn } from "@/lib/utils"

export type SliderProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        type="range"
        ref={ref}
        className={cn(
          "w-full h-[6px] rounded-lg appearance-none cursor-pointer accent-[#ff6b00]",
          className
        )}
        {...props}
      />
    )
  }
)
Slider.displayName = "Slider"

export { Slider }
