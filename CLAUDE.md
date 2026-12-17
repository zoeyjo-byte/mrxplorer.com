# MRXplorer — Project Context and Decision Log

This file (and its mirror, `AGENTS.md`) tracks business decisions behind the
MRXplorer site, not just code conventions. Site-restructuring changes are
usually business decisions in disguise — log them here so future sessions
don't have to reverse-engineer *why* the code looks the way it does.

`CLAUDE.md` is the canonical decision log. `AGENTS.md` is a symlink to this
file, so update `CLAUDE.md` only; both paths will stay synchronized.

## What this repo is

Static marketing site (GitHub Pages) + a separate Netlify checkout app
(`class-checkout/`) for MRXplorer's live virtual AI classes for market
researchers. See `mrxplorer-build-plan.md` for the original architecture
writeup and `remaining-tasks.md` for the open task queue.

Two sources of truth drive what's actually for sale and when:

- `class-checkout/netlify/functions/catalog.js` — the **only** place that
  decides what's purchasable. If a class/cohort has no entry in `CATALOG`
  there, checkout rejects it server-side (see
  `create-checkout-session.js`, which does `CATALOG[item.name]` and fails
  closed on a miss). A class can be fully present on a page and still be
  unbuyable if it's missing here — that's the intended kill switch.
- `data/schedule.json` — the only place that decides class/cohort dates.
  `scripts/generate-schedule.mjs` reads it (plus
  `data/schedule-overrides.json`) and regenerates `data/generated-schedule.json`,
  `data/holiday-review.md`, and the embedded `GENERATED_SCHEDULE` /
  `GENERATED_COHORTS` blocks inside `class-checkout/index.html` and
  `class-checkout/leaders.html`. Run it after every edit to either JSON file.

## Decision Log

Most recent first. Each entry: **Decision**, **Why**, **Constraint**,
**Status**.

### 2026-12-16 — Favicon replaced with sharp three-stars image

- **Decision:** Every favicon reference now points to the owner-supplied
  `assets/sharp3stars.jpg` (1024×1024 painted three-stars on white),
  replacing `assets/3-star-favicon.svg`. The old SVG is unreferenced but
  kept in assets.
- **Why:** Owner wanted a sharper favicon treatment of the three-star
  mark.
- **Constraint:** Swap was mechanical across 21 HTML files plus
  `_layouts/rebuild.html` (which serves every rebuild-based page); links
  that declared `type="image/svg+xml"` were updated to
  `type="image/jpeg"`, and one relative `../../assets/` href was
  normalized to the absolute path. `_archive/` untouched.
- **Status:** Applied on 2026-12-16. On 2026-12-17 a 48×48 derivative
  (`assets/sharp3stars-48.jpg`, ~1.6KB) was generated with `sips` and all
  favicon links now point at it; the 1024×1024 original
  (`assets/sharp3stars.jpg`) stays in assets unreferenced as the source
  file.

### 2026-12-15 — Retire the cubes logo everywhere

- **Decision:** The old orange/navy cubes logo no longer appears on the
  site. Social share images (og:image, twitter:image) on every live page,
  the AEO Organization schema logo/image in `_includes/site-schema.html`,
  and the article generator's ImageObject now use the opaque
  `assets/1200x630whitebkgnd.png` (full new logo on a 1200×630 white
  canvas). The earlier transparent-background card
  (`assets/1200x630social.png`) is kept in assets but unreferenced — dark
  social clients rendered the black "MR" poorly on transparent
  backgrounds. Inline
  logo spots that still showed the old mark — `classes/leaders.html` nav,
  `404.html`/`iiexna-hello.html` footers, and the two `class-checkout`
  pages — now use `assets/mrxplorer-logo-purple.png` (full logo with
  tagline); on the three dark legacy footers it sits in a small white
  rounded chip for contrast. Favicons were already the three-star SVG
  everywhere. The rebuild header/footer already used
  `assets/rebuild/logo.webp`.
- **Why:** Owner noticed the retired cubes logo was still appearing; tiny
  usages should use the three-star mark and header/footer should use the
  full new logo with tagline.
- **Constraint:** `scripts/generate-articles.mjs` was updated in the same
  pass so regeneration does not reintroduce the old logo. `_archive/` and
  the old logo files themselves are untouched — the files
  (`mrxplorer-logo.png`, `-social`, `-white-text`, `-full.svg`) remain in
  `assets/` but are unreferenced by live pages.
- **Status:** Applied across 23 live files on 2026-12-15. Owner may later
  want a white-text version of the new logo to replace the white-chip
  treatment on dark legacy footers.

### 2026-12-11 — Policycheck gets a dedicated download page

- **Decision:** The owner-uploaded Policycheck skill files
  (`assets/policycheck.skill` for Claude, `assets/policycheck.md` for any
  other LLM) are presented on a dedicated page at `/policycheck/`. The page
  explains what a run produces (sourced red flags, verdict per use case,
  consent-flow check, vendor questions), lists key checklist areas, and
  gives one download/paste card per version. Policycheck is also listed on
  `tools.html`, in `llms.txt`, and in `sitemap.xml`.
- **Why:** The article the owner is writing links to the skill; a friendly
  URL with usage instructions is better than linking the raw files
  directly. Owner later asked for explicit install steps per platform, so
  the page also explains what each hero button does (download vs. open
  markdown) and gives step-by-step install instructions for Claude
  (attach the .skill file in a chat and ask Claude to create and save the
  skill — owner prefers this to the manual Settings upload flow),
  ChatGPT Plus+ (attach the
  .md to Codex with the owner-supplied verbatim install prompt for
  `~/.agents/skills/research-platform-policy-review/SKILL.md`), ChatGPT
  without Codex / generic assistants (paste into project or custom GPT),
  Gemini (create a Gem with the instructions), and Copilot Studio (paste
  into agent Instructions, with a license/availability caveat).
- **Constraint:** Uses the `rebuild` layout and `mrx-*` classes to match
  the current site design. The raw file URLs
  (`/assets/policycheck.skill`, `/assets/policycheck.md`) stay valid for
  direct linking. The tool is a review aid, not legal advice — the page
  says so, and no purchase or coaching outcome is implied.
- **Status:** Page created, tools-page card, sitemap entry, and llms.txt
  listing added on 2026-12-11. Per owner preference, the hero uses two
  version cards (For Claude / For any other AI, each with its own link and
  what clicking does) instead of standalone CTA buttons. On 2026-12-14 the
  owner rewrote the ChatGPT install flow (Settings → Plugins → + Add →
  Create Plugin → upload the skill file; invoke via the + menu in the chat
  box), replacing the earlier Codex prompt flow, and uploaded
  `assets/policycheck.zip` (folder `research-platform-policy-review/SKILL.md`)
  as a zip alternative. The five install cards were moved to the top of the
  page, directly under the hero; the Codex card and the separate install
  section were removed.

### 2026-12-06 – Consolidate the class catalog and collect waiting-list interest

- **Decision:** Offer 12 planned classes and one business acumen pathway hub. The five retired class URLs are removed without redirects.
- **Why:** Waiting-list submissions show demand for individual classes and help decide which to prioritize.
- **Constraint:** AI Foundations self-guided access will cost $125 USD once, with a weekly open office hour. Collect waiting-list interest before listing dates or accepting payment. Fractional insights leadership starts at $10,000 USD per month.
- **Status:** Prepared for copy review and publication.

### 2026-12-05 — Set team development timelines and link to each team assessment

- **Decision:** The team skills assessment takes four weeks, including surveys and individual conversations. Focused workshops are in person or virtual and run for at least four hours. Learning program design takes six weeks including the assessment, with delivery scheduled to fit the team.
- **Why:** Teams can see how much time to set aside and choose the assessment that fits their goals.
- **Constraint:** Teams links directly to each tool with the team path preselected. Fractional leadership uses the conversation call to action.
- **Status:** Updated in the rebuild preview.

### 2026-12-05 — Set a six-month timeline for fractional leadership

- **Decision:** Present fractional leadership as a six-month engagement to establish a new insights team.
- **Why:** The timeline makes it clear when team design, hiring, training and handoff happen.
- **Constraint:** Months 1–2 cover discovery, team design, role descriptions, recruitment and onboarding plans. Months 3–4 cover first hires, onboarding, training and technology. Months 5–6 cover work processes, routines, documentation and handoff.
- **Status:** Updated in the rebuild preview.

### 2026-12-04 — Reposition around insights workforce development

- **Decision:** Add fractional leadership, team development, individual coaching and a prelaunch class catalog. Individual coaching is $1,200/month for weekly one-hour sessions on a month-to-month basis. Arrange introductory conversations by email.
- **Why:** Visitors need clear pathways for their own development, their team's skills, or hands-on insights leadership.
- **Constraint:** Classes are coming soon, with self-guided delivery and open office hours planned. Collect interest without opening checkout or promising dates. Keep Pages hosting and use the existing Netlify Functions, Blobs and Resend stack for lead forms. Preserve assessment response handling and newsletter/article content.
- **Status:** In preview. Production form delivery depends on deploying the site-interest function and verifying email delivery.

### 2026-12-03 — About page repositioned around skill-gap coaching narrative

- **Decision:** The About page narrative now leads with the owner's
  positioning statement: helping insights professionals bridge skill gaps
  with **coaching and training on AI, business understanding, and strategic
  consulting**, backed by 20+ years building insights teams, senior
  leadership roles in agencies and research technology firms, and constant
  learning — plus the "safe space to explore and learn" passion statement.
  Supporting biography (Microsoft, Course5/Ipsos, insights-tech background,
  community roles, hobbies) follows in first person.
- **Why:** The old page mixed third-person career listing with coaching
  copy and read as scattered. Owner supplied new narrative copy to make the
  page cohesive and to broaden the framing beyond AI-only coaching.
- **Constraint:** Page meta description, Open Graph/Twitter descriptions,
  and JSON-LD `Person`/`WebPage`/`ProfilePage` descriptions were updated to
  match so AEO/social excerpts stay in sync with the visible narrative.
  The "Why one-on-one coaching?" section echoes the same three skill areas
  and safe-space framing. No nav, CTAs, or pricing changed.
- **Status:** Applied to `about.html` on 2026-12-03.

### 2026-12-03 — 1:1 coaching price reduced to $1,200/month

- **Decision:** The one-on-one AI coaching offer is now **$1,200 USD
  monthly** (was $1,500). The rest of the offer is unchanged: weekly
  private 60-minute session, initial three-month engagement.
- **Why:** Owner set a new price point for the coaching offer.
- **Constraint:** Price appears in `index.html` (meta description, JSON-LD
  `Service`/`Offer` schema, and the `#start` offer section), `llms.txt`,
  and `experiments/coaching/index.html`; keep all of them in sync. Coaching
  has no checkout integration, so there is no catalog entry to touch.
- **Status:** Applied to all price mentions on 2026-12-03.

### 2026-12-03 — Brand assessment PDFs and simplify booking CTAs

- **Decision:** Both assessments use a shared PDF renderer with the existing MRXplorer wordmark, purple/pink/yellow palette, embedded serif/sans typefaces, highlighted learning topics, numbered answers, repeated headers, page numbers, and a booking link in each footer. Remove the helper sentence beneath the website's booking button.
- **Why:** Owner requested a readable, branded reference document rather than unformatted black-and-white text, and a cleaner booking CTA.
- **Constraint:** Browser downloads and email attachments use the same renderer and complete report content. PDF assets and libraries are self-hosted and loaded on demand. Download errors are handled explicitly; anonymous-research and contact-consent behavior stay unchanged. Only the notification success notice is removed, not response collection.
- **Status:** Published through existing Pages and Netlify integrations. Profile/answer pages visually inspected; embedded fonts, pagination, long answers, browser downloads, copy-only consent, delivery retries, and email attachment generation checked. Live downloads passed for both assessments; a labeled live branded-PDF test returned received/notificationSent/copySent. Inbox placement is not verified.

### 2026-12-03 — Remove owner-notification success messages from assessment results

- **Decision:** Both assessments omit the “responses were received and Z was notified” success notice. Hide the delivery panel entirely after successful submission unless a PDF email was requested; in that case confirm only that PDF email.
- **Why:** Owner feedback: the notification notice can imply identifying information was shared even for anonymous respondents.
- **Constraint:** Keep response collection, anonymous research disclosures, optional contact consent, and email behavior unchanged. Surface pending/failed delivery with retry and PDF download, without naming the owner in those messages.
- **Status:** Updated for publication through the existing GitHub Pages workflow.

### 2026-12-03 — Rebuild business acumen around business context and recommendations

- **Decision:** Replace the original scored `/business-acumen` quiz with a contextual individual/team interview based on the owner interview. Cover work setting/remit, business context, missing-information routes, evidence, access constraints, an ad-test or portfolio/TURF example, recommendation rationale, uncertainty, barriers, and priorities. Give a descriptive coaching profile and suggested learning topics, not a numerical score.
- **Why:** The primary learning goal is recognizing missing business context, knowing what to ask and whom to ask, then constructing a defensible connection from a finding to a business outcome. Agency, consulting, independent, and brand-side respondents need different routes to context.
- **Constraint:** Do not grade confidence, direct access to finance/strategy, or ability to invent a sales-lift estimate. The scenario is an exploration of information needs, not a single-answer test. Keep the AI assessment unchanged. Use the same anonymous-research disclosure and separate PDF-copy/contact-consent choices; no price or course availability is implied. Completed responses use a separate private `business-acumen-responses` store and the existing Netlify/Resend service.
- **Status:** Implemented with PDF download, optional PDF email, owner notifications, validation, and consent checks. Individual/team and ad/portfolio browser paths, editing, mobile layouts, PDF generation, and delivery-error recovery passed. Published through existing GitHub Pages and Netlify integrations. Live synthetic completion returned received, notificationSent, and copySent; a replay returned the existing receipt. Email-service acceptance is verified, not inbox placement.

### 2026-12-03 — Clarify anonymous research use in assessment notices

- **Decision:** The opening explains that answers are captured anonymously unless visitors choose to share contact information at the end. The completion notice describes continued research on the state of skills in the insights industry, with contact details included only by consent.
- **Why:** Owner requested clear research-purpose language and removal of the PDF/delivery-failure explanation from the sharing notice.
- **Constraint:** This is a copy update. Existing optional contact consent, copy-only email handling, response collection, PDF generation, and delivery-error feedback remain in place.
- **Status:** Updated for publication through the existing GitHub Pages workflow.

### 2026-12-03 — AI fluency assessment becomes a contextual coaching interview

- **Decision:** Rename `/quiz` to “AI fluency assessment.” Add individual/team and self-employed/organization paths, usage and subscriptions, prompting, troubleshooting, verification, research-tool distinctions, workflow support, data boundaries, goals, and barriers. Non-users take a short monthly Basics-class interest path. Results are descriptive coaching profiles and learning topics, with complete answers downloadable as a PDF; no overall numerical score.
- **Why:** Tool access, usage frequency, personally building automations, and fluent judgment are different. The assessment should expose coaching starting points without rewarding subscription spend or penalizing reliance on organizational IT.
- **Constraint:** Completed answers are disclosed as shared with MRXplorer. Name/email remain optional. Email-copy permission is distinct from permission for Z to contact someone about training/coaching. Copy-only addresses are used for delivery, omitted from owner notification and stored response records. No sensitive client/participant information is requested. The Basics path registers interest only: it adds no purchasable class, price, or schedule. Suggested learning modules are topics, not published courses.
- **Status:** Published through GitHub Pages and the existing automatic Netlify deployment. Live synthetic completions returned received/notificationSent, and the optional-copy test also returned copySent. PDF downloads, consent boundaries, and retry behavior passed automated checks. Delivery failures remain visible with retry and PDF download available. Provider acceptance is verified; inbox placement is not.

### 2026-12-03 — Business-acumen redesign begins with an owner interview

- **Decision:** Do not rewrite the business-acumen questions until the owner's meaning and coaching goals are established. The eventual assessment will support individual and team responses.
- **Why:** Acumen means connecting research findings to strategy and commercial outcomes, beyond reporting a winning ad or TURF result. Owner identifies confidence translating findings into business implications as the biggest gap, alongside holding sales and other evidence together.
- **Constraint:** Do not equate confident numerical sales-lift estimates with sound judgment. Explore assumptions, missing context, uncertainty, and brand-owner decisions. Existing questionnaire remains unchanged pending the interview.
- **Status:** Owner interview established the priorities: recognize missing business context, know what to ask and who to ask, then construct defensible recommendations. Confidence coaching is outside scope. Cover agency/consulting and brand-side insights, with potential later use for other professionals moving into strategy. Question drafting has not started.

### 2026-12-02 — Two practical assessments support coaching conversations

- **Decision:** Restore `/quiz` as AI fluency/readiness and add `/business-acumen` for connecting insights to business strategy. Feature both in Free Tools, preserving the seven-item navigation and the existing Workflow Diagnostic.
- **Why:** Help insights professionals identify practical development priorities and bring a concrete starting point to a conversation with Z.
- **Constraint:** These are self-reported reflection tools, not validated tests or certifications. Each has eight questions across four dimensions, transparent scoring, and tailored next steps. Answers remain in page memory; no lead gate or answer submission. No booking calendar is configured, so booking CTAs use the existing email address to arrange time. Retired class content remains archived; checkout is untouched.
- **Status:** Implemented for publication through the existing main-branch GitHub Pages build.

### 2026-11-19 — Standardized top navigation on every live page

- **Decision:** Every published page carries the same seven-item top menu,
  in this order: **Home · About · Free Tools · How Coaching Works ·
  Newsletter · Articles · Contact**. "How Coaching Works" links to the
  homepage's `#how` section (there is no standalone page for it). The
  homepage keeps its "Let's talk" button at the end of the menu.
- **Why:** Menus had drifted: `tools.html` and `newsletter.html` listed
  "AI coaching" twice, `articles/index.html` also duplicated it, the
  homepage only had in-page anchors, and `classes/leaders.html` still
  showed the retired Classes/Quiz menu. Owner asked for one consistent set.
- **Constraint:** The old "AI coaching" nav item (→ `/#start`) was replaced
  by "How Coaching Works" (→ `/#how`); the `#start` offer section is still
  linked from page CTAs and the homepage button. The paused-Leaders and
  retired-quiz comment markers stay in the nav markup per the 2026-07-27
  decision. `quiz.html`, `classes.html`, and `class-checkout/index.html`
  are redirect stubs with no nav. The Netlify checkout app
  (`class-checkout/success.html`, `leaders.html`) keeps its own minimal
  nav since it is a separate app and excluded from GitHub Pages.
- **Status:** Applied to all 17 live pages on 2026-11-19.

### 2026-10-12 — One-on-one AI coaching replaces active cohorts

- **Decision:** Position Z as an AI coach for insights professionals at any level of AI comfort or fluency. Offer personalized weekly 60-minute coaching at $1,500 USD monthly, initially for three months. Feature AI News and MRX, AI Tips for MRX, the 2026 Insight250 award, TMRE/IIeX speaking, and NGLCC certification.
- **Why:** No cohorts are currently running. The owner wants the site focused on working directly with Z, with a sustainable monthly coaching business.
- **Constraint:** Preserve retired content; copies of replaced pages and schedule data are in `_archive/cohorts-2026-10-12/` (excluded from GitHub Pages). Comment out catalog entries. Coaching inquiries use email until a scheduling link is supplied. No coaching payment integration is assumed.
- **Status:** Prepared locally for GitHub Pages. Legacy class and quiz entry points direct visitors to coaching; cohort checkout catalog is disabled. Separate Netlify checkout changes must also be deployed to disable its live catalog.

### 2026-08-18 — Active Beginner offering is six weeks

- **Decision:** Treat the live, purchasable Beginner offering as the **AI Beginners 6-Week Cohort ($395)**. The Intermediate offering remains the **Intermediate AI 6-Week Cohort ($995)**.
- **Why:** The active classes page, checkout catalog, schedule data, and quiz all use the six-week Beginner name. The homepage's old four-week label and the earlier restructuring notes were stale relative to the current source-of-truth files.
- **Constraint:** Keep the quiz, homepage, classes page, checkout, catalog, and schedule aligned to the active catalog names and prices. Historical restructuring notes may retain their original wording as historical context.
- **Status:** Applied to active website copy and quiz logic on 2026-08-18.

### 2026-07-27 — Classes catalog reduced to cohort-only (Beginner + Intermediate)

- **Decision:** Stop selling everything except two products: the
  **AI Beginners 4-Week Bundle (cohort)** and the **Intermediate AI 6-Week
  Cohort**, both on their existing September 2026 start dates. Everything
  else comes off the site as a purchasable/registerable offering:
  - All individual (non-cohort) Beginner and Intermediate classes.
  - The entire Leaders track — both its individual classes and its
    6-week Leadership Cohort.
- **Why:** Owner wants to narrow the live offering while deciding the
  future shape of the individual-class format. The individual classes may
  become recorded/on-demand classes instead of live virtual sessions, but
  that decision needs more time — this restructuring should not be read as
  "individual classes are cancelled forever," only "paused, pending a
  format decision."
- **Constraint:** No class content may be deleted. The default removal
  technique is to comment it out in place (`<!-- -->` in HTML, `//` in JS)
  rather than delete it, so removed sections stay in the same file and can
  be restored without guessing where they went. The Leaders track's own
  pages (`classes/leaders.html`, `class-checkout/leaders.html`) are left
  completely untouched as files — every *link* to them elsewhere on the
  site is commented out instead. The two Leaders files stay at their paths,
  but their visible offering sections and registration controls are commented
  out in place and may show an unavailable message, so direct visitors do not
  see an active offering. Their catalog/schedule entries are commented out too
  so nothing is purchasable. The only exceptions, where the file format has
  no useful comment syntax, are strict JSON/plain-text data and the
  individual-class JSON-LD `Course`/`Offer` objects. Those entries are copied
  verbatim into `content/classes-archive/` before being removed from live
  output, as specified in `classes-restructure-plan.md`.
- **Status:** Cohort-only implementation and audit fixes are complete in the
  current worktree as of 2026-07-27. Final commit and live Stripe walkthrough
  are still pending. Site is cohort-only: Beginner ($395, 4-week) and
  Intermediate ($995, 6-week). Leaders-track removal is firm; individual class
  removal is temporary pending the live-vs-recorded format decision — do not
  build a recorded-class version until the owner decides to move forward.

<!-- Add new entries above this line, most recent first. -->
