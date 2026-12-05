# 21T — class section site

Live at https://vallecertobey17-coder.github.io/21T/ once GitHub Pages is on (Settings → Pages → Deploy from branch → main / root).

## GitHub Pages hosting + admin login
The site is set up to live at `https://vallecertobey17-coder.github.io/21T/`.

**Admin login (username + password):**
1. Make a GitHub token once: GitHub → avatar → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**. Name it `21T admin`, choose **Only select repositories → 21T**, set **Repository permissions → Contents: Read and write**, generate, and copy it.
2. Open the site → footer **Admin panel** → **First-time setup**. Paste the token and choose your own username and password (12+ characters, letters and numbers).
3. From then on, log in with just that username and password. The token is stored only in encrypted form (`admin-vault.json`, AES-256-GCM with a key derived from your password via PBKDF2-SHA256, 600,000 rounds), so it's useless without the password.
4. Add officers under **Admin accounts** (each gets their own username and password). Remove them there to revoke access. If someone leaves on bad terms, also delete and regenerate the GitHub token, then run First-time setup again.

Each **Save** commits `data.js`; photo uploads go to `img/uploads/`. GitHub Pages republishes in about a minute.

## Going live checklist
Fill these in `data.js`, then set `SAMPLE_DATA` aside (delete it, or just leave the toggle on "real data").

- [ ] **Section info:** program, university, year level, A.Y., semester.
- [ ] **Class contact channel,** plus who handles corrections and opt-outs.
- [ ] **Approved class social links.**
- [ ] **Officers:** real roles only, with responsibilities and approved photos.
- [ ] **Classmates:** only those who agreed to be listed, with their preferred name and optional photo, interests and quote.
- [ ] **Timetable:** from the official schedule, with no private meeting links.
- [ ] **Deadlines:** real due dates and instructions.
- [ ] **Announcements:** each with a date and source. Mark `pinned` or `priority` only when it's justified.
- [ ] **Events:** dates and public details only.
- [ ] **Achievements:** shared class milestones only; no grades or honours without permission.
- [ ] **Academic recognitions:** add each entry only with that student's permission. The "Add a recognition" form on the site creates a copyable entry for `recognitions` in data.js.
- [ ] **Memories:** consented photos, with captions and alt text.
- [ ] **Art rights:** some effect art carries an artist signature (including LIGHTSOUL), and the comic backdrop has an AndroVid watermark. Confirm permission or swap in licensed copies before the site goes public.
- [ ] `isOfficial` stays `false` unless the university explicitly authorizes the site.

## Notes
- Freedom Wall notes and deadline ticks are stored only in each visitor's browser. There's no server, so nothing is shared between visitors. A shared wall needs a backend, such as a form service or a database.
- Fonts: Russo One for headings, Poppins for body text (Google Fonts).
- Motion respects the "reduce motion" setting.
