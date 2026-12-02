---
title: Peer-to-Peer (P2P) Architecture
slug: peer-to-peer
order: 22
level: 6
level_name: Specialised and extreme scale
category: Communication style
one_liner: Every computer is both client and server; peers share directly without a central server.
analogy: Classmates sharing notes directly with each other instead of all asking the teacher.
---

# Peer-to-Peer (P2P) Architecture

## What it means
In client-server systems, everyone depends on a central server. In **peer-to-peer**, every participant — a **peer** or **node** — is equal: each can both **request** and **provide** resources. Peers connect and share directly.

Think of **classmates sharing notes**. Instead of everyone queuing to photocopy the teacher's notes, students pass pages directly to each other. The more students join, the more copies exist — and the faster everyone gets the notes.

**The problem it solves is that a central server is a cost, a bottleneck and a target.** The more popular a file becomes, the more bandwidth its host must pay for. P2P inverts that relationship: **popularity adds capacity**, because every new participant is also a new source. It also removes the single point of failure and the single point of control — which, depending on your goal, is either an engineering benefit or the entire point.

**The spectrum matters more than the label**, because "P2P" covers several quite different designs:

- **Pure P2P** — no central component at all. Every peer is equal. Gnutella, and blockchain networks.
- **Hybrid P2P** — mostly peer-to-peer, with a small central helper or elevated "super peers" for coordination. Skype's early design, eDonkey. Most practical systems are here.
- **Structured** — peers are organised into a deliberate topology with routing tables, usually via a **distributed hash table (DHT)**, giving efficient lookups. Chord, Kademlia, Pastry.
- **Unstructured** — no topology; searches work by flooding or random walks. Simple to build, inefficient to search.

The crucial distinction in practice is **discovery versus transfer**. Finding *who has what* without any coordination is genuinely hard. Moving the data once you know is easy. So most real networks centralise discovery a little — a tracker, a DHT, a bootstrap node — while keeping the heavy transfer strictly peer-to-peer. That hybrid is not a compromise of the idea; it is what makes it work.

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

**What to notice:**
- **No centre.** There is no box that everything depends on, which is what removes the single point of failure.
- **The connections are symmetric.** Each line carries data in both directions because every node both serves and consumes.
- **Removing a node leaves the graph connected.** That redundancy is a property of the shape, not a feature someone added.

**What the diagram cannot show.** This picture is the **overlay network** — a virtual topology layered on top of the real internet. Two peers that look adjacent here may be on different continents, connected through dozens of physical hops. The overlay is a logical map of who talks to whom, and designing it well is most of the engineering.

**The pieces a working network needs** beyond the peers themselves: an **indexing mechanism** so content can be found, a **bootstrapping mechanism** so a brand-new peer can discover its first contacts, and a **routing algorithm** so a query reaches the peer that has the answer. Those three are where pure P2P gets genuinely difficult.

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
**Explanation:** **Pure P2P** has no central component at all (e.g. blockchains). **Hybrid P2P** uses a small central helper only for discovery (who has what), while the heavy data transfer happens directly between peers. Challenges: security, trust between unknown peers, and keeping data consistent.

**Why this matters:** the tracker is deliberately kept ignorant.

It knows *who has what*, not *what the content is*, and it never carries the data. That is why a hybrid network keeps most of the benefit — a tracker outage stops new peers joining a swarm but does not stop transfers already under way.

Notice also that the new peer fetches **different pieces from different sources simultaneously**. That is why P2P downloads get *faster* as a file becomes popular, exactly inverting what happens to a central server. And the final note matters: the moment a peer has a piece, it starts serving that piece to others. Consumers become providers automatically.

**How peers find things without a tracker**, in rough order of sophistication:
- **Flooding** — ask every neighbour, who asks theirs, until someone answers or the query expires. Simple, and generates enormous redundant traffic.
- **Random walks** — forward the query to a randomly chosen neighbour. Less traffic, no guarantees.
- **Distributed hash tables** — each key maps deterministically to the peer responsible for it, so a lookup takes a predictable, logarithmic number of hops. This is what modern networks use, and it is what makes trackerless operation practical.

**The three hard problems**, none of which the diagram shows:
- **Trust.** Peers are anonymous and some are hostile. Every piece received must be verified against a hash before it is used; otherwise you have built an efficient system for distributing corrupted data.
- **Churn.** Peers join and vanish constantly, often mid-transfer. Pieces must be available from several places at once, and the network must re-fetch from elsewhere without ceremony.
- **Consistency.** Keeping replicas coherent while peers come and go, with no coordinator, is genuinely difficult — which is why most P2P systems distribute *immutable* content and avoid the problem entirely.

## Real-world example (in plain words)
- **BitTorrent** — large files downloaded in pieces from many peers at once.
- **Blockchain networks** such as Bitcoin — every node keeps a copy of the ledger; no bank in the middle.
- **Video calls** — WebRTC sends audio and video directly between participants where possible. Early **Skype** was famously built on P2P.
- **Software updates** — some systems let computers on the same office network share update files with each other to save internet bandwidth.

**In plain words — inside the office.** Windows and macOS update delivery lets machines on the same network share update files rather than each downloading the same gigabytes over the internet. A company with 500 laptops downloads once and distributes locally. That is P2P solving an ordinary business problem — bandwidth cost — with no ideology about decentralisation attached.

**A second example — why popularity helps instead of hurting.** When a game studio releases a patch, a central server's bandwidth bill scales with the number of players downloading, and the server gets slower as more arrive. On a P2P distribution network, every player who has part of the patch is serving it to others, so the release gets *faster* as more people join. The economics are inverted.

**A third example — the content-verification problem made concrete.** A peer in a swarm sends corrupted data, deliberately or through a disk fault. Without per-piece hashes, that corruption spreads through the network as other peers helpfully redistribute it. With them, the piece is rejected and re-fetched from someone else, and nobody notices. **Verification is not an optimisation; without it the network is a liability.**

**Where it is simply the wrong tool.** A company's payroll system. You need central control, an audit trail, guaranteed availability of every record, and the ability to revoke access. P2P offers the opposite of all four.

## Purpose & use cases
**Good fit**
- **Large-scale file and content distribution**, where bandwidth is the dominant cost and popularity is unpredictable.
- **Decentralised systems with no single owner** — blockchains, censorship-resistant networks.
- **Direct real-time communication** between users, where routing media through a server adds cost and latency.
- **Distributed computing** — scientific workloads, volunteer computing.
- **Local bandwidth savings**, like office update distribution.

**Not a good fit**
- **Business applications needing central control, auditing and strict security.** The properties that make P2P attractive are precisely the ones a regulated business cannot accept.
- **Systems requiring strong consistency** or guaranteed availability of every individual item.
- **Anything where you must be able to revoke or delete content** — once distributed, you have no central copy to remove.
- **Environments with restrictive networks**, where peer traffic is blocked and relays end up carrying everything anyway.

**Signs it is the right call:** the content is large and popular, bandwidth is your dominant cost, or the system must not have a central owner.

**Signs it is not:** you need to prove who accessed what and when; you need to guarantee a specific item is always available; or your users sit behind corporate firewalls that block peer traffic. That last one is practical rather than philosophical, and it ends more P2P projects than any theoretical objection.

## Design principles
**The business scenario.** A game studio distributes a 90GB title plus frequent large patches to 12 million players. Launch-day bandwidth from their CDN cost more than the marketing budget for the release, and players still complained about download speeds because everyone arrived at once. They want to cut distribution cost and improve launch-day speed without making players install anything suspicious or exposing them to corrupted files.

- **Every peer is both client and server.** A player who has downloaded part of the patch serves that part to others. A network of pure consumers has none of the benefit — which means the client must upload by default, and that must be communicated honestly to players.
- **Avoid any mandatory central component in the data path.** A tracker or DHT for discovery is fine; if one server must be reachable for a transfer to proceed, you have a client-server system with extra steps.
- **Verify everything; trust no peer.** Check a cryptographic hash on every piece received, and sign the manifest. Peers are anonymous and some are hostile or simply have failing disks. For a game studio this is non-negotiable: distributing a corrupted or tampered executable is a security incident, not a bad download.
- **Design for constant churn.** Players close the game mid-download. Replicate pieces widely, re-fetch from elsewhere without ceremony, and never assume a peer that answered a minute ago is still there.
- **Centralise discovery even when transfer is decentralised.** A tracker or DHT that answers "who has this?" keeps the network usable while leaving the expensive part peer-to-peer. Pure trackerless designs are elegant and much harder to make reliable.
- **Make sharing worth it, or at least costless.** Without incentives most peers download and never upload. BitTorrent's tit-for-tat exchange exists precisely to prevent that collapse. For a game, the practical approach is to make uploading the default with a clear, bounded bandwidth cap players can see.
- **Expect to be blocked, and plan the fallback.** Corporate networks, some ISPs and strict NATs restrict peer traffic. NAT traversal, and a CDN fallback for peers who cannot connect, are part of the real cost — and the fallback must be sized for a meaningful fraction of users.
- **Distribute immutable content where you can.** A specific patch version never changes, which sidesteps the hardest problem in P2P — keeping replicas consistent. Do not use this for mutable state unless you have a very good reason.
- **Be transparent about resource use.** Using a customer's upload bandwidth without clearly telling them is a reputational risk that has damaged companies before. Make it visible, make it capped, make it switchable.

## How to explain it to a client
**The situation.** Your client is the studio's COO. Launch-day CDN bills exceeded the marketing budget, players complained about download speeds anyway, and the next release is bigger. She is open to alternatives but nervous about anything that touches players' machines.

**What to say:**

> "Think about a classroom where the teacher has the only copy of the notes. Thirty students queue at the photocopier. The thirtieth student waits a long time, and the school pays for every copy.
>
> Now imagine that once a student has a page, they can pass it to a classmate. The pages spread through the room. The more students who have them, the faster everyone else gets them — and the photocopier is barely used.
>
> That is the change I am proposing for your downloads. Today every player downloads 90GB from your servers, which is why launch day costs what it does and is still slow — everyone arrives at the same moment. If players can share pieces with each other, your costs fall sharply *and* launch day gets faster, because each new player arriving adds capacity rather than consuming it. Those two usually trade off against each other; here they move together, which is unusual and is the reason to do this.
>
> Three things I want your explicit agreement on before we build it.
>
> **We will be using players' upload bandwidth.** That has to be visible, capped, and switchable off. Companies have been damaged by doing this quietly. We say it plainly in the installer and show it in the client.
>
> **We verify every piece cryptographically.** Players will be receiving data from strangers. Each piece is checked against a signed fingerprint before it is used. If a piece does not match, we discard it and fetch from someone else. Without that, we would be building an efficient way to distribute a tampered executable — which is the one outcome neither of us can accept.
>
> **Some players will not be able to participate.** Corporate networks and some ISPs block this kind of traffic. Those players fall back to your normal servers, so we still need that capacity — just far less of it. I would budget for perhaps a quarter of players falling back, and measure it at the first release.
>
> What I would not do is use this for anything other than distributing files. Your accounts, purchases and player data stay exactly where they are, on your servers, under your control. This is a delivery mechanism, not an architecture for your business."

**If she asks "how much will we save?"** — "It depends on how many players share, which depends on the defaults and the cap. I would not quote a number before the first release. I would instrument it carefully and measure the actual offload on launch day — that figure then tells you whether to invest further."

**If she asks "is this what pirates use?"** — "The same underlying technology, yes — and also what Windows uses to distribute updates, what Blizzard used for years, and what Facebook uses internally to deploy software. It is a distribution method. What makes it legitimate is that you are distributing your own content, signed by you, and verified against your signature."
