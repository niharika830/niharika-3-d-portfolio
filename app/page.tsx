import Site from "@/components/site/Site";

type Params = Record<string, string | string[] | undefined>;

/** Links can open a view directly: /?view=recruiter and /?lang=de (or both). */
export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const { view, lang } = await searchParams;
  return <Site initialView={view === "recruiter" ? "recruiter" : "full"} initialLang={lang === "de" || lang === "en" ? lang : null} />;
}
