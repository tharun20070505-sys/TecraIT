import Link from "next/link";
import quiz from "./quiz/zone.module.css";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { CurriculumLab } from "@/components/common/CurriculumLab";
import styles from "./home.module.css";
import { HeroSection } from "@/components/home/HeroSection";
import { TneaCounsellingHighlight } from "@/components/home/TneaCounsellingHighlight";
import { QuickMetrics } from "@/components/home/QuickMetrics";
import { WhyITSection } from "@/components/home/WhyITSection";
import { ProgramOverviewSection } from "@/components/home/ProgramOverviewSection";
import { CareerOpportunitiesSection } from "@/components/home/CareerOpportunitiesSection";
import { ClubsHomeSection } from "@/components/home/ClubsHomeSection";
import { EventsHomeSection } from "@/components/home/EventsHomeSection";
import { AssociationHomeSection } from "@/components/home/AssociationHomeSection";
import { ImageReel } from "@/components/reels/ImageReel";
import { SectionHeading } from "@/components/common/SectionHeading";

// Fallback and db data sources
import {
  quickMetrics,
  whyItCards,
  programOverview,
  homeReelImages,
} from "@/data/site";
import { clubsData } from "@/data/clubs";
import { associationData } from "@/data/association";
import { getEvents, getClubs } from "@/lib/db-data";
import { getSettings } from "@/lib/public-settings";

function loadUpdates() {
  return Promise.all([getEvents(), getClubs()]);
}

async function DepartmentUpdates({ data }: { data: ReturnType<typeof loadUpdates> }) {
  const [events, clubs] = await data;
  const chapters = clubsData.map(fallback => {
    const item = clubs.find(c => c.slug === fallback.slug) ?? fallback;
    const { slug, name, type, about, shortDescription } = item;
    return { slug, name, type, about, shortDescription, logoUrl: item.logoUrl || fallback.logoUrl };
  });
  return (
    <>
      {/* 6. Clubs and chapter directory */}
      <ClubsHomeSection clubs={chapters} />

      {/* 7. Events (Department and College Scope) */}
      <EventsHomeSection events={events} />
    </>
  );
}

export default async function HomePage() {
  const updates = loadUpdates();
  const heroPresentation = await getSettings();

  return (
    <div className={styles.home}>
      <HeroSection
        lineOne={heroPresentation?.heroTitleLineOne}
        lineTwo={heroPresentation?.heroTitleLineTwo}
      />

      {/* Prominent, centered TNEA counselling information */}
      <TneaCounsellingHighlight />

      <div className={quiz.invite} style={{ marginBottom: 24, background: "linear-gradient(115deg,#211329,#111b30)" }}>
        <div>
          <small>Self-paced courses</small>
          <h2>Learning Centre</h2>
          <p>Python with machine learning, JavaScript and Java. Earn completion certificates and prepare for placements.</p>
        </div>
        <Link href="/learn" className={quiz.action}>Explore courses <ArrowRight size={18} /></Link>
      </div>
      <div className={quiz.invite} id="technical-quiz">
        <div>
          <small>Student challenges</small>
          <h2>Technical Quiz Zone</h2>
          <p>Programming quizzes, daily coding challenges, leaderboards and technical assessments.</p>
        </div>
        <Link href="/quiz" className={quiz.action}>Start practising <ArrowRight size={18} /></Link>
      </div>

      <CurriculumLab />

      {/* 2. Quick Metrics in Deep-Navy Band */}
      <QuickMetrics metrics={quickMetrics} />

      {/* 3. Why Information Technology (6 Cards, 3 per row on 2 rows) */}
      <WhyITSection cards={whyItCards} />

      {/* 4. Program Overview Grid */}
      <ProgramOverviewSection overview={programOverview} />

      {/* 5. Career Opportunities */}
      <CareerOpportunitiesSection />

      <Suspense fallback={null}>
        <DepartmentUpdates data={updates} />
      </Suspense>

      {/* 8. IT Association Intro */}
      <AssociationHomeSection association={associationData} />

      {/* 9. Home Image Reel Section */}
      <section className="py-20 lg:py-24 bg-sky-wash border-t border-sand text-text" aria-label="Campus Life Reel">
        <div className="w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto space-y-8">
          <SectionHeading
            eyebrow="Campus Life in Motion"
            eyebrowColor="teal"
            title="Life and Learning at Rathinam Institute of Technology"
            description="Explore our laboratories, technical symposiums, research studios, and student community spaces."
          />

          <ImageReel images={homeReelImages} aspectRatio="video" />
        </div>
      </section>
    </div>
  );
}

