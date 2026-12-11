---
title: Layered (N-Tier) Architecture
slug: layered
order: 3
level: 1
level_name: Foundations
category: Code organisation
one_liner: Code is stacked in layers — screens, business rules, data access, database — each talking only to the layer below.
analogy: A restaurant — waiter, chef, storekeeper, storeroom. Each only talks to the next person.
---

# Layered (N-Tier) Architecture

## What it means
The application is divided into horizontal **layers**, each with one job. A layer may only call the layer directly beneath it.

In a **restaurant**: the waiter takes your order (presentation), the chef decides how to cook it (business logic), the storekeeper fetches ingredients (data access), and the storeroom holds everything (database). The waiter never goes into the storeroom.

## Architecture diagram
```mermaid
flowchart TD
    P["Presentation layer — screens, APIs, controllers"]
    B["Business layer — rules and calculations"]
    D["Data access layer — repositories, SQL"]
    DB[("Database")]
    P --> B --> D --> DB
```
**Explanation:**
- **Presentation** — shows information and receives user input.
- **Business** — decides what should happen (e.g., "orders above ₹500 get free delivery").
- **Data access** — saves and loads data.
- **Database** — stores data permanently.
Each layer can be changed with limited effect on the others, and developers know exactly where each type of code belongs.

## Layer-by-layer: "Place an order" flowing through the layers
```mermaid
sequenceDiagram
    participant UI as Presentation - OrderController
    participant BL as Business - OrderService
    participant DA as Data access - OrderRepository
    participant DB as Database
    UI->>BL: placeOrder(cart)
    BL->>BL: Check stock, apply discount, calculate total
    BL->>DA: save(order)
    DA->>DB: INSERT INTO orders
    DB-->>DA: OK
    DA-->>BL: Saved order
    BL-->>UI: Order confirmation
```
**Explanation:** In frameworks like Spring Boot or ASP.NET this is the familiar **Controller → Service → Repository** pattern. Weaknesses to know: business logic depends on the data layer (so the database shape leaks into your rules), and sometimes layers just pass data through without adding value (the "sinkhole" problem).

## Real-world example (in plain words)
A company's **HR and payroll portal**: employees view payslips (presentation), the system calculates salary, tax and leave balance (business), and records are read from and written to the HR database (data). Most traditional enterprise and government systems are built this way.

## Purpose & use cases
**Good fit**
- Standard business applications with forms, lists and reports (CRUD apps).
- Teams new to architecture — easy to learn and widely understood.
- Internal enterprise systems with moderate complexity.

**Not a good fit**
- Very complex business rules that must stay independent of the database.
- Systems that must swap databases or frameworks often.
- Large systems where one layer becomes a giant shared "everything" folder.

## How to explain it to a client
> "We organise your application like a well-run restaurant: the screens, the business rules and the data storage are kept separate. That makes it easier for developers to find, fix and change things without breaking other parts."
