# Santa's Workshop – The AI Gift Council
Three elves (Practical, Sentimental, Chaotic) each recommend a gift, debate each other's picks, and Santa chooses one. Built for the AI Sprouts Winter Hackathon with Next.js 14 (App Router), TypeScript, Tailwind CSS and zod. No UI animation or icon libraries; elves are inline SVG.

## Run locally
```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
```
Without `AI_API_KEY` the app runs in **demo mode**: templated sample answers, labelled in the UI as not AI-generated.

## Connect live AI
Set in `.env.local` (or Vercel project settings): `AI_API_KEY`, `AI_BASE_URL` (any OpenAI-compatible chat-completions API with JSON mode; default OpenAI), `AI_MODEL` (default `gpt-4o-mini`). Keys are only read server-side in `lib/ai.ts`. Optional safeguards are listed in `.env.example`.

## Deploy (Vercel)
Push to GitHub, import in Vercel, add the env vars, deploy. The route declares `maxDuration = 60`; the AI time budget defaults to 50s total (20s per call, at most 3 calls) so it always ends before that limit. Check that your Vercel plan allows a 60s function duration. Not deployed by me; no live URL exists.

## Implementation
- **Single AI call** returns recommendations, debate and verdict (`lib/ai.ts`, provider swappable via `callModel`).
- **`validateCouncil`** (also applied to demo output) enforces: schema; elves in order; 3 distinct gifts; each price above 0 and within budget; no gift name or description containing an item from the avoid list (word match, so synonyms and plurals can slip through); debate of 8-10 turns starting with Practical, no elf twice in a row, every elf speaks 2+ times, each turn at most 45 words; each elf names another elf's exact gift name; each reply must mention an elf or gift name or share a keyword with the previous turn (a heuristic, not true comprehension); Santa's winner is one of the three, `selected_elf` equals the proposing elf (a mismatch is rejected), and `rejected_alternatives` holds exactly the other two.
- **Retries:** up to 3 provider calls within the total time budget; the validation error is fed back to the model. Bad API keys (401/403) and other 4xx fail immediately.
- **Client identity and rate limiting (`lib/guard.ts`):** forwarding headers are client-controlled, so only the header named in `CLIENT_IP_HEADER` is trusted (on Vercel it defaults to `x-vercel-forwarded-for`, set by the platform). If none is configured, all clients share one bucket, so spoofing `X-Forwarded-For` cannot bypass limits. Defaults: 6 requests/min per client plus a global ceiling of 120/min, an 8 KB body cap, a same-origin check (foreign `Origin` gets 403) and a cap on AI response length. On other hosts, set `CLIENT_IP_HEADER` only if your proxy overwrites that header.
- **Daily AI quota:** `AI_DAILY_LIMIT` (default 200 provider calls, retries count) is held in memory. On serverless hosting it is per warm instance and resets on cold starts, so it limits cost only approximately. For a real guarantee, set a spend limit at your AI provider and use Vercel Firewall rate limiting. No shared store is included to avoid paid services.
- **Avoid list:** matched against gift name and description after stemming (plurals), multi-word terms, stripping "no/avoid/without", and a small synonym map (e.g. clothing, jewelry, alcohol). Synonyms outside that map and wording in other fields can slip through.
- **Preferences:** passed to the model as instructions; they cannot be verified in code. Only budget and the avoid list are enforced.
- **Money:** currency is restricted to a fixed list, budget must be at least 1, every price must be above 0 and within budget (rounded to 2 decimals). Results are shown with the currency and budget of the submitted request (not the editable form), formatted with the ISO code, and labelled as rough AI estimates, not store prices. The model is told the currency but cannot be proven to price in it.
- **Errors and logging:** quality-check failures return a generic message plus a `code` (SCHEMA, BUDGET, AVOID, DEBATE, VERDICT, MALFORMED, NETWORK, BUSY, AUTH, QUOTA, ...). Server logs contain only the error code, never request bodies, prompts, AI output, headers or keys (checked by the QA suite).
- **Privacy:** the form asks only for a nickname or relationship, age group and gift details; gender is optional. The server rejects emails, @handles, links, phone-like numbers and street addresses but cannot detect real names in free text, so the UI warns against them. In live mode inputs are sent to your AI provider.

## Tests
After `npm run build`:
- `npm run qa`: five production servers against `scripts/mock-provider.mjs`, a local fake provider (not a real AI). **Last run: 39/39 passed.** Covers live success, retry recovery, malformed/non-JSON output, over-budget prices, debate and verdict rule violations, avoid list, 401/500/timeout, demo mode, input validation, origin check, spoofed forwarding header, trusted-header limits, global ceiling, daily cap, and no sensitive data in logs.
- `npx tsx scripts/validate-demo.ts`: demo output through the live validator. **4/4 passed.**
- `npm i --no-save jsdom`, then `PORT=3131 EXPECT=demo npx tsx scripts/journey.mjs` (demo server) and `PORT=3132 EXPECT=live ...` (server pointed at the mock provider): full user journey in jsdom (validation errors, privacy rejection, submit, 3 cards, 8-10 debate bubbles, Santa's winner is one of the three, prices within budget, USD stays on old results after switching the form to EUR, "Ask again" uses the new currency, reset). **Last run: 13/13 passed in both modes.** jsdom is not a real browser and has no layout.
- `npm run typecheck` clean and `npm run build` succeeded in the last run.

**Not verified:** no real browser (desktop or mobile layout, animations, snow, SVG rendering) was available in the build environment; no real AI provider credentials were available, so live AI output quality and validation pass rate are untested; nothing was deployed to Vercel; no code-coverage tool was run.

## Deployment security notes
- Vercel documents that it overwrites `X-Forwarded-For` (it carries the client IP and external values are not forwarded) and sends `x-vercel-forwarded-for`; the code reads `x-vercel-forwarded-for` when `VERCEL` is set. This comes from Vercel's documentation; I could not verify it on a live deployment. After deploying, confirm limits work (6 quick requests from one device should return 429).
- The origin check blocks other websites' browser requests only; it does not stop scripts or curl, which can send any Origin. Rate limits, quota and your provider spend limit are the real protection.

## Limitations
- Not tested against a real AI provider, in a real browser, on mobile, or on Vercel; real model output may fail validation more often than the mock.
- Rate limit and daily quota are best-effort on serverless (see above). The debate "context" check is a heuristic.
- No multi-recipient sessions. No real products, links or live prices; prices are rough model estimates.

## Submission materials
- **Title:** Santa's Workshop – The AI Gift Council. **Tagline:** Three elves argue. Santa decides.
- **Description:** A gift finder where three AI personas with different gift philosophies each propose a gift within budget, debate each other's picks, and let Santa choose one with reasons.
- **Key features:** distinct elf personalities, validated debate and verdict, budget and avoid-list enforcement, demo mode, privacy guard, rate limiting.
- **Stack:** Next.js 14, React, TypeScript, Tailwind CSS, zod, OpenAI-compatible API.
- **One thing learned about AI:** asking for JSON is not enough; schema checks plus rules for budget, debate and verdict consistency, with error feedback on retry, are what make output dependable.
- **Screenshots:** landing, filled form, loading, elf cards, debate, Santa's verdict, validation error, demo banner.
- **3-minute demo:** 0:00 idea; 0:30 form and privacy note; 1:00 elf cards; 1:40 debate; 2:15 verdict and "Ask again"; 2:40 demo mode, safeguards, connecting AI.
