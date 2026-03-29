import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const tickets = await db.ticket.findMany({
    where: { type: { in: ["TASK", "SUBTASK"] }, archived: false },
    include: {
      assignee: { select: { id: true, name: true, image: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json(tickets);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const body = await req.json();
  const { title, status = "TODO", type = "TASK" } = body;

  if (!title?.trim()) {
    return new NextResponse("Title is required", { status: 400 });
  }

  const last = await db.ticket.findFirst({
    where: { status, archived: false },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const ticket = await db.ticket.create({
    data: {
      title: title.trim(),
      status,
      type,
      createdByUserId: session.user.id!,
      sortOrder: (last?.sortOrder ?? -1) + 1,
    },
    include: {
      assignee: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}
