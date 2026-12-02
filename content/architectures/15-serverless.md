---
title: Serverless Architecture
slug: serverless
order: 15
level: 4
level_name: Distributed systems
category: Deployment style
one_liner: Your code runs as small functions triggered by events; the cloud provider manages all servers and scaling.
analogy: Taking a taxi instead of owning a car — pay only for the rides you take.
---

# Serverless Architecture

## What it means
"Serverless" does not mean there are no servers. It means **you do not manage them**. You write small **functions**, and a cloud provider runs them when an **event** happens: an HTTP request, a file upload, a scheduled time, a message on a queue. You pay only while your code is running, and the platform scales from zero to thousands of copies on its own.

Think of **taking a taxi instead of owning a car**. No loan, no parking, no servicing, no insurance. You pay per ride. If ten friends need rides at once, ten taxis arrive.

**The problem it solves is paying for idle.** A server provisioned for your busiest hour sits mostly unused for the other twenty-three, and somebody on your team still has to patch it, monitor it and plan its capacity. For workloads that are bursty, occasional or unpredictable, that is almost pure waste — and for a small team, the hours spent on operating systems and scaling policies are hours not spent on the product.

Two terms are worth separating:
- **FaaS (Functions as a Service)** — your code, run on demand: AWS Lambda, Azure Functions, Google Cloud Functions.
- **BaaS (Backend as a Service)** — managed building blocks you use instead of running your own: serverless databases, object storage, authentication, queues.

Real serverless systems are mostly BaaS with FaaS as glue. The functions are small; the heavy lifting is done by managed services you did not build.

**The defining constraint, from which everything else follows: functions are stateless and short-lived.** An instance appears, handles an event, and may vanish. Nothing you keep in memory survives. Every piece of state must live outside — in a database, a cache, a bucket. Once you accept that, the rest of the model makes sense; fight it and you will be unhappy.

## Architecture diagram
```mermaid
flowchart LR
    subgraph EVENTS["Event sources"]
        E1["HTTP request via API Gateway"]
        E2["File uploaded to storage"]
        E3["Scheduled timer"]
        E4["Message in queue"]
    end
    subgraph FUNCS["Functions — managed by cloud"]
        F1["createOrder()"]
        F2["resizeImage()"]
        F3["sendDailyReport()"]
        F4["processPayment()"]
    end
    subgraph MANAGED["Managed services"]
        DB[("Serverless database")]
        ST[("Object storage")]
        EM["Email service"]
    end
    E1 --> F1 --> DB
    E2 --> F2 --> ST
    E3 --> F3 --> EM
    E4 --> F4 --> DB
```
**Explanation:** Each function does one job and is triggered by one kind of event. The functions are stateless — they keep data in managed services such as serverless databases and object storage. There is no server to patch, and capacity grows and shrinks automatically.

**What to notice:**
- **Events on the left, not requests.** An HTTP call is just one kind of trigger, alongside uploads, timers and queue messages. This is fundamentally an event-driven architecture that happens to be billed per invocation.
- **One function per job.** Small handlers are easier to scale independently and to grant narrow permissions to.
- **Managed services on the right hold all the state.** That is what lets the platform create and destroy function instances freely.
- **No box labelled "server".** There is no instance you SSH into, no OS to patch, nothing to right-size.

**What an HTTP request actually traverses.** The client calls an **API Gateway**, which validates the request and checks authorisation — often via a dedicated **authorizer** function. The gateway then invokes your function in an environment the provider allocates. Your function calls managed services and perhaps third-party APIs, and the response travels back. Several of those hops are things you would have written yourself in a traditional backend; here they are configuration.

## Layer-by-layer: the life of a function
```mermaid
sequenceDiagram
    participant Ev as Event
    participant Pl as Cloud platform
    participant Fn as Function instance
    Ev->>Pl: Event arrives
    alt No warm instance available
        Pl->>Fn: Cold start: create new instance — slower
    else Warm instance exists
        Pl->>Fn: Reuse instance — fast
    end
    Fn-->>Pl: Result
    Note over Pl,Fn: No traffic for a while — scale to zero, cost to zero
```
**Explanation:** The first call after idle time can be slower (a **cold start**). Functions also have time limits, so long-running jobs don't fit well. You also become more tied to one cloud vendor's services (**vendor lock-in**).

**Why this matters:** the two branches of that diagram are the whole trade-off.

A **warm** instance answers immediately. A **cold start** must create the execution environment first — tens of milliseconds for a small handler, sometimes seconds for a heavy one with a large dependency tree. For a nightly report nobody notices. For a checkout page with a strict latency budget it is a design constraint you must measure, not assume.

The note underneath matters just as much: with no traffic you **scale to zero and pay nothing**. That is extraordinary for spiky or occasional workloads and poor value for steady high load, where a reserved server is usually far cheaper.

**The limits you will actually hit**, and it is better to know them now than in production:
- **Execution time.** Functions are capped — typically minutes, not hours. Long jobs must be split across invocations or moved to a step-based workflow.
- **Memory and concurrency.** Both are capped, and concurrency limits protect you *and* constrain you.
- **No local state.** Nothing survives between invocations, and you cannot rely on reusing an instance.
- **Debugging is distributed by nature.** A failing request may touch a gateway, two functions and three managed services. Without tracing, you are reading several log streams and guessing.

**Why idempotency is mandatory here, not optional.** Event sources generally guarantee **at-least-once** delivery, which means the same message can arrive twice. If `processPayment` is not idempotent, a duplicate delivery charges a customer twice. This is the most common serious bug in serverless systems.

## Real-world example (in plain words)
**A photo-sharing app.** When a user uploads a photo, one function creates a thumbnail, another checks for inappropriate content, and a third updates the gallery. At 3 a.m. nobody uploads and the cost is almost zero; on New Year's Eve thousands upload at once and the platform runs thousands of copies automatically. Nobody did any capacity planning.

**In plain words — the cost curve.** A ticketing startup runs its entire backend on functions. For eleven months the bill is a few dollars; on sale days it scales to thousands of concurrent executions and the bill spikes in proportion to revenue. That shape — cost tracking income rather than tracking peak capacity — is the commercial argument for serverless.

**A second example — the same technology, opposite verdict.** A video platform transcodes continuously, all day, every day. Here the per-invocation price never stops, the work bumps against execution time limits, and dedicated machines would cost a fraction. Same technology, wrong fit. **The traffic shape decides, not the technology.**

**A third example — the Strangler Fig.** An insurer cannot rewrite its monolith, but every new capability can be a function behind the same API gateway. The gateway routes old paths to the monolith and new paths to functions. Over three years more routes point at functions, and the monolith shrinks. Serverless is unusually good at this because each new piece carries no fixed infrastructure cost — there is no "we must stand up a cluster for this one endpoint" conversation.

**Other common uses:** OTPs and transactional email, nightly report generation, chatbot backends, IoT sensor ingestion, and glue code between cloud services.

## Purpose & use cases
**Good fit**
- **Unpredictable or spiky traffic** — flash sales, ticket releases, seasonal peaks, viral moments.
- **Event-driven background jobs** — file processing, notifications, scheduled tasks, data pipelines.
- **Startups wanting minimal operations work** and a bill that scales with usage rather than with ambition.
- **Glue code between cloud services**, where standing up a server would be absurd.
- **Strangler-fig modernisation**, adding new capability beside a legacy system without new infrastructure.

**Not a good fit**
- **Long-running processes** that exceed execution limits — big batch jobs, long transcodes.
- **Steady, very high traffic**, where reserved capacity is materially cheaper.
- **Very low-latency requirements** where cold starts breach the budget.
- **Organisations that must avoid dependence on one cloud provider** — deep BaaS use is where lock-in really lives, more than the functions themselves.

**Signs it is working:** the bill tracks usage; there are no servers to patch; traffic spikes are a non-event nobody is paged for.

**Signs of strain:** functions timing out and being split into ever-smaller pieces to fit the limit; cold starts breaching a latency target; the bill rising steadily as traffic becomes constant rather than bursty. That last one is the usual signal to move the steady part onto reserved capacity and keep functions for the bursts.

## Design principles
**The business scenario.** A ticketing startup sells tickets for concerts and sports. Eleven months of the year the traffic is modest; on sale days it is 400× normal for about fifteen minutes. They have six engineers and no operations team. They cannot justify — and could not operate — a cluster sized for sale days. They are also handling payments, which means a duplicate charge is a business-threatening incident rather than a bug.

- **One function, one job.** `reserveSeat`, `confirmPayment`, `sendTicketEmail`. Small handlers scale independently, deploy independently, and can be given narrow permissions.
- **Keep functions stateless; put state in managed services.** Seat holds go in a database with a TTL, not in memory. Instances appear and vanish without warning, and anything held locally is lost.
- **Make every handler idempotent.** Event sources deliver *at least once*, so `confirmPayment` will sometimes be invoked twice for the same purchase. Use an idempotency key and record it. For this company that single discipline is the difference between a good sale day and refund letters.
- **Design around cold starts and time limits, with measurements.** Keep dependencies light. Measure the cold-start time of the checkout path specifically and decide whether it is acceptable; if not, use provisioned concurrency for that path only. Move long work to a queue or a step-based workflow rather than one long invocation.
- **Grant least privilege per function.** The thumbnail generator needs read access to one bucket, not the account. Serverless makes fine-grained permissions easy, which means there is no excuse — and a compromised function with broad rights is the worst-case incident.
- **Keep secrets in a secret manager, never in environment variables committed anywhere.** Rotate them.
- **Protect downstream services with concurrency limits.** Scaling to thousands of function instances is wonderful until all of them hit a database that supports two hundred connections. Cap concurrency deliberately and use connection pooling where the platform supports it.
- **Model the bill before committing.** Pay-per-invocation is superb for spiky load and expensive for steady load. Work out the crossover for *your* traffic shape. For this company it is clearly right; for their transcoding supplier it clearly is not.
- **Accept the lock-in consciously, and decide where you will not take it.** Deep use of one provider's managed services is the trade for the operational savings. Keep business logic in plain code that could be lifted, and accept that the plumbing is provider-specific.
- **Invest in tracing from day one.** A single ticket purchase may touch a gateway, four functions and three managed services. Without distributed tracing, your first production incident becomes an archaeology exercise.

## How to explain it to a client
**The situation.** Your client is the ticketing startup's founder. He has six engineers, no operations team, and sale days that are 400× normal traffic. His last platform fell over during an on-sale and the refunds and reputational damage cost more than a year of hosting. He wants to know how to never have that happen again without hiring an infrastructure team.

**What to say:**

> "Your problem is that you need an enormous amount of capacity for fifteen minutes, about twenty times a year, and almost none for the rest of it.
>
> The traditional answer is to own a fleet of servers big enough for the worst fifteen minutes. You pay for that fleet every day of the year, and you need someone to look after it — patching, monitoring, capacity planning. For six engineers, that someone is one of your six engineers.
>
> The alternative is to take taxis instead of owning cars. You write the work as small jobs, and the cloud provider runs them on demand. One ticket sale, one job. When four hundred thousand people arrive at once, the provider runs four hundred thousand copies. When nobody is buying, nothing runs and you pay nothing.
>
> What that gives you: **your bill follows your revenue** rather than your worst-case guess, **on-sale days stop being an event your team dreads**, and **nobody on your team patches a server**. For a company your size, that last one is worth most of the others.
>
> Three honest limitations.
>
> **The first request after a quiet period is slightly slower**, because the provider has to start something up. For most of your pages that is invisible. For the checkout page it matters, so we measure it specifically and, if needed, pay a small amount to keep that one path permanently warm.
>
> **Jobs have a time limit.** Anything long — generating a full sales report, say — gets broken into steps rather than one long task.
>
> **You become tied to one cloud provider.** That is the real trade for not employing an infrastructure team. We keep your actual business rules in ordinary code that could be moved, and accept that the plumbing around them is specific to the provider. I would rather tell you that now than have you discover it in year three.
>
> One more thing, and it is the one I want you to insist on. Because of how these systems deliver messages, the same instruction can occasionally arrive twice. If we are careless, that means a customer charged twice on your busiest day. We build every payment step so that a repeat is harmless, and we test that deliberately. It is the single most important piece of engineering in this design."

**If he asks "is this cheaper?"** — "For your traffic shape, substantially — you stop paying for idle capacity eleven months of the year. If your traffic were steady all day, it would be more expensive and I would be recommending servers. The shape of your demand is what makes this right, not the technology being new."

**If he asks "what happens if the provider has an outage?"** — "You are affected, the same as everyone else on that provider — including most of your competitors. You can design across regions, and that roughly doubles the complexity. For your stage I would not; I would make sure you can communicate with customers when it happens, and revisit when you are larger."
