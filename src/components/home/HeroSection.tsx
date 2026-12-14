import { RobotGuide } from "@/components/common/RobotGuide";
import { CardMotion } from "@/components/common/CardMotion";
import Image from "next/image";
import { CampusRobots } from "@/components/common/CampusRobots";

export function HeroSection({ lineOne, lineTwo }: { lineOne?: string; lineTwo?: string }) {
  return (
    <section className="relative isolate overflow-hidden" aria-label="Department Hero Poster">
      <Image src="/images/home-campus-day.webp" alt="" fill preload sizes="100vw" quality={80} className="object-cover object-center" />
      <div aria-hidden="true" className="absolute inset-0" style={{background:"linear-gradient(105deg,rgba(25,12,48,.94),rgba(51,26,81,.79) 60%,rgba(57,25,75,.62))"}} />
      <div className="relative mx-auto grid min-h-[85svh] max-w-[1400px] items-center gap-6 px-6 pb-12 pt-64 md:grid-cols-[minmax(0,1fr)_36%] md:px-12 lg:pt-56" style={{color:"white"}}>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[.18em]" style={{color:"#ffd0b0"}}>AI-integrated learning · B.Tech IT</p>
          <h1 className="font-heading" style={{color:"white"}}>
            <span className="block text-[clamp(3rem,9vw,8rem)] font-extrabold leading-none tracking-[-.055em]">{lineOne || "TECRA"}</span>
            <span className="mt-4 block text-2xl font-semibold md:text-4xl">{lineTwo || "Department of Information Technology"}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed">Build an AI-powered campus help desk, test its answers with a faculty mentor and explore computing courses from around the world.</p>
          <a href="#curriculum-lab" className="mt-7 inline-flex rounded-full px-6 py-3 font-bold" style={{background:"#ffc399",color:"#291637"}}>Explore AI projects and curricula ↓</a>
          <CardMotion />
        </div>
        <RobotGuide title="Home"><CampusRobots /></RobotGuide>
      </div>
    </section>
  );
}
