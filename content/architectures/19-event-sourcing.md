---
title: Event Sourcing
slug: event-sourcing
order: 19
level: 5
level_name: Events and data flow
category: Data style
one_liner: Store every change as an event, and calculate the current state by replaying them.
analogy: A bank passbook — your balance is the result of every deposit and withdrawal ever recorded.
---

# Event Sourcing

## What it means
Normally a database stores the **current state**. Your balance is ₹7,000. If you withdraw ₹1,000, the system runs an update and the balance becomes ₹6,000 — and the fact that it was ever ₹7,000 is gone.

Event Sourcing stores **every change that ever happened**, as an unchangeable record: "Account opened", "Deposited ₹10,000", "Withdrew ₹2,000", "Withdrew ₹1,000". The current balance is not stored at all. It is **calculated by replaying those events**.

Think of a **bank passbook**, or a **cricket scorecard**. The score is not just "245/6" — every ball is recorded. From the ball-by-ball record you can rebuild the score at any moment in the match, and you can always prove how you got there.

**The problem it solves is that an `UPDATE` destroys evidence.** It overwrites the previous value, so the reason, the order and the timing are gone. For money, medicine and law, that history is not a nice extra — it *is* the record. "What was this balance on 3 March?" has no answer in a system that only stores today's.

**The mental shift is the hard part, and it is worth stating plainly:**

> The **log of events becomes the source of truth**, and current state becomes a derived, disposable view.

Delete the balance table and you can rebuild it. Delete the events and nothing can be recovered. That inversion changes how you think about everything else — backups, bugs, corrections and reporting.

Because current state is no longer stored, you need somewhere to read from. That is why Event Sourcing is **almost always paired with [CQRS](/architectures/cqrs)**: the event store is the write side, and **projections** build read models — often called **materialised views** — shaped for each screen. The shopping cart's events are "Item 1 added", "Item 2 added", "Item 1 removed"; the read view is simply the current cart.

The two capabilities you buy that nothing else gives you cheaply: a **complete audit trail** by construction, and the ability to **replay history** — to answer questions you had not thought of when the data was written.

## Architecture diagram
```mermaid
flowchart TB
    CMD["Commands<br>Deposit · Withdraw"] --> AGG["Aggregate<br>rebuilds state, checks rules"]
    AGG -- "appends new event" --> ES[("Event store<br>append-only · source of truth")]
    ES -. "replay past events" .-> AGG
    ES --> BUS["Publish / subscribe"]
    BUS --> P1["Projection<br>current balance"]
    BUS --> P2["Projection<br>monthly statement"]
    BUS --> P3["Projection<br>fraud analytics"]
    P1 & P2 & P3 --> RDB[("Read store<br>materialised views")]
```
**Explanation:**
1. To handle a command, the aggregate loads the account's past events and replays them to know the current balance.
2. It checks the business rules (is there enough balance?) and **appends** a new event. Events are never updated or deleted.
3. **Projections** consume the event stream and build views for screens and reports — this is where it meets CQRS.

**What to notice:**
- **The event store is at the centre and everything else is derived.** The read store can be deleted and rebuilt; the event store cannot.
- **The arrow into the event store only ever appends.** There is no update and no delete. That single constraint is what makes the history trustworthy.
- **The dotted arrow back is replay.** State is not stored anywhere on the write side; it is reconstructed on demand.
- **One stream, many projections.** Balance, statement and fraud analytics are all built from the same facts — and a new projection can be added later over history that already exists.

**That last point is the capability people underestimate.** With stored state, a new report can only cover data from the day you started collecting it. With an event log, you add a projection and replay it over years of existing events. Reports become retroactive.

## Layer-by-layer: rebuilding state from events
| # | Event | Amount | Balance after replay |
|---|---|---|---|
| 1 | AccountOpened | – | ₹0 |
| 2 | MoneyDeposited | +₹10,000 | ₹10,000 |
| 3 | MoneyWithdrawn | −₹2,000 | ₹8,000 |
| 4 | MoneyWithdrawn | −₹1,000 | ₹7,000 |

```mermaid
flowchart TB
    E1["AccountOpened"] --> E2["Deposited 10000"] --> E3["Withdrew 2000"] --> E4["Withdrew 1000"] --> S["Current balance: 7000"]
    E2 -. "time travel: state on any past date" .-> T["Balance on 3 March: 10000"]
```
**Explanation:** Because history is complete, you get a perfect **audit trail**, can answer "what was the state on any date?", can fix bugs by replaying events with corrected logic, and can build brand-new reports from old data. For long histories, **snapshots** (saved state every N events) keep replay fast.

**Why this matters:** the table and the diagram say the same thing twice, because this is the idea people find hardest to accept.

**The balance is never stored as a decision.** It is the arithmetic of everything that happened. Which means you can ask for it *as at any past moment* simply by stopping the replay there. "What was this balance on 3 March?" needs no audit table, because the audit trail *is* the data.

**Four practical consequences:**
- **Snapshots.** Replaying ten years of events on every request is impractical. Save the computed state every N events and replay only from there. This is an optimisation, not a second source of truth — you must always be able to discard snapshots and rebuild.
- **Event versioning from day one.** Your event format will change while a decade of old events stays exactly as written. You need a strategy — upcasting old events on read, or writing tolerant readers — before you have old events, not after.
- **Fixing bugs becomes genuinely different.** If pricing logic was wrong for a week, you correct the logic and *replay* the affected streams to see what should have happened. You then issue correcting events. The original mistake stays visible, with its correction beside it — which is precisely what an auditor wants.
- **Erasure is a real problem.** "Delete this person's data" conflicts directly with an immutable log. The usual answer is crypto-shredding: encrypt personal data per subject and destroy the key, which neutralises the data without breaking the chain. **Design this in up front** — it cannot be retrofitted cheaply.

## Real-world example (in plain words)
**Banking and accounting ledgers** have worked this way for centuries. Accountants never erase an entry; they add a correcting entry. **Git** is another familiar example: every commit is recorded, and any past version of the code can be rebuilt.

**In plain words — a hospital records system.** Every change to a patient's medication is stored as an event, with who made it and when. If there is a dispute, the full history shows exactly what was prescribed on which day. No separate audit table, and no possibility of the audit trail disagreeing with the data, because they are the same thing.

**A second example — a shopping cart.** The events are "Item 1 added", "Item 2 added", "Item 1 removed". The read view is simply the current cart contents. But because the events are kept, the business can later ask "which items do people add and then remove before checking out?" — a question nobody thought to instrument, answerable retroactively because the behaviour was recorded, not just the outcome.

**A third example — fixing the past honestly.** A pricing bug mischarged some customers for a week. With stored state you would patch the numbers and hope the spreadsheet reconciles. With an event log you replay the affected streams through corrected logic, see exactly what each customer should have been charged, and issue correcting events. The error remains in the record with its correction beside it — auditable, explicable, defensible.

**Where it goes wrong.** A team applied event sourcing to their entire application, including reference data like country lists and product categories. They now maintain event schemas and projections for data that is simply edited by an admin twice a year. The complexity is real and permanent; the benefit is zero.

## Purpose & use cases
**Good fit**
- **Finance, banking, insurance, healthcare and legal systems** that need a complete, provable audit history.
- **Systems where "how did we get here?" matters as much as "where are we now?"** — disputes, compliance, reconciliation.
- **Complex domains** combined with [DDD](/architectures/domain-driven-design) and [CQRS](/architectures/cqrs).
- **Anywhere you want to answer future questions about past behaviour** — analytics on actions, not just outcomes.
- **Temporal queries**: "what did this look like at year-end?"

**Not a good fit**
- **Simple CRUD apps** — significant and permanent extra complexity for no return.
- **Reference data** that is simply edited occasionally.
- **Teams new to the pattern on tight deadlines.** Event versioning and projection management are genuinely hard and unfamiliar.
- **Data that must be fully erasable** without special design — plan the approach up front or choose differently.

**Signs it is working:** "how did we get here?" is answerable without a forensic investigation; new reports can be built over historical data; the audit trail and the data cannot disagree because they are the same thing.

**Signs it is the wrong fit:** the team spends more time on event versioning than on business rules; projections are constantly out of sync; a privacy erasure request has no clean answer. That last one is not a nuisance — it is a legal exposure, and it must be designed for before go-live.

## Design principles
**The business scenario.** A payments company processes merchant settlements. Disputes are routine: a merchant insists a payout was wrong, and today the team reconstructs what happened from database backups, application logs and a separate audit table that sometimes disagrees with the main records. Each dispute takes days. Regulators also require them to show the state of any merchant account at any past date. They are rebuilding the ledger and considering event sourcing.

- **Events are immutable — never edit, never delete.** Corrections are new events, exactly as an accountant posts a reversing entry. For this company, this single property is what makes a dispute answerable in minutes instead of days: there is one record and it cannot have been altered.
- **Name events in business language, in the past tense.** `SettlementPaid`, `ChargebackRaised`, `PayoutReversed` — not `UpdateRow`. The log should read like the business's own history, because the dispute team will read it.
- **Validate before appending.** Load the stream, rebuild state, check the rules, then append. The event store records decisions that have already been made; it never arbitrates them.
- **Plan event versioning before you have events to version.** Decide now how a reader handles a five-year-old event written in an older shape. Upcasting on read or tolerant readers — pick one. Retrofitting this across millions of events is the expensive failure.
- **Use snapshots for long streams, and keep them disposable.** Save state every N events so rebuilding does not replay a decade. You must always be able to delete all snapshots and reconstruct from events alone — the moment that stops being true, snapshots have become a second source of truth.
- **Separate the log from the views.** The event store is the write side; projections give fast reads. This is why Event Sourcing and [CQRS](/architectures/cqrs) travel together.
- **Make projections idempotent and rebuildable.** They consume events at least once, so reprocessing must not double-count a settlement. And any projection must be deletable and rebuildable from scratch — that property is what makes new reports cheap.
- **Plan for erasure early.** Encrypt personal data per subject and destroy the key on request. For a payments company facing data-protection obligations, this must be in the design before the first event is written.
- **Apply it to the parts that need it.** Settlements, payouts and chargebacks — yes. Merchant contact details and country lists — no. Scope is where this pattern is most often got wrong.

## How to explain it to a client
**The situation.** Your client is the payments company's Head of Operations. Her team spends days on each merchant dispute, piecing together backups and logs. Her regulator has asked for the ability to show any account's state at any past date, and she currently cannot. She is wary of anything that sounds like a bigger engineering project.

**What to say:**

> "Think about a bank passbook, or your own bank statement. It does not simply tell you today's balance. It lists every deposit and withdrawal in order. Your balance is the result of that list — and because the list is there, you can see exactly what happened and when, and prove it to anybody.
>
> Your system today works the other way. It stores the current balance and overwrites it on every change. The previous value is gone. That is why a dispute takes days: your team has to reconstruct history from backups and log files that were never designed to be the record, and sometimes they disagree with each other.
>
> What I propose is that we record the facts instead of the totals. Every settlement, every chargeback, every reversal is written down permanently and never altered. The balance is calculated from that list whenever anyone asks.
>
> Three things this gives you.
>
> **Disputes become fast and definitive.** The answer to 'what happened to this payout' is a list you can read, not an investigation. Minutes, not days.
>
> **Your regulator's question becomes trivial.** 'What was this account on 3 March?' means stopping the list at 3 March. There is no special report to build — it is just how the data works.
>
> **And when a mistake happens, it is correctable and visible.** If a calculation was wrong for a week, we do not quietly patch the numbers. We record a correction, exactly as an accountant posts a reversing entry. The original entry and its correction both stay visible. That is what auditors want to see, and it is what quiet patching can never give you.
>
> Two honest costs.
>
> **This is more complex to build and run**, so I would apply it only where it earns its place — settlements, payouts, chargebacks. Your merchant contact details and reference lists stay perfectly ordinary. Applying this everywhere is the most common way teams regret it.
>
> **Permanent records and the right to erasure pull in opposite directions.** If a merchant asks you to delete their personal data, we cannot tear pages out of the ledger. The standard answer is that personal details are stored encrypted, and we destroy the key — the data becomes unreadable while the financial record stays intact. That has to be designed in from the start, and I want it agreed with your legal team before we write a line of code."

**If she asks "is this proven?"** — "It is how double-entry bookkeeping has worked since the fifteenth century, and how Git works. What is relatively new is applying it deliberately in software. It is well understood in payments specifically — your situation is the textbook case for it."

**If she asks "what if we get it wrong?"** — "The reassuring property is that the record itself is never at risk. Everything else — the balances, the reports, the screens — is calculated from it, so if we get a calculation wrong we fix the calculation and recompute. The thing that is hardest to recover from in your current system, which is lost history, is the one thing this design cannot lose."
