# TailScope Android preview

[Download TailScope.apk](https://raw.githubusercontent.com/SouBeatrizKaroline/HackathonSolanaLongTail_TailScope/android-preview/android/TailScope.apk)

Android 8+ with a current Android System WebView and internet access. The app opens https://tailscope-xi.vercel.app/ with JavaScript and DOM storage enabled. It only requests INTERNET. It does not include Mobile Wallet Adapter, Seeker Connect or transaction signing.

The attached preview was assembled directly as Android binary XML, DEX and resources and signed with a one-time APK v2 test key. It has not been device-tested. SHA-256: 9820d015fd9be48f7fc054332e441e654c60cbbeec5d53a7d8482c47b79557e7

The Java source and workflow are an alternative SDK build with a separate signing key, external link handling and a retry screen. Uninstall the preview before switching builds.
