---
title: Hexagonal Architecture (Ports and Adapters)
slug: hexagonal
order: 5
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Business logic sits in the centre and connects to the outside world only through "ports" and swappable "adapters".
analogy: A laptop with standard ports — plug in any charger, monitor or keyboard through the right adapter.
---

# Hexagonal Architecture (Ports and Adapters)

## What it means
Alistair Cockburn wrote down the goal of this architecture in 2005 in a single sentence, and it is still the clearest statement of it:

> "Allow an application to equally be driven by users, programs, automated tests or batch scripts, and to be developed and tested in isolation from its eventual run-time devices and databases."

Read that again, because two phrases are doing all the work. **"Equally driven by"** — a web request, a test and a nightly script should all reach your business rules the same way, with none of them privileged. **"In isolation from its eventual devices and databases"** — you should be able to build and test the thing that makes your company money before deciding which database to use.

The problem it solves is leakage, and it leaks in both directions. On the front end, business rules drift into controllers and views, so the moment you add a mobile app you discover the rules are trapped in a web page. On the back end, the database library drifts into the business code — a class from your ORM used as a parameter type, an entity inheriting from a framework base class — so the rules now cannot compile without that vendor present.

Hexagonal fixes both by putting the **application in the centre** and treating everything else as something that plugs in:

- A **port** is a consumer-agnostic way in or out, defined by the application. In most languages it is an interface. The core says "I need a way to save an order" or "I offer a way to place an order" — and nothing about who or what will answer.
- An **adapter** is a class that translates between a port and a real technology. A PostgreSQL adapter, a REST adapter, a Stripe adapter. Adapters know about the core; the core never knows about them.

Think of a **laptop**. It has USB-C ports. It does not care whether you plug in a Dell monitor, an LG one, a charger or a keyboard, as long as the plug fits. The laptop never changes; only the adapters do.

**Why a hexagon?** For no mathematical reason at all. Cockburn wanted to escape the usual top-to-bottom layer drawing, so he drew the application as a polygon with several sides to show it has several entry and exit points. It could have been a pentagon or an octagon. Six is a drawing convention, not a rule about six of anything — and notably, the original description contains no layers at all.

## Architecture diagram
```mermaid
flowchart TB
    subgraph DRIVING["Driving side — who uses the app"]
        A1["REST API adapter"]
        A2["Mobile / web UI adapter"]
        A3["Automated test adapter"]
    end
    IP{{"Input port<br>PlaceOrder"}}
    CORE{{"Application core<br>business rules<br><br>knows nothing about<br>HTTP, SQL or Stripe"}}
    OP1{{"Output port<br>OrderRepository"}}
    OP2{{"Output port<br>PaymentGateway"}}
    OP3{{"Output port<br>Notifier"}}
    subgraph DRIVEN["Driven side — what the app uses"]
        B1["PostgreSQL adapter"]
        B2["Stripe / Razorpay adapter"]
        B3["Email / SMS adapter"]
    end
    A1 --> IP
    A2 --> IP
    A3 --> IP
    IP --> CORE
    CORE --> OP1 --> B1
    CORE --> OP2 --> B2
    CORE --> OP3 --> B3

    classDef core fill:#131F45,stroke:#7C9CFF,stroke-width:3px,color:#FFFFFF
    classDef port fill:#0E1525,stroke:#9DB4FF,stroke-width:1.5px,color:#C7D4FF
    class CORE core
    class IP,OP1,OP2,OP3 port
```
**Explanation:**
- **Driving adapters** (above the core) start actions: a web request, a mobile app, or an automated test calls the input port.
- **Core** contains pure business rules and knows nothing about HTTP, SQL or Stripe.
- **Driven adapters** (below the core) are called by the core through output ports to store data, take payments or send messages. The golden rule: **the core depends on nothing outside it; adapters depend on the core.**

**What to notice:**
- **The arrows all point at the core, never out of it.** That is the entire architecture in one visual rule.
- **Both ends are adapters.** The REST API and the PostgreSQL driver are the same kind of thing — translators at the edge. One starts conversations, the other is called.
- **Tests appear as a first-class caller.** That is deliberate: if an automated test cannot drive the core the same way a web request does, the boundary is not real.
- **The hexagon shape means nothing.** Six sides is a drawing convention for "several ports", not a rule about six of anything.

**The asymmetry most explanations skip.** The two sides look symmetrical but work differently, and understanding this is what separates knowing the diagram from knowing the architecture:

- On the **driving side**, the port *and its implementation* both live inside the application. The port is `PlaceOrder`; the implementation is the use case itself. The adapter outside depends on the port and is handed that implementation.
- On the **driven side**, only the port lives inside. `OrderRepository` is an interface the core owns, but its implementation lives *outside*, wrapping PostgreSQL. The core is handed that implementation without ever learning what it is.

So "port" means something slightly different on each side: on the left it is the way in to code you own, on the right it is a promise that someone outside will fulfil.

## Layer-by-layer: swapping adapters
```mermaid
flowchart TB
    CORE{{"Application core<br>needs the OrderRepository port"}}
    CORE -. "in production" .-> P["PostgreSQL adapter"]
    CORE -. "in tests" .-> T["In-memory adapter<br>fast, no database"]
    CORE -. "after migration" .-> MG["MongoDB adapter"]

    classDef core fill:#131F45,stroke:#7C9CFF,stroke-width:3px,color:#FFFFFF
    class CORE core
```
**Explanation:** Because the core only knows the *port* (an interface), you can plug in a real database in production, a fake in-memory one for fast tests, or move to a new database later — without changing a single business rule.

**Why this matters:** the in-memory adapter is the part that changes daily life.

A test for "orders over ₹500 get free delivery" normally needs a database running, data seeded and cleaned up — slow enough that developers run the suite rarely. With a port, the same test plugs in a dictionary in memory and finishes in milliseconds, so the suite runs on every save. Faster tests are not a vanity metric; they change how often people check their work, which changes how many bugs reach production.

**A worked example of the substitution.** Say your search runs on SOLR, and today the SOLR client library is referenced directly throughout your code — as parameter types, as superclasses, as instantiated objects. Now the company moves to Elasticsearch. Every one of those references is a change, in business code, with business risk.

With ports and adapters you would have defined `UserSearchPort` and written `SolrUserSearchAdapter` to implement it. Moving to Elasticsearch means writing `ElasticUserSearchAdapter` and changing one line of wiring at startup. The business code does not know the change happened, and the same tests that passed before still pass.

**The migration case matters less often but matters a great deal when it arrives.** You usually cannot predict which vendor you will leave; you can predict that you will leave one of them eventually.

## Real-world example (in plain words)
**Netflix's studio engineering team** has written publicly about using hexagonal architecture so it could switch where its data came from — moving from one backend system to another — without rewriting its business logic.

**In plain words — an online shop changes payment provider.** The shop uses Razorpay and wants PayU for lower fees. Checkout rules stay untouched: developers write a PayU adapter and plug it into the existing payment port. Nobody renegotiates what a discount means in order to change who processes the card.

**A second example — one rule, four front doors.** An insurer sells policies through its website, a partner's API, an internal call-centre tool and a nightly batch that renews policies automatically. All four are driving adapters calling the same `IssuePolicy` input port. The underwriting rules are written once and are identical across every channel *by construction*.

Compare that with the usual outcome, where each channel grows its own slightly different copy of the rules, and they drift apart until an audit finds that the call centre has been approving policies the website would have declined.

**What it costs.** Every port is an interface plus at least one implementation, and the wiring has to happen somewhere. On a CRUD screen that is pure ceremony. The style earns its keep when the rules are valuable and the technology around them is not.

## Purpose & use cases
**Good fit**
- **Long-lived business applications** expected to evolve for years, where the rules outlive the stack.
- **Systems with many integrations** — payment gateways, SMS, ERP, third-party APIs — each of which is a vendor you may one day replace.
- **Anywhere you expect to change vendors, databases or frameworks.** If procurement has ever made you switch supplier, this is insurance.
- **When fast, reliable automated testing of business rules matters** — which is most regulated industries.
- **Products delivered through several channels** — web, mobile, partner API, batch — that must behave identically.

**Not a good fit**
- **Simple CRUD apps with little business logic.** The extra interfaces add work without benefit; use [Layered](/architectures/layered).
- **Short-lived prototypes** where you may throw the code away before any vendor changes.
- **Teams unfamiliar with interfaces and dependency injection and without time to learn** — a half-applied hexagon is worse than an honest layered app.

**Signs it is working:** the business logic has no imports from your web framework or database driver, and the test suite runs green without any infrastructure running.

**Signs it is overkill:** every port has exactly one implementation and always will, and every change means editing an interface plus a class to satisfy it.

**Signs it is being faked:** there are ports, but the "port" is named `PostgresOrderDao` and returns database rows. Naming a thing after a technology means the dependency already leaked inward — the interface is decoration.

## Design principles
**The business scenario.** An Indian e-commerce company processes payments through Razorpay. Two years in, they want to add PayU for lower fees on certain card types, keep Razorpay for the rest, and run a pilot with a third provider in one region. They also want to launch a partner API, and their regulator now requires them to prove that the same pricing rules apply on every channel. Every one of those requirements is about *swapping or adding something at the edge without disturbing the middle*.

- **The core depends on nothing outside it.** No imports of the web framework, the database driver or the payment SDK in business code. This is the golden rule; every other principle here exists to protect it. One concrete test: if deleting the `node_modules` or `vendor` folder would stop your domain code from compiling, it is not a core.
- **Ports are defined by the core, in the core's language.** The interface is called `PaymentGateway`, not `RazorpayClient`. If the port is named after a technology, the dependency has already leaked inward and swapping providers will not be the one-line change you were promised.
- **One adapter per technology, and adapters hold no business rules.** `RazorpayAdapter` translates between your `PaymentGateway` port and Razorpay's SDK. The moment it decides *whether* to apply a discount, that rule is now duplicated per provider and the providers will drift.
- **Keep the two sides distinct, and remember they are not symmetrical.** Driving adapters call in; the use case behind the port is yours. Driven adapters are called; their implementations live outside. Confusing the two produces the most common failure — an output port whose implementation ends up inside the core, dragging the vendor in with it.
- **Inject implementations at the edge, decide them late.** Wiring happens once, at startup, in one place. For the e-commerce company this is what makes "Razorpay for most cards, PayU for these BINs, provider C in this region" a configuration decision rather than a rewrite.
- **Prove the boundary with tests.** If the core can be fully tested with in-memory adapters and no infrastructure running, the boundary is real. If it cannot, the hexagon is only a drawing. This is also how the company answers its regulator: one test suite, run against the core, demonstrates that pricing is identical regardless of channel.
- **Resist the urge to port everything.** Not every third-party call deserves an interface. Put ports where you have a *reason to expect change* — vendors, storage, messaging — and call the logging library directly like everybody else.

## How to explain it to a client
**The situation.** Your client is the e-commerce company's CTO. He has been quoted six weeks to add a second payment provider, and he does not understand why adding a supplier should touch the checkout. He suspects he is being told it is hard because it was built badly, and he is roughly right.

**What to say:**

> "Think about the laptop on your desk. It has USB-C ports. You can plug in a monitor, a charger, a keyboard, a hard drive — and you have never once thought about whether the laptop supports that particular brand. The laptop defines the socket. The cable adapts to it.
>
> We are going to build your platform the same way. Your business rules — how pricing works, when a discount applies, what makes an order valid — sit in a protected centre. Around them we define sockets: 'a way to take a payment', 'a way to store an order', 'a way to notify a customer'. Each supplier gets a small plug that fits the socket.
>
> So when you want PayU alongside Razorpay, we write one new plug. Your checkout rules are not opened, not retested, not at risk. The same applies if you change SMS provider, move database, or your cloud contract comes up for renewal.
>
> Three things this is really buying you. **Negotiating power** — when switching providers is a week rather than a quarter, you can actually walk away from a bad rate. **Speed of change** — your rules stop being hostage to your suppliers' technology. And **provable consistency** — because every channel, including your new partner API, goes through the same centre, you can show a regulator one set of rules rather than four.
>
> The honest trade-off: this costs a little more up front. Each socket is a small piece of extra structure, and for a simple screen that is overhead with no return. We apply it where you have a real reason to expect change — payments, storage, messaging — and keep the simple parts simple."

**If he asks "why was the last estimate six weeks?"** — "Because the payment provider's code is woven directly through the checkout. There is no socket, so there is nothing to unplug. Adding a second provider means touching the rules themselves, and touching the rules means retesting everything that charges a customer. That is where the six weeks goes — not the integration, the retesting."

**If he asks "can we retrofit it?"** — "Yes, and you do it one socket at a time rather than as a rewrite. Start with payments, since that is the one costing you money today. Define the socket, move Razorpay behind it, confirm nothing changed, then add PayU. Each step is shippable on its own."
