"use client";

import {useState} from "react";
import {groups} from "@/data/curriculum";

const sections = [
  [0,8,"Semester plan","NCC courses apply only to cadets. Choose one non-credit mandatory course in each of semesters V and VI. Complete a two-week summer internship after VI for assessment in VII. If you undertake an internship in VII, the VII coursework moves to VIII. Project work runs in two phases."],
  [8,10,"Mandatory options","Choose from list I in semester V and list II in semester VI."],
  [10,17,"Professional electives","Choose from one or more of the seven specialisations. Select at most one course per row in a semester. The Full Stack table on page 12 repeats Data Science, so Full Stack titles follow the page 11 overview. Course codes and weekly periods in this vertical are unconfirmed. Matching titles elsewhere in the PDF include Cloud Computing (24CCS335), Cloud Services Management (24CCS336) and UI and UX Design (24CCS370); confirm their applicability here and the remaining codes with the department. A dash or missing code indicates unconfirmed information, not a registered course code."],
  [17,21,"Open electives","Avoid subjects that overlap with your other courses. Choose emerging technologies for the first elective and courses from other programmes for the remaining choices."],
  [21,26,"Honours and minors","From semester V, honours requires 18 additional credits within IT. A minor requires 18 additional credits in one specialisation from another programme or one of the five options below."],
] as const;
const printedTotals = [22,21,21,22,23,22,18,16];
const summaryTotals = [22,22,21,22,23,22,13,16];
const courseTotals = groups.slice(0,8).map(([,rows]) => rows.filter(([, , category]) => category !== "NCC").reduce((sum, row) => sum + Number(row[4]), 0));

export default function Catalogue(){
  const [query,setQuery]=useState("");
  const q=query.trim().toLowerCase();
  const filtered=groups.map(([name,rows])=>rows.filter(([code,title])=>
    [name,code,title].some(value=>value.toLowerCase().includes(q))));
  const count=filtered.reduce((sum,rows)=>sum+rows.length,0);
  return <div className="my-9">
    <label className="block font-bold" htmlFor="course-search">Find a course or specialisation</label>
    <input type="search" id="course-search" value={query} onChange={e=>setQuery(e.target.value)}
      className="my-3 w-full rounded-xl border p-4" placeholder="Try 24CS3491, DevOps or Data Science"/>
    <p aria-live="polite" className="text-sm text-text-muted">{q ? count ? count+" matching entries" : "No matches. Try a shorter title or clear the search." : "L–T–P shows weekly lecture, tutorial and practical periods. A dash means details are unavailable."}</p>
    {sections.map(([start,end,heading,note])=>{
      if(!filtered.slice(start,end).some(rows=>rows.length)) return null;
      return <section key={start} className="mt-10">
        <h2 className="text-2xl font-bold">{heading}</h2>
        <p className="my-4 max-w-4xl leading-7 text-text-muted">{note}</p>
        {filtered.slice(start,end).map((rows,offset)=>{
          const i=start+offset;
          if(!rows.length) return null;
          return <details key={i+String(Boolean(q))} open={Boolean(q)||i===0} className="mb-3 overflow-hidden rounded-xl border border-sand bg-white">
            <summary className="cursor-pointer bg-mist px-4 py-5 font-bold">
              {groups[i][0]} <span className="ml-2 text-sm font-medium text-blue-text">{i<8 ? `Listed courses: ${courseTotals[i]} · Printed table: ${printedTotals[i]} · Summary: ${summaryTotals[i]} credits` : rows.length+" options"}</span>
            </summary>
            <ul className="divide-y divide-white/20">
              {rows.map(([code,title,category,periods,credits],index)=>
                <li key={index} className="grid gap-1 px-4 py-4 sm:grid-cols-[8rem_1fr_8rem_6rem] sm:items-center">
                  <span className="font-mono text-sm text-blue-text">{code||category}</span>
                  <span className="font-semibold">{title}</span>
                  <span className="text-sm text-text-muted">{code && category+" · "}{periods}</span>
                  <span className="text-sm font-bold sm:text-right">{credits} {credits==="1"?"credit":"credits"}</span>
                </li>)}
            </ul>
          </details>
        })}
      </section>
    })}
  </div>
}
