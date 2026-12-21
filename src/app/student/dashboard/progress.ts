"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { projectTitles } from "@/components/clubs/ClubProjects";
import { accounts, cookieName, digest } from "../account";
import { selection } from "../selection";

export async function saveProjects(
  clubId: string,
  titles: string[],
  checked: boolean,
  storageKey: string,
) {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !selection(clubId).club || typeof checked !== "boolean")
    return false;
  const allowed = projectTitles(clubId);
  if (
    !Array.isArray(titles) ||
    !titles.length ||
    titles.length > allowed.length ||
    !titles.every((title) => allowed.includes(title))
  )
    return false;
  const ids = titles.map((title) => clubId + ":" + title);
  const students = await accounts();
  const filter = {
    session: digest(token),
    expires: { $gt: new Date() },
    clubs: clubId,
  };
  const student = await students.findOne(filter, { projection: { _id: 1 } });
  // Reject an old tab after a different student signs into this browser.
  if (
    !student ||
    storageKey !==
      "tecra-projects-" + digest(JSON.stringify([student._id, clubId]))
  )
    return false;
  const result = await students.updateOne(
    { ...filter, _id: student._id },
    checked
      ? { $addToSet: { completedProjects: { $each: ids } } }
      : { $pull: { completedProjects: { $in: ids } } },
  );
  if (!result.matchedCount) return false;
  revalidatePath("/student/dashboard");
  return true;
}
