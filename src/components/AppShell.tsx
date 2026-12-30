import type { ReactNode } from "react";
export default function AppShell({ children }: { children: ReactNode }) {
  return <main id="top" style={{ position: "relative" }}>{children}</main>;
}
