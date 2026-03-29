import type { TicketStatus } from "@/lib/ticket-utils";

export type HierarchyTicketType = "EPIC" | "FEATURE" | "TASK" | "SUBTASK";

export type HierarchyUser = {
  id: string;
  name: string | null;
  image: string | null;
};

export type HierarchyTicket = {
  id: string;
  keyNumber: number;
  title: string;
  description: string | null;
  type: HierarchyTicketType;
  status: TicketStatus;
  isStuck: boolean;
  stuckReason: string | null;
  assigneeUserId: string | null;
  assignee: HierarchyUser | null;
  parentTicketId: string | null;
  featureId: string | null;
  epicId: string | null;
};

export type TreeNode = {
  ticket: HierarchyTicket;
  children: TreeNode[];
  depth: number;
};

export type HierarchyComment = {
  id: string;
  text: string;
  createdAt: string;
  createdBy: HierarchyUser;
};

// ── Tree helpers ─────────────────────────────────────────────────────────────

const DEPTH: Record<HierarchyTicketType, number> = {
  EPIC: 0, FEATURE: 1, TASK: 2, SUBTASK: 3,
};

function parentId(t: HierarchyTicket): string | null {
  switch (t.type) {
    case "EPIC":    return null;
    case "FEATURE": return t.epicId;
    case "TASK":    return t.featureId;
    case "SUBTASK": return t.parentTicketId;
  }
}

export function buildTree(tickets: HierarchyTicket[]): TreeNode[] {
  const nodeMap = new Map<string, TreeNode>();
  for (const t of tickets) {
    nodeMap.set(t.id, { ticket: t, children: [], depth: DEPTH[t.type] });
  }

  const roots: TreeNode[] = [];
  for (const t of tickets) {
    const node = nodeMap.get(t.id)!;
    const pid = parentId(t);
    if (pid && nodeMap.has(pid)) {
      nodeMap.get(pid)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  function sort(nodes: TreeNode[]) {
    nodes.sort((a, b) => a.ticket.keyNumber - b.ticket.keyNumber);
    nodes.forEach((n) => sort(n.children));
  }
  sort(roots);
  return roots;
}

export function flattenVisible(roots: TreeNode[], collapsed: Set<string>): TreeNode[] {
  const result: TreeNode[] = [];
  function walk(nodes: TreeNode[]) {
    for (const node of nodes) {
      result.push(node);
      if (!collapsed.has(node.ticket.id)) walk(node.children);
    }
  }
  walk(roots);
  return result;
}

export const CHILD_TYPE: Partial<Record<HierarchyTicketType, HierarchyTicketType>> = {
  EPIC: "FEATURE",
  FEATURE: "TASK",
  TASK: "SUBTASK",
};

export const PARENT_TYPE: Partial<Record<HierarchyTicketType, HierarchyTicketType>> = {
  FEATURE: "EPIC",
  TASK: "FEATURE",
  SUBTASK: "TASK",
};

export function siblingLinks(t: HierarchyTicket): Record<string, string | null> {
  switch (t.type) {
    case "EPIC":    return {};
    case "FEATURE": return { epicId: t.epicId };
    case "TASK":    return { featureId: t.featureId };
    case "SUBTASK": return { parentTicketId: t.parentTicketId };
  }
}

export function childLinks(t: HierarchyTicket): Record<string, string | null> {
  switch (t.type) {
    case "EPIC":    return { epicId: t.id };
    case "FEATURE": return { featureId: t.id };
    case "TASK":    return { parentTicketId: t.id };
    default:        return {};
  }
}
