"use client";

import { useState, useRef } from "react";
import { Plus } from "lucide-react";
import { ItemCard } from "./item-card";
import { ItemSidePanel } from "./item-side-panel";
import type { EnrichedItem, EpicOption, ItemType } from "./types";

interface ItemBoardClientProps {
  initialItems: EnrichedItem[];
  itemType: ItemType;
  epics: EpicOption[];
  users: { id: string; name: string | null; image: string | null }[];
}

export function ItemBoardClient({
  initialItems,
  itemType,
  epics,
  users,
}: ItemBoardClientProps) {
  const [items, setItems] = useState<EnrichedItem[]>(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;
  const label = itemType === "FEATURE" ? "Feature" : "Epic";

  // ── Create ───────────────────────────────────────────────────────────────

  function startCreating() {
    setCreating(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  async function submitCreate() {
    const title = newTitle.trim();
    if (!title) { setCreating(false); setNewTitle(""); return; }

    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, type: itemType, status: "BACKLOG" }),
    });
    if (!res.ok) { setCreating(false); setNewTitle(""); return; }

    const ticket = await res.json();
    const newItem: EnrichedItem = {
      id: ticket.id,
      keyNumber: ticket.keyNumber,
      title: ticket.title,
      description: null,
      assigneeUserId: null,
      assignee: null,
      epicId: null,
      epicTitle: null,
      epicKeyNumber: null,
      calculatedStatus: "BACKLOG",
      isStuckRollup: false,
      childCount: 0,
      doneCount: 0,
    };

    setItems((prev) => [newItem, ...prev]);
    setSelectedId(newItem.id);
    setCreating(false);
    setNewTitle("");
  }

  // ── Update ───────────────────────────────────────────────────────────────

  async function updateItem(id: string, data: Record<string, unknown>) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...data };
        // Update epic display fields if epicId changed
        if ("epicId" in data) {
          const epic = epics.find((e) => e.id === data.epicId);
          updated.epicId = (data.epicId as string | null) ?? null;
          updated.epicTitle = epic?.title ?? null;
          updated.epicKeyNumber = epic?.keyNumber ?? null;
        }
        return updated;
      })
    );

    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  // ── Archive ──────────────────────────────────────────────────────────────

  async function archiveItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/tickets/${id}`, { method: "DELETE" });
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-44px)] overflow-hidden">
      {/* List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-muted-foreground">
              {items.length} {label.toLowerCase()}{items.length !== 1 ? "s" : ""}
            </span>
            <button
              onClick={startCreating}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Plus className="h-3 w-3" />
              {label}
            </button>
          </div>

          {/* Inline create */}
          {creating && (
            <div className="mb-2">
              <input
                ref={inputRef}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitCreate();
                  if (e.key === "Escape") { setCreating(false); setNewTitle(""); }
                }}
                onBlur={submitCreate}
                placeholder={`${label} title…`}
                className="w-full rounded-lg border border-ring/50 bg-card px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          )}

          {/* Items */}
          <div className="flex flex-col gap-1.5">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                isSelected={selectedId === item.id}
                onClick={() => setSelectedId((prev) => (prev === item.id ? null : item.id))}
              />
            ))}
          </div>

          {/* Empty state */}
          {items.length === 0 && !creating && (
            <div className="text-center py-16 text-xs text-muted-foreground">
              No {label.toLowerCase()}s yet.{" "}
              <button onClick={startCreating} className="underline underline-offset-2 hover:text-foreground">
                Create one
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Side panel */}
      {selectedItem && (
        <ItemSidePanel
          item={selectedItem}
          itemType={itemType}
          epics={epics}
          users={users}
          onClose={() => setSelectedId(null)}
          onUpdate={updateItem}
          onArchive={archiveItem}
        />
      )}
    </div>
  );
}
