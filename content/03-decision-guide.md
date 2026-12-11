---
title: Decision Guide — Choosing the Right Architecture
slug: decision-guide
---

# Decision Guide — Choosing the Right Architecture

There is no "best" architecture — only the **best fit for a particular business, team and moment**. A good architect starts with questions, not technology.

## Step 1 — Ask the business these questions
| Question | Why it matters |
|---|---|
| How big is the team now, and in two years? | Small teams move fastest with a monolith; many teams need independent boundaries. |
| How soon must we launch? | Tight deadlines favour simpler architectures. |
| How many users, and is traffic steady or spiky? | Spikes suggest serverless or space-based; steady growth suits modular designs. |
| How complex are the business rules? | Complex rules call for DDD, Hexagonal, Onion, Clean or Tomato — and Functional Core / Imperative Shell to keep them easy to test. |
| Do we need a full history or audit trail? | Regulation or disputes point to Event Sourcing. |
| Are reads much heavier than writes? | Big imbalance points to CQRS. |
| Do many systems need to react to the same business event? | Points to Event-Driven. |
| Must we integrate with old (legacy) systems? | Points to SOA, Broker or Event-Driven integration. |
| Will customers or regions need custom features? | Points to Microkernel (plugins). |
| Is the main job processing data step by step? | Points to Pipe and Filter. |
| Can the business afford an outage that hits every user at once? | If not, Cell-Based architecture limits each failure to a slice of users. |
| Does the product need AI features? | Answering from company documents points to RAG; carrying out multi-step tasks points to Agentic AI. |
| What is the budget for building **and running** the system? | Distributed architectures cost more to operate. |
| How skilled is the team in DevOps and cloud? | Microservices without automation usually fail. |

## Step 2 — Use the decision flow
```mermaid
flowchart TD
    Q1{"New product or MVP, small team?"} -- Yes --> R1["Monolith or<br>Modular Monolith,<br>Layered or Clean inside"]
    Q1 -- No --> Q2{"Many teams needing<br>independent releases?"}
    Q2 -- Yes --> Q6{"A handful of business areas,<br>each with its own screens?"}
    Q6 -- Yes --> R7["Self-Contained<br>Systems + DDD"]
    Q6 -- No --> Q3{"Clear business boundaries<br>and strong DevOps?"}
    Q3 -- Yes --> R2["Microservices +<br>Event-Driven,<br>DDD for boundaries"]
    Q3 -- No --> R3["Modular Monolith first,<br>use DDD to<br>find boundaries"]
    Q2 -- No --> Q4{"Complex business rules?"}
    Q4 -- Yes --> Q5{"Expect to swap vendors<br>or support many channels?"}
    Q5 -- Yes --> R4["Hexagonal, Onion<br>or Clean + DDD"]
    Q5 -- No --> R6["Tomato +<br>Functional Core + DDD"]
    Q4 -- No --> R5["Layered architecture"]
```
**Then add for special needs:**
```mermaid
flowchart LR
    ADD{"Special needs?"} --> X1["Audit history:<br>add Event Sourcing"]
    ADD --> X2["Heavy reads:<br>add CQRS"]
    ADD --> X3["Spiky traffic: add<br>Serverless or Space-Based"]
    ADD --> X4["Custom features per client:<br>add Microkernel"]
    ADD --> X5["Data processing:<br>add Pipe and Filter"]
    ADD --> X6["Outages must not hit<br>all users: add Cell-Based"]
    ADD --> X7["AI answers from company<br>documents: add RAG"]
    ADD --> X8["AI carrying out multi-step<br>tasks: add Agentic AI"]
```

**Explanation:** Any of the seven main shapes above can take one or more of these additions. They are not alternatives to it — they are layered on top where the business has that specific need.

**How to read it:** first choose the **main shape** of the system (top half), then **add specialised styles** where the business has a specific need (bottom half). Real systems combine several styles.

## Step 3 — Match common businesses to architectures
| Business scenario | Recommended combination | Why |
|---|---|---|
| Startup MVP (any industry) | Monolith or Modular Monolith + Layered/Clean | Fastest to launch and cheapest to run; can be split later. |
| Business web app on a settled tech stack | Modular Monolith + Tomato | Clean separation without extra interfaces; fast to build and easy to read. |
| Internal HR, admin or reporting tool | Layered monolith + MVC | Simple forms and reports; easy for any developer. |
| Growing SaaS product (school, clinic, CRM) | Modular Monolith + DDD + Clean | Clear modules for growing teams without distributed complexity. |
| Large retailer or portal with a few clear business areas | Self-Contained Systems + Event-Driven | Independent teams and UIs without hundreds of services. |
| Large e-commerce platform | Microservices + Event-Driven + CQRS + Micro-frontends | Independent teams, independent scaling, fast browsing. |
| Bank, payments or accounting ledger | DDD + Hexagonal/Clean + Event Sourcing + CQRS | Complex rules, strict audit trail, accurate history. |
| Pricing, tax or eligibility engine with complex rules | Tomato or Hexagonal + Functional Core | Rules are pure calculations, fast to test and safe to change. |
| Insurance or tax rules engine sold to many clients | Microkernel + Onion/Clean | Client- or region-specific rules as plugins. |
| Food delivery / ride-hailing | Microservices + Event-Driven | Many real-time reactions to each order or ride. |
| Video, image or data processing platform | Pipe and Filter + Serverless | Step-by-step processing, scales with uploads. |
| Multi-tenant SaaS that must never go down for everyone | Cell-Based + Microservices | Each failure or bad release affects only one cell of customers. |
| Concert tickets, flash sales, auctions | Space-Based (+ Event-Driven) | Survives massive, sudden traffic spikes. |
| Enterprise connecting legacy mainframes | SOA or Broker, moving toward Event-Driven | Reuses existing systems through integration. |
| Mobile app with backend | Client-Server + MVVM in the app + Clean in the backend | Clean separation on both sides. |
| File sharing or decentralised network | Peer-to-Peer | No central server; grows with users. |
| Customer-support or staff knowledge assistant | RAG on top of the existing system | Answers from up-to-date company documents, with sources. |
| Automating multi-step back-office work with AI | Agentic AI + Event-Driven, with human approval | Handles routine steps across systems; people approve risky actions. |

## Step 4 — Avoid the classic mistakes
- **Choosing microservices because big companies use them.** Netflix and Amazon moved to microservices *after* growing large. Start simple.
- **Splitting the system before understanding the business.** Wrong boundaries create a "distributed monolith" — all the pain of microservices with none of the benefits. Use DDD first.
- **Adding interfaces "just in case".** If you have chosen your database and framework deliberately, extra abstraction often costs more than it saves (see Tomato).
- **Adding Event Sourcing or CQRS everywhere.** Use them only in the parts of the system that need them.
- **Using an AI agent where a fixed workflow would do.** Agents are flexible but less predictable and more expensive; start with the simplest option that works, and add human approval for risky steps.
- **Ignoring running costs.** Distributed systems need monitoring, automation and on-call support.
- **Treating architecture as permanent.** Good architecture allows evolution: monolith → modular monolith → microservices, when the business really needs it.

## Step 5 — Explain your choice to a client
Use this simple five-part structure. Avoid jargon; use one analogy.
1. **Their problem** — "You expect huge traffic during sales and want to add features quickly."
2. **Our choice** — "We'll build the platform as independent services, like stalls in a food court."
3. **The benefit** — "During a sale we scale only the busy parts, and one problem won't stop the whole store."
4. **The trade-off** — "It needs more infrastructure and monitoring than a single application."
5. **Why it's still right for you** — "At your size and growth, faster releases and reliability are worth that cost."

**Example (startup client):**
> "Since you need to launch in three months with a small team, we'll build one well-organised application divided into clear business areas. It's the fastest and most affordable way to start. As you grow, any area can be separated into its own service without a rewrite."

**Example (bank client):**
> "Your business rules and audit requirements are the priority, so we'll keep the rules in a protected core and record every transaction as a permanent event, like a passbook. Auditors can see exactly what happened and when, and we can change technology vendors without touching the rules."

## Final checklist before recommending
- Did I understand the business goals, not just the technical request?
- Did I consider team size, skills, budget and timeline?
- Can I name the main trade-off of my choice?
- Is there a simpler option that would work for the next two years?
- Can I explain it to the client in two minutes with one analogy?
