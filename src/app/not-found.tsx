import type { Metadata } from "next";
import { NotFoundView } from "@/components/not-found-view";

export const metadata: Metadata = { title: "Página no encontrada | +Mujeres STEM UABC" };

export default function NotFound() {
  return <NotFoundView />;
}
