# Salon30

Learn hairdressing and land a paid salon apprenticeship (PAMT) in Quebec. English / French, works offline.

- **Learn:** 30 short lessons in 5 worlds, mini-games, 3 interactive labs, boss battles.
- **Practice:** replays missed questions.
- **Job:** 12 quests, copy-ready French scripts, salon tracker, official links.

Content lives in `www/content.js`. Test: `npm test` (needs Playwright installed globally: `NODE_PATH=$(npm root -g)`).

`signing/debug.keystore` is a public sideloading key so updates install over the old app. Never use it for a store release.

## Get it on her phone
Push to `main`: GitHub Actions publishes `Salon30.apk` under Releases → `latest-apk`.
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
