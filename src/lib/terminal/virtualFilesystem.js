import {
  personalInfo,
  stack,
  experience,
  projects,
  certifications,
  contactLinks,
} from "../../data/data.js";

/**
 * Normalize a project title to a CLI-friendly slug (e.g. "To-Do List" -> "to-do-list").
 */
export function slugifyProject(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolve a user-supplied project query against actual portfolio projects.
 */
export function findProjectBySlug(query) {
  if (!query) return null;
  const normalized = query.toLowerCase().trim();
  return (
    projects.find((p) => {
      const slug = slugifyProject(p.title);
      const compact = slug.replace(/-/g, "");
      return (
        slug === normalized ||
        compact === normalized.replace(/-/g, "") ||
        p.title.toLowerCase() === normalized ||
        slug.startsWith(normalized)
      );
    }) || null
  );
}

/**
 * Browser-only virtual filesystem backed by portfolio data.
 * Never touches real OS files, server files, or environment secrets.
 */
const projectFiles = {};
projects.forEach((proj) => {
  const slug = slugifyProject(proj.title);
  projectFiles[`${slug}.md`] = [
    `# ${proj.title} — ${proj.subtitle}`,
    `Type: ${proj.type} (${proj.year})`,
    `Stack: ${proj.tags.join(", ")}`,
    `Metrics: ${proj.metrics}`,
    "",
    proj.desc,
    "",
    `GitHub: ${proj.github}`,
    `Live: ${proj.live}`,
    `Tip: Run \`open ${slug}\` to launch the live preview modal.`,
  ].join("\n");
});

const certificationFiles = {};
certifications.forEach((cert) => {
  const slug = slugifyProject(cert.name);
  certificationFiles[`${slug}.md`] = [
    `# ${cert.name}`,
    `Issuer: ${cert.org} (${cert.year})`,
    `Badge: ${cert.badge}`,
    "",
    cert.desc,
  ].join("\n");
});

const ROOT_FILES = {
  "about.md": [
    `# ${personalInfo.name} — ${personalInfo.title}`,
    `Location: ${personalInfo.location}`,
    `Status: ${personalInfo.status}`,
    "",
    personalInfo.bioLead,
    ...personalInfo.bioDetails,
  ].join("\n"),

  "skills.json": JSON.stringify(stack, null, 2),

  "experience.md": experience
    .map(
      (item) =>
        `## ${item.role} (${item.period})\n${item.org} · ${item.type}\n${item.desc}\n` +
        item.highlights.map((h) => `  - ${h}`).join("\n")
    )
    .join("\n\n"),

  "contact.md": [
    "# Contact Channels",
    ...contactLinks.map((c) => `${c.label}: ${c.handle}`),
    "",
    "Tip: Run `contact` to scroll directly to the Contact section.",
  ].join("\n"),

  "resume.pdf": [
    `[Binary PDF Document: ${personalInfo.name} — Resume]`,
    "Run `resume` to open the interactive Resume viewer.",
  ].join("\n"),
};

export const VFS_DIRS = {
  "~": {
    dirs: ["projects", "certifications"],
    files: Object.keys(ROOT_FILES),
  },
  "~/projects": {
    dirs: [],
    files: Object.keys(projectFiles),
  },
  "~/certifications": {
    dirs: [],
    files: Object.keys(certificationFiles),
  },
};

export function resolvePath(cwd, target) {
  if (!target || target === "~" || target === "/") return "~";
  const clean = target.replace(/\/+$/, "");

  if (clean === "..") {
    return "~";
  }
  if (clean === ".") {
    return cwd;
  }
  if (clean.startsWith("~/")) {
    return VFS_DIRS[clean] ? clean : null;
  }
  if (cwd === "~") {
    const candidate = `~/${clean}`;
    return VFS_DIRS[candidate] ? candidate : null;
  }
  return null;
}

export function listDirectory(cwd, targetArg) {
  const dirPath = targetArg ? resolvePath(cwd, targetArg) : cwd;
  if (!dirPath || !VFS_DIRS[dirPath]) {
    return { error: `ls: cannot access '${targetArg}': No such directory` };
  }
  const entry = VFS_DIRS[dirPath];
  return {
    path: dirPath,
    dirs: entry.dirs,
    files: entry.files,
  };
}

export function readFileContent(cwd, fileArg) {
  if (!fileArg) {
    return { error: "cat: missing file operand" };
  }

  let targetDir = cwd;
  let fileName = fileArg;

  if (fileArg.startsWith("~/")) {
    const parts = fileArg.slice(2).split("/");
    if (parts.length === 2) {
      targetDir = `~/${parts[0]}`;
      fileName = parts[1];
    } else if (parts.length === 1) {
      targetDir = "~";
      fileName = parts[0];
    }
  } else if (fileArg.includes("/")) {
    const parts = fileArg.split("/");
    if (parts.length === 2 && cwd === "~") {
      targetDir = `~/${parts[0]}`;
      fileName = parts[1];
    }
  }

  if (targetDir === "~" && ROOT_FILES[fileName]) {
    return { content: ROOT_FILES[fileName] };
  }
  if (targetDir === "~/projects" && projectFiles[fileName]) {
    return { content: projectFiles[fileName] };
  }
  if (targetDir === "~/certifications" && certificationFiles[fileName]) {
    return { content: certificationFiles[fileName] };
  }

  return { error: `cat: ${fileArg}: No such file in ${cwd}` };
}

export function getRootFileNames() {
  return Object.keys(ROOT_FILES);
}

export function getProjectSlugs() {
  return projects.map((p) => slugifyProject(p.title));
}
