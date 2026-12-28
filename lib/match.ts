import { languages, skillGroups, type Lang } from "@/content/site";
import { sections, type Section } from "@/lib/knowledge";

type Entry = { name: string; words: string[] };

/** Other ways a job ad writes a skill from the CV. */
const ALIASES: Record<string, string[]> = {
  RAG: ["retrieval augmented generation", "retrieval-augmented generation", "retrieval-augmented", "rag-"],
  "Graph RAG": ["graphrag", "knowledge graph", "knowledge graphs", "wissensgraph", "wissensgraphen"],
  "Agentic AI": ["ai agents", "ai agent", "agentic", "multi-agent", "ki-agenten", "agentensysteme", "llm agents"],
  MCP: ["model context protocol"],
  "Tool Calling": ["function calling", "tool use"],
  "LLM Fine-tuning (LoRA/QLoRA)": ["fine-tuning", "finetuning", "fine tuning", "lora", "qlora"],
  "RAG Evaluation (RAGAS)": ["ragas", "llm evaluation", "evaluation frameworks"],
  "LLM Guardrails": ["guardrails"],
  NLP: ["natural language processing"],
  "Prompt Engineering": ["prompting", "prompt design"],
  "Hugging Face Transformers": ["hugging face", "huggingface", "transformers"],
  JavaScript: ["js", "es6"],
  "Node.js": ["nodejs", "node js"],
  "Express.js": ["expressjs"],
  "Vite.js": ["vite"],
  "Tailwind CSS": ["tailwind"],
  "Material UI": ["mui"],
  "REST APIs": ["rest api", "restful", "rest-api", "rest-apis", "apis", "api development", "schnittstellen"],
  Qdrant: ["vector database", "vector databases", "vektordatenbank", "vektordatenbanken", "vector store", "vector stores"],
  MySQL: ["sql", "relational databases", "relationale datenbanken"],
  MongoDB: ["nosql"],
  PyTorch: ["deep learning"],
  "scikit-learn": ["sklearn", "machine learning", "maschinelles lernen"],
  "Data Visualization": ["dashboards", "datenvisualisierung", "data visualisation"],
  "Data Preparation": ["data cleaning", "data preprocessing", "datenaufbereitung"],
  Docker: ["containerization", "containerisierung", "containers"],
  "CI/CD Basics": ["ci/cd", "cicd"],
  AWS: ["amazon web services"],
  HPC: ["supercomputing", "high performance computing"],
  Scrum: ["agile", "agil", "agilen", "agiles", "scrum master"],
  "AI Training": ["trainings", "schulungen"],
  "Workshop Support": ["workshops"],
  "Streaming LLM Responses": ["llm", "llms", "large language models", "large language model", "genai", "generative ai", "generative ki"],
};

/** Shown under another name when the CV item is oddly specific. */
const DISPLAY: Record<string, string> = {
  "Streaming LLM Responses": "LLM applications",
  "LLM Fine-tuning (LoRA/QLoRA)": "LLM fine-tuning",
  "RAG Evaluation (RAGAS)": "RAG evaluation",
  "CI/CD Basics": "CI/CD (basics)",
};

/** Common requirements that are not on the CV, so the result can be honest about gaps. */
const ELSEWHERE: Entry[] = [
  ["Kubernetes", "k8s"], ["Terraform"], ["GCP", "google cloud", "vertex ai"], ["Azure", "microsoft azure"], ["PostgreSQL", "postgres"],
  ["TensorFlow"], ["Apache Spark", "pyspark"], ["Databricks"], ["Snowflake"], ["Airflow"], ["Kafka"], ["MLflow"], ["Kubeflow"],
  ["Rust"], ["Golang"], ["C++"], ["C#", ".net"], ["Scala"], ["Kotlin"], ["PHP"], ["Angular"], ["Vue.js", "vue"], ["Next.js", "nextjs"],
  ["Django"], ["Flask"], ["Spring Boot"], ["GraphQL"], ["Elasticsearch"], ["Pinecone"], ["Weaviate"], ["Redis"], ["Power BI"], ["Tableau"],
  ["Computer vision"], ["Reinforcement learning"], ["SAP"], ["Salesforce"], ["PhD", "doctorate", "promovier"],
].map(([name, ...aliases]) => ({ name, words: [name.toLowerCase(), ...aliases] }));

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole-word search that also copes with names such as C++ and Node.js. */
const finder = (words: string[]) =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...words].sort((a, b) => b.length - a.length).map(escape).join("|")})(?![\\p{L}\\p{N}+#])`, "giu");

const own: Entry[] = skillGroups.flatMap((group) =>
  group.items.map((item) => ({
    name: item,
    // "excel" alone is usually the verb.
    words: item === "Excel" ? ["ms excel", "microsoft excel"] : [item.toLowerCase(), ...(ALIASES[item] ?? [])],
  })),
);

const proofSections = sections.filter((section) => /^(project|job)-/.test(section.id));

export type Match = { name: string; proof: Section[] };
export type MatchResult = {
  matches: Match[];
  gaps: string[];
  /** What the ad says about German, if anything, next to her level. */
  german: string | null;
  /** The ad split into plain and highlighted pieces. */
  marked: { text: string; hit: boolean }[];
};

/** Compare a job ad with the CV. Runs in the browser; the ad is not sent anywhere. */
export function matchJobAd(ad: string, lang: Lang): MatchResult {
  const spans: [number, number][] = [];
  const matches: Match[] = [];
  for (const entry of own) {
    const found = [...ad.matchAll(finder(entry.words))];
    if (!found.length) continue;
    found.forEach((hit) => spans.push([hit.index, hit.index + hit[0].length]));
    const proof = proofSections.filter((section) => finder(entry.words).test(section.facts.join(" "))).slice(0, 2);
    matches.push({ name: DISPLAY[entry.name] ?? entry.name, proof });
  }
  matches.sort((a, b) => b.proof.length - a.proof.length);

  // "Azure OpenAI" is on the CV, so it should not count as a gap for Azure.
  const rest = ad.replace(/azure openai/gi, "");
  const gaps = ELSEWHERE.filter((entry) => finder(entry.words).test(rest)).map((entry) => entry.name);

  const german = /\b(german|deutsch\w*)\b/i.test(ad) ? languages[1].level[lang] : null;

  // Merge overlapping hits, then cut the ad at their edges.
  spans.sort((a, b) => a[0] - b[0]);
  const marked: MatchResult["marked"] = [];
  let at = 0;
  for (const [start, end] of spans) {
    if (end <= at) continue;
    const from = Math.max(start, at);
    if (from > at) marked.push({ text: ad.slice(at, from), hit: false });
    marked.push({ text: ad.slice(from, end), hit: true });
    at = end;
  }
  if (at < ad.length) marked.push({ text: ad.slice(at), hit: false });

  return { matches, gaps, german, marked };
}
