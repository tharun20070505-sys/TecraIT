import type { Club } from "@/types";
import { clubsData } from "@/data/clubs";

const plans: Record<
  string,
  { activities?: string[]; projects: [string, string][] }
> = {
  technexus: {
    projects: [
      [
        "LabSlot",
        "Build a lab booking app with a room calendar and waiting list. Test what happens when two students request the last seat at once.",
      ],
      [
        "Campus Fix",
        "Create a maintenance tracker where students report a problem, follow its status and confirm a repair. Demo the full process with sample tickets.",
      ],
      [
        "Code Relay",
        "Design a team coding arena with timed rounds and a live scoreboard. Replay a mock contest to check scoring and tie breaks.",
      ],
    ],
  },
  "aesthetic-ai-club": {
    projects: [
      [
        "SortSmart",
        "Train a camera model to separate paper, plastic and metal. Test it in different lighting and show which items it confuses.",
      ],
      [
        "Ask the Handbook",
        "Build a search assistant for public course handbooks. Link each answer to a page and test questions the handbook cannot answer.",
      ],
      [
        "Sketch to Sound",
        "Turn lines, colours and shapes in student drawings into short soundscapes. Exhibit five original sketches alongside their audio.",
      ],
    ],
  },
  "fine-arts-club": {
    activities: [
      "Sketch campus scenes from observation and compare how light and perspective change a composition.",
      "Experiment with colour, lettering and illustration for event posters.",
      "Create backdrops and props for cultural performances, from scale sketches to stage layouts.",
      "Curate student work, write exhibit labels and share feedback on each piece.",
    ],
    projects: [
      [
        "Campus in Twelve Frames",
        "Illustrate twelve campus locations in a consistent style. Bind the prints into a calendar with a short story for each place.",
      ],
      [
        "Walls of Rathinam",
        "Design a collaborative mural about student life. Present a scale model, colour studies, material costs and an installation plan.",
      ],
      [
        "The Moving Stage",
        "Build a modular set for a short play. Demonstrate three scene changes using the same reversible panels and props.",
      ],
    ],
  },
  "media-club": {
    activities: [
      "Plan event coverage with a shot list and select photographs that tell the story in sequence.",
      "Research guests, record interviews and edit podcast episodes with clear speech and balanced sound.",
      "Storyboard short films, assemble footage and add captions for viewers watching without sound.",
      "Write features, check names and credits, and design layouts for department publications.",
    ],
    projects: [
      [
        "After the Bell",
        "Film a five-minute documentary about a student club preparing for an event. Include interviews with permission, captions and credits.",
      ],
      [
        "First Commit",
        "Produce three podcast episodes about students building their first projects. Publish a transcript and a reading list for each episode.",
      ],
      [
        "One Day at TECRA",
        "Create a digital photo essay from morning classes to evening rehearsals. Pair twelve photographs with captions and accessible image descriptions.",
      ],
    ],
  },
};

export function projectTitles(slug: string) {
  return plans[slug]?.projects?.map(([name]) => name) ?? [];
}

export function ClubProjects({ club }: { club: Club }) {
  const plan = plans[club.slug];
  const activities = club.whatWeDo?.length
    ? club.whatWeDo
    : (plan?.activities ??
      clubsData.find((c) => c.slug === club.slug)?.whatWeDo);
  if (!activities?.length && !plan) return null;
  return (
    <div className="w-[min(93%,1320px)] mx-auto space-y-12">
      {!!activities?.length && (
        <section>
          <h2 className="font-heading text-3xl font-bold mb-6">What We Do</h2>
          <ul className="grid sm:grid-cols-2 gap-4">
            {activities.map((item, i) => (
              <li
                key={item}
                className="flex gap-4 border-t border-sand py-4 leading-relaxed"
              >
                <span className="font-mono text-text-muted" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}
      {plan && (
        <section>
          <h2 className="font-heading text-3xl font-bold mb-6">
            Capstone Project Ideas
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            {plan.projects.map(([name, brief], i) => (
              <article key={name} id={`project-${i+1}`} className="scroll-mt-40 target:ring-2 target:ring-blue-400 rounded-2xl bg-[#10151e] p-6">
                <span
                  className="text-xs tracking-widest font-bold"
                  style={{ color: "#92c5ff" }}
                >
                  PROJECT 0{i + 1}
                </span>
                <h3
                  className="font-heading text-2xl font-bold my-3"
                  style={{ color: "white" }}
                >
                  {name}
                </h3>
                <p className="leading-relaxed" style={{ color: "#d3dbe8" }}>
                  {brief}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
