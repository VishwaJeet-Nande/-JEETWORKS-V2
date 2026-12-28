/**
 * Every credential in the vault. Order here is the order on screen.
 *
 * To add one, add an object to ARCHIVE above the Claude Academy entry (which stays last).
 * Numbers, totals and the progress indicator update by themselves. Leave out any field you
 * don't have: nothing is filled in for you, and no verification link is shown without `verify`.
 */

export type Certificate = {
  preview: string; // small image used on the page
  full: string; // large image used in the viewer
  original: string; // the file as issued
  width: number;
  height: number;
};

export type Credential = {
  id: string;
  issuer: string;
  title: string;
  kind: string; // what this actually is, stated plainly
  date: string;
  summary?: string;
  facts?: [label: string, value: string][];
  verify?: string;
  certificate?: Certificate;
};

const file = (name: string, width: number, height: number, full: "jpg" | "webp", original: "jpg" | "pdf" = "jpg"): Certificate => ({
  preview: `/credentials/${name}-preview.webp`,
  full: `/credentials/${name}.${full}`,
  original: `/credentials/${name}.${original}`,
  width,
  height,
});

export const FEATURED: Credential[] = [
  {
    id: "harvard-cs50-ai",
    issuer: "Harvard University",
    title: "CS50’s Introduction to Artificial Intelligence with Python",
    kind: "CS50 Certificate",
    date: "2026",
    summary: "Completed with twelve projects.",
    facts: [["Projects completed", "12"]],
    // as printed on the certificate, embedded in the PDF and encoded in its QR code
    verify: "https://cs50.harvard.edu/certificates/53511d56-758b-4558-8daf-82e357f549aa",
    certificate: file("harvard-cs50-ai", 2200, 1700, "webp", "pdf"),
  },
  {
    id: "microsoft-foundry-agents",
    issuer: "Microsoft",
    title: "Get started developing agents in Microsoft Foundry",
    kind: "Microsoft Applied Skills",
    date: "December 8, 2026",
    facts: [["Credential ID", "55A6EFBA853387C8"]],
    certificate: file("microsoft-foundry-agents", 1600, 994, "jpg"),
  },
  {
    id: "udemy-decoding-devops",
    issuer: "Udemy",
    title: "Decoding DevOps – From Basics to Advanced Projects with AI",
    kind: "Certificate of completion",
    date: "December 9, 2026",
    facts: [
      ["Instructor", "Imran Teli"],
      ["Duration", "64 total hours"],
      ["Certificate ID", "UC-e1c3e281-17f0-4f25-b108-57e7dc5e84c5"],
    ],
    verify: "https://ude.my/UC-e1c3e281-17f0-4f25-b108-57e7dc5e84c5", // printed on the certificate
    certificate: file("udemy-decoding-devops", 1600, 1190, "jpg"),
  },
  {
    id: "geeksforgeeks-campus-mantri",
    issuer: "GeeksforGeeks",
    title: "Campus Mantri Recognition Certificate",
    kind: "Recognition for contribution",
    date: "Six-month tenure",
    summary:
      "Awarded for outstanding contribution to GeeksforGeeks through the Campus Mantri program. This recognises contribution; it is not a technical course.",
    facts: [
      ["Represented", "Bharati Vidyapeeth Deemed University Pune"],
      ["Campus Mantri ID", "jeetworktps3"],
    ],
    certificate: file("geeksforgeeks-campus-mantri", 1600, 1198, "jpg"),
  },
];

export const ARCHIVE: Credential[] = [
  {
    id: "cisco-python-essentials-1",
    issuer: "Cisco Networking Academy",
    title: "Python Essentials 1",
    kind: "Statement of Achievement",
    date: "December 14, 2026",
    summary: "Provided by Cisco Networking Academy in collaboration with OpenEDG Python Institute.",
    verify: "https://www.credly.com/badges/98aa343f-83d4-40e6-b5ce-a64eb8cb4301", // from the certificate's QR code
    certificate: file("cisco-python-essentials-1", 2200, 1700, "webp", "pdf"),
  },
  {
    id: "muj-hackx",
    issuer: "MUJ HackX 4.0",
    title: "Qualified in Round 2",
    kind: "Hackathon milestone",
    date: "2026",
    facts: [["Team", "Inovexia"]],
  },
  {
    id: "inovexia-founder",
    issuer: "Inovexia AI Technologies",
    title: "Founder & Product Architect",
    kind: "Role",
    date: "2025 to present",
  },
  // keep last
  {
    id: "claude-code-in-action",
    issuer: "Claude Academy",
    title: "Claude Code in Action",
    kind: "Course completion badge",
    date: "December 9, 2026",
    certificate: file("claude-code-in-action", 1076, 731, "jpg"),
  },
];

export const ALL: Credential[] = [...FEATURED, ...ARCHIVE];
export const numberOf = (id: string) => String(ALL.findIndex((c) => c.id === id) + 1).padStart(2, "0");
