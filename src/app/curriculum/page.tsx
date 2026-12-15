import Link from "next/link";
import Catalogue from "./Catalogue";

export const metadata = {title:"B.Tech IT curriculum | Regulations 2024",description:"Find courses, electives, credits and practical work across eight semesters of B.Tech Information Technology."};

export default function CurriculumPage(){
  return <article className="mx-auto max-w-6xl px-5 py-12 sm:px-10">
    <p className="text-sm font-bold uppercase tracking-widest text-blue-text">Regulations 2024 · Choice Based Credit System</p>
    <h1 className="mt-4 text-4xl font-bold md:text-6xl">B.Tech IT curriculum</h1>
    <p className="my-5 max-w-3xl text-lg">Four years · Eight semesters · 161 credits in the programme summary</p>
    <aside className="rounded-xl border-l-4 border-gold bg-mist p-5 text-sm leading-6">
      <strong>Credit information.</strong> The published programme total is 161 credits (PDF pages 10 and 19). Printed semester totals on pages 5–9 sum to 165, while the listed course credits sum to 164 excluding optional NCC courses. These are source-document inconsistencies, not alternative graduation requirements. The department must confirm the official semester-wise credit distribution before registration.
    </aside>
    <Catalogue/>
    <Link href="/about#peo-pso" className="font-bold text-blue-text underline">Programme objectives and outcomes →</Link>
  </article>
}
