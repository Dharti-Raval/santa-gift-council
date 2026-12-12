# Devpost Submission – Santa's Workshop: The AI Gift Council
Placeholders in [BRACKETS] must be filled by you. Nothing below claims a deployment, team or result that does not exist.

**Project name:** Santa's Workshop – The AI Gift Council
**Tagline:** Three elves argue. Santa decides.

## Inspiration
Gift ideas from a single AI answer tend to feel generic. We wanted gift-finding to feel like a conversation where practical, emotional and playful viewpoints compete, so users see the trade-offs before choosing.

## What it does
You describe the recipient with a nickname or relationship, age group, interests, occasion, budget and currency, plus optional preferences and things to avoid. Three elves each propose one gift: Pip (practical, budget-minded), Rosie (sentimental, memory-first) and Jinx (chaotic, surprising but safe). They then hold an 8-10 turn debate in which each challenges another elf's actual gift by name, and Santa picks a winner and explains why the other two lost. Without an AI key the app runs in a clearly labelled demo mode with templated samples.

## How we built it
Next.js 14 (App Router), React, TypeScript, Tailwind CSS and zod. One server-side API route makes a single OpenAI-compatible chat call that returns recommendations, debate and verdict as JSON. A strict validator then checks the output: schema, budget, avoid list, debate rules (length, order, word limit, named challenges) and verdict consistency, with up to 3 attempts and the error fed back to the model. Elves are inline SVG. Safeguards include rate limiting, a daily call cap, a request size cap, an origin check and privacy filters.

## Challenges
- Making three personas disagree in a real way instead of producing three similar answers.
- Making structured AI output dependable: we validate and retry rather than trusting JSON mode.
- Keeping within budget and respecting the avoid list, which required checks in code and not only prompt instructions.
- Showing prices honestly: they are rough estimates, not store prices.

## Accomplishments
- A validated debate and verdict engine, with demo output passing the same validator as live output.
- 39 automated API checks and a 13-step user-journey test (both against a mock provider and jsdom) passing at the time of writing. [Add your own real-AI and real-browser results here once you have run them.]

## What we learned about AI
Asking for JSON is not enough. Schema checks plus rules for budget, debate and verdict consistency, with error feedback on retry, are what make output dependable.

## What's next
Multiple recipient sessions, stronger preference checking, durable shared rate limiting, and tests against real providers and browsers.

## Built with
Next.js, React, TypeScript, Tailwind CSS, zod, an OpenAI-compatible chat completions API.

## Links
GitHub: [YOUR REPO URL] · Live demo: [NOT DEPLOYED YET – add URL after deploying and verifying] · Video: [YOUR VIDEO URL]

## Screenshot checklist (take from a real browser, desktop and mobile)
Landing page; filled form with privacy note; validation error; loading elves; three elf cards; debate; Santa's verdict; demo-mode banner; mobile view of cards and verdict.

## 3-minute demo script
0:00 Problem: one-shot AI gift lists feel generic. 0:20 Fill the form (point out the privacy note, budget and currency). 0:50 Summon the council; loading elves. 1:10 The three cards: different philosophies, prices within budget. 1:40 The debate: each elf names another's gift. 2:15 Santa's verdict and why the others lost; Ask again. 2:40 Demo mode vs live AI, validation and safeguards. 2:55 Close: three viewpoints, one decision.
