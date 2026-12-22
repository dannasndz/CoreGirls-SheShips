import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { currentAdminId } from "@/lib/api-server";
import { AdminNav } from "./_components/admin-nav";

export const metadata: Metadata = { title: "Administración | +Mujeres STEM UABC" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await currentAdminId())) notFound();
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[288px_1fr]">
      <AdminNav />
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
    </div>
  );
}
