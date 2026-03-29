"use client";

import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { BoardTicket, BoardUser, TicketStatus, TicketType } from "./types";

const STATUS_LABELS: Record<TicketStatus, string> = {
  BACKLOG: "Dreaming",
  TODO: "Lets do",
  IN_PROGRESS: "Doing",
  CHECKING: "Checking",
  DONE: "Done",
};

const TYPE_LABELS: Record<TicketType, string> = {
  TASK: "Task",
  SUBTASK: "Subtask",
};

type LinkOption = { id: string; title: string; keyNumber: number };

interface TicketSidePanelProps {
  ticket: BoardTicket;
  users: BoardUser[];
  features: LinkOption[];
  onClose: () => void;
  onUpdate: (id: string, data: Partial<BoardTicket>) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
}

export function TicketSidePanel({
  ticket,
  users,
  features,
  onClose,
  onUpdate,
  onArchive,
}: TicketSidePanelProps) {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description ?? "");
  const [stuckReason, setStuckReason] = useState(ticket.stuckReason ?? "");
  const [archiving, setArchiving] = useState(false);

  // Sync local title/description when ticket changes (different ticket selected)
  const ticketId = ticket.id;
  const [lastTicketId, setLastTicketId] = useState(ticketId);
  if (ticketId !== lastTicketId) {
    setTitle(ticket.title);
    setDescription(ticket.description ?? "");
    setStuckReason(ticket.stuckReason ?? "");
    setLastTicketId(ticketId);
  }

  function handleTitleBlur() {
    const trimmed = title.trim();
    if (!trimmed) { setTitle(ticket.title); return; }
    if (trimmed !== ticket.title) onUpdate(ticket.id, { title: trimmed });
  }

  function handleDescriptionBlur() {
    if (description !== (ticket.description ?? "")) {
      onUpdate(ticket.id, { description: description || null });
    }
  }

  function handleStuckReasonBlur() {
    if (stuckReason !== (ticket.stuckReason ?? "")) {
      onUpdate(ticket.id, { stuckReason: stuckReason || null });
    }
  }

  async function handleArchive() {
    setArchiving(true);
    await onArchive(ticket.id);
    setArchiving(false);
    onClose();
  }

  const assigneeInitials = ticket.assignee?.name
    ? ticket.assignee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="w-[360px] shrink-0 border-l border-border flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
          COV-{ticket.keyNumber}
        </span>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-6 w-6">
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Title */}
        <div>
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); } }}
            rows={2}
            className={cn(
              "w-full resize-none text-sm font-medium leading-snug bg-transparent",
              "focus:outline-none focus:ring-0 border-none p-0",
              "placeholder:text-muted-foreground"
            )}
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <Label>Status</Label>
          <select
            value={ticket.status}
            onChange={(e) => onUpdate(ticket.id, { status: e.target.value as TicketStatus })}
            className={cn(
              "w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-xs",
              "focus:outline-none focus:ring-1 focus:ring-ring"
            )}
          >
            {(Object.entries(STATUS_LABELS) as [TicketStatus, string][]).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>

        {/* Type */}
        <div className="space-y-1.5">
          <Label>Type</Label>
          <select
            value={ticket.type}
            onChange={(e) => onUpdate(ticket.id, { type: e.target.value as TicketType })}
            className={cn(
              "w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-xs",
              "focus:outline-none focus:ring-1 focus:ring-ring"
            )}
          >
            {(Object.entries(TYPE_LABELS) as [TicketType, string][]).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>

        {/* Assignee */}
        <div className="space-y-1.5">
          <Label>Assignee</Label>
          <div className="flex items-center gap-2">
            {ticket.assignee && (
              <Avatar className="h-5 w-5 shrink-0">
                <AvatarImage src={ticket.assignee.image ?? undefined} />
                <AvatarFallback className="text-[9px]">{assigneeInitials}</AvatarFallback>
              </Avatar>
            )}
            <select
              value={ticket.assigneeUserId ?? ""}
              onChange={(e) => onUpdate(ticket.id, { assigneeUserId: e.target.value || null })}
              className={cn(
                "flex-1 rounded-md border border-input bg-transparent px-3 py-1.5 text-xs",
                "focus:outline-none focus:ring-1 focus:ring-ring"
              )}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name ?? u.id}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Feature */}
        <div className="space-y-1.5">
          <Label>Feature</Label>
          <select
            value={ticket.featureId ?? ""}
            onChange={(e) => onUpdate(ticket.id, { featureId: e.target.value || null })}
            className={cn(
              "w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-xs",
              "focus:outline-none focus:ring-1 focus:ring-ring"
            )}
          >
            <option value="">No feature</option>
            {features.map((f) => (
              <option key={f.id} value={f.id}>COV-{f.keyNumber} {f.title}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleDescriptionBlur}
            placeholder="Add a description…"
            rows={4}
          />
        </div>

        {/* Stuck */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Stuck</Label>
            <button
              onClick={() => onUpdate(ticket.id, { isStuck: !ticket.isStuck })}
              className={cn(
                "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
                ticket.isStuck ? "bg-amber-500" : "bg-input"
              )}
            >
              <span
                className={cn(
                  "inline-block h-3 w-3 rounded-full bg-white transition-transform",
                  ticket.isStuck ? "translate-x-3.5" : "translate-x-0.5"
                )}
              />
            </button>
          </div>
          {ticket.isStuck && (
            <Textarea
              value={stuckReason}
              onChange={(e) => setStuckReason(e.target.value)}
              onBlur={handleStuckReasonBlur}
              placeholder="Why is this stuck?"
              rows={2}
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleArchive}
          disabled={archiving}
          className="text-muted-foreground hover:text-destructive w-full justify-start gap-2 text-xs h-7"
        >
          <Trash2 className="h-3 w-3" />
          Archive
        </Button>
      </div>
    </div>
  );
}
