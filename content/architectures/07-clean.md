---
title: Clean Architecture
slug: clean
order: 7
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Four circles — Entities, Use Cases, Adapters, Frameworks — with all dependencies pointing to the centre.
analogy: A company — core policies at the top, managers carrying them out, translators, and outside vendors.
---

# Clean Architecture

## What it means
Clean Architecture is Robert C. Martin's synthesis. By 2012 the industry already had several architectures saying nearly the same thing — **Hexagonal** (Ports and Adapters) from Alistair Cockburn, **DCI** from Coplien and Reenskaug, **BCE** from Ivar Jacobson. Martin's observation was that they differ in detail but are the same idea: separate the software into layers, keep business rules in the middle, keep interfaces at the edge. Clean Architecture is that idea drawn as four named circles with one stated rule.

The promise is a list of independences. A system built this way is:

- **Independent of frameworks** — the framework is a tool you use, not a cage you build inside.
- **Testable** — business rules can be tested with no UI, no database, no web server.
- **Independent of the UI** — swap a web interface for a console one without touching the rules.
- **Independent of the database** — swap Oracle for Mongo and the rules do not notice.
- **Independent of any external agency** — the rules know nothing at all about the outside world.

The four circles, from the centre out:

1. **Entities** — **enterprise-wide critical business rules**. These are truths about the business that would hold even if this particular application were never built. An `Order` knows its total is the sum of its lines; that is true for the website, the call centre and the batch job alike. Entities change least often.
2. **Use Cases** — **application-specific business rules**. "Place Order" sequences the steps for *this* system: check the restaurant is open, confirm the items, take payment. Use cases direct entities to apply their rules; they do not contain those rules themselves.
3. **Interface Adapters** — translators. Controllers, presenters and gateways, converting data between the form convenient for the inner circles and the form convenient for the outside. Notably, **this is where MVC lives entirely** — views, controllers and presenters are all adapters.
4. **Frameworks & Drivers** — the web framework, the database, the UI toolkit, the devices. Martin's phrasing is deliberately dismissive: *"The web is a detail. The database is a detail. We keep these things on the outside where they can do little harm."*

Two clarifications worth having early. **Four is not a magic number** — the circles are schematic, and you may need more or fewer. What never changes is the rule about which way dependencies point. And **this is not the same as "layers"**: a layered system's business rules depend on its data layer, which is precisely what Clean inverts.

## Architecture diagram
<svg viewBox="0 0 760 620" xmlns="http://www.w3.org/2000/svg" class="rings" aria-hidden="true">
<circle class="rings__band" data-depth="0" cx="380" cy="300" r="290" />
<circle class="rings__band" data-depth="1" cx="380" cy="300" r="230" />
<circle class="rings__band" data-depth="2" cx="380" cy="300" r="170" />
<circle class="rings__centre" data-depth="3" cx="380" cy="300" r="110" />
<text class="rings__ring" x="380" y="40" text-anchor="middle">Frameworks & Drivers</text>
<text class="rings__ring" x="380" y="100" text-anchor="middle">Interface Adapters</text>
<text class="rings__ring" x="380" y="160" text-anchor="middle">Use Cases</text>
<text class="rings__core" x="380" y="292" text-anchor="middle">Entities</text>
<text class="rings__coresub" x="380" y="316" text-anchor="middle">Order · Customer · Restaurant</text>
<path class="rings__arrow" d="M58 540 L246 410" marker-end="url(#clean-arrow)" />
<text class="rings__sub" x="30" y="566">the Dependency Rule: inward only</text>
<defs><marker id="clean-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="rings__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** The **Dependency Rule** states it exactly:

> *Source code dependencies must point only inward, toward higher-level policies.*

Nothing in an inner circle may know anything at all about an outer circle — not a class, not a function, not a variable name. Entities know nothing about use cases; use cases know nothing about controllers; nothing inside knows which database or web framework you chose. This is why the framework is called "a detail".

**What to notice:**
- **Four circles, one rule.** Entities, Use Cases, Interface Adapters, Frameworks & Drivers — and dependencies that only ever point inward.
- **The framework is the outermost ring.** Express, Spring and React sit beside the database as equals: replaceable details.
- **Adapters are translators in both directions.** A controller converts an HTTP request into a plain input object; a presenter converts the result into something a screen can show.
- **Crossing a boundary means changing shape.** An HTTP request object must not travel inward, or the inner circle now depends on the web.

**The rule covers data formats too, and this is the part teams skip.** It is not enough to avoid importing the framework — you must also not let the framework's *shapes* inward. A database row structure returned by your ORM must not be passed into a use case. The moment it is, the inner circle knows something about the outer one, and the independence you were buying is gone.

**Moving inward means moving up in abstraction.** The outermost circle is low-level concrete detail. As you move in, the software becomes more abstract and more general. The innermost circle is the most general and the highest level — and the least likely to change when anything external changes.

## Layer-by-layer: one request crossing the circles
```mermaid
sequenceDiagram
    participant C as Controller
    participant U as PlaceOrder use case
    participant E as Order entity
    participant G as Gateway + DB adapter
    participant P as Presenter
    C->>U: PlaceOrderInput
    U->>E: create order, validate rules
    U->>G: save(order)
    Note over G: interface declared inside,<br>implemented outside
    U->>P: PlaceOrderOutput
    P-->>C: view model / JSON
```
**Explanation:** The web framework hands the request to the controller, which converts it into a simple input object. The use case runs the business steps using entities, saves through a gateway *interface*, and hands the result to a presenter, which formats it for the screen. You could replace the web framework with a command-line tool and the use case would not notice.

**Why this matters:** watch what actually crosses each boundary, because that is where the architecture is either real or decorative.

The controller does not hand the use case an HTTP request — it builds a plain `PlaceOrderInput`. The use case does not return a database row — it produces a `PlaceOrderOutput`. Those simple structures are what make "you could replace the web framework with a command-line tool" literally true rather than aspirational. Martin is blunt about the temptation: *"We don't want to cheat and pass Entity objects or database rows."*

**The apparent contradiction, and how it is resolved.** Control flows outward — the use case needs to call the presenter — but dependencies must point inward. Both cannot be satisfied by a direct call. The resolution is the **Dependency Inversion Principle**: the use case calls an interface it owns (an *output port*), and the presenter in the outer circle implements it. Polymorphism makes the source-code dependency run opposite to the flow of control. The same trick crosses every boundary in the architecture, which is why you will see interfaces declared in surprising places.

**What the presenter is really for.** It takes `OutputData` — which may contain real `Date` and `Currency` objects — and builds a **ViewModel** containing mostly strings and flags, already formatted for display. Dates are formatted here. Button labels and enabled/disabled flags are decided here. That leaves the View with no decisions at all, which is exactly what makes a screen trivially testable.

## Real-world example (in plain words)
Clean Architecture is very popular in **Android and iOS apps** and in .NET and Java backends. Google's official Android guidance — UI layer, optional domain layer, data layer — follows the same thinking.

**In plain words — a food delivery app.** The "Place Order" use case checks the restaurant is open, the items are available and the address is within range. Whether the order arrives from the Android app, the iPhone app, the website or a WhatsApp chatbot, the same use case runs. Only the outer adapters differ.

**A second example — one rule, four front doors, one audit.** A lender runs loan origination. The `AssessApplication` use case is called by a broker portal, a branch system, a partner API and an overnight batch. Because the rule lives in one circle and the channels are adapters, the compliance team reviews one implementation and the lender can demonstrate to a regulator that every channel decides identically. Compare the usual alternative, where four teams each implemented "affordability" and three of them are subtly wrong.

**What it costs, honestly.** A small feature can touch a controller, an input object, a use case, an entity, a gateway interface, an implementation and a presenter. On a system with real rules that structure pays for itself many times over. On a CRUD screen it is a great many files to add a column — which is exactly the objection [Vertical Slice](/architectures/vertical-slice) raises.

**Where it fails in practice.** A team adopts the folder names, then has the repository return ORM entities straight to the controller because mapping felt wasteful. Now the inner circles depend on the ORM, the diagram is a lie, and nobody notices until the database migration is quoted at six months.

## Purpose & use cases
**Good fit**
- **Medium-to-large applications with meaningful business logic** — the rules have to be worth protecting.
- **Products that must run on several platforms or channels**, where you want one implementation of each rule.
- **Teams that value automated testing** — this is the architecture that makes testing rules without infrastructure genuinely easy.
- **Long-lived systems** where the framework and database you start with will not be the ones you finish with.
- **Regulated domains**, where "show me where this decision is made" must have a one-sentence answer.

**Not a good fit**
- **Tiny apps or prototypes** — the many small classes feel like ceremony because they are.
- **Teams unfamiliar with interfaces and dependency inversion without time to learn.** A half-applied Clean Architecture is worse than an honest layered app: all the file count, none of the independence.
- **CRUD-heavy admin tools**, where [Layered](/architectures/layered) or [Vertical Slice](/architectures/vertical-slice) will serve better.

**Signs it is working:** entities and use cases have no framework imports; a new delivery channel is a new adapter rather than a new copy of the rules; the business-rule test suite runs with no infrastructure.

**Signs of strain:** developers describe the architecture as "a lot of mapping" and start taking shortcuts — a repository returning a database entity straight to a controller, or a use case accepting a request object. Each shortcut is small; together they quietly reinstate the dependency the circles existed to prevent.

## Design principles
**The business scenario.** A lender is rebuilding loan origination. Today, affordability rules are implemented four times — once in the broker portal, once in the branch system, once in a partner integration, once in a nightly batch — and an audit has just found that they disagree. Separately, the bank is being migrated off an ageing Oracle estate, and the team has been told that the current system's rules cannot be moved without rewriting them, because they are written in Oracle stored procedures and framework entities. Both problems are the same problem.

- **Obey the Dependency Rule, including for data formats.** No inner circle may mention an outer circle's names *or use its shapes*. Not importing the ORM is half the job; not accepting its row objects is the other half, and it is the half teams skip.
- **Put enterprise-wide rules in Entities.** "A loan's outstanding balance is principal plus accrued interest minus payments" is true regardless of which application is asking. That belongs in an entity, usable by all four channels.
- **Put application-specific rules in Use Cases.** "Assess this application: fetch the credit file, run affordability, record the decision, notify the broker" is specific to this system. Use cases direct entities; they do not re-implement what entities already know.
- **Cross boundaries with simple data structures only.** Plain input and output objects. Never an entity, never a database row, never an HTTP request. For the lender, this is what makes the Oracle migration a change at the edge rather than a rewrite of the rules.
- **Invert dependencies at every boundary.** When a use case needs something from outside, it declares an interface and the outside implements it. This is how control can flow outward while dependencies point inward.
- **Keep the presenter doing the formatting.** Dates become strings, amounts become formatted currency, buttons become labels and flags — all before the View sees anything. A View with no decisions is a View that cannot be wrong.
- **Decide frameworks late and treat them as replaceable.** The web is a detail. The database is a detail. If swapping either is a six-month project, the circles are not real.
- **Expect to defend the mapping.** Someone will propose returning the ORM entity directly to save time, and on that day it genuinely is faster. The answer is that you are not optimising for today's feature; you are paying a small, predictable cost to keep the rules movable. Say it in review, every time, until it stops coming up.

## How to explain it to a client
**The situation.** Your client is the lender's COO. She has two live problems: an audit finding that four channels assess affordability differently, and a database migration her CIO says will take six months because "the rules are in the database". She is not interested in architecture; she wants to know how one approach fixes both.

**What to say:**

> "Think about how your company itself is organised. At the centre are your policies — what makes a loan affordable, how interest accrues. Those are true no matter who is asking. Around that sit your managers, who carry out specific procedures using those policies: assess an application, approve a drawdown. Around them are translators — the people who take a broker's form, or a partner's data feed, and turn it into something your managers can work with. And on the very outside are your suppliers: the software vendors, the database, the web platform.
>
> Your system will mirror that, and there is one rule: **the inside never depends on the outside.** Your policies do not know what a web form is. Your procedures do not know which database you bought.
>
> That one rule fixes both of your problems.
>
> **The audit finding.** Affordability becomes one piece of code at the centre. The broker portal, the branch system, the partner API and the overnight batch all become translators on the outside, and all four ask the same centre. You can hand your auditor one implementation and the tests that prove it, rather than four teams' assurances.
>
> **The migration.** Because the rules never knew which database they were using, moving off Oracle happens entirely on the outside. Your rules are not opened, so they do not need re-approving — and re-approving is where most of that six months actually goes.
>
> The cost I want to be straight about. This structure means data gets reshaped as it moves between the outside and the centre, and that is extra work on every feature. On a simple system it would be waste. On yours — where the rules *are* the product, the regulator asks where decisions are made, and your technology is being replaced underneath you — it is the thing that makes both of those answerable."

**If she asks "how do I know the rules are really separate?"** — "One test, and you can ask for it at any time: can the team run the full affordability suite with no database, no web server and no network? If it passes, the rules genuinely do not depend on any of it. That same run is what you give the auditor."

**If she asks "will this slow the team down?"** — "Yes, slightly, and visibly — on small changes, early on. What you are buying is that the hundredth rule change is as safe as the first, and that changing a supplier is a project at the edge rather than a rewrite. If your system were going to be replaced in two years I would not recommend it. It is going to run for fifteen."
