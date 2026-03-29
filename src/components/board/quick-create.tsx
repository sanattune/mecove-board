"use client";

import { useState, useRef } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TicketStatus } from "./types";

interface QuickCreateProps {
  status: TicketStatus;
  onCreate: (title: string, status: TicketStatus) => Promise<void>;
}

export function QuickCreate({ status, onCreate }: QuickCreateProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleOpen() {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function handleClose() {
    setOpen(false);
    setValue("");
  }

  async function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed) { handleClose(); return; }
    setLoading(true);
    await onCreate(trimmed, status);
    setLoading(false);
    handleClose();
  }

  if (!open) {
    return (
      <button
        onClick={handleOpen}
        className="flex items-center gap-1 w-full px-2.5 py-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
      >
        <Plus className="h-3 w-3" />
        Add
      </button>
    );
  }

  return (
    <div className="px-2 pb-2">
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") handleClose();
        }}
        onBlur={() => { if (!loading) handleClose(); }}
        placeholder="Ticket title…"
        className={cn(
          "w-full rounded border border-input bg-transparent px-2.5 py-1.5 text-xs",
          "placeholder:text-muted-foreground",
          "focus:outline-none focus:ring-1 focus:ring-ring",
        )}
      />
    </div>
  );
}
