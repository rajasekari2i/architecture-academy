---
title: Peer-to-Peer (P2P) Architecture
slug: peer-to-peer
order: 26
level: 6
level_name: Specialised and extreme scale
category: Communication style
one_liner: Every computer is both client and server; peers share directly without a central server.
analogy: Classmates sharing notes directly with each other instead of all asking the teacher.
---

# Peer-to-Peer (P2P) Architecture

## What it means
In client-server systems, everyone depends on a central server. In **peer-to-peer**, every participant (a **peer** or **node**) is equal: each can both **request** and **provide** resources. Peers connect and share directly.

Think of **classmates sharing notes**: instead of everyone queuing to photocopy the teacher's notes, students share pages directly with each other. The more students join, the more copies exist — and the faster everyone gets the notes.

## Architecture diagram
```mermaid
flowchart LR
    P1["Peer A"] <--> P2["Peer B"]
    P1 <--> P3["Peer C"]
    P2 <--> P4["Peer D"]
    P3 <--> P4
    P4 <--> P5["Peer E"]
    P2 <--> P5
```
**Explanation:** There is no central server. Each peer stores part of the data and serves it to others. If one peer leaves, others still hold the data, so the network has no single point of failure, and capacity **grows as more peers join**.

## Layer-by-layer: hybrid P2P with a tracker
```mermaid
sequenceDiagram
    participant N as New peer
    participant T as Tracker — only knows who has what
    participant A as Peer A
    participant B as Peer B
    N->>T: Who has file X?
    T-->>N: Peers A and B
    N->>A: Send pieces 1 to 50
    N->>B: Send pieces 51 to 100
    A-->>N: Pieces 1 to 50
    B-->>N: Pieces 51 to 100
    Note over N: Now also shares file X with others
```
**Explanation:** **Pure P2P** has no central component at all (e.g., blockchains). **Hybrid P2P** uses a small central helper only for discovery (who has what), while the heavy data transfer happens directly between peers. Challenges: security, trust between unknown peers, and keeping data consistent.

## Real-world example (in plain words)
- **BitTorrent** — large files are downloaded in pieces from many peers at once.
- **Blockchain networks** such as Bitcoin — every node keeps a copy of the ledger; no bank in the middle.
- **Video calls** — technologies like WebRTC send audio and video directly between participants where possible. Early versions of **Skype** were famously built on P2P.
- **Software updates** — some systems let computers on the same office network share update files with each other to save internet bandwidth.

## Purpose & use cases
**Good fit**
- Large-scale file and content distribution.
- Decentralised systems with no single owner (blockchain, censorship-resistant networks).
- Direct real-time communication between users.

**Not a good fit**
- Business applications that need central control, auditing and strict security.
- Systems requiring strong consistency or guaranteed availability of every piece of data.

## How to explain it to a client
> "Instead of everyone depending on one central server, users share directly with each other. The more people join, the faster and stronger the network gets — and there's no single point that can bring it down."
