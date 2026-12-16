import type { Metadata } from "next";
import { PageBanner } from "@/components/common/PageBanner";
import { SectionHeading } from "@/components/common/SectionHeading";
import { GalleryGridClient } from "@/components/gallery/GalleryGridClient";
import { getGalleryItems } from "@/lib/db-data";

export const metadata: Metadata = {
  title: "Department Gallery",
  description:
    "Explore the visual archive of the Department of Information Technology at Rathinam Institute of Technology: events, academic symposiums, hackathons, lab sessions, and campus facilities.",
};

export default async function GalleryPage() {
  const existing = await getGalleryItems();
  const additions: typeof existing = [
    { id: "coorg-temple-group", title: "Student Trip – Temple Visit", category: "Events", caption: "Students and staff gathered at the temple entrance.", date: "", imageUrl: "/images/gallery/coorg-temple-group.webp" },
    { id: "coorg-student-group", title: "Coorg Student Trip", category: "Events", caption: "Department students together in Coorg.", date: "", imageUrl: "/images/gallery/coorg-student-group.webp" },
    { id: "tecra-association-artwork", title: "TECRA Association Artwork", category: "Clubs", caption: "TECRA dragon and phoenix emblem.", date: "", imageUrl: "/images/gallery/tecra-association-artwork.webp" },
  ];
  const items = [...additions, ...existing.filter((item) => !additions.some((added) => added.imageUrl === item.imageUrl || added.id === item.id))];

  return (
    <div className="w-full bg-ivory text-text">
      {/* 1. Page Banner */}
      <PageBanner
        title="Department Gallery"
        eyebrow="VISUAL ARCHIVE"
        breadcrumbs={[{ label: "Gallery" }]}
        description="A visual collection of moments from student hackathons, symposiums, industrial visits, computing laboratories, and campus culture."
      />

      {/* 2. Gallery Directory */}
      <section className="py-20 lg:py-24 w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto space-y-12">
        <SectionHeading
          eyebrow="Curated Archives"
          eyebrowColor="gold"
          title="Campus Life and Events in Focus"
          description="Filter through category archives or select any photograph to view in full resolution."
        />

        <GalleryGridClient items={items} />
      </section>
    </div>
  );
}
