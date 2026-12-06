# Crescive website

Static English and Swiss German pages for the Crescive iPhone and Apple Watch app: home, privacy policy, support and a 404 page. No build step and nothing from other servers (no fonts, scripts or analytics). Open `index.html` locally.

## What the App Store and the app rely on

| URL | Used for |
|---|---|
| `https://crescive.fit` | Marketing URL in App Store Connect; "Website" in the app's Settings |
| `https://crescive.fit/privacy` | Privacy Policy URL in App Store Connect; "Privacy policy" in the app's Settings |
| `https://crescive.fit/support` | Support URL in App Store Connect |
| `support@crescive.fit` | "Contact support" in the app's Settings and on these pages |

The app's links are in `App/Services/AppLinks.swift` of `florezflow/crescive`. Keep these paths: GitHub Pages serves `privacy.html` at `/privacy`. German versions are under `/de/`.

## Hosting

GitHub Pages, deployed from `main`, folder `/` (root). The site is served at https://crescive.fit (the `CNAME` file). The 404 pages use a base URL so their links resolve from nested missing paths; it and the Open Graph image URLs point at `https://crescive.fit`.

DNS and mail are managed in Marco's florezflow repository: see `DNS.md`.

## Before launch

- Send a test mail to `support@crescive.fit` and check that it arrives.
- Replace "Coming soon to the App Store" on both home pages with the App Store badge and link.
- Screenshots on the home page, once the store screenshots exist.
- If the privacy policy changes, change the date at its top, in English and German.
