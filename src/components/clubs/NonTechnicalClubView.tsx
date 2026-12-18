import { ClubWordmark } from "@/components/clubs/ClubWordmark";
import { Club } from "@/types";
import { ClubProjects } from "./ClubProjects";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/common/Reveal";
import { StatusChip } from "@/components/common/StatusChip";
import { ImageReel } from "@/components/reels/ImageReel";
import { Palette } from "lucide-react";
import { ClubMembersSection } from "@/components/clubs/ClubMembersSection";

interface NonTechnicalClubViewProps {
  club: Club;
}

export function NonTechnicalClubView({ club }: NonTechnicalClubViewProps) {
  return (
    <div className="space-y-20">
      {/* 1. Header and About Section */}
      <section className="w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center gap-2">
              <StatusChip label="Non-Technical Club" color="teal" size="sm" icon={<Palette className="w-3.5 h-3.5" aria-hidden="true" />} />
              <span className="text-xs font-mono text-text-muted">
                Department of Information Technology, Rathinam Institute of Technology
              </span>
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-text leading-tight">
              About {club.name}
            </h2>

            <Reveal animateOnMount><p className="text-base sm:text-lg text-text-muted leading-relaxed">{club.about}</p></Reveal>

            <div className="pt-2 flex flex-wrap gap-3">
              <span className="px-3.5 py-1.5 rounded-[3px] bg-mist border border-sand text-xs font-medium text-text">
                Creative Arts and Design Expression
              </span>
              <span className="px-3.5 py-1.5 rounded-[3px] bg-mist border border-sand text-xs font-medium text-text">
                Annual Exhibitions and Stage Showcases
              </span>
            </div>
          </div>

          {/* Large Logo Poster */}
          <div className="lg:col-span-4 robot-tile flex justify-center">
            <div className="h-44 w-full max-w-xs">
              <ClubWordmark url={club.logoUrl} name={club.name} href={club.slug} />
            </div>
          </div>
        </div>
      </section>

      <ClubProjects club={club} />

      {/* 2. Club Members (Office Bearers first, then by batch) */}
      <ClubMembersSection clubName={club.name} members={club.members} themeColor="teal" />

      {/* 3. ImageReel (Hidden if no images) */}
      {club.images && club.images.length > 0 && (
        <section className="w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto space-y-6">
          <SectionHeading
            eyebrow="CREATIVE SHOWCASE"
            eyebrowColor="gold"
            title={`${club.name} Showcase Gallery`}
            description="Visual highlights from artwork exhibits, workshops, and installations."
          />

          <ImageReel images={club.images} aspectRatio="video" />
        </section>
      )}
    </div>
  );
}
