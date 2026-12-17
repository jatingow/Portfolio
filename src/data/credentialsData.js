import { certifications } from "./data";

const msCert = certifications.find((c) => c.org === "Microsoft");
const dlCert = certifications.find((c) => c.org === "DeepLearning.AI");
const oracleCert = certifications.find((c) => c.org === "Oracle");

/**
 * Extended Credential Directory data model.
 * Accent gradients are derived from each credential's official logo palette.
 */
export const credentialsDeck = [
  {
    id: msCert?.id || "01",
    title: msCert?.name || "Foundations of AI and Machine Learning",
    issuer: "Microsoft",
    issuerLogo: "/logos/microsoft.svg",
    issueDate: msCert?.year || "2026",
    expirationDate: null,
    description:
      msCert?.desc ||
      "Foundational machine learning models, neural networks, ethics, and cloud AI architecture.",
    skills: [
      "Machine Learning",
      "Neural Networks",
      "AI Ethics",
      "Cloud AI Architecture",
    ],
    thumbnail: "/certs/Foundations of AI and ML by MIcrosoft.pdf",
    highResAsset: "/certs/Foundations of AI and ML by MIcrosoft.pdf",
    downloadUrl: "/certs/Foundations of AI and ML by MIcrosoft.pdf",
    verificationUrl: "https://coursera.org/share/73f68a29cade24f4a087862bb03b9a16",
    publicCredentialId: null,
    accentColor: "#00A4EF",
    gradient:
      "linear-gradient(90deg, #F25022 0%, #7FBA00 33%, #00A4EF 66%, #FFB900 100%)",
    cursorColor: "#00A4EF",
  },
  {
    id: dlCert?.id || "02",
    title: dlCert?.name || "AI For Everyone",
    issuer: "DeepLearning.AI",
    issuerLogo: "/logos/deeplearningai.svg",
    issueDate: dlCert?.year || "2026",
    expirationDate: null,
    description:
      dlCert?.desc ||
      "Strategic implementation of AI technologies, data pipelines, and machine learning life cycles.",
    skills: ["AI Strategy", "Data Pipelines", "ML Life Cycles"],
    thumbnail: "/certs/AI For Everyone.pdf",
    highResAsset: "/certs/AI For Everyone.pdf",
    downloadUrl: "/certs/AI For Everyone.pdf",
    verificationUrl: "https://coursera.org/share/4f5a1147daa15084bc8db58044de4a5f",
    publicCredentialId: null,
    accentColor: "#F65B66",
    gradient: "linear-gradient(90deg, #FF858E 0%, #F65B66 55%, #D93845 100%)",
    cursorColor: "#F65B66",
  },
  {
    id: "04",
    title: "Introduction to Generative AI for Development",
    issuer: "Course Certificate",
    issuerLogo: "/logos/deeplearningai.svg",
    issueDate: null,
    expirationDate: null,
    description: "",
    skills: [],
    thumbnail: "/certs/Gen AI for development.pdf",
    highResAsset: "/certs/Gen AI for development.pdf",
    downloadUrl: "/certs/Gen AI for development.pdf",
    verificationUrl: "https://coursera.org/share/a70165e10eb490cb2e5459af62283d28",
    publicCredentialId: null,
    accentColor: "#F65B66",
    gradient: "linear-gradient(90deg, #FF858E 0%, #F65B66 55%, #D93845 100%)",
    cursorColor: "#F65B66",
  },
];
