/**
 * Every fact shown in Product Worlds lives here. Wording comes from the existing portfolio;
 * nothing is measured or claimed that the source did not already say.
 *
 * To show a real screenshot or recording instead of the concept interface, put the file in
 * /public/images/products/ and add, for example:
 *   media: { type: "image", src: "/images/products/curion.webp", alt: "Curion AI interview screen" }
 *   media: { type: "video", src: "/images/products/field-sales.mp4", alt: "Field Sales AI demo" }
 */

export type Product = {
  id: "curion" | "field" | "urban" | "acs" | "lifelink";
  name: string;
  classification: string;
  line: string;
  description: string;
  roleLabel: string;
  role: string;
  capabilities: string[];
  stack: string[];
  href?: string;
  accent: string;
  media?: { type: "image" | "video"; src: string; alt: string };
};

export const PRODUCTS: Product[] = [
  {
    id: "curion",
    name: "Curion AI",
    classification: "Flagship product",
    line: "Interview preparation that answers back.",
    description:
      "An AI-powered career intelligence and interview preparation platform combining mock interviews, answer evaluation, company intelligence and personalized preparation workflows.",
    roleLabel: "My role",
    role: "Founder & Product Architect",
    capabilities: ["Mock interviews", "Answer evaluation", "Company intelligence", "Personalized preparation"],
    stack: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Groq", "RAG"],
    href: "https://curionai.in",
    accent: "#b07cff",
  },
  {
    id: "field",
    name: "Field Sales AI",
    classification: "Voice intelligence in use",
    line: "The sales visit, captured by voice.",
    description:
      "An AI-powered field sales intelligence platform built around voice capture, transcription, sales insights and offline-first workflows. Tested and currently used in four companies.",
    roleLabel: "My role",
    role: "Product Leader and Project Lead",
    capabilities: ["Voice capture", "Transcription", "Sales insights", "Offline-first workflows"],
    stack: ["Node.js", "TypeScript", "PostgreSQL", "Redis", "React Native", "Whisper"],
    href: "https://fieldsalesai.in",
    accent: "#7f9dff",
  },
  {
    id: "urban",
    name: "The Urban Pick",
    classification: "E-commerce venture",
    line: "A storefront with its own character.",
    description: "A custom storefront experience integrated with Shopify commerce infrastructure.",
    roleLabel: "What it is",
    role: "E-commerce venture",
    capabilities: ["Custom storefront", "Shopify commerce"],
    stack: ["Next.js", "React", "TypeScript", "Shopify", "Supabase"],
    href: "https://theurbanpick.in",
    accent: "#e6bd8f",
  },
  {
    id: "acs",
    name: "ACS",
    classification: "Academic Communication System",
    line: "One connected campus.",
    description:
      "A communication system connecting institutions, teachers, students and parents through attendance, automated communication and approval workflows.",
    roleLabel: "My role",
    role: "Builder",
    capabilities: ["Attendance", "Automated communication", "Approval workflows", "Announcements"],
    stack: ["React", "Node.js", "MongoDB"],
    accent: "#72d6c9",
  },
  {
    id: "lifelink",
    name: "LifeLink",
    classification: "Emergency response",
    line: "Coordination when minutes matter.",
    description: "An AI-powered emergency response and ambulance coordination platform.",
    roleLabel: "My role",
    role: "Builder",
    capabilities: ["Emergency response", "Ambulance coordination", "Location intelligence"],
    stack: ["Flask", "SQLite", "Leaflet"],
    accent: "#ff6f9f",
  },
];
