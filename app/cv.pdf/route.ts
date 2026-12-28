import { buildCv } from "@/lib/cv-pdf";

/** /cv.pdf and /cv.pdf?lang=de, built from content/site.ts so it always matches the site. */
export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang") === "de" ? "de" : "en";
  const name = lang === "de" ? "Niharika_Aggarwal_Lebenslauf.pdf" : "Niharika_Aggarwal_CV.pdf";
  return new Response(new Uint8Array(await buildCv(lang)), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${name}"`,
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}
