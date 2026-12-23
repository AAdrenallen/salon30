# Salon30 — 30-Day Quebec Hairstylist Plan (APK + Shareable PWA)

A calm, Govori-inspired mobile app with one simple daily step (or batched micro-tasks) over 30 days to take a self-taught stylist in Lachute / Quebec from zero certificates to pro wholesale accounts, PAMT salon apprenticeship outreach, and top-tier swivel shears.

## Option A: Get the Compiled Android `.apk` in ~3 Minutes (No Android Studio Needed)
1. Create a new GitHub repository (public or private) and upload all files from this ZIP (keeping `.github/workflows/build-apk.yml` in place).
2. Open the **Actions** tab on GitHub — the **Build Salon30 Android APK** workflow runs automatically.
3. Click the finished workflow run and download **`Salon30-Android-APK`** (`app-debug.apk`).
4. Send `app-debug.apk` directly to her phone (WhatsApp, Telegram, Quick Share, or Google Drive) and tap to install!

## Option B: Zero-Install Shareable Link (Works on Android + iPhone)
1. In the same GitHub repo, go to **Settings → Pages**.
2. Set Source to **Deploy from a branch** → select `main` and folder `/www` (or upload the `www/` folder to Netlify Drop at https://app.netlify.com/drop).
3. Text her the link! She opens it in Chrome or Safari and taps **Add to Home Screen** — it launches full-screen offline just like a native app.

## Local Build (Optional via Claude Code / Antigravity)
```bash
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`
