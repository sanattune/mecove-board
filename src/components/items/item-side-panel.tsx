"use client";

import { useState } from "react";
import { X, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, STATUS_BADGE_CLASS } from "@/lib/ticket-utils";
import type { EnrichedItem, EpicOption, ItemType } from "./types";

interface ItemSidePanelProps {
  item: EnrichedItem;
  itemType: ItemType;
  epics: EpicOption[]; // available epics for feature→epic link
  users: { id: string; name: string | null; image: string | null }[];
  onClose: () => void;
  onUpdate: (id: string, data: Record<string, unknown>) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
}

export function ItemSidePanel({
  item,
  itemType,
  epics,
  users,
  onClose,
  onUpdate,
  onArchive,
}: ItemSidePanelProps) {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description ?? "");
  const [archiving, setArchiving] = useState(false);

  // Sync when selected item changes
  const [lastId, setLastId] = useState(item.id);
  if (item.id !== lastId) {
    setTitle(item.title);
    setDescription(item.description ?? "");
    setLastId(item.id);
  }

  function handleTitleBlur() {
    const trimmed = title.trim();
    if (!trimmed) { setTitle(item.title); return; }
    if (trimmed !== item.title) onUpdate(item.id, { title: trimmed });
  }

  function handleDescriptionBlur() {
    if (description !== (item.description ?? "")) {
      onUpdate(item.id, { description: description || null });
    }
  }

  async function handleArchive() {
    setArchiving(true);
    await onArchive(item.id);
    setArchiving(false);
    onClose();
  }

  const assigneeInitials = item.assignee?.name
    ? item.assignee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const childLabel = itemType === "FEATURE" ? "tasks" : "features";

  return (
    <div className="w-[360px] shrink-0 border-l border-border flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
          COV-{item.keyNumber}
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
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            rows={2}
            className="w-full resize-none text-sm font-medium leading-snug bg-transparent focus:outline-none border-none p-0 placeholder:text-muted-foreground"
          />
        </div>

        {/* Status (read-only, auto-calculated) */}
        <div className="space-y-1.5">
          <Label>Status</Label>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-[10px] px-2 py-1 rounded border",
                STATUS_BADGE_CLASS[item.calculatedStatus]
              )}
            >
              {STATUS_LABELS[item.calculatedStatus]}
            </span>
            <span className="text-[10px] text-muted-foreground">
              auto from {item.childCount} {childLabel}
            </span>
          </div>
        </div>

        {/* Assignee */}
        <div className="space-y-1.5">
          <Label>Assignee</Label>
          <div className="flex items-center gap-2">
            {item.assignee && (
              <Avatar className="h-5 w-5 shrink-0">
                <AvatarImage src={item.assignee.image ?? undefined} />
                <AvatarFallback className="text-[9px]">{assigneeInitials}</AvatarFallback>
              </Avatar>
            )}
            <select
              value={item.assigneeUserId ?? ""}
              onChange={(e) => onUpdate(item.id, { assigneeUserId: e.target.value || null })}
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

        {/* Epic link (features only) */}
        {itemType === "FEATURE" && (
          <div className="space-y-1.5">
            <Label>Epic</Label>
            <select
              value={item.epicId ?? ""}
              onChange={(e) => onUpdate(item.id, { epicId: e.target.value || null })}
              className={cn(
                "w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-xs",
                "focus:outline-none focus:ring-1 focus:ring-ring"
              )}
            >
              <option value="">No epic</option>
              {epics.map((e) => (
                <option key={e.id} value={e.id}>COV-{e.keyNumber} {e.title}</option>
              ))}
            </select>
          </div>
        )}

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

        {/* Stuck rollup (read-only) */}
        {item.isStuckRollup && (
          <div className="space-y-1">
            <Label>Stuck</Label>
            <p className="text-[10px] text-amber-500">
              One or more {childLabel} are stuck
            </p>
          </div>
        )}

        {/* Progress */}
        {item.childCount > 0 && (
          <div className="space-y-1.5">
            <Label>Progress</Label>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${(item.doneCount / item.childCount) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {item.doneCount}/{item.childCount}
              </span>
            </div>
          </div>
        )}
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
