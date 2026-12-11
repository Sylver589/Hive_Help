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

## V5 — one responsive website + mobile app
Deploy all files from this ZIP at the root of the existing GitHub Pages site, replacing the previous versions of matching files. The same URL adapts to the available screen: desktop retains the original V4 layout (including sidebar on wide displays); narrow screens and touch tablets use the mobile app navigation. There is no separate app URL to maintain. Remove an obsolete app/ directory if you previously deployed it and no longer need it. A responsive viewport on desktop also previews the mobile layout.
- Registration: search by program name, multiple words, or common acronyms, then select from the shortened native list. Clear restores the full catalog.
- Calendar: the selected date's agenda appears above the month grid; selecting a date updates it immediately. If the agenda is above the visible scroll area, the calendar scrolls back to it.
- Uses the V4 browser storage keys; if no V4 state exists, the previous mobile state can be recovered. Fresh browsers get the same five-card demo. No cross-device synchronization or real student authentication. Use fictional data only.
- The same site supports optional PWA installation on compatible phones (Android: browser menu / Install app; iOS: Safari Share / Add to Home Screen). HTTPS or localhost is needed for the service worker. The provisional H icon is unchanged. Do not use real credentials. Offline installation should be checked on a physical device.

Validation: JavaScript syntax, catalog filter matching, HTML resource links, and calendar document order were checked. Local browser navigation was blocked, so responsive rendering, live interactions, installation and offline behavior still need a device/browser check.

## V6 — phone-shaped website preview
This is still a single static website. On desktop-sized screens the existing mobile-style interface is centered inside a dark phone frame, with content scrolling within the frame. On phones and the original mobile/tablet breakpoints, the edge-to-edge V5 layout is unchanged. No separate app or native build is required. The optional browser home-screen feature on mobile remains as in V5; desktop does not show an install action. The program search, calendar agenda, five-item seed, and local storage keys are unchanged. Replace the matching files in the GitHub Pages root, including the new `css/phone-frame.css` and updated `sw.js`.

V6 validation: JavaScript syntax and CSS parsing pass. Chromium rendered isolated HTML/CSS for the login, registration and dashboard layouts at 1440 × 900 and 390 × 844; the desktop frame was centered, mobile was edge-to-edge, and bottom navigation was six columns in both. Live local navigation is blocked in the authoring environment, so sign-in and full interaction testing remain for a deployed browser.

## V7 — Phone proportions
Desktop uses a fixed 390 × 844 logical screen with a 6px black bezel (402 × 856 total), scaled uniformly to fit the viewport. Status bar and notch are decorative and desktop-only. Actual mobile layout, app features and local storage are unchanged. Replace all files, including the updated service worker and phone-frame script.

## V8 branding
Uses supplied navy, cream and yellow marks on the app header, navigation drawer, welcome tour and browser/app icon. Existing welcome wordmark, data keys, phone frame and features are unchanged.

## V11 — Welcome artwork
The approved welcome graphic is cropped to its visible alpha bounds (no change to the artwork), centered and scaled to fill the available width, capped at 540px in presentation view. The service worker caches the new graphic. Existing functionality and saved data are unchanged.
