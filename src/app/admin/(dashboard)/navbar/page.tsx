import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminNavbarTitlesPanel } from "@/components/admin/AdminNavbarTitlesPanel";

export default function AdminNavbarPage() {
  return <>
    <AdminHeader title="Navigation"/>
    <div className="portal-body"><AdminNavbarTitlesPanel/></div>
  </>;
}
