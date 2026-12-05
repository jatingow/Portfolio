import { experience, projects, personalInfo } from "./data";

const ossExperience = experience.find((item) => item.id === "01");
const eduExperience = experience.find((item) => item.id === "02");

const watchItProject = projects.find((p) => p.title === "WatchIt");
const stitchProject = projects.find((p) => p.title === "Stitch");
const todoProject = projects.find((p) => p.title === "To-Do List");

/**
 * Branch definitions for the Git-inspired Journey graph.
 * `lane` determines horizontal track index (0 = main, 1 = education, 2 = open-source, etc.)
 * `startYear` and `endYear` control where the branch forks from `main` and where it ends.
 */
export const journeyBranches = [
  {
    id: "main",
    label: "main",
    title: "Overall Development",
    category: "all",
    lane: 0,
    colorVar: "--accent-cyan",
    fallbackColor: "#38bdf8",
    startYear: 2023,
    endYear: 2026,
    forkFrom: null,
  },
  {
    id: "education",
    label: "education",
    title: "Computer Science & Engineering",
    category: "education",
    lane: 1,
    colorVar: "--accent-purple",
    fallbackColor: "#818cf8",
    startYear: 2023,
    endYear: 2026,
    forkFrom: { branchId: "main", yRatio: 0.14 },
  },
  {
    id: "open-source",
    label: "open-source",
    title: "Open Source Contributions",
    category: "open-source",
    lane: 2,
    colorVar: "--accent-emerald",
    fallbackColor: "#10b981",
    startYear: 2024,
    endYear: 2026,
    forkFrom: { branchId: "main", yRatio: 0.45 },
  },
];

/**
 * Chronological milestones (commit nodes) mapped onto their respective branches.
 * `yRatio` (0..1) positions the commit along the vertical timeline so overlapping
 * experiences appear in parallel rather than sequentially.
 */
export const journeyCommits = [
  {
    id: "main-foundations",
    branchId: "main",
    category: "main",
    year: "2023",
    dateLabel: "2023",
    yRatio: 0.12,
    title: "Started Software Engineering Journey",
    role: "Full-Stack Developer & CS Student",
    organization: personalInfo.location,
    duration: "2023 — Present (~3 Years)",
    type: "Core Track",
    summary: personalInfo.bioLead,
    description: personalInfo.bioDetails[0],
    responsibilities: [
      "Built foundational fluency in JavaScript (ES6+), Python, C++, and modern web standards",
      "Focused on clean architecture, responsive UI systems, and core web performance",
    ],
    achievements: [
      personalInfo.bioDetails[1],
    ],
    technologies: ["JavaScript (ES6+)", "Python", "C++", "HTML5 & Modern CSS", "Git"],
    links: [
      { label: "GitHub Profile", href: "https://github.com/jatingow" },
    ],
  },
  {
    id: "edu-cs-degree",
    branchId: "education",
    category: "education",
    year: "2023",
    dateLabel: "2023 — Present",
    yRatio: 0.28,
    title: eduExperience.role,
    role: eduExperience.role,
    organization: eduExperience.org,
    duration: eduExperience.period,
    type: eduExperience.type,
    summary: "Undergraduate Computer Science & Engineering degree running in parallel with practical full-stack engineering.",
    description: eduExperience.desc,
    responsibilities: [
      "Translating core computer science theory into production-oriented software projects",
      "Solving algorithmic and systems-level problems in C++ and Java",
    ],
    achievements: eduExperience.highlights,
    technologies: eduExperience.tags,
    links: [],
  },
  {
    id: "main-web-systems-2024",
    branchId: "main",
    category: "main",
    year: "2024",
    dateLabel: "2024",
    yRatio: 0.5,
    title: "Shipped WatchIt & To-Do List",
    role: "Full-Stack & Frontend Builder",
    organization: "Independent Projects",
    duration: "2024",
    type: "Product Engineering",
    summary: "Designed and shipped full-stack AI movie discovery and client-side productivity tooling.",
    description:
      "Combined Python Flask, Google Gemini AI, and TMDB streaming APIs in WatchIt, alongside a zero-telemetry neo-brutalist task manager built with vanilla JavaScript and LocalStorage.",
    responsibilities: [
      "Architected Flask + JavaScript recommendation flows powered by Google Gemini AI and TMDB API",
      "Built client-side state persistence and interactive progress tracking with zero telemetry",
    ],
    achievements: [
      watchItProject ? `WatchIt: ${watchItProject.metrics}` : null,
      todoProject ? `To-Do List: ${todoProject.metrics}` : null,
    ].filter(Boolean),
    technologies: ["Flask", "JavaScript", "Google Gemini AI", "TMDB API", "LocalStorage", "CSS3"],
    links: [
      watchItProject && { label: "WatchIt GitHub", href: watchItProject.github },
      watchItProject && { label: "WatchIt Live", href: watchItProject.live },
      todoProject && { label: "To-Do List GitHub", href: todoProject.github },
    ].filter(Boolean),
  },
  {
    id: "oss-contributor-2024",
    branchId: "open-source",
    category: "open-source",
    year: "2024",
    dateLabel: "2024 — Present",
    yRatio: 0.68,
    title: ossExperience.role,
    role: ossExperience.role,
    organization: ossExperience.org,
    duration: ossExperience.period,
    type: ossExperience.type,
    showLedger: true,
    summary: "Contributing bug fixes, performance improvements, and developer documentation across modern web repositories.",
    description: ossExperience.desc,
    responsibilities: [
      "Collaborating with international maintainers through asynchronous Git workflows and code reviews",
      "Resolving UI and state management edge cases across React codebases",
    ],
    achievements: ossExperience.highlights,
    technologies: ossExperience.tags,
    links: [
      { label: "GitHub Contributions", href: "https://github.com/jatingow" },
    ],
  },
  {
    id: "main-privacy-systems-2025",
    branchId: "main",
    category: "main",
    year: "2025",
    dateLabel: "2025 — Present",
    yRatio: 0.88,
    title: "Next.js & Privacy-First Tooling (Stitch)",
    role: "Full-Stack Developer",
    organization: "Independent Engineering",
    duration: "2025 — Present",
    type: "Modern Web Architecture",
    summary: "Building high-speed, client-first web utilities and interactive React/Next.js applications.",
    description: stitchProject
      ? stitchProject.desc
      : "Building modern Next.js and React applications focused on speed, privacy, and clean UX.",
    responsibilities: [
      "Engineered 100% in-browser image-to-PDF compilation using Next.js, React, jsPDF, and Canvas API",
      "Maintained zero server uploads and zero telemetry for complete user privacy",
    ],
    achievements: [
      stitchProject ? `Stitch: ${stitchProject.metrics}` : null,
    ].filter(Boolean),
    technologies: stitchProject ? stitchProject.tags : ["Next.js", "React", "TypeScript"],
    links: [
      stitchProject && { label: "Stitch GitHub", href: stitchProject.github },
      stitchProject && { label: "Stitch Live", href: stitchProject.live },
    ].filter(Boolean),
  },
];

export const journeyFilters = [
  { id: "all", label: "All" },
  { id: "education", label: "Education" },
  { id: "open-source", label: "Open Source" },
  { id: "professional", label: "Professional Experience" },
];

export const timelineMarkers = [
  { label: "2023", yRatio: 0.12 },
  { label: "2024", yRatio: 0.5 },
  { label: "2025", yRatio: 0.8 },
  { label: "Present", yRatio: 0.96 },
];

/**
 * Verified Open-Source Contribution Ledger.
 * Add verified PRs / commits here without changing any UI code.
 *
 * Schema per entry:
 * {
 *   id: string,
 *   repo: string,               // e.g. "owner/repo"
 *   title: string,              // PR or commit title
 *   type: "bugfix" | "feature" | "docs" | "refactor",
 *   date: string,               // e.g. "2024-11"
 *   status: "merged" | "open" | "committed",
 *   summary: string,
 *   url: string,                // Direct GitHub PR/commit URL
 *   diffStats?: { additions: number, deletions: number },
 *   context?: {
 *     problem?: string,
 *     approach?: string,
 *     changes?: string,
 *     impact?: string,
 *   },
 *   diff?: Array<{ type: "add" | "del" | "ctx", line: string }>,
 * }
 */
export const openSourceContributions = [];
