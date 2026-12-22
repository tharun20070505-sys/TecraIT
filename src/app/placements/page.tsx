import type { Metadata } from "next";
import Image from "next/image";
import { PageBanner } from "@/components/common/PageBanner";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/common/Reveal";
import { Stagger } from "@/components/common/Stagger";
import { placementData } from "@/data/placements";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Career and Placements - Department of Information Technology",
  description:
    "Explore IT placement training, interview preparation and recruiters across Rathinam Institutions.",
};

export default function PlacementsPage() {
  return (
    <div className="w-full bg-ivory text-text">
      {/* 1. Page Banner */}
      <PageBanner
        title="Career and Placements"
        eyebrow="TECRA INDUSTRY PATHWAYS"
        breadcrumbs={[
          { label: "Student Life", href: "/student-life" },
          { label: "Placements" },
        ]}
        description="Explore career training, practice for technical interviews and discover companies that recruit across Rathinam Institutions."
      />

      {/* 2. Placement Training Framework */}
      <section className="py-20 lg:py-24 bg-white border-b border-sand">
        <div className="w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto space-y-12">
          <div className="max-w-4xl space-y-4">
            <SectionHeading
              eyebrow="CAREER ACCELERATION"
              eyebrowColor="royal-blue"
              title="Comprehensive Placement Training Framework"
            />
            <Reveal animateOnMount>
              <p className="text-base sm:text-lg text-text-muted leading-relaxed">
                {placementData.trainingAbout}
              </p>
            </Reveal>
          </div>

          {/* Training Programme Cards */}
          <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {placementData.trainingPrograms.map((prog, idx) => (
              <div
                key={idx}
                className="relative bg-white rounded-[3px] border border-sand p-7 shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* 4px Top Bar in Royal Blue */}
                <div className="absolute top-0 left-0 right-0 h-[4px] bg-royal-blue" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-text bg-mist px-2.5 py-1 rounded-[2px] border border-sand">
                      Phase {idx + 1}
                    </span>
                    <BookOpen className="w-4 h-4 text-text-muted" aria-hidden="true" />
                  </div>

                  <h3 className="font-heading font-bold text-lg text-text">
                    {prog.title}
                  </h3>
                  <p className="text-sm text-text-muted leading-relaxed">
                    {prog.description}
                  </p>

                  <div className="pt-2 border-l-2 border-royal-blue/30 pl-3 text-xs text-text-muted">
                    Target: {prog.targetYear}
                  </div>
                </div>

                <div className="mt-6 pt-3 border-t border-sand text-xs font-mono text-text-muted">
                  Department Curriculum Program
                </div>
              </div>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="rathinam-recruiters" aria-labelledby="recruiters-title" className="py-20 lg:py-24 border-b border-sand">
        <div className="w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">Rathinam Institutions</p>
            <h2 id="recruiters-title" className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">Placement and job fair recruiters</h2>
            <p className="max-w-3xl text-text-muted leading-relaxed">
              These companies appear in Rathinam’s placement records and job fair reports across multiple years.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {[
              ["Accenture","accenture"],
              ["Aditya Birla Fashion and Retail","abfrl"],
              ["Amazon","amazon"],
              ["Arvind Fashions","arvindfasn"],
              ["Bandhan Bank","bandhanbnk"],
              ["Data Patterns","datapattns"],
              ["Firstsource","fsl"],
              ["HDFC Life","hdfclife"],
              ["Hexaware","hext"],
              ["IBM","ibm"],
              ["IDFC First Bank","idfcfirstb"],
              ["IndiaMART","indiamart"],
              ["Infosys","infosys"],
              ["Intellect Design Arena","intellect"],
              ["Puma","puma"],
              ["Tata Elxsi","tataelxsi"],
              ["TCS","tcs"],
              ["V-Mart","vmart"],
              ["Wipro","wipro"],
              ["Zoho","zoho"],
            ].map(([name, logo]) => (
              <li key={name} className="overflow-hidden rounded-xl border border-sand bg-mist text-center">
                <div className="flex h-28 items-center justify-center bg-[#fff]">
                  <Image src={`/images/placements/${logo}.svg`}
                    alt="" width={88} height={88} unoptimized
                    className={name === "Infosys" ? "size-24" : "size-16"} />
                </div>
                <p className="px-2 py-4 font-semibold">{name}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
