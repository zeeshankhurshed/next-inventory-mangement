"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthGate({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "loading") return;

    const authPages = ["/login", "/register"];
    const publicPages = ["/"]; // ✅ HOME IS PUBLIC

    const isAuthPage = authPages.includes(pathname);
    const isPublicPage = publicPages.includes(pathname);

    // Logged-in user should not see login/register
    if (session && isAuthPage) {
      router.replace("/dashboard");
      return;
    }

    // Not logged in & trying to access protected page
    if (!session && !isAuthPage && !isPublicPage) {
      router.replace("/login");
    }
  }, [session, status, pathname, router]);

  /* ---- Render control (no UI flash) ---- */
  if (status === "loading") return null;

  const authPages = ["/login", "/register"];
  const publicPages = ["/"];

  if (!session && !authPages.includes(pathname) && !publicPages.includes(pathname)) {
    return null;
  }

  if (session && authPages.includes(pathname)) {
    return null;
  }

  return <>{children}</>;
}
