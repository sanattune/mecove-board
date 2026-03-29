import { auth } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { calculateStatus } from "@/lib/ticket-utils";
import { ItemBoardClient } from "@/components/items/item-board-client";
import type { EnrichedItem } from "@/components/items/types";

export default async function FeaturesPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [rawFeatures, epics, users] = await Promise.all([
    db.ticket.findMany({
      where: { type: "FEATURE", archived: false },
      include: {
        assignee: { select: { id: true, name: true, image: true } },
        featureTasks: {
          where: { archived: false },
          select: { status: true, isStuck: true },
        },
        epic: { select: { id: true, title: true, keyNumber: true } },
      },
      orderBy: { keyNumber: "asc" },
    }),
    db.ticket.findMany({
      where: { type: "EPIC", archived: false },
      select: { id: true, title: true, keyNumber: true },
      orderBy: { keyNumber: "asc" },
    }),
    db.user.findMany({
      where: { role: { in: ["TRUSTED", "APPROVED"] } },
      select: { id: true, name: true, image: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const items: EnrichedItem[] = rawFeatures.map((f) => ({
    id: f.id,
    keyNumber: f.keyNumber,
    title: f.title,
    description: f.description,
    assigneeUserId: f.assigneeUserId,
    assignee: f.assignee,
    epicId: f.epicId,
    epicTitle: f.epic?.title ?? null,
    epicKeyNumber: f.epic?.keyNumber ?? null,
    calculatedStatus: calculateStatus(
      f.featureTasks.map((t) => t.status as Parameters<typeof calculateStatus>[0][number])
    ),
    isStuckRollup: f.featureTasks.some((t) => t.isStuck),
    childCount: f.featureTasks.length,
    doneCount: f.featureTasks.filter((t) => t.status === "DONE").length,
  }));

  return (
    <ItemBoardClient
      initialItems={items}
      itemType="FEATURE"
      epics={epics}
      users={users}
    />
  );
}
