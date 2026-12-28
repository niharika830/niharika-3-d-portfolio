import { PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { education, jobs, languages, profile, projects, skillGroups, type Lang } from "@/content/site";

const PAGE = { width: 595.28, height: 841.89 };
const MARGIN = 46;
const INK = rgb(0.08, 0.08, 0.07);
const SOFT = rgb(0.36, 0.36, 0.34);
const LINE = rgb(0.78, 0.77, 0.73);

/** The built-in PDF fonts only know Western European characters. */
const clean = (text: string) => text.replaceAll("→", "-").replaceAll("⬡", "").replace(/[\u202f\u2009]/g, " ");

/** Lay out the CV from content/site.ts. Real text, so applicant systems can read it. */
export async function buildCv(lang: Lang): Promise<Uint8Array> {
  const t = (en: string, de: string) => (lang === "de" ? de : en);
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${profile.name} - ${t("CV", "Lebenslauf")}`);
  pdf.setAuthor(profile.name);
  pdf.setLanguage(lang);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const display = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page: PDFPage = pdf.addPage([PAGE.width, PAGE.height]);
  let y = PAGE.height - MARGIN;
  const width = PAGE.width - MARGIN * 2;

  const need = (height: number) => {
    if (y - height > MARGIN) return;
    page = pdf.addPage([PAGE.width, PAGE.height]);
    y = PAGE.height - MARGIN;
  };

  const wrap = (text: string, font: PDFFont, size: number, max: number) => {
    const lines: string[] = [];
    let line = "";
    for (const word of clean(text).split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && font.widthOfTextAtSize(next, size) > max) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };

  const write = (text: string, options: { font?: PDFFont; size?: number; indent?: number; color?: typeof INK; gap?: number } = {}) => {
    const { font = regular, size = 9.3, indent = 0, color = INK, gap = 0 } = options;
    for (const line of wrap(text, font, size, width - indent)) {
      need(size * 1.36);
      y -= size * 1.36;
      page.drawText(line, { x: MARGIN + indent, y, size, font, color });
    }
    y -= gap;
  };

  const link = (text: string, url: string, x: number, size: number) => {
    page.drawText(text, { x, y, size, font: regular, color: INK });
    const w = regular.widthOfTextAtSize(text, size);
    page.node.addAnnot(
      pdf.context.register(
        pdf.context.obj({
          Type: "Annot",
          Subtype: "Link",
          Rect: [x, y - 2, x + w, y + size],
          Border: [0, 0, 0],
          A: { Type: PDFName.of("Action"), S: PDFName.of("URI"), URI: PDFString.of(url) },
        }),
      ),
    );
    return x + w;
  };

  const heading = (text: string) => {
    need(60);
    y -= 25;
    page.drawText(text, { x: MARGIN, y, size: 15, font: display, color: INK });
    y -= 5;
    page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE.width - MARGIN, y }, thickness: 1.2, color: INK });
    y -= 1;
  };

  const entry = (title: string, date: string, sub: string, bullets: string[]) => {
    need(46);
    y -= 15;
    page.drawText(clean(title), { x: MARGIN, y, size: 10.2, font: bold, color: INK });
    const right = clean(date);
    page.drawText(right, {
      x: PAGE.width - MARGIN - regular.widthOfTextAtSize(right, 9.3),
      y,
      size: 9.3,
      font: regular,
      color: SOFT,
    });
    if (sub) write(sub, { color: SOFT });
    y -= 1.5;
    for (const bullet of bullets) {
      const lines = wrap(bullet, regular, 9.3, width - 12);
      need(lines.length * 12.65);
      page.drawText("•", { x: MARGIN + 2, y: y - 12.65, size: 9.3, font: regular, color: SOFT });
      write(bullet, { indent: 12, gap: 1.2 });
    }
  };

  y -= 20;
  page.drawText(profile.name, { x: MARGIN, y, size: 32, font: display, color: INK });
  write(profile.title, { size: 11.5, color: SOFT, gap: 4 });
  write([profile.location, profile.permit, profile.availability].map((text) => text[lang]).join("  |  "));
  y -= 13;
  const contacts: [string, string][] = [
    [profile.email, `mailto:${profile.email}`],
    ["linkedin.com/in/niharika8399", profile.linkedin],
    ["github.com/niharika830", profile.github],
    ["Portfolio", profile.site],
  ];
  let x = MARGIN;
  contacts.forEach(([text, url], index) => {
    if (index) {
      page.drawText("|", { x: x + 6, y, size: 9.3, font: regular, color: LINE });
      x += 14;
    }
    x = link(text, url, x, 9.3);
  });
  y -= 2;

  heading(t("Work experience", "Berufserfahrung"));
  for (const job of jobs) {
    entry(
      `${job.role[lang].replace(" · ", ": ")}, ${job.company}`,
      job.date.replace("—", "-"),
      job.place[lang],
      job.bullets.map((bullet) => bullet[lang]),
    );
  }

  heading(t("Projects", "Projekte"));
  for (const project of projects.filter((item) => !item.partOfJob)) {
    entry(project.title, "", project.context[lang], project.bullets.map((bullet) => bullet[lang]));
  }

  heading(t("Education", "Ausbildung"));
  for (const item of education) {
    entry(item.degree[lang], item.cvDate[lang], item.school, item.bullets.map((bullet) => bullet[lang]));
  }

  heading("Skills");
  y -= 3;
  for (const group of skillGroups) {
    const label = `${group.name[lang]}: `;
    const indent = 150;
    const lines = wrap(group.items.join(", "), regular, 9.3, width - indent);
    need(lines.length * 12.65);
    page.drawText(clean(label), { x: MARGIN, y: y - 12.65, size: 9.3, font: bold, color: INK });
    write(group.items.join(", "), { indent, gap: 1.5 });
  }

  heading(t("Languages", "Sprachen"));
  y -= 3;
  write(languages.map((item) => `${item.name[lang]}: ${item.level[lang]}`).join("   |   "));

  return pdf.save();
}
