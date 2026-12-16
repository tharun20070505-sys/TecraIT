"use client";

import {useRef, useState, useEffect} from "react";
import {usePathname} from "next/navigation";
import {MessageCircle, Send, X} from "lucide-react";
import {useTneaCode} from "./common/useTneaCode";

type Row = [string,string,string];
const fallback: Row = ["", "I couldn't verify that on TECRA. Try a course code, faculty name or club name, or ask the department.", "/contact"];
function words(s:string) {
  return s.toLowerCase().replace(/head (?:of )?(?:the )?(?:it )?department|h\.?o\.?d\b/g,"hod")
    .replace(/b\.tech/g,"btech").replace(/e-mail/g,"email").replace(/(\d)(st|nd|rd|th)\b/g,"$1")
    .replace(/\bsem\b/g,"semester").replace(/\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth)\b/g,
      w=>String("first second third fourth fifth sixth seventh eighth".split(" ").indexOf(w)+1))
    .replace(/\b(?:who|what|where|when|is|are|the|a|an|me|tell|give|please|show|of|in|for|to|at|do|i|can|how|my|your|our|it|and|does|have|find|get|there|which|details|about|on)\b/g," ")
    .split(/[^a-z0-9]+/).filter(Boolean).map(w=>w.replace(/s$/,""));
}

function reply(question:string, rows:Row[], code:string):Row {
  const nameQuery = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if ((/\btecra\b/.test(nameQuery) && /\b(mean|means|meaning|full ?form|stands? for|expand|expansion|acronym|tag ?line|motto|slogan)\b/.test(nameQuery))
      || /^(what is tecra( it)?|tecra|full ?form|tag ?line)$/.test(nameQuery)) {
    return ["", "TECRA stands for Technology, Excellence, Creativity, Research and Advancement.\n\nIt means empowering students through technological excellence, creativity, research and continuous advancement.\n\nOur tagline is “Innovate. Inspire. Transform.”", "/about"];
  }
  if (/^(hi|hello|hey|help)[!.? ]*$/i.test(question)) return ["","Hi! Ask me about the department, a semester, a club or a faculty member.",""];
  if (/\b(tnea|counselling code|college code)\b/i.test(question)) return ["", code ? "The TNEA counselling code is "+code+"." : "Please confirm the current counselling code with the department.",code?"/":"/contact"];
  const q = words(question);
  if (/^where\b/i.test(question) && /\b(college|institute|department|tecra|campus)\b/i.test(question) && !/\b(find|see|view|apply|download)\b/i.test(question)) q.push("location","address");
  if (q.length===1 && q[0]==="curriculum") q.push("syllabu");
  if (q.length===1 && q[0]==="event") q.push("schedule");
  if (!q.length) return fallback;
  const sem = question.toLowerCase().match(/(?:semester|sem)\s*([ivx]+)\b/);
  if (sem) q.push(String("0 i ii iii iv v vi vii viii".split(" ").indexOf(sem[1])));
  let best = fallback, score = 0;
  for (const row of rows) {
    const keys = words(row[0]);
    const hits = q.filter(w=>keys.includes(w));
    if (!hits.length || hits.length===1 && hits.every(w=>["department","college","tecra","list","number","time","office","semester","course","student","campu"].includes(w)) && q.length>1) continue;
    if (q.some(w=>/^\d+$/.test(w) && !keys.includes(w))) continue;
    const value = hits.length + hits.length/Math.max(1,keys.length);
    if (value>score) {score=value;best=row}
  }
  return best;
}

// The cache clock is used only when an explicit question is submitted.
async function loadGuide(cache: {rows: Row[]; expires: number}): Promise<Row[]> {
  if(cache.rows.length && Date.now() < cache.expires) return cache.rows;
  const response = await fetch("/api/tecra-guide", {signal: AbortSignal.timeout(10000)});
  if(!response.ok) throw new Error("Guide request failed");
  const rows: Row[] = await response.json();
  cache.rows = rows;
  cache.expires = Date.now() + 300000;
  return rows;
}

export default function AskTecra(){
  const path = usePathname();
  const code = useTneaCode();
  const [open,setOpen] = useState(false);
  const [log,setLog] = useState<Row[]>([]);
  const [busy,setBusy] = useState(false);
  const cache = useRef({rows: [] as Row[], expires: 0});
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
      const rows=await loadGuide(cache.current);
      result=reply(q,rows,code);
    } catch {result=["","I couldn't load the department guide. Please try again or contact the office.","/contact"]}
    setLog(old=>[...old.slice(-19),[q,result[1],result[2]] as Row]);
    setBusy(false);
    input.current?.focus();
  }
  return <div className="tecra-chat-dock fixed z-[120] text-sm text-white" data-chat-open={open ? "true" : "false"}>
    {!open ? <button ref={launcher} onClick={()=>setOpen(true)} className="flex min-h-12 items-center gap-2 rounded-full border border-gold/50 bg-[#302923] px-4 py-3 font-semibold text-white shadow-xl"><MessageCircle size={20} className="text-orange-300"/>Ask TECRA</button> :
    <section aria-label="Ask TECRA" onKeyDown={e=>{if(e.key==="Escape")close()}} className="flex h-[min(540px,calc(100dvh-4rem))] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#6f5b4b] bg-[#302923] shadow-2xl">
      <div className="flex items-center gap-3 bg-[#302923] p-4 text-white"><MessageCircle className="text-orange-300"/><strong className="grow">Ask TECRA</strong><button aria-label="Close chat" onClick={close}><X/></button></div>
      <div ref={body} role="log" className="grow space-y-4 overflow-y-auto overscroll-contain bg-[#201c19] p-4 [overflow-wrap:anywhere]">
        <div>Hi! I can help you find information on the IT department website.</div>
        <div className="flex flex-wrap gap-2">{["Who is the HoD?","Semester 4 subjects","Upcoming events","Clubs","Office hours"].map(q=><button key={q} disabled={busy} onClick={()=>ask(q)} className="rounded-full border border-[#6f5b4b] bg-[#302923] px-3 py-2">{q}</button>)}</div>
        {log.map(([q,a,url],i)=><div key={i}>
          <div className="ml-auto w-fit max-w-[90%] rounded-xl bg-[#a7430c] px-3 py-2 text-white">{q}</div>
          <div className="mt-2 whitespace-pre-line rounded-xl bg-[#302923] p-3 leading-relaxed shadow-sm">{a}{url && <a onClick={close} href={url} className="mt-2 block font-semibold text-orange-300 underline">View {url.split("/")[1].replaceAll("-"," ")||"home page"} →</a>}</div>
        </div>)}
        {busy && <div>Checking TECRA…</div>}
      </div>
      <form className="flex gap-2 border-t border-[#6f5b4b] p-3" onSubmit={e=>{e.preventDefault();void ask(input.current?.value||"")}}>
        <input autoFocus ref={input} maxLength={200} aria-label="Question" placeholder="Ask about TECRA…" className="min-w-0 grow rounded-lg bg-black text-white placeholder:text-slate-300 px-3 text-base"/>
        <button disabled={busy} aria-label="Send question" className="rounded-xl bg-[#a7430c] text-white p-3"><Send size={18}/></button>
      </form>
    </section>}
  </div>
}
