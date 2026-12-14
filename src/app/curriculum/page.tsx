import Link from "next/link";
import Catalogue from "./Catalogue";

export const metadata = {title:"B.Tech IT curriculum | Regulations 2024",description:"Find courses, electives, credits and practical work across eight semesters of B.Tech Information Technology."};

export default function CurriculumPage(){
  return <article className="mx-auto max-w-6xl px-5 py-12 sm:px-10">
    <p className="text-sm font-bold uppercase tracking-widest text-blue-text">Regulations 2024 · Choice Based Credit System</p>
    <h1 className="mt-4 text-4xl font-bold md:text-6xl">B.Tech IT curriculum</h1>
    <p className="my-5 max-w-3xl text-lg">Four years · Eight semesters · 161 credits in the programme summary</p>
    <aside className="rounded-xl border-l-4 border-gold bg-mist p-5 text-sm leading-6">
      <strong>Credit information.</strong> The semester tables on pages 5–9 total 165 credits. The summary on page 19 lists 161, with different figures for semesters II and VII. Some individual course credits also differ from the totals. Confirm credit requirements with the department before registration.
    </aside>
    <Catalogue/>
    <Link href="/about#peo-pso" className="font-bold text-blue-text underline">Programme objectives and outcomes →</Link>
  </article>
}
