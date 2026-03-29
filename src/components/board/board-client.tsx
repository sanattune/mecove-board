"use client";

import { useState, useMemo, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { BoardColumn } from "./board-column";
import { TicketCard } from "./ticket-card";
import { TicketSidePanel } from "./ticket-side-panel";
import { COLUMNS, type BoardTicket, type BoardUser, type TicketStatus } from "./types";

type LinkOption = { id: string; title: string; keyNumber: number };

interface BoardClientProps {
  initialTickets: BoardTicket[];
  users: BoardUser[];
  features: LinkOption[];
  currentUserId: string;
}

export function BoardClient({ initialTickets, users, features }: BoardClientProps) {
  const [tickets, setTickets] = useState<BoardTicket[]>(initialTickets);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [overColumnStatus, setOverColumnStatus] = useState<TicketStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  // Group tickets by status, maintaining sortOrder
  const columns = useMemo(() => {
    const map = {} as Record<TicketStatus, BoardTicket[]>;
    for (const col of COLUMNS) map[col.status] = [];
    for (const t of tickets) map[t.status]?.push(t);
    return map;
  }, [tickets]);

  const activeTicket = activeId ? tickets.find((t) => t.id === activeId) : null;
  const selectedTicket = selectedId ? tickets.find((t) => t.id === selectedId) : null;

  // ── API helpers ──────────────────────────────────────────────────────────

  const createTicket = useCallback(async (title: string, status: TicketStatus) => {
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, status }),
    });
    if (!res.ok) return;
    const ticket: BoardTicket = await res.json();
    setTickets((prev) => [...prev, ticket]);
  }, []);

  const updateTicket = useCallback(async (id: string, data: Partial<BoardTicket>) => {
    // Optimistic update
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...data } : t))
    );
    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      // Revert by re-fetching — simplest recovery
      const all = await fetch("/api/tickets").then((r) => r.json());
      setTickets(all);
    } else {
      const updated: BoardTicket = await res.json();
      setTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
    }
  }, []);

  const archiveTicket = useCallback(async (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tickets/${id}`, { method: "DELETE" });
  }, []);

  const reorderTickets = useCallback(
    async (updates: { id: string; sortOrder: number; status?: TicketStatus }[]) => {
      await fetch("/api/tickets/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
    },
    []
  );

  // ── Drag handlers ────────────────────────────────────────────────────────

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string);
    setOverColumnStatus(null);
  }

  function handleDragOver({ over }: DragOverEvent) {
    if (!over) { setOverColumnStatus(null); return; }
    const overId = over.id as string;
    if (COLUMN_STATUS_SET.has(overId)) {
      setOverColumnStatus(overId as TicketStatus);
    } else {
      const overTicket = tickets.find((t) => t.id === overId);
      setOverColumnStatus(overTicket?.status ?? null);
    }
  }

  const COLUMN_STATUS_SET = useMemo(
    () => new Set<string>(COLUMNS.map((c) => c.status)),
    []
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    setOverColumnStatus(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Determine source status from dragged ticket
    const srcTicket = tickets.find((t) => t.id === activeId);
    if (!srcTicket) return;
    const srcStatus = srcTicket.status;

    // Determine destination: over.id is either a column status string or a ticket id
    let destStatus: TicketStatus;
    if (COLUMN_STATUS_SET.has(overId)) {
      destStatus = overId as TicketStatus;
    } else {
      const overTicket = tickets.find((t) => t.id === overId);
      if (!overTicket) return;
      destStatus = overTicket.status;
    }

    const srcItems = [...columns[srcStatus]];
    const destItems = srcStatus === destStatus ? srcItems : [...columns[destStatus]];

    const activeIndex = srcItems.findIndex((t) => t.id === activeId);
    if (activeIndex === -1) return;

    if (srcStatus === destStatus) {
      // Reorder within column
      const overIndex = destItems.findIndex((t) => t.id === overId);
      if (activeIndex === overIndex) return;
      const newItems = arrayMove(destItems, activeIndex, overIndex === -1 ? destItems.length - 1 : overIndex);

      setTickets((prev) => {
        const rest = prev.filter((t) => t.status !== srcStatus);
        const updated = newItems.map((t, i) => ({ ...t, sortOrder: i }));
        return [...rest, ...updated];
      });

      reorderTickets(newItems.map((t, i) => ({ id: t.id, sortOrder: i })));
    } else {
      // Move to different column
      const movedTicket = { ...srcItems[activeIndex], status: destStatus };
      const newSrcItems = srcItems.filter((t) => t.id !== activeId);
      const overIndex = destItems.findIndex((t) => t.id === overId);
      const insertAt = overIndex === -1 ? destItems.length : overIndex;
      const newDestItems = [
        ...destItems.slice(0, insertAt),
        movedTicket,
        ...destItems.slice(insertAt),
      ];

      setTickets((prev) => {
        const rest = prev.filter((t) => t.status !== srcStatus && t.status !== destStatus);
        const updatedSrc = newSrcItems.map((t, i) => ({ ...t, sortOrder: i }));
        const updatedDest = newDestItems.map((t, i) => ({ ...t, sortOrder: i }));
        return [...rest, ...updatedSrc, ...updatedDest];
      });

      const updates = [
        ...newSrcItems.map((t, i) => ({ id: t.id, sortOrder: i })),
        ...newDestItems.map((t, i) => ({ id: t.id, sortOrder: i, status: destStatus })),
      ];
      reorderTickets(updates);
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-44px)] overflow-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* Board */}
        <div className="flex-1 flex gap-3 p-4 overflow-x-auto min-w-0">
          {COLUMNS.map((col) => (
            <BoardColumn
              key={col.status}
              column={col}
              tickets={columns[col.status]}
              selectedId={selectedId}
              isDragTarget={!!activeId && overColumnStatus === col.status}
              onTicketClick={(id) => setSelectedId((prev) => (prev === id ? null : id))}
              onCreate={createTicket}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTicket && (
            <TicketCard
              ticket={activeTicket}
              onClick={() => {}}
              isDragOverlay
            />
          )}
        </DragOverlay>
      </DndContext>

      {/* Side panel */}
      {selectedTicket && (
        <TicketSidePanel
          ticket={selectedTicket}
          users={users}
          features={features}
          onClose={() => setSelectedId(null)}
          onUpdate={updateTicket}
          onArchive={archiveTicket}
        />
      )}
    </div>
  );
}
