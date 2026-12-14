"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe2, Pause, Play, X } from "lucide-react";

// Imaginary destinations, independent of the college's physical campus.
const routes = [
  ["/", "Home", "India", "Western Ghats", "#0b1842", "#ff9672", "#7fffe5"],
  ["/about", "About", "Egypt", "Giza", "#321841", "#ffac55", "#ffeab4"],
  ["/faculty", "Faculty", "Switzerland", "Alps", "#11284f", "#93d7ec", "#e3faff"],
  ["/clubs", "Clubs", "Japan", "Kyoto", "#291048", "#ff7396", "#ffdbac"],
  ["/events", "Events", "USA", "New York", "#190d49", "#bc55ee", "#5cffff"],
  ["/gallery", "Gallery", "Iceland", "Aurora coast", "#051538", "#138e99", "#70ffbe"],
  ["/placements", "Placements", "UAE", "Dubai", "#251944", "#ffa972", "#ffe199"],
  ["/alumni", "Alumni", "Singapore", "Marina Bay", "#061c46", "#3da7de", "#a3ffe7"],
  ["/contact", "Contact", "Nepal", "Himalayas", "#321a56", "#ef9dbf", "#ffe8ed"],
];

const climates = ["Monsoon rain","Desert wind","Alpine snow","Cherry blossoms","Winter sleet","Northern lights","Golden haze","Tropical shower","Mountain mist"];

// Drift through a volume of particles in camera space. Near particles move faster.
function atmosphere(c:CanvasRenderingContext2D,w:number,h:number,id:number,t:number,pan:number,scroll:number) {
  const seed = (i:number) => Math.abs(Math.sin(i*47.39+id)*927.31)%1;
  const wrap = (n:number) => n-Math.floor(n);
  const rain=id===0||id===4||id===7;
  const fog=id===0||id===8||id===6||id===1;
  c.save();
  if(fog) {
    for(let i=0;i<5;i++){
      c.save();
      c.translate((wrap(seed(i)+t*.022)*2-.5)*w,h*(.34+seed(i+7)*.42));
      c.scale(1,id===8?.32:.14);
      const g=c.createRadialGradient(0,0,0,0,0,w*.55);
      g.addColorStop(0,id===1?"#ffc67672":id===6?"#ffddba66":"#effaff68");
      g.addColorStop(1,"#fff0");
      c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore();
    }
  }
  if(id===5){
    c.globalCompositeOperation="screen";
    for(let i=0;i<100;i++){
      const y=h*(.27+.07*Math.cos(i*.09+t*.5)+.05*Math.sin(i*.18-t*.32));
      const g=c.createLinearGradient(0,y-h*.2,0,y);
      g.addColorStop(0,"#44ffaa00");g.addColorStop(.92,"#44ffbe44");g.addColorStop(1,"#44ffaa00");
      c.fillStyle=g;c.fillRect(i*w/100,y-h*.2,w/100+1,h*.2);
    }
  }
  if(id===4 || id===7) {
    // Headlight trails converge on the avenue. Reflections shimmer along the bay.
    for(let i=1;i<64;i++){
      const p=wrap(seed(i)+t*(id===4?.38:.07));
      c.fillStyle=i%2?"#ffe09088":"#ff726666";
      if(id===4) c.fillRect(w*(.5+(i%2?1:-1)*p*.48),h*(.61+p*.24),p*11,1+p*2);
      else c.fillRect(w*seed(i)+Math.sin(t*3+i)*5,h*(.71+p*.27),3+p*15,1);
    }
  }
  const speed=[.81,.013,.079,.11,.49,.016,-.024,.99,.009,.002][id];
  const wind=[-.09,.24,.025,.064,-.14,.001,.007,.012,.05,0][id];
  for(let i=1;i<=(id===9?400:rain?176:83);i++){
    const depth=.38+2.7*wrap(seed(i+212)-t*(id===9?.058:.013)-scroll*.11);
    const k=1/depth;
    const x=w*(.5+(wrap(seed(i)+wind*t)-.5)*3.2*k)+pan*55*k;
    const y=h*(.5+(wrap(seed(i+790)+speed*t*.32)-.5)*3.2*k);
    if(x< -30 || x>w+30 || y< -50 || y>h+30) continue;
    c.globalAlpha=Math.min(.95,.27+.25*k);
    if(rain){
      c.strokeStyle=id===4?"#f8efff":"#bbf4ff";c.lineWidth=.82*k;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+wind*65*k,y+speed*23*k);c.stroke();
    }else if(id===3){
      c.save();c.translate(x+8*Math.sin(t+i),y);c.rotate(t+i);
      c.scale(k,k*(.22+.78*Math.abs(Math.cos(t*2+i))));
      c.fillStyle=i%3?"#ffbad6":"#fff4fa";c.beginPath();
      c.moveTo(-7,0);c.bezierCurveTo(-2,-7,5,-5,7,0);c.bezierCurveTo(2,5,-4,4,-7,0);c.fill();c.restore();
    }else{
      c.fillStyle=id===1||id===6?"#ffdc92":"#eaffff";
      c.beginPath();c.arc(x,y,k*(id===2?2:.98),0,Math.PI*2);c.fill();
    }
  }
  c.restore();
}

function Landscape({ index, paused, space }: { space:boolean; index: number; paused: boolean }) {
  const ref=useRef<HTMLCanvasElement>(null);
  const clock=useRef(0);
  const id=space?9:index;
  useEffect(()=>{
    const canvas=ref.current;
    const ctx=canvas?.getContext("2d");
    if(!canvas || !ctx) return;
    const image=new Image();
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let w=0,h=0,frame=0,last=0,mx=0,pan=0,scroll=0,fade=0;
    const focus=[.52,.38,.43,.69,.5,.55,.74,.37,.47,.67][id];
    function paint(now:number){
      if(!ctx) return;
      const still=motion.matches||paused;
      const dt=Math.min(50,now-last)/1000;
      last=now;
      if(!still){
        clock.current+=dt;
        pan+=(mx-pan)*.07;
        scroll+=(Math.min(1,window.scrollY/h)-scroll)*.09;
      }
      const t=clock.current;
      if(image.naturalWidth){
        fade=still?1:Math.min(1,fade+dt*1.7);
        const drift=still?0:Math.sin(t*.13);
        const zoom=1.09+scroll*.085+(id===4||id===9?drift*.018:0);
        const cell=id<4?id:id-4;
        const sw=Math.floor(image.naturalWidth/2),sh=Math.floor(image.naturalHeight/(id<4?2:3));
        const ratio=Math.max(w/(sw-10),h/(sh-10))*zoom;
        const dw=(sw-10)*ratio, dh=(sh-10)*ratio;
        const dx=(w-dw)*focus+(pan*.024+drift*.009)*w;
        const dy=(h-dh)*(.4+scroll*(id===6?-.24:.22))+(id===6||id===8?drift*h*.009:0);
        ctx.globalAlpha=1;
        ctx.fillStyle=routes[index][4];ctx.fillRect(0,0,w,h);
        ctx.globalAlpha=fade;
        ctx.drawImage(image,(cell%2)*sw+5,Math.floor(cell/2)*sh+5,sw-10,sh-10,dx,dy,dw,dh);
        ctx.globalAlpha=1;
        atmosphere(ctx,w,h,id,t,pan,scroll);
      }
    }
    function loop(now:number){
      if(now-last>=32)paint(now);
      frame=requestAnimationFrame(loop);
    }
    function sync(){
      cancelAnimationFrame(frame);
      paint(performance.now());
      if(!paused&&!motion.matches&&!document.hidden&&image.naturalWidth)frame=requestAnimationFrame(loop);
    }
    function resize(){
      if(!canvas||!ctx)return;
      w=window.innerWidth;h=window.innerHeight;
      const scale=Math.min(devicePixelRatio,1.5,1800/w);
      canvas.width=w*scale;canvas.height=h*scale;
      ctx.setTransform(scale,0,0,scale,0,0);sync();
    }
    function move(e:PointerEvent){mx=e.clientX/w-.5;}
    image.onload=sync;
    image.src="/worlds/"+(id<4?0:1)+".webp";
    resize();
    window.addEventListener("resize",resize);
    window.addEventListener("pointermove",move);
    document.addEventListener("visibilitychange",sync);
    motion.addEventListener("change",sync);
    return ()=>{
      image.onload=null;cancelAnimationFrame(frame);
      window.removeEventListener("resize",resize);
      window.removeEventListener("pointermove",move);
      document.removeEventListener("visibilitychange",sync);
      motion.removeEventListener("change",sync);
    };
  },[id,index,paused]);
  return <canvas ref={ref} aria-hidden="true" className="voyage-sky" />;
}

function Journey({ path }: { path: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [entering, setEntering] = useState(false);
  const [space,setSpace] = useState(false);
  const [paused, setPaused] = useState(false);
  const index = Math.max(0,routes.findIndex(([url]) => path === url || path.startsWith(url+"/")));
  const [, , country, place, , , accent] = routes[index];
  useEffect(()=>{
    if (document.querySelector('.voyage[data-stop="true"]') || matchMedia("(prefers-reduced-motion: reduce)").matches || location.hash) return;
    let first = true;
    try {
      first = !sessionStorage.getItem("tecra-flight");

    } catch { first = path === "/"; }
    const show = requestAnimationFrame(()=>{
      try { sessionStorage.setItem("tecra-flight","1"); } catch {}
      setEntering(true);
    });
    function skip() { setEntering(false); }
    const timer = window.setTimeout(skip, first ? 2100 : 980);
    window.addEventListener("keydown",skip);
    window.addEventListener("wheel",skip);
    return ()=>{
      cancelAnimationFrame(show);
      clearTimeout(timer);
      window.removeEventListener("keydown",skip);
      window.removeEventListener("wheel",skip);
    };
  },[path]);
  return (
    <div className="voyage" data-world={space?9:index} data-entry={entering} data-space={space} data-stop={paused}>
      <Landscape space={space} index={index} paused={paused} />
      {entering && <div className="voyage-title">
        <small>TECRA &nbsp; / &nbsp; WORLD {String(index+1).padStart(2,"0")}</small>
        <strong>{space?"Orbit":place}</strong>
        <span>{space?"Deep space":country+" · "+climates[index]}</span>
        <button onClick={()=>setEntering(false)}>Skip intro →</button>
      </div>}
      <div className="voyage-tools">
        <button onClick={()=>dialog.current?.showModal()} aria-haspopup="dialog">
          <Globe2 size={18} color={space?"#d7caff":accent}/> Worlds · {country}
        </button>
        <button aria-pressed={space} aria-label="Space mode" onClick={()=>setSpace(!space)}>{space?"Earth":"Space"}</button>
        <button className="motion-reduce:hidden" aria-label={paused?"Resume landscape":"Pause landscape"} onClick={()=>setPaused(!paused)}>
          {paused?<Play size={16}/>:<Pause size={16}/>}
        </button>
      </div>
      <dialog ref={dialog} aria-label="Choose a TECRA world" className="voyage-map">
        <header><span>TECRA / Choose a world</span><button aria-label="Close worlds" onClick={()=>dialog.current?.close()}><X/></button></header>
        <nav aria-label="Worlds">
          {routes.map(([url,label,nation,city,top,bottom,color],i)=>(
            <Link key={url} href={url} prefetch={false} aria-current={path===url?"page":undefined}
              onClick={()=>{setSpace(false);dialog.current?.close();}}
              style={{background:"linear-gradient(145deg,"+top+","+bottom+"77)"}}>
              <small style={{color}}>{nation}</small>
              <strong>{label}</strong>
              <span>{city}</span><span>{climates[i]}</span>
            </Link>
          ))}
        </nav>
      </dialog>
      <style>{`
        body:has(.voyage){--orbit-ink:${space?"#e1d4ff":accent}}
        body:has(.voyage) #main-content :is(.page-banner,[aria-label="Department Hero Poster"]) h1{color:#fff!important;text-shadow:0 2px 14px #05091b!important;--heading-colors:linear-gradient(105deg,#fff,var(--orbit-ink))!important}
        body:has(.voyage) #main-content [aria-label="Department Hero Poster"] h1>span[aria-hidden]{color:var(--orbit-ink)!important;text-shadow:0 4px 0 #101a38,0 0 24px #050924!important}
        body:has(.voyage) #main-content [aria-label="Department Hero Poster"] :is(h1>span:last-child,p){background:#080f29ee!important;color:#fff!important;border-color:var(--orbit-ink)!important}
        body:has(.voyage) #main-content .page-banner :is(p,a,li){color:#fff!important}
        body:has(.voyage) #main-content .page-banner .text-gold,.voyage-title small,.voyage-tools button[aria-pressed]{color:var(--orbit-ink)!important}
        body:has(.voyage) #main-content .page-banner [data-motion-piece]{--heading-colors:linear-gradient(105deg,#fff,var(--orbit-ink))!important}
        .voyage-tools button[aria-pressed]{border-inline:1px solid #ffffff38}
        .voyage-title :is(strong,small,span){background:#060d25d9;padding:4px 16px}
        .voyage-tools button:focus-visible,.voyage-map a:focus-visible{outline:2px solid #fff;outline-offset:2px}
        @media(max-width:480px){.voyage .voyage-tools{right:6px;max-width:96vw}.voyage .voyage-tools button{padding:0 9px;font-size:12px}}
        .voyage-sky{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;background:#0b132c}
        body:has(.voyage) #main-content{position:relative;z-index:1;background:transparent}
        body:has(.voyage)>footer{position:relative;z-index:2}
        body:has(.voyage) #main-content>div:has(>section){background:transparent}
        body:has(.voyage) #main-content>div:has(>[aria-label="Department Hero Poster"])>div:first-child{visibility:hidden}
        body:has(.voyage) #main-content .page-banner{background:linear-gradient(95deg,#04091df7,#060c28c9 55%,#04091d55);min-height:65svh}
        body:has(.voyage) #main-content [aria-label="Department Hero Poster"]{background:linear-gradient(100deg,#04091ddd,#050c2644 72%)}
        body:has(.voyage) #main-content>div>section:not(.page-banner,[aria-label="Department Hero Poster"]){
          margin-block:clamp(26px,6vh,74px);width:96%;margin-inline:auto;border-radius:22px;
          box-shadow:0 20px 46px #01092255;
        }
        body:has(.voyage) #main-content>div>section:not(.page-banner,[aria-label="Department Hero Poster"],[class*="bg-"],.text-white){background:#fffdf8f5}
        .voyage[data-entry=true] .voyage-sky{z-index:2147483600;pointer-events:auto}
        .voyage-title{position:fixed;inset:0;z-index:2147483601;text-align:center;display:flex;flex-direction:column;align-items:center;padding-top:14svh;color:white;text-shadow:0 2px 15px #000;background:linear-gradient(#02071f66,transparent 50%,#03051c55);animation:arrive .5s ease-out}
        .voyage-title strong{font-size:clamp(2rem,7vw,7rem);letter-spacing:-.055em;line-height:1.2}
        .voyage-title small,.voyage-title span{letter-spacing:.22em;text-transform:uppercase;font-size:12px}
        .voyage-title button{position:absolute;bottom:9svh;background:#02091bcc;padding:12px 24px;border-radius:40px;border:1px solid #ffffff80}
        .voyage-tools{position:fixed;z-index:45;bottom:max(14px,env(safe-area-inset-bottom));right:16px;display:flex;align-items:center;background:#080f24ed;color:white;border:1px solid #ffffff50;border-radius:40px;box-shadow:0 6px 22px #0003}
        .voyage-tools button,.voyage-map button{min-height:44px;min-width:44px;padding:0 14px;font-size:13px;cursor:pointer}
        .voyage-tools button:first-child{display:flex;align-items:center;gap:8px}
        .voyage-map{margin:auto;width:min(760px,94vw);max-height:86svh;overflow:auto;padding:20px;background:#080e21;color:white;border:1px solid #ffffff44;border-radius:24px}
        .voyage-map::backdrop{background:#020617bf;backdrop-filter:blur(8px)}
        .voyage-map header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
        .voyage-map nav{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;perspective:850px}
        .voyage-map a{display:flex;flex-direction:column;justify-content:center;min-height:118px;padding:14px;border-radius:14px;border:1px solid #ffffff30;color:white;transition:transform .32s}
        .voyage-map a[aria-current]{border-color:white}
        .voyage-map a strong{font-size:clamp(15px,2vw,22px)}
        .voyage-map a span{font-size:12px}
        @keyframes arrive{from{opacity:0;transform:perspective(700px) translateZ(-220px)}}
        @media(max-width:600px){.voyage-map nav{grid-template-columns:repeat(2,1fr)}.voyage-map{padding:12px}.voyage-map a{min-height:92px;padding:10px}}
        @media(prefers-reduced-motion:no-preference){
          .voyage-map a:is(:hover,:focus-visible){transform:translateZ(26px) rotateX(7deg) rotateY(-5deg)}
        }
        body:has(.voyage) #main-content .page-banner{min-height:80svh;align-items:end;padding-bottom:8svh;background:linear-gradient(0deg,#020710cb,transparent 93%)}
        body:has(.voyage) #main-content .page-banner>.absolute:first-child{display:none}
        body:has(.voyage) #main-content .page-banner .max-w-4xl{max-width:min(680px,100%);padding:clamp(16px,2vw,36px);background:#091321ba;border-radius:6px}
        body:has(.voyage[data-world="1"]) #main-content .page-banner .max-w-4xl{border-inline-start:5px solid #ffeab4;border-radius:0;background:#321a11db}
        body:has(.voyage[data-world="2"]) #main-content .page-banner .max-w-4xl{background:#10263ac9;border-radius:32px 32px 6px 6px;border:1px solid #c8f5ff80;backdrop-filter:blur(10px)}
        body:has(.voyage[data-world="3"]) #main-content .page-banner .max-w-4xl{background:#37172ad4;border-radius:4px 64px 4px 4px}
        body:has(.voyage[data-world="3"]) #main-content .page-banner h1{font-family:Georgia,serif;font-style:italic}
        body:has(.voyage[data-world="4"]) #main-content .page-banner .max-w-4xl{background:#06061ae0;border-block:2px solid #5cffff;box-shadow:7px 7px #dd366e}
        body:has(.voyage[data-world="4"]) #main-content .page-banner h1{font-family:var(--font-body),sans-serif;text-transform:uppercase;letter-spacing:-.04em}
        body:has(.voyage[data-world="5"]) #main-content .page-banner .max-w-4xl{background:linear-gradient(90deg,#001b23eb,#001b2399);border-radius:0 48px 48px 0}
        body:has(.voyage[data-world="6"]) #main-content .page-banner .max-w-4xl{background:#271b1abf;border-top:2px solid #ffe199;max-width:min(500px,100%)}
        body:has(.voyage[data-world="7"]) #main-content .page-banner .max-w-4xl{background:#002d38db;border-radius:42px 0 42px 0}
        body:has(.voyage[data-world="8"]) #main-content .page-banner .max-w-4xl{border-top:5px solid #ffd0bd;background:#241725db}
        @media(min-width:900px){
          body:has(.voyage:is([data-world="1"],[data-world="2"],[data-world="7"])) #main-content .page-banner>.relative{flex-direction:row-reverse}
          body:has(.voyage:is([data-world="3"],[data-world="6"],[data-world="7"])) #main-content .page-banner{align-items:center}
          body:has(.voyage:is([data-world="5"],[data-world="8"])) #main-content .page-banner{min-height:92svh}
        }
        @keyframes travelFade{from{opacity:0;transform:translateY(42px)}to{opacity:1;transform:none}}
        @keyframes travelTurn{from{opacity:0;transform:perspective(1200px) rotateX(10deg) translateY(60px);transform-origin:50% 0}to{opacity:1;transform:none}}
        @keyframes travelSlide{from{opacity:0;transform:translateX(-4%) scale(.97)}to{opacity:1;transform:none}}
        @keyframes travelLift{from{opacity:.12;translate:0 30px}to{opacity:1;translate:0 0}}
        @media(prefers-reduced-motion:no-preference){
          .voyage-title{animation:travelFade .48s ease-out both}
          .voyage[data-world="4"] .voyage-title{animation-name:travelSlide}
          .voyage[data-world="6"] .voyage-title{animation-name:travelTurn}
          body:has(.voyage[data-entry=false][data-stop=false]) #main-content .page-banner .max-w-4xl{animation:travelFade .72s ease-out both}
          @supports(animation-timeline:view()){
            body:has(.voyage[data-stop=false]) #main-content>div>section:not(.page-banner,[aria-label="Department Hero Poster"]){
              animation:travelTurn linear both;animation-timeline:view();animation-range:entry 0% entry 35%
            }
            body:has(.voyage[data-stop=false]) #main-content>div>section:nth-of-type(even):not(.page-banner,[aria-label="Department Hero Poster"]){animation-name:travelSlide}
            body:has(.voyage[data-stop=false]) #main-content :is(article,figure):not([data-motion-state]){
              animation:travelLift linear backwards;animation-timeline:view();animation-range:entry 0% entry 36%
            }
          }
        }
      `}</style>
    </div>
  );
}

export function WorldJourney() {
  const path = usePathname();
  if (!path || /^\/(admin|login|auth|api)(\/|$)/.test(path)) return null;
  return <Journey path={path} />;
}
