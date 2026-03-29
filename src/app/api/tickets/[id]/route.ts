import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const {
    title,
    description,
    status,
    type,
    assigneeUserId,
    isStuck,
    stuckReason,
    parentTicketId,
    featureId,
    epicId,
  } = body;

  // epicId resolution:
  // - If featureId is changing → auto-derive epicId from the feature (tasks)
  // - If only epicId is provided directly → use it as-is (features linking to epics)
  // - Otherwise → leave epicId unchanged
  let resolvedEpicId: string | null | undefined;
  if (featureId !== undefined) {
    if (featureId) {
      const feature = await db.ticket.findUnique({
        where: { id: featureId },
        select: { epicId: true },
      });
      resolvedEpicId = feature?.epicId ?? null;
    } else {
      resolvedEpicId = null;
    }
  } else if (epicId !== undefined) {
    resolvedEpicId = epicId || null;
  }

  const ticket = await db.ticket.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
      ...(type !== undefined && { type }),
      ...(assigneeUserId !== undefined && { assigneeUserId: assigneeUserId || null }),
      ...(isStuck !== undefined && { isStuck }),
      ...(stuckReason !== undefined && { stuckReason: stuckReason || null }),
      ...(parentTicketId !== undefined && { parentTicketId: parentTicketId || null }),
      ...(featureId !== undefined && { featureId: featureId || null }),
      ...(resolvedEpicId !== undefined && { epicId: resolvedEpicId }),
    },
    include: {
      assignee: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json(ticket);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;

  await db.ticket.update({
    where: { id },
    data: { archived: true },
  });

  return new NextResponse(null, { status: 204 });
}
