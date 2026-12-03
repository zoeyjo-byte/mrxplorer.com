# Business acumen assessment

The GitHub Pages page `/business-acumen` uses `business-acumen-model.mjs` for its questions, validation, descriptive coaching profile, and PDF text. The first filters are individual/team and work setting (brand-side, agency/consultancy, independent, other). The scenario choice switches between an ad test and a product-portfolio/TURF example; changing it removes the previous scenario's answers. Team experience is asked only on the team path.

There is no overall score. Role, information access, and confidence producing numerical sales estimates are not scored. The six result areas are business context, finding missing context, combining research and commercial evidence, defensible recommendations, uncertainty, and the learning priority. Suggested module names are curriculum topics, not promises of available courses.

## Response service

The existing Netlify checkout project automatically deploys `class-checkout/netlify/functions/business-acumen.mjs`. The function imports the root model through esbuild and handles `/api/business-acumen` via the existing API rewrite.

- Uses existing `RESEND_API_KEY` and verified `RESEND_FROM_EMAIL` (fallback `updates@mrxplorer.com`), in Functions scope.
- Stores completed response documents privately in `business-acumen-responses`, keyed by submission UUID. Browse in the Netlify project's **Data & Storage > Blobs**. There is no public read endpoint.
- Emails the owner a response report and PDF. Optional recipient copies also carry the PDF.
- Contact consent is independent of requesting a PDF copy. Without contact consent the stored response has no name/email and the owner notification excludes the copy-only recipient address. The email service necessarily processes the recipient address for delivery.
- Applies the existing production-origin policy and per-IP/domain rate limit. UUID plus a payload fingerprint and provider idempotency keys support retries without duplicate mail. Incomplete or invalid branch answers are rejected.
- Results and PDF download remain available when sending fails; the page surfaces unconfirmed or pending delivery and allows retry.

The response documents persist until the owner deletes them. Free-text prompts ask respondents not to include confidential or identifying information. Inspect accidental disclosures and delete records as needed. Keep synthetic verification submissions clearly labeled; do not count them as research responses.

Run `node --test scripts/tests/*.test.mjs` before publishing. Verify Pages and Netlify deployment, the live CORS preflight, a clearly labeled completion, and PDF generation. A provider acknowledgment confirms email-service acceptance, not inbox delivery.

## Production verification — 2026-12-03 UTC

GitHub Pages run `47023355383` succeeded for source commit `d52fcd0`. Netlify production deploy `6b10d9b66b87d006546bb469` reported ready. The live preflight returned 204. A clearly labeled synthetic team/portfolio completion returned `received: true`, `notificationSent: true`, and `copySent: true` with the owner's configured address used for the copy-only PDF test. Replaying the submission returned the existing receipt. The synthetic record remains labeled in the optional project answer for owner cleanup; it is not a research respondent. Provider acceptance was verified; inbox placement was not inspected.

## Branded PDFs

Both assessments use the shared asynchronous `assessment-pdf.mjs` renderer for browser downloads and emailed attachments. It embeds the existing wordmark and renamed font subsets, retains all profile and answer content, and renders separate profile/answer sections with colored headings and numbered answers. Dependencies and license notices are in `assets/vendor/`; fonts/logo are embedded data modules. Browser assets load on demand when generating a PDF. No font/CDN request sends respondent information to another service.

Branded-PDF deployment verification: source commit `e66bf02`, Pages run `47026577128`, Netlify deploy `6b10df6d76192421a81a76ec` succeeded. Browser downloads from both live assessments contained embedded MRXplorer Report fonts and the wordmark, with no anonymous notification-success banner or booking helper sentence. A clearly labeled synthetic branded-PDF completion returned `received`, `notificationSent`, and `copySent` true. This confirms email-service acceptance, not inbox placement.
