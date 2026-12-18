---
title: Functional Core, Imperative Shell
slug: functional-core-imperative-shell
order: 9
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Put every business decision in pure calculations, and push all database, network and clock calls to a thin outer shell.
analogy: A chef and a kitchen porter — the chef only decides the recipe; the porter fetches ingredients and carries plates.
---

# Functional Core, Imperative Shell

## What it means
Named by Gary Bernhardt in his talk "Boundaries", this style splits code into two parts:
- **Functional core** — pure calculations. Give it the same inputs and it always gives the same answer. It never reads the database, calls an API, checks the clock or sends an email. It only **decides**.
- **Imperative shell** — a thin outer layer that does all the "doing": it loads the data, passes it to the core, takes the core's decision and carries it out (save, send, charge).

Think of a **restaurant kitchen**. The chef (core) looks at the ingredients on the counter and decides exactly what to cook and how. The kitchen porter (shell) fetches ingredients from the store, and carries finished plates to the tables. The chef never leaves the counter — so you can test the chef's decisions by simply putting ingredients in front of them.

It is a close cousin of Hexagonal: both keep the business logic away from technology. Functional Core goes one step further and keeps the logic away from **side effects** altogether.

## Architecture diagram
<svg viewBox="0 0 760 470" xmlns="http://www.w3.org/2000/svg" class="rings" role="img" aria-label="Two concentric circles. The outer ring is the imperative shell; the inner circle is the functional core, holding pricing and discount rules, eligibility checks and what to do next. A double-headed arrow between them is labelled plain data in, decision out. Four arrows leave the shell outward to the database, web and APIs, the clock and random numbers, and email and payments.">
<circle class="rings__band" data-depth="1" cx="250" cy="235" r="205" />
<circle class="rings__centre" cx="250" cy="235" r="128" />
<text class="rings__ring" x="250" y="60" text-anchor="middle">Imperative shell</text>
<text class="rings__sub" x="250" y="79" text-anchor="middle">does things — no decisions</text>
<text class="rings__core" x="250" y="196" text-anchor="middle">Functional core</text>
<text class="rings__coresub" x="250" y="224" text-anchor="middle">Pricing &amp; discount rules</text>
<text class="rings__coresub" x="250" y="244" text-anchor="middle">Eligibility checks</text>
<text class="rings__coresub" x="250" y="264" text-anchor="middle">What to do next</text>
<text class="rings__coresub" x="250" y="292" text-anchor="middle">pure — decides, never acts</text>
<path class="rings__arrow" d="M392 196 L336 216" marker-end="url(#fcis-head)" />
<path class="rings__arrow" d="M336 268 L392 248" marker-end="url(#fcis-head)" />
<text class="rings__sub" x="404" y="196" text-anchor="start">plain data in</text>
<text class="rings__sub" x="404" y="262" text-anchor="start">decision out, as data</text>
<path class="rings__arrow" d="M441 142 L556 104" marker-end="url(#fcis-head)" />
<text class="rings__sub" x="566" y="108" text-anchor="start">Database</text>
<path class="rings__arrow" d="M455 185 L556 166" marker-end="url(#fcis-head)" />
<text class="rings__sub" x="566" y="170" text-anchor="start">Web &amp; third-party APIs</text>
<path class="rings__arrow" d="M455 285 L556 304" marker-end="url(#fcis-head)" />
<text class="rings__sub" x="566" y="308" text-anchor="start">Clock &amp; random numbers</text>
<path class="rings__arrow" d="M441 328 L556 366" marker-end="url(#fcis-head)" />
<text class="rings__sub" x="566" y="370" text-anchor="start">Email, SMS, payments</text>
<defs><marker id="fcis-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="rings__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:**
- The **functional core** is the centre. It holds the rules — pricing, discounts, eligibility, what to do next — as pure calculations. Same inputs, same answer, every time.
- The **imperative shell** is the ring around it. Everything that touches the outside world lives here, and only here: the database, other services, the clock, random numbers, email, payments.
- The two arrows between them are the whole contract: **plain data goes in, a decision comes out as data**. For example "charge ₹1,240, apply WELCOME10, reserve 2 items".
- The arrows leaving the ring all point **outward**. Nothing outside ever reaches in. The core cannot fail because a server was slow, because it never calls one.

**What to notice:**
- **It is a ring, not a pipeline.** The core is not step 2 of 3 — it is a region of your codebase surrounded by another region. Any shell code may call the core; no core code may call the shell.
- **The clock and random numbers sit outside with the database.** That surprises people. `now()` and `random()` make a function impure for exactly the same reason a network call does: it can return a different answer each time. The shell reads them and passes them in as ordinary values.
- **The core produces a decision, not an effect.** It returns "charge this much" — it does not charge. That is what makes it testable without mocks, and what makes the decision reviewable before anything irreversible happens.

## Layer-by-layer: one checkout, step by step
```mermaid
sequenceDiagram
    participant S as Shell - checkout handler
    participant DB as Database
    participant C as Core - pure functions
    participant P as Payment gateway
    S->>DB: Load cart, offers, customer
    DB-->>S: Data
    S->>C: decideCheckout(cart, offers, customer, today)
    C-->>S: Decision - total 1240, apply WELCOME10, reserve items
    S->>P: Charge 1240
    S->>DB: Save order and reservations
```
**Explanation:** Read it as three phases, always in this order.

**1. Gather (shell).** The checkout handler loads everything the decision could possibly need: the cart, the customer, today's offers, and — easy to forget — **today's date**. The core cannot look the date up for itself, so the shell reads the clock and passes it in as just another value. Nothing has been decided yet.

**2. Decide (core).** `decideCheckout(cart, offers, customer, today)` runs every business rule: which discounts apply and in what order, whether the customer is eligible, whether stock can be reserved, what the total comes to. It returns a **decision as plain data** — `{ total: 1240, applied: ["WELCOME10"], reserve: [2 items], email: "confirmation" }`. It has charged nothing, saved nothing and sent nothing.

**3. Carry out (shell).** The shell takes that decision and executes it: charge the card, save the order, reserve the stock, queue the email. It makes no judgements of its own — if it ever has to decide something, that rule belongs back in the core.

**Why this matters:** the split is what makes the hard part cheap to test. Every pricing rule, every edge case — expired offer, ineligible customer, stock just run out — is a function call with a plain argument and a plain answer. No database, no mocks, no network, no waiting. Thousands of those run in seconds, so you can afford to test combinations you would otherwise never cover. The shell still needs tests, but far fewer: it has no rules to get wrong, only wiring.

**The honest catch:** step 2 must be able to decide everything in one pass. If the rules need to go back out mid-decision — "ask the credit bureau, then decide, then check stock, then decide again" — the shell starts to grow its own logic, and the boundary blurs. Where that happens, split into two decide-and-act rounds rather than letting the core reach out.

## Real-world example (in plain words)
The pattern is built into popular tools many developers already use:
- In **Redux** (a JavaScript state library), "reducers" must be pure functions that calculate the new state; side effects happen elsewhere.
- **The Elm Architecture** makes the `update` function pure and lets the runtime perform side effects.

**Layman example:** an **insurance quote engine**. The rules for calculating a premium (age, vehicle, claims history, city) are a pure function. The shell fetches the customer's details and the latest rate table, asks the core for the premium, then saves and emails the quote. When regulators change a rule, the team changes one function and re-runs fast tests for every scenario.

## Purpose & use cases
**Good fit**
- Systems with complex, frequently changing rules: pricing, tax, insurance, eligibility, scheduling.
- Teams that want fast, reliable automated tests without heavy mocking.
- Code where correctness matters and decisions must be explainable and repeatable.
- Works alongside Hexagonal, Clean or Tomato — it shapes the code inside the core.

**Not a good fit**
- Thin CRUD apps where there is little to decide — the split adds little value.
- Logic that must make many back-and-forth calls to outside systems mid-decision (the shell gets complicated).
- Teams unfamiliar with the idea of pure functions, without time to learn it.

## Design principles
**The business scenario.** A payroll software company runs gross-to-net for 900 employers. The calculation is genuinely hard — tax bands, pension tiers, student loan plans, salary sacrifice, statutory pay — and it changes every April. Today those rules are spread through code that also reads the database, calls the pension provider's API and stamps `now()` in four places. Nobody can test a rule change without a database, so the April release is tested by running last month's payroll and eyeballing the diff. Last year two employees were underpaid and it took a week to explain why.

- **Push decisions inward, push effects outward.** Every `if` about the business belongs in the core; every read, write, send and log belongs in the shell. The test for a line of code is simple: does it *decide* something, or does it *do* something to the world?
- **The core returns a description of the work, not the work.** Instead of saving a payslip, the core returns "this payslip, these deductions, this BACS instruction". The shell carries it out. That one inversion is what makes the rules inspectable before anything irreversible happens.
- **No clock, no randomness, no I/O in the core — pass them in.** `now()` inside a calculation is a hidden input that makes the same payroll produce different answers on different days. The pay date is an argument, not an ambient fact.
- **Make the core total: return outcomes, don't throw them.** "This employee's NI category is invalid" is a result the business cares about, not an exception. Returning it keeps the whole payroll running and reportable instead of aborting on employee 400 of 900.
- **Test the core with values, not mocks.** Thousands of rule cases run in milliseconds with no database and no network. If a test needs a mock, the thing it is testing has drifted out of the core.
- **Keep the shell boring enough to read in one sitting.** It fetches, calls the core once, writes the results. If the shell grows branches, business logic has leaked outward — that is the main failure mode, and it is visible in a diff.
- **Resist "just one quick query" in the core.** It is always one query, and it is always the beginning of the end. If the core needs more data, the shell fetches it first and hands it over.
- **Let the shell own retries, timeouts and partial failure.** The pension API will time out. That is an effects problem, and keeping it at the edge means a flaky supplier can never corrupt a calculation.
- **The measurable test of success:** can you run the complete April rule set, for every employer, with no database and no network? If yes, the core is real. This is the same instinct as [Hexagonal](/architectures/hexagonal), applied to functions rather than to modules.

## How to explain it to a client
**The situation.** Your client runs a motor insurance business. Pricing changes often — a new regulation, a new no-claims band, a city-level loading — and every change is slow and frightening, because nobody can say with confidence what else it affects. The last rate change took three weeks and still produced two wrong quotes in the first week.

**What to say:**

> "Think about how a quote actually gets produced in your office today. Someone pulls the customer's file, looks up the current rate table, checks the date, and then — the part that matters — **works out the premium**. Only after that do they save the quote and email it.
>
> We build the software the same way, and we keep those two jobs strictly apart.
>
> In the middle sits the **calculation**: age bands, vehicle class, claims history, city loading, the new regulation. It is pure arithmetic and rules. It does not know what a database is, it cannot send an email, and it cannot look up today's date — it is simply handed the date along with everything else.
>
> Around it sits the **plumbing**: fetching the customer record, reading the rate table, saving the quote, sending the email, taking the payment. That part does no thinking at all.
>
> Here is why that matters to you. Because the calculation is separate and self-contained, we can run it through **every scenario you have ever seen — thousands of them — in a few seconds**, on a laptop, before anything is released. When the regulator changes a band next quarter, we change it in one place and immediately show you what happens to a 23-year-old in Pune with one claim, and to every other combination you care about. You see the effect before a single customer does.
>
> That is what turns a three-week rate change into a two-day one, and it is what stops the wrong quote going out."

**If she asks "why can't we do that already?"** — "Because today the calculation and the plumbing are tangled together. To test a pricing rule you have to stand up a database, create a fake customer, and run the whole quote journey. That is slow, so it gets done for a handful of cases rather than thousands — and the cases nobody tested are exactly where the wrong quotes come from."

**If she asks "is this a rewrite?"** — "No. We pull the calculation out of one journey at a time, starting with the one that changes most — motor pricing. The screens and the database stay exactly as they are. After the first one you will already see the difference in how fast we can answer 'what would this rule change do?'"

**If she asks "what does it cost us?"** — "A little more structure up front, and it is genuinely the wrong trade for simple screens that only save a form. It pays for itself wherever there is something to *decide*. For a pricing engine that regulators keep moving, it pays for itself on the first rate change."
