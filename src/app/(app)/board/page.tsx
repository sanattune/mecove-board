import { auth } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { BoardClient } from "@/components/board/board-client";

export default async function BoardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [rawTickets, users, features] = await Promise.all([
    db.ticket.findMany({
      where: { type: { in: ["TASK", "SUBTASK"] }, archived: false },
      include: {
        assignee: { select: { id: true, name: true, image: true } },
      },
      orderBy: { sortOrder: "asc" },
    }),
    db.user.findMany({
      where: { role: { in: ["TRUSTED", "APPROVED"] } },
      select: { id: true, name: true, image: true },
      orderBy: { name: "asc" },
    }),
    db.ticket.findMany({
      where: { type: "FEATURE", archived: false },
      select: { id: true, title: true, keyNumber: true },
      orderBy: { keyNumber: "asc" },
    }),
  ]);

  return (
    <BoardClient
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      initialTickets={rawTickets as any}
      users={users}
      features={features}
      currentUserId={session.user.id!}
    />
  );
}
