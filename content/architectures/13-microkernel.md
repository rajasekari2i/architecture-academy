---
title: Microkernel (Plugin) Architecture
slug: microkernel
order: 13
level: 3
level_name: Thinking in business domains
category: Code organisation
one_liner: A small core system with features added as independent plugins.
analogy: A smartphone — the phone is the core; apps are plugins you install or remove.
---

# Microkernel (Plugin) Architecture

## What it means
The system has two kinds of parts:
- A **core system** (the microkernel) with only the essential, stable functionality.
- **Plugins** — independent add-ons that extend the core with new features, following a contract defined by the core.

Think of a **smartphone**. The phone itself does the basics: calls, settings, the app store. Everything else — WhatsApp, banking, games — is an app you install. Removing an app doesn't break the phone, and app makers build them without changing the phone's software.

## Architecture diagram
```mermaid
flowchart TB
    subgraph CORE["Core system"]
        K["Core features"]
        REG["Plugin registry<br>knows installed plugins"]
        CON["Plugin contract<br>the rules every plugin follows"]
    end
    P1["Plugin: GST tax rules"] --> CON
    P2["Plugin: VAT tax rules"] --> CON
    P3["Plugin: PDF export"] --> CON
    P4["Plugin: Tally integration"] --> CON
```
**Explanation:** The core defines a **contract** (an interface) and a **registry** of available plugins. At runtime, the core asks the registry which plugins are installed and calls them through the contract. Plugins don't know about each other and can be added, upgraded or removed independently.

## Layer-by-layer: plugin life cycle
```mermaid
sequenceDiagram
    participant Dev as Plugin developer
    participant Reg as Plugin registry
    participant Core as Core system
    participant P as Plugin
    Dev->>Reg: Install plugin
    Reg->>Core: New plugin available
    Core->>P: Initialise using contract
    Core->>P: Call feature when needed
    P-->>Core: Result
    Dev->>Reg: Uninstall plugin
    Reg->>Core: Plugin removed — core keeps working
```
**Explanation:** The core stays small and stable; growth happens in plugins. This lets a product support customer-specific or region-specific behaviour, and lets third parties build an ecosystem.

## Real-world example (in plain words)
**VS Code** (extensions), **web browsers** (Chrome extensions), **WordPress** (plugins) and **Eclipse** are classic examples.

**Layman example:** an **accounting software** sold in many countries. The core handles ledgers and invoices. Tax rules differ by country, so each country's tax logic is a plugin: GST for India, VAT for the UK. Launching in a new country means writing one new plugin, not changing the core.

## Purpose & use cases
**Good fit**
- Products sold to many customers who need customised features.
- Rules engines (insurance claims, tax, pricing) where rules vary by region or client.
- Platforms that want third-party developers to build extensions.

**Not a good fit**
- Systems where most features are tightly connected to each other.
- When the core changes frequently (every change can break plugins).

## How to explain it to a client
> "We build a stable core product and add features as plug-ins. Each customer or region can get its own features without us touching the core, so customisation is fast and safe."
