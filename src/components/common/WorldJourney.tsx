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

function cosmos(c: CanvasRenderingContext2D,w:number,h:number,t:number,pan:number) {
  const f=Math.min(w,h), x=w*.68+pan*f*.16, y=h*.42;
  const nebula=c.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.75);
  nebula.addColorStop(0,"#764190"); nebula.addColorStop(.36,"#231e54"); nebula.addColorStop(1,"#03061b");
  c.fillStyle=nebula;c.fillRect(0,0,w,h);
  for(let i=1;i<=460;i++){
    const z=1-((i*.618034+t*.095)%1);
    const a=i*2.39996;
    const px=w*.5+(Math.cos(a)*w*.55+pan*18)/(.14+z*3);
    const py=h*.5+Math.sin(a)*h*.55/(.14+z*3);
    const size=.45/(z+.13);
    c.fillStyle=i%7?"#fff9eecc":"#83edff";
    c.fillRect(px,py,size,size);
  }
  const r=f*.19*(1+.06*Math.sin(t));
  c.save();c.translate(x,y);c.rotate(-.32);
  function rings(front:boolean){
    for(let j=0;j<20;j++){
      if(j===12 || j===13)continue;
      c.strokeStyle=j%3?"#fcd6ac99":"#ccbaff88";
      c.lineWidth=r*.028;
      c.beginPath();c.ellipse(0,0,r*(1.29+j*.042),r*(.26+j*.009),0,front?0:Math.PI,front?Math.PI:Math.PI*2);c.stroke();
    }
  }
  rings(false);
  const surface=c.createRadialGradient(-r*.53,-r*.55,0,0,0,r);
  surface.addColorStop(0,"#fff0cb");surface.addColorStop(.38,"#fa9e8d");surface.addColorStop(.82,"#713780");surface.addColorStop(1,"#211444");
  c.fillStyle=surface;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  c.save();c.clip();
  for(let i=-8;i<9;i++){
    c.beginPath();c.ellipse(0,i*r*.12-r*.14,r*1.1,r*.17,0,0,Math.PI);
    c.lineWidth=r*(.01+.025*Math.abs(Math.sin(i)));c.strokeStyle="#ffdbb62e";c.stroke();
  }
  const shade=c.createLinearGradient(-r,-r,r,r);
  shade.addColorStop(.4,"#08083000");shade.addColorStop(.8,"#090a35e8");
  c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2);c.restore();
  rings(true);
  c.restore();
  const a=t*.56, scale=1/(1-.22*Math.sin(a));
  c.fillStyle="#b2e9ff";c.beginPath();
  c.arc(w*.36+r*1.28*Math.cos(a),h*.31+r*.42*Math.sin(a),r*.128*scale,0,Math.PI*2);c.fill();
}

function weather(c:CanvasRenderingContext2D,w:number,h:number,index:number,t:number,rand:(i:number)=>number){
  const rain=index===0||index===4||index===7;
  const haze=index===8||index===6||index===1;
  c.save();
  if(haze||index===0){
    for(let i=0;i<6;i++){
      const x=((rand(i+7)+t*.026)%1)*w*1.8-w*.4;
      const y=h*(.39+.24*rand(i+20));
      c.save();c.translate(x,y);c.scale(1,.23);
      const mist=c.createRadialGradient(0,0,0,0,0,w*.48);
      mist.addColorStop(0,index===8?"#e1efffa6":index===0?"#b3e6ef55":"#ffd29477");
      mist.addColorStop(1,"#ffffed00");
      c.fillStyle=mist;c.fillRect(-w,-w,2*w,2*w);c.restore();
    }
  }
  for(let i=0;i<(rain?175:82);i++){
    const d=.3+rand(i+143)*1.3;
    const wind=index===1?.17:index===4?-.13:index===7?-.015:.024;
    const speed=rain?(index===0?.67:index===7?.93:.36):index===6?-.027:haze?.008:.055;
    const x=((rand(i+56)+wind*t*d+.032*Math.sin(i+t*d)+1000)%1)*(w+56)-28;
    const y=((rand(i+6)+speed*t*d+1000)%1)*(h+54)-27;
    c.globalAlpha=.22+d*.34;
    if(rain){
      c.strokeStyle=index===4?"#f8efff":"#bbf4ff";c.lineWidth=.75*d;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+wind*60*d,y+speed*21*d);c.stroke();
    }else if(index===3){
      c.fillStyle=i%2?"#ffb5d4":"#fff1ef";c.beginPath();
      c.ellipse(x,y,4*d,1.9*d,t*d+i,0,Math.PI*2);c.fill();
    }else{
      c.fillStyle=haze&&index!==8?"#ffdc92":"#eaffff";
      c.beginPath();c.arc(x,y,d*(index===2?1.9:.86),0,Math.PI*2);c.fill();
    }
  }
  c.restore();
}

function Landscape({ index, paused, entering, space }: { space:boolean; index: number; paused: boolean; entering: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  const distance = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const [, , , , sky, dusk, light] = routes[index];
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, frame = 0, last = 0, mx = 0, pan = 0;
    let advance = 0;
    const rand = (i: number) => Math.abs(Math.sin(i * 811.73 + index * 49) * 1832.1) % 1;
    const city = [4, 6, 7].includes(index);
    function draw(now: number) {
      if (!ctx) return;
      const c = ctx;
      const still = paused || motion.matches;
      
      if (!still) {
        const dt = Math.min(50, now-last);
        clock.current += dt/1000;
        distance.current += dt * .00034;
        if (entering) {
          distance.current += dt * .011 * (1 - advance) ** 2;
          advance = Math.min(1, advance + dt / 2400);
        }
        pan += (mx - pan) * .07;
      }
      last = now;
      const travel = distance.current + (still ? 0 : window.scrollY / 460);
      if(space){cosmos(c,w,h,clock.current+travel,pan);return;}
      const horizon = h * .56;
      const f = Math.min(w * .84, h * .88);
      const center = w * .5 + pan * f * .07;
      const sun = w * .71 + pan * 10;
      function poly(color: string, ...xy: number[]) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(xy[0], xy[1]);
        for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i+1]);
        c.closePath();
        c.fill();
      }
      const grad = c.createLinearGradient(0,0,0,h);
      grad.addColorStop(0, sky);
      grad.addColorStop(.54, dusk);
      grad.addColorStop(.57, sky);
      grad.addColorStop(1, "#040b21");
      c.fillStyle = grad;
      c.fillRect(0,0,w,h);
      for (let i=1; i<120; i++) {
        c.fillStyle = i%3 ? "#ffffffaa" : light;
        c.fillRect(rand(i)*w, rand(i+301)*horizon, i%4 ? 1 : 2, 1.6);
      }
      if (index === 5) {
        for (let i=0;i<100;i++) {
          const x = i*w/100, y = h*(.21+.1*Math.sin(i*.07+travel));
          const glow = c.createLinearGradient(0,y-h*.19,0,y);
          glow.addColorStop(0,"#58ffcd00"); glow.addColorStop(1,"#58ffcd88");
          c.fillStyle=glow; c.fillRect(x,y-h*.19,w/100+1,h*.19);
        }
      }
      c.fillStyle = "#fff5d9";
      c.beginPath(); c.arc(sun,horizon-f*.18,f*.106,0,Math.PI*2); c.fill();
      for (let layer=0;layer<3;layer++) {
        const size = f * (city ? .058 : .29);
        const base = horizon + layer*2;
        const color = [sky+"66", sky+"bd", "#0b1028"][layer];
        for (let i=-3;i<w/size+4;i++) {
          const x = i*size + layer*size*.27 + pan*layer*12;
          const height = f*(.045 + rand(73*layer+i+19)*(.27-layer*.064));
          const y = base-height;
          if (city) {
            c.fillStyle=color; c.fillRect(x,y,size*.96,height);
            if (layer===2) {
              c.fillStyle=light+"99";
              for (let n=0;n<9;n++) if(rand(i*11+n)>.4) c.fillRect(x+3,y+5+n*height/11,size*.44,1);
            }
          } else {
            const peak = index===1 ? size*.79 : size*1.26;
            poly(color,x-peak,base,x,y,x+peak,base);
            poly("#050a241f",x,y,x+peak,base,x+size*.13,base);
            if (index===2 || index===8) poly("#effaffbb",x-peak*.23,y+height*.23,x,y,x+peak*.23,y+height*.23,x,y+height*.14);
          }
        }
      }
      const tx = w*.74 + pan*23;
      if (index===3) {
        c.fillStyle="#74132f";
        for(const side of [-1,1]) c.fillRect(tx+side*f*.105-f*.012,horizon-f*.26,f*.024,f*.28);
        c.fillRect(tx-f*.15,horizon-f*.21,f*.3,f*.018);
        poly("#280f29",tx-f*.19,horizon-f*.3,tx,horizon-f*.278,tx+f*.19,horizon-f*.3,tx+f*.16,horizon-f*.25,tx-f*.16,horizon-f*.25);
      }
      if (city) {
        c.fillStyle="#10132c";
        if(index===7) {
          for(let n=-1;n<=1;n++) c.fillRect(tx+n*f*.09,horizon-f*.24,f*.05,f*.25);
          c.fillRect(tx-f*.15,horizon-f*.265,f*.34,f*.029);
        } else {
          for(let n=0;n<6;n++) {
            const width = f*(.104-n*.019);
            c.fillRect(tx-width/2,horizon-f*(.18+n*.046),width,f*(.2+n*.046));
          }
        }
      }
      // Project the runway, guide lights and successive portal arches into camera space.
      const project = (x:number,y:number,z:number) => [center+x*f/z,horizon+y*f/z] as const;
      poly("#080d27",center,horizon,center+h*.66,h,center-h*.66,h);
      for (let i=30;i>=0;i--) {
        const z = i+1-(travel%1);
        if(z<.32) continue;
        const [x,y]=project(1.48,1,z);
        if (y>h+12) continue;
        c.fillStyle=light+"44"; c.fillRect(0,y,w,1);
        for(const sign of [-1,1]) {
          const edge=center+sign*(x-center);
          c.fillStyle=light; c.fillRect(edge,y,Math.max(1,8/z),Math.max(1,4/z));
          const [a,b]=project(sign*2.35,1,z);
          c.fillStyle=sky; c.fillRect(a,b-f*.46/z, f*.048/z,f*.46/z);
          c.fillStyle=light; c.fillRect(a,b-f*.46/z,f*.048/z,f*.14/z);
        }
      }
      for(const side of [-1,1]) {
        c.strokeStyle=light; c.lineWidth=2; c.beginPath(); c.moveTo(center,horizon); c.lineTo(center+side*h*.65,h); c.stroke();
      }
      for (let i=4;i>=0;i--) {
        const z = 3+i*3-travel%3;
        if(z<.33) continue;
        const r=f*1.52/z;
        c.beginPath(); c.arc(center,horizon,r,Math.PI*.78,Math.PI*2.22);
        c.strokeStyle=sky; c.lineWidth=Math.max(3,r*.047); c.stroke();
        c.strokeStyle=light; c.lineWidth=Math.max(1,r*.009); c.stroke();
      }
      weather(c,w,h,index,clock.current,rand);
    }
    function loop(now:number) {
      if(now-last>=32) draw(now);
      frame=requestAnimationFrame(loop);
    }
    function sync() {
      cancelAnimationFrame(frame);
      draw(performance.now());
      if(!paused && !motion.matches && !document.hidden) frame=requestAnimationFrame(loop);
    }
    function resize() {
      if(!canvas || !ctx) return;
      w=window.innerWidth; h=window.innerHeight;
      const ratio=Math.min(1.5,devicePixelRatio,1600/w);
      canvas.width=w*ratio; canvas.height=h*ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      sync();
    }
    function move(e:PointerEvent) { mx=e.clientX/w-.5; }
    resize();
    window.addEventListener("resize",resize);
    window.addEventListener("pointermove",move);
    document.addEventListener("visibilitychange",sync);
    motion.addEventListener("change",sync);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener("resize",resize);
      window.removeEventListener("pointermove",move);
      document.removeEventListener("visibilitychange",sync);
      motion.removeEventListener("change",sync);
    };
  },[index,paused,entering,space]);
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
    const timer = window.setTimeout(skip, first ? 2500 : 760);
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
    <div className="voyage" data-entry={entering} data-space={space} data-stop={paused}>
      <Landscape space={space} index={index} paused={paused} entering={entering} />
      {entering && <div className="voyage-title">
        <small>TECRA &nbsp; / &nbsp; WORLD {String(index+1).padStart(2,"0")}</small>
        <strong>{space?"Orbit":place}</strong>
        <span>{space?"Deep space":country+" · "+climates[index]}</span>
        <button onClick={()=>setEntering(false)}>Skip flight →</button>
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
          @supports(animation-timeline:view()){
            body:has(.voyage[data-stop=false]) #main-content>div>section:not(.page-banner,[aria-label="Department Hero Poster"]){
              animation:arrive linear both;animation-timeline:view();animation-range:entry 0% entry 28%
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
