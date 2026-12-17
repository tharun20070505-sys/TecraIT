import { getDirectory } from "@/lib/db-data";
import { getOffice } from "@/lib/public-settings";
import { programOverview } from "@/data/site";
import { aboutData } from "@/data/about";
import { groups } from "@/data/curriculum";
import { getClubs, getEvents, getPlacementBatches, getAssociationData, getGalleryItems } from "@/lib/db-data";

export async function GET() {
  const faculty = await getDirectory();
  const rows: string[][] = [];
  function add(keys: string, answer: string, path: string) {
    if (answer) rows.push([keys, answer, path]);
  }
  const office = await getOffice();
  add("contact email phone telephone mobile call mail number", office.email + " · " + office.phone, "/contact");
  add("location address directions office campus where located", [office.room, office.block, office.address].join(", "), "/contact");
  add("office hours timings open working time", office.officeHours, "/contact");
  add("about tecra department information technology college institute rathinam", aboutData.introParagraphs.join(" "), "/about");
  add("vision", aboutData.visionText, "/about#vision");
  add("mission", aboutData.missionItems.map(m => m.description).join("\n"), "/about#vision");
  for (const item of [...aboutData.peos ?? [], ...aboutData.pos ?? [], ...aboutData.psos ?? []])
    add("outcomes " + item.code.replace(/\d/g, "") + " " + item.code, item.code + " · " + item.description, "/about#peo-pso");
  add("faculty teachers staff professors list", faculty.map(f => f.name).join(", "), "/faculty");
  for (const f of faculty)
    add(f.name + " " + f.position, f.name + " · " + f.position + " · " + f.qualification + "\nJoined " + f.joinedDate, "/faculty");
  add("curriculum syllabus courses subjects degree program duration years semesters btech", "B.Tech IT runs for four years across eight semesters. " + programOverview.description, "/curriculum");
  add("credits total", "The programme summary lists 161 credits and the semester tables total 165. Confirm the requirement with the department before registration.", "/curriculum");
  for (const d of programOverview.details)
    if (!/credits/i.test(d.label)) add(d.label + " " + d.value, d.label + " · " + d.value, "/about");
  groups.forEach(([name, courses], i) => {
    const label = i < 8 ? "semester " + (i+1) : "electives";
    add(label + " " + name, name + "\n" + courses.map(c => c[1]).join("\n"), "/curriculum");
    for (const [code,title,,,credits] of courses)
      add(code + " " + title, name + " · " + code + " " + title + " · Credits: " + credits, "/curriculum");
  });
  add("admissions apply fees cutoff eligibility", "For current admission requirements, fees or cutoffs, send an inquiry to the department at " + office.email + ".", "/contact");
  add("placements recruiters jobs salary package", "The placements page covers career preparation, training and batch recruitment records.", "/placements");
  add("gallery images photos pictures", "Browse department photos and activities in the gallery.", "/gallery");
  add("campus facilities campus life", "Explore campus facilities and student activities on Campus Life.", "/campus-life");
  add("alumni graduates", "Visit Alumni for batch information.", "/alumni");
  add("achievements awards prizes", "See student and faculty achievements here.", "/achievements");
  add("student life", "Explore student activities and the IT association.", "/student-life");
  add("association team members", "Visit the IT association for its members by batch.", "/student-life/it-association");
  const [clubs,events,batches,association,images] = await Promise.all([
    getClubs(), getEvents(), getPlacementBatches(), getAssociationData(), getGalleryItems()
  ]);
  add("clubs list", clubs.map(c => c.name).join(", "), "/clubs");
  for (const c of clubs) add(c.name, c.name + " · " + c.shortDescription, "/clubs/"+encodeURIComponent(c.slug));
  const today = new Date().toLocaleDateString("sv-SE", {timeZone:"Asia/Kolkata"});
  const future = events.filter(e => (e.endDate || e.date) >= today).sort((a,b)=>a.date.localeCompare(b.date));
  add("upcoming next events", future.slice(0,5).map(e => e.date+" · "+e.title).join("\n") || "I couldn't find upcoming events in the published schedule.", "/events");
  add("events schedule workshops conference", events.slice(0,5).map(e => e.date+" · "+e.title).join("\n") || "Check the events page for schedule updates.", "/events");
  for (const e of events) add(e.title+" "+e.category, [e.title,e.date,e.time,e.venue,e.description].join("\n"), "/events/"+encodeURIComponent(e.slug));
  for (const b of batches) add("placements "+b.batch, b.batch+" · "+b.summaryText, "/placements");
  for (const b of association.membersByBatch)
    for (const m of b.members) add("association "+m.role+" "+m.name+" "+b.batch, [m.name,m.role,b.batch].join(" · "), "/student-life/it-association");
  for (const image of images) add(image.title, image.title+" · "+image.date, "/gallery");
  return Response.json(rows, {headers: {"Cache-Control":"public, max-age=60, s-maxage=300"}});
}
