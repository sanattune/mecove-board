"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, STATUS_BADGE_CLASS } from "@/lib/ticket-utils";
import type { EnrichedItem } from "./types";

interface ItemCardProps {
  item: EnrichedItem;
  isSelected?: boolean;
  onClick: () => void;
}

export function ItemCard({ item, isSelected, onClick }: ItemCardProps) {
  const initials = item.assignee?.name
    ? item.assignee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const progress =
    item.childCount > 0
      ? `${item.doneCount}/${item.childCount}`
      : null;

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors",
        "hover:border-ring/40",
        isSelected ? "border-ring/50 bg-accent/10" : "border-border bg-card"
      )}
    >
      {/* Key */}
      <span className="text-[10px] text-muted-foreground w-14 shrink-0 tabular-nums">
        COV-{item.keyNumber}
      </span>

      {/* Title */}
      <span className="flex-1 text-xs truncate">{item.title}</span>

      {/* Epic link (features only) */}
      {item.epicTitle && (
        <span className="hidden sm:block text-[10px] text-muted-foreground truncate max-w-[120px]">
          ↑ {item.epicTitle}
        </span>
      )}

      {/* Progress */}
      {progress && (
        <span className="text-[10px] text-muted-foreground tabular-nums">{progress}</span>
      )}

      {/* Stuck */}
      {item.isStuckRollup && (
        <span className="text-[9px] font-medium uppercase px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-600 dark:text-amber-400">
          stuck
        </span>
      )}

      {/* Status badge */}
      <span
        className={cn(
          "text-[10px] px-1.5 py-0.5 rounded border shrink-0",
          STATUS_BADGE_CLASS[item.calculatedStatus]
        )}
      >
        {STATUS_LABELS[item.calculatedStatus]}
      </span>

      {/* Assignee */}
      {item.assignee ? (
        <Avatar className="h-5 w-5 shrink-0">
          <AvatarImage src={item.assignee.image ?? undefined} />
          <AvatarFallback className="text-[9px]">{initials}</AvatarFallback>
        </Avatar>
      ) : (
        <div className="h-5 w-5 shrink-0" />
      )}
    </div>
  );
}
