"use client";

import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { renderMarkdown } from "./render-markdown";
import type { HierarchyComment } from "./types";

interface CommentsSectionProps {
  ticketId: string;
}

export function CommentsSection({ ticketId }: CommentsSectionProps) {
  const [comments, setComments] = useState<HierarchyComment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/tickets/${ticketId}/comments`)
      .then((r) => r.json())
      .then((data) => { setComments(data); setLoading(false); });
  }, [ticketId]);

  async function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSubmitting(true);
    const res = await fetch(`/api/tickets/${ticketId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed }),
    });
    if (res.ok) {
      const comment: HierarchyComment = await res.json();
      setComments((prev) => [...prev, comment]);
      setText("");
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
    setSubmitting(false);
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
      " " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  const initials = (name: string | null) =>
    name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  return (
    <div className="space-y-3">
      {/* Comment list */}
      {loading ? (
        <p className="text-[10px] text-muted-foreground">Loading…</p>
      ) : comments.length === 0 ? (
        <p className="text-[10px] text-muted-foreground">No comments yet.</p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <Avatar className="h-5 w-5 shrink-0 mt-0.5">
                <AvatarImage src={c.createdBy.image ?? undefined} />
                <AvatarFallback className="text-[9px]">{initials(c.createdBy.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-[10px] font-medium">{c.createdBy.name ?? "User"}</span>
                  <span className="text-[9px] text-muted-foreground">{formatDate(c.createdAt)}</span>
                </div>
                <div className="text-xs leading-relaxed">{renderMarkdown(c.text)}</div>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}

      {/* New comment input */}
      <div className="space-y-1.5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
          }}
          placeholder="Add a comment… (⌘↵ to submit)"
          rows={3}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs resize-none placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={submitting || !text.trim()}
          className="h-6 text-xs px-3"
        >
          Comment
        </Button>
      </div>
    </div>
  );
}
