"use client";

import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, STATUS_BADGE_CLASS, calculateStatus } from "@/lib/ticket-utils";
import { CommentsSection } from "./comments-section";
import type { HierarchyTicket, HierarchyUser } from "./types";
import type { TicketStatus } from "@/lib/ticket-utils";

const STATUSES = Object.keys(STATUS_LABELS) as TicketStatus[];

interface HierarchySidePanelProps {
  ticket: HierarchyTicket;
  allTickets: HierarchyTicket[];
  users: HierarchyUser[];
  features: { id: string; title: string; keyNumber: number }[];
  onClose: () => void;
  onUpdate: (id: string, data: Record<string, unknown>) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
}

export function HierarchySidePanel({
  ticket,
  allTickets,
  users,
  features,
  onClose,
  onUpdate,
  onArchive,
}: HierarchySidePanelProps) {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description ?? "");
  const [stuckReason, setStuckReason] = useState(ticket.stuckReason ?? "");
  const [archiving, setArchiving] = useState(false);

  const [lastId, setLastId] = useState(ticket.id);
  if (ticket.id !== lastId) {
    setTitle(ticket.title);
    setDescription(ticket.description ?? "");
    setStuckReason(ticket.stuckReason ?? "");
    setLastId(ticket.id);
  }

  const isTask = ticket.type === "TASK" || ticket.type === "SUBTASK";

  // For EPIC/FEATURE, calculate status from children
  const displayStatus: TicketStatus = isTask
    ? ticket.status
    : calculateStatus(
        (ticket.type === "EPIC"
          ? allTickets.filter((t) => t.type === "FEATURE" && t.epicId === ticket.id)
          : allTickets.filter((t) => t.type === "TASK" && t.featureId === ticket.id)
        ).map((t) => t.status)
      );

  // Progress for EPIC/FEATURE
  const children = ticket.type === "EPIC"
    ? allTickets.filter((t) => t.type === "FEATURE" && t.epicId === ticket.id)
    : ticket.type === "FEATURE"
    ? allTickets.filter((t) => t.type === "TASK" && t.featureId === ticket.id)
    : [];
  const childDone = children.filter((t) => t.status === "DONE").length;

  const assigneeInitials = ticket.assignee?.name
    ? ticket.assignee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  function handleTitleBlur() {
    const trimmed = title.trim();
    if (!trimmed) { setTitle(ticket.title); return; }
    if (trimmed !== ticket.title) onUpdate(ticket.id, { title: trimmed });
  }

  async function handleArchive() {
    setArchiving(true);
    await onArchive(ticket.id);
    setArchiving(false);
    onClose();
  }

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
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); } }}
          rows={2}
          className="w-full resize-none text-sm font-medium leading-snug bg-transparent focus:outline-none border-none p-0 placeholder:text-muted-foreground"
        />

        {/* Status */}
        <div className="space-y-1.5">
          <Label>Status</Label>
          {isTask ? (
            <select
              value={ticket.status}
              onChange={(e) => onUpdate(ticket.id, { status: e.target.value as TicketStatus })}
              className={cn("w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-ring")}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-2">
              <span className={cn("text-[10px] px-2 py-1 rounded border", STATUS_BADGE_CLASS[displayStatus])}>
                {STATUS_LABELS[displayStatus]}
              </span>
              <span className="text-[10px] text-muted-foreground">
                auto · {children.length} {ticket.type === "EPIC" ? "features" : "tasks"}
              </span>
            </div>
          )}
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
              className="flex-1 rounded-md border border-input bg-transparent px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name ?? u.id}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Feature link — tasks only */}
        {ticket.type === "TASK" && (
          <div className="space-y-1.5">
            <Label>Feature</Label>
            <select
              value={ticket.featureId ?? ""}
              onChange={(e) => onUpdate(ticket.id, { featureId: e.target.value || null })}
              className="w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">No feature</option>
              {features.map((f) => (
                <option key={f.id} value={f.id}>COV-{f.keyNumber} {f.title}</option>
              ))}
            </select>
          </div>
        )}

        {/* Progress — epic/feature */}
        {!isTask && children.length > 0 && (
          <div className="space-y-1.5">
            <Label>Progress</Label>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${(childDone / children.length) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {childDone}/{children.length}
              </span>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => {
              if (description !== (ticket.description ?? ""))
                onUpdate(ticket.id, { description: description || null });
            }}
            placeholder="Add a description…"
            rows={3}
          />
        </div>

        {/* Stuck — tasks only */}
        {isTask && (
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
                <span className={cn(
                  "inline-block h-3 w-3 rounded-full bg-white transition-transform",
                  ticket.isStuck ? "translate-x-3.5" : "translate-x-0.5"
                )} />
              </button>
            </div>
            {ticket.isStuck && (
              <Textarea
                value={stuckReason}
                onChange={(e) => setStuckReason(e.target.value)}
                onBlur={() => {
                  if (stuckReason !== (ticket.stuckReason ?? ""))
                    onUpdate(ticket.id, { stuckReason: stuckReason || null });
                }}
                placeholder="Why is this stuck?"
                rows={2}
              />
            )}
          </div>
        )}

        {/* Comments */}
        <div className="space-y-2">
          <Label>Comments</Label>
          <CommentsSection ticketId={ticket.id} />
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
