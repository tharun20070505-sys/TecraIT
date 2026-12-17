import type { Metadata } from "next";
import { PageBanner } from "@/components/common/PageBanner";
import { SectionHeading } from "@/components/common/SectionHeading";
import { FacultyDirectoryClient } from "@/components/faculty/FacultyDirectoryClient";

export const metadata: Metadata = {
  title: "Faculty Directory",
  description: "Meet the faculty of the Department of Information Technology at Rathinam Institute of Technology.",
};

// Department-provided public roster; publish only supplied profile details.
import { getDirectory } from "@/lib/db-data";

export default async function FacultyPage() {
  const faculty = await getDirectory();
  return (
    <div className="w-full bg-ivory text-text">
      <PageBanner
        title="Faculty Directory"
        eyebrow="ACADEMIC MENTORSHIP"
        breadcrumbs={[{ label: "Faculty" }]}
        description="Meet the academic mentors of the Department of Information Technology."
      />
      <section className="py-12 sm:py-16 w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto space-y-8">
        <SectionHeading
          eyebrow="Academic Mentors"
          eyebrowColor="royal-blue"
          title="Teaching Faculty"
          description="Faculty names, qualifications, designations and joining dates."
        />
        <FacultyDirectoryClient faculty={faculty} />
      </section>
    </div>
  );
}
