# Hive Help — High-fidelity prototype

## Open or deploy
Extract this ZIP. Open `index.html` in a browser, or serve this folder (e.g. `python -m http.server 8000` then open http://localhost:8000). For GitHub Pages, copy these files and folders to the root of the existing repository, keeping the original mid-fidelity version in a separate branch or backup. The project remains static HTML/CSS/JS, with no build step. It includes the original catalog and sample data.

Register with a fictional 8-digit N number, or sign in with a fictional Humber email and a 6+ character password. Do not use real credentials or student IDs. The logo spaces are intentionally empty; replace `.logo-slot` in the HTML and the placeholder SVG in `icons/` with the final artwork.

## Demo walkthrough
1. Sign in with a fictional account; read the one-time introductory tour. Reopen the tour from Dashboard.
2. Use Find class notes and open/download a note. Share a note with text and an optional small local attachment.
3. Open Questions, filter to Needs an answer, and post a new question with the demo notification checked.
4. Open the notification bell and select the demo alert. Reply to the question and mark it answered. This demonstrates both roles; no real recipients are notified.
5. Open Spaces and browse notes/questions in a pre-existing course. Create a custom study space and add notes/questions using its name.
6. Open Assignments; expand the check/flag explanation, mark a task complete and flag a priority. Study events remain available in the menu, rather than competing for space on Home.

## Scope and evidence
- Derek: onboarding, fewer cards, clearer language and separated tabs.
- Arel Usta: visible app identity and account, clearer homepage, explicit assignment check/flag help.
- Robert Blain: streamlined home, ask/answer workflow and a simulated program alert.
- Student feedback is from the signed mid-fidelity reviews. No high-fidelity participant testing has been conducted yet.
- All data is sample/local browser storage. Login, student registration, course catalog, custom spaces and notifications are prototype simulations, not Humber integrations. Real enrolment, permissions, moderation, multi-user synchronisation, actual push notifications and institutional feasibility require later validation. Clear this site's browser storage to reset. Browser execution was blocked by the authoring environment; JavaScript syntax was checked. Verify the demo walkthrough in your own browser before submitting.

## V2 changes
Dashboard includes recent and saved cards, flagged assignments, Buzz Notes toggle, reminders and shared calendar. Choose a date on the calendar to view its items. The sign-in email suggests @humber.ca. Registration accepts eight digits after a fixed N. Use fictional account data only. The data is still local to this browser, not actual student authentication or shared accounts. Colour and logo remain provisional.

## V3 revision
- Full-page welcome and registration scrolling; larger shared-H opening graphic and honey-to-cream gradient.
- Restored yellow header and navigation, with a honeycomb greeting card.
- Dashboard: one horizontally scrolling row containing bookmarked notes/questions, flagged assignments/reminders/events, and local notifications. Choose a category in the filter. Arrow controls supplement swipe/trackpad scrolling.
- Quick tour and assignment checklist links are below the row. Local reply and answered-status updates can appear in notifications for saved or own questions.
- Existing prototype functionality and local storage model remain in place. Use sample credentials and IDs only. No real Humber integration.

## V4 finishing touches
- Five initial dashboard cards: two saved notes, one saved question, one flagged assignment and one notification. There is no cap on additional saved or flagged items.
- V4 starts from a new local storage key so V1–V3 test bookmarks do not carry into the initial demo. Earlier stored state is not deleted; V4 changes persist separately. Saved sign-in profile information remains available.
- Sign-in gradient now matches the warmer, softer dashboard gradient. All other layouts and controls are unchanged.

## Mobile app edition (separate from V4 desktop)
This is a Progressive Web App (PWA), a mobile-first version of the approved V4 prototype. It is not a compiled Android APK or iOS native app. Keep the existing desktop site unchanged; deploy the contents of this ZIP to a new `app/` directory in your existing GitHub Pages repository. After the repository has published the new directory, open `https://boluwatife1407.github.io/Hive_Help/app/` on a phone. Alternatively, serve this folder separately via HTTPS or localhost. Directly opening index.html previews the interface but cannot install the PWA.

- Android: open in Chrome and choose Install app/Add to Home screen in the browser menu, or use Install Hive Help in the app drawer when available.
- iPhone: open in Safari, tap Share, then Add to Home Screen. The installed app can open in its own standalone window.
- A service worker caches the local app shell and sample dataset after the first successful online load. Offline functionality is intended for local sample content only; test on your device before relying on it.
- The provisional navy H on honey yellow is only the installation icon; replace `icons/app-192.png` and `icons/app-512.png` when the final logo is chosen. The in-app logo placeholders and welcome graphic stay as approved in V4.
- The app has its own local storage keys and a five-card starter state. Changes persist locally, but are not synchronized to the desktop website or other devices. Real account authentication, cloud sync, push messaging and App Store publication are not included. Use fictional credentials only.
- Browser navigation was blocked by the authoring environment. Static and JavaScript syntax checks were completed; installation, offline behavior and real mobile interactions are not live-tested.
