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
<svg viewBox="0 0 780 472" xmlns="http://www.w3.org/2000/svg" class="tomato" role="img" aria-label="One deployable application box. Inside it on the left, a group of thin input sources: WebApp and REST APIs, Scheduled Jobs, Message Listeners and CLI, each arrowing right into the Application Core. Inside the Application Core, three components packaged by feature (Orders, Payments, Customers) sit beside a single External Service Integrations block, with a Shared Domain Model spanning underneath them. Only the External Service Integrations block has arrows leaving the application, fanning out to a database, a message broker and third-party web services.">
<text class="tom__outlabel" x="16" y="18">Unpack the request, then delegate</text>
<text class="tom__outlabel" x="16" y="33">the work to the Application Core</text>
<path class="tom__link" d="M104 40 C 112 66, 104 92, 98 113" marker-end="url(#tom-head)" />
<text class="tom__outlabel" x="288" y="38" text-anchor="middle">Package by feature</text>
<path class="tom__link" d="M284 46 C 272 80, 280 102, 289 122" marker-end="url(#tom-head)" />
<rect class="tom__app" x="14" y="52" width="584" height="372" rx="12" />
<text class="tom__outlabel" x="580" y="72" text-anchor="end">One deployable application</text>
<rect class="tom__group" x="28" y="84" width="140" height="320" rx="10" />
<text class="tom__inlabel" x="98" y="104" text-anchor="middle">Input sources</text>
<rect class="tom__in" x="40" y="119" width="116" height="58" rx="6" />
<text class="tom__inlabel" x="98" y="143" text-anchor="middle">WebApp /</text>
<text class="tom__inlabel" x="98" y="160" text-anchor="middle">REST APIs</text>
<rect class="tom__in" x="40" y="191" width="116" height="58" rx="6" />
<text class="tom__inlabel" x="98" y="215" text-anchor="middle">Scheduled</text>
<text class="tom__inlabel" x="98" y="232" text-anchor="middle">Jobs</text>
<rect class="tom__in" x="40" y="263" width="116" height="58" rx="6" />
<text class="tom__inlabel" x="98" y="287" text-anchor="middle">Message</text>
<text class="tom__inlabel" x="98" y="304" text-anchor="middle">Listeners</text>
<rect class="tom__in" x="40" y="335" width="116" height="58" rx="6" />
<text class="tom__inlabel" x="98" y="369" text-anchor="middle">CLI</text>
<path class="tom__link" d="M156 148 H194" marker-end="url(#tom-head)" />
<path class="tom__link" d="M156 220 H194" marker-end="url(#tom-head)" />
<path class="tom__link" d="M156 292 H194" marker-end="url(#tom-head)" />
<path class="tom__link" d="M156 364 H194" marker-end="url(#tom-head)" />
<rect class="tom__core" x="200" y="84" width="386" height="320" rx="10" />
<text class="tom__coretitle" x="393" y="108" text-anchor="middle">Application Core</text>
<rect class="tom__comp" x="212" y="128" width="158" height="52" rx="6" />
<text class="tom__complabel" x="291" y="148" text-anchor="middle">Component 1</text>
<text class="tom__outlabel" x="291" y="165" text-anchor="middle">Orders</text>
<rect class="tom__comp" x="212" y="190" width="158" height="52" rx="6" />
<text class="tom__complabel" x="291" y="210" text-anchor="middle">Component 2</text>
<text class="tom__outlabel" x="291" y="227" text-anchor="middle">Payments</text>
<rect class="tom__comp" x="212" y="252" width="158" height="52" rx="6" />
<text class="tom__complabel" x="291" y="272" text-anchor="middle">Component 3</text>
<text class="tom__outlabel" x="291" y="289" text-anchor="middle">Customers</text>
<rect class="tom__ext" x="388" y="128" width="182" height="176" rx="6" />
<text class="tom__extlabel" x="479" y="190" text-anchor="middle">External Service</text>
<text class="tom__extlabel" x="479" y="208" text-anchor="middle">Integrations</text>
<text class="tom__outlabel" x="479" y="234" text-anchor="middle">repositories, broker and</text>
<text class="tom__outlabel" x="479" y="249" text-anchor="middle">API clients live here</text>
<rect class="tom__domain" x="212" y="318" width="358" height="50" rx="6" />
<text class="tom__domainlabel" x="391" y="338" text-anchor="middle">Shared Domain Model</text>
<text class="tom__outlabel" x="391" y="355" text-anchor="middle">Order, Payment, Customer — each with its own behaviour</text>
<path class="tom__link" d="M570 170 C 608 160, 624 148, 650 143" marker-end="url(#tom-head)" />
<path class="tom__link" d="M570 206 C 602 214, 618 234, 644 246" marker-end="url(#tom-head)" />
<path class="tom__link" d="M570 242 C 606 272, 628 320, 656 350" marker-end="url(#tom-head)" />
<path class="tom__cyl" d="M658 122 a30 9 0 0 1 60 0 v44 a30 9 0 0 1 -60 0 z" />
<ellipse class="tom__cyltop" cx="688" cy="122" rx="30" ry="9" />
<text class="tom__outlabel" x="688" y="190" text-anchor="middle">Database</text>
<ellipse class="tom__cyl" cx="654" cy="249" rx="10" ry="23" />
<path class="tom__cyl" d="M654 226 H710 V272 H654 z" />
<ellipse class="tom__cyltop" cx="710" cy="249" rx="10" ry="23" />
<text class="tom__outlabel" x="688" y="296" text-anchor="middle">Message broker</text>
<circle class="tom__globe" cx="688" cy="366" r="26" />
<ellipse class="tom__globeline" cx="688" cy="366" rx="11" ry="26" />
<path class="tom__globeline" d="M662 366 H714" />
<path class="tom__globeline" d="M688 340 V392" />
<text class="tom__outlabel" x="688" y="412" text-anchor="middle">3rd-party</text>
<text class="tom__outlabel" x="688" y="427" text-anchor="middle">web services</text>
<text class="tom__outlabel" x="285" y="446" text-anchor="middle">HTTP, scheduler and CLI logic</text>
<text class="tom__outlabel" x="285" y="461" text-anchor="middle">must never leak in here</text>
<path class="tom__link" d="M392 440 C 406 428, 398 416, 390 410" marker-end="url(#tom-head)" />
<defs><marker id="tom-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="tom__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:**
- **Input sources** — web controllers, scheduled jobs, message listeners, a CLI — are a deliberately thin ring. Each one unpacks its request and immediately hands the work to the core; the rule written across the bottom of the diagram is that **HTTP, scheduler and CLI logic must never leak inside**. The test is simple: the core should be callable from a plain `main()` method.
- **Application Core** is the one box everything points at. It is split into **components by feature** — Orders, Payments, Customers — not into controller/service/repository layers.
- **External Service Integrations** sits *inside* the core and is the **only** part that reaches out. Repositories, message-broker clients and third-party API clients live here, so a change of persistence library stops at this block instead of spreading into the business logic.
- **Shared Domain Model** runs underneath all of it. `Order`, `Payment` and `Customer` are shared across components and carry their own behaviour — if a method only changes or calculates from one object's state, it belongs on that object, not in a service.
- Outside the application are the real dependencies: the **database**, the **message broker** and **third-party web services**. Notice that nothing abstract stands between them and the integration block — the framework is used directly and fully, which is the whole argument of the style.

## Layer-by-layer: Hexagonal vs Tomato for the same feature
Here is one ordinary feature — **placing an order** — built both ways. Both versions keep the business rules out of the controller, which is the part everyone agrees on. What differs is how many stops you pass through on the way from the web request to the database, and how many of those stops actually do anything.

### Hexagonal — strict
```mermaid
flowchart TB
    H1["Controller adapter"] --> H2["PlaceOrder<br>input port interface"]
    H2 --> H3["PlaceOrder use case"]
    H3 --> H4["OrderRepository<br>output port interface"]
    H4 --> H5["JPA adapter class"]
    H5 --> H6[("Database")]
```

**Explanation:** Six stops — and two of them are empty. An *interface* here is a contract with no working code in it: it states that something can place an order, or save an order, without saying how.
- **Controller adapter** — takes the HTTP request and turns the incoming JSON into plain objects. No rules live here.
- **PlaceOrder input port** — an interface. One line: "an order can be placed." It holds no logic; it exists so the use case can be reached without anyone knowing the web exists.
- **PlaceOrder use case** — the real work. Check the stock, apply the discount, record the order. **This is the only box a business person would recognise**, and in both designs it is the valuable one.
- **OrderRepository output port** — a second interface, this one a contract for storing an order. Again no code.
- **JPA adapter** — the class that actually honours that contract using the chosen database library. All the library's vocabulary lives here.
- **Database** — the real store.

### Tomato — pragmatic
```mermaid
flowchart TB
    T1["OrderController"] --> T2["OrderService<br>business logic"]
    T2 --> T3["OrderRepository<br>framework repository"]
    T3 --> T4[("Database")]
```

**Explanation:** The same journey with the two empty contracts deleted — four stops instead of six. Notice that **nothing holding a rule moved**: the separation that mattered is still there, and each box still has things it must not contain.
- **OrderController** — unpack the request, call the service, hand back the answer. Ideally two or three lines. **Must not contain** any rule — no "is this email already taken", no "set the created date", no `if` about the business. The moment a rule appears here it also has to be copied into the scheduled job and the CLI, and the three copies quietly drift apart.
- **OrderService** — every rule about orders lives here, and only here. **Must not contain** anything web-flavoured (request objects, status codes), anything scheduler-flavoured (cron expressions), or the database library's own vocabulary. The article's own example: don't let the service build the library's `PageRequest` object just to ask for page two — it should simply ask for page two.
- **OrderRepository** — a real class, written directly against the framework, with no interface over it. This is where database detail **stops**: paging, sorting, the actual queries. Because it stops here, swapping the persistence library later touches this file and nothing above it — which is most of what the Hexagonal interfaces were protecting, obtained for free by putting the detail in one place.
- **Database** — the real store, used through the framework's full power rather than a hand-rolled layer on top of it.

One more rule cuts across all four: **if a calculation only needs one object's own data, it belongs on that object, not in the service.** A cart knows how to total itself, so `cart.getTotal()` beats a `calculateCartTotal(cart)` buried in `CartService`. The service coordinates; the object does its own arithmetic.

**Testing differs too, and this is the part that makes the trade safe.** Hexagonal's interfaces let you test the use case with every dependency faked, so the tests run in milliseconds — but a passing suite of fakes tells you the code agrees with your *assumptions* about the database, not with the database. Tomato drops the fakes and tests the whole feature against a **real** database and a **real** message broker, started automatically in a throwaway container for the test run (tools like Testcontainers). Those tests take seconds rather than milliseconds, and in exchange they catch the mistakes that fakes are structurally incapable of catching: a wrong column type, a constraint you forgot, a query that works until the table has ten thousand rows.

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
