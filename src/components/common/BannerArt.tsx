"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const tau = 2 * Math.PI;
const { sin, cos } = Math;
type Point = [number, number, number];

function sculpture(shape: string, i: number): Point {
  const u = (i % 96) / 96;
  const j = Math.floor(i / 96);
  const a = tau * u;
  const b = tau * j / 12;
  const v = j / 11 - 0.5;
  switch (shape) {
    case "Neural network": {
      const layer = Math.floor(j / 3);
      const node = j % 3;
      const r = .083 + .02 * sin(7*a);
      return [(layer-1.5)*.51 + r*cos(a), (node-1)*.55+r*sin(a), .26*cos(layer+node)+r*sin(3*a)];
    }
    case "Globe": {
      const y = 2 * i / 1152 - 1;
      const r = Math.sqrt(1 - y * y);
      return [r * cos(i * 2.39996), y, r * sin(i * 2.39996)];
    }
    case "Helix": {
      const t = a * 1.6 + (j % 2) * Math.PI;
      const r = 0.45 + Math.floor(j / 2) * 0.032;
      return [r * cos(t), 1.9 * (u - .5), r * sin(t)];
    }
    case "Frames": {
      const x = Math.max(-.72, Math.min(.72, cos(a)));
      const y = Math.max(-.72, Math.min(.72, sin(a)));
      return [x * cos(v) - y * sin(v), x * sin(v) + y * cos(v), v * 1.35];
    }
    case "Firework": {
      const t = (i % 24) / 24;
      const angle = b + Math.floor(i % 96 / 24) * .13;
      const h = .6 + .19 * Math.floor(i % 96 / 24);
      return [t * cos(angle), .52 - 3.7 * h * t * (1 - .9 * t), t * sin(angle)];
    }
    case "Knot": {
      const r = .69 + .28 * cos(3 * a) + .09 * cos(b);
      return [r * cos(2 * a), r * sin(2 * a), .4 * sin(3 * a) + .09 * sin(b)];
    }
    case "Ascent": {
      const t = a * 2.3;
      const r = (.93 - .72 * u) * (.82 + .36 * v);
      return [r * cos(t), .88 - 1.85 * u, r * sin(t)];
    }
    case "Signal": {
      const r = .16 + j * .08;
      return [r * cos(a), r * sin(a), .4 * cos(2 * b)];
    }
    default: {
      const r = .76 + .55 * v * cos(a / 2);
      return [r * cos(a), r * sin(a), .55 * v * sin(a / 2)];
    }
  }
}

export function BannerArt({ shape }: { shape: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const phase = useRef(0);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const points = Array.from({ length: 1152 }, (_, i) => sculpture(shape, i));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let active = false, frame = 0, last = 0, pointer: number | null = null;
    function paint() {
      if (!ctx) return;
      const t = phase.current;
      const yaw = shape === "Neural network" ? .36*sin(t) : .48 + (shape === "Signal" || shape === "Frames" ? .45 * sin(t) : t);
      const tilt = -.27 + .22 * sin(t * 1.5);
      const c = cos(yaw), s = sin(yaw), ct = cos(tilt), st = sin(tilt);
      ctx.clearRect(0, 0, 480, 480);
      const pen = ctx;
      function project(x:number,y:number,z:number) {
        const depth=z*c-x*s;
        const k=4/(4-depth*ct-y*st);
        return [240+(x*c+z*s)*170*k,240+(y*ct-depth*st)*170*k] as const;
      }
      if(shape==="Neural network"){
        for(let l=0;l<3;l++) for(let i=0;i<3;i++) for(let j=0;j<3;j++){
          const [x,y]=project((l-1.5)*.51,(i-1)*.55,.26*cos(l+i));
          const [u,v]=project((l-.5)*.51,(j-1)*.55,.26*cos(l+1+j));
          pen.globalAlpha=.34;pen.strokeStyle="#ffc6a3";pen.lineWidth=1.6;
          pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.stroke();
          const f=(t*1.2+i*.19+j*.15+3-l)%3;
          if(f<1){pen.globalAlpha=1;pen.fillStyle="#ffb88d";pen.beginPath();pen.arc(x+(u-x)*f,y+(v-y)*f,3.2,0,tau);pen.fill();}
        }
      }
      if(shape==="Globe"){
        for(const [lat,lon] of [[42,-71],[47,8],[1,104]]){
          pen.beginPath();
          for(let i=0;i<=48;i++){
            const f=i/48, a=(11+(lat-11)*f)*tau/360, b=(77+(lon-77)*f-60)*tau/360;
            const r=1+.21*sin(Math.PI*f);
            const [x,y]=project(r*cos(a)*sin(b),-r*sin(a),r*cos(a)*cos(b));
            pen.lineTo(x,y);
            if(i===48||i===0||i===Math.floor(t*24)%48){pen.fillStyle="#ffd4a2";pen.globalAlpha=1;pen.fillRect(x-4,y-4,8,8);}
          }
          pen.strokeStyle="#ffd4a2";pen.globalAlpha=.8;pen.lineWidth=2;pen.stroke();
        }
      }
      points.forEach(([x, y, z], i) => {
        const depth = z * c - x * s;
        const k = 4 / (4 - depth * ct - y * st);
        const pulse = .5 + .5 * cos(i % 96 * tau / 96 - 4 * t);
        ctx.globalAlpha = Math.min(1, .18 + (k - .75) * 1.2 + pulse * .35);
        ctx.fillStyle = pulse > .94 ? "#ffe5c7" : i < 576 ? "#ff9e8d" : "#ffd371";
        ctx.beginPath();
        ctx.arc(240 + (x * c + z * s) * 170 * k, 240 + (y * ct - depth * st) * 170 * k, (1.6 + pulse * 1.55) * k, 0, tau);
        ctx.fill();
      });
    }
    function tick(now: number) {
      if (now - last >= 33) {
        phase.current += Math.min(60, now - last) * .00046;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (active && !paused && !motion.matches && !document.hidden && pointer === null)
        frame = requestAnimationFrame(tick);
    }
    function start(e: PointerEvent) {
      if (!e.isPrimary || !el) return;
      el.setPointerCapture(e.pointerId);
      pointer = e.clientX;
      sync();
    }
    function move(e: PointerEvent) {
      if (pointer === null || !e.isPrimary) return;
      phase.current += (e.clientX - pointer) * .019;
      pointer = e.clientX;
      paint();
    }
    function stop() { pointer = null; sync(); }
    function key(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      phase.current += e.key === "ArrowRight" ? .32 : -.32;
      paint();
    }
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      sync();
    });
    paint();
    observer.observe(el);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", stop);
    el.addEventListener("keydown", key);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("lostpointercapture", stop);
      el.removeEventListener("keydown", key);
    };
  }, [shape, paused]);

  return (
    <div className="relative mx-auto w-40 shrink-0 sm:w-52 lg:w-64">
      <canvas ref={canvas} width={480} height={480} tabIndex={0} role="img"
        aria-label={shape + " in 3D. Drag horizontally or use arrow keys to turn."}
        className="block aspect-square w-full touch-pan-y cursor-grab rounded-full active:cursor-grabbing"
        style={{ background: "radial-gradient(circle, #231b16ef 0%, #231b16ad 50%, transparent 72%)" }} />
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play sculpture animation" : "Pause sculpture animation"}
        className="absolute bottom-0 right-0 grid size-10 place-items-center rounded-full border border-white/30 bg-black/70 text-white motion-reduce:hidden">
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  );
}
