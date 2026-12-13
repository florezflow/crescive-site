# Crescive Fit

The English and Swiss German site for Crescive Fit on iPhone and Apple Watch. Open `index.html` or `de/index.html` directly. Both pages use local fonts, scripts and images. There is no build step, account, analytics or browser storage. Visitors without JavaScript can still read the pages and explore the release captures.

## Try the workout

Run `node --test` from this folder. The tests check the workout rules, deadlines, local links and language parity.

The visitor joins Upper A in week 2 with the first bench press set logged. The Watch, large controls and desktop iPhone share one workout in memory. Last week’s 77.5 kg × 10 gives a target of 80 kg × 10. Adjust the load to recalculate the suggested reps, log set two, add 30 seconds or skip rest, then log set three. Answer the exercise question and rate chest volume. Compare next Monday’s set count and reset the demo.

This example has one chest exercise, Focus priority and automatic set changes enabled. Check changes to `assets/workout.js` against `ProgressionKit` and `docs/progression.md` in `florezflow/crescive`. The walkthrough uses a separate workout. It starts paused with reduced motion. Check both languages with touch, keyboard, an expired timer, pause, replay and JavaScript disabled.

## Release assets

The local image `assets/bench.webp` is a generated photograph with blank screens. The device controls sit over it in `assets/home.css`. The two typefaces are self-hosted with their SIL Open Font Licenses in `assets/`. The CF icon, Apple touch icon and favicon come from `docs/brand/web` in the app repository.

Link previews and page logos use a copy of `assets/icon.png` named `assets/crescive-fit-<hash>.png`, where `<hash>` is the first eight characters of the file’s SHA-256 digest. When the artwork changes, use a new filename on all eight pages and keep the old URLs working for earlier shares. The favicon and Apple touch icon use their own hashes in `?v=`.

The gallery uses real screenshots with demo data. For both languages, check these images against each release and update copy, alt text, dimensions and support answers together. Keep the same file names for the site.

| App capture | Website asset |
|---|---|
| iPhone, 03-workout-running | workout-{en,de}.png |
| iPhone, 04-weeks | weeks-{en,de}.png |
| iPhone, 07-history | history-{en,de}.png |
| iPhone, 08-measurements | measurements-{en,de}.png |
| Watch, 01-set-now | watch-{en,de}.png |

The iPhone images are from the 0.38.0 StoreScreenshots test. The Watch images use the existing release captures from the matching set screen in `docs/store/screenshots`. Full-page references in `docs/screens` show both languages at 390 and 1280 pixels wide with reduced motion.

## Hosting and release

GitHub Pages serves the root of `main` at https://crescive.fit. Keep the marketing URL, `/privacy`, `/support`, their `/de/` counterparts and `support@crescive.fit` stable. The app and App Store Connect use them. The 404 pages use absolute base URLs so nested paths work. DNS and mail are managed in `florezflow/florezflow`. See `DNS.md`.

The app is a one-time purchase with no subscription. Keep the prelaunch wording in both languages until the App Store product page is public, then use its official badge and URL. Update the policy date in both languages whenever the policy changes.
