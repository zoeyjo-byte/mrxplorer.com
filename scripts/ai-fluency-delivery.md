# AI fluency delivery operations

The GitHub Pages frontend at `/quiz` posts to the existing separate Netlify app:
`https://class-checkout.netlify.app/api/ai-fluency`.

Deploy the **existing** `class-checkout` Netlify project from this repository's current main revision. Keep its existing base/publish settings, with `class-checkout/netlify.toml` and functions directory. The new function uses esbuild to include the shared root `ai-fluency-model.mjs`; it needs the repository checkout, not only an isolated upload of `class-checkout/`. Do not deploy checkout changes under a different site or reactivate the class catalog.

## Required service configuration

- Existing `RESEND_API_KEY`, set in Netlify's function environment, never in frontend code or GitHub Pages.
- Existing `RESEND_FROM_EMAIL` with a verified sender/domain (fallback: `updates@mrxplorer.com`).
- Netlify Blobs access for the site. Responses are in `ai-fluency-responses`, keyed by submission UUID. Access them through the authenticated Netlify dashboard/Blobs tools; never publish this store.
- Owner delivery is fixed server-side to `zjohnson@mrxplorer.com`.

The function applies Netlify's per-IP/domain rate limit of 5 requests per 60 seconds, validates branch-specific answers, restricts browser origins, caps payload size, and uses Resend idempotency keys on retries. There is no frontend secret. Email provider errors are checked rather than treated as successful delivery.

Only explicit contact consent stores a name/email with the record and includes them in the owner's email. A copy-only address is used transiently for delivery and omitted from the stored record and owner notification; the email service necessarily processes the recipient address. Answers, consent, and profile version are retained in the private store until the owner deletes them. Free-text answers may contain personal information despite the instruction not to supply it; review and delete accidental sensitive submissions.

## Verification

1. `node --test scripts/tests/ai-fluency.test.mjs`.
2. Deploy Netlify and confirm `OPTIONS /api/ai-fluency` with origin `https://www.mrxplorer.com` returns 204 and the expected CORS header.
3. Complete one clearly labeled synthetic test at `/quiz`; confirm a response record and owner notification with attached PDF.
4. With a recipient you control, request a PDF copy without contact consent; confirm the copy arrives and owner notification omits that address.
5. Test explicit contact consent and the Basics-class interest path.
6. Retry the same submission and verify no duplicate notifications. Remove synthetic test records after verification.

The browser always allows PDF download. If the endpoint is missing/unavailable it explicitly says delivery is unconfirmed; if stored but email failed it offers retry. No claim of email receipt is made from a network failure. When only a copy was requested, the browser keeps its address in page memory for a retry but it is lost on reload.

The self-guided module names are suggested curriculum topics only. No actual course availability, pricing, or dates are implied.

## Production verification: 2026-12-03 UTC

The existing Netlify integration deployed automatically after main commit `21c48fc`. CORS preflight returned 204. Two clearly labeled synthetic completions were saved: the first returned `received: true, notificationSent: true`; replaying that UUID returned the existing receipt. The second, sent as a copy-only test to the owner's configured address, also returned `copySent: true`. Provider acceptance was verified; inbox/spam placement was not inspected. Synthetic records were labeled in the optional project answer and remain identifiable for owner cleanup.

## Branded PDFs

Both assessments use the shared asynchronous `assessment-pdf.mjs` renderer for browser downloads and emailed attachments. It embeds the existing wordmark and renamed font subsets, retains all profile and answer content, and renders separate profile/answer sections with colored headings and numbered answers. Dependencies and license notices are in `assets/vendor/`; fonts/logo are embedded data modules. Browser assets load on demand when generating a PDF. No font/CDN request sends respondent information to another service.
