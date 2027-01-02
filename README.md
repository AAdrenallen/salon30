# Salon30

Learn hairdressing and land a paid salon apprenticeship (PAMT) in Quebec. English / French, works offline.

- **Learn:** 68 lessons in 6 worlds starting with a PAMT briefing, mini-games, 12 hands-on labs, test-outs. Every element of the Emploi-Québec hairdressing standard is mapped to a lesson (`COVERS`, checked by the test).
- **Today:** the home card lines up review, the next lesson or exam, and one client, behind one button.
- **Salon** (`www/salon.js`, drawings in `www/scenes.js`): the appointment book shows the next three clients; each arrives, she checks skin, strand and history, then starts, tests first, refuses or refers, does the hands-on part and lives with the result. Every risk comes from a lesson. The money is play money and buys decor.
- **Handbook** (magnifier): searches the key points of finished lessons.
- **PAMT skills** (Me): progress on each of the standard's 10 competencies; reviews fill the bars.
- **PAMT gate:** briefing, exam and a consent checklist unlock the sign-up quests.
- **Exams** (`www/exam.js`): their own bank of 369 questions, never used in lessons or practice, plus 9 number generators shared with practice. One question per concept, unseen variants first, shuffled, no answers shown.
  PAMT needs 90%, other test-outs 80%. A fail means redoing the missed lessons (1 mistake at most each) and waiting 4 h, then 20 h after later fails. Leaving counts as a fail. Missed PAMT topics must be redone even after a pass.
  After a fail she can lift the lock by accepting a warning that this isn’t the intended use. The pass mark stays, the skip shows in “Me”, and missed topics go to Review.
  Known limit: progress is stored on the phone, so editing it or changing the clock can skip the wait.
- **Practice:** 491 questions (`www/more.js` holds the extra ones, the worked examples and the generators); replays ask the ones seen longest ago.
  Review brings finished lessons back after 1, 3, 7, then 21 days; a miss brings the lesson back the next day.
- **Salon calls** (`PLANS`, `RISKS`, `CALM` in `www/salon.js`): start = all checks clear, test = something is unknown, no = it would harm her today, refer = it may spread or needs a diagnosis. Every client shows the facts that decide.
- **Fix-it bench** (`FIXES`): drawn cut and colour mistakes to locate and repair.
- **Sources** (`www/sources.js`): every lesson lists its references, shown after the lesson, in the Handbook and under Job → Papers → Official links. Rules must come from Quebec or federal sources (the test enforces it); general technique may come from anywhere. No other province's rules are used.
  Quebec repealed its salon hygiene regulation in 2002 (Décret 977-2002), so start/refuse/refer calls are taught as good practice, backed by the PAMT mentor's guide, Québec.ca and CHU Sainte-Justine. Cut-repair steps come from trade guides, not a standard.
  Recheck each January: minimum wage for May 1, and the official PAMT documents (the current ones date from 2001–2012).
- **Find** (`www/find.js`): salons around her town on a map that works offline (`www/near.js`, data © OpenStreetMap contributors, ODbL), and live job ads from the federal Job Bank, read twice a day by `tools/jobs.js` in the workflow and served at `live/jobs.json`. GitHub pauses schedules after 60 days without a commit; any commit starts it again.
- **CV reader and helper** (`www/find.js`): opens a PDF, Word or text CV on the phone (pdf.js 3.11, Apache 2.0) and fills in hers after she says yes. French check through LanguageTool and MyMemory, AI through her own free Gemini key, kept out of backups. Names and contacts are never sent.
- **Share to Salon30** (`android-widget/ShareInPlugin.txt`): from Maps, Instagram, Indeed or Files.
- **Job** (`www/career.js`, art in `www/art.js`): each salon is a shop on her street, with the next French message ready to text, email or paste in Instagram, directions in Google Maps, dates to Google Calendar and an offer check. CV (with a QR code to her portfolio), letter, PAMT page, photo consent and client file, previewed live, as PDF or as a Word file for Google Docs. Before/after pictures and captions for Instagram. Interview practice, outfits, tax forms shown line by line.
- **Colour planner** (Salon tab): developer, grey share, warmth and grams for one head, from the lessons’ rules of thumb.

Content lives in `www/content.js`; each exam question quotes the lesson line that teaches it, and the test fails if that line disappears. **After any change in `www/`, run `node tools/check.js --stamp`**: it tests everything and writes a new version into `sw.js`, which is how installed copies learn there is an update. Test only: `npm test` (needs Playwright installed globally: `NODE_PATH=$(npm root -g)`).

`signing/debug.keystore` is a public sideloading key so updates install over the old app. Never use it for a store release.

## Get it on her phone
Push to `main`: GitHub Actions publishes `Salon30.apk` under Releases → `latest-apk`.
Put `[preview only]` in the last commit message to update the web preview without a new APK.
**First update from v3 only:** uninstall the old app first (it was signed with a different key).

## Option B: Zero-Install Shareable Link (Works on Android + iPhone)
1. In the same GitHub repo, go to **Settings → Pages**.
2. Set Source to **Deploy from a branch** → select `main` and use the included workflow (or upload the `www/` folder to Netlify Drop at https://app.netlify.com/drop).
3. Text her the link! She opens it in Chrome or Safari and taps **Add to Home Screen** — it launches full-screen offline just like a native app.

## Local Build (Optional via Claude Code / Antigravity)
```bash
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`
