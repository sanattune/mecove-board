import { auth } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { HierarchyClient } from "@/components/hierarchy/hierarchy-client";
import type { HierarchyTicket } from "@/components/hierarchy/types";

export default async function HierarchyPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [rawTickets, users] = await Promise.all([
    db.ticket.findMany({
      where: { archived: false },
      include: {
        assignee: { select: { id: true, name: true, image: true } },
      },
      orderBy: { keyNumber: "asc" },
    }),
    db.user.findMany({
      where: { role: { in: ["TRUSTED", "APPROVED"] } },
      select: { id: true, name: true, image: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tickets = rawTickets as any as HierarchyTicket[];

  return <HierarchyClient initialTickets={tickets} users={users} />;
}
