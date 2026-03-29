"use client";

import { useState, useMemo } from "react";
import { HierarchyRow } from "./hierarchy-row";
import { HierarchySidePanel } from "./hierarchy-side-panel";
import {
  buildTree,
  flattenVisible,
  type HierarchyTicket,
  type HierarchyUser,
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

  const updateItem = async (id: string, data: Record<string, unknown>) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  };

  const archiveItem = async (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
    await fetch(`/api/tickets/${id}`, { method: "DELETE" });
  };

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
              onShiftTab={() => handleShiftTab(node.ticket)}
            />
          ))}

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
