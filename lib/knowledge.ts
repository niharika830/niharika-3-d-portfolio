import { education, jobs, languages, profile, projects, skillGroups, type L, type Lang } from "@/content/site";

/**
 * The site's content cut into sections. The AI chat gets them as documents to
 * cite, and the knowledge index on the page shows the same list.
 */
export type Section = {
  id: string;
  /** Where on the page this lives, e.g. "projects". */
  anchor: string;
  source: L;
  label: L;
  /** Short first-person answer for the built-in search, used when the AI is off. */
  say: L;
  /** The facts, one per citable passage. English, since the model translates. */
  facts: string[];
  /** Extra words that should find this section. */
  tags: string;
};

export const sections: Section[] = [
  {
    id: "about",
    anchor: "about",
    source: { en: "About", de: "Über mich" },
    label: { en: "What I build", de: "Was ich baue" },
    say: profile.summary,
    facts: [
      `${profile.name} is an ${profile.title} based in ${profile.location.en}.`,
      profile.summary.en,
      "She works end to end: retrieval and LLM pipelines, APIs, interfaces and deployment.",
    ],
    tags: "build make do genai full-stack engineer who baust machst wer",
  },
  ...projects.map((project) => ({
    id: `project-${project.slug}`,
    anchor: "projects",
    source: { en: "Project", de: "Projekt" },
    label: { en: project.title, de: project.title },
    say: {
      en: `${project.title}: ${project.description.en} Built with ${project.technologies.replaceAll(" · ", ", ")}. ${project.result.en}.`,
      de: `${project.title}: ${project.description.de} Gebaut mit ${project.technologies.replaceAll(" · ", ", ")}. ${project.result.de}.`,
    },
    facts: [
      `${project.title}: ${project.description.en} ${project.context.en}. Technologies: ${project.technologies.replaceAll(" · ", ", ")}. Result: ${project.result.en}.`,
      ...project.bullets.map((bullet) => bullet.en),
    ],
    tags: `project projects built impact result projekt projekte ergebnis wirkung ${/thesis/i.test(project.context.en) ? "thesis master masters masterarbeit" : ""}`,
  })),
  ...jobs.map((job) => ({
    id: `job-${job.id}`,
    anchor: "work",
    source: { en: "Work", de: "Arbeit" },
    label: { en: job.company, de: job.company },
    say: {
      en: `At ${job.company} (${job.date.replace(" — ", "–")}) I worked as ${job.role.en}. ${job.description.en}`,
      de: `${job.company} (${job.date.replace(" — ", "–")}), ${job.role.de}: ${job.description.de}`,
    },
    facts: [
      `${job.role.en} at ${job.company}, ${job.place.en}, ${job.date.replace(" — ", " to ")}.`,
      ...job.bullets.map((bullet) => bullet.en),
    ],
    tags: "worked work job experience company role career gearbeitet arbeit erfahrung firma stelle",
  })),
  {
    id: "skills",
    anchor: "skills",
    source: { en: "Toolkit", de: "Toolkit" },
    label: { en: "Skills & tools", de: "Skills & Tools" },
    say: {
      en: `My core stack: ${skillGroups.slice(1, 4).flatMap((group) => group.items.slice(0, 5)).join(", ")}.`,
      de: `Mein Kernstack: ${skillGroups.slice(1, 4).flatMap((group) => group.items.slice(0, 5)).join(", ")}.`,
    },
    facts: skillGroups.map((group) => `${group.name.en}: ${group.items.join(", ")}.`),
    tags: "stack tools toolkit skills tech technologies werkzeuge kenntnisse",
  },
  {
    id: "education",
    anchor: "education",
    source: { en: "Studies", de: "Studium" },
    label: { en: "Education", de: "Ausbildung" },
    say: {
      en: `${education[0].degree.en} at ${education[0].school}, after a ${education[1].degree.en} from ${education[1].school}.`,
      de: `${education[0].degree.de} an der ${education[0].school}, davor ${education[1].degree.de} an der ${education[1].school}.`,
    },
    facts: education.flatMap((entry) => [
      `${entry.degree.en}, ${entry.school}, ${entry.cvDate.en}.`,
      ...entry.bullets.map((bullet) => bullet.en),
    ]),
    tags: "study studied education degree university msc btech studium studiert abschluss universität",
  },
  {
    id: "contact",
    anchor: "contact",
    source: { en: "Contact", de: "Kontakt" },
    label: { en: "Hiring facts", de: "Fakten fürs Hiring" },
    say: {
      en: `${profile.availability.en}, with an ${profile.permit.en}. ${profile.location.en}. ${languages.map((entry) => `${entry.name.en} ${entry.level.en}`).join(", ")}. Write to ${profile.email}.`,
      de: `${profile.availability.de}, mit ${profile.permit.de}. ${profile.location.de}. ${languages.map((entry) => `${entry.name.de} ${entry.level.de}`).join(", ")}. Schreib an ${profile.email}.`,
    },
    facts: [
      `Availability: ${profile.availability.en}. Work permit: ${profile.permit.en}. Location: ${profile.location.en}.`,
      `Languages: ${languages.map((entry) => `${entry.name.en} ${entry.level.en}`).join("; ")}.`,
      `Contact: ${profile.email}, ${profile.linkedin}, ${profile.github}.`,
    ],
    tags: "contact email hire reach available mail languages german english permit relocate kontakt verfügbar sprachen deutsch englisch arbeitserlaubnis umzug",
  },
];

const STOP = new Set(
  "a an and are as at be by can do does for from have how i in is it me my of on or so tell the to was what where which who why with you your about did any der die das und ist im mit von für ein eine was wo wie hast du dein deine deinen mir über zu".split(" "),
);

const SYNONYMS: Record<string, string[]> = {
  impact: ["result", "faster", "minutes", "reduced", "grade"],
  wirkung: ["ergebnis", "result", "reduced"],
  worked: ["work", "job", "experience", "company"],
  gearbeitet: ["arbeit", "erfahrung", "work"],
  thesis: ["master", "graph", "gen-eamlytics"],
  hire: ["contact", "available"],
  ai: ["llm", "rag", "genai"],
  ki: ["llm", "rag", "genai"],
  agents: ["agentic", "multi-agent", "langgraph"],
  agenten: ["agentic", "multi-agent", "langgraph"],
};

/** Words that say little about the topic when a more specific word is there too. */
const GENERIC = new Set(
  "worked work working project projects projekt projekte built build shipped used strongest best gearbeitet arbeitest arbeit gebaut genutzt stärkstes bestes schon".split(" "),
);

export function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^\p{L}\p{N}+-]+/u)
    .filter((word) => word.length > 1 && !STOP.has(word));
}

const termsOf = new Map(
  sections.map((section) => [
    section.id,
    {
      strong: new Set(tokenize(`${section.label.en} ${section.label.de} ${section.tags}`)),
      weak: new Set(tokenize(`${section.say.en} ${section.say.de} ${section.facts.join(" ")}`)),
    },
  ]),
);

function known(word: string) {
  return word in SYNONYMS || [...termsOf.values()].some(({ strong, weak }) => strong.has(word) || weak.has(word));
}

/** Words that appear in few sections say more about which one is meant. */
function rarity(word: string) {
  let count = 0;
  for (const { strong, weak } of termsOf.values()) if (strong.has(word) || weak.has(word)) count++;
  return count ? Math.log(1 + sections.length / count) : 1;
}

/** Keyword search over the sections. Runs in the browser. */
export function searchSections(query: string) {
  // "RAG-Projekt" should also match on "rag".
  const words = [...new Set(tokenize(query).flatMap((word) => (known(word) ? [word] : tokenize(word.replace(/-/g, " ")))))];
  return sections
    .map((section) => {
      const { strong, weak } = termsOf.get(section.id)!;
      const match = (word: string) => (strong.has(word) ? 1 : weak.has(word) ? 0.7 : 0);
      let hits = 0;
      let best = 0;
      for (const word of words) {
        const weight = rarity(word) * (GENERIC.has(word) ? 0.25 : 1);
        best += weight;
        hits += weight * Math.max(match(word), ...(SYNONYMS[word] ?? []).map((other) => match(other) * 0.6));
      }
      return { section, score: best ? Math.min(0.99, hits / best) : 0 };
    })
    .sort((a, b) => b.score - a.score);
}

/** The built-in answer: the best matching section in its own words, or an honest "I don't know". */
export function localAnswer(query: string, lang: Lang): { text: string; section?: Section }[] {
  const hits = searchSections(query).filter((hit) => hit.score >= 0.25).slice(0, 2);
  if (!hits.length) {
    return [
      {
        text:
          lang === "de"
            ? "Dazu finde ich hier nichts Belegbares, also erfinde ich auch nichts. Frag mich nach Projekten, Erfahrung, Skills oder Ausbildung."
            : "I couldn’t find grounded context for that, so I won’t make something up. Try my projects, experience, toolkit or education.",
      },
    ];
  }
  return hits.map(({ section }, index) => ({ text: (index ? " " : "") + section.say[lang], section }));
}

