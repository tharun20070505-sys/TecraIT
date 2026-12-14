"use client";

import { useRobotSpeaking } from "./RobotGuide";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { CampusRobots } from "./CampusRobots";

const accents = {
  faculty: [1,.88,.56], gallery: [.99,.91,.63],
  events: [.79,1,.96], careers: [.99,.93,.68],
  contact: [1,.79,.54], alumni: [.77,.94,1],
};
const shells = {
  faculty: [1,.71,.36], gallery: [1,.42,.28],
  events: [1,.43,.22], careers: [.76,.8,.83],
  contact: [.13,.86,.75], alumni: [1,.73,.22],
};
type Role = keyof typeof accents;
type V = [number, number, number];

const vertex = `
attribute vec3 pos, normal, color;
attribute float glow;
uniform vec3 offset;
uniform vec4 pose;
uniform float talking;
varying vec3 tint;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
  vec3 p=pos, n=normal;
  if(glow>1.5) p.y-=talking*max(0.,1.-abs(p.x)*5.);
  p.xy=turn(pose.z)*p.xy;
  n.xy=turn(pose.z)*n.xy;
  p.xz=turn(pose.y)*p.xz;
  n.xz=turn(pose.y)*n.xz;
  p+=offset;
  p.xz=turn(pose.x)*p.xz;
  n.xz=turn(pose.x)*n.xz;
  p.yz=turn(-0.105)*p.yz;
  n.yz=turn(-0.105)*n.yz;
  p.y+=pose.w;
  float dist=8.0-p.z;
  gl_Position=vec4(p.xy*3.05,-p.z,dist);
  vec3 light=normalize(vec3(-0.6,0.9,0.65));
  float lambert=max(dot(n,light),0.0);
  float spec=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),32.);
  float rim=pow(1.-clamp(n.z,0.,1.),3.);
  tint=mix(color*(vec3(.38,.47,.56)+.72*lambert)+spec*.43+rim*vec3(.1,.2,.25),color,min(glow,1.));
}`;
const fragment = `
precision mediump float;
varying vec3 tint;
void main(){gl_FragColor=vec4(tint,1.0);}`;

// Tessellate rounded boxes and spheres once, then rotate each joint on the GPU.
function model(role: Role) {
  const data:number[]=[];
  const parts: {first:number;count:number;origin:V; joint:string}[]=[];
  const ice=shells[role], ink=[.09,.065,.05], steel=[.36,.26,.2], led=accents[role];
  function part(joint:string,origin:V,build:()=>void) {
    const first=data.length/10;
    build();
    parts.push({first,count:data.length/10-first,origin,joint});
  }
  function box(center:V,size:V,r:number,color:number[],glow=0) {
    const half=size.map(d=>d/2);
    const radius=Math.min(r,...half);
    const steps=radius>.14?6:3;
    for(let axis=0;axis<3;axis++) for(const sign of [-1,1]){
      const u=(axis+1)%3,v=(axis+2)%3;
      const grid:number[][]=[];
      for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
        const n=[0,0,0];
        n[axis]=sign;n[u]=i*2/steps-1;n[v]=j*2/steps-1;
        const length=Math.hypot(...n);
        const position=n.map((d,k)=>center[k]+Math.sign(d)*(half[k]-radius)*Math.min(1,Math.abs(d)*steps)+radius*d/length);
        grid.push([...position,...n.map(d=>d/length),...color,glow]);
      }
      for(let i=0;i<steps;i++)for(let j=0;j<steps;j++){
        const a=i*(steps+1)+j,b=a+steps+1;
        data.push(...grid[a],...grid[b],...grid[b+1],...grid[a],...grid[b+1],...grid[a+1]);
      }
    }
  }
  function orb(x:number,y:number,z:number,r:number,col:number[],emission=0){
    box([x,y,z],[2*r,2*r,2*r],r,col,emission);
  }
  part("head",[0,.6,0],()=>{
    box([0,0,0],[2.26,1.43,1.38],.48,ice);
    box([0,0,.56],[1.94,1.07,.45],.22,ink);
    for(const side of [-1,1]){
      box([1.12*side,0,0],[.26,.7,.68],.13,steel);
      box([1.24*side,0,0],[.09,.48,.41],.04,led,.85);
    }
    if(role==="gallery"){
      orb(0,.01,.74,.45,steel);orb(0,.01,.83,.397,ink);
      orb(0,.01,.98,.28,led,.6);orb(0,.01,1.08,.21,ink);
      orb(-.072,.095,1.25,.053,ice,1);
      box([.69,.28,.79],[.22,.1,.08],.04,led,1);
    }else{
      for(const side of [-1,1])box([side*.41,.06,.793],[.17,.32,.07],.035,led,1);
      for(let i=-4;i<=4;i++)orb(.046*i,-.245+i*i*.004,.79,.029,led,2);
    }
    if(role==="faculty"||role==="alumni"){
      box([0,.69,0],[1.58,.3,1.12],.12,ink);
      box([0,.88,0],[2.37,.12,1.8],.05,steel);
      box([.98,.62,.82],[.045,.6,.04],.016,led,.8);
      orb(.98,.28,.82,.093,led);
    }else if(role==="events"||role==="contact"){
      box([0,.78,0],[2.05,.13,.24],.06,led,.5);
      for(const side of [-1,1]) box([side*1.12,.43,0],[.15,.77,.24],.07,ink);
      if(role==="events")for(const s of [-1,1]){
        orb(s*1.22,0,0,.35,ink);orb(s*1.34,0,0,.28,led,.68);
      }
      if(role==="contact"){
        box([1.18,-.21,.49],[.073,.08,1.08],.03,steel);
        box([.88,-.21,1.01],[.66,.08,.08],.03,steel);
        orb(.54,-.21,1.01,.108,led,.7);
      }
    }else{
      box([.68,.89,0],[.06,.46,.06],.025,steel);
      orb(.68,1.14,0,.11,led,1);
    }
  });
  part("body",[0,-.85,0],()=>{
    orb(0,.69,0,.31,steel);
    box([0,0,0],[1.53,1.2,1.07],.39,ice);
    box([0,.08,.49],[.98,.55,.19],.09,ink);
    box([0,-.55,0],[.86,.23,.68],.11,steel);
    box([0,-.7,0],[.63,.09,.45],.045,led,1);
    for(const s of [-1,1])orb(.81*s,.25,0,.21,ink);
    if(role==="careers"){
      box([.16,-.48,.87],[1.45,.81,.38],.12,steel);
      box([.16,-.02,.85],[.53,.19,.12],.05,ink);
      box([.16,-.42,1.075],[.22,.16,.06],.025,led,.8);
    }
    if(role==="alumni"){
      box([0,-.25,.88],[1.43,.31,.31],.155,ice);
      box([0,-.25,.88],[.16,.34,.34],.08,led);
      orb(0,-.29,1.07,.1,led,.7);
    }
    if(role==="faculty"){
      for(const s of [-1,1]){
        box([s*.38,-.24,.88],[.74,.59,.12],.055,led);
        box([s*.38,-.22,.956],[.65,.51,.05],.02,[1,.95,.88]);
        for(let n=0;n<3;n++)box([s*.38,-.1-n*.1,.992],[.43,.026,.02],.01,steel);
      }
    }
  });
  for(let i=0;i<5;i++)part("bar"+i,[(i-2)*.145,-.76,.595],()=>{
    box([0,0,0],[.074,.13+(i%3)*.07,.04],.018,led,1);
  });
  for(const side of [-1,1])part(side<0?"left":"right",[.96*side,-.59,0],()=>{
    box([0,-.36,0],[.4,.72,.52],.19,ice);
    orb(0,-.77,0,.22,ink);
    box([0,-.9,0],[.36,.32,.44],.15,led,.35);
  });
  return {vertices:new Float32Array(data),parts};
}

function setup(gl:WebGLRenderingContext,role:Role){
  const program=gl.createProgram();
  if(!program) return;
  for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(kind);
    if(!shader){gl.deleteProgram(program);return;}
    gl.shaderSource(shader,code);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
  const buffer=gl.createBuffer();
  if(!buffer){gl.deleteProgram(program);return;}
  const {vertices,parts}=model(role);
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  ["pos","normal","color","glow"].forEach((name,i)=>{
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,i===3?1:3,gl.FLOAT,false,40,i*12);
  });
  const pose=gl.getUniformLocation(program,"pose");
  const talking=gl.getUniformLocation(program,"talking");
  const offset=gl.getUniformLocation(program,"offset");
  gl.enable(gl.DEPTH_TEST);
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  return {
    draw(t:number,turn:number,speaking=false){
      gl.uniform1f(talking,speaking ? .064+.04*Math.sin(25*t)+.021*Math.cos(39*t) : 0);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const beat=role==="events"?Math.sin(t*4):0;
      for(const {joint,origin,first,count} of parts){
        const [x,y,z]=origin;
        const head=joint==="head";
        const bar=joint.startsWith("bar");
        const wave=joint==="right" && (role==="events"||role==="contact"||role==="gallery");
        const angle=head ? .075*Math.sin(t*1.5)+beat*.09:
          joint==="left"?-.39+.12*Math.sin(t*2):
          joint==="right"?(wave?1.9+.38*Math.sin(t*3):.44+.13*Math.cos(t*2)):0;
        const bounce=bar ? (speaking ? .12 : .055)*Math.sin((speaking?20:5)*t+Number(joint[3])):0;
        gl.uniform3f(offset,x,y+bounce,z);
        gl.uniform4f(pose,.26+turn+.25*Math.sin(t*.73),head ? .19*Math.cos(t):0,angle,.09*Math.sin(t*1.65)+beat*.05);
        gl.drawArrays(gl.TRIANGLES,first,count);
      }
    },
    dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program);}
  };
}

export function RobotStage({role}:{role:Role}){
  const speaking=useRobotSpeaking();
  const voice=useRef(false);
  useEffect(()=>{voice.current=speaking;},[speaking]);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [fallback,setFallback]=useState(false);
  const [paused,setPaused]=useState(false);
  const manual=useRef(false);
  const refresh=useRef<()=>void>(()=>{});
  useEffect(()=>{
    const el=canvas.current;
    if(!el||fallback)return;
    const gl=el.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power"});
    const rig=gl&&setup(gl,role);
    if(!rig){setFallback(true);return;}
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false,frame=0,previous=0,t=0,target=0,turn=0;
    const tick=(now:number)=>{
      if(now-previous>=33){
        t+=Math.min(60,now-previous)/1000;previous=now;
        turn+=(target-turn)*.12;
        rig.draw(t,turn,voice.current);
      }
      frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);
      rig.draw(t,turn,voice.current);
      if(visible&&!manual.current&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick);
    };
    refresh.current=sync;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(el);
    const move=(event:PointerEvent)=>{
      const bounds=el.getBoundingClientRect();
      target=Math.max(-.85,Math.min(.85,(.5-(event.clientX-bounds.left)/bounds.width)*1.7));
    };
    const reset=()=>{target=0;};
    const lost=()=>setFallback(true);
    el.addEventListener("pointermove",move);
    el.addEventListener("pointerleave",reset);
    el.addEventListener("webglcontextlost",lost);
    document.addEventListener("visibilitychange",sync);
    motion.addEventListener("change",sync);
    sync();
    return ()=>{
      observer.disconnect();cancelAnimationFrame(frame);
      el.removeEventListener("pointermove",move);
      el.removeEventListener("pointerleave",reset);
      el.removeEventListener("webglcontextlost",lost);
      document.removeEventListener("visibilitychange",sync);
      motion.removeEventListener("change",sync);
      rig.dispose();
    };
  },[role,fallback]);

  if(fallback)return <CampusRobots scene="department"/>;
  const rgb=accents[role].map(n=>Math.round(n*255)).join(" ");
  return (
    <div className="relative mx-auto shrink-0" style={{width:"min(100%,clamp(230px,27vw,354px))"}}>
      <div aria-hidden="true" className="absolute inset-0 rounded-full" style={{background:"radial-gradient(circle, rgb("+rgb+" / .29), transparent 69%)"}}/>
      <div aria-hidden="true" className="absolute bottom-[10%] left-1/4 h-[6%] w-1/2 rounded-[100%] border" style={{borderColor:"rgb("+rgb+" / .65)",boxShadow:"0 0 19px rgb("+rgb+" / .32)"}}/>
      <canvas ref={canvas} aria-hidden="true" width={600} height={600} className="relative block aspect-square h-auto w-full touch-pan-y"/>
      <button type="button" aria-label={paused?"Play robot animation":"Pause robot animation"}
        onClick={()=>{manual.current=!manual.current;setPaused(manual.current);refresh.current();}}
        className="absolute bottom-0 right-0 grid size-11 place-items-center rounded-full border border-white/30 bg-ink/85 text-white motion-reduce:hidden">
        {paused?<Play size={16}/>:<Pause size={16}/>}
      </button>
    </div>
  );
}
