import { certifications } from "./data";

const msCert = certifications.find((c) => c.org === "Microsoft");
const dlCert = certifications.find((c) => c.org === "DeepLearning.AI");
const oracleCert = certifications.find((c) => c.org === "Oracle");

/**
 * Extended Credential Deck data model.
 * Add real certificate image/PDF paths, verification URLs, and public credential IDs
 * here when available. Missing assets intentionally remain null so the UI displays
 * an honest document placeholder instead of a fabricated certificate.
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
    verificationUrl: null,
    publicCredentialId: null,
    accentColor: "#00A4EF",
    gradient: "linear-gradient(90deg, #65CCFF 0%, #0078D4 100%)",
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
    skills: [
      "AI Strategy",
      "Data Pipelines",
      "ML Life Cycles",
    ],
    thumbnail: "/certs/AI For Everyone.pdf",
    highResAsset: "/certs/AI For Everyone.pdf",
    downloadUrl: "/certs/AI For Everyone.pdf",
    verificationUrl: null,
    publicCredentialId: null,
    accentColor: "#36B5AE",
    gradient: "linear-gradient(90deg, #70E0D4 0%, #249C97 100%)",
    cursorColor: "#36B5AE",
  },
  {
    id: oracleCert?.id || "03",
    title: oracleCert?.name || "OCI Certified AI Associate",
    issuer: "Oracle",
    issuerLogo: "/logos/oracle.svg",
    issueDate: oracleCert?.year || "2025",
    expirationDate: null,
    description:
      oracleCert?.desc ||
      "Generative AI, large language models, computer vision, and Oracle Cloud AI infrastructure.",
    skills: [
      "Generative AI",
      "Large Language Models",
      "Computer Vision",
      "Oracle Cloud AI",
    ],
    thumbnail: "/certs/Orac;e Cloud Certificate.pdf",
    highResAsset: "/certs/Orac;e Cloud Certificate.pdf",
    downloadUrl: "/certs/Orac;e Cloud Certificate.pdf",
    verificationUrl: null,
    publicCredentialId: null,
    accentColor: "#C74634",
    gradient: "linear-gradient(90deg, #F07863 0%, #C74634 100%)",
    cursorColor: "#C74634",
  },
];
