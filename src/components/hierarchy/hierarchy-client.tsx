"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus } from "lucide-react";
import { HierarchyRow } from "./hierarchy-row";
import { HierarchySidePanel } from "./hierarchy-side-panel";
import {
  buildTree,
  flattenVisible,
  siblingLinks,
  childLinks,
  CHILD_TYPE,
  type HierarchyTicket,
  type HierarchyUser,
  type HierarchyTicketType,
} from "./types";

interface HierarchyClientProps {
  initialTickets: HierarchyTicket[];
  users: HierarchyUser[];
}

export function HierarchyClient({ initialTickets, users }: HierarchyClientProps) {
  const [tickets, setTickets] = useState<HierarchyTicket[]>(initialTickets);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tree = useMemo(() => buildTree(tickets), [tickets]);
  const visibleNodes = useMemo(() => flattenVisible(tree, collapsed), [tree, collapsed]);
  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [tickets, selectedId]
  );
  const features = useMemo(
    () => tickets
      .filter((t) => t.type === "FEATURE")
      .map((t) => ({ id: t.id, title: t.title, keyNumber: t.keyNumber })),
    [tickets]
  );

  // ── API helpers ──────────────────────────────────────────────────────────

  const createItem = useCallback(async (
    type: HierarchyTicketType,
    parentData: Record<string, string | null>
  ): Promise<HierarchyTicket | null> => {
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Untitled",
        type,
        status: "TODO",
        ...parentData,
      }),
    });
    if (!res.ok) return null;
    const ticket: HierarchyTicket = await res.json();
    setTickets((prev) => [...prev, ticket]);
    return ticket;
  }, []);

  const updateItem = useCallback(async (id: string, data: Record<string, unknown>) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }, []);

  const archiveItem = useCallback(async (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
    await fetch(`/api/tickets/${id}`, { method: "DELETE" });
  }, [selectedId]);

  // ── Inline edit ──────────────────────────────────────────────────────────

  function startEdit(ticket: HierarchyTicket) {
    setEditingId(ticket.id);
    setEditValue(ticket.title === "Untitled" ? "" : ticket.title);
  }

  function commitEdit(ticket: HierarchyTicket) {
    const trimmed = editValue.trim();
    setEditingId(null);
    setEditValue("");
    if (trimmed && trimmed !== ticket.title) {
      updateItem(ticket.id, { title: trimmed });
    }
  }

  // ── Keyboard actions ─────────────────────────────────────────────────────

  async function handleEnter(ticket: HierarchyTicket) {
    const newTicket = await createItem(ticket.type, siblingLinks(ticket));
    if (newTicket) {
      startEdit(newTicket);
    }
  }

  async function handleTab(ticket: HierarchyTicket) {
    const childType = CHILD_TYPE[ticket.type];
    if (!childType) return;
    // Expand the parent so the new child is visible
    setCollapsed((prev) => { const next = new Set(prev); next.delete(ticket.id); return next; });
    const newTicket = await createItem(childType, childLinks(ticket));
    if (newTicket) {
      startEdit(newTicket);
    }
  }

  async function handleShiftTab(ticket: HierarchyTicket) {
    let update: Record<string, unknown> = {};
    switch (ticket.type) {
      case "SUBTASK": {
        const parentTask = tickets.find((t) => t.id === ticket.parentTicketId);
        update = { type: "TASK", parentTicketId: null, featureId: parentTask?.featureId ?? null };
        break;
      }
      case "TASK":
        update = { type: "FEATURE", featureId: null };
        break;
      case "FEATURE":
        update = { type: "EPIC", epicId: null };
        break;
      default:
        return;
    }
    await updateItem(ticket.id, update);
  }

  // ── Toggle expand ────────────────────────────────────────────────────────

  function toggleExpand(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); } else { next.add(id); }
      return next;
    });
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-44px)] overflow-hidden">
      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-4">
        <div className="max-w-4xl mx-auto px-4">
          {visibleNodes.map((node) => (
            <HierarchyRow
              key={node.ticket.id}
              node={node}
              isExpanded={!collapsed.has(node.ticket.id)}
              isEditing={editingId === node.ticket.id}
              editValue={editingId === node.ticket.id ? editValue : ""}
              isSelected={selectedId === node.ticket.id}
              onToggleExpand={() => toggleExpand(node.ticket.id)}
              onSelect={() => setSelectedId((prev) => (prev === node.ticket.id ? null : node.ticket.id))}
              onStartEdit={() => startEdit(node.ticket)}
              onEditChange={setEditValue}
              onEditBlur={() => commitEdit(node.ticket)}
              onEnter={() => handleEnter(node.ticket)}
              onTab={() => handleTab(node.ticket)}
              onShiftTab={() => handleShiftTab(node.ticket)}
            />
          ))}

          {/* Create root Epic */}
          <div className="mt-3 pl-3">
            <button
              onClick={async () => {
                const t = await createItem("EPIC", {});
                if (t) startEdit(t);
              }}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Plus className="h-3 w-3" />
              Epic
            </button>
          </div>
        </div>
      </div>

      {/* Side panel */}
      {selectedTicket && (
        <HierarchySidePanel
          ticket={selectedTicket}
          allTickets={tickets}
          users={users}
          features={features}
          onClose={() => setSelectedId(null)}
          onUpdate={updateItem}
          onArchive={archiveItem}
        />
      )}
    </div>
  );
}
