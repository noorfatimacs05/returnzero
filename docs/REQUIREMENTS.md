# Air Webathon '26 — Requirements Checklist

Source: `Air_Webathon_26_Challenge_Brief.pdf` (Sunday 6 Dec 2026, C Block Labs, Air University E-9).
Brief = source of truth. The rule book on the team portal adds details; see open questions below.

## A. The challenge
1. Pick a **real problem** and build a platform or solution with **real market value** (something a business or user would genuinely pay for).
2. We choose the problem, the customer and the idea ourselves.
3. Suggested places to look: shops, restaurants, clinics, sellers, agencies, service providers. Work that loses them time or money, or could be automated.

## B. What judges want to see
4. A **clear problem** with a **clear customer**.
5. A solution someone could **buy or subscribe to tomorrow** (pricing model must be clear).
6. **Smart use of AI or automation** where it truly helps (a plus, not a must, "adds weight").
7. A **complete system**: logins, data, actions, results.

## C. What judges do NOT want (auto-reject list)
8. Not a simple inventory or stock tracker.
9. Not a basic chatbot that answers queries.
10. Not static pages, or a tutorial project with a new name.
11. Not a simple CRUD app that solves no real problem.

## D. "Think like a founder": one sentence each, ready for the pitch
12. **Who** is your customer?
13. **What** painful problem do they have today?
14. **Why** would they pay for your solution?
15. **How** is it better than what they use now?

## E. Rules
16. Everything built **from scratch today, 9:00 AM – 1:00 PM** (4 hours).
17. Must work **end to end**.
18. **Deploying it earns clearly more points.** Deploy, no exceptions.
19. **Live demo** of the running system: show the problem and the solution working.
20. Rule book on the team portal has further details.

## Judging criteria and weights
The brief gives **no numeric weights**. What we know:
| Signal | Source | How we plan for it |
|---|---|---|
| Explaining the idea (problem, customer, value) | User: "most marks are for explaining the idea" | Founder answers, numbers, a 2-minute story, `HOW-IT-WORKS.md`, a pitch section on the landing page |
| Deployed live | Brief: "earns clearly more points" | Deploy early (first deploy by ~11:00), redeploy at the end |
| Works end to end | Brief | One golden demo path that never breaks, seeded data |
| AI / automation that truly helps | Brief: "adds weight" | AI inside the core workflow, not a side chatbot |
| Complete system | Brief | Logins, roles, real DB, actions that change state, a results/impact view |

## Assumptions
- Location and market: Pakistan (Islamabad). Currency **PKR (Rs)**, time zone **Asia/Karachi (PKT, UTC+5)**, phone format `+92 3XX XXXXXXX`.
- Stack: Next.js (App Router) + TypeScript + Tailwind, Supabase (Postgres, Auth, RLS, Storage, Realtime), Vercel.
- Because the build window is 4 hours, the design-research phase is compressed (see chat), not 80–120 references.

## Open questions
- Is the rule book's judging rubric (with weights) available on the team portal? If yes, paste it and this file gets updated.
- Are paid/third-party AI APIs allowed during the event?
