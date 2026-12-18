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
A normal AI chatbot answers one question and stops. An **AI agent** is given a **goal** and keeps working towards it on its own, round a loop:

1. **Plan** — break the goal into steps: *find the order → check the policy → propose a fix*.
2. **Act** — use a **tool**: search, call an API, query a database, run code, send an email.
3. **Observe** — look at what came back, including anything that went wrong.
4. **Reflect and decide** — check the result against the rules, update what it knows, then either go round again or stop.
5. **Comply** — at *every* one of those hops, stay inside the limits it was given.

That fifth step is the one people leave out, and it is the one that makes this an architecture rather than a clever prompt. Around the loop sit **memory** (what has happened so far), **guardrails** (what it may and may not touch), **human approval** for risky steps, and a **log** of everything it did.

The most useful thing to understand about an agent is what it is *not*. **It does not replace your existing systems — it coordinates them.** Your order database, CRM and payment API stay exactly as they are. The agent is a new kind of caller in front of them, one that decides the order of the calls instead of following a script.

Why now? Classic automation is excellent when the inputs and outputs are fixed. The jobs left over — triaging a support ticket, reconciling a payment, chasing a document through four systems — are open-ended: the right next step depends on what the last step found. That is the gap agents fill.

Think of a **capable new assistant with a company card**. You say "sort out my trip to the Mumbai client meeting". They check your calendar, compare flights, book a hotel and send you the plan — but anything over the spending limit needs your sign-off, and every booking shows up on the statement.

## Architecture diagram
<svg viewBox="0 0 820 560" xmlns="http://www.w3.org/2000/svg" class="agent" role="img" aria-label="An agent platform box. A goal arrives at the top into an Ingress and API bar spanning the width. Beneath it the Orchestration runtime sits on the left containing a planner, a reasoner and state with checkpoints. To its right a narrow amber policy gate stands between the runtime and the tool layer, so every tool call passes through it before reaching the customer systems outside the platform. Below the runtime sit Memory, Validation and an amber human-in-the-loop stop, which hands out to a person outside the platform. Two bands span the full width underneath everything: an amber policy and guardrails band enforced at every hop, and an observability and event log band.">
<text class="ag__outlabel" x="332" y="20" text-anchor="middle">Goal from a person or another system</text>
<path class="ag__link" d="M332 28 V66" marker-end="url(#ag-head)" />
<rect class="ag__platform" x="12" y="40" width="640" height="510" rx="12" />
<text class="ag__outlabel" x="26" y="60">Agent platform</text>
<rect class="ag__ingress" x="28" y="74" width="608" height="44" rx="8" />
<text class="ag__title" x="332" y="94" text-anchor="middle">Ingress / API</text>
<text class="ag__sub" x="332" y="110" text-anchor="middle">authentication · rate limits · token, time and cost budgets · one correlation id per request</text>
<path class="ag__link" d="M332 118 V130" marker-end="url(#ag-head)" />
<rect class="ag__runtime" x="28" y="136" width="360" height="170" rx="8" />
<text class="ag__title" x="208" y="158" text-anchor="middle">Orchestration runtime</text>
<rect class="ag__node" x="42" y="170" width="332" height="34" rx="5" />
<text class="ag__nodelabel" x="208" y="191" text-anchor="middle">Planner / Router — turn the goal into steps</text>
<rect class="ag__node" x="42" y="212" width="332" height="34" rx="5" />
<text class="ag__nodelabel" x="208" y="233" text-anchor="middle">Reasoner — check its own work, on a leash</text>
<rect class="ag__node" x="42" y="254" width="332" height="34" rx="5" />
<text class="ag__nodelabel" x="208" y="275" text-anchor="middle">State + checkpoints — pause and resume safely</text>
<path class="ag__link" d="M388 221 H394" marker-end="url(#ag-head)" />
<rect class="ag__gate" x="400" y="136" width="44" height="170" rx="8" />
<text class="ag__gatelabel" x="422" y="221" text-anchor="middle" transform="rotate(-90 422 221)">Policy gate</text>
<path class="ag__link" d="M444 221 H450" marker-end="url(#ag-head)" />
<rect class="ag__tools" x="456" y="136" width="180" height="170" rx="8" />
<text class="ag__title" x="546" y="158" text-anchor="middle">Tool layer</text>
<text class="ag__sub" x="546" y="182" text-anchor="middle">search · REST and GraphQL</text>
<text class="ag__sub" x="546" y="200" text-anchor="middle">database queries</text>
<text class="ag__sub" x="546" y="218" text-anchor="middle">code runner · files</text>
<text class="ag__sub" x="546" y="236" text-anchor="middle">mail · calendar · payments</text>
<text class="ag__note" x="546" y="262" text-anchor="middle">each tool has a contract</text>
<text class="ag__note" x="546" y="277" text-anchor="middle">and its own permissions</text>
<path class="ag__link" d="M636 200 H664" marker-end="url(#ag-head)" />
<rect class="ag__outside" x="668" y="150" width="144" height="104" rx="8" />
<text class="ag__outtitle" x="740" y="174" text-anchor="middle">Your existing</text>
<text class="ag__outtitle" x="740" y="190" text-anchor="middle">systems</text>
<text class="ag__note" x="740" y="214" text-anchor="middle">order database, CRM,</text>
<text class="ag__note" x="740" y="229" text-anchor="middle">email, payment API,</text>
<text class="ag__note" x="740" y="244" text-anchor="middle">the public web</text>
<path class="ag__link" d="M118 312 V340" marker-start="url(#ag-head-back)" marker-end="url(#ag-head)" />
<rect class="ag__store" x="28" y="346" width="180" height="104" rx="8" />
<text class="ag__title" x="118" y="368" text-anchor="middle">Memory</text>
<text class="ag__sub" x="118" y="390" text-anchor="middle">working context (this task)</text>
<text class="ag__sub" x="118" y="408" text-anchor="middle">vector · SQL · graph</text>
<text class="ag__sub" x="118" y="426" text-anchor="middle">episodic log of past runs</text>
<path class="ag__link" d="M306 312 V340" marker-start="url(#ag-head-back)" marker-end="url(#ag-head)" />
<rect class="ag__validate" x="224" y="346" width="164" height="104" rx="8" />
<text class="ag__title" x="306" y="368" text-anchor="middle">Validation</text>
<text class="ag__sub" x="306" y="390" text-anchor="middle">schema · types · ranges</text>
<text class="ag__sub" x="306" y="408" text-anchor="middle">business rules</text>
<text class="ag__sub" x="306" y="426" text-anchor="middle">repair, retry or escalate</text>
<path class="ag__link" d="M380 310 C 440 324, 500 334, 540 340" marker-end="url(#ag-head)" />
<rect class="ag__hitl" x="456" y="346" width="180" height="104" rx="8" />
<text class="ag__hitltitle" x="546" y="368" text-anchor="middle">Human-in-the-loop stop</text>
<text class="ag__sub" x="546" y="392" text-anchor="middle">irreversible or</text>
<text class="ag__sub" x="546" y="410" text-anchor="middle">over-budget steps</text>
<text class="ag__sub" x="546" y="428" text-anchor="middle">wait here</text>
<path class="ag__link" d="M636 398 H664" marker-end="url(#ag-head)" />
<rect class="ag__outside" x="668" y="362" width="144" height="72" rx="8" />
<text class="ag__outtitle" x="740" y="388" text-anchor="middle">A person</text>
<text class="ag__note" x="740" y="410" text-anchor="middle">approves, rejects</text>
<text class="ag__note" x="740" y="425" text-anchor="middle">or takes over</text>
<rect class="ag__band" x="28" y="464" width="608" height="32" rx="6" />
<text class="ag__bandlabel" x="332" y="484" text-anchor="middle">Policy and guardrails — enforced at every hop: input → plan → tool → output</text>
<rect class="ag__band2" x="28" y="504" width="608" height="32" rx="6" />
<text class="ag__sub" x="332" y="524" text-anchor="middle">Observability and append-only event log — every step, tool call, approval and cost</text>
<defs><marker id="ag-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="ag__head" d="M0 0 L10 5 L0 10 z" /></marker><marker id="ag-head-back" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="ag__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** Read it as a **structure, not a journey**. The runtime is the centre; everything else is either a service it uses or a control that constrains it.
- **Ingress / API** is an ordinary front door, and it is where the *budget* is set — how many tokens, seconds and dollars this one request is allowed to spend before it is cut off. Agents fail expensively rather than loudly, so this is not optional.
- **Orchestration runtime** is the part that makes it an agent. The **planner** turns the goal into steps and re-plans when reality disagrees; the **reasoner** checks the agent's own work but is deliberately kept **on a leash**, because unbounded self-reflection burns time and money without improving much; **state and checkpoints** mean a crash, a restart or an overnight wait for approval can be resumed rather than restarted.
- **The policy gate stands between the runtime and the tools** — not after them. This placement is the whole security model: the agent cannot call anything directly, so "which tools exist" and "which tools this request may use" are decided by code you wrote, not by the model.
- **Tool layer** is how the agent affects the world, and the hard ceiling on what it can do. **An agent can only do what its tools allow** — if there is no refund tool, no prompt can produce a refund.
- **Memory** is three different things wearing one name: the **working context** of the current task, **long-term stores** it can look things up in, and an **episodic log** of previous runs.
- **Validation** is deterministic code, not more AI. Schemas, types, ranges and business rules decide whether an answer is allowed to count.
- **Human-in-the-loop** is a *stop*, not a notification. The run pauses at a checkpoint and resumes only on approval.
- The **two bands** span everything above them because that is literally how they work: guardrails are enforced at all four hops, and every step, tool call, approval and cost lands in an append-only log. Agents do not behave identically twice, so "what exactly did it do" has to be answerable after the fact.

## Layer-by-layer: the seven layers of a production agent
A demo needs two of these — an orchestrator and some tools. Everything that separates a demo from something you would let near a customer is in the other five. Each layer below gets its own picture of **what it is**, not of what happens next.

### 1 · Ingress / API — a door that stamps a budget on whatever gets through
<svg viewBox="0 0 560 200" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="A vertical boundary labelled Ingress and API separates the outside from the platform. One request passes through and comes out the other side stamped with a budget and a trace id. Two other requests, one with no valid token and one over the rate limit, stop at the boundary and are marked with a cross.">
<text class="lay__note" x="14" y="18">outside</text>
<text class="lay__note" x="546" y="18" text-anchor="end">inside the platform</text>
<rect class="lay__box" x="14" y="40" width="200" height="34" rx="6" />
<text class="lay__label" x="114" y="62" text-anchor="middle">a request arrives</text>
<path class="lay__link" d="M214 57 H228" marker-end="url(#l1-head)" />
<rect class="lay__amber" x="236" y="26" width="36" height="152" rx="6" />
<text class="lay__gatelabel" x="254" y="102" text-anchor="middle" transform="rotate(-90 254 102)">Ingress / API</text>
<path class="lay__link" d="M272 57 H290" marker-end="url(#l1-head)" />
<rect class="lay__accent" x="296" y="32" width="250" height="50" rx="6" />
<text class="lay__label" x="421" y="52" text-anchor="middle">the same request, now stamped</text>
<text class="lay__sub" x="421" y="70" text-anchor="middle">budget: 40k tokens · 30s · $0.20 · id 7f3a</text>
<rect class="lay__ghost" x="14" y="96" width="200" height="30" rx="6" />
<text class="lay__note" x="114" y="115" text-anchor="middle">no valid token</text>
<path class="lay__bar" d="M214 111 H226" />
<text class="lay__bad" x="232" y="116">✗</text>
<rect class="lay__ghost" x="14" y="140" width="200" height="30" rx="6" />
<text class="lay__note" x="114" y="159" text-anchor="middle">over the rate limit</text>
<path class="lay__bar" d="M214 155 H226" />
<text class="lay__bad" x="232" y="160">✗</text>
<text class="lay__note" x="421" y="118" text-anchor="middle">what the door refuses never</text>
<text class="lay__note" x="421" y="133" text-anchor="middle">reaches the agent at all</text>
<text class="lay__note" x="421" y="162" text-anchor="middle">the budget is set here, once — it is</text>
<text class="lay__note" x="421" y="177" text-anchor="middle">what stops an agent that loops</text>
<defs><marker id="l1-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** This layer is a **boundary**, and the picture is about what crosses it. Two of the three requests never reach the agent at all; the one that does comes out the other side carrying something it did not arrive with.
- **What lives here** is ordinary web plumbing: authentication, rate limits per tenant and per user, payload size caps, timeouts and circuit breakers. Nothing about this is AI-specific, which is exactly why teams skip it.
- **The agent-specific job is the stamp.** Every request leaves the door carrying a **budget** — how many tokens, how many seconds, how many dollars this one request may spend — and a **correlation id** that every downstream log will repeat.
- **Why the budget matters more here than anywhere else:** a normal service that goes wrong returns an error. An agent that goes wrong keeps *trying*, and each attempt costs money. The number set at this door is what turns an infinite loop into a cheap failure.
- **Must not** contain any agent logic. If the door is deciding anything about the task, the layer below has been moved into the wrong place.

### 2 · Orchestration runtime — a plan you can pick up again
<svg viewBox="0 0 560 230" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="A box titled Plan for this goal holds four numbered steps. The first two are marked done, the third is highlighted in amber as the current step, and the fourth is waiting. An arrow runs from the plan to a checkpoint store drawn as a cylinder.">
<text class="lay__note" x="14" y="18">the plan is data — and every finished step is written down</text>
<rect class="lay__accent" x="14" y="28" width="320" height="168" rx="8" />
<text class="lay__title" x="28" y="50">Plan for this goal</text>
<rect class="lay__box" x="28" y="60" width="292" height="26" rx="4" />
<text class="lay__label" x="40" y="78">1 · find the order</text>
<text class="lay__ok" x="308" y="78" text-anchor="end">done</text>
<rect class="lay__box" x="28" y="92" width="292" height="26" rx="4" />
<text class="lay__label" x="40" y="110">2 · check the refund policy</text>
<text class="lay__ok" x="308" y="110" text-anchor="end">done</text>
<rect class="lay__amber" x="28" y="124" width="292" height="26" rx="4" />
<text class="lay__label" x="40" y="142">3 · propose a fix</text>
<text class="lay__gatelabel" x="308" y="142" text-anchor="end">now</text>
<rect class="lay__ghost" x="28" y="156" width="292" height="26" rx="4" />
<text class="lay__note" x="40" y="174">4 · notify the customer</text>
<text class="lay__note" x="308" y="174" text-anchor="end">waiting</text>
<path class="lay__link" d="M334 97 H384" marker-end="url(#l2-head)" />
<path class="lay__cyl" d="M392 70 a38 10 0 0 1 76 0 v54 a38 10 0 0 1 -76 0 z" />
<ellipse class="lay__cyltop" cx="430" cy="70" rx="38" ry="10" />
<text class="lay__note" x="430" y="150" text-anchor="middle">checkpoint</text>
<text class="lay__note" x="430" y="164" text-anchor="middle">store</text>
<text class="lay__note" x="280" y="216" text-anchor="middle">a crash, a restart or an overnight wait for approval resumes at step 3 — not step 1</text>
<defs><marker id="l2-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** The runtime is not "the loop". It is a **plan held as data**, with a marker on where you are and a written record of every step already finished. That is what the box shows: two steps done and saved, one in progress, one not started.
- **What lives here** is the planner that turns the goal into those steps, the re-planning when reality disagrees with them, retries, timeouts, and a **checkpoint written after every significant step**.
- **Why checkpoints are the whole layer:** they are what make a human approval practical. Step 3 can stop, wait overnight for a person, and resume exactly where it was. Without them, "ask a human" means "throw the work away and start again".
- **Treat a multi-system run as a saga.** Define the compensating action up front, because "it half worked" — the hotel booked, the flight not — is the *normal* failure of a multi-step agent, not an edge case.
- **Must not** keep state only in memory. Any state a restart would lose is state the agent cannot be trusted with.

### 3 · Tool layer — a catalogue, and therefore a ceiling
<svg viewBox="0 0 560 210" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="A three-column catalogue table. Each row is one tool: its name, what it does, and what it is permitted to touch. Rows are orders.read, refund.issue and kb.search.">
<text class="lay__note" x="14" y="18">the agent holds these names — and nothing else</text>
<rect class="lay__accent" x="14" y="28" width="532" height="146" rx="8" />
<text class="lay__sub" x="28" y="50">tool name</text>
<text class="lay__sub" x="190" y="50">what it does</text>
<text class="lay__sub" x="380" y="50">what it may touch</text>
<path class="lay__rule" d="M24 58 H536" />
<text class="lay__label" x="28" y="78">orders.read</text>
<text class="lay__note" x="190" y="78">fetch one order</text>
<text class="lay__note" x="380" y="78">orders DB · read only</text>
<path class="lay__rule" d="M24 88 H536" />
<text class="lay__label" x="28" y="108">refund.issue</text>
<text class="lay__note" x="190" y="108">refund up to ₹5,000</text>
<text class="lay__note" x="380" y="108">payments API · scoped key</text>
<path class="lay__rule" d="M24 118 H536" />
<text class="lay__label" x="28" y="138">kb.search</text>
<text class="lay__note" x="190" y="138">search help articles</text>
<text class="lay__note" x="380" y="138">search index · read only</text>
<text class="lay__note" x="280" y="196" text-anchor="middle">no tool for it means the agent cannot do it — the catalogue is the ceiling</text>
<defs><marker id="l3-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** The clearest way to see this layer is as a **table you could print out**. Each row is one capability: its name, what it does, and precisely what it is allowed to touch. The agent knows the names in the left column — it never holds a vendor SDK.
- **What lives here** is one adapter per capability, each with a declared contract, a named owner and **its own narrow credential**. `refund.issue` holds a scoped payments key; `orders.read` holds a read-only database role.
- **The table is the ceiling on what the agent can do.** There is no prompt that produces a refund if there is no refund tool, and no prompt that refunds ₹50,000 if the tool caps at ₹5,000. This is why the limit belongs in the tool rather than in the instructions.
- **Must not** share one broad, long-lived credential across tools. That single shortcut is what converts a prompt-injection bug into a breach: the attacker does not get the tool they tricked, they get everything the credential opens.
- Keep mocks of every row for tests, and a fallback provider for the flaky ones.

### 4 · Memory — three stores wearing one word
<svg viewBox="0 0 560 210" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="Three horizontal bars of different lengths on a shared lifetime axis. Working memory is the shortest and lasts only for this run, episodic memory is longer and covers past runs, and long-term memory is the longest and is kept indefinitely.">
<text class="lay__note" x="14" y="18">three stores wearing one word — told apart by how long they live</text>
<text class="lay__label" x="14" y="55">Working</text>
<rect class="lay__accent" x="120" y="36" width="110" height="28" rx="4" />
<text class="lay__sub" x="175" y="55" text-anchor="middle">this task only</text>
<text class="lay__note" x="244" y="55">goal, steps so far, last result — dies with the run</text>
<text class="lay__label" x="14" y="105">Episodic</text>
<rect class="lay__accent" x="120" y="86" width="250" height="28" rx="4" />
<text class="lay__sub" x="245" y="105" text-anchor="middle">what previous runs did</text>
<text class="lay__note" x="384" y="105">audit and replay</text>
<text class="lay__label" x="14" y="155">Long-term</text>
<rect class="lay__accent" x="120" y="136" width="420" height="28" rx="4" />
<text class="lay__sub" x="330" y="155" text-anchor="middle">vector · SQL · graph — facts the agent can look up</text>
<path class="lay__bar" d="M120 180 H540" />
<path class="lay__bar" d="M120 176 V184" />
<path class="lay__bar" d="M370 176 V184" />
<path class="lay__bar" d="M540 176 V184" />
<text class="lay__tiny" x="120" y="198">minutes</text>
<text class="lay__tiny" x="370" y="198" text-anchor="middle">retention period</text>
<text class="lay__tiny" x="540" y="198" text-anchor="end">kept indefinitely</text>
<defs><marker id="l4-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** "Memory" is the most misleading word in the whole architecture. The picture separates the three things it actually means by the only property that distinguishes them: **how long each one lives.**
- **Working context** is the current task — the goal, the steps so far, the last tool result. It lives for minutes and dies with the run.
- **Long-term** is what the agent can look things up in: a vector database for "find me something like this", SQL for facts that must be exactly right, sometimes a graph for relationships. It outlives every run.
- **Episodic** is what previous runs did, kept for audit and replay for a defined retention period.
- **Must not** mix tenants. This is the easiest place in the entire design to leak one customer's data into another's answer, because retrieval is fuzzy by nature — it returns what is *similar*, and similarity does not respect ownership. Per-tenant indexes and row-level permissions, not a filter applied afterwards.
- Everything stored needs **provenance**, so a claim can be traced back to a source, and a **TTL**, so stale content ages out rather than being quietly recalled for years.

### 5 · Validation — one way in, four ways out
<svg viewBox="0 0 560 210" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="What the model produced enters a box of three stacked checks: schema and types, ranges units and enums, and business rules. Four exits leave the box: pass and act on it, repair and re-check, retry the step, and escalate to a person, which is marked amber.">
<text class="lay__note" x="14" y="18">one way in, four ways out — all of it deterministic code, not another model</text>
<rect class="lay__ghost" x="14" y="40" width="120" height="120" rx="6" />
<text class="lay__label" x="74" y="94" text-anchor="middle">what the</text>
<text class="lay__label" x="74" y="110" text-anchor="middle">model</text>
<text class="lay__label" x="74" y="126" text-anchor="middle">produced</text>
<path class="lay__link" d="M134 100 H154" marker-end="url(#l5-head)" />
<rect class="lay__accent" x="160" y="40" width="180" height="120" rx="6" />
<text class="lay__title" x="250" y="62" text-anchor="middle">Checks</text>
<rect class="lay__box" x="172" y="72" width="156" height="24" rx="4" />
<text class="lay__sub" x="250" y="88" text-anchor="middle">schema · types</text>
<rect class="lay__box" x="172" y="100" width="156" height="24" rx="4" />
<text class="lay__sub" x="250" y="116" text-anchor="middle">ranges · units · enums</text>
<rect class="lay__box" x="172" y="128" width="156" height="24" rx="4" />
<text class="lay__sub" x="250" y="144" text-anchor="middle">business rules</text>
<path class="lay__link" d="M340 52 H392" marker-end="url(#l5-head)" />
<rect class="lay__accent" x="398" y="38" width="148" height="28" rx="4" />
<text class="lay__label" x="472" y="57" text-anchor="middle">pass — act on it</text>
<path class="lay__link" d="M340 88 H392" marker-end="url(#l5-head)" />
<rect class="lay__box" x="398" y="74" width="148" height="28" rx="4" />
<text class="lay__sub" x="472" y="93" text-anchor="middle">repair and re-check</text>
<path class="lay__link" d="M340 124 H392" marker-end="url(#l5-head)" />
<rect class="lay__box" x="398" y="110" width="148" height="28" rx="4" />
<text class="lay__sub" x="472" y="129" text-anchor="middle">retry the step</text>
<path class="lay__link" d="M340 156 H392" marker-end="url(#l5-head)" />
<rect class="lay__amber" x="398" y="142" width="148" height="28" rx="4" />
<text class="lay__gatelabel" x="472" y="161" text-anchor="middle">escalate to a person</text>
<text class="lay__note" x="280" y="196" text-anchor="middle">every failure is counted — a rising rate is the first sign a prompt or model has drifted</text>
<defs><marker id="l5-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** This layer is a **sieve**, and the four exits are the point. An agent's output is not "right" or "wrong"; it lands in one of four buckets, and which bucket it lands in has to be decided by code before anybody acts on it.
- **What lives here** is plain deterministic checking: schema, types, ranges, units and enums first, then business rules — the totals reconcile, there is at least one piece of evidence, the date is in this quarter.
- **The four exits must each be a decision you made**, not whatever the code happens to do: pass, repair and re-check, retry the step, or escalate to a person. "It threw an exception" is not one of the four.
- **Must not** be another model asked "does this look right". A model checking a model shares the failure, and gives you a confident second opinion on the same mistake.
- **Count every failure.** The validation failure rate is the earliest signal you have that a prompt, a model version or an upstream data source has drifted — usually days before a human notices the quality drop.

### 6 · Policy and guardrails — one rule set, four checkpoints
<svg viewBox="0 0 560 196" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="A single amber box labelled Policy as code sits at the top. Four dashed lines run from it down to four amber checkpoints in a row: input, plan, tool call and output. The same rule set is enforced at all four.">
<rect class="lay__amber" x="140" y="20" width="280" height="44" rx="6" />
<text class="lay__gatelabel" x="280" y="40" text-anchor="middle">Policy as code</text>
<text class="lay__note" x="280" y="56" text-anchor="middle">one source, versioned with the app</text>
<path class="lay__dash" d="M260 64 C 180 80, 110 86, 76 98" marker-end="url(#l6-dhead)" />
<path class="lay__dash" d="M270 64 C 250 80, 224 86, 210 98" marker-end="url(#l6-dhead)" />
<path class="lay__dash" d="M290 64 C 310 80, 336 86, 350 98" marker-end="url(#l6-dhead)" />
<path class="lay__dash" d="M300 64 C 380 80, 450 86, 484 98" marker-end="url(#l6-dhead)" />
<rect class="lay__amber" x="14" y="104" width="112" height="36" rx="6" />
<text class="lay__gatelabel" x="70" y="127" text-anchor="middle">input</text>
<text class="lay__tiny" x="70" y="156" text-anchor="middle">strip personal data</text>
<rect class="lay__amber" x="154" y="104" width="112" height="36" rx="6" />
<text class="lay__gatelabel" x="210" y="127" text-anchor="middle">plan</text>
<text class="lay__tiny" x="210" y="156" text-anchor="middle">allowed steps only</text>
<rect class="lay__amber" x="294" y="104" width="112" height="36" rx="6" />
<text class="lay__gatelabel" x="350" y="127" text-anchor="middle">tool call</text>
<text class="lay__tiny" x="350" y="156" text-anchor="middle">allow / deny · spend</text>
<rect class="lay__amber" x="434" y="104" width="112" height="36" rx="6" />
<text class="lay__gatelabel" x="490" y="127" text-anchor="middle">output</text>
<text class="lay__tiny" x="490" y="156" text-anchor="middle">safe to show</text>
<text class="lay__note" x="280" y="184" text-anchor="middle">one rule set, enforced four times — in code, never in the prompt</text>
<defs><marker id="l6-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker><marker id="l6-dhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__dhead" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** The mistake this picture exists to prevent is thinking of guardrails as **a box in the chain**. They are one source of rules, enforced at four separate moments, and each moment catches something the others cannot.
- **Input** — strip personal data before it reaches a model; reject unsafe or injected content on the way in.
- **Plan** — the agent may only propose steps it is allowed to take, so a bad plan is stopped before it costs anything.
- **Tool call** — allow and deny lists, per-tool permissions, egress rules, and the spend check. This is the one that actually prevents damage, because it sits in front of the action.
- **Output** — is this safe, on-contract and free of anything that should not leave the building.
- **Must not** live in the prompt. This is the single most important line in the layer: **a rule written in English in a prompt is a request, and a rule written in code in front of the tool is a control.** The model is the thing you are constraining; it cannot also be the constraint.

### 7 · Observability and eventing — one tape, many readers
<svg viewBox="0 0 560 212" xmlns="http://www.w3.org/2000/svg" class="lay" role="img" aria-label="Four writers along the top — ingress, planner, tool call and approval — all write down into one wide append-only tape divided into segments labelled started, tool called, validated, escalated and completed. Below the tape, three readers draw from it: dashboards and alerts, incident replay, and offline evaluation.">
<rect class="lay__ghost" x="12" y="20" width="116" height="30" rx="4" />
<text class="lay__note" x="70" y="39" text-anchor="middle">ingress</text>
<path class="lay__link" d="M70 50 V76" marker-end="url(#l7-head)" />
<rect class="lay__ghost" x="152" y="20" width="116" height="30" rx="4" />
<text class="lay__note" x="210" y="39" text-anchor="middle">planner</text>
<path class="lay__link" d="M210 50 V76" marker-end="url(#l7-head)" />
<rect class="lay__ghost" x="292" y="20" width="116" height="30" rx="4" />
<text class="lay__note" x="350" y="39" text-anchor="middle">tool call</text>
<path class="lay__link" d="M350 50 V76" marker-end="url(#l7-head)" />
<rect class="lay__ghost" x="432" y="20" width="116" height="30" rx="4" />
<text class="lay__note" x="490" y="39" text-anchor="middle">approval</text>
<path class="lay__link" d="M490 50 V76" marker-end="url(#l7-head)" />
<rect class="lay__accent" x="14" y="82" width="532" height="42" rx="6" />
<path class="lay__rule" d="M120 82 V124" />
<path class="lay__rule" d="M226 82 V124" />
<path class="lay__rule" d="M332 82 V124" />
<path class="lay__rule" d="M438 82 V124" />
<text class="lay__sub" x="67" y="108" text-anchor="middle">started</text>
<text class="lay__sub" x="173" y="108" text-anchor="middle">tool called</text>
<text class="lay__sub" x="279" y="108" text-anchor="middle">validated</text>
<text class="lay__sub" x="385" y="108" text-anchor="middle">escalated</text>
<text class="lay__sub" x="492" y="108" text-anchor="middle">completed</text>
<path class="lay__link" d="M110 124 V144" marker-end="url(#l7-head)" />
<path class="lay__link" d="M280 124 V144" marker-end="url(#l7-head)" />
<path class="lay__link" d="M450 124 V144" marker-end="url(#l7-head)" />
<rect class="lay__box" x="32" y="150" width="156" height="34" rx="4" />
<text class="lay__label" x="110" y="171" text-anchor="middle">dashboards, alerts</text>
<rect class="lay__box" x="202" y="150" width="156" height="34" rx="4" />
<text class="lay__label" x="280" y="171" text-anchor="middle">incident replay</text>
<rect class="lay__box" x="372" y="150" width="156" height="34" rx="4" />
<text class="lay__label" x="450" y="171" text-anchor="middle">offline evaluation</text>
<text class="lay__note" x="280" y="204" text-anchor="middle">append-only: you can replay it, you cannot edit it</text>
<defs><marker id="l7-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="lay__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** Everything above writes to **one append-only stream**, and several different consumers read it. The tape is not a log file you grep when something breaks — it is the layer that makes the other six answerable after the fact.
- **What lives here** are traces, logs and metrics on a consistent set of fields — which step, which tool, which model, tokens in and out, cost — plus the event stream itself: started, tool called, validated, escalated, completed, failed.
- **Why append-only matters:** because the same input can produce different behaviour on different days, "what did it actually do" is a question you can only answer from a record that nobody edited.
- **The readers are the return on it.** Dashboards and alerts for budget breaches and latency; incident replay to walk through a run exactly as it happened; and offline evaluation, which lets you test a prompt or model change against real past runs instead of against your imagination.
- **Must not** be bolted on later. Instrumentation added after the first incident cannot tell you about the incident.

## Agent topologies: one agent, or many
How many agents you use is a separate decision from the layers above — the seven layers apply whichever shape you pick. **Start with the simplest shape that works**, and add agents only when one genuinely cannot do the job. Each extra agent multiplies cost, latency and the number of ways the system can go wrong.

**A note on the names, because sources disagree.** The vocabulary here is far more varied than the ideas. What some articles call a **vertical** architecture is the *hierarchical* shape below — higher-level agents directing lower-level ones. What they call **horizontal** is the *swarm* — peers at the same level with no boss. Both are already here under the names practitioners tend to use, and what those sources call **hybrid** is the fifth panel below. You will also meet a third set of words — *reactive*, *deliberative*, *cognitive* — which is **not a topology at all**: it describes how a single agent reasons internally, not how many agents there are, so it answers a different question from this section.

### Single agent
```mermaid
flowchart LR
    G["Goal"] --> A["One agent<br>plans, calls tools,<br>checks its own work"] --> T["Tools"]
```

**Explanation:** One agent owns the whole task. **Use it for** focused work with a clear boundary — summarising documents, triaging a ticket, answering from a knowledge base. **It wins on** being simple to build, cheap to run and, above all, possible to debug: there is one trace to read. **Watch out for** the "god-agent" — forty tools and a three-page prompt, at which point it loses track of its own goal. That crowding, not ambition, is the honest signal that it is time to split.

### Hierarchical (also called vertical)
```mermaid
flowchart TB
    S["Supervisor agent<br>splits the goal, merges the results"]
    S --> R["Researcher"]
    S --> W["Writer"]
    S --> V["Reviewer"]
```

**Explanation:** The shape some sources call **vertical**. A supervisor breaks the goal into roles and hands each to a specialist with its own prompt and its own narrow tools. **Use it for** multi-step work with genuinely distinct jobs — research, then draft, then review. **It wins on** separation of concerns: each role can be tested and improved on its own, and the reviewer catches the writer's mistakes. **Watch out for** coordination overhead and vague hand-offs; the specialists must agree on a shared state format, or the supervisor spends its budget translating between them.

### Graph-based
```mermaid
flowchart TB
    P["Plan"] --> R["Retrieve"]
    R --> A["Act"]
    A --> V["Validate"]
    V -- "passes" --> D["Done"]
    V -- "fails" --> P
```

**Explanation:** The steps are an explicit graph with named nodes, conditional branches and loops, and the agent moves between them. **Use it for** flows where different paths activate depending on what was found, and where you need to be able to prove what happened. **It wins on** reliability: every node is a checkpoint, so retries, resumes and audits are built in rather than bolted on, and a failed validation can route back to re-planning instead of to a dead end. **Watch out for** the design effort — each node needs a real contract. This is usually the right shape once something has to run unattended.

### Swarm / collaborative (also called horizontal)
```mermaid
flowchart TB
    G["Goal"] --> A1["Agent A"]
    G --> A2["Agent B"]
    G --> A3["Agent C"]
    A1 --> J["Reviewer merges them<br>or picks a winner"]
    A2 --> J
    A3 --> J
```

**Explanation:** The shape some sources call **horizontal**: no supervisor, peers at one level. Several agents attack the same goal independently and something combines their answers. **Use it for** work that benefits from more than one angle — analysing a stack of documents, generating options, finding what a single pass would miss. **It wins on** coverage: independent attempts catch edge cases that one agent, committed to its first idea, will not. **Watch out for** cost and non-termination — this is the shape that runs away. It needs a hard step and time budget and a **named tie-breaker**: a reviewer agent or a policy rule that decides, because agents asked to reach consensus will happily discuss forever.

### Hybrid — what most real systems end up being
```mermaid
flowchart TB
    S["Supervisor"]
    S --> A["Intake<br>one plain agent"]
    S --> G["Research<br>a graph, with retries"]
    S --> W["Review<br>a swarm of three"]
```

**Explanation:** The four shapes above are not four products you choose between — they **compose**, and a supervisor's branches do not all have to be the same shape. That is what "hybrid" means, and it is where most systems that survive contact with production actually land.
- **Why it happens:** different sub-problems carry different risk, so they earn different shapes. The trivial branch gets one plain agent. The branch that touches money gets a **graph**, because it needs checkpoints and an auditable path. The branch that is a matter of judgement gets a **swarm**, because three opinions beat one.
- **It is a destination, not a starting point.** Reaching for "hybrid" on day one means committing to the cost of three topologies before knowing which branch needed which. Start every branch as a single agent and let each one earn its promotion — the crowding you feel in a specific branch is the signal, and it tells you *which* shape that branch needs.
- **Watch out for** the supervisor quietly becoming the god-agent you split up to avoid. If it is translating between three different shared-state formats, the branches have drifted apart and the hand-off contracts need fixing before another branch is added.

## Real-world example (in plain words)
**Klarna**, the payments company, is the most-reported example in both directions. In early 2024 it said an AI assistant built on OpenAI's models was handling about **two-thirds of its customer-service chats** — roughly 2.3 million conversations in the first month, which it compared to the workload of 700 full-time agents — and that the average resolution time fell from about 11 minutes to under 2.

What that assistant does on one chat is the whole lesson. A customer writes "my refund hasn't arrived". The agent looks up the order, checks the refund's status in the payment system, reads the policy for that country, and either explains where the money is or starts the refund itself. Those are four different systems; a human agent would open four tabs. Nobody wrote a script for *that* exact combination, because the next customer's problem needs a different three.

The second half matters just as much. By 2025 Klarna said it had pushed too far, that quality had suffered on harder cases, and it began **recruiting human agents again** for customers who want a person. That is not the pattern failing — it is the boundary being found in public. The routine two-thirds suited an agent; the remaining third needed judgement, and the architecture's job is to route it to a human rather than to let the agent improvise.

The same shape runs underneath **AI coding assistants** that read a codebase, change files, run the tests and fix what they broke before handing back — the tests being the validation layer, and the pull request being the human-in-the-loop stop.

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

## Design principles
**The business scenario.** A logistics company runs an "exception desk" of nine people. When a shipment goes wrong — customs hold, failed delivery, damaged pallet — someone opens four systems to work out what happened, then decides: rebook, reroute, refund, or escalate. Volume is 400 exceptions a day and rising; the work is genuinely non-routine, because the right next step depends on what the previous system said. Two of the four systems have APIs, two do not. Nobody on the desk trusts "AI", because last year a chatbot pilot answered customer emails confidently and wrongly.

- **Earn each increment of autonomy; never start at the top.** A fixed workflow that calls a model for one step is cheaper, faster and testable. Reach for an agent only where the steps genuinely differ per case — which, on this desk, is true for rerouting and false for issuing a standard delay credit.
- **The tool catalogue is the ceiling, so put every limit in the tools.** A refund tool capped at £500 cannot issue £5,000, no matter what the model is asked. Limits written in the prompt are requests; limits written in the tool are controls.
- **Budget every run at the door.** Tokens, seconds and pounds, enforced at the edge. Normal services fail by returning an error; agents fail by *continuing to try*, and the number set at ingress is what turns a loop into a cheap failure rather than an invoice.
- **Checkpoint after every significant step.** This is what makes human approval practical: the run pauses overnight for a supervisor and resumes exactly where it stopped, instead of discarding the work and starting over.
- **Validate with deterministic code, never with another model.** Schemas, ranges and business rules decide whether an answer may be acted on. A model asked to check a model gives you a confident second opinion on the same mistake.
- **Make human approval a stop, not a notification.** Anything irreversible — a refund, a reroute that strands a pallet, a customer promise — halts and waits. A message in a channel that an agent has *already* refunded someone is an audit trail, not a control.
- **Decide the compensating action for every side effect, in advance.** "It half worked" is the normal failure of a multi-step agent, not an edge case. If the agent books the reroute and then fails to cancel the original, someone must know what undoes it.
- **Instrument before launch, append-only.** The same input can produce different behaviour on different days, so "why did it do that" is answerable only from a record nobody edited. Retrofitted logging cannot explain the incident that prompted it.
- **Hold a golden set, and run it before and after every prompt change.** Fifty real exceptions with known-good outcomes. Without it, a one-word prompt edit is an unmeasured change to a system that acts on its own — which is how the chatbot pilot lost the desk's trust in the first place.

## How to explain it to a client
**The situation.** Your client is the director of customer operations at an airline. When a flight cancels, 180 passengers need rebooking, and her agents work a queue by hand — open the itinerary, search alternatives, hold seats, phone or message the passenger. A bad weather day means hours of overtime, a collapsed satisfaction score, and passengers who found out from an app before anyone called them. She has been told "AI" is the answer and is sceptical.

**What to say:**

> "Scepticism is the right starting position, because most of what gets called AI here would be a bad fit. Let me describe the narrow thing that is not.
>
> **We'll give an AI assistant a clear goal and a limited set of tools, like a new team member with a company card.** The goal is 'rebook the passengers on this cancelled flight'. The tools are exactly four: read an itinerary, search availability, hold a seat, send a message. It cannot do anything else, because nothing else has been given to it.
>
> It then works the way your best agent works. It looks at a passenger's itinerary, sees they have a connection in Dubai and a wheelchair request, searches for options that preserve both, holds the seats and messages the passenger with two choices. Then it moves to the next passenger. On a 180-passenger cancellation it does the routine 150 while your people take the 30 that need judgement.
>
> The reason this is an agent rather than a normal automation is that the steps are not the same twice. One passenger needs a hotel, one is a minor travelling alone, one has a connecting partner airline. A fixed script would have to anticipate every branch. An agent works out the next step from what it has just found.
>
> **It handles the routine steps on its own, asks a person before anything risky, and records everything it does so your team can always see and review its work.** Anything above a value threshold — a fare difference over a limit, a compensation payment, anything involving an unaccompanied minor — stops and waits for one of your staff to approve."

**If he asks "what stops it doing something expensive or stupid?"** — "Three things, and they are the architecture, not an afterthought. It only has the four tools we gave it, so it literally cannot issue a refund. Anything above a limit you set needs a human approval before it happens. And every step it takes is logged — what it saw, what it decided, what it did — so you can review any case afterwards the way you would review an agent's call recording."

**If he asks "why not just write a normal automation?"** — "If the steps were fixed, you should. A workflow is cheaper, faster and perfectly repeatable, and I would recommend it without hesitation for something like issuing a standard delay voucher. The reason rebooking is different is that the right next step depends on what the previous step found. Pay for an agent only where that is true — and be suspicious of anyone selling you one where it isn't."

**If he asks "will it treat two similar passengers the same way?"** — "Not necessarily identically, and you should know that before you buy. These systems can vary between runs. That is why this fits rebooking — where options genuinely differ and a passenger gets a choice — and does not fit anything that must be provably consistent, like fare calculation or compensation entitlement. Those stay as fixed rules the agent is allowed to call, not decisions it makes."

**If he asks "what happens when it gets stuck?"** — "It hands back. The agent has a limited number of attempts and a clear definition of done; if it cannot reach one, the passenger goes into your agents' queue with everything it already found attached. Your team's worst case is the position they are in today, minus the 150 passengers already handled."
