import { auth } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { calculateStatus } from "@/lib/ticket-utils";
import { ItemBoardClient } from "@/components/items/item-board-client";
import type { EnrichedItem } from "@/components/items/types";

export default async function EpicsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [rawEpics, users] = await Promise.all([
    db.ticket.findMany({
      where: { type: "EPIC", archived: false },
      include: {
        assignee: { select: { id: true, name: true, image: true } },
        epicChildren: {
          where: { archived: false, type: "FEATURE" },
          select: { status: true, isStuck: true },
        },
      },
      orderBy: { keyNumber: "asc" },
    }),
    db.user.findMany({
      where: { role: { in: ["TRUSTED", "APPROVED"] } },
      select: { id: true, name: true, image: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const items: EnrichedItem[] = rawEpics.map((e) => ({
    id: e.id,
    keyNumber: e.keyNumber,
    title: e.title,
    description: e.description,
    assigneeUserId: e.assigneeUserId,
    assignee: e.assignee,
    epicId: null,
    epicTitle: null,
    epicKeyNumber: null,
    calculatedStatus: calculateStatus(
      e.epicChildren.map((c) => c.status as Parameters<typeof calculateStatus>[0][number])
    ),
    isStuckRollup: e.epicChildren.some((c) => c.isStuck),
    childCount: e.epicChildren.length,
    doneCount: e.epicChildren.filter((c) => c.status === "DONE").length,
  }));

  return (
    <ItemBoardClient
      initialItems={items}
      itemType="EPIC"
      epics={[]}
      users={users}
    />
  );
}
