# Portfolio v5: setup

This package holds everything so far: the features, the new look and the free AI chat. It works whichever version you have now.

## 1. Copy the files in

Unzip `portfolio-v5.zip` in Downloads (double-click it). Then, in Terminal:

```
cp -R ~/Downloads/portfolio-v5/. ~/Downloads/Niharika-3D-Portfolio/
cd ~/Downloads/Niharika-3D-Portfolio
rm -f components/site/{Niharika-3D-Portfolio,Reveal,VelocityStrip,ScrollProgress,Magnetic}.tsx
npm install
npm run dev
```

Open http://localhost:3000. Everything works now except the AI answers. Until step 2, the chat uses a simple built-in search.

## 2. Switch on the AI chat (free)

The chat runs on open models at Groq, on its free plan.

1. Sign up at https://console.groq.com and create a key at https://console.groq.com/keys. Stay on the free plan and don't add a card, so it can't cost anything.
2. In Groq's settings, under Data Controls, switch on Zero Data Retention. Groq then keeps no questions, not even for troubleshooting.
3. On your laptop: copy `.env.example` to `.env.local`, paste the key after `GROQ_API_KEY=`, and restart `npm run dev`.
4. On Vercel: project → Settings → Environment Variables → add `GROQ_API_KEY` with the same key.

If the Terminal shows `POST /api/chat 503`, the site cannot find the key. Check that the file is called `.env.local`, sits next to `package.json`, and that you restarted `npm run dev`.

Never put the key in any other file. `.env.local` is already ignored by git.

**Limits:** on 28 December 2026, Groq listed 100 requests and 200,000 tokens a day, and 8,000 tokens a minute, for each model. The chat uses `gpt-oss-120b` first and `gpt-oss-20b` when that is used up. When both are used up, the built-in search answers, so visitors always get something. Your current limits: https://console.groq.com/settings/limits

## 3. Switch on analytics

Vercel → the project → Analytics → Enable. It uses no cookies. Under Pages you will see entries such as `/open/project/gen-eamlytics`, `/open/demo/network`, `/open/view/recruiter` and `/open/view/cv`. A project counts once per visit, after three seconds of reading.

## 4. Publish

```
git add -A
git commit -m "Portfolio v5"
git push origin main
```

If you add the Vercel key after this push, redeploy once so it takes effect.

## Changing content

Edit `content/site.ts`. The page, the chat, recruiter mode, the terminal and the CV PDF all read from it, in English and German.

| To change | Edit in `content/site.ts` |
|---|---|
| A job, project or skill | `jobs`, `projects`, `skillGroups` |
| Build log | `buildLog`, newest first |
| Availability, location, email | `profile` |
| NexusAI's GitHub link | `link` in the `nexusai` project (it points to the profile now) |

## Changing the look

- **Colours:** each mode has one `color` in `selves`, at the top of `components/site/Site.tsx`. It sets the hero backdrop and the accent on the whole page. The red start colour is also in `app/globals.css` (`--paper`), used by recruiter mode.
- **Type:** Rozha One for headlines and Hind for text, in `public/fonts/` (open licence). They load from your own site, not from Google.
- **Project pictures:** the bars, dots and scale are drawn in `components/site/ProjectsShowcase.tsx`. If you change a project's number in `content/site.ts`, change its picture there too.

## Links worth sharing

- `/?view=recruiter` opens the 30-second view. Good for applications.
- `/?view=recruiter&lang=de` is the same in German.
- `/cv.pdf` and `/cv.pdf?lang=de` are always the current CV.

## Hidden things

- `~` (or the key left of 1) opens the terminal, and so does the `>_` button in the top menu. Try `help` or `sudo hire niharika`. Phones can use the link in the footer.
- ↑ ↑ ↓ ↓ ← → ← → B A releases the robots.
