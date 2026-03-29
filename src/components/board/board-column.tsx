"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TicketCard } from "./ticket-card";
import { QuickCreate } from "./quick-create";
import { cn } from "@/lib/utils";
import type { BoardTicket, Column, TicketStatus } from "./types";

interface BoardColumnProps {
  column: Column;
  tickets: BoardTicket[];
  selectedId: string | null;
  isDragTarget?: boolean;
  onTicketClick: (id: string) => void;
  onCreate: (title: string, status: TicketStatus) => Promise<void>;
}

export function BoardColumn({
  column,
  tickets,
  selectedId,
  isDragTarget,
  onTicketClick,
  onCreate,
}: BoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.status,
    data: { type: "column", status: column.status },
  });

  return (
    <div
      className={cn(
        "flex flex-col w-[260px] shrink-0 rounded-lg border transition-colors duration-150",
        isDragTarget
          ? "bg-accent/30 border-ring/50"
          : "bg-muted/30 border-border/50"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50">
        <span className="text-xs font-medium">{column.label}</span>
        {tickets.length > 0 && (
          <span className="text-[10px] text-muted-foreground tabular-nums">{tickets.length}</span>
        )}
      </div>

      {/* Cards */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto min-h-[48px] p-2 flex flex-col gap-1.5"
      >
        <SortableContext
          items={tickets.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onClick={() => onTicketClick(ticket.id)}
              isSelected={selectedId === ticket.id}
            />
          ))}
        </SortableContext>
      </div>

      {/* Quick create */}
      <QuickCreate status={column.status} onCreate={onCreate} />
    </div>
  );
}
