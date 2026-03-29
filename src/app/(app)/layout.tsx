import { signOut } from "@/auth";
import { auth } from "@/auth";
import { AppHeader } from "@/components/layout/app-header";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = session!.user;

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader user={user} onSignOut={handleSignOut} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
