import type { Metadata } from "next";
import { PageBanner } from "@/components/common/PageBanner";
import { SectionHeading } from "@/components/common/SectionHeading";
import { FacultyDirectoryClient, type DirectoryMember } from "@/components/faculty/FacultyDirectoryClient";

export const metadata: Metadata = {
  title: "Faculty Directory",
  description: "Meet the faculty of the Department of Information Technology at Rathinam Institute of Technology.",
};

// Department-provided public roster; publish only supplied profile details.
const faculty: DirectoryMember[] = [
  { id: "suresh-kumar-m", name: "Mr. SURESH KUMAR M", qualification: "M.E", position: "Assistant Professor & HoD", joinedDate: "08.06.2017" },
  { id: "sathya-m", name: "Mrs. SATHYA M", qualification: "M.E", position: "Assistant Professor", joinedDate: "03.04.2023" },
  { id: "sathiya-v", name: "Ms. SATHIYA V", qualification: "M.E", position: "Assistant Professor", joinedDate: "01.06.2023", category: "Regular" },
  { id: "jamila-j", name: "Mrs. JAMILA J", qualification: "M.E", position: "Assistant Professor", joinedDate: "03.10.2023" },
  { id: "pranesh-m", name: "Mr. PRANESH M", qualification: "M.E", position: "Assistant Professor", joinedDate: "11.06.2025" },
  { id: "shylaja-t", name: "Mrs. SHYLAJA T", qualification: "M.Tech", position: "Assistant Professor", joinedDate: "06.04.2026" },
];

export default function FacultyPage() {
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
