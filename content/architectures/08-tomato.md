---
title: Tomato Architecture
slug: tomato
order: 8
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: A pragmatic, simplified take on Hexagonal and Clean — keep the business core separate, but skip "just in case" abstractions.
analogy: Renovating a house you own — keep the rooms well organised, but don't install adapters for appliances you'll never buy.
---

# Tomato Architecture

## What it means
Tomato Architecture was proposed by Java developer Siva Prasad Reddy as a **common-sense reaction** to over-engineered [Hexagonal](/architectures/hexagonal) and [Clean](/architectures/clean) Architecture projects. It keeps their best idea — the business logic should not be mixed up with web, scheduling or command-line code — but rejects layers of interfaces added only "in case we change technology one day".

Reddy is blunt that none of it is new: it is *"just a few good coding practices and architectural decisions to keep things simple and bring back some sanity to prevent over-engineering."* That is the point — there is no framework to adopt and no new vocabulary, only permission to stop doing things you were doing out of habit.

Its guiding ideas, in plain words:
- Do what is best for *your* software, not what is fashionable.
- Keep things simple; don't design for requirements you are only guessing about.
- Research your technology choices, pick the right ones, and **use them fully** instead of hiding them behind abstractions.
- Prove the system works **as a whole**, not just in isolated pieces.

Think of **renovating a house you own and plan to live in**. You keep the kitchen, bedrooms and wiring well organised. But you don't fit universal adapters in every socket in case you one day import appliances from five different countries. If that day comes, you'll change the sockets then.

**The problem it solves.** Hexagonal and Clean earn their structure when a swap is genuinely coming. The trouble is that teams adopt the structure *first* and look for the swap afterwards. The result is a codebase where adding one field means editing an input port, a use case, an output port, an adapter and two mappers; where almost every interface has exactly one implementation and always will; and where a new joiner needs a week to find the three lines that actually calculate anything. Nobody decides to build that. It accumulates, one defensible file at a time, and each file is easy to justify in review — which is precisely why it keeps happening.

**Why those abstractions got there in the first place.** The usual argument for them is testability: hide the database behind an interface and you can unit-test the core with no database at all. Reddy's answer is that this was a solution to a problem that has since been fixed. *"I wonder this whole idea of 'We should have core domain completely independent of external dependencies' philosophy came from the time when testing with real dependencies is very challenging or not possible at all. Luckily, we have better technology now (ex: Testcontainers)."* If you can start a real PostgreSQL in a container in seconds, you no longer have to distort the design to get a fast test.

Two things follow. Enterprise systems run for decades with developers joining and leaving throughout, so simple, boring code is the cheaper thing to hand over. And — a caveat Reddy states himself — these guidelines target **enterprise business applications**, the systems he has spent his career on. A library, or a product that genuinely ships against several databases, is a different problem, and ports and adapters are worth their cost there.

The name is a joke: Hexagonal's six sides mean nothing, and there is already an [Onion](/architectures/onion) Architecture — so why not a Tomato?

## Architecture diagram
<svg viewBox="0 0 780 364" xmlns="http://www.w3.org/2000/svg" class="tomato" role="img" aria-label="An outer box holds the application. On its left, a group of delivery mechanisms: WebApp slash REST APIs, Scheduled Jobs, Message Listeners and CLI, each with an arrow into the Application Core on the right. The Application Core contains Component 1, Component 2 and Component 3 stacked in a column, an External Service Integrations box beside them, and a Shared Domain Model band spanning the full width underneath. Three arrows leave External Service Integrations, cross the application boundary, and reach a database, a message broker and third-party web APIs standing outside.">
<rect class="tom__app" x="14" y="40" width="580" height="306" rx="10" />
<rect class="tom__group" x="30" y="62" width="156" height="262" rx="8" />
<rect class="tom__in" x="44" y="82" width="128" height="46" rx="6" />
<text class="tom__inlabel" x="108" y="100" text-anchor="middle">WebApp /</text>
<text class="tom__inlabel" x="108" y="116" text-anchor="middle">REST APIs</text>
<rect class="tom__in" x="44" y="140" width="128" height="46" rx="6" />
<text class="tom__inlabel" x="108" y="158" text-anchor="middle">Scheduled</text>
<text class="tom__inlabel" x="108" y="174" text-anchor="middle">Jobs</text>
<rect class="tom__in" x="44" y="198" width="128" height="46" rx="6" />
<text class="tom__inlabel" x="108" y="216" text-anchor="middle">Message</text>
<text class="tom__inlabel" x="108" y="232" text-anchor="middle">Listeners</text>
<rect class="tom__in" x="44" y="256" width="128" height="46" rx="6" />
<text class="tom__inlabel" x="108" y="285" text-anchor="middle">CLI</text>
<rect class="tom__core" x="222" y="62" width="356" height="262" rx="8" />
<text class="tom__coretitle" x="400" y="86" text-anchor="middle">Application Core</text>
<rect class="tom__comp" x="240" y="98" width="146" height="44" rx="6" />
<text class="tom__complabel" x="313" y="125" text-anchor="middle">Component 1</text>
<rect class="tom__comp" x="240" y="150" width="146" height="44" rx="6" />
<text class="tom__complabel" x="313" y="177" text-anchor="middle">Component 2</text>
<rect class="tom__comp" x="240" y="202" width="146" height="44" rx="6" />
<text class="tom__complabel" x="313" y="229" text-anchor="middle">Component 3</text>
<rect class="tom__ext" x="400" y="98" width="160" height="148" rx="6" />
<text class="tom__extlabel" x="480" y="164" text-anchor="middle">External Service</text>
<text class="tom__extlabel" x="480" y="182" text-anchor="middle">Integrations</text>
<rect class="tom__domain" x="240" y="260" width="320" height="44" rx="6" />
<text class="tom__domainlabel" x="400" y="287" text-anchor="middle">Shared Domain Model</text>
<path class="tom__link" d="M172 105 C192 105 194 148 214 150" marker-end="url(#tom-head)" />
<path class="tom__link" d="M172 163 C192 163 196 176 214 177" marker-end="url(#tom-head)" />
<path class="tom__link" d="M172 221 C192 221 196 204 214 203" marker-end="url(#tom-head)" />
<path class="tom__link" d="M172 279 C192 279 194 232 214 230" marker-end="url(#tom-head)" />
<path class="tom__link" d="M560 150 C596 150 606 100 630 92" marker-end="url(#tom-head)" />
<path class="tom__link" d="M560 172 C596 172 606 178 630 180" marker-end="url(#tom-head)" />
<path class="tom__link" d="M560 196 C596 196 608 252 632 262" marker-end="url(#tom-head)" />
<path class="tom__cyl" d="M638 70 a34 9 0 0 1 68 0 v36 a34 9 0 0 1 -68 0 z" />
<ellipse class="tom__cyltop" cx="672" cy="70" rx="34" ry="9" />
<text class="tom__outlabel" x="672" y="134" text-anchor="middle">Database</text>
<path class="tom__cyl" d="M652 158 h36 a9 18 0 0 1 0 36 h-36 a9 18 0 0 1 0 -36 z" />
<ellipse class="tom__cyltop" cx="688" cy="176" rx="9" ry="18" />
<text class="tom__outlabel" x="672" y="222" text-anchor="middle">Message broker</text>
<circle class="tom__globe" cx="672" cy="272" r="28" />
<ellipse class="tom__globeline" cx="672" cy="272" rx="12" ry="28" />
<path class="tom__globeline" d="M644 272 H700" />
<path class="tom__globeline" d="M650 256 H694" />
<path class="tom__globeline" d="M650 288 H694" />
<text class="tom__outlabel" x="672" y="320" text-anchor="middle">Third-party web APIs</text>
<defs><marker id="tom-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="tom__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:**
- **Ways in** — WebApp/REST APIs, Scheduled Jobs, Message Listeners and CLI. Each one unpacks the request and delegates to the Application Core. HTTP, scheduler and CLI concerns stop at this edge: *"HTTP/Scheduler/CLI logic should NOT leak into here."*
- **Application Core** — packaged **by feature**, not by technical layer. Component 1, 2 and 3 are business capabilities (Orders, Payments, Customers), each holding its own logic. The core "should expose APIs that can be invoked from a `main()` method".
- **Shared Domain Model** — the domain objects every component works with, spanning the whole core. State-change methods belong on these objects, not in a service layer.
- **External Service Integrations** — **inside** the core, gathered in one place. This is the only part that talks outward: to the database, to brokers, to third-party APIs.
- **Outside the box** — the database, the message broker and third-party web APIs sit beyond the application boundary.

**What to notice:**
- **The feature components never reach the outside themselves.** Every outbound call goes through External Service Integrations. That single fact is what keeps a database swap or a vendor change confined to one package, without an interface at every boundary.
- **External Service Integrations lives inside the core, not outside it.** This is the detail that distinguishes Tomato from [Hexagonal](/architectures/hexagonal): there is no ring of ports and adapters around the core. Integration code is simply ordinary code, kept together, and the rule is softer — *don't let it influence the Application Core too much*.
- **Four ways in, one core.** Because the core is callable from a `main()` method, adding a fifth delivery mechanism is a new thin box on the left and nothing else.
- **The core is sliced vertically.** There is no system-wide `services` package and no system-wide `repositories` package, which is what makes one feature readable in one place.

## Layer-by-layer: Hexagonal vs Tomato for the same feature
Here is one feature — placing an order — built both ways. Both keep the business logic out of the controller; they differ in how many boundaries that logic is reached through.

### Hexagonal — the strict version
```mermaid
flowchart TB
    H1["Controller adapter"] --> H2["PlaceOrder<br>input port interface"]
    H2 --> H3["PlaceOrder use case"]
    H3 --> H4["OrderRepository<br>output port interface"]
    H4 --> H5["JPA adapter class"]
    H5 --> H6[("Database")]
```

**Explanation:** Six steps, two of which — the input port and the output port — are interfaces that exist so the thing on either side can be replaced. The use case can be driven by something other than a web controller, and the repository can be backed by something other than JPA. Nothing about the business rule changes when either is swapped, and that is what the extra files buy.

### Tomato — the pragmatic version
```mermaid
flowchart TB
    T1["OrderController"] --> T2["OrderService<br>business logic"]
    T2 --> T3["OrderRepository<br>framework repository"]
    T3 --> T4[("Database")]
```

**Explanation:** Four steps, and the two interfaces are gone. The controller calls the service directly; the service uses the framework's own repository directly. The business rule still sits in exactly one place and still knows nothing about HTTP — the separation is identical. What was given up is the ability to swap, which this team had no plan to use. *"Don't create interfaces with the hope that someday we might add another implementation."*

**Why this matters:** the two differ by two files per feature, which sounds trivial until you multiply it. Across thirty features that is sixty extra files, sixty names to agree on, and a mapping step on every read and write. If the swap those files defend against is real, it is a bargain. If it is not, you pay the carrying cost on every change for the life of the system.

**Testing differs too, and it is not a footnote.** When a repository is a port with a mock implementation, tests are fast and prove little: they confirm the service called a method a real database might reject. Tomato pushes weight onto **integration tests with real dependencies** — a real database in a container, real migrations, real constraints — to *"test not only units, but whole features"*. Slower tests that fail for real reasons, instead of fast tests that pass for fake ones.

## Real-world example (in plain words)
A **schools trust runs its own fee management system** — Spring Boot and PostgreSQL, four developers, fourteen schools. PostgreSQL was chosen deliberately and nobody intends to leave it. Here is the whole source tree, which is the quickest way to tell whether your own project already works this way:

```text
com.trust.fees
├── admissions/      AdmissionController, AdmissionService, ApplicationRepository
├── fees/            FeeController, FeeService, Invoice, InvoiceRepository
├── timetable/       TimetableController, TimetableService, SlotRepository
├── integrations/    PaymentGatewayClient, SmsClient
└── common/          Money, AcademicTerm, exceptions
```

Four business folders, and nothing named `controllers/`, `services/` or `repositories/`. "Show me how fees work" is one directory, not a trail through four.

**Follow one payment end to end.** A parent pays a term invoice. `FeeController` reads the invoice id and amount and calls `FeeService` — that is all it does. `FeeService` holds the rules worth protecting: the sibling discount, the staff-child concession, the hardship waiver needing trustee approval above a threshold, the late-payment ladder. It loads and saves through `InvoiceRepository`, a plain Spring Data interface used directly, including a projection that fetches the twelve columns the billing run needs rather than whole entities. There is no `InvoicePort`, no `JpaInvoiceAdapter`, no mapper between a domain `Invoice` and a persistence `InvoiceEntity`. Taking the money leaves through `PaymentGatewayClient` — the only class that knows the gateway's field names, retry rules and webhook signatures.

**Now the same rules through a different door.** The nightly job raises next term's invoices for every pupil. It reimplements nothing: it calls the same `FeeService`. That is the "callable from a `main()` method" test passing in practice, and it is why a discount change is edited once rather than once per channel.

**What strict Hexagonal would have added.** An input port and an output port per use case, plus adapters, across Admissions, Fees and Timetable — roughly forty extra files for four developers to maintain, defending a database migration nobody has planned. The trust gets the same separation without them, and keeps the one wrapper that earns its place, because the payment contract is re-tendered every three years.

A Spring Boot reference implementation laid out this way is published at [tomato-architecture.github.io](https://tomato-architecture.github.io/).

## Purpose & use cases
**Good fit**
- Most business web applications and REST APIs with a settled technology stack.
- Monoliths and [modular monoliths](/architectures/modular-monolith) organised by feature.
- Teams that want clean separation without the ceremony of many interfaces.
- Projects where fast delivery and readable code matter more than theoretical replaceability.
- Teams willing to invest in integration tests, because that is where Tomato's safety net actually sits.

**Not a good fit**
- Systems that genuinely need to swap vendors or support several (for example multiple payment gateways or databases per client) — Hexagonal's ports and adapters earn their cost there.
- Products that must run the same core through many very different channels or platforms.
- Teams that would read "pragmatic" as permission to mix business logic into controllers — the separation rules still apply.
- Libraries and frameworks, rather than applications: replaceability is the product there, so the abstraction *is* the value.

**Signs it is working:** a new developer finds a feature's rules in one folder on their first day; adding a field touches two files rather than seven; the integration suite runs against a real database and fails for reasons that would also have failed in production; and nobody can point at an interface in the codebase and be unable to say what it is for.

**Signs of strain:** you find yourself writing the same `if (provider == ...)` branch in three services — that is a port asking to be born, and the honest move is to create it rather than defend the absence. The opposite symptom is worse: controllers growing conditionals, services thinning into pass-throughs, and the same rule appearing in two places. The first is Tomato telling you a boundary has become real. The second is a team that kept the licence and dropped the discipline.

## Design principles
**The business scenario.** The school fee management system is inherited from a contractor who left mid-build: three hundred files, and an `AdmissionsService` you cannot read without opening four other packages to find out what a `CustomerPort` does. The team is four people and the next billing run is six weeks away. Each of these eight guidelines answers a cost Siva Prasad Reddy's teams actually paid, and ignoring any of them shows up the same way — an estimate that keeps growing while the feature stays the same size.

- **Package by feature.** Split by `admissions/`, `fees/`, `timetable/` before splitting by `controllers/`, `services/`, `repositories/`. Work arrives as "change how sibling discounts work", never as "change the service layer". Layer-first packaging is defensible inside a microservice already scoped to one capability; in a monolith it scatters every change across four packages.
- **Keep the Application Core independent of the delivery mechanism.** The core "should expose APIs that can be invoked from a `main()` method" — apply that literally. If the fee calculation needs an HTTP request object, it will not run from the nightly job either, and you will end up with a second copy that drifts.
- **Separate business logic execution from input sources.** Controllers, listeners and scheduled jobs pull data out of the request and delegate. A controller that checks `existsByEmail` before saving has taken ownership of a rule; when the CLI needs the same behaviour, that check is duplicated or missed.
- **Don't let External Service Integrations influence the Application Core too much.** People skip this one because it sounds like what Tomato argues against — it isn't. Building a `Pageable` inside `CustomerService` leaks Spring Data into business code; asking the repository for `findAll(pageNo)` keeps that vocabulary in one class. Not an interface at the boundary; persistence terms simply stop at the repository.
- **Keep domain logic in domain objects.** If a method only reads or changes one object's own state, it belongs on that object: `cart.getTotal()`, not `cartService.calculateCartTotal(cart)`. A service that accumulates these turns domain objects into bags of fields.
- **No unnecessary interfaces.** Don't write one "with the hope that someday we might add another implementation" — if that day comes, extracting it is a couple of keystrokes. If the reason is testing, Mockito mocks classes without one. The fee system's twenty-nine single-implementation interfaces bought nothing and cost a package hop on every read.
- **Embrace the framework's power and flexibility.** You chose Spring deliberately; use its declarative transactions, caching and security instead of reimplementing them behind your own annotations in case you switch one day. Where you want extra meaning, compose on top — a `@UseCase` annotation that is itself `@Transactional`.
- **Test not only units, but whole features.** Unit-test the logic, then prove the feature works against a real database and a real broker. The idea that the core must be wholly independent of external dependencies grew up when testing against real ones was impractical; with Testcontainers it is not. Slightly slower tests buy the only thing that matters on a billing run.

## How to explain it to a client
**The situation.** Your client is the operations director of a schools trust, and she is not technical. The outgoing contractor told her the fee system was "properly architected". He also quoted **four weeks** to change how sibling discounts are calculated — one rule, in a system the trust has already paid for twice. Those two statements are, to her, obviously in tension, and she wants to know which one to stop believing. Her constraint is a September go-live and a budget that will not move.

**What to say:**

> "Think about renovating a house you own and intend to live in for the next ten years.
>
> You would absolutely keep it well organised. The wiring goes in the walls, not across the floor. The kitchen is a kitchen. When you want to change how the heating works, you know which room to go to. That part is not optional, and we are keeping all of it: **we'll keep your business rules organised in one clear place, separate from the screens and background jobs.**
>
> What you would *not* do is fit universal adapters to every socket in the house, in case you one day import appliances from five different countries. That costs money today, it clutters every room, and it guards against something you have no plan to do. If that day ever came, you would change the sockets then.
>
> That is the decision in front of us. The previous team fitted the adapters everywhere. They weren't careless — it's a respected approach, right for some systems. But it was built as though you were about to replace your database and launch on four new platforms, and you are doing neither. That extra structure is most of what makes a one-rule change cost four weeks.
>
> So **we won't spend your budget building flexibility you're unlikely to need — we've chosen proven technology and we'll use it fully. If something truly needs to change later, we'll change that part then.**
>
> There is one place we will keep the adapter, deliberately: the payment gateway. That contract goes out to tender every three years, so that change is real and worth isolating. Everything else gets built straight.
>
> What this buys you is September, and a system where a rule change is a day rather than a month."

**If she asks "isn't this just cutting corners to hit the date?"** — "No, and the difference is testable. Cutting corners would mean putting the fee rules into the screens, which is how you end up with three versions of the sibling discount that quietly disagree — one in the billing run, one in the admin screen, one in the parent portal. We are not doing that; the rules stay in one place and that is not negotiable. What we are removing is a layer of indirection whose only job is to make swapping your database easy. You are not swapping your database."

**If she asks "what if we do need to change something later?"** — "Then we add the flexibility at that point, and it is a small job. Here is the real example: if the trust wins a council contract that mandates a different payments provider, we introduce a proper switch between providers. That change touches one component, because we already made sure one component is the only thing that knows about payments. We buy flexibility when there is a reason, not in advance of one — buying it in advance is what is costing you four weeks a rule today."

**If she asks "the contractor said this was best practice — was he wrong?"** — "He wasn't wrong, he was answering a different question. That approach is genuinely best practice for a product that must run on several databases, ship through many channels, or prove to a regulator where each decision is made. Yours does none of those. Best practice is relative to what you are actually building, and the cost of applying the wrong one isn't visible in the code — it's visible in your quotes."
