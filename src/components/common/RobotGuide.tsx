"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw, Volume2, VolumeX, X } from "lucide-react";

const lines = new Map([
  ["Home", "Hi there! Welcome to the Department of Information Technology. I’m your TECRA guide. Shall we explore our AI projects together?"],
  ["About Department", "Welcome to our About Department page. Let me show you what we teach and what you can explore in our labs."],
  ["Faculty Directory", "Meet our IT faculty. Search the directory to find a teacher or project mentor."],
  ["Department Gallery", "Welcome to the gallery! Open a photo to take a closer look at life in our department."],
  ["Department and College Events", "Welcome to Events! Let’s see what’s happening on campus."],
  ["Student Clubs and Societies", "Welcome to our student clubs! Pick a technical or creative club to see what students do together."],
  ["Career and Placements", "Welcome to Placements. Let’s get you ready for your next interview."],
  ["Inquiry Portal and Contact", "Have a question? We’d love to hear from you. You can reach our department using the form below."],
  ["Alumni Network", "Welcome to our alumni network. Meet our graduates and find out how they can guide you."],
  ["Student Life", "Welcome to Student Life! Explore clubs, activities and student achievements."],
  ["Campus Life and Facilities", "Take a look around our campus. Explore student spaces, facilities and photos below."],
  ["Department Achievements", "Welcome to Achievements. Discover the awards and milestones of our IT community."],
  ["TECRA IT Association", "Meet TECRA, our IT student association. Explore the team and its activities."],
]);
function guideVoice(voices: SpeechSynthesisVoice[]) {
  // Voice names and locales vary by browser. Keep the system fallback available.
  function score(v: SpeechSynthesisVoice) {
    const indian = /^en[-_]IN\b/i.test(v.lang);
    const preferred = /\b(Neerja|Veena|Heera|Kajal|Aditi|Samantha|Aria|Jenny|Sonia|Ava|Serena|Moira|Zira)\b/i.test(v.name);
    const enhanced = /\b(natural|premium|enhanced|neural)\b/i.test(v.name);
    return (preferred ? 12 : 0) + (indian ? 10 : 0) + (enhanced ? 4 : 0) + (v.default ? 1 : 0);
  }
  return voices.filter(v => /^en(?:[-_]|$)/i.test(v.lang))
    .sort((a,b) => score(b)-score(a))[0];
}

const Speaking=createContext(false);
export function useRobotSpeaking(){return useContext(Speaking);}
const key="tecra-voice-guide";
let enabledThisTab=true;
function remember(value:boolean){
  enabledThisTab=value;
  try { localStorage.setItem(key,value?"on":"off"); } catch {}
  try { sessionStorage.removeItem(key); } catch {}
}

export function RobotGuide({title,children}:{title:string;children:ReactNode}){
  const line=lines.get(title) ?? "Welcome to "+title+". Explore this page to learn more about our IT community.";
  const current=useRef<SpeechSynthesisUtterance|null>(null);
  const [supported,setSupported]=useState(true);
  const [enabled,setEnabled]=useState(true);
  const [dismissed,setDismissed]=useState(false);
  const pending=useRef(false);
  const [talking,setTalking]=useState(false);
  const [notice,setNotice]=useState("");
  const stop=useCallback(()=>{
    const previous=current.current;
    current.current=null;
    if(previous){
      previous.onstart=previous.onend=previous.onerror=null;
      window.speechSynthesis.cancel();
    }
    setTalking(false);
  },[]);
  const play=useCallback((automatic=false)=>{
    pending.current=automatic;
    stop();
    setNotice("");
    try {
      const synth=window.speechSynthesis;
      const speech=new SpeechSynthesisUtterance(line);
      const english=guideVoice(synth.getVoices());
      if(english) speech.voice=english;
      speech.lang=english?.lang ?? "en-IN";
      speech.rate=.92;
      speech.pitch=1.1;
      speech.volume=.9;
      current.current=speech;
      speech.onstart=()=>{if(current.current===speech){pending.current=false;setTalking(true);}};
      speech.onend=()=>{
        if(current.current===speech){pending.current=false;current.current=null;setTalking(false);}
      };
      speech.onerror=()=>{
        if(current.current!==speech)return;
        current.current=null;
        setTalking(false);
        setNotice(pending.current ? "Tap the page to hear your guide." : "Audio could not start. Tap Replay to try again.");
      };
      synth.speak(speech);
    } catch {
      current.current=null;
      setNotice(automatic ? "Tap the page to hear your guide." : "Voice unavailable. You can read the introduction above.");
    }
  },[line,stop]);

  useEffect(()=>{
    if(!window.speechSynthesis || !window.SpeechSynthesisUtterance){
      setSupported(false);
      setNotice("This browser supports text introductions only.");
      return;
    }
    let saved:string|null=null;
    try { saved=localStorage.getItem(key); } catch {}
    if(saved===null){
      try { saved=sessionStorage.getItem(key); } catch {}
    }
    if(saved!==null) enabledThisTab=saved!=="off";
    setEnabled(enabledThisTab);
    pending.current=enabledThisTab;
    let attempted=false;
    function introduce(){
      if(attempted || !pending.current || !enabledThisTab || document.hidden)return;
      attempted=true;
      play(true);
    }
    // Browser autoplay policies can require a real click, tap or key press.
    function unlock(event:Event){
      if(!event.isTrusted || !pending.current || !enabledThisTab || document.hidden)return;
      if(event.target instanceof Element && event.target.closest("[data-guide-controls]"))return;
      if(event instanceof KeyboardEvent && (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !["Enter"," "].includes(event.key)))return;
      attempted=true;
      play();
    }
    function visibility(){
      if(document.hidden){stop();}
      else introduce();
    }
    const timer=window.setTimeout(introduce,300);
    document.addEventListener("click",unlock,true);
    document.addEventListener("keydown",unlock,true);
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("pagehide",stop);
    return ()=>{
      pending.current=false;
      window.clearTimeout(timer);
      document.removeEventListener("click",unlock,true);
      document.removeEventListener("keydown",unlock,true);
      document.removeEventListener("visibilitychange",visibility);
      window.removeEventListener("pagehide",stop);
      stop();
    };
  },[play,stop]);

  function toggle(){
    remember(!enabled);
    setEnabled(!enabled);
    if(enabled){pending.current=false;stop();setNotice("");}else play();
  }

  if(dismissed)return <button type="button" className="min-h-11 rounded-xl border border-gold/50 px-4 text-gold" data-guide-controls="" onClick={()=>{setDismissed(false);if(enabled)play();}}>Show TECRA guide</button>;
  return (
    <div className="mx-auto flex w-full min-w-0 flex-col items-center md:max-w-[320px] md:shrink-0 lg:max-w-[390px]">
      <Speaking.Provider value={talking}>{children}</Speaking.Provider>
      <div className="relative mt-2 w-full max-w-[390px] rounded-xl px-5 py-4" style={{background:"var(--tecra-surface)",color:"#fff"}}>
        <span aria-hidden="true" className="absolute -top-2 left-1/2 size-4 rotate-45 bg-[var(--tecra-surface)]" />
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{color:"var(--tecra-highlight)"}}>
          <span aria-hidden="true" className={"size-2 rounded-full bg-current "+(talking?"motion-safe:animate-pulse":"")}/>
          TECRA guide
          <button type="button" aria-label="Dismiss TECRA guide" className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center" data-guide-controls="" onClick={()=>{pending.current=false;stop();setDismissed(true);}}><X size={18}/></button>
        </div>
        <p className="my-2 text-sm leading-relaxed" style={{color:"#f8fafc"}}>{line}</p>
        {supported && <div data-guide-controls="" className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={toggle} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#a7430c] hover:bg-[#85340b] px-4 text-sm font-bold" style={{color:"#ffffff"}}>
            {enabled?<VolumeX size={16}/>:<Volume2 size={16}/>}
            {enabled?"Mute guide":"Enable voice"}
          </button>
          {enabled && <button type="button" onClick={()=>play()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 px-3 text-sm font-semibold text-white"><RotateCcw size={15}/>Replay</button>}
        </div>}
        {notice && <p role="status" className="mt-2 text-xs">{notice}</p>}
      </div>
    </div>
  );
}
