---
title: Client-Server Architecture
slug: client-server
order: 2
level: 1
level_name: Foundations
category: Communication style
one_liner: Clients ask for things; a central server does the work and answers.
analogy: A customer orders at a restaurant counter; the kitchen prepares and serves.
---

# Client-Server Architecture

## What it means
The system has two roles:
- **Client** — what the user touches (a browser, a mobile app, a desktop app). It *asks*.
- **Server** — a central computer that holds the data and business rules. It *answers*.

Like a **restaurant**: customers (clients) place orders at the counter; the kitchen (server) prepares the food and hands it back. Customers never walk into the kitchen.

## Architecture diagram
```mermaid
flowchart LR
    C1["Web browser"] --> NET(("Internet"))
    C2["Mobile app"] --> NET
    C3["Desktop app"] --> NET
    NET --> S["Server: business logic"]
    S --> DB[("Database")]
```
**Explanation:** Many different clients connect over the network to the same server. The server checks who you are, applies the rules, reads or writes the database and sends back a response. Data stays in one controlled place.

## Layer-by-layer: a request and response
```mermaid
sequenceDiagram
    participant C as Client - mobile app
    participant S as Server
    participant D as Database
    C->>S: "Show my last 5 orders"
    S->>S: Check login and permissions
    S->>D: Query orders for this user
    D-->>S: 5 orders
    S-->>C: Orders list in JSON
    C->>C: Draw the list on screen
```
**Explanation:** The client only handles display and user input. The server handles security and data. Variants: **2-tier** (client talks almost directly to a database server) and **3-tier** (client → application server → database), which is the modern norm.

## Real-world example (in plain words)
**Gmail, WhatsApp, online banking** — your phone or browser is the client; Google's, Meta's or the bank's servers keep your emails, messages and balance. If you lose your phone, your data is still safe on the server.

## Purpose & use cases
**Good fit**
- Practically every web and mobile application.
- When data must be kept centrally, secured and shared between many users.
- When many types of clients (web, Android, iOS) need the same data.

**Not a good fit**
- Apps that must work fully offline (needs extra sync design).
- Situations where a central server is unacceptable (see Peer-to-Peer).
- Note: the server is a single point of failure unless you add redundancy.

## How to explain it to a client
> "Your customers use an app or website, and all the important data and rules live safely on our central servers. That way every device sees the same up-to-date information, and we control security in one place."
