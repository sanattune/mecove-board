import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "jam — meCove Board",
  description: "A minimal team Kanban board. Let work flow.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
