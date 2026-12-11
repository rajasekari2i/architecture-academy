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
```mermaid
flowchart TB
    subgraph SHELL["Imperative shell — does things"]
        IN["Web request / scheduled job"]
        LOAD["Load data: database, APIs, current time"]
        DO["Carry out the decision: save, send email, charge card"]
    end
    subgraph CORE["Functional core — decides"]
        F1["calculatePrice(cart, offers, date)"]
        F2["checkEligibility(customer, rules)"]
        F3["decideNextSteps(order) → list of actions"]
    end
    IN --> LOAD --> CORE
    CORE -- "a decision, as plain data" --> DO
```
**Explanation:**
- The **shell** gathers everything the core needs, including things that change, like "today's date".
- The **core** receives plain values, applies the business rules, and returns a **decision as data** — for example "charge ₹1,240, send a confirmation email, reserve 2 items".
- The shell then **executes** that decision. The core never touches the outside world, so it can't fail because a server is slow.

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
**Explanation:** Every business rule — discounts, limits, eligibility — lives in `decideCheckout`. Testing it needs no database, mocks or network: pass in a cart and a date, check the answer. Thousands of rule tests can run in seconds. Only a handful of slower tests are needed for the shell.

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

## How to explain it to a client
> "We keep every business decision — prices, discounts, eligibility — as pure calculations that never touch databases or outside services. That makes your rules very easy to test and change safely: when a rule changes, we update one place and re-check every scenario in seconds."
