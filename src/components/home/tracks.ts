import { CodeXml, BrainCircuit, Palette, Clapperboard } from "lucide-react";

export const tracks = [
  {
    slug: "technexus",
    name: "TechNexus",
    icon: CodeXml,
    title: "Software & Full-Stack Engineering",
    project: "Build a web app from database to deployment.",
    roles: "Full-stack developer, cloud engineer, security analyst",
    stack: "React, Node.js, MongoDB, Git",
    highlights: ["Code reviews", "Hackathons", "Open source"],
  },
  {
    slug: "aesthetic-ai-club",
    name: "Aesthetic AI Club",
    icon: BrainCircuit,
    title: "Applied AI & Intelligent Systems",
    project: "Train a model to recognise objects in images.",
    roles: "AI engineer, data analyst, ML researcher",
    stack: "Python, PyTorch, SQL, Hugging Face",
    highlights: ["Computer vision", "Generative art", "Paper discussions"],
  },
  {
    slug: "fine-arts-club",
    name: "Fine and Arts Club",
    icon: Palette,
    title: "Product & Visual Experience Design",
    project: "Turn sketches into a testable interface.",
    roles: "Product designer, UI designer, visual designer",
    stack: "Figma, Illustrator, prototyping, user testing",
    highlights: ["Sketching", "Painting", "Exhibitions"],
  },
  {
    slug: "media-club",
    name: "Media Club",
    icon: Clapperboard,
    title: "Digital Media & Production",
    project: "Film and edit a campus event documentary.",
    roles: "Video editor, photographer, media producer",
    stack: "DaVinci Resolve, Lightroom, audio editing",
    highlights: ["Photography", "Podcasting", "Event films"],
  },
];
