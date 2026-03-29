"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { BoardTicket } from "./types";

interface TicketCardProps {
  ticket: BoardTicket;
  onClick: () => void;
  isSelected?: boolean;
  isDragOverlay?: boolean;
}

export function TicketCard({ ticket, onClick, isSelected, isDragOverlay }: TicketCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: ticket.id,
    data: { type: "ticket", status: ticket.status },
  });

  const style = {
    // Translate-only keeps the card at native size while dragging; no scale jank
    transform: CSS.Translate.toString(transform),
    // Drop transition during active drag — animate only when settling back
    transition: isDragging ? "none" : transition,
  };

  const initials = ticket.assignee?.name
    ? ticket.assignee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        "group bg-card border border-border rounded px-2.5 py-2 cursor-pointer select-none",
        "hover:border-ring/40 transition-colors",
        isSelected && "border-ring/60",
        isDragging && "opacity-40",
        isDragOverlay && "shadow-lg rotate-1"
      )}
    >
      {ticket.isStuck && (
        <div className="mb-1.5">
          <span className="inline-block text-[9px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-600 dark:text-amber-400">
            stuck
          </span>
        </div>
      )}

      <p className="text-xs leading-snug break-words">{ticket.title}</p>

      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] text-muted-foreground">
          {ticket.type === "SUBTASK" ? "↳ " : ""}
          COV-{ticket.keyNumber}
        </span>
        {ticket.assignee && (
          <Avatar className="h-5 w-5">
            <AvatarImage src={ticket.assignee.image ?? undefined} alt={ticket.assignee.name ?? ""} />
            <AvatarFallback className="text-[9px]">{initials}</AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  );
}
