import { redirect } from "next/navigation";

// Root redirects to the main board
export default function Home() {
  redirect("/board");
}
