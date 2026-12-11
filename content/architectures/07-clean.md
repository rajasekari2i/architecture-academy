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
Described by Robert C. Martin ("Uncle Bob"), Clean Architecture combines ideas from Hexagonal and Onion into four named circles:
1. **Entities** — the most important business rules, valid across the whole company.
2. **Use Cases** — what the application does: "Place Order", "Cancel Booking".
3. **Interface Adapters** — translators: controllers, presenters, gateways that convert data between use cases and the outside world.
4. **Frameworks & Drivers** — the web framework, database, UI, devices.

Think of a **company**: the company's core policies (Entities) are set at the top; managers carry out specific tasks using those policies (Use Cases); translators and assistants convert outside requests into internal formats (Adapters); and outside vendors supply tools (Frameworks). The policies don't change because the company switched email vendor.

## Architecture diagram
```mermaid
flowchart TB
    subgraph FW["Frameworks & Drivers — Web, DB, UI, devices"]
        subgraph IA["Interface Adapters — Controllers, Presenters, Gateways"]
            subgraph UC["Use Cases — application rules"]
                subgraph EN["Entities — business rules"]
                    E1["Order, Customer, Restaurant"]
                end
                U1["PlaceOrder, TrackOrder"]
            end
            A1["OrderController, OrderPresenter, OrderGateway"]
        end
        F1["Express / Spring / Django, PostgreSQL, React"]
    end
```
**Explanation:** The **Dependency Rule** says source code may only point inward. Entities know nothing about use cases; use cases know nothing about controllers; nothing inside knows which database or web framework you chose. This is why the framework is called "a detail".

## Layer-by-layer: one request crossing the circles
```mermaid
sequenceDiagram
    participant W as Web framework
    participant C as Controller - adapter
    participant U as PlaceOrder use case
    participant E as Order entity
    participant G as Gateway interface
    participant DB as Database implementation
    participant P as Presenter - adapter
    W->>C: HTTP POST /orders
    C->>U: PlaceOrderInput
    U->>E: Create order, validate rules
    U->>G: save(order)
    G->>DB: implemented by DB adapter
    U->>P: PlaceOrderOutput
    P-->>W: JSON response / view model
```
**Explanation:** The controller converts the web request into a simple input object. The use case runs the business steps using entities, saves through a gateway *interface*, and hands the result to a presenter, which formats it for the screen. You could replace the web framework with a command-line tool, and the use case wouldn't notice.

## Real-world example (in plain words)
Clean Architecture is very popular in **Android and iOS apps** and in .NET and Java backends. Google's official Android architecture guidance (UI layer, optional domain layer, data layer) follows the same thinking.

**Layman example:** a **food delivery app**. The "Place Order" use case checks the restaurant is open, the items are available and the address is within range. Whether the order comes from the Android app, the iPhone app or a WhatsApp chatbot, the same use case runs — only the outer adapters differ.

## Purpose & use cases
**Good fit**
- Medium-to-large applications with meaningful business logic.
- Products that must run on several platforms or channels.
- Teams that value automated testing and long-term maintainability.

**Not a good fit**
- Tiny apps or prototypes — the many small classes feel like ceremony.
- Teams unfamiliar with interfaces and dependency inversion, without time to learn.

## How to explain it to a client
> "We organise the software so that your business rules don't depend on any particular technology. Frameworks and databases become replaceable parts, which keeps the system easy to test and change for many years."
