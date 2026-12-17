"use client";

import { useState } from "react";
import { AdminSidebar, OpenMenu } from "@/components/admin/AdminSidebar";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <OpenMenu.Provider value={() => setOpen(true)}>
    <AdminSidebar open={open} close={() => setOpen(false)}/>
    <div className="admin-workspace lg:pl-64 flex flex-col min-h-screen">{children}</div>
  </OpenMenu.Provider>;
}
