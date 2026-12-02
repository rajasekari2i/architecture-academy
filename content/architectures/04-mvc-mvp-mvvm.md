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
These are patterns for organising the **user-interface part** of an application. All three split it into three roles:

- **Model** — the data and the rules that go with it. A product with a name, a price and a stock level; a cart that knows its own total.
- **View** — what the user actually sees. The product page, the form, the list.
- **The middle role** — **Controller**, **Presenter** or **ViewModel** depending on which variant you use. It reacts to what the user does and connects the other two.

Think of a **TV news show**. The newsroom has the facts (Model). The screen shows them (View). The producer decides what goes on air and when (the middle role). The facts do not change because the graphics were redesigned.

**The problem all three solve is the same.** Screens change constantly — designs get refreshed, platforms get added, copy gets tweaked — while the rules underneath stay stable. If the two are mixed together, every visual change risks breaking a calculation, and every calculation is trapped inside a screen that only exists on one platform. Separating them means a designer can rework a page without touching logic, and the logic can be tested without rendering anything.

**So why three variants?** Because they answer one question differently: *who updates the screen when the data changes?*

- In **MVC**, the View reads the Model itself.
- In **MVP**, the Presenter pushes values into a View that holds no decisions at all.
- In **MVVM**, a binding system does it automatically whenever the ViewModel changes.

That single difference cascades into how tightly coupled things are, how testable they are, and how much boilerplate you write.

**One scoping point that matters more than any of the above:** these patterns organise the *presentation layer only*. They do not tell you how to structure services, databases, integrations or deployments. MVVM is not an alternative to microservices. It lives *inside* a Layered, Clean or Hexagonal system — and mistaking it for a whole-system architecture is one of the most common beginner errors.

## Architecture diagram
```mermaid
flowchart TB
    V["<b>View</b><br>screens · templates · widgets"]
    MID["<b>Controller / Presenter / ViewModel</b><br>the middle role"]
    M["<b>Model</b><br>the data and rules the screen needs"]
    CORE["<b>Business logic / use cases</b><br>the rest of the application"]
    DB[("Database")]
    V -- "user actions" --> MID
    MID -- "reads and updates" --> M
    MID -- "decides what to show" --> V
    M -- "delegates the real work" --> CORE
    CORE --> DB

    classDef pres fill:#131F45,stroke:#7C9CFF,stroke-width:2px,color:#FFFFFF
    class V,MID,M pres
```
**Explanation:** The three highlighted boxes are the pattern. Everything below them is the rest of your application, and it is shown deliberately.

**What to notice:**
- **The three roles form a triangle, not a chain.** The user acts on the View; the middle role decides what that means; the Model holds the truth. It is a cycle: act, change, re-render.
- **The Model never knows the View exists.** That is what lets the same Model serve a web page, a mobile screen and an automated test without modification.
- **The middle role is the only part that knows about both.** That is why it tends to grow, and why a "fat controller" is the classic symptom of this pattern going wrong.
- **The pattern stops at the dotted boundary.** Below it sit your real business rules — pricing, eligibility, approval — and your data. MVC organises how a screen is wired, not how your company's rules are structured.

**Where the variants differ on this diagram:** only the arrow from Model back to View. MVC has the View read the Model directly. MVP removes that arrow entirely — the Presenter pushes values in. MVVM replaces it with an automatic binding.

## Layer-by-layer: MVC vs MVP vs MVVM
### MVC — Model, View, Controller
```mermaid
flowchart LR
    C1["Controller"] --> M1["Model"]
    C1 --> V1["View"]
    V1 -. "reads" .-> M1
```
**Explanation:** The Controller receives the action, updates the Model and picks the View. The View then reads the Model itself to render — which means View and Model are **tightly coupled**. One Controller typically serves several Views. Common in server-side frameworks: Rails, Django, Spring MVC, ASP.NET MVC. Testing usually means driving the framework, so unit-test support is limited. Best suited to **small projects**.

### MVP — Model, View, Presenter
```mermaid
flowchart LR
    V2["View<br>passive"] <--> P2["Presenter"]
    P2 <--> M2["Model"]
```
**Explanation:** The View becomes **passive** — it holds no decisions and the Presenter tells it exactly what to display. Because the View is just an interface, a test can substitute a fake one and assert precisely what would have appeared. The layers are **loosely coupled**, and there is normally **one Presenter per View**. Used in older Android and WinForms apps. The remaining weakness: the Presenter and View are bound tightly to each other, so the Presenter tends to accumulate view-specific code.

### MVVM — Model, View, ViewModel
```mermaid
flowchart LR
    V3["View"] <-- "automatic data binding" --> VM3["ViewModel"]
    VM3 <--> M3["Model"]
```
**Explanation:** The View is **bound** to the ViewModel, so when the data changes the screen updates on its own with no code in between. This removes most of the boilerplate MVP needs, gives the **highest testability** of the three — a ViewModel is a plain object holding screen state — and the least dependency on platform UI APIs. **Several Views can share one ViewModel.** Used in Angular, Vue, WPF, and modern Android (Jetpack ViewModel) and iOS (SwiftUI). Best for **complex applications**; overkill for small ones.

**Why this matters:** the difference is testability, and testability is really about how often people check their work.

With **MVC**, testing a screen usually means starting the framework — slow enough that developers do it rarely. With **MVP**, a test supplies a fake screen and asserts what would have been displayed. With **MVVM**, a test sets inputs on a plain object and checks the outputs, with nothing rendered at all.

That explains the industry's direction. Android and iOS moved toward MVVM because automated UI tests are slow and fragile while testing a ViewModel is instant. The cost is that automatic bindings make it easy to create updates that trigger other updates — loops that are hard to reproduce and harder to debug.

**A simple way to choose:** small project, server-rendered → MVC. Need solid tests without a binding framework → MVP. Rich, stateful client with a framework that supports binding → MVVM.

## Real-world example (in plain words)
On a **shopping website**, when you change the quantity of an item in your cart, the total recalculates and the screen updates instantly — without the page reloading. The Model holds the cart data; the View is the cart page; the middle role notices your change and makes the two agree.

**A second example — the same screen on two platforms.** A banking app shows a transaction list on Android and on iOS. The *rules* — how transactions are grouped by date, when a balance shows red, what counts as "pending" — belong in the Model and are written once. Each platform has its own View because the widgets differ, and its own ViewModel because the screen state differs.

Teams that get this boundary wrong write those grouping rules twice, and discover months later that Android and iOS disagree about what "this month" means. The bug is not in either app; it is in the decision about where rules live.

**A third example — what a "fat controller" looks like in practice.** A retail team's checkout controller grew to 1,400 lines: tax calculation, loyalty points, fraud checks, inventory reservation. It worked. Then the company launched a mobile app and discovered none of those rules could be reused, because they lived inside a web controller. The rewrite took a quarter — not to write new rules, but to extract rules that already existed from the wrong place.

## Purpose & use cases
**Good fit**
- **Any application with a user interface** — websites, mobile apps, desktop apps.
- **Teams where designers work on Views and developers on logic**, because the separation lets them work in parallel without collision.
- **Screens that need automated tests** — MVP and MVVM especially, where the logic can be tested with nothing rendered.
- **Products shipping on several platforms**, where you want one Model and several Views.

**Not a good fit**
- **As a whole-system architecture.** It says nothing about services, databases, integrations or deployment. It belongs *inside* [Layered](/architectures/layered), [Clean](/architectures/clean) or [Hexagonal](/architectures/hexagonal).
- **Very small, single-screen scripts**, where three roles are more ceremony than the problem deserves.
- **MVVM specifically on small projects** — the binding machinery costs more than it saves.

**Signs it is working:** you can redesign a screen with no fear of changing a number on it, and you can test the screen's logic without a device or browser.

**Signs of strain:** a "fat controller" or "fat ViewModel" that has quietly become the real home of business rules; the same rule implemented twice on two platforms; a bug that only reproduces when the UI is running. The fix is not a different UI pattern — it is moving those rules down into the Model or into a use case, which is exactly what the Level 2 styles formalise.

## Design principles
**The business scenario.** A retailer is building a new checkout for web, Android and iOS, with one shared backend. The previous version put tax, loyalty and fraud logic inside the web checkout controller, which is why the mobile launch slipped a quarter. The CTO's instruction this time is blunt: nothing that decides money goes in a screen.

- **Keep the View passive.** The screen displays what it is given and reports what the user did. It holds no decisions. This is exactly what makes MVP and MVVM testable, and it is the discipline that would have prevented the previous quarter's slip.
- **The Model owns data and rules — not the screen, not the middle role.** A Model should be usable by a web page, a mobile app and an automated test with no changes. If it imports anything UI-specific, it is not a Model.
- **Keep the middle role thin.** A Controller, Presenter or ViewModel *coordinates*; it is not where business rules go to live. The retailer's rule of thumb is useful: if a reviewer would need to ask the finance team whether the code is correct, it does not belong in a ViewModel.
- **Make the data flow predictable.** One clear path from user action to state change to re-render. Two-way bindings that update each other in loops are the usual source of bugs that cannot be reproduced — and they are a specific risk of MVVM, not a general one.
- **Choose the variant for the platform, not for fashion.** Server-rendered pages suit MVC. A rich stateful client with binding support suits MVVM. Mixing variants across a codebase for no reason costs more than either choice.
- **Share the Model across platforms; never share the View.** For the retailer this is the whole strategy: one definition of "what the cart costs", three presentations of it. Writing that calculation twice is how Android and iOS end up disagreeing in front of a customer.
- **Remember the scope — and enforce it in review.** These patterns organise presentation. Pricing, eligibility and approval belong behind the Model, in the application's use cases. The single most valuable review question on this team is "would this code still make sense if there were no screen at all?"

## How to explain it to a client
**The situation.** Your client is the retailer's product director. She is not technical, but she remembers the last mobile launch slipping a quarter and was told it was "because the logic was in the wrong place". She wants to know what that actually meant and how you will stop it happening again.

**What to say:**

> "Think about a television news programme. There is the newsroom, which has the facts. There is the screen the viewer sees — the graphics, the headlines, the layout. And there is the producer deciding what goes on air and when.
>
> The facts do not change because the graphics were redesigned. You can refresh the whole look of the programme on Monday and Tuesday's facts are the same facts. That separation is the entire idea.
>
> Last time, your checkout mixed them. The rules about tax, loyalty points and fraud were written inside the web page itself — the equivalent of storing the newsroom's facts inside the graphics template. So when you wanted a mobile app, there was no newsroom to draw on. The team had to dig the facts back out of the graphics, and that is where your quarter went.
>
> This time we separate them from the start. The rules about what a customer is charged live in one place, independent of any screen. The web checkout, the Android app and the iPhone app each have their own presentation, and all three ask the same source for the answer.
>
> What that buys you: **a redesign cannot change a price**, because the two are no longer the same code. **A new platform is a new screen, not a new set of rules** — so the next launch is weeks, not a quarter. And **we can test the money logic automatically**, hundreds of times a day, without opening a browser or a phone — which means a tax error gets caught by a machine in seconds rather than by a customer.
>
> The honest trade-off: setting it up this way means a little more structure for simple screens. A page that just displays an address does not need three roles. We apply the discipline where money and rules are involved, and keep the simple screens simple."

**If she asks "how will I know it's being done properly?"** — "One concrete test, and you can ask for it at any point: can the team run the checkout rules and prove the totals are right *without launching the app*? If yes, the rules are in the right place. If they need to open a browser to check a price, they are not."

**If she asks "is this a big architecture decision?"** — "No, and I want to be clear about that. This organises your screens. It sits inside the bigger structure, which is a separate conversation. It is important because it is where the last mistake happened — but it is not the whole design."
