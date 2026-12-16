/*
 * FBLA high school competitive events, 2026-27 season, copied from FBLA's official
 * "Competitive Events 2026-2027 Overview" poster. FBLA publishes a new poster every year:
 * update the Events tab of the chapter Sheet (or this list) to match it. See SHEET.md.
 *
 * Each row: career cluster, event, team size, eligible grades, event elements.
 * Elements: OT objective test · PROD production · PJA pre-judged asset · PRES presentation
 *           T topic · S speech · I interview · RP role play
 */
export const EVENTS_SEASON = "2026-27";

export type Element = "OT" | "PROD" | "PJA" | "PRES" | "T" | "S" | "I" | "RP";
export type FblaEvent = { name: string; cluster: string; team: string; grades: string; el: Element[] };

export const ELEMENTS: Record<Element, { short: string; long: string }> = {
  OT: { short: "Test", long: "Objective test" },
  PROD: { short: "Production", long: "Production test" },
  PJA: { short: "Pre-judged", long: "Pre-judged asset, submitted before the conference" },
  PRES: { short: "Presentation", long: "Presentation to judges" },
  T: { short: "Topic", long: "Set topic for the year" },
  S: { short: "Speech", long: "Speech" },
  I: { short: "Interview", long: "Interview" },
  RP: { short: "Role play", long: "Role play" },
};

const ROWS: [string, string, string, string, string][] = [
  ["Agriculture", "Agribusiness", "1", "9–12", "OT"],
  ["Arts, Entertainment & Design", "Broadcast Journalism", "1–3", "9–12", "PRES T"],
  ["Arts, Entertainment & Design", "Digital Animation", "1–3", "9–12", "PJA PRES T"],
  ["Arts, Entertainment & Design", "Digital Video Production", "1–3", "9–12", "PJA PRES T"],
  ["Arts, Entertainment & Design", "Graphic Design", "1–3", "9–12", "PRES T"],
  ["Arts, Entertainment & Design", "Journalism", "1", "9–12", "OT"],
  ["Arts, Entertainment & Design", "Public Service Announcement", "1–3", "9–12", "PRES T"],
  ["Arts, Entertainment & Design", "Visual Design", "1–3", "9–12", "PRES T"],
  ["Arts, Entertainment & Design", "Website Design", "1–3", "9–12", "PRES T"],
  ["Career Ready Practice", "Career Portfolio", "1", "9–12", "PRES"],
  ["Career Ready Practice", "Job Interview", "1", "9–12", "PJA PRES I"],
  ["Digital Technology", "Coding & Programming", "1–3", "9–12", "PRES T"],
  ["Digital Technology", "Computer Game & Simulation Programming", "1–3", "9–12", "PRES T"],
  ["Digital Technology", "Computer Problem Solving", "1", "9–12", "OT"],
  ["Digital Technology", "Cybersecurity", "1", "9–12", "OT"],
  ["Digital Technology", "Data Analysis", "1–3", "9–12", "PRES T"],
  ["Digital Technology", "Data Science & AI", "1", "9–12", "OT"],
  ["Digital Technology", "Introduction to Information Technology", "1", "9–10", "OT"],
  ["Digital Technology", "Introduction to Programming", "1–3", "9–10", "PRES T"],
  ["Digital Technology", "Management Information Systems", "1–3", "9–12", "OT PRES RP"],
  ["Digital Technology", "Mobile Application Development", "1–3", "9–12", "PRES T"],
  ["Digital Technology", "Network Design", "1–3", "9–12", "OT PRES RP"],
  ["Digital Technology", "Networking Infrastructures", "1", "9–12", "OT"],
  ["Digital Technology", "Technology Support & Services", "1", "9–12", "OT PRES RP"],
  ["Digital Technology", "Website Coding & Development", "1–3", "9–12", "PRES T"],
  ["Education", "Future Business Educator", "1", "9–12", "PJA PRES"],
  ["Financial Services", "Accounting", "1", "9–12", "OT"],
  ["Financial Services", "Advanced Accounting", "1", "9–12", "OT"],
  ["Financial Services", "Banking & Financial Systems", "1–3", "9–12", "OT PRES RP"],
  ["Financial Services", "Economics", "1", "9–12", "OT"],
  ["Financial Services", "Financial Planning", "1–3", "9–12", "PRES T"],
  ["Financial Services", "Financial Statement Analysis", "1–3", "9–12", "PRES T"],
  ["Financial Services", "Insurance & Risk Management", "1", "9–12", "OT"],
  ["Financial Services", "Personal Finance", "1", "9–12", "OT"],
  ["Financial Services", "Real Estate", "1", "9–12", "OT"],
  ["Financial Services", "Securities & Investments", "1", "9–12", "OT"],
  ["Healthcare & Human Services", "Community Service Project", "1–3", "9–12", "PJA PRES"],
  ["Healthcare & Human Services", "Healthcare Administration", "1", "9–12", "OT"],
  ["Hospitality, Events & Tourism", "Event Planning", "1–3", "9–12", "PRES"],
  ["Hospitality, Events & Tourism", "Hospitality & Event Management", "1–3", "9–12", "OT PRES RP"],
  ["Hospitality, Events & Tourism", "Sports & Entertainment Management", "1–3", "9–12", "OT PRES RP"],
  ["Management & Entrepreneurship", "Business Ethics", "1–3", "9–12", "OT PJA PRES T"],
  ["Management & Entrepreneurship", "Business Management", "1–3", "9–12", "OT PRES RP"],
  ["Management & Entrepreneurship", "Business Plan", "1–3", "9–12", "PJA PRES"],
  ["Management & Entrepreneurship", "Computer Applications", "1", "9–12", "PROD"],
  ["Management & Entrepreneurship", "Entrepreneurship", "1–3", "9–12", "OT PRES RP"],
  ["Management & Entrepreneurship", "Future Business Leader", "1", "9–12", "OT PJA PRES I"],
  ["Management & Entrepreneurship", "Human Resource Management", "1", "9–12", "OT"],
  ["Management & Entrepreneurship", "International Business", "1–3", "9–12", "OT PRES RP"],
  ["Management & Entrepreneurship", "Introduction to Business Concepts", "1", "9–10", "OT"],
  ["Management & Entrepreneurship", "Introduction to Business Procedures", "1", "9–10", "OT"],
  ["Management & Entrepreneurship", "Local Chapter Annual Business Report", "1–3", "9–12", "PJA PRES"],
  ["Management & Entrepreneurship", "Organizational Leadership", "1", "9–12", "OT"],
  ["Management & Entrepreneurship", "Project Management", "1", "9–12", "OT"],
  ["Marketing & Sales", "Advertising", "1", "9–12", "OT"],
  ["Marketing & Sales", "Business Communication", "1", "9–12", "OT"],
  ["Marketing & Sales", "Customer Service", "1", "9–12", "OT PRES RP"],
  ["Marketing & Sales", "Impromptu Speaking", "1", "9–12", "PRES S"],
  ["Marketing & Sales", "Introduction to Business Communication", "1", "9–10", "OT"],
  ["Marketing & Sales", "Introduction to Business Presentation", "1–3", "9–10", "PRES T"],
  ["Marketing & Sales", "Introduction to Marketing Concepts", "1", "9–10", "OT"],
  ["Marketing & Sales", "Introduction to Public Speaking", "1", "9–10", "PRES T S"],
  ["Marketing & Sales", "Introduction to Retail & Merchandising", "1", "9–10", "OT"],
  ["Marketing & Sales", "Introduction to Social Media Strategy", "1–3", "9–10", "PRES T"],
  ["Marketing & Sales", "Marketing", "1–3", "9–12", "OT PRES RP"],
  ["Marketing & Sales", "Public Speaking", "1", "9–12", "PRES T S"],
  ["Marketing & Sales", "Retail Management", "1", "9–12", "OT"],
  ["Marketing & Sales", "Sales Presentation", "1–3", "9–12", "PRES"],
  ["Marketing & Sales", "Social Media Strategies", "1–3", "9–12", "PRES T"],
  ["Public Service & Safety", "Business Law", "1", "9–12", "OT"],
  ["Public Service & Safety", "Introduction to Parliamentary Procedure", "1", "9–10", "OT"],
  ["Public Service & Safety", "Parliamentary Procedure", "4–5", "9–12", "OT PRES RP"],
  ["Public Service & Safety", "Public Administration & Management", "1", "9–12", "OT"],
  ["Supply Chain & Transportation", "Introduction to Supply Chain Management", "1", "9–10", "OT"],
  ["Supply Chain & Transportation", "Supply Chain Management", "1–3", "9–12", "PRES T"],
  ["FBLA", "Introduction to FBLA", "1", "9–10", "OT"],
];

export const allEvents: FblaEvent[] = ROWS.map(([cluster, name, team, grades, el]) => ({ name, cluster, team, grades, el: el.split(/\s+/).filter(Boolean) as Element[] }));

/** Replace the list (used by the Sheet sync). */
export function setEvents(list: FblaEvent[]) { allEvents.splice(0, allEvents.length, ...list); }

/* Derived views. Functions, not constants, so they see the Sheet's list once it has loaded. */
export const clusters = () => [...new Set(allEvents.map((e) => e.cluster))];
/** Events scored by people (a presentation, speech, interview or role play), i.e. what judges do. */
export const judgedEvents = () => allEvents.filter((e) => e.el.some((x) => x === "PRES" || x === "S" || x === "I" || x === "RP"));
export const teamLabel = (t: string) => (t === "1" ? "Solo" : `Team of ${t}`);
export const juniorOnly = (e: FblaEvent) => e.grades.replace(/\s/g, "") === "9–10";

/** The four ways to compete shown on the home page and used by the explorer's format filter. */
export const FORMATS = [
  { key: "test", name: "Take a test", icon: "file-check", has: (e: FblaEvent) => e.el.includes("OT") },
  { key: "present", name: "Present to judges", icon: "presentation", has: (e: FblaEvent) => e.el.includes("PRES") },
  { key: "live", name: "Role play or interview", icon: "messages-square", has: (e: FblaEvent) => e.el.includes("RP") || e.el.includes("I") },
  { key: "build", name: "Build it ahead", icon: "hammer", has: (e: FblaEvent) => e.el.includes("PJA") || e.el.includes("PROD") },
] as const;
