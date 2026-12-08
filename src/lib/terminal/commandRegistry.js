import { personalInfo, stack, projects } from "../../data/data.js";
import {
  VFS_DIRS,
  findProjectBySlug,
  getProjectSlugs,
  listDirectory,
  readFileContent,
  resolvePath,
  slugifyProject,
} from "./virtualFilesystem.js";

function buildNeofetchData() {
  const stackSummary = [
    ...stack.Frontend.slice(0, 3),
    ...stack.Backend_DB.slice(0, 2),
    ...stack.Languages.slice(0, 2),
  ].join(", ");

  return {
    type: "neofetch",
    ascii: [
      "      /\\",
      "     /  \\",
      "    / /\\ \\",
      "   / ____ \\",
      "  /_/    \\_\\",
    ],
    fields: [
      { key: "User", val: personalInfo.name },
      { key: "OS", val: "PORTFOLIO.OS — Arch-inspired" },
      { key: "Env", val: "Browser-based Linux simulation" },
      { key: "Role", val: personalInfo.title },
      { key: "Stack", val: stackSummary },
      { key: "Projects", val: `${projects.length} shipped (${projects.map((p) => p.title).join(", ")})` },
      { key: "Status", val: personalInfo.status },
      { key: "Shell", val: "Portfolio Shell (psh)" },
    ],
  };
}

/**
 * Structured allowlisted command definitions.
 * Designed to be extensible without modifying Terminal rendering components.
 */
export const COMMAND_DEFINITIONS = [
  {
    name: "help",
    description: "Display available public commands",
    aliases: ["?"],
    usage: "help",
    execute: () => ({
      lines: [
        { kind: "heading", text: "PORTFOLIO.OS — Available Commands" },
        ...COMMAND_DEFINITIONS.map((cmd) => ({
          kind: "kv",
          key: cmd.usage || cmd.name,
          val: cmd.description,
        })),
      ],
    }),
  },
  {
    name: "whoami",
    description: "Display developer profile",
    aliases: [],
    usage: "whoami",
    execute: () => ({
      lines: [
        { kind: "accent", text: `${personalInfo.name} — ${personalInfo.title}` },
        { kind: "text", text: `${personalInfo.role} · ${personalInfo.location}` },
        { kind: "muted", text: `Status: ${personalInfo.status}` },
        { kind: "text", text: personalInfo.bioLead },
      ],
    }),
  },
  {
    name: "neofetch",
    description: "Display system & portfolio summary",
    aliases: ["fastfetch"],
    usage: "neofetch",
    execute: () => ({
      blocks: [buildNeofetchData()],
    }),
  },
  {
    name: "pwd",
    description: "Display current virtual directory",
    aliases: [],
    usage: "pwd",
    execute: (_args, ctx) => ({
      lines: [{ kind: "text", text: ctx.cwd }],
    }),
  },
  {
    name: "ls",
    description: "List virtual files and directories",
    aliases: [],
    usage: "ls [projects|certifications]",
    getArgSuggestions: (_args, ctx) => {
      const entry = VFS_DIRS[ctx.cwd];
      return entry ? entry.dirs : [];
    },
    execute: (args, ctx) => {
      const target = args[0];
      const res = listDirectory(ctx.cwd, target);
      if (res.error) {
        return { lines: [{ kind: "error", text: res.error }] };
      }

      if (res.path === "~/projects" && !target) {
        return {
          lines: [
            { kind: "heading", text: `Projects (${projects.length}):` },
            ...projects.map((p) => ({
              kind: "kv",
              key: slugifyProject(p.title),
              val: `${p.subtitle} (${p.year})`,
            })),
          ],
        };
      }

      if (target === "projects") {
        return {
          lines: [
            { kind: "heading", text: `Projects (${projects.length}):` },
            ...projects.map((p) => ({
              kind: "kv",
              key: slugifyProject(p.title),
              val: `${p.subtitle} — run \`open ${slugifyProject(p.title)}\``,
            })),
          ],
        };
      }

      const dirItems = res.dirs.map((d) => `${d}/`);
      const all = [...dirItems, ...res.files];
      return {
        lines: [{ kind: "text", text: all.join("   ") }],
      };
    },
  },
  {
    name: "cd",
    description: "Change virtual directory",
    aliases: [],
    usage: "cd <projects|certifications|..|~>",
    getArgSuggestions: (_args, ctx) => {
      const entry = VFS_DIRS[ctx.cwd];
      const base = ctx.cwd === "~" ? [] : ["..", "~"];
      return [...base, ...(entry ? entry.dirs : [])];
    },
    execute: (args, ctx) => {
      const target = args[0] || "~";
      const next = resolvePath(ctx.cwd, target);
      if (!next) {
        return {
          lines: [{ kind: "error", text: `cd: ${target}: No such directory` }],
        };
      }
      ctx.setCwd(next);
      return {
        lines: [{ kind: "muted", text: `Directory changed to ${next}` }],
      };
    },
  },
  {
    name: "cat",
    description: "Read a virtual portfolio file",
    aliases: [],
    usage: "cat <file>",
    getArgSuggestions: (_args, ctx) => {
      const entry = VFS_DIRS[ctx.cwd];
      return entry ? entry.files : [];
    },
    execute: (args, ctx) => {
      const fileArg = args[0];
      const res = readFileContent(ctx.cwd, fileArg);
      if (res.error) {
        return { lines: [{ kind: "error", text: res.error }] };
      }
      return {
        lines: res.content.split("\n").map((line) => ({
          kind: line.startsWith("#") ? "heading" : "text",
          text: line || " ",
        })),
      };
    },
  },
  {
    name: "about",
    description: "Display developer biography (alias for cat about.md)",
    aliases: [],
    usage: "about",
    execute: (_args, ctx) => {
      const res = readFileContent("~", "about.md");
      return {
        lines: (res.content || "").split("\n").map((line) => ({
          kind: line.startsWith("#") ? "heading" : "text",
          text: line || " ",
        })),
      };
    },
  },
  {
    name: "open",
    description: "Open a portfolio project preview modal",
    aliases: [],
    usage: "open <project-name>",
    getArgSuggestions: () => getProjectSlugs(),
    execute: (args, ctx) => {
      const query = args.join(" ").trim();
      if (!query) {
        return {
          lines: [
            { kind: "error", text: "open: missing project name." },
            { kind: "muted", text: `Available: ${getProjectSlugs().join(", ")}` },
          ],
        };
      }

      const match = findProjectBySlug(query);
      if (!match) {
        return {
          lines: [
            { kind: "error", text: `Project '${query}' not found.` },
            { kind: "muted", text: `Available: ${getProjectSlugs().join(", ")}` },
          ],
        };
      }

      ctx.openProject?.(match);
      return {
        lines: [
          { kind: "accent", text: `Opening ${match.title} — ${match.subtitle}...` },
        ],
      };
    },
  },
  {
    name: "resume",
    description: "Open the interactive Resume viewer",
    aliases: [],
    usage: "resume",
    execute: (_args, ctx) => {
      ctx.openResume?.();
      return {
        lines: [{ kind: "accent", text: "Opening Resume modal..." }],
      };
    },
  },
  {
    name: "contact",
    description: "Navigate to the Contact section",
    aliases: [],
    usage: "contact",
    execute: (_args, ctx) => {
      ctx.navigateTo?.("#contact");
      return {
        lines: [{ kind: "accent", text: "Scrolling to #contact..." }],
      };
    },
  },
  {
    name: "theme",
    description: "Switch portfolio color theme",
    aliases: [],
    usage: "theme <light|dark|system>",
    getArgSuggestions: () => ["dark", "light", "system"],
    execute: (args, ctx) => {
      const mode = (args[0] || "").toLowerCase();
      if (mode !== "light" && mode !== "dark" && mode !== "system") {
        return {
          lines: [
            { kind: "error", text: "Usage: theme <light|dark|system>" },
          ],
        };
      }
      ctx.setThemePreference?.(mode);
      return {
        lines: [{ kind: "accent", text: `Theme preference set to '${mode}'.` }],
      };
    },
  },
  {
    name: "history",
    description: "Display previous terminal commands",
    aliases: [],
    usage: "history",
    execute: (_args, ctx) => {
      if (!ctx.history || ctx.history.length === 0) {
        return { lines: [{ kind: "muted", text: "No commands in history yet." }] };
      }
      return {
        lines: ctx.history.map((cmd, idx) => ({
          kind: "kv",
          key: String(idx + 1).padStart(2, " "),
          val: cmd,
        })),
      };
    },
  },
  {
    name: "clear",
    description: "Clear visible terminal output",
    aliases: ["cls"],
    usage: "clear",
    execute: () => ({ clear: true }),
  },
  {
    name: "reboot",
    description: "Restart the simulated laptop boot sequence",
    aliases: [],
    usage: "reboot",
    execute: (_args, ctx) => {
      ctx.reboot?.();
      return { clear: true };
    },
  },
  {
    name: "exit",
    description: "Exit terminal focus or expanded mode",
    aliases: ["quit"],
    usage: "exit",
    execute: (_args, ctx) => {
      ctx.exitTerminal?.();
      return {
        lines: [{ kind: "muted", text: "Session detached." }],
      };
    },
  },
];

// Fast lookup map including aliases
const COMMAND_MAP = new Map();
COMMAND_DEFINITIONS.forEach((def) => {
  COMMAND_MAP.set(def.name, def);
  def.aliases?.forEach((alias) => COMMAND_MAP.set(alias, def));
});

export function getCommandDefinition(name) {
  if (!name) return null;
  return COMMAND_MAP.get(name.toLowerCase()) || null;
}

export function getAllCommandNames() {
  const names = [];
  COMMAND_DEFINITIONS.forEach((def) => {
    names.push(def.name);
    def.aliases?.forEach((a) => names.push(a));
  });
  return names;
}

export function getNeofetchOutputBlock() {
  return buildNeofetchData();
}
