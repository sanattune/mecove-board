import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { approveUser, revokeUser } from "@/lib/actions/users";
import type { UserRole } from "@prisma/client";

export default async function UsersPage() {
  const session = await auth();
  const currentUserId = session!.user.id;

  const users = await db.user.findMany({
    where: { role: { in: ["PENDING", "APPROVED", "REVOKED"] } },
    orderBy: { createdAt: "desc" },
  });

  if (users.length === 0) {
    return (
      <div className="p-8 text-sm text-muted-foreground">
        no external users yet.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-6">
      <h1 className="text-sm font-medium">external users</h1>

      <div className="space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between py-3 border-b border-border last:border-0"
          >
            <div className="space-y-0.5">
              <p className="text-sm">{user.name ?? "—"}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>

            <div className="flex items-center gap-3">
              <RoleBadge role={user.role} />

              {user.id !== currentUserId && (
                <div className="flex gap-2">
                  {user.role === "PENDING" || user.role === "REVOKED" ? (
                    <form action={approveUser.bind(null, user.id)}>
                      <button
                        type="submit"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        approve
                      </button>
                    </form>
                  ) : null}

                  {user.role === "APPROVED" ? (
                    <form action={revokeUser.bind(null, user.id)}>
                      <button
                        type="submit"
                        className="text-xs text-red-600 dark:text-red-400 hover:underline"
                      >
                        revoke
                      </button>
                    </form>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const variantMap: Record<UserRole, "trusted" | "approved" | "pending" | "revoked"> = {
    TRUSTED: "trusted",
    APPROVED: "approved",
    PENDING: "pending",
    REVOKED: "revoked",
  };
  return <Badge variant={variantMap[role]}>{role.toLowerCase()}</Badge>;
}
