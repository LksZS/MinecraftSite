"use client";

import { usePathname } from "next/navigation";

/**
 * Some routes are a room of their own. The title screen is one: it owns the
 * whole viewport, so the site's navigation, preloader and footer step out.
 */
const CHROMELESS = ["/login"];

export default function ChromeGate({
  children,
  kind,
}: {
  children: React.ReactNode;
  kind: "chrome" | "footer";
}) {
  const pathname = usePathname();
  if (CHROMELESS.some((p) => pathname === p || pathname?.startsWith(`${p}/`))) return null;
  return <>{kind === "chrome" ? children : children}</>;
}
