import { withBasePath } from "@/lib/utils";

export type EmblemVariant = "circle" | "octagon" | "shield" | "chamfered";
export type StickerShape = "oval" | "plaque";

export type ProjectEmblemConfig = {
  logoSrc?: string;
  variant: EmblemVariant;
  stickerShape: StickerShape;
  shortLabel: string;
  enamelColor?: string;
  rotation?: number;
  fallbackLabel: string;
};

export type Project = {
  slug: string;
  title: string;
  problem: string;
  contribution: string;
  outcome: string;
  client?: string;
  category?: string;
  role?: string;
  year?: string;
  technologies?: string[];
  description?: string[];
  image?: string;
  stickerSrc: string;
  href?: string;
  repository?: string;
  emblem: ProjectEmblemConfig;
};

const rawProjects: Project[] = [
  {
    slug: "eduquake",
    title: "Eduquake",
    problem: "Students needed an accessible way to practise earthquake safety beyond reading response materials.",
    contribution: "Built nine reusable learning modules, minigames, and an earthquake simulation with Phaser for the SIGAB program.",
    outcome: "Delivered reusable interactive learning sessions that balance educational accuracy with hands-on safety practice.",
    client: "SIGAB · SMPN 1 Gamping, Yogyakarta",
    category: "Disaster preparedness / Education",
    description: [
      "Eduquake was developed for the SIGAB disaster preparedness program at SMPN 1 Gamping, Yogyakarta. It turns earthquake response materials into interactive learning, giving students a way to practise safety procedures through nine reusable modules, minigames, and an earthquake simulation built with Phaser.",
      "The project focused on balancing educational accuracy with accessible gameplay. Combining guided activities with hands-on simulation helped make the learning sessions more engaging while keeping the material reusable for future sessions.",
    ],
    technologies: ["React", "Phaser", "TypeScript"],
    image: "/images/projects/eduquake.png",
    stickerSrc: "/images/project-stickers/eduquake.png",
    emblem: {
      logoSrc: "/images/logos/eduquake.png",
      variant: "octagon",
      stickerShape: "oval",
      shortLabel: "Eduquake",
      enamelColor: "#243b2a",
      rotation: -5,
      fallbackLabel: "EQ",
    },
  },
  {
    slug: "awan-topan-course-system",
    title: "Awan Topan Course System",
    problem: "Course enrollment, payments, schedules, and attendance needed a shared administrative workflow.",
    contribution: "Developed a full-stack system that brings course operations, recurring schedules, fees, and payment statuses together.",
    outcome: "Used to organize daily operations and keep administrative records more accurate and easier to monitor.",
    client: "Awan Topan Course · Mlilir, Nganjuk",
    category: "Course operations / Full stack",
    description: [
      "Developed for Awan Topan Course in Mlilir, Nganjuk, this full-stack system replaces the existing process with a centralized workflow for academic enrollment, payments, class schedules, teaching records, and attendance.",
      "The system handles recurring schedules, different class fees, and payment statuses. It is now used to organize daily operations and keep administrative records more accurate and easier to monitor.",
    ],
    technologies: ["JavaScript", "MySQL", "Python"],
    image: "/images/projects/awan-topan-course-system.png",
    stickerSrc: "/images/project-stickers/awan-topan.png",
    emblem: {
      logoSrc: "/images/logos/atcourse.png",
      variant: "shield",
      stickerShape: "plaque",
      shortLabel: "Awan Topan",
      enamelColor: "#482125",
      rotation: -4,
      fallbackLabel: "AT",
    },
  },
  {
    slug: "atl-assessment-system",
    title: "ATL Assessment System",
    problem: "Teachers needed to translate qualitative curriculum assessments into consistent, understandable results.",
    contribution: "Developed two assessment models using Fuzzy AHP, with analytics and reports based on real IB-PYP curriculum data.",
    outcome: "Produces weighted analytics and reports designed to make each student’s strengths and development priorities clearer to teachers.",
    client: "Cita Hati Christian School · Surabaya",
    category: "Bachelor thesis / Student assessment",
    description: [
      "Developed as my bachelor thesis with real curriculum data from Cita Hati Christian School in Surabaya, this system helps IB-PYP teachers assess students’ Approaches to Learning competencies. It uses two assessment models and applies Fuzzy AHP to translate qualitative judgments into weighted results.",
      "The main challenge was translating curriculum criteria into reliable calculations. The resulting analytics and reports are designed to make each student’s strengths and development priorities clearer to teachers.",
    ],
    technologies: ["React", "Django", "MariaDB", "TypeScript"],
    image: "/images/projects/atl-assessment-system.png",
    stickerSrc: "/images/project-stickers/atl-assessment.png",
    emblem: {
      logoSrc: "/images/logos/atl.png",
      variant: "circle",
      stickerShape: "plaque",
      shortLabel: "ATL Assessment",
      enamelColor: "#1d363c",
      rotation: -3.5,
      fallbackLabel: "ATL",
    },
  },
  {
    slug: "csr-dashboard",
    title: "CSR Dashboard",
    problem: "CSR reporting required a clearer view of program progress, budgets, documents, and outcomes.",
    contribution: "Built a centralized monitoring dashboard during freelance work at RumahDeveloper for PT Kilang Pertamina Internasional.",
    outcome: "Organizes activity progress, budgets, sector distribution, documents, and evaluation into one view for faster reporting and oversight.",
    client: "PT Kilang Pertamina Internasional",
    category: "CSR / Data dashboard",
    role: "Freelance website developer · RumahDeveloper",
    description: [
      "Built during my freelance website developer work at RumahDeveloper for PT Kilang Pertamina Internasional, this dashboard centralizes CSR program monitoring in one interface. It brings activity progress, budgets, sector distribution, documents, and outcome evaluation together for review.",
      "The main challenge was making complex operational data easier to understand and report. The dashboard organizes these details into a practical view to support faster reporting and clearer management oversight.",
    ],
    technologies: ["Django", "Next.js", "MySQL"],
    image: "/images/projects/csr-dashboard.png",
    stickerSrc: "/images/project-stickers/csr-dashboard.png",
    emblem: {
      logoSrc: "/images/logos/csr.png",
      variant: "chamfered",
      stickerShape: "plaque",
      shortLabel: "CSR Dashboard",
      enamelColor: "#1e3449",
      rotation: 5,
      fallbackLabel: "CSR",
    },
  },
  {
    slug: "petak-gov",
    title: "PETAK_GOV",
    problem: "Citizens needed a simple way to find and understand information about nearby government projects.",
    contribution: "Built a Flutter application with project listings, galleries, search, favorites, map-oriented discovery, and record management.",
    outcome: "Provides a mobile discovery and record-management flow with accessible navigation and camera or gallery image uploads.",
    client: "Universitas Airlangga",
    category: "Public service / Mobile application",
    description: [
      "PETAK_GOV is a Flutter mobile application designed to make information about government projects easier for citizens to access and understand. People can explore nearby projects through listings, image galleries, search, favorites, and map-oriented discovery.",
      "The project also supports creating and managing project records, including adding images from a device camera or gallery. The design challenge was presenting varied public-project information in a simple mobile flow with clear, accessible navigation.",
    ],
    technologies: ["Flutter", "Firebase"],
    image: "/images/projects/petak-gov.png",
    stickerSrc: "/images/project-stickers/petak-gov.png",
    emblem: {
      logoSrc: "/images/logos/petakgov.png",
      variant: "octagon",
      stickerShape: "oval",
      shortLabel: "PETAK GOV",
      enamelColor: "#243d2d",
      rotation: -4,
      fallbackLabel: "PG",
    },
  },
  {
    slug: "sikobesi-eduhigh",
    title: "SIKOBESI / EDUHIGH",
    problem: "Course competencies and program learning outcomes needed a clear curriculum-mapping view.",
    contribution: "Built a Laravel and MySQL web application with a matrix showing how competencies relate to program outcomes.",
    outcome: "Presents course competencies alongside program learning outcomes in a checkbox matrix for clear curriculum mapping.",
    client: "Universitas Airlangga",
    category: "Web application",
    description: [
      "SIKOBESI / EDUHIGH is a web application built with Laravel and MySQL. The portfolio image shows a curriculum-mapping screen that lists course competencies alongside program learning outcomes.",
      "Rows and columns present how course content relates to wider program outcomes, while checkboxes show which outcomes are mapped to each competency.",
    ],
    technologies: ["Laravel", "PHP", "MySQL"],
    image: "/images/projects/sikobesi-eduhigh.png",
    stickerSrc: "/images/project-stickers/sikobesi.png",
    emblem: {
      logoSrc: "/images/logos/sikobesi.png",
      variant: "shield",
      stickerShape: "plaque",
      shortLabel: "SIKOBESI",
      enamelColor: "#362d43",
      rotation: -5,
      fallbackLabel: "SI",
    },
  },
  {
    slug: "dfarm-dashboard",
    title: "DFARM Dashboard",
    problem: "The Divisi Tanaman dan Teknik Pengolahan needs an internal view of operational information.",
    contribution: "Developed an internal operational dashboard for the Divisi Tanaman dan Teknik Pengolahan.",
    outcome: "This portfolio preview uses illustrative data; it does not represent live operations or measured results.",
    category: "Internal operations / Dashboard",
    client: "Divisi Tanaman dan Teknik Pengolahan",
    description: [
      "DFARM is an internal operational dashboard for the Divisi Tanaman dan Teknik Pengolahan.",
      "The public visual is a mock dashboard with fictional units and sample values. Internal records, source identifiers, and operational data are not included."
    ],
    technologies: ["Vue", "Nuxt", "TypeScript"],
    image: "/images/projects/dfarm-dashboard.png",
    stickerSrc: "/images/project-stickers/dfarm.png",
    emblem: {
      logoSrc: "/images/logos/dfarm.png",
      variant: "chamfered",
      stickerShape: "oval",
      shortLabel: "DFARM",
      enamelColor: "#1c3831",
      rotation: 4.5,
      fallbackLabel: "DF",
    },
  },
];

export const projects: Project[] = rawProjects.map((project) => ({
  ...project,
  image: project.image ? withBasePath(project.image) : undefined,
  stickerSrc: withBasePath(project.stickerSrc),
  emblem: {
    ...project.emblem,
    logoSrc: project.emblem.logoSrc ? withBasePath(project.emblem.logoSrc) : undefined,
  },
}));
