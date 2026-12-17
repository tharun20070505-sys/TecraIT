"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Calendar, Images, Inbox, Users, RefreshCw, Database, Bell, Navigation, Settings, type LucideIcon } from "lucide-react";
import { AdminHeader } from "./AdminHeader";

type Report = {
  counts: { faculty: number; events: number; gallery: number; messages: number; unread: number };
  recent: { _id: string; name: string; subject: string; createdAt: string; isRead: boolean }[];
  checkedAt: string;
  latencyMs: number;
};
const cards: [keyof Report["counts"], string, LucideIcon][] = [
  ["messages", "Inbox", Inbox], ["faculty", "Faculty", Users],
  ["events", "Events", Calendar], ["gallery", "Gallery images", Images],
];
const shortcuts: [string,string,LucideIcon][] = [
  ["notices","Edit notices",Bell],["navbar","Manage navigation",Navigation],
  ["clubs","Manage clubs",Users],["settings","Site settings",Settings],
];

export function Overview({ diagnostics = false }: { diagnostics?: boolean }) {
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/health", { signal: controller.signal, cache: "no-store" })
      .then(response => {
        if (response.status === 401) window.location.replace("/admin/login");
        if (!response.ok) throw Error();
        return response.json();
      })
      .then(data => { if (!controller.signal.aborted) setReport(data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setPending(false); });
    return () => controller.abort();
  }, [refresh]);
  function reload() {
    setPending(true);
    setError(false);
    setReport(undefined);
    setResult("");
    setRefresh(n => n + 1);
  }
  async function testWrite() {
    setPending(true);
    try {
      const res = await fetch("/api/admin/health", { method: "POST" });
      if (!res.ok || !(await res.json()).success) throw Error();
      setResult("Test record saved.");
    } catch { setResult("Could not save a test record."); }
    finally { setPending(false); }
  }
  return <>
    <AdminHeader title={diagnostics ? "Database status" : "Overview"}/>
    <div className="portal-body">
      <div className="portal-row">
        <div><p className="portal-label">Department of Information Technology</p>
          <h2>{diagnostics ? "Database checks" : "Website overview"}</h2></div>
        <button className="portal-action" disabled={pending} onClick={reload}>
          <RefreshCw size={15} className={pending ? "animate-spin" : ""}/>Refresh</button>
      </div>
      {error && <p className="portal-warning" role="alert">Could not load database records. Refresh to try again.</p>}
      {diagnostics ? <div className="portal-panel">
        <h3><Database size={19}/>MongoDB</h3>
        <p>{report ? "Read successful · " + report.latencyMs + " ms · " + new Date(report.checkedAt).toLocaleString() : pending ? "Checking connection…" : "Read unavailable"}</p>
        <button className="portal-action" disabled={pending} onClick={testWrite}>Run write test</button>
        <p role="status">{result}</p>
      </div> : <>
        <div className="portal-stats">
          {cards.map(([key,label,Icon]) => <Link className="portal-stat" key={key} href={"/admin/" + key}>
            <span><Icon size={18}/>{label}<ArrowUpRight size={15}/></span>
            <strong>{report?.counts[key] ?? "—"}</strong>
            {key === "messages" && report && <small>{report.counts.unread} unread</small>}
          </Link>)}
        </div>
        <div className="portal-columns">
          <div className="portal-panel">
            <div className="portal-row"><h3>Recent inquiries</h3><Link href="/admin/messages">Open inbox →</Link></div>
            {!report ? <p role="status">{pending ? "Loading inquiries…" : "Inbox unavailable"}</p> :
              !report.recent.length ? <p>No inquiries in the inbox yet.</p> :
              report.recent.map(m => <Link className="portal-message" href="/admin/messages" key={m._id}>
                <div><strong>{m.subject}</strong><span>{m.name}</span></div>
                {!m.isRead && <small>New</small>}
                <time>{new Date(m.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</time>
              </Link>)}
          </div>
          <div className="portal-panel"><h3>Quick links</h3>
            {shortcuts.map(([path,label,Icon]) => <Link className="portal-shortcut" href={"/admin/"+path} key={path}><Icon size={17}/>{label}<ArrowUpRight size={15}/></Link>)}
          </div>
        </div>
      </>}
    </div>
  </>;
}
