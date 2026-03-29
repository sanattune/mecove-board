"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";

async function requireTrustedOrApproved() {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  const role = session.user.role;
  if (role !== "TRUSTED" && role !== "APPROVED") throw new Error("Unauthorized");
  return session;
}

export async function approveUser(userId: string) {
  const session = await requireTrustedOrApproved();
  await db.user.update({
    where: { id: userId },
    data: { role: "APPROVED", approvedById: session.user.id },
  });
  revalidatePath("/settings/users");
}

export async function revokeUser(userId: string) {
  await requireTrustedOrApproved();
  await db.user.update({
    where: { id: userId },
    data: { role: "REVOKED" },
  });
  revalidatePath("/settings/users");
}
