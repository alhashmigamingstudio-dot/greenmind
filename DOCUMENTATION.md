# GreenMind AI: chalane aur launch karne ki guide

## 1. Computer par
Node 22.13+. `npm install`, `.env.example` ko `.env` banayein, API key likhein, `npm start`, phir http://localhost:3000.

## 2. Server online (AI aur login ke liye zaroori)
- Node host (VPS, Render, Railway waghera) par code daalein. HTTPS lazmi.
- Environment: ANTHROPIC_API_KEY, DB_PATH (persistent disk par, warna accounts mit jayenge), TRUST_PROXY=1 (host proxy ke peeche ho to).
- Start command: `npm start`. `https://APKA-DOMAIN/api/health` se check karein.
- Mobile browser mein domain kholein, menu se "Add to Home screen" (PWA).

## 3. APK
1. Android Studio (latest) install karein.
2. `www/js/config.js` mein API_BASE = 'https://APKA-DOMAIN'.
3. `npm install`, `npm run android:add` (sirf pehli baar), `npm run android:sync`, `npm run android:open`.
4. Android Studio: Build > Build APK(s). File: android/app/build/outputs/apk/debug/app-debug.apk.
5. Code badalne ke baad `npm run android:sync` dobara.

## 4. Play Store
- Developer account: US$25 ek baar. Naye personal account: 12 testers, 14 din lagataar closed test.
- Signed Android App Bundle (Build > Generate Signed App Bundle). Keystore aur password ka backup rakhein.
- Target API 36 ya Play Console mein jo taaza requirement ho.
- Privacy policy URL, Data safety form, account delete karne ka web link (aapki hosted site ka Profile page).
- AI jawabon ko report karne ka tareeqa app mein add karna hoga (abhi nahi hai).

## 5. Test checklist (phone par)
Splash aur har 3D screen; paanch tabs aur Back button; carbon, energy, waste; sign up, sync, sign out, delete account;
AI sawal aur photo; quiz, challenge, badges; dono themes; airplane mode mein saaf error.

## Structure
server/ (Express, auth, AI), www/ (app), scripts/ (Three.js copy).
