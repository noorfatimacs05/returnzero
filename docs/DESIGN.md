# ReturnZero design: "Forest"

Replaced "Cobalt Sky" on 2026-12-06 after a Pinterest pass ("saas landing page green stacked cards"): deep forest-green hero, lime-mint highlight, pill section labels, floating product cards.

## Tokens
- Background `#f7f8f6`, surface `#ffffff`, ink `#0e1916`, muted `#556360`, hairline `#e2e7e4`.
- Accent teal-green `#0d7a68` (app UI). Brand bands `--brand-deep #06302a` with `--brand-glow #b4f08c` (lime-mint) for highlights and CTA pills on dark green. Status colours (green / amber / red) only for order states.
- Font: Plus Jakarta Sans (sans, 500 to 700 for headings), JetBrains Mono for codes. No serif italics (Instrument Serif is only kept for the demo shop).
- Radius: 12 px inputs and buttons, 16 px app cards, 20 to 28 px landing cards.
- All copy is in English.

## Landing structure
Hero (dark forest, live product demo) → "works with" marquee → The problem (3 stats) → How it works (4 stacked sticky cards) → Features (bento) → In one minute (who / problem / why pay / why better) → Pricing → CTA → footer.

## Motion
- Landing only: hero rise-in stagger, looping product demo (message → AI order → risk → confirmed), scroll reveals, count-ups, logo marquee, stacked sticky cards.
- App: only fades and a press-scale on buttons. `prefers-reduced-motion` turns all of it off.

## Dark mode
Every token has a dark value (`.dark` class, toggle in the header, follows the system by default).
