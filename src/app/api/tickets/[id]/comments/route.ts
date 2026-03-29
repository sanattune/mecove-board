import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;

  const comments = await db.comment.findMany({
    where: { ticketId: id },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(comments);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const { text } = await req.json();

  if (!text?.trim()) {
    return new NextResponse("Text is required", { status: 400 });
  }

  const comment = await db.comment.create({
    data: {
      ticketId: id,
      text: text.trim(),
      createdByUserId: session.user.id!,
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json(comment, { status: 201 });
}
