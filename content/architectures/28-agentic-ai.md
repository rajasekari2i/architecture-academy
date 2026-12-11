---
title: Agentic AI Architecture
slug: agentic-ai
order: 28
level: 7
level_name: AI-era architectures
category: AI architecture
one_liner: An AI model works towards a goal in a loop — planning, using tools, checking results — within guardrails and human approvals.
analogy: A capable new assistant with a company card — they can book, check and follow up on their own, but big purchases need your sign-off.
---

# Agentic AI Architecture

## What it means
A normal AI chatbot answers one question at a time. An **AI agent** is given a **goal** and works towards it on its own, in a loop:
1. **Plan** — decide the next step.
2. **Act** — use a **tool**: search, call an API, query a database, write a file.
3. **Observe** — look at the result.
4. **Repeat** until the goal is met, or hand back to a person.

Around that loop, the architecture adds **memory** (what has happened so far), **guardrails** (what the agent may and may not do), **human approval** for risky steps, and **logging** so every action can be reviewed.

Think of a **capable new assistant with a company card**. You say "sort out my trip to the Mumbai client meeting". They check your calendar, compare flights, book a hotel and send you the plan — but anything over the spending limit needs your sign-off, and every booking is on the statement.

## Architecture diagram
```mermaid
flowchart TB
    G["Goal from<br>user or system"] --> AG
    subgraph AG["Agent"]
        PL["Plan next step<br>language<br>model"] --> AC["Act: call a tool"]
        AC --> OB["Observe result"] --> PL
    end
    AC --> T1["Tools: search, APIs,<br>database, email"]
    AG <--> MEM[("Memory:<br>task history, notes")]
    GR["Guardrails:<br>allowed tools,<br>limits, permissions"] -.-> AG
    AG -- "risky step" --> HU["Human<br>approval"]
    HU -- "approved / rejected" --> AG
    AG --> LOG[("Audit log of<br>every action")]
    AG --> OUT["Result, or<br>hand-off to a person"]
```
**Explanation:**
- The **language model** decides what to do next; **tools** are how it affects the world. An agent can only do what its tools allow.
- **Memory** holds the task so far, so the agent doesn't repeat itself.
- **Guardrails** limit which tools, data and amounts the agent may use. **Human approval** gates steps that are risky or can't be undone.
- The **audit log** records every action, which matters because agents don't always behave the same way twice.

## Layer-by-layer: from a fixed workflow to multiple agents
```mermaid
flowchart LR
    W["Workflow: fixed steps, AI fills in one step"] --> SA["Single agent: one model chooses steps and tools"] --> MA["Multi-agent: an orchestrator splits work across specialist agents"]
```
**Explanation:** These are three levels of autonomy:
- A **workflow** follows steps you design in advance, with AI handling one part (for example "summarise this ticket"). Predictable and easy to test.
- A **single agent** decides the steps itself. Flexible, but less predictable.
- **Multi-agent** systems use an **orchestrator** that hands sub-tasks to specialist agents (research, writing, checking) and combines results. Most powerful, hardest to control and most expensive.

A widely shared piece of advice: **start with the simplest level that works**, and only add autonomy when fixed steps genuinely can't do the job. Treat each agent like a microservice — clear boundary, limited permissions, tested continuously.

## Real-world example (in plain words)
- **AI coding assistants** that read a codebase, edit files, run the tests and fix failures before handing back to a developer.
- **IT helpdesk agents** that diagnose a problem, reset an account through an admin API and update the ticket — escalating to a person when unsure.
- **Customer-service agents** that check an order's status, start a return and issue a refund within a set limit.

**Layman example:** an **airline rebooking agent**. When a flight is cancelled, the agent checks each passenger's itinerary, finds the next available flights, holds seats, and messages the passenger with options. Rebookings within policy happen automatically; anything involving extra cost waits for an agent at the airline to approve.

## Purpose & use cases
**Good fit**
- Multi-step tasks where the right steps depend on what is found along the way.
- Work spread across several systems that people currently copy between by hand.
- Tasks where results can be checked (tests pass, ticket resolved) and mistakes are reversible or reviewed.

**Not a good fit**
- Processes with fixed, predictable steps — a normal workflow or automation is cheaper and more reliable.
- High-stakes, irreversible decisions without human approval (payments, medical or legal decisions).
- Situations where every action must be exactly repeatable — agents can vary from run to run.
- Organisations not ready to monitor, log and review what agents do.

## How to explain it to a client
> "We'll give an AI assistant a clear goal and a limited set of tools, like a new team member with a company card. It handles the routine steps on its own, asks a person before anything risky, and records everything it does so your team can always see and review its work."
