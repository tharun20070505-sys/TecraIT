"use client";

import { useState } from "react";
import { BannerArt } from "./BannerArt";

const examples = [
  {
    country: "India", university: "Rathinam Institute of Technology", topic: "AI in the IT curriculum",
    overview: "Our B.Tech IT programme combines algorithms, artificial intelligence, cloud computing and cybersecurity with practical projects and faculty coaching.",
    project: "Build a help desk that sorts student questions by topic. Ask an AI assistant to suggest categories, then check its choices with a faculty mentor.",
    question: "The AI is uncertain about a student’s question. What should happen next?",
    choices: ["Send it for human review", "Accept the top guess automatically"], correct: 0,
    explanation: "A person can check ambiguous requests and correct the category before the question reaches the wrong team.",
    url: "/about", link: "Explore our department", art: "Neural network"
  },
  {
    country: "USA", university: "MIT", topic: "AI and decision making",
    overview: "MIT’s Artificial Intelligence and Decision Making degree connects computational models with decisions and their consequences.",
    project: "Train a model to predict demand for campus buses. Compare its predictions with actual passenger counts.",
    question: "Which data gives a fairer test of the model?",
    choices: ["The same trips used for training", "Trips the model has never seen"], correct: 1,
    explanation: "Unseen trips test whether the model can handle new situations instead of repeating its training examples.",
    url: "https://catalog.mit.edu/degree-charts/artifical-intelligence-decision-making-course-6-4/", link: "View MIT degree requirements", art: "Globe"
  },
  {
    country: "Switzerland", university: "ETH Zurich", topic: "Algorithms and programming",
    overview: "The first year of computer science at ETH Zurich builds foundations in mathematics, programming and algorithms.",
    project: "Ask an AI assistant for two ways to search a sorted library catalogue. Count the comparisons made by each algorithm.",
    question: "Which method halves the remaining search area at each step?",
    choices: ["Binary search", "Linear search"], correct: 0,
    explanation: "Binary search checks the middle item and uses the sorted order to discard half of the remaining items.",
    url: "https://inf.ethz.ch/studies/bachelor.html", link: "View ETH Zurich programme", art: "Frames"
  },
  {
    country: "Singapore", university: "National University of Singapore", topic: "Software engineering",
    overview: "NUS Computing offers software engineering as a computer science focus area. Explore how testing makes a system more reliable.",
    project: "Build a timetable planner. Have an AI assistant suggest test cases, then check how it handles two classes booked in the same room.",
    question: "What should you test before releasing a fix?",
    choices: ["Only the two conflicting classes", "Both conflicting and valid bookings"], correct: 1,
    explanation: "A regression test should show that the fix prevents conflicts while still allowing valid bookings.",
    url: "https://www.comp.nus.edu.sg/programmes/ug/focus/", link: "View NUS focus areas", art: "Knot"
  }
];

export function CurriculumLab(){
  const [selected,select]=useState(0);
  const [answer,respond]=useState<number|null>(null);
  const item=examples[selected];
  return (
    <section id="curriculum-lab" aria-labelledby="lab-title" className="px-5 py-14 md:px-12" style={{background:"#f6f5ef",color:"#102b37"}}>
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold tracking-[.2em] uppercase">Global perspectives · B.Tech IT</p>
        <h2 id="lab-title" className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">AI-integrated learning and international curricula</h2>
        <p className="my-5 max-w-3xl">Compare our autonomous curriculum, affiliated to Anna University, with selected courses abroad. Try a practice project and get feedback on your answer.</p>
        <div role="group" aria-label="Choose a curriculum example" className="flex flex-wrap gap-2">
          {examples.map((entry,i)=><button type="button" key={entry.country} aria-pressed={selected===i}
            onClick={()=>{select(i);respond(null);}}
            className="rounded-full border border-[#174e51] px-5 py-3 font-semibold"
            style={{background:selected===i?"#124449":"transparent",color:selected===i?"white":"#124449"}}>{entry.country}</button>)}
        </div>
        <div className="mt-6 grid overflow-hidden rounded-3xl bg-white shadow-sm lg:grid-cols-[35%_1fr]">
          <div className="flex flex-col justify-center gap-4 p-6 md:p-9" style={{background:"linear-gradient(145deg,#061929,#0c4149)",color:"white"}}>
            <BannerArt shape={item.art}/>
            <p className="text-sm font-medium" style={{color:"#a3f2e4"}}>{item.university}</p>
            <h3 className="text-3xl font-bold" style={{color:"white"}}>{item.topic}</h3>
            <a className="underline underline-offset-4" href={item.url}>{item.link} ↗</a>
          </div>
          <div key={selected} className="space-y-4 p-6 md:p-9">
            <p>{item.overview}</p>
            <h4 className="font-bold">Try this project</h4>
            <p>{item.project}</p>
            <fieldset className="border-t border-slate-200 pt-3">
              <legend className="font-semibold">{item.question}</legend>
              {item.choices.map((choice,i)=><button type="button" key={choice} aria-pressed={answer===i}
                className="mb-2 block w-full rounded-xl border px-4 py-3 text-left"
                style={{borderColor:answer===i?"#096259":"#ccd9da",background:answer===i?"#e2f4f1":"white"}}
                onClick={()=>respond(i)}>{choice}</button>)}
            </fieldset>
            <p role="status" className="min-h-20 text-sm">{answer!==null && <><b>{answer===item.correct?"Correct. ":"Try again. "}</b>{item.explanation}</>}</p>
          </div>
        </div>
        <p className="mt-4 text-sm">The international programmes are examples for comparison. The practice exercises are illustrative.</p>
      </div>
    </section>
  );
}
