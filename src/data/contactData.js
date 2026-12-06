import { contactLinks } from "./data";

const emailEntry = contactLinks.find((c) => c.label === "Email");
const githubEntry = contactLinks.find((c) => c.label === "GitHub");
const linkedinEntry = contactLinks.find((c) => c.label === "LinkedIn");

/**
 * Editorial Contact directory configuration.
 * Official brand logos are served locally from public/logos/.
 */
export const contactConfig = {
  headline: {
    line1: "Great things begin",
    line2Lead: "when we ",
    line2Accent: "connect.",
  },
  email: {
    id: "email",
    // group: "Write",
    title: "Email",
    address: emailEntry?.handle || "jatinofficial1305@gmail.com",
    href: emailEntry?.href || "mailto:jatinofficial1305@gmail.com",
    cursorColor: "var(--accent-cyan)",
    accentColor: "var(--accent-cyan)",
  },
  github: {
    id: "github",
    // group: "Follow",
    title: "GitHub",
    handle: "@jatingow",
    href: githubEntry?.href || "https://github.com/jatingow",
    logo: "/logos/github.jpeg",
    cursorColor: "var(--tx)",
    logoCursorColor: "#39D353",
    accentColor: "var(--tx)",
  },
  linkedin: {
    id: "linkedin",
    title: "LinkedIn",
    handle: linkedinEntry?.handle?.replace("linkedin.com/", "") || "in/jatin",
    href: linkedinEntry?.href || "https:www.linkedin.com/in/jatin-kumar-02388b349",
    logo: "/logos/LI-Logo.png",
    cursorColor: "#0A66C2",
    accentColor: "#0A66C2",
  },
};
