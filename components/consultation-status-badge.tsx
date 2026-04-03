import { cn } from "@/lib/utils";
import type { ConsultationStatus } from "@/lib/types/consultation";

interface ConsultationStatusBadgeProps {
  status: ConsultationStatus;
  className?: string;
}

export function ConsultationStatusBadge({
  status,
  className,
}: ConsultationStatusBadgeProps) {
  const isApproved = status === "approved";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]",
        isApproved
          ? "border-green-400/20 bg-green-500/10 text-green-300"
          : "border-amber-400/20 bg-amber-500/10 text-amber-200",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isApproved ? "bg-green-300" : "bg-amber-300"
        )}
      />
      {isApproved ? "Approved" : "Pending"}
    </span>
  );
}

