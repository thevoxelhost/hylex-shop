# HYLEX Android App (APK Project)

Native Android WebView project wrapping `https://www.hylex.shop/` directly with a built-in **Pay** button that opens the 6-gateway payment flow (bKash, Nagad, Binance Pay, USDT TRC20/BEP20/SOL, LTC, and SOL).

## Option 1 — Build APK on GitHub (No Android Studio needed)
1. Create a new GitHub repository and upload all files from this folder (including `.github/workflows/build-apk.yml`).
2. Open the **Actions** tab → **Build Android APK** → **Run workflow**.
3. When it finishes (~2 minutes), download **hylex-store-apk** to get `app-debug.apk`.

## Option 2 — Build APK in Android Studio
1. Open this folder in **Android Studio**.
2. Wait for Gradle Sync to finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Your APK will be created at `app/build/outputs/apk/debug/app-debug.apk`.

## Customize Payment Gateway URL
Edit `GATEWAY_URL` in `app/build.gradle.kts` if you deploy the payment gateway to your own domain (for example `https://pay.hylex.shop/?pay=1`).
