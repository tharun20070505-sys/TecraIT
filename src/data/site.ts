import { SiteSettings, NavItem, QuickMetric, WhyItCard, ProgramOverview, CareerPath, ReelImage } from "@/types";

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Department", href: "/about" },
  { label: "Faculty", href: "/faculty" },
  {
    label: "Student Life",
    href: "/student-life",
    children: [
      {
        label: "IT Association",
        href: "/student-life/it-association",
        description: "Official student association governing technical initiatives",
      },
      {
        label: "Alumni",
        href: "/alumni",
        description: "Alumni network, batch records, and graduate experiences",
      },
      {
        label: "Achievements",
        href: "/achievements",
        description: "Student and faculty academic and competition laurels",
      },
      {
        label: "Placements",
        href: "/placements",
        description: "Industry readiness, career training, and recruitment records",
      },
      {
        label: "Campus Life",
        href: "/campus-life",
        description: "Vibrant campus culture, technical hubs, and facilities",
      },
    ],
  },
  { label: "Clubs", href: "/clubs" },
  { label: "Gallery", href: "/gallery" },
  { label: "Events", href: "/events" },
  { label: "Contact", href: "/contact" },
];

// Confirm these department contact details before publishing.
const contact = { email: "it@rathinam.ac.in", phone: "+91 422 269 7799" };
export const siteSettings: SiteSettings = {
  departmentName: "Department of Information Technology",
  departmentCode: "IT",
  institutionName: "Rathinam Institute of Technology",
  institutionShort: "Rathinam",
  tagline: "Advancing Computing Education and Technical Innovation",
  heroEyebrow: "DEPARTMENT OF INFORMATION TECHNOLOGY",
  heroHeadline: "TECRA Information Technology",
  heroDescription:
    "Fostering excellence in computing, intelligent systems, cybersecurity, and cloud engineering through rigorous academic inquiry and practical technological innovation.",
  heroCampusImage: "/images/hero/hero-background.jpg",
  heroTitleLineOne: "TECRA",
  heroTitleLineTwo: "Department of Information Technology",
  heroTextSeconds: 3,
  departmentOffice: {
    room: "IT Department Block, Level 2",
    block: "Academic Block B",
    address: "Athipalayam, Coimbatore, Tamil Nadu 641110, India",
    email: contact.email,
    phone: contact.phone,
    officeHours: "Monday to Friday, 8:45 AM to 4:45 PM",
  },
  socialLinks: {
    linkedin: "https://www.linkedin.com/school/sriet-official",
    twitter: "https://twitter.com/srietofficial",
    instagram: "https://instagram.com/sriet_it",
    youtube: "https://youtube.com/@srietofficial",
  },
  footerNotice: "Rathinam Institute of Technology. All rights reserved.",
  accreditationNote: "Approved by AICTE, New Delhi and Affiliated to Anna University, Chennai.",
  srietLogoSrc: "/images/logos/tecra-flame.webp",
  tneaCode: "",
  officePhone: contact.phone,
  highlightPillText: "",
  brochurePdfUrl: "/docs/brochure.pdf",
  navbarBadgeLogos: [],
  brandReel: [
    {
      id: "br-1",
      text: "TECRA",
      order: 1,
      active: true,
    },
    {
      id: "br-2",
      text: "Department of Information Technology",
      order: 2,
      active: true,
    },
    {
      id: "br-3",
      text: "Rathinam Institute of Technology",
      order: 3,
      active: true,
    },
    {
      id: "br-4",
      text: "Rathinam Group of Institutions",
      order: 4,
      active: true,
    },
  ],
};

export const quickMetrics: QuickMetric[] = [
  { id: "m1", label: "Advanced Computing Labs", value: "6", suffix: " Labs" },
  { id: "m2", label: "Active Student Clubs", value: "4", suffix: " Clubs" },
  { id: "m3", label: "Industry Partners & MoUs", value: "15", suffix: "+" },
  { id: "m4", label: "Research Papers & Patents", value: "48", suffix: "+" },
];

export const whyItCards: WhyItCard[] = [
  {
    id: "w1",
    title: "Software Engineering & Systems Architecture",
    description: "Build and test web applications, APIs and software systems using programming fundamentals.",
    iconName: "Code2",
  },
  {
    id: "w2",
    title: "Machine Learning & Applied Intelligence",
    description: "Explore machine learning through data preparation, model training and evaluation.",
    iconName: "ChartColumn",
  },
  {
    id: "w3",
    title: "Data Engineering & Stream Pipelines",
    description: "Work with SQL, databases and data pipelines to turn information into useful insights.",
    iconName: "DatabaseZap",
  },
  {
    id: "w4",
    title: "Cyber Defense & Ethical Systems",
    description: "Practice secure coding, networking fundamentals and ethical security analysis.",
    iconName: "ShieldCheck",
  },
  {
    id: "w5",
    title: "Cloud Native & DevOps Engineering",
    description: "Explore deployment, containers, automation and cloud infrastructure through projects.",
    iconName: "CloudCog",
  },
  {
    id: "w6",
    title: "Internet of Things & Connected Hardware",
    description: "Connect sensors and embedded devices to build practical connected-system prototypes.",
    iconName: "Cpu",
  },
];

export const programOverview: ProgramOverview = {
  title: "Why Choose B.Tech Information Technology at Rathinam Institute of Technology?",
  description:
    "Start with C and Python, then study algorithms, operating systems and databases. Semester IV introduces AI and machine learning. Later semesters cover full stack development, networking, distributed computing and project work.",
  details: [
    { label: "Degree Conferred", value: "Bachelor of Technology (B.Tech in Information Technology)" },
    { label: "Curriculum Standard", value: "Regulations 2024 · Choice Based Credit System" },
    { label: "Programme Duration", value: "4 years · 8 semesters" },
    { label: "Total Degree Credits", value: "161 credits in the programme summary • See semester tables for differences" },
    { label: "Laboratory Practice", value: "Programming, databases, operating systems, full stack and mobile development" },
    { label: "Industry Immersion", value: "Two-week summer internship, mini-project and two-phase project work" },
  ],
};

export const careerPaths: CareerPath[] = [
  {
    id: "cp1",
    title: "Software Development Engineer",
    description: "Architecting web platforms, enterprise applications, and backend microservices.",
    skills: ["System Design", "Distributed Systems", "Full-stack Engineering"],
  },
  {
    id: "cp2",
    title: "Data Analyst and Data Engineer",
    description: "Constructing scalable data pipelines, data warehousing, and business intelligence models.",
    skills: ["SQL and Data Systems", "Data Wrangling", "Statistical Modeling"],
  },
  {
    id: "cp3",
    title: "Cloud Infrastructure Engineer",
    description: "Deploying and managing fault-tolerant multi-cloud environments and container clusters.",
    skills: ["Cloud Architecture", "Automation Pipelines", "Site Reliability"],
  },
  {
    id: "cp4",
    title: "Cyber Security Analyst",
    description: "Safeguarding critical assets, vulnerability research, and incident triage.",
    skills: ["Network Security", "Threat Modeling", "Penetration Testing"],
  },
  {
    id: "cp5",
    title: "Artificial Intelligence Engineer",
    description: "Building production model inference pipelines, predictive models, and intelligent applications.",
    skills: ["Deep Learning", "Machine Learning Operations", "Model Optimization"],
  },
  {
    id: "cp6",
    title: "Higher Studies and Academic Research",
    description: "Pursuing postgraduate and doctoral pathways in recognized universities.",
    skills: ["Academic Research", "Scientific Writing", "Specialized Computing"],
  },
];

export const homeReelImages: ReelImage[] = [
  {
    id: "hr1",
    url: "/images/hero/sriet-campus.png",
    caption: "Rathinam Institute of Technology Main Campus Infrastructure",
    altText: "Campus building illustration",
  },
  {
    id: "hr2",
    url: "/images/campus/campus-placeholder.png",
    caption: "Information Technology Department Computing Center",
    altText: "Computing center and laboratories",
  },
  {
    id: "hr3",
    url: "/images/events/event-placeholder.png",
    caption: "Annual Technical Symposium and Project Exhibition",
    altText: "Technical symposium and project exhibitions",
  },
  {
    id: "hr4",
    url: "/images/gallery/gallery-placeholder.png",
    caption: "Collaborative Student Development Lab",
    altText: "Collaborative laboratory workspace",
  },
];
