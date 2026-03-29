import { signOut } from "@/auth";

export default function RestrictedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 text-center px-4">
      <div className="space-y-3 max-w-sm">
        <p className="text-4xl">🌱</p>
        <h1 className="text-lg font-medium">you&apos;re not in yet</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          your request is pending. someone on the team will let you in when they&apos;re ready.
          sit tight.
        </p>
      </div>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
        >
          sign out
        </button>
      </form>
    </div>
  );
}
