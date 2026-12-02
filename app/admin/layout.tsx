import { Suspense } from "react";
import AdminAuth from "./AdminAuth";
import AdminSidebar from "./AdminSidebar";
import SidebarSkeleton from "./SidebarSkeleton";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-[#eef2ff] relative">
      {/* Background glow blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px]" />
      </div>

      <Suspense fallback={null}>
        <AdminAuth />
      </Suspense>

      {/* Sidebar dibungkus Suspense karena memakai usePathname */}
      <Suspense fallback={<SidebarSkeleton />}>
        <AdminSidebar />
      </Suspense>

      <div className="flex-1 min-w-0">
        <main className="p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8 max-w-[1400px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}