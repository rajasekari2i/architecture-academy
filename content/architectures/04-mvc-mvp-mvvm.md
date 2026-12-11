---
title: MVC, MVP and MVVM
slug: mvc-mvp-mvvm
order: 4
level: 1
level_name: Foundations
category: User-interface pattern
one_liner: Separate the data, the screen, and the logic that connects them.
analogy: A TV news show — the facts (Model), what appears on screen (View), and the producer deciding what to show (Controller).
---

# MVC, MVP and MVVM

## What it means
These are patterns for organising the **user-interface part** of an application. They all split it into three roles:
- **Model** — the data and rules (e.g., a product with name, price, stock).
- **View** — what the user sees (the product page).
- **Controller / Presenter / ViewModel** — the "middle person" that reacts to user actions and connects the two.

Think of a **TV news show**: the newsroom has the facts (Model), the TV screen shows them (View), and the producer decides what goes on air when (Controller).

Important: these patterns organise the **presentation**, not the whole system. They usually live inside the presentation layer of a Layered or Clean architecture.

## Architecture diagram (MVC)
```mermaid
flowchart LR
    User(["User"]) -- "clicks 'Add to cart'" --> C["Controller"]
    C -- "update data" --> M["Model"]
    M -- "new data" --> V["View"]
    C -- "choose view" --> V
    V -- "shows page" --> User
```
**Explanation:** The user's click goes to the **Controller**, which updates the **Model** (adds the item to the cart) and selects the **View** to display. The View reads the Model and shows the updated cart.

## Layer-by-layer: MVC vs MVP vs MVVM
```mermaid
flowchart TB
    subgraph MVC["MVC — Model View Controller"]
        C1["Controller"] --> M1["Model"]
        C1 --> V1["View"]
        V1 -.reads.-> M1
    end
    subgraph MVP["MVP — Model View Presenter"]
        V2["View: passive"] <--> P2["Presenter"]
        P2 <--> M2["Model"]
    end
    subgraph MVVM["MVVM — Model View ViewModel"]
        V3["View"] <-- "automatic data binding" --> VM3["ViewModel"]
        VM3 <--> M3["Model"]
    end
```
**Explanation:**
- **MVC** — common in server-side web frameworks: Ruby on Rails, Django, Spring MVC, ASP.NET MVC.
- **MVP** — the View is "dumb"; the Presenter tells it exactly what to display. Easy to test. Used in older Android and WinForms apps.
- **MVVM** — the View is *bound* to the ViewModel: when data changes, the screen updates automatically. Used in Angular, Vue, WPF, and modern Android (Jetpack ViewModel) and iOS (SwiftUI) apps.

## Real-world example (in plain words)
On a **shopping website**, when you change the quantity of an item in your cart, the ViewModel recalculates the total and the screen updates instantly — without the page reloading. The Model holds the cart data; the View is the cart page you see.

## Purpose & use cases
**Good fit**
- Any application with a user interface: websites, mobile and desktop apps.
- Teams where designers work on Views and developers on logic.
- Screens that need automated tests (MVP / MVVM especially).

**Not a good fit**
- As a full system architecture on its own — it doesn't tell you how to structure services, databases or integrations.
- Very small, single-screen scripts (overhead without benefit).

## How to explain it to a client
> "Inside the app, we keep what the user sees separate from the data and rules behind it. That lets us redesign screens without risk to the business logic, and test the logic automatically."
