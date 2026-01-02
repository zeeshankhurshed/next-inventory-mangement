import { auth } from "../app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
// import { auth } from "@/lib/auth";

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return session.user;
}
