"use client";

import { useEffect, useRef } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { STATUS_BADGE_CLASS, STATUS_LABELS } from "@/lib/ticket-utils";
import type { TreeNode, HierarchyTicketType } from "./types";

const TYPE_BADGE: Record<HierarchyTicketType, string> = {
  EPIC:    "bg-purple-500/10 text-purple-500 border-purple-500/20",
  FEATURE: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  TASK:    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  SUBTASK: "text-muted-foreground border-border",
};
const TYPE_LABEL: Record<HierarchyTicketType, string> = {
  EPIC: "epic", FEATURE: "feat", TASK: "task", SUBTASK: "sub",
};

interface HierarchyRowProps {
  node: TreeNode;
  isExpanded: boolean;
  isEditing: boolean;
  editValue: string;
  isSelected: boolean;
  onToggleExpand: () => void;
  onSelect: () => void;
  onStartEdit: () => void;
  onEditChange: (v: string) => void;
  onEditBlur: () => void;
  onEnter: () => void;
  onTab: () => void;
  onShiftTab: () => void;
}

export function HierarchyRow({
  node,
  isExpanded,
  isEditing,
  editValue,
  isSelected,
  onToggleExpand,
  onSelect,
  onStartEdit,
  onEditChange,
  onEditBlur,
  onEnter,
  onTab,
  onShiftTab,
}: HierarchyRowProps) {
  const { ticket, children, depth } = node;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  const initials = ticket.assignee?.name
    ? ticket.assignee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onEditBlur();
      onEnter();
    } else if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      onEditBlur();
      onTab();
    } else if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      onEditBlur();
      onShiftTab();
    } else if (e.key === "Escape") {
      onEditBlur();
    }
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-1.5 rounded-md group transition-colors cursor-pointer",
        "hover:bg-accent/30",
        isSelected && "bg-accent/40"
      )}
      style={{ paddingLeft: `${depth * 20 + 12}px` }}
      onClick={onSelect}
    >
      {/* Expand/collapse */}
      <button
        className="h-4 w-4 shrink-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
        onClick={(e) => { e.stopPropagation(); onToggleExpand(); }}
      >
        {children.length > 0
          ? isExpanded
            ? <ChevronDown className="h-3 w-3" />
            : <ChevronRight className="h-3 w-3" />
          : <span className="h-3 w-3" />
        }
      </button>

      {/* Type badge */}
      <span className={cn("text-[9px] px-1.5 py-0.5 rounded border shrink-0", TYPE_BADGE[ticket.type])}>
        {TYPE_LABEL[ticket.type]}
      </span>

      {/* Key */}
      <span className="text-[10px] text-muted-foreground shrink-0 tabular-nums w-12">
        COV-{ticket.keyNumber}
      </span>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => onEditChange(e.target.value)}
            onBlur={onEditBlur}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-transparent text-xs focus:outline-none"
            placeholder="Title…"
          />
        ) : (
          <span
            className="text-xs truncate block"
            onDoubleClick={(e) => { e.stopPropagation(); onStartEdit(); }}
          >
            {ticket.title}
          </span>
        )}
      </div>

      {/* Stuck */}
      {ticket.isStuck && (
        <span className="text-[9px] px-1 py-0.5 rounded border border-amber-500/30 text-amber-500 shrink-0">
          stuck
        </span>
      )}

      {/* Status */}
      <span className={cn("text-[10px] px-1.5 py-0.5 rounded border shrink-0", STATUS_BADGE_CLASS[ticket.status])}>
        {STATUS_LABELS[ticket.status]}
      </span>

      {/* Assignee */}
      {ticket.assignee ? (
        <Avatar className="h-5 w-5 shrink-0">
          <AvatarImage src={ticket.assignee.image ?? undefined} />
          <AvatarFallback className="text-[9px]">{initials}</AvatarFallback>
        </Avatar>
      ) : (
        <div className="h-5 w-5 shrink-0" />
      )}
    </div>
  );
}
