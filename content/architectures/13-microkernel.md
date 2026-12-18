---
title: Microkernel (Plugin) Architecture
slug: microkernel
order: 12
level: 3
level_name: Thinking in business domains
category: Code organisation
one_liner: A small core system with features added as independent plugins.
analogy: A smartphone — the phone is the core; apps are plugins you install or remove.
---

# Microkernel (Plugin) Architecture

## What it means
The microkernel pattern — also called the **plug-in architecture** — has exactly two kinds of parts:

- A **core system** containing the minimal functionality needed to run at all.
- **Plug-ins**: independent add-ons that extend the core, each following a contract the core defines.

Think of a **smartphone**. The phone itself does the basics: calls, settings, the app store. Everything else — WhatsApp, your banking app, games — is something you install. Removing an app does not break the phone, and the app's authors never touched the phone's software.

**The problem it solves is a specific and painful one.** It applies when your product has many integration points with outside entities, *and you cannot predict which ones you will need next*. That second half is the crux. If you knew the full list up front you could design for it. When you do not — new countries, new customers, new regulations, new partners — every unknown becomes a change to the core, and a product that must be modified for each customer eventually becomes one codebase per customer.

Microkernel inverts that. In most architectures, changing a rule affects the whole system because the rules live in it. Here the rules are divided into plug-ins, so adding a customer's behaviour means adding a part, not editing the whole.

**Three pieces make it work:**
- **The contract** — the input and output the core and plug-ins agree on. It is what lets them exchange data even though they are built separately and may not even share a type system.
- **The registry** — the core's record of what is currently installed. It typically holds each plug-in's name, where to find it, its data contract and the contract's format. Install a plug-in and the registry gains an entry; remove one and it loses it. It can be as simple as a map in memory.
- **Adapters** — when you must use a third-party module whose contract you do not control, an adapter translates it to yours. This is the Adapter pattern doing exactly its job, and it means the core needs no special-case code for any particular module.

The hardest judgement is not technical: **deciding what is genuinely core and what is variation**. Get it wrong and every "plug-in" needs a core change to work — which is the branching problem with extra ceremony.

## Architecture diagram
```mermaid
flowchart TB
    subgraph CORE["Core system"]
        K["Core features"]
        REG["Plugin registry<br>knows installed plugins"]
        CON["Plugin contract<br>the rules every plugin follows"]
    end
    P1["Plugin: GST tax rules"] --> CON
    P2["Plugin: VAT tax rules"] --> CON
    P3["Plugin: PDF export"] --> CON
    P4["Plugin: Tally integration"] --> CON
```
**Explanation:** The core defines a **contract** (an interface) and a **registry** of available plugins. At runtime, the core asks the registry which plugins are installed and calls them through the contract. Plugins don't know about each other and can be added, upgraded or removed independently.

**What to notice:**
- **Plugins point at the contract, not at the core's internals.** That is what lets the core be rewritten without breaking them.
- **The registry is the indirection.** The core asks "what is installed?" at runtime instead of containing a hard-coded list, so adding a plugin needs no core release.
- **Plugins do not point at each other.** Plugin-to-plugin dependencies recreate exactly the tangle the style exists to prevent.

**The core is small on purpose, and keeping it small is an ongoing fight.** Every feature added to the core is a feature every plug-in must now live with, and every core change risks every plug-in. The pressure to "just put it in the core, it's quicker" never stops — and giving in is how this architecture decays into an ordinary monolith with an awkward extension API.

**What the registry entry actually needs.** Not just a name. Where the plug-in lives, which version of the contract it speaks, and what format its data arrives in. That last one is what allows a plug-in written three years ago in a different language to keep working.

## Layer-by-layer: plugin life cycle
```mermaid
sequenceDiagram
    participant Dev as Plugin developer
    participant Reg as Plugin registry
    participant Core as Core system
    participant P as Plugin
    Dev->>Reg: Install plugin
    Reg->>Core: New plugin available
    Core->>P: Initialise using contract
    Core->>P: Call feature when needed
    P-->>Core: Result
    Dev->>Reg: Uninstall plugin
    Reg->>Core: Plugin removed — core keeps working
```
**Explanation:** The core stays small and stable; growth happens in plugins. This lets a product support customer-specific or region-specific behaviour, and lets third parties build an ecosystem.

**Why this matters:** the lifecycle is where the economics show up.

Install, initialise, call, uninstall — and at no point does the core change. A new country, a new customer rule or a third-party extension becomes a **deployment decision** rather than a development project in the core team's backlog. That is the difference between "we can support you in two weeks" and "we'll put it on the roadmap".

It also changes how you release. Because a plug-in deploys on its own, you are not reshipping the whole product to deliver one customer's feature — which means less downtime and a much smaller blast radius when something is wrong.

**Two obligations come with that freedom:**
- **The contract must be versioned.** Plug-in authors cannot be made to update in step with you, especially if some of them work for other companies. A breaking change to the contract breaks all of them simultaneously, and you will find out from your customers.
- **The core must isolate failure.** A plug-in written by someone else will eventually throw, hang or leak memory. If that takes the product down, the architecture has made things worse rather than better. Time-limit calls, catch what they throw, log it, and degrade.

**Testing gets easier too**, which is often undersold. Each plug-in can be tested in isolation against the contract, without the rest of the product — so a tax rule for one country is verifiable on its own.

## Real-world example (in plain words)
**Eclipse IDE** is the canonical case. The base product is, essentially, just an editor. Everything developers actually value — language support, debuggers, version control, build tools — arrives as plug-ins. **Web browsers** work the same way with extensions, as do **WordPress** and **VS Code**.

**A concrete smaller example — a code review tool.** The core reads a Java file and produces a report. Every actual check is a plug-in: one validates header standards, one checks SQL usage, one inspects interceptors, one verifies audit writes. The registry is a simple map from check name to plug-in class. Adding a new standard to enforce means writing one plug-in; the core never changes.

**In plain words — accounting software sold internationally.** The core handles ledgers and invoices, which work the same everywhere. Tax rules do not: GST in India, VAT in the UK, sales tax by state in the US. Each is a plug-in. Launching in a new country means writing one plug-in, not modifying the core — and crucially, not risking the eleven countries that already work.

**A second example — the ecosystem effect.** Once the contract is public, people you have never met can extend your product. Shopify's app store, Chrome's extensions and VS Code's marketplace are all this architecture creating a market. That is a business strategy expressed as an architectural choice: you cannot have a third-party ecosystem without a stable plug-in contract.

**Where it struggles.** When the core itself changes often. Every core change risks every plug-in, so the stability that makes the style valuable is also a constraint on the team that owns the core. If your product is still finding its shape, freezing a public contract too early is expensive.

## Purpose & use cases
**Good fit**
- **Products sold to many customers who each need something different** — the alternative is a branch per customer, which collapses within a couple of years.
- **Rules engines** where rules vary by region or client: insurance claims, tax, pricing, compliance.
- **Platforms that want third-party developers** to build extensions, because that requires a stable contract by definition.
- **Systems with many unpredictable integration points** — this is the pattern's sweet spot, and the unpredictability is what justifies it.
- **Where features must be deployable independently** with minimal downtime.

**Not a good fit**
- **Systems where most features are tightly connected to each other** — if everything needs everything, plug-in boundaries are artificial.
- **Products whose core changes frequently**, because every change destabilises the plug-ins.
- **Very high-throughput systems** where the indirection and isolation cost real latency, and where this pattern's modest scalability becomes a ceiling.
- **Anything where the contract cannot be analysed carefully up front** — this architecture is unusually unforgiving of a rushed start.

**Signs it is working:** onboarding a customer with unusual requirements means writing a plug-in, and the core release notes do not mention them. A plug-in can be tested entirely on its own.

**Signs of strain:** plug-ins routinely need "just one small change" to the core; plug-ins have started depending on each other; the contract has been versioned three times in a year. All three mean the boundary is in the wrong place, and it is worth redrawing before the plug-in count grows.

## Design principles
**The business scenario.** A company sells accounting software to small businesses in eleven countries. Each country has its own tax rules, its own statutory report formats and its own integrations with local banking and filing systems. Today they maintain eleven branches of the codebase. A change to invoicing has to be merged eleven times, two of the branches are a year behind, and a new country is quoted at four months. Sales has just signed a deal requiring two more countries by Q3.

- **Keep the core minimal and stable — and defend it.** Only what every customer in every country needs: ledgers, invoices, the plug-in machinery. Every feature added to the core is a feature all eleven countries must now carry, and every core change is a risk to all eleven.
- **Define the contract explicitly, and version it from day one.** This company's plug-ins will outlive the people who wrote them, and some will be written by local partners they do not control. Decide now how a plug-in declares which contract version it speaks, and how the core handles an old one. Retrofitting versioning is the most common expensive mistake here.
- **Analyse before you build.** This pattern punishes a rushed start more than most. Four things genuinely need deciding up front: **contract versioning**, **how the registry works**, **plug-in granularity** (one plug-in per country? per tax type? per report?), and **how plug-ins connect** (in-process, separate process, remote). Getting granularity wrong is the one that hurts quietly — too fine and you have hundreds of trivial plug-ins, too coarse and each one is a mini-monolith.
- **Plug-ins must not depend on each other.** They extend the core, not one another. The moment the UK VAT plug-in calls into the Irish one, you have recreated the tangle. If two genuinely share logic, that logic belongs in the core or a shared library both may use.
- **Discover at runtime through a registry.** The core asks what is installed rather than holding a hard-coded list, so adding a country's plug-in needs no core release. That is what turns "four months" into "two weeks".
- **Use an adapter when you do not own the contract.** For the local banking integration supplied by a third party, write an adapter that translates their interface to yours. The core must never contain special-case code for a particular vendor.
- **Fail safely — assume plug-ins are hostile.** One misbehaving plug-in must not take the product down for eleven countries. Time-limit calls, catch exceptions at the boundary, log which plug-in failed, and degrade that feature rather than the product.
- **Be honest about what is core and what is variation.** If most "plug-ins" need core changes to function, the boundary is wrong. Re-examine it rather than growing the core one exception at a time.

## How to explain it to a client
**The situation.** Your client is the accounting software company's managing director. He has just signed two new countries for Q3 and been told by engineering that each takes four months. He does not want to hear about architecture; he wants to know why adding a country is a four-month project and whether that can change.

**What to say:**

> "The reason a new country takes four months is that you are not running one product. You are running eleven. Each country has its own full copy of the software, with that country's tax rules woven through it. Every time you improve invoicing, someone merges that improvement into eleven copies — and two of those copies are now so far behind that merging is genuinely risky.
>
> What I want to do is make it one product again, with the country-specific parts as removable pieces.
>
> Think of your phone. The phone does calls, settings and the app store. Everything else is an app you install. The phone's makers did not write your banking app, and when you delete it, your phone still works. Your accounting product can work the same way: the core does ledgers and invoices — which are the same in every country — and each country's tax rules, report formats and bank integrations become an installable piece.
>
> What that changes for you commercially. **A new country stops being a development project and becomes a small piece of work** — roughly two weeks rather than four months — because we are adding a part, not modifying the product. **An improvement to invoicing is made once** and every country gets it, instead of eleven merges. And **you can let partners build the pieces.** Your Irish partner knows Irish filing far better than your team does; if the contract is public, they can write that piece themselves. That is how you enter countries you have no staff in.
>
> Two things I want to be straight about. First, this needs careful design up front — in particular, exactly what a country-piece is allowed to do and how we handle it when we need to change those rules later. That is a few weeks of thinking before much code gets written, and rushing it is the main way this goes wrong. Second, the core has to stay small. There will be constant pressure to put a country's special case into the core because it is quicker that week. Every time we do, all eleven countries carry it. I will push back on that, and you should back me."

**If he asks "can we keep selling while we do this?"** — "Yes. We take the two worst-diverged branches first and bring them onto the new structure one at a time. Nothing is a big-bang switch, and the Q3 countries can be built as pieces from the start — so they are the first to benefit rather than the last."

**If he asks "what's the risk?"** — "The main one is getting the boundary wrong — deciding something is country-specific when it is actually universal, or the reverse. We reduce that by doing two countries before we commit to the pattern for all of them, and by expecting to adjust it after the second."
