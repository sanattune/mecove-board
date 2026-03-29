import type { TicketStatus } from "@/lib/ticket-utils";

export type { TicketStatus };

export type EnrichedItem = {
  id: string;
  keyNumber: number;
  title: string;
  description: string | null;
  assigneeUserId: string | null;
  assignee: { id: string; name: string | null; image: string | null } | null;
  // Feature-only: epic link
  epicId: string | null;
  epicTitle: string | null;
  epicKeyNumber: number | null;
  // Computed from children
  calculatedStatus: TicketStatus;
  isStuckRollup: boolean;
  childCount: number;
  doneCount: number;
};

export type EpicOption = {
  id: string;
  title: string;
  keyNumber: number;
};

export type ItemType = "FEATURE" | "EPIC";
