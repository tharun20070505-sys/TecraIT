"use client";

import {useRef, useState, useEffect} from "react";
import {usePathname} from "next/navigation";
import {MessageCircle, Send, X} from "lucide-react";
import {useTneaCode} from "./common/useTneaCode";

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
    <section aria-label="Ask TECRA" onKeyDown={e=>{if(e.key==="Escape")close()}} className="flex h-[min(540px,calc(100dvh-2rem))] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-600 bg-[#181c23] shadow-2xl">
      <div className="flex items-center gap-3 bg-slate-950 p-4 text-white"><MessageCircle className="text-sky-300"/><strong className="grow">Ask TECRA</strong><button aria-label="Close chat" onClick={close}><X/></button></div>
      <div ref={body} role="log" className="grow space-y-4 overflow-y-auto overscroll-contain bg-[#090b0e] p-4 [overflow-wrap:anywhere]">
        <div>Hi! I can help you find information on the IT department website.</div>
        <div className="flex flex-wrap gap-2">{["Who is the HoD?","Semester 4 subjects","Upcoming events","Clubs","Office hours"].map(q=><button key={q} disabled={busy} onClick={()=>ask(q)} className="rounded-full border border-slate-500 bg-[#181c23] px-3 py-2">{q}</button>)}</div>
        {log.map(([q,a,url],i)=><div key={i}>
          <div className="ml-auto w-fit max-w-[90%] rounded-xl bg-[#8c1c75] px-3 py-2 text-white">{q}</div>
          <div className="mt-2 whitespace-pre-line rounded-xl bg-[#181c23] p-3 leading-relaxed shadow-sm">{a}{url && <a onClick={close} href={url} className="mt-2 block font-semibold text-sky-300 underline">View {url.split("/")[1].replaceAll("-"," ")||"home page"} →</a>}</div>
        </div>)}
        {busy && <div>Checking TECRA…</div>}
      </div>
      <form className="flex gap-2 border-t border-slate-600 p-3" onSubmit={e=>{e.preventDefault();void ask(input.current?.value||"")}}>
        <input autoFocus ref={input} maxLength={200} aria-label="Question" placeholder="Ask about TECRA…" className="min-w-0 grow rounded-lg bg-black text-white placeholder:text-slate-300 px-3 text-base"/>
        <button disabled={busy} aria-label="Send question" className="rounded-xl bg-[#c9152d] text-white p-3"><Send size={18}/></button>
      </form>
    </section>}
  </div>
}
