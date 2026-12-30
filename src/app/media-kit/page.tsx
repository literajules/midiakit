import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Site from "@/components/Site";
export const metadata: Metadata = {
  title: "@literajules — media kit & portfolio",
  description: "Métricas, audiência, portfólio e formatos de parceria de Júlia Guyer.",
};
export default function MediaKitPage() {
  return <AppShell><Site initialMode="quick" /></AppShell>;
}
