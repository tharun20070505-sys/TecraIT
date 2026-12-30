import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { RobotGuide } from "@/components/common/RobotGuide";
import { CampusRobots } from "@/components/common/CampusRobots";
import s from "./Hero.module.css";

export function HeroSection({ lineOne, lineTwo }: { lineOne?: string; lineTwo?: string }) {
  return (
    <section className={s.hero} aria-label="Department Hero Poster">
      <Image src="/images/home-campus-day.webp" alt="" fill loading="eager" fetchPriority="high" sizes="100vw" quality={75} className="object-cover object-center" />
      <div className={s.layout}>
        <div className={s.copy}>
          <p className={s.kicker}>Rathinam Institute of Technology</p>
          <h1>
            <span className={s.title}>{lineOne || "TECRA"}</span>
            <span className={s.department}>{lineTwo || "Department of Information Technology"}</span>
          </h1>
          <p className={s.summary}>Explore B.Tech IT through hands-on labs, student clubs and projects in AI, software engineering and connected systems.</p>
          <div className={s.actions}>
            <a href="#curriculum-lab">Explore the curriculum <ArrowDown size={18}/></a>
            <Link prefetch={false} href="/clubs">Student clubs <ArrowUpRight size={18}/></Link>
          </div>
        </div>
        <div className={s.guide}><RobotGuide title="Home"><CampusRobots /></RobotGuide></div>
      </div>
    </section>
  );
}
