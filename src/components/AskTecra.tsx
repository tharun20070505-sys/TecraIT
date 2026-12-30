"use client";

import {useRef, useState, useEffect} from "react";
import {usePathname} from "next/navigation";
import dynamic from "next/dynamic";
import {MessageCircle} from "lucide-react";
import {useTneaCode} from "./common/useTneaCode";

const ChatPanel = dynamic(() => import("./ChatPanel"), {
  loading: () => <span role="status" className="rounded-full bg-slate-950 p-3">Opening chat…</span>,
});

type Row = [string,string,string];
async function refreshGuide(rows: { current: Row[] }, expires: { current: number }) {
  if(!rows.current.length || Date.now()>expires.current){
    const res=await fetch("/api/tecra-guide",{signal:AbortSignal.timeout(10000)});
    if(!res.ok) throw Error();
    rows.current=await res.json();
    expires.current=Date.now()+300000;
  }
}

export default function AskTecra(){
  const path = usePathname();
  const code = useTneaCode();
  const [open,setOpen] = useState(false);
  const [log,setLog] = useState<Row[]>([]);
  const [busy,setBusy] = useState(false);
  const rows = useRef<Row[]>([]);
  const expires = useRef(0);
  const body = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(()=>{if(open && body.current) body.current.scrollTop=body.current.scrollHeight},[open,log,busy]);
  if (path.startsWith("/admin")) return null;
  function close(){setOpen(false);requestAnimationFrame(()=>launcher.current?.focus())}
  async function ask(raw:string){
    const q=raw.trim();
    if(!q || busy) return;
    setBusy(true);
    if(input.current) input.current.value="";
    let result:Row;
    try {
      const [{ reply }] = await Promise.all([import("./guideReply"), refreshGuide(rows, expires)]);
      result=reply(q,rows.current,code);
    } catch {result=["","I couldn't load the department guide. Please try again or contact the office.","/contact"]}
    setLog(old=>[...old.slice(-19),[q,result[1],result[2]] as Row]);
    setBusy(false);
    input.current?.focus();
  }
  return <div className="fixed bottom-4 right-4 z-[120] text-sm text-slate-100">
    {!open ? <button ref={launcher} onClick={()=>setOpen(true)} className="flex items-center gap-2 rounded-full bg-slate-950 px-4 py-3 font-semibold text-white shadow-xl"><MessageCircle size={20} className="text-sky-300"/>Ask TECRA</button> :
    <ChatPanel body={body} input={input} close={close} ask={ask} log={log} busy={busy} />}
  </div>
}
