# Design reference

These files are the approved page designs from the Claude Design canvas (Home, Roadmap, Architecture types, Lesson template, Decision guide).
They are written in a design-canvas format (`<x-dc>` markup with a small logic class at the bottom), so use them as a **visual and behavioural reference**, not as production code.

Match from them:
- Colours: background #070B14, surfaces #0E1525 / #131C30, text #E6EAF2, muted #A9B2C3 / #98A2B3, accent blue #7C9CFF, client-explanation amber #FFB547.
- Fonts: Geist (UI and headings), Geist Mono (labels), Instrument Serif italic (emphasis words).
- Patterns: sticky glass navbar, dot-grid hero with soft glow, bento grids, hover-lift cards, animated flowing arrows in diagrams (disabled for reduced motion).
- Interactions: level filter and search (Architectures), diagram tabs, adapter swap demo, knowledge-check quiz and "mark complete" (Lesson), seven-step wizard with live recommendation (Decision guide).
- "Good fit" is blue and "Not a good fit" is amber (this replaces the green/red mentioned in README-FOR-CLAUDE-CODE.md).

- Level 7 ("AI-era architectures", short label "AI era") is marked with amber; new lessons carry a small amber "NEW" label.
- The decision-guide wizard has 7 questions (team, rules, traffic, audit, custom features, uptime, AI features).
