import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { TicketStatus } from "@prisma/client";

type ReorderUpdate = { id: string; sortOrder: number; status?: TicketStatus };

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const body = await req.json();
  const { updates } = body as { updates: ReorderUpdate[] };

  if (!Array.isArray(updates) || updates.length === 0) {
    return new NextResponse("Invalid updates", { status: 400 });
  }

  await db.$transaction(
    updates.map(({ id, sortOrder, status }) =>
      db.ticket.update({
        where: { id },
        data: {
          sortOrder,
          ...(status !== undefined && { status }),
        },
      })
    )
  );

  return new NextResponse(null, { status: 204 });
}
