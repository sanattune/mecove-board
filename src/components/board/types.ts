export type TicketStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "CHECKING" | "DONE";
export type TicketType = "TASK" | "SUBTASK";

export type BoardUser = {
  id: string;
  name: string | null;
  image: string | null;
};

export type BoardTicket = {
  id: string;
  keyNumber: number;
  title: string;
  description: string | null;
  type: TicketType;
  status: TicketStatus;
  sortOrder: number;
  isStuck: boolean;
  stuckReason: string | null;
  assigneeUserId: string | null;
  assignee: BoardUser | null;
  parentTicketId: string | null;
  featureId: string | null;
  epicId: string | null;
  createdByUserId: string;
};

export type Column = {
  status: TicketStatus;
  label: string;
};

export const COLUMNS: Column[] = [
  { status: "BACKLOG", label: "Dreaming" },
  { status: "TODO", label: "Lets do" },
  { status: "IN_PROGRESS", label: "Doing" },
  { status: "CHECKING", label: "Checking" },
  { status: "DONE", label: "Done" },
];
