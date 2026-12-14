"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRobotSpeaking } from "./RobotGuide";
import { Pause, Play } from "lucide-react";

type Scene = "campus" | "department" | "club";

export function CampusRobots({ scene = "campus" }: { scene?: Scene }) {
  const speaking=useRobotSpeaking();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  const [accent, trim] = scene === "club" ? ["#ffc6f5","#99e6ff"] :
    scene === "department" ? ["#ffddb0","#bca4ff"] : ["#ffd193","#dfc1ff"];
  const shell=scene==="campus"?["#c6acff","#9866ec","#552293"]:scene==="club"?["#ffaece","#e969ab","#85236d"]:["#ffcc9c","#fc845e","#9a3856"];
  const paint = (name: string) => "url(#"+uid+name+")";

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    let visible = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (!visible || paused || document.hidden || reduced.matches) root.pauseAnimations();
      else root.unpauseAnimations();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    sync();
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused]);

  return (
    <div className="relative mx-auto shrink-0" style={{width:scene==="campus"?"min(100%, clamp(294px, 36vw, 520px))":"min(100%, clamp(230px, 26vw, 348px))"}}>
      <svg ref={svg} viewBox="0 0 520 460" width="520" height="460" className="block h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id={uid+"shell"} x1="0" y1="0" x2=".65" y2="1">
            <stop stopColor="#fff"/><stop offset=".46" stopColor={shell[0]}/><stop offset=".8" stopColor={shell[1]}/><stop offset="1" stopColor={shell[2]}/>
          </linearGradient>
          <linearGradient id={uid+"visor"} x2=".22" y2="1">
            <stop stopColor="#493367"/><stop offset=".38" stopColor="#1e1235"/><stop offset="1" stopColor="#0e071e"/>
          </linearGradient>
          <radialGradient id={uid+"halo"}>
            <stop stopColor={accent} stopOpacity=".42"/><stop offset="1" stopColor={accent} stopOpacity="0"/>
          </radialGradient>
          <radialGradient id={uid+"core"} cx=".34" cy=".22" r=".8">
            <stop stopColor="#fff"/><stop offset=".32" stopColor={accent}/><stop offset="1" stopColor="#8f4099"/>
          </radialGradient>
        </defs>
        <ellipse cx="266" cy="223" rx="250" ry="219" fill={paint("halo")}/>
        <g fill="none" stroke={accent} strokeWidth="1.4">
          <ellipse cx="263" cy="411" rx="129" ry="19" opacity=".45"/>
          <ellipse cx="263" cy="411" rx="95" ry="12" strokeDasharray="21 9" opacity=".82">
            <animate attributeName="stroke-dashoffset" from="0" to="-60" dur="4s" repeatCount="indefinite"/>
          </ellipse>
          <path d="M62 298H20V171l44-44h81l52-52h124l33 33h79" opacity=".33" strokeDasharray="3 5"/>
          <path d="M376 330h57l38-38v-96" opacity=".6"/>
          <circle cx="471" cy="196" r="4" fill={accent}/>
          <circle cx="433" cy="108" r="4" fill={trim}/>
        </g>

        {/* The small scout looks down at the floating network. */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;8 -12;0 0" dur="4.7s" repeatCount="indefinite"/>
          <g transform="translate(106 88) rotate(12)">
            <path d="M0-21v-17" stroke="#c8eef5" strokeWidth="4"/>
            <circle cy="-39" r="6" fill={trim}/>
            <path d="M-22 23L0 61 22 23" fill={paint("halo")}/>
            <rect x="-48" y="-10" width="96" height="23" rx="10" fill="#482c6b"/>
            <rect x="-39" y="-27" width="78" height="57" rx="23" fill={paint("shell")}/>
            <rect x="-30" y="-18" width="63" height="37" rx="17" fill={paint("visor")}/>
            <path d="M-10 0v6M15 0v6" stroke={trim} strokeLinecap="round" strokeWidth="6"/>
            <ellipse cy="30" rx="13" ry="4" fill={accent}/>
          </g>
        </g>

        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0" dur="3.9s" repeatCount="indefinite"/>
          <ellipse cx="278" cy="359" rx="44" ry="44" fill={paint("halo")}/>
          <path d="M239 311l16 42q22 16 46 0l16-42" fill={paint("visor")}/>
          <ellipse cx="278" cy="353" rx="21" ry="5" fill={accent}/>
          <path d="M204 236Q274 207 353 236L331 312Q281 365 228 318Z" fill={paint("shell")} stroke="#efe5ff" strokeWidth="2"/>
          <path d="M223 246Q278 267 331 246L321 280Q277 311 233 280Z" fill={paint("visor")}/>
          <path d="M262 262l-9 8 9 8m30-16 9 8-9 8m-12-19-6 22" stroke={accent} strokeWidth="4" strokeLinecap="round" fill="none"/>
          <circle cx="278" cy="315" r="8" fill={paint("core")}/>

          {/* Jointed arm supporting the hologram. */}
          <path d="M210 252L173 310 115 287" fill="none" stroke="#392254" strokeWidth="31" strokeLinejoin="round"/>
          <rect x="172" y="241" width="36" height="62" rx="18" transform="rotate(32 190 272)" fill={paint("shell")}/>
          <circle cx="172" cy="307" r="15" fill={paint("core")}/>
          <path d="M158 293L121 276Q90 264 84 286Q101 311 149 318Z" fill={paint("shell")}/>
          <ellipse cx="104" cy="275" rx="27" ry="6" fill={accent}/>
          <path d="M61 229L92 275H116L147 229Z" fill={paint("halo")}/>

          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 349 252;-8 349 252;0 349 252" dur="4s" repeatCount="indefinite"/>
            <path d="M347 250l39 42 30-55" fill="none" stroke="#2d204c" strokeWidth="32" strokeLinejoin="round"/>
            <rect x="342" y="237" width="37" height="61" rx="18" transform="rotate(-43 361 268)" fill={paint("shell")}/>
            <circle cx="389" cy="290" r="15" fill={paint("core")}/>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0 389 290;-16 389 290;6 389 290;-16 389 290;0 389 290;0 389 290" keyTimes="0;.12;.24;.36;.48;1" dur="5s" repeatCount="indefinite"/>
              <rect x="388" y="224" width="36" height="59" rx="17" transform="rotate(23 406 254)" fill={paint("shell")}/>
              <g transform="translate(423 216) rotate(18)">
                <path d="M-16-6v-25M0-6v-32M16-6v-24M-19 6l-13-14" stroke="#e7dbff" strokeLinecap="round" strokeWidth="11"/>
                <rect x="-23" y="-15" width="46" height="40" rx="16" fill={paint("shell")}/>
                <circle cy="4" r="10" fill={paint("visor")}/><circle cy="4" r="6" fill={accent}/>
              </g>
            </g>
          </g>

          <g>
            <animateTransform attributeName="transform" type="rotate" values="-4 275 198;3 275 198;-4 275 198" dur="6s" repeatCount="indefinite"/>
            <rect x="155" y="138" width="244" height="62" rx="22" fill="#2b174b"/>
            <rect x="159" y="148" width="235" height="41" rx="17" fill={accent}/>
            <rect x="170" y="88" width="214" height="153" rx="66" fill={paint("shell")} stroke="#fff" strokeWidth="2"/>
            <rect x="181" y="109" width="183" height="112" rx="49" fill={paint("visor")} stroke="#66548e" strokeWidth="4"/>
            <path d="M202 139Q215 118 250 120H313" stroke="#e6fffe" opacity=".32" strokeWidth="5" strokeLinecap="round" fill="none"/>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;-9 4;0 0" dur="6s" repeatCount="indefinite"/>
              {[233,310].map(x=><rect key={x} x={x-9} y="145" width="18" height="32" rx="9" fill={accent}>
                <animate attributeName="height" values="32;32;3;32;32" keyTimes="0;.46;.49;.52;1" dur="4.1s" repeatCount="indefinite"/>
                <animate attributeName="y" values="145;145;160;145;145" keyTimes="0;.46;.49;.52;1" dur="4.1s" repeatCount="indefinite"/>
              </rect>)}
              {speaking ? <ellipse cx="271" cy="191" rx="13" ry="5" fill={accent}>
                <animate attributeName="ry" values="3;9;4;7;2;8;3" dur=".72s" repeatCount="indefinite"/>
              </ellipse> : <path d="M257 186q14 14 29 0" stroke={accent} strokeWidth="5" strokeLinecap="round" fill="none"/>}
            </g>
          </g>
        </g>

        {/* Orbiting nodes trace the meridians of the network globe. */}
        <g transform="translate(104 206) rotate(-18)">
          <circle r="48" fill="#231538" fillOpacity=".87" stroke={accent} strokeWidth="2"/>
          <g fill="none" stroke={accent} opacity=".74">
            <ellipse rx="48" ry="14"/><ellipse rx="38" ry="48"/>
            <ellipse rx="16" ry="48"><animate attributeName="rx" values="16;47;16;2;16" dur="5s" repeatCount="indefinite"/></ellipse>
            <path d="M-42-23L-11-36 18-12 42-23M-38 29L-10 16 18-12 31 34"/>
          </g>
          <g fill={trim}>{[[-11,-36],[18,-12],[-10,16],[31,34]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4"/>)}</g>
          <circle r="5" fill={accent}><animateMotion path="M-48 0A48 14 0 1 0 48 0A48 14 0 1 0 -48 0" dur="3.4s" repeatCount="indefinite"/></circle>
        </g>
      </svg>
      <button type="button" className="absolute bottom-0 right-0 grid size-11 place-items-center rounded-full border border-white/30 bg-ink/80 text-white motion-reduce:hidden"
        aria-label={paused?"Play robot animation":"Pause robot animation"} onClick={()=>setPaused(!paused)}>
        {paused?<Play size={16}/>:<Pause size={16}/>}
      </button>
    </div>
  );
}
