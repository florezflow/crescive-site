# Crescive Fit

The English and Swiss German site for Crescive Fit on iPhone and Apple Watch. Open `index.html` or `de/index.html` directly. Both pages use local fonts, scripts and images. There is no build step, account, analytics or browser storage. Visitors without JavaScript can still read the pages and explore the release captures.

## Try the workout

Run `node --test` from this folder. The tests check the workout rules, deadlines, local links and language parity.

The visitor joins Upper A in week 2 with the first bench press set logged. The Watch, large controls and desktop iPhone share one workout in memory. Last week’s 77.5 kg × 10 gives a target of 80 kg × 10. Adjust the load to recalculate the suggested reps, log set two, add 30 seconds or skip rest, then log set three. Use the large controls to undo either new set. Its values stay in place for correction and the rest timer stops. The volume question previews next Monday’s set count for each answer. Choose an answer, compare the result and reset the demo.

This example has one chest exercise, Focus priority and automatic set changes enabled. Since 0.39.0 the app asks for the volume alone when a muscle group has a single exercise that day, so set three leads straight to the volume question. Far too little and a bit too little plan four sets, just right three, too much two. Check changes to `assets/workout.js` against `ProgressionKit` and `docs/progression.md` in `florezflow/crescive`. The walkthrough uses a separate workout and has five steps. It starts paused with reduced motion. Check both languages with touch, keyboard, an expired timer, pause, replay and JavaScript disabled.

## Release assets

The local image `assets/bench.webp` is a generated photograph with blank screens. The device controls sit over it in `assets/home.css`. The two typefaces are self-hosted with their SIL Open Font Licenses in `assets/`. The CF icon, Apple touch icon and favicon come from `docs/brand/web` in the app repository.

Link previews and page logos use a copy of `assets/icon.png` named `assets/crescive-fit-<hash>.png`, where `<hash>` is the first eight characters of the file’s SHA-256 digest. When the artwork changes, use a new filename on all ten pages and keep the old URLs working for earlier shares. The favicon and Apple touch icon use their own hashes in `?v=`.

The gallery uses real screenshots with demo data. For both languages, check these images against each release and update copy, alt text, dimensions and support answers together. Keep the same file names for the site.

| App capture | Website asset |
|---|---|
| iPhone, 01-set-focus | focus-{en,de}.png |
| iPhone, 02-next-week | next-week-{en,de}.png |
| iPhone, 03-record | record-{en,de}.png |
| iPhone, 05-workout-running | workout-{en,de}.png |
| iPhone, 06-weeks | weeks-{en,de}.png |
| iPhone, 07-summary | summary-{en,de}.png |
| iPhone, 09-history | history-{en,de}.png |
| iPhone, 10-measurements | measurements-{en,de}.png |
| Watch, 01-set-now | watch-{en,de}.png |

The images are unchanged copies from `docs/store/screenshots` in the app repository (`iphone-{en,de}`, `watch-{en,de}`), taken with 1.11.1. `scripts/screenshots.sh` there takes them again. Full-page references in `docs/screens` show both languages at 390 and 1280 pixels wide after the entrance animations finish.

## Hosting and release

GitHub Pages serves the root of `main` at https://crescive.fit. Keep the marketing URL, `/privacy`, `/support`, `/imprint`, their `/de/` counterparts (`/de/impressum`) and `support@crescive.fit` stable. The app and App Store Connect use them. The 404 pages use absolute base URLs so nested paths work. DNS and mail are managed in `florezflow/florezflow`. See `DNS.md`.

The app is free to download: 21 days of trial, then a one-time unlock, no subscription. Keep the prelaunch wording in both languages until the App Store product page is public, then use its official badge and URL. Update the policy date in both languages whenever the policy changes. The policy and the support answers were last compared with 1.11.0. The policy speaks in the first person and promises to delete support emails within 12 months.
