export type TicketStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "CHECKING" | "DONE";

export const STATUS_LABELS: Record<TicketStatus, string> = {
  BACKLOG: "Dreaming",
  TODO: "Lets do",
  IN_PROGRESS: "Doing",
  CHECKING: "Checking",
  DONE: "Done",
};

export const STATUS_BADGE_CLASS: Record<TicketStatus, string> = {
  BACKLOG: "text-muted-foreground border-border bg-transparent",
  TODO: "text-blue-500 border-blue-500/30 bg-blue-500/5",
  IN_PROGRESS: "text-amber-500 border-amber-500/30 bg-amber-500/5",
  CHECKING: "text-violet-500 border-violet-500/30 bg-violet-500/5",
  DONE: "text-emerald-500 border-emerald-500/30 bg-emerald-500/5",
};

export function calculateStatus(childStatuses: TicketStatus[]): TicketStatus {
  if (childStatuses.length === 0) return "BACKLOG";
  if (childStatuses.every((s) => s === "BACKLOG")) return "BACKLOG";
  if (childStatuses.every((s) => s === "TODO")) return "TODO";
  if (childStatuses.every((s) => s === "DONE")) return "DONE";
  return "IN_PROGRESS";
}
