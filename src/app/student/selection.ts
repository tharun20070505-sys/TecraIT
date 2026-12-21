import { clubsData } from "@/data/clubs";

export function selection(value: unknown) {
  const club = clubsData.find((c) => c.slug === value);
  const query = club ? "?club=" + encodeURIComponent(club.slug) : "";
  return {
    club,
    login: "/student" + query,
    register: "/student" + query + (club ? "&" : "?") + "register=1",
    dashboard: "/student/dashboard" + query,
  };
}
