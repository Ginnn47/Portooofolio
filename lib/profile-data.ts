import { withBasePath } from "@/lib/utils";

export type PhotoArchiveNumber = "01" | "02" | "03";

export type ArchiveCard = {
  id: string;
  caption: string;
  role: string;
  description: string;
  image?: { src: string; alt: string; contextual?: boolean };
};

export type PhotoArchiveEntry = {
  number: PhotoArchiveNumber;
  title: string;
  subtitle: string;
  photos: string[];
  stories: { title: string; body: string }[];
  chapter: { headline: string; supporting: [string, string]; cards: [ArchiveCard, ArchiveCard, ArchiveCard] };
};

const archivePhoto = (folder: PhotoArchiveNumber, file: string) =>
  withBasePath(`/images/profile/${folder}/${encodeURIComponent(file)}`);
const campusPhoto = archivePhoto("01", "WhatsApp Image 2022-08-21 at 15.45.13.jpeg");
const awardPhoto = archivePhoto("01", "IMG_1792.JPG");
const graduationPhoto = archivePhoto("01", "968ddeb8-9989-4c94-9c37-4bee36334574.jpeg");
const upgradingPhoto = archivePhoto("02", "IMG_9888.JPG");
const plantationPhoto = archivePhoto("02", "b73533bf-9bd1-465a-bc24-c1ecb548888e.jpeg");
const groupPhoto = archivePhoto("03", "e5a43987-e511-4c30-932b-4537b8e06a5f.png");
const teamPortrait = archivePhoto("03", "DSC08154.jpg");

export const PHOTO_ARCHIVES: PhotoArchiveEntry[] = [
  {
    number: "01",
    title: "Academic",
    subtitle: "UNAIR & Milestones",
    photos: [campusPhoto, awardPhoto, graduationPhoto],
    stories: [
      { title: "Information Systems", body: "Airlangga University · Cum Laude, GPA 3.61 / 4.00." },
      { title: "From science to systems", body: "Natural Sciences at MAN 2 Nganjuk, recognized as Best Graduate." },
      { title: "Applied learning", body: "Bachelor thesis: an ATL Assessment System for Cita Hati Christian School." },
    ],
    chapter: {
      headline: "Learning the Foundations.",
      supporting: ["Natural sciences.", "Information systems."],
      cards: [
        { id: "man-2-nganjuk", caption: "MAN 2 Nganjuk", role: "Best Graduate", description: "Recognized for academic achievement in Natural Sciences.",
          image: { src: awardPhoto, alt: "Receiving a document during a formal ceremony", contextual: true } },
        { id: "airlangga", caption: "Universitas Airlangga", role: "Information Systems", description: "Earned a bachelor’s degree and graduated Cum Laude.",
          image: { src: campusPhoto, alt: "Afrizal wearing a university blazer" } },
        { id: "bachelor-thesis", caption: "Bachelor Thesis", role: "Undergraduate Research", description: "Developed an ATL assessment system using Fuzzy AHP for Cita Hati Christian School.",
          image: { src: graduationPhoto, alt: "Afrizal at his university graduation", contextual: true } },
      ],
    },
  },
  {
    number: "02",
    title: "Work & Field",
    subtitle: "Internships & Delivery",
    photos: [upgradingPhoto, plantationPhoto, archivePhoto("02", "1c60db50-7e8c-41dc-b7a0-c215311931cc.jpeg")],
    stories: [
      { title: "Digitalization in practice", body: "IT and Digitalization internship at CV Sidomulyo Motor, Tenggarong." },
      { title: "Building for clients", body: "Freelance website development with RumahDeveloper IDN across 10+ assigned projects." },
      { title: "Operations and data", body: "Administration internship in Crops and Processing Techniques at PTPN 1 Regional 5." },
    ],
    chapter: {
      headline: "Beyond the Classroom.",
      supporting: ["Data analytics.", "Software development."],
      cards: [
        { id: "sidomulyo", caption: "CV Sidomulyo Motor", role: "IT Digitalization Intern", description: "Analyzed operational data and helped digitize inventory, purchasing, and sales records." },
        { id: "rumahdeveloper", caption: "RumahDeveloper", role: "Freelance Web Developer", description: "Built client websites, integrated databases, and prepared technical documentation.",
          image: { src: withBasePath("/images/projects/csr-dashboard.png"), alt: "CSR Dashboard project developed during freelance work at RumahDeveloper" } },
        { id: "ptpn", caption: "PTPN I Regional 5", role: "Administration Intern", description: "Supported reports, data processing, and internal systems for the Crops and Processing Techniques Division.",
          image: { src: plantationPhoto, alt: "PT Perkebunan Nusantara I Regional 5 office" } },
      ],
    },
  },
  {
    number: "03",
    title: "Leadership",
    subtitle: "Organizations & Teams",
    photos: [archivePhoto("03", "IMG_9720.jpg"), groupPhoto, teamPortrait],
    stories: [
      { title: "People and representation", body: "Expert Staff of HRD at HIMSI and Yudisium I at PEWIRA BLM UNAIR." },
      { title: "Learning with communities", body: "PIC Education for BBK 6 Purwoharjo." },
      { title: "Teams behind the scenes", body: "Field coordination, liaison, and sponsorship across student programs and committees." },
    ],
    chapter: {
      headline: "Beyond Individual Work.",
      supporting: ["Team coordination.", "Student representation."],
      cards: [
        { id: "himsi", caption: "HIMSI — HRD", role: "HRD Expert Staff", description: "Supported member development and training programs.",
          image: { src: upgradingPhoto, alt: "Award photo from an Upgrading 2.0 event", contextual: true } },
        { id: "pointer", caption: "POINTER 2025", role: "Field Coordinator I", description: "Coordinated staff assignments, schedules, and program execution.",
          image: { src: groupPhoto, alt: "Large group photograph from the organizational archive", contextual: true } },
        { id: "blm", caption: "BLM FST — PEWIRA", role: "Student Representation", description: "Represented student interests through legislative activities and received the Yudisium I award.",
          image: { src: teamPortrait, alt: "Group portrait from the organizational archive", contextual: true } },
      ],
    },
  },
];

export const EXPERIENCE_ROLES = [
  {
    index: "01",
    role: "Administration Staff Intern",
    org: "PT Perkebunan Nusantara 1 Regional 5",
    division: "Crops and Processing Techniques Division",
    period: "September 2026 – present",
  },
  {
    index: "02",
    role: "Freelance Website Developer",
    org: "RumahDeveloper IDN",
    period: "August 2025 – present",
  },
  {
    index: "03",
    role: "IT & Digitalization Staff Intern",
    org: "CV Sidomulyo Motor · Tenggarong",
    period: "March 2024 – June 2024",
  },
];

export const ORGANIZATIONS = [
  "Expert Staff of HRD — HIMSI",
  "Yudisium I — PEWIRA BLM UNAIR",
  "PIC Education — BBK 6 Purwoharjo",
  "Field Coordinator I — POINTER 2025",
  "Liaison Officer — LKMM-TD FST 2025",
  "Sponsorship Staff — INFEST 8.0",
];

export const INTERESTS = [
  "Technology",
  "Design",
  "Data",
  "Games & RPG",
  "Football",
  "Pop culture",
  "Random knowledge",
  "Retro comics",
  "Cats",
];

export const CORE_AREAS = [
  "Data analytics and dashboards",
  "Application and website development",
  "Business systems and process digitalization",
  "Software documentation",
];

export const CV_QUICK_FACTS = [
  { label: "DEGREE", value: "B.Sc. Information Systems · UNAIR" },
  { label: "HONORS", value: "Cum Laude · GPA 3.61 / 4.00" },
  { label: "DELIVERY", value: "10+ Freelance Projects · 5+ Certifications" },
  { label: "LANGUAGES", value: "ID · EN · JV · AR" },
] as const;

export const CV_ATTRIBUTES = [
  { label: "Engineering", value: 0.92 },
  { label: "Systems", value: 0.9 },
  { label: "Data", value: 0.88 },
  { label: "Leadership", value: 0.86 },
  { label: "Product", value: 0.84 },
] as const;

export type SkillCategory = "tech" | "soft";
export type SoftIconKey = "leadership" | "analysis" | "liaison" | "storytelling" | "documentation" | "problem" | "phaser";

export type SkillNode = {
  id: string;
  label: string;
  category: SkillCategory;
  branch: string;
  tier: "I" | "II" | "III";
  col: number; // 1..7 grid coordinate
  row: number; // 1..5 grid coordinate
  iconSrc?: string;
  softIcon?: SoftIconKey;
  summary: string;
  appliedIn: string;
};

// 15 Tech Stack nodes (matching all Icons8 logos + Phaser) + 6 CV Soft Skill nodes
// arranged in a 7x5 Clair Obscur diamond constellation.
export const SKILL_TREE_NODES: SkillNode[] = [
  // Row 1 — Crown specializations
  {
    id: "nextjs",
    label: "Next.js",
    category: "tech",
    branch: "Frontend · Full Stack",
    tier: "III",
    col: 2,
    row: 1,
    iconSrc: "/images/tech/nextjs.png",
    summary: "App Router architecture, SSR/SSG pipelines, and high-craft interactive web applications.",
    appliedIn: "CSR Dashboard · Personal Portfolio",
  },
  {
    id: "react",
    label: "React",
    category: "tech",
    branch: "Frontend · UI Architecture",
    tier: "III",
    col: 4,
    row: 1,
    iconSrc: "/images/tech/react.png",
    summary: "Component-driven interfaces, interactive dashboards, and state-rich educational modules.",
    appliedIn: "Eduquake · ATL Assessment System",
  },
  {
    id: "leadership",
    label: "Leadership",
    category: "soft",
    branch: "Soft Skill · Organizations",
    tier: "III",
    col: 6,
    row: 1,
    softIcon: "leadership",
    summary: "Progressed from staff to coordinating field teams, member development, and legislative student representation.",
    appliedIn: "HIMSI HRD · PEWIRA BLM UNAIR · POINTER 2025",
  },

  // Row 2 — Upper framework & analytical tier
  {
    id: "vue",
    label: "Vue",
    category: "tech",
    branch: "Frontend · Web",
    tier: "II",
    col: 1,
    row: 2,
    iconSrc: "/images/tech/vue.png",
    summary: "Reactive modular UI development for structured internal operational dashboards.",
    appliedIn: "DFARM Dashboard",
  },
  {
    id: "nuxt",
    label: "Nuxt",
    category: "tech",
    branch: "Frontend · Meta Framework",
    tier: "II",
    col: 2,
    row: 2,
    iconSrc: "/images/tech/nuxt.png",
    summary: "Structured Vue application architecture for fast-loading operational views and internal tooling.",
    appliedIn: "DFARM Dashboard",
  },
  {
    id: "typescript",
    label: "TypeScript",
    category: "tech",
    branch: "Core Language · Type Safety",
    tier: "III",
    col: 3,
    row: 2,
    iconSrc: "/images/tech/typescript.png",
    summary: "End-to-end typed models and maintainable codebases across React, Next.js, Vue/Nuxt, and Phaser.",
    appliedIn: "Eduquake · ATL Assessment · DFARM Dashboard",
  },
  {
    id: "django",
    label: "Django",
    category: "tech",
    branch: "Backend · Python Framework",
    tier: "III",
    col: 5,
    row: 2,
    iconSrc: "/images/tech/django.png",
    summary: "Robust REST backends, data pipelines, and weighted assessment engines backed by relational SQL.",
    appliedIn: "ATL Assessment System · CSR Dashboard",
  },
  {
    id: "analysis",
    label: "System Analysis",
    category: "soft",
    branch: "Soft Skill · Information Systems",
    tier: "III",
    col: 6,
    row: 2,
    softIcon: "analysis",
    summary: "Translating qualitative business rules, inventory records, and academic curricula into structured digital systems.",
    appliedIn: "UNAIR Thesis (Fuzzy AHP) · CV Sidomulyo Motor · PTPN I",
  },
  {
    id: "liaison",
    label: "Cross-Team Liaison",
    category: "soft",
    branch: "Soft Skill · Coordination",
    tier: "II",
    col: 7,
    row: 2,
    softIcon: "liaison",
    summary: "Bridging stakeholders, sponsors, schools, and technical teams across 20+ committees and client deliveries.",
    appliedIn: "LKMM-TD FST 2025 · BBK 6 Purwoharjo · INFEST 8.0",
  },

  // Row 3 — Core engineering & soft-skill trunk
  {
    id: "flutter",
    label: "Flutter",
    category: "tech",
    branch: "Mobile · Cross-Platform",
    tier: "II",
    col: 1,
    row: 3,
    iconSrc: "/images/tech/flutter.png",
    summary: "Cross-platform mobile apps with map discovery, image galleries, favorites, and record management.",
    appliedIn: "PETAK_GOV Public Service App",
  },
  {
    id: "firebase",
    label: "Firebase",
    category: "tech",
    branch: "Backend · Cloud & Auth",
    tier: "II",
    col: 2,
    row: 3,
    iconSrc: "/images/tech/firebase.png",
    summary: "Real-time cloud persistence, storage uploads, and serverless backend workflows for mobile products.",
    appliedIn: "PETAK_GOV Public Service App",
  },
  {
    id: "javascript",
    label: "JavaScript",
    category: "tech",
    branch: "Core Language · Web",
    tier: "III",
    col: 3,
    row: 3,
    iconSrc: "/images/tech/javascript.png",
    summary: "Interactive client workflows, scheduling interfaces, and dynamic browser experiences.",
    appliedIn: "Awan Topan Course System · Web Delivery",
  },
  {
    id: "python",
    label: "Python",
    category: "tech",
    branch: "Core Language · Data & Backend",
    tier: "III",
    col: 4,
    row: 3,
    iconSrc: "/images/tech/python.png",
    summary: "Analytical computation, Fuzzy AHP scoring logic, backend services, and administrative data workflows.",
    appliedIn: "Awan Topan Course · ATL Assessment · CSR Dashboard",
  },
  {
    id: "laravel",
    label: "Laravel",
    category: "tech",
    branch: "Backend · PHP Framework",
    tier: "III",
    col: 5,
    row: 3,
    iconSrc: "/images/tech/laravel.png",
    summary: "Structured MVC web systems, curriculum mapping matrices, and reliable database-backed portals.",
    appliedIn: "SIKOBESI / EDUHIGH · Freelance Systems",
  },
  {
    id: "storytelling",
    label: "Data Storytelling",
    category: "soft",
    branch: "Soft Skill · Analytics",
    tier: "II",
    col: 6,
    row: 3,
    softIcon: "storytelling",
    summary: "Turning raw operational metrics, budgets, and student records into clear management dashboards.",
    appliedIn: "PT Kilang Pertamina CSR · PTPN I Regional 5",
  },
  {
    id: "documentation",
    label: "Documentation",
    category: "soft",
    branch: "Soft Skill · Engineering Craft",
    tier: "II",
    col: 7,
    row: 3,
    softIcon: "documentation",
    summary: "Clear technical specifications, database schemas, and handover guides for sustainable client maintenance.",
    appliedIn: "RumahDeveloper IDN · Academic & Client Projects",
  },

  // Row 4 — Foundation engines & databases
  {
    id: "phaser",
    label: "Phaser",
    category: "tech",
    branch: "Interactive · Game Engine",
    tier: "II",
    col: 3,
    row: 4,
    softIcon: "phaser",
    summary: "2D interactive educational minigames and disaster-preparedness simulation mechanics.",
    appliedIn: "Eduquake · SIGAB SMPN 1 Gamping",
  },
  {
    id: "mysql",
    label: "MySQL",
    category: "tech",
    branch: "Database · Relational SQL",
    tier: "III",
    col: 4,
    row: 4,
    iconSrc: "/images/tech/mysql.png",
    summary: "Normalized schema design, transactional enrollment/payment ledgers, and reporting queries.",
    appliedIn: "Awan Topan · CSR Dashboard · SIKOBESI",
  },
  {
    id: "php",
    label: "PHP",
    category: "tech",
    branch: "Core Language · Server",
    tier: "II",
    col: 5,
    row: 4,
    iconSrc: "/images/tech/php.png",
    summary: "Server-side web engineering powering academic matrices and client production websites.",
    appliedIn: "SIKOBESI / EDUHIGH · RumahDeveloper IDN",
  },
  {
    id: "problem",
    label: "Problem Solving",
    category: "soft",
    branch: "Soft Skill · Generalist Mindset",
    tier: "III",
    col: 6,
    row: 4,
    softIcon: "problem",
    summary: "Connecting technical architecture with real field constraints across 10+ freelance and internship deliverables.",
    appliedIn: "10+ Freelance Projects · Best Graduate MAN 2 Nganjuk",
  },

  // Row 5 — Data root
  {
    id: "mariadb",
    label: "MariaDB",
    category: "tech",
    branch: "Database · Relational SQL",
    tier: "II",
    col: 4,
    row: 5,
    iconSrc: "/images/tech/mariadb.png",
    summary: "Structured relational persistence for weighted student competency analytics and IB-PYP records.",
    appliedIn: "ATL Assessment System",
  },
];

export const SKILL_TREE_EDGES: Array<[string, string]> = [
  // Frontend branch
  ["vue", "nuxt"],
  ["nuxt", "nextjs"],
  ["nuxt", "typescript"],
  ["nextjs", "typescript"],
  ["typescript", "react"],
  ["typescript", "javascript"],
  ["flutter", "firebase"],
  ["firebase", "javascript"],
  ["javascript", "phaser"],
  // Core trunk
  ["javascript", "python"],
  ["react", "python"],
  ["python", "django"],
  ["python", "laravel"],
  ["python", "mysql"],
  ["mysql", "mariadb"],
  ["laravel", "php"],
  ["php", "mysql"],
  // Soft skills & leadership branch
  ["django", "analysis"],
  ["laravel", "storytelling"],
  ["analysis", "leadership"],
  ["analysis", "liaison"],
  ["analysis", "storytelling"],
  ["storytelling", "documentation"],
  ["storytelling", "problem"],
  ["liaison", "documentation"],
];
