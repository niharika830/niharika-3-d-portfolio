/**
 * Everything the site says about Niharika lives in this one file.
 * The page, the AI chat, recruiter mode, the terminal and the CV PDF all read
 * from here, so an edit here updates every one of them.
 */

export type Lang = "en" | "de";
/** A text in both languages. */
export type L = { en: string; de: string };

export const pick = (text: L, lang: Lang) => text[lang];

const l = (en: string, de: string): L => ({ en, de });

export const profile = {
  name: "Niharika Aggarwal",
  title: "AI / GenAI Engineer",
  email: "niharikaaggarwal7@gmail.com",
  linkedin: "https://www.linkedin.com/in/niharika8399/",
  github: "https://github.com/niharika830",
  site: "https://niharika-3-d-portfolio.vercel.app",
  location: l("Paderborn, Germany (open to relocate)", "Paderborn, Deutschland (umzugsbereit)"),
  permit: l("EU work permit", "EU-Arbeitserlaubnis"),
  availability: l("Available immediately", "Ab sofort verfügbar"),
  summary: l(
    "I build AI systems that turn fragmented information into fast, trustworthy decisions, then make them feel simple enough to use.",
    "Ich baue KI-Systeme, die verstreute Informationen in schnelle, verlässliche Entscheidungen verwandeln, und mache sie so einfach, dass man sie gern benutzt.",
  ),
};

export const languages = [
  { name: l("English", "Englisch"), level: l("C1 (fluent)", "C1 (fließend)") },
  {
    name: l("German", "Deutsch"),
    level: l("B1 (Goethe certified, progressing to B2)", "B1 (Goethe-Zertifikat, auf dem Weg zu B2)"),
  },
  { name: l("Hindi", "Hindi"), level: l("Native", "Muttersprache") },
];

export type Job = {
  id: string;
  date: string;
  company: string;
  place: L;
  role: L;
  /** One or two sentences for the page. */
  description: L;
  /** Full detail for the chat and the CV PDF. */
  bullets: L[];
  /** A PDF in public/. Delete the line to hide the certificate button. */
  certificate?: string;
};

export const jobs: Job[] = [
  {
    id: "fraunhofer",
    date: "02/2025 — 07/2026",
    company: "Fraunhofer IEM",
    place: l("Paderborn, Germany", "Paderborn, Deutschland"),
    role: l("Student Assistant · GenAI / Applied AI", "Studentische Hilfskraft · GenAI / Angewandte KI"),
    description: l(
      "Built and deployed production-near GenAI applications. Owned retrieval, reranking, ingestion and full-stack experiences.",
      "Produktionsnahe GenAI-Anwendungen entwickelt und deployt. Verantwortlich für Retrieval, Reranking, Ingestion und Full-Stack-Umsetzung.",
    ),
    certificate: "/certificates/fraunhofer-iem.pdf",
    bullets: [
      l(
        "Dockerized and deployed multiple Fraunhofer GenAI applications on internal VM infrastructure, enabling reproducible setup, shared access and production-near evaluation.",
        "Mehrere GenAI-Anwendungen mit Docker auf interner VM-Infrastruktur bereitgestellt, für reproduzierbares Setup, gemeinsamen Zugriff und produktionsnahe Evaluation.",
      ),
      l(
        "Owned the retrieval pipeline of a RAG-based Product Intelligence demonstrator using Haystack, Python and MongoDB; reduced information lookup time from approx. 8-10 minutes to under 30 seconds per query.",
        "Retrieval-Pipeline eines RAG-basierten Product-Intelligence-Demonstrators mit Haystack, Python und MongoDB verantwortet; Suchzeit von ca. 8-10 Minuten auf unter 30 Sekunden pro Anfrage gesenkt.",
      ),
      l(
        "Built a full-stack GenAI application with React, Vite, Tailwind, FastAPI and MongoDB, integrating streaming LLM responses and English/German support; reduced time-to-first-token from approx. 6s to under 1.5s.",
        "Full-Stack-GenAI-Anwendung mit React, Vite, Tailwind, FastAPI und MongoDB gebaut, mit gestreamten LLM-Antworten auf Deutsch und Englisch; Time-to-first-token von ca. 6 s auf unter 1,5 s reduziert.",
      ),
      l(
        "Developed a scalable AI-powered Slide Retrieval system with Qdrant, SQLite, HyDE, vLLM, RabbitMQ, Celery workers and multilingual OCR; owned retrieval, reranking and ingestion optimization.",
        "Skalierbares KI-gestütztes Slide-Retrieval-System mit Qdrant, SQLite, HyDE, vLLM, RabbitMQ, Celery und mehrsprachiger OCR entwickelt; verantwortlich für Retrieval, Reranking und Ingestion.",
      ),
      l(
        "Improved retrieval quality and ingestion speed through cross-encoder reranking, deduplication, parallelized OCR and vLLM inference; reduced ingestion time from approx. 45 to 15 minutes per 100-slide deck.",
        "Retrieval-Qualität und Ingestion durch Cross-Encoder-Reranking, Deduplizierung, parallele OCR und vLLM-Inferenz verbessert; Ingestion-Zeit von ca. 45 auf 15 Minuten pro 100 Folien gesenkt.",
      ),
      l(
        "Developed an enterprise response-generation prototype for Bausch+Ströbel using BAML and Ollama, translating stakeholder requirements into working demos across 2-week sprint cycles.",
        "Prototyp zur Antwortgenerierung für Bausch+Ströbel mit BAML und Ollama entwickelt; Stakeholder-Anforderungen in 2-Wochen-Sprints in lauffähige Demos übersetzt.",
      ),
    ],
  },
  {
    id: "safety",
    date: "08/2024 — 01/2025",
    company: "safety innovation center",
    place: l("Paderborn, Germany", "Paderborn, Deutschland"),
    role: l("Working Student · AI / NLP", "Werkstudentin · KI / NLP"),
    description: l(
      "Converted safety and regulatory PDFs into structured data; fine-tuned LLMs and built trusted RAG pipelines.",
      "Sicherheits- und Regelwerks-PDFs in strukturierte Daten überführt, LLMs feinabgestimmt und RAG-Pipelines mit geprüften Quellen gebaut.",
    ),
    certificate: "/certificates/safety-innovation-center.pdf",
    bullets: [
      l(
        "Built LLM-based PDF-to-JSON extraction tools to convert unstructured safety and regulatory documents into structured, training-ready datasets, halving manual annotation effort for the research team.",
        "LLM-basierte PDF-zu-JSON-Extraktion für unstrukturierte Sicherheits- und Regelwerksdokumente gebaut; manueller Annotationsaufwand des Forschungsteams halbiert.",
      ),
      l(
        "Fine-tuned open-source LLMs for domain-specific use cases in disaster management, road construction and traffic regulation.",
        "Open-Source-LLMs für Katastrophenmanagement, Straßenbau und Verkehrsregelung feinabgestimmt.",
      ),
      l(
        "Designed a LlamaIndex-based RAG pipeline in Node-RED with optimized prompts and curated trusted sources, raising answer relevance scores in internal evaluation from approx. 3.1/5 to 4.3/5.",
        "LlamaIndex-basierte RAG-Pipeline in Node-RED mit optimierten Prompts und geprüften Quellen entworfen; Antwortrelevanz in der internen Evaluation von ca. 3,1/5 auf 4,3/5 gesteigert.",
      ),
      l(
        "Applied NLP techniques (chunking, embedding, cleaning, deduplication) to prepare training and evaluation datasets across multiple domains.",
        "Trainings- und Evaluationsdatensätze mit NLP-Techniken (Chunking, Embedding, Bereinigung, Deduplizierung) für mehrere Domänen aufbereitet.",
      ),
    ],
  },
  {
    id: "hni",
    date: "07/2023 — 09/2023",
    company: "Heinz Nixdorf Institute",
    place: l("Paderborn, Germany", "Paderborn, Deutschland"),
    role: l("Research Assistant", "Wissenschaftliche Hilfskraft"),
    description: l(
      "Designed the UI/UX and recommendation logic for an MBSE model-recommendation project.",
      "UI/UX und Empfehlungslogik für ein Projekt zur Modellempfehlung im MBSE gestaltet.",
    ),
    certificate: "/certificates/heinz-nixdorf-institute.pdf",
    bullets: [
      l(
        "Contributed to a transfer project building a model-recommendation system (iQBuddy) for Model-Based Systems Engineering (MBSE); led UI/UX design and prototyping.",
        "Mitarbeit an einem Transferprojekt für ein Modell-Empfehlungssystem (iQBuddy) im Model-Based Systems Engineering (MBSE); UI/UX-Design und Prototyping geleitet.",
      ),
      l(
        "Curated a labelled dataset of 200+ entries and applied prompt engineering with H2OGPT and ChatGPT-3 to train and evaluate the recommendation logic.",
        "Gelabelten Datensatz mit über 200 Einträgen kuratiert und die Empfehlungslogik per Prompt Engineering mit H2OGPT und ChatGPT-3 trainiert und evaluiert.",
      ),
    ],
  },
  {
    id: "drdo",
    date: "06/2020 — 07/2020",
    company: "DRDO",
    place: l("New Delhi, India", "Neu-Delhi, Indien"),
    role: l("Research Intern", "Forschungspraktikantin"),
    description: l(
      "Built predictive analytics models for the Coronavirus Prediction System.",
      "Prognosemodelle für das Coronavirus Prediction System entwickelt.",
    ),
    certificate: "/certificates/drdo.pdf",
    bullets: [
      l(
        "Researched classical machine learning for predictive analytics (regression, time-series) for the Coronavirus Prediction System at the Defence Research and Development Organization.",
        "Klassisches maschinelles Lernen (Regression, Zeitreihen) für das Coronavirus Prediction System der Defence Research and Development Organization erforscht.",
      ),
      l(
        "Owned research tasks end to end in a 2-member intern team, from data preprocessing to model evaluation, and presented findings to the supervising scientist.",
        "Forschungsaufgaben im Zweierteam von der Datenaufbereitung bis zur Modellbewertung übernommen und Ergebnisse dem betreuenden Wissenschaftler präsentiert.",
      ),
    ],
  },
];

export type ProjectEntry = {
  slug: string;
  number: string;
  title: string;
  /** Dates and context, shown in the CV. Leave empty if there is none. */
  context: L;
  description: L;
  technologies: string;
  result: L;
  stat: string;
  statLabel: L;
  bullets: L[];
  link?: string;
  /** Shown in recruiter mode's "top 3". */
  top?: boolean;
  /** Already covered by a job's bullets, so the CV PDF doesn't repeat it. */
  partOfJob?: boolean;
};

export const projects: ProjectEntry[] = [
  {
    slug: "gen-eamlytics",
    number: "01",
    title: "Gen-EAMlytics",
    context: l("Master’s thesis · Fraunhofer IEM · 05/2025 – 10/2025", "Masterarbeit · Fraunhofer IEM · 05/2025 – 10/2025"),
    description: l(
      "Graph RAG for prescriptive analytics in IoT manufacturing.",
      "Graph RAG für präskriptive Analysen in der IoT-Fertigung.",
    ),
    technologies: "Neo4j · FastAPI · React · OpenAI",
    result: l("Master’s Thesis / Grade 1.7", "Masterarbeit / Note 1,7"),
    stat: "1.7",
    statLabel: l("master’s thesis grade", "Note der Masterarbeit"),
    top: true,
    bullets: [
      l(
        "Designed and implemented Gen-EAMlytics, a GenAI framework for analysing ArchiMate-based enterprise architecture models in IoT manufacturing and identifying dependencies, synergies and prescriptive analytics opportunities.",
        "Gen-EAMlytics konzipiert und umgesetzt: ein GenAI-Framework, das ArchiMate-basierte Unternehmensarchitekturen in der IoT-Fertigung analysiert und Abhängigkeiten, Synergien und Potenziale für präskriptive Analysen findet.",
      ),
      l(
        "Built a Graph RAG pipeline with Neo4j, FastAPI, React, TypeScript and the OpenAI API, translating natural-language questions into schema-aware Cypher queries grounded in enterprise knowledge graph data.",
        "Graph-RAG-Pipeline mit Neo4j, FastAPI, React, TypeScript und OpenAI API gebaut, die natürlichsprachliche Fragen in schemabewusste Cypher-Abfragen auf dem Wissensgraphen übersetzt.",
      ),
      l(
        "Dockerized and deployed the application on secured VM infrastructure and evaluated it with six practitioners in a 20-day IoT Factory case study.",
        "Anwendung mit Docker auf gesicherter VM-Infrastruktur bereitgestellt und in einer 20-tägigen IoT-Factory-Fallstudie mit sechs Fachleuten evaluiert.",
      ),
    ],
  },
  {
    slug: "slide-retrieval",
    number: "02",
    title: "Slide Retrieval",
    context: l("Fraunhofer IEM", "Fraunhofer IEM"),
    description: l(
      "Multilingual retrieval across presentation archives.",
      "Mehrsprachige Suche in Präsentationsarchiven.",
    ),
    technologies: "Qdrant · vLLM · Celery · OCR",
    result: l("45 → 15 min / 100 slide deck", "45 → 15 Min. / 100 Folien"),
    stat: "3×",
    statLabel: l("faster to index a 100-slide deck", "schneller beim Einlesen von 100 Folien"),
    top: true,
    partOfJob: true,
    bullets: [
      l(
        "AI-powered slide search with Qdrant, SQLite, HyDE, vLLM, RabbitMQ, Celery workers and multilingual OCR. Cross-encoder reranking, deduplication and parallelized OCR cut ingestion from approx. 45 to 15 minutes per 100-slide deck.",
        "KI-gestützte Foliensuche mit Qdrant, SQLite, HyDE, vLLM, RabbitMQ, Celery und mehrsprachiger OCR. Cross-Encoder-Reranking, Deduplizierung und parallele OCR senkten die Ingestion von ca. 45 auf 15 Minuten pro 100 Folien.",
      ),
    ],
  },
  {
    slug: "product-intelligence",
    number: "03",
    title: "Product Intelligence",
    context: l("Fraunhofer IEM", "Fraunhofer IEM"),
    description: l(
      "Bilingual RAG product explorer built for speed and clarity.",
      "Zweisprachiger RAG-Produktexplorer, gebaut für Tempo und Klarheit.",
    ),
    technologies: "Haystack · MongoDB · React · Docker",
    result: l("8–10 min → under 30 sec", "8–10 Min. → unter 30 Sek."),
    stat: "<30s",
    statLabel: l("per lookup, down from 8–10 minutes", "pro Suche, vorher 8–10 Minuten"),
    top: true,
    partOfJob: true,
    bullets: [
      l(
        "RAG-based product knowledge search with Haystack, Python and MongoDB plus a React and FastAPI interface with streaming answers in English and German. Lookups went from approx. 8-10 minutes to under 30 seconds, time-to-first-token from approx. 6s to under 1.5s.",
        "RAG-basierte Produktwissenssuche mit Haystack, Python und MongoDB samt React- und FastAPI-Oberfläche und gestreamten Antworten auf Deutsch und Englisch. Suchen dauern statt ca. 8-10 Minuten unter 30 Sekunden, das erste Token kommt nach unter 1,5 s statt ca. 6 s.",
      ),
    ],
  },
  {
    slug: "ai4se",
    number: "04",
    title: "AI4SE",
    context: l("Master’s project · Fraunhofer IEM · 10/2023 – 10/2024", "Masterprojekt · Fraunhofer IEM · 10/2023 – 10/2024"),
    description: l(
      "Requirements generation and systems engineering at team scale.",
      "Anforderungsgenerierung und Systems Engineering im großen Team.",
    ),
    technologies: "LangChain · RAG · PlantUML · FastAPI",
    result: l("Scrum Master / 18-person team", "Scrum Master / 18-köpfiges Team"),
    stat: "18",
    statLabel: l("people, with me as Scrum Master", "Köpfe im Team, ich als Scrum Master"),
    bullets: [
      l(
        "Served as Scrum Master for an 18-person team, leading sprint planning, stakeholder communication and delivery coordination throughout a 12-month GenAI project.",
        "Scrum Master eines 18-köpfigen Teams: Sprintplanung, Stakeholder-Kommunikation und Lieferkoordination über 12 Monate GenAI-Projekt.",
      ),
      l(
        "Built a LangChain-based requirements-generation system using LLMs, RAG, prompt orchestration and PlantUML generation; reduced token usage by approx. 15% through context optimization.",
        "LangChain-basiertes System zur Anforderungsgenerierung mit LLMs, RAG, Prompt-Orchestrierung und PlantUML gebaut; Tokenverbrauch durch Kontextoptimierung um ca. 15 % gesenkt.",
      ),
      l(
        "Used Paderborn University’s HPC infrastructure for GenAI experiments while owning React/Streamlit UI workflows and contributing to the FastAPI backend.",
        "HPC-Infrastruktur der Universität Paderborn für GenAI-Experimente genutzt, React/Streamlit-Oberflächen verantwortet und am FastAPI-Backend mitgearbeitet.",
      ),
    ],
  },
  {
    slug: "nexusai",
    number: "05",
    title: "NexusAI",
    context: l("Personal project · in progress", "Eigenes Projekt · in Arbeit"),
    description: l(
      "A multi-agent platform for enterprise workflows on local open-source LLMs.",
      "Eine Multi-Agenten-Plattform für Unternehmensabläufe auf lokalen Open-Source-LLMs.",
    ),
    technologies: "LangGraph · Qwen · Ollama · Qdrant · FastAPI",
    result: l("Human-in-the-loop, guardrails, PII protection", "Human-in-the-loop, Guardrails, PII-Schutz"),
    stat: "5",
    statLabel: l("kinds of agent, all running locally", "Arten von Agenten, alle lokal betrieben"),
    // Change this to the repository's own address when you have it handy.
    link: "https://github.com/niharika830",
    bullets: [
      l(
        "Developing a multi-agent platform for enterprise workflows with orchestration, RAG, data, reasoning and compliance agents powered by local open-source LLMs, using Python, FastAPI, LangGraph, Qwen and Ollama.",
        "Entwicklung einer Multi-Agenten-Plattform für Unternehmensabläufe mit Orchestrierungs-, RAG-, Daten-, Reasoning- und Compliance-Agenten auf lokalen Open-Source-LLMs, mit Python, FastAPI, LangGraph, Qwen und Ollama.",
      ),
      l(
        "Built a RAG architecture with BGE-M3, Qdrant and reranking, combined with structured tool calling for evidence-grounded reasoning over enterprise data and policies.",
        "RAG-Architektur mit BGE-M3, Qdrant und Reranking, kombiniert mit strukturiertem Tool Calling für belegbare Schlussfolgerungen über Unternehmensdaten und Richtlinien.",
      ),
      l(
        "Designed human-in-the-loop workflows, guardrails, PII protection and policy-based approvals; evaluation, tracing, PostgreSQL integration and Docker deployment are being added step by step.",
        "Human-in-the-loop-Abläufe, Guardrails, PII-Schutz und richtlinienbasierte Freigaben entworfen; Evaluation, Tracing, PostgreSQL-Anbindung und Docker-Deployment kommen schrittweise dazu.",
      ),
    ],
  },
];

export const education = [
  {
    date: "2022 — 2026",
    cvDate: { en: "10/2022 – present", de: "10/2022 – heute" } as L,
    degree: l("M.Sc. Computer Science", "M.Sc. Informatik"),
    school: "Universität Paderborn",
    detail: l(
      "Universität Paderborn · AI & Software Engineering · current grade 2.0",
      "Universität Paderborn · KI & Softwaretechnik · aktuelle Note 2,0",
    ),
    bullets: [
      l(
        "Focus on Artificial Intelligence and Software Engineering. Current grade: 2.0 (gut / good).",
        "Schwerpunkte Künstliche Intelligenz und Softwaretechnik. Aktuelle Note: 2,0 (gut).",
      ),
    ],
  },
  {
    date: "2017 — 2021",
    cvDate: { en: "08/2017 – 07/2021", de: "08/2017 – 07/2021" } as L,
    degree: l("B.Tech. Information Technology", "B.Tech. Informationstechnik"),
    school: "Guru Gobind Singh Indraprastha University, BPIT",
    detail: l(
      "BPIT / Guru Gobind Singh Indraprastha University · grade 1.6 German equivalent",
      "BPIT / Guru Gobind Singh Indraprastha University · Note 1,6 (deutsches Äquivalent)",
    ),
    bullets: [
      l(
        "Final grade: 1.6 German equivalent (sehr gut / very good).",
        "Abschlussnote: 1,6 deutsches Äquivalent (sehr gut).",
      ),
      l(
        "Major project: a live video streaming app (Twitch clone) with chat, built with JavaScript, Node.js, Express and MongoDB. Awarded 2nd Best University Project.",
        "Abschlussprojekt: Livestreaming-App (Twitch-Klon) mit Chat, gebaut mit JavaScript, Node.js, Express und MongoDB. Als zweitbestes Projekt der Universität ausgezeichnet.",
      ),
    ],
  },
];

/** The four rows of the toolkit on the page. */
export const skillTabs = [
  { name: "LLM / RAG", items: ["Graph RAG", "HyDE", "Reranking", "Agentic AI", "MCP", "Fine-tuning", "LangGraph", "RAGAS"] },
  { name: "Build", items: ["Python", "FastAPI", "React", "TypeScript", "Vite", "Tailwind", "Node.js"] },
  { name: "Data", items: ["Neo4j", "Qdrant", "MongoDB", "SQLite", "OCR", "Pandas", "PyTorch"] },
  { name: "Ship", items: ["Docker", "Celery", "RabbitMQ", "vLLM", "Linux", "Git", "HPC"] },
];

/** The full skills list from the CV. */
export const skillGroups: { name: L; items: string[] }[] = [
  { name: l("Programming languages", "Programmiersprachen"), items: ["Python", "JavaScript", "TypeScript", "Java", "HTML", "CSS"] },
  {
    name: l("GenAI & LLM frameworks", "GenAI- & LLM-Frameworks"),
    items: ["LangChain", "LangGraph", "LangSmith", "LlamaIndex", "Haystack", "Hugging Face Transformers", "BAML", "Ollama", "vLLM", "Azure OpenAI", "Google AI Studio", "Codex", "Claude Code", "Cursor", "GitHub Copilot"],
  },
  {
    name: l("RAG & agents", "RAG & Agenten"),
    items: ["RAG", "Graph RAG", "HyDE", "Reranking", "Tool Calling", "Agentic AI", "MCP", "Prompt Engineering", "LLM Fine-tuning (LoRA/QLoRA)", "RAG Evaluation (RAGAS)", "NLP", "OCR", "LLM Guardrails"],
  },
  {
    name: l("Backend & automation", "Backend & Automatisierung"),
    items: ["FastAPI", "Node.js", "Express.js", "REST APIs", "Pydantic", "n8n", "Celery", "RabbitMQ", "Streaming LLM Responses", "Workflow Automation"],
  },
  { name: l("Frontend & prototyping", "Frontend & Prototyping"), items: ["React", "Vite.js", "Streamlit", "Tailwind CSS", "Material UI", "Figma"] },
  { name: l("Databases & vector stores", "Datenbanken & Vektorspeicher"), items: ["Qdrant", "Chroma", "MongoDB", "Neo4j", "MySQL", "SQLite", "Firebase"] },
  { name: l("ML & data", "ML & Daten"), items: ["PyTorch", "scikit-learn", "Pandas", "NumPy", "Data Preparation", "Data Visualization", "Excel"] },
  { name: l("MLOps & infrastructure", "MLOps & Infrastruktur"), items: ["Docker", "VM Deployment", "Git", "GitHub", "GitLab", "Linux", "CI/CD Basics", "AWS", "HPC"] },
  { name: l("Collaboration", "Zusammenarbeit"), items: ["Scrum", "Kanban", "Jira", "Confluence", "Sprint Planning", "AI Training", "Workshop Support"] },
];

/** Recruiter mode: the roles she fits, each with proof. */
export const roleFit = [
  {
    role: l("GenAI / LLM Engineer", "GenAI / LLM Engineer"),
    proof: l("RAG at Fraunhofer IEM, LLM fine-tuning at the safety innovation center, agents in NexusAI", "RAG am Fraunhofer IEM, LLM-Fine-Tuning beim safety innovation center, Agenten in NexusAI"),
  },
  {
    role: l("RAG & Search Engineer", "RAG & Search Engineer"),
    proof: l("Product lookups cut from 8–10 minutes to under 30 seconds", "Produktsuche von 8–10 Minuten auf unter 30 Sekunden verkürzt"),
  },
  {
    role: l("Full-Stack AI Developer", "Full-Stack-KI-Entwicklerin"),
    proof: l("Python and FastAPI to React to Docker, shipped end to end", "Von Python und FastAPI über React bis Docker, komplett umgesetzt"),
  },
];

export type LogKind = "now" | "learning" | "shipped";
/** Build log. Add new entries at the top. */
export const buildLog: { date: L; kind: LogKind; title: L; text: L }[] = [
  {
    date: l("Now", "Jetzt"),
    kind: "now",
    title: l("NexusAI: making agents accountable", "NexusAI: Agenten nachvollziehbar machen"),
    text: l(
      "Adding evaluation, tracing, PostgreSQL and a Docker setup to my multi-agent platform.",
      "Evaluation, Tracing, PostgreSQL und ein Docker-Setup kommen in meine Multi-Agenten-Plattform.",
    ),
  },
  {
    date: l("Now", "Jetzt"),
    kind: "learning",
    title: l("German, B1 to B2", "Deutsch, von B1 zu B2"),
    text: l("Goethe B1 is done. B2 is next.", "Goethe B1 ist geschafft. Als Nächstes kommt B2."),
  },
  {
    date: l("12/2026", "12/2026"),
    kind: "shipped",
    title: l("This site learned to answer questions", "Diese Seite beantwortet jetzt Fragen"),
    text: l(
      "AI chat with citations, recruiter mode, three live demos and a hidden terminal.",
      "KI-Chat mit Quellenangaben, Recruiter-Modus, drei Live-Demos und ein verstecktes Terminal.",
    ),
  },
  {
    date: l("07/2026", "07/2026"),
    kind: "shipped",
    title: l("Wrapped up at Fraunhofer IEM", "Abschluss am Fraunhofer IEM"),
    text: l(
      "17 months of retrieval pipelines, slide search and demos that people could click.",
      "17 Monate Retrieval-Pipelines, Foliensuche und Demos zum Anfassen.",
    ),
  },
  {
    date: l("10/2025", "10/2025"),
    kind: "shipped",
    title: l("Master’s thesis: Gen-EAMlytics", "Masterarbeit: Gen-EAMlytics"),
    text: l(
      "Graph RAG over enterprise architecture, tested with six practitioners. Grade 1.7.",
      "Graph RAG über Unternehmensarchitekturen, mit sechs Fachleuten getestet. Note 1,7.",
    ),
  },
];
