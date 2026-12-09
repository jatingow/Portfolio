import { experience, projects, personalInfo } from "./data";

const ossExperience = experience.find((item) => item.id === "01");
const eduExperience = experience.find((item) => item.id === "02");

const watchItProject = projects.find((p) => p.title === "WatchIt");
const stitchProject = projects.find((p) => p.title === "Stitch");
const todoProject = projects.find((p) => p.title === "To-Do List");

/**
 * Branch definitions for the Git-inspired Journey graph.
 * - `main`: Started developing in 2023 & learned full-stack development
 * - `education`: B.E. Computer Science & Engineering at SRM Institute of Science & Technology
 * - `open-source`: Open-source contributions starting in 2024
 */
export const journeyBranches = [
  {
    id: "main",
    label: "main",
    title: "Full-Stack Development (2023 — Present)",
    category: "main",
    lane: 0,
    colorVar: "--branch-main-blue",
    fallbackColor: "#2e8bff",
    startYear: 2023,
    endYear: 2026,
    forkFrom: null,
  },
  {
    id: "education",
    label: "engineering",
    title: "SRM Institute of Science & Technology",
    category: "education",
    lane: 1,
    colorVar: "--branch-engineering-red",
    fallbackColor: "#ff2e3b",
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
    colorVar: "--branch-oss-green",
    fallbackColor: "#2ee66b",
    startYear: 2024,
    endYear: 2026,
    forkFrom: { branchId: "main", yRatio: 0.44 },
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
    title: "Started Full-Stack Development (2023)",
    role: "Full-Stack Development Journey",
    organization: personalInfo.location,
    duration: "2023 — Present",
    type: "Main Timeline",
    summary:
      "Started developing in 2023 and learned full-stack development, building modern web applications from frontend interfaces to backend APIs.",
    description: personalInfo.bioDetails[0],
    responsibilities: [
      "Learned full-stack development with React, Next.js, JavaScript (ES6+), Python, and backend systems",
      "Focused on clean architecture, responsive UI systems, and core web performance",
    ],
    achievements: [personalInfo.bioDetails[1]],
    technologies: ["React", "Next.js", "JavaScript (ES6+)", "Python", "HTML5 & Modern CSS", "Git"],
    links: [{ label: "GitHub Profile", href: "https://github.com/jatingow" }],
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
    organization: "SRM Institute of Science & Technology",
    duration: eduExperience.period,
    type: "Engineering Degree",
    summary:
      "Pursued Computer Science & Engineering at SRM Institute of Science & Technology, building a strong foundation in core systems and theory.",
    description:
      "Learned foundational computer science concepts including Data Structures & Algorithms (DSA), Operating Systems (OS), Computer Networks, Discrete Mathematics, Database Management Systems (DBMS), Artificial Intelligence (AI), Machine Learning, and Artificial Neural Networks.",
    achievements: [
      "Data Structures & Algorithms (DSA) and algorithmic complexity analysis",
      "Operating Systems (OS): process concurrency, memory management, and file systems",
      "Computer Networks, Discrete Mathematics, and Database Management Systems (DBMS)",
      "Artificial Intelligence (AI), Machine Learning, and Artificial Neural Networks",
    ],
    technologies: [
      "C",
      "C++",
      "Python",
      "Java",
      "TensorFlow",
      "NumPy",
      "scikit-learn",
      "PyTorch",
      "Jupyter",
      "FastAPI",
      "Flask",
    ],
    links: [],
  },
  {
    id: "main-web-systems-2024",
    branchId: "main",
    category: "main",
    year: "2024",
    dateLabel: "2024",
    yRatio: 0.48,
    title: "Shipped WatchIt & To-Do List",
    role: "Full-Stack & Frontend Projects",
    organization: "Main Timeline · Self-Built",
    duration: "2024",
    type: "Full-Stack Build",
    summary:
      "Applied full-stack development skills to build WatchIt (Python Flask + Google Gemini AI + TMDB) and a client-side To-Do List app.",
    description:
      "Combined Python Flask, Google Gemini AI, and TMDB streaming APIs in WatchIt, alongside a zero-telemetry neo-brutalist To-Do List web app with LocalStorage persistence.",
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
    id: "edu-subject-projects",
    branchId: "education",
    category: "education",
    year: "2023 — Present",
    dateLabel: "2023 — Present",
    yRatio: 0.62,
    title: "Engineering Subject & Coursework Builds",
    role: "Subject & Lab Implementations",
    organization: "SRM Institute of Science & Technology",
    duration: "2023 — Present",
    type: "Subject Coursework",
    summary:
      "Coursework and lab implementations built for university engineering subjects at SRM Institute of Science & Technology.",
    description:
      "Applied core concepts across DSA, Operating Systems, Computer Networks, Discrete Mathematics, DBMS, AI, Machine Learning, and Artificial Neural Networks through structured lab and subject builds.",
    achievements: [
      "Implemented DSA, OS, networking, and AI/ML concepts using C, C++, Python, and Java",
      "Designed relational schemas and queries for DBMS coursework",
    ],
    technologies: [
      "C",
      "C++",
      "Python",
      "Java",
      "TensorFlow",
      "NumPy",
      "scikit-learn",
      "PyTorch",
      "Jupyter",
      "FastAPI",
      "Flask",
    ],
    links: [],
  },
  {
    id: "oss-contributor-2024",
    branchId: "open-source",
    category: "open-source",
    year: "2024",
    dateLabel: "2024 — Present",
    yRatio: 0.72,
    title: ossExperience.role,
    role: ossExperience.role,
    organization: ossExperience.org,
    duration: ossExperience.period,
    type: ossExperience.type,
    showLedger: true,
    summary:
      "Contributing bug fixes, performance improvements, and developer documentation across modern web repositories.",
    description: ossExperience.desc,
    responsibilities: [
      "Collaborating with international maintainers through asynchronous Git workflows and code reviews",
      "Resolving UI and state management edge cases across React codebases",
    ],
    achievements: ossExperience.highlights,
    technologies: ossExperience.tags,
    links: [{ label: "GitHub Contributions", href: "https://github.com/jatingow" }],
  },
  {
    id: "main-privacy-systems-2025",
    branchId: "main",
    category: "main",
    year: "2025",
    dateLabel: "2025 — Present",
    yRatio: 0.88,
    title: "Shipped Stitch (Next.js PDF Utility)",
    role: "Full-Stack & Privacy-First Tooling",
    organization: "Main Timeline · Self-Built",
    duration: "2025 — Present",
    type: "Full-Stack Build",
    summary:
      "Built Stitch, a privacy-first client-side image-to-PDF builder using Next.js, React, and Canvas API.",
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
  { id: "main", label: "Main (Full-Stack)" },
  { id: "education", label: "Engineering" },
  { id: "open-source", label: "Open Source" },
  { id: "professional", label: "Professional Experience" },
];

export const timelineMarkers = [
  { label: "2023", yRatio: 0.12 },
  { label: "2024", yRatio: 0.48 },
  { label: "2025", yRatio: 0.84 },
  { label: "Present", yRatio: 0.96 },
];

/**
 * Verified Open-Source Contribution Ledger.
 * Add verified PRs / commits here without changing any UI code.
 */
export const openSourceContributions = [];
