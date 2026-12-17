import { faculty } from "./teaching";
import type { FacultyMember } from "@/types";

export const facultyData: FacultyMember[] = faculty.map((member, index) => ({
  ...member,
  quota: member.category ?? "",
  specialisation: "",
  photoUrl: "/images/faculty/avatar-placeholder.png",
  isHod: /\bhod\b/i.test(member.position),
  order: index + 1,
  active: true,
  showEmail: false,
  showContactNumber: false,
}));
