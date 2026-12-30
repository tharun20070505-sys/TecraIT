import type { RefObject } from "react";
import { MessageCircle, Send, X } from "lucide-react";

type Props = {
  body: RefObject<HTMLDivElement | null>;
  input: RefObject<HTMLInputElement | null>;
  close: () => void;
  ask: (question: string) => Promise<void>;
  log: [string, string, string][];
  busy: boolean;
};

export default function ChatPanel({ body, input, close, ask, log, busy }: Props) {
  return (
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
    </section>
  );
}
