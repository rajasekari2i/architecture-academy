---
title: RAG (Retrieval-Augmented Generation) Architecture
slug: rag
order: 27
level: 7
level_name: AI-era architectures
category: AI architecture
one_liner: Before an AI model answers, look up the most relevant passages from your own documents and give them to it as evidence.
analogy: An open-book exam — the student finds the right pages first, then writes the answer and cites them.
---

# RAG (Retrieval-Augmented Generation) Architecture

## What it means
Large language models (LLMs) know a lot about the world, but nothing about **your** company's policies, products or latest data — and they can confidently make things up. **Retrieval-Augmented Generation** fixes this by adding a search step:
1. **Retrieve** — find the passages in your own documents that relate to the question.
2. **Augment** — put those passages into the prompt as evidence.
3. **Generate** — the model writes an answer based on that evidence, ideally citing where it came from.

Think of an **open-book exam**. A student who guesses from memory may be wrong. A student who first finds the right pages in the textbook, then writes the answer and notes the page numbers, gives an answer the examiner can check.

## Architecture diagram
<svg viewBox="0 0 760 492" xmlns="http://www.w3.org/2000/svg" class="rag" role="img" aria-label="Two halves meeting at one tall vector database on the right. The top half, Indexing, runs in the background: documents go to a loader and text splitter, which produces chunks, which an embedding model turns into embeddings that are written into the vector database. The bottom half, Retrieval and generation, runs for every question: a user asks a question, the same embedding model turns it into numbers, a similarity search reads the vector database, the top matching chunks come back to the language model, which also receives the original question, and the answer with its sources goes back to the user.">
<path class="rag__cyl" d="M620 78 a56 18 0 0 1 112 0 v354 a56 18 0 0 1 -112 0 z" />
<ellipse class="rag__cyltop" cx="676" cy="78" rx="56" ry="18" />
<text class="rag__dbtitle" x="676" y="244" text-anchor="middle">Vector</text>
<text class="rag__dbtitle" x="676" y="264" text-anchor="middle">database</text>
<text class="rag__sub" x="676" y="286" text-anchor="middle">chunks, stored</text>
<text class="rag__sub" x="676" y="300" text-anchor="middle">by meaning</text>
<text class="rag__phase" x="20" y="34">1 &#183; Indexing &#8212; runs in the background, whenever documents change</text>
<path class="rag__doc" d="M28 86 h30 l14 14 v42 a0 0 0 0 1 0 0 h-44 z" />
<path class="rag__docfold" d="M58 86 v14 h14" />
<text class="rag__sub" x="50" y="160" text-anchor="middle">Documents</text>
<path class="rag__link" d="M76 114 H104" marker-end="url(#rag-head)" />
<rect class="rag__box" x="108" y="92" width="100" height="44" rx="6" />
<text class="rag__label" x="158" y="110" text-anchor="middle">Loader &amp;</text>
<text class="rag__label" x="158" y="126" text-anchor="middle">text splitter</text>
<path class="rag__link" d="M208 114 C224 114 226 88 240 88" marker-end="url(#rag-head)" />
<path class="rag__link" d="M208 114 H240" marker-end="url(#rag-head)" />
<path class="rag__link" d="M208 114 C224 114 226 140 240 140" marker-end="url(#rag-head)" />
<rect class="rag__chunk" x="244" y="76" width="72" height="24" rx="4" />
<text class="rag__small" x="280" y="92" text-anchor="middle">Chunk</text>
<rect class="rag__chunk" x="244" y="102" width="72" height="24" rx="4" />
<text class="rag__small" x="280" y="118" text-anchor="middle">Chunk</text>
<rect class="rag__chunk" x="244" y="128" width="72" height="24" rx="4" />
<text class="rag__small" x="280" y="144" text-anchor="middle">Chunk</text>
<path class="rag__link" d="M316 88 C336 88 344 110 364 110" marker-end="url(#rag-head)" />
<path class="rag__link" d="M316 114 H364" marker-end="url(#rag-head)" />
<path class="rag__link" d="M316 140 C336 140 344 120 364 120" marker-end="url(#rag-head)" />
<rect class="rag__model" x="368" y="86" width="112" height="56" rx="6" />
<text class="rag__label" x="424" y="108" text-anchor="middle">Embedding</text>
<text class="rag__label" x="424" y="126" text-anchor="middle">model</text>
<path class="rag__link" d="M480 114 H612" marker-end="url(#rag-head)" />
<text class="rag__sub" x="546" y="104" text-anchor="middle">embeddings</text>
<path class="rag__divider" d="M16 212 H600" />
<text class="rag__phase" x="20" y="252">2 &#183; Retrieval and generation &#8212; runs for every question</text>
<circle class="rag__user" cx="46" cy="312" r="11" />
<path class="rag__user" d="M28 338 a18 16 0 0 1 36 0 z" />
<text class="rag__sub" x="46" y="358" text-anchor="middle">User</text>
<path class="rag__link" d="M64 312 H92" marker-end="url(#rag-head)" />
<rect class="rag__box" x="96" y="294" width="92" height="36" rx="6" />
<text class="rag__label" x="142" y="316" text-anchor="middle">Question</text>
<path class="rag__link" d="M188 312 H224" marker-end="url(#rag-head)" />
<rect class="rag__model" x="228" y="288" width="118" height="48" rx="6" />
<text class="rag__label" x="287" y="308" text-anchor="middle">Embedding model</text>
<text class="rag__sub" x="287" y="325" text-anchor="middle">the very same one</text>
<path class="rag__link" d="M346 312 H612" marker-end="url(#rag-head)" />
<text class="rag__sub" x="480" y="302" text-anchor="middle">similarity search</text>
<path class="rag__link" d="M612 400 H352" marker-end="url(#rag-head)" />
<text class="rag__sub" x="484" y="390" text-anchor="middle">top matching chunks</text>
<rect class="rag__model" x="228" y="376" width="118" height="48" rx="6" />
<text class="rag__label" x="287" y="405" text-anchor="middle">Language model</text>
<path class="rag__link" d="M142 330 V400 H224" marker-end="url(#rag-head)" />
<text class="rag__sub" x="152" y="372" text-anchor="start">the question itself</text>
<path class="rag__link" d="M287 424 V458 H24 V318 H30" marker-end="url(#rag-head)" />
<text class="rag__sub" x="176" y="452" text-anchor="middle">answer, with its sources</text>
<defs><marker id="rag-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="rag__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:**
- **Ingestion** prepares your knowledge: documents are cut into chunks, each chunk is turned into an **embedding** (a list of numbers capturing its meaning), and stored in a vector database or search index. It re-runs whenever documents change.
- **Answering** turns the user's question into an embedding, finds the chunks closest in meaning, and sends them to the model with instructions such as "answer only from these sources and cite them".
- Many systems combine meaning-based search with ordinary keyword search, and filter results by the user's permissions so nobody sees documents they shouldn't.

**What to notice:**
- **There are two separate systems here, not one.** The top half runs on a schedule, in the background, whether or not anyone is asking anything. The bottom half runs in the second a question arrives. They are built, deployed and tuned separately — and most RAG projects that disappoint have a healthy bottom half sitting on a neglected top half.
- **The vector database is the only thing they share.** Indexing writes into it; answering reads from it. That single meeting point is the architecture. Everything else on the page could be swapped out without the other half noticing.
- **The same embedding model appears in both halves, and that is not a drawing shortcut.** Documents and questions must be turned into numbers by the *same* model, or the comparison is meaningless — like filing documents in English and then searching the cabinet in French. Change that model and the entire index has to be rebuilt.
- **The question travels two ways at once.** It goes right, to be turned into numbers for the search. It also goes straight down to the language model, because the model needs the actual words of the question as well as the passages that were found.
- **Nothing here changes the model.** No arrow points back into the language model to teach it anything. It is a hired reader, handed some pages and a question each time, remembering nothing afterwards.

## Layer-by-layer: one question answered
```mermaid
sequenceDiagram
    participant E as Employee
    participant A as Assistant app
    participant S as Search index
    participant M as Language model
    E->>A: "How many days of paternity leave do I get?"
    A->>S: Find passages about paternity leave, filtered to the employee's country
    S-->>A: HR Policy 2026, section 4.2 and FAQ item 7
    A->>M: Question + the two passages + "answer only from these, cite them"
    M-->>A: "15 working days, per HR Policy section 4.2"
    A-->>E: Answer with a link to the policy
```
**Explanation:** Here is the same journey again, slowly, with what is really happening at each step.

**Before anyone asks anything, the documents are prepared.** Your HR policy is a long PDF. Nobody searches a whole PDF usefully, so it is cut into **chunks** — roughly a paragraph or two each. Every chunk is then handed to the embedding model, which gives it a position on an enormous map of meaning. Passages about similar things end up near each other on that map, even when they share no words: "paternity leave" and "time off when your child is born" land in the same neighbourhood. Those positions are what the vector database stores.

**Chunk size is the first thing that quietly decides whether this works.** Cut too small and a chunk reads "15 working days" with nothing saying what it refers to — the right answer, found, and useless. Cut too large and the one relevant sentence arrives buried in six pages about something else, and the model gets distracted by the rest. There is no correct number; it is tuned against the questions people actually ask, and leaving it at whatever a tutorial suggested is one of the most common reasons a RAG system disappoints.

**1. The employee asks a question.** Plain words, typed as they would say them.

**2. The question is put on the same map.** The identical embedding model turns the question into a position. This is why the diagram shows one model in both halves: if documents were mapped by one model and questions by another, the two sets of coordinates would mean different things and nothing would line up.

**3. The search finds what is nearby — and only what this person may see.** It asks the vector database for the handful of chunks closest in meaning. Two details matter. The filter is applied here: the search runs as *this employee*, so a chunk from a document they cannot open is never a candidate — the assistant cannot leak upward because it never saw the document. And it asks for a handful, not everything. More is not better: hand the model twenty passages and the right one is diluted among nineteen near-misses.

**4. The prompt is assembled.** The model receives three things together: the original question in the employee's own words, the passages that came back, and an instruction — *answer only from these passages, cite them, and if they do not contain the answer, say so*. That last clause is what turns "I don't know" from a failure into the correct response.

**5. The model writes the answer, and the sources travel with it.** It is reading and summarising what it was handed, not recalling. The citation is not decoration: it is the thing that makes the answer checkable, which is what makes the system usable for anything that matters.

**Where it still goes wrong, honestly.** Nothing here guarantees the right passage was found. Search can rank a superseded policy above the current one; a question phrased unusually can land in the wrong neighbourhood of the map. When that happens the model answers confidently from the wrong page — it has no way of knowing. That is why the citation matters, and why a system answering high-stakes questions keeps a person in the loop rather than treating the output as final.

**And the failure nobody notices for months:** indexing is a background job, and background jobs get quietly switched off. If nothing re-runs it when documents change, the assistant goes on answering fluently from last year's policy. The answers still look good. That is the whole danger.

The model never needs to have been trained on the HR policy. When the policy changes, only the documents are re-ingested — no retraining. Quality depends mostly on the **retrieval** step: good chunking, good search and up-to-date documents matter more than the choice of model.

## Real-world example (in plain words)
- **Customer-support assistants** that answer from a company's product manuals and help-centre articles.
- **Internal knowledge assistants** that answer staff questions from HR policies, engineering wikis or contracts, with links to the source.
- **Search features in documentation sites** that give a written answer plus the pages it came from.

**Layman example:** a **bank's branch-staff assistant**. Staff ask "What documents does a non-resident need to open a savings account?" The assistant finds the current procedure document and the latest regulatory circular, and answers with links to both — so staff can check before telling the customer.

## Purpose & use cases
**Good fit**
- Answering questions from large or frequently changing company knowledge.
- Situations where answers must be traceable to sources (compliance, support, legal research).
- Giving AI access to private data without retraining a model.

**Not a good fit**
- Tasks that need actions, not answers (booking, updating records) — see Agentic AI.
- Questions that need calculations across whole datasets ("total sales by region") — a database query or analytics tool is better.
- When the knowledge is small enough to include in the prompt directly — the search step adds complexity for nothing.
- High-stakes answers with no human review — retrieval can still miss or mis-rank the right passage.

## Design principles
**The business scenario.** A water utility has 1,400 field engineers working from 9,000 pages of installation, isolation and safety procedures, revised by bulletin roughly monthly. Engineers currently phone a technical helpdesk, which is open 8am to 6pm; out-of-hours work runs on memory. A safety audit found engineers following a superseded isolation procedure that had been replaced fourteen months earlier. The documents are good — finding the right paragraph at the right moment is the problem, and being confidently wrong here is not an inconvenience, it is a safety incident.

- **Retrieval quality is the system. The model is the smaller half.** Almost every bad RAG answer is a retrieval failure wearing a fluent sentence. Spend your effort on what comes back from the search, not on prompt wording.
- **Chunk for meaning, not for a character count.** A procedure split mid-step produces an answer missing the step that makes it safe. Chunk on the document's own structure — section, procedure, step — and accept the uneven sizes.
- **Carry metadata on every chunk: source, version, effective date, permissions.** This is what lets you filter out the superseded procedure instead of hoping the model prefers the newer one. It will not.
- **Enforce permissions at retrieval, never in the prompt.** Filter before the model ever sees the content. A prompt asking the model not to reveal something it has already been given is not a control.
- **Ground every claim, and cite it.** The engineer needs the procedure number and revision date, not a paraphrase. Citation is not decoration here; it is what converts an answer into something an auditor and an engineer can both check.
- **"I don't know" must be a first-class, supported answer.** If retrieval finds nothing relevant above a confidence threshold, the system says so and offers the helpdesk. Forcing an answer from weak context is precisely how the fourteen-month-old procedure gets quoted again.
- **Keep the index fresh, and make freshness someone's job.** A bulletin published on Monday must be retrievable on Monday, and the superseded version must stop being retrievable the same day. Expiry matters more than ingestion.
- **Evaluate retrieval and generation separately.** Measure whether the right passage came back, then whether the answer used it faithfully. A single end-to-end score tells you something is wrong and nothing about which half.
- **Treat the corpus as an attack surface.** Anything retrievable can steer the model, so ingest only from trusted, signed sources and quarantine the rest. This matters doubly when retrieval feeds an [agent](/architectures/agentic-ai) that can act on what it reads.

## How to explain it to a client
**The situation.** Your client is the head of retail banking operations. Twelve hundred branch staff answer customer questions from policy documents that change by circular, sometimes weekly. An audit has just found staff quoting superseded document requirements to customers. The bank tried a chatbot last year; it answered confidently and was sometimes wrong, so nobody trusts it and nobody uses it.

**What to say:**

> "The problem with last year's assistant was not that it was not clever enough. It was that you asked it to answer from memory.
>
> Think of an open-book exam. A student answering from memory may be fluent and completely wrong, and you cannot tell which until afterwards. A student who first finds the right pages, writes the answer from them and notes the page numbers gives you something you can check.
>
> That is the change. **Your assistant will look up the answer in your own up-to-date documents before replying, and show where the answer came from.** When a branch officer asks what documents a non-resident needs to open a savings account, the assistant searches your current procedure manual and the latest circulars, pulls the relevant passages, and answers from those — with a link to each one.
>
> **That way it speaks from your policies rather than guessing, and your staff can always check the source.**
>
> Two things follow that matter for the audit finding. When a circular supersedes a procedure, you publish it as you do today and the assistant is current from that moment — there is no retraining and no waiting. And every answer carries its source, so an officer who is about to tell a customer something can see the document behind it in one click, and your auditors can see it too."

**If she asks "how is this different from the chatbot that made things up?"** — "The chatbot was asked to recall. This one is asked to read. The question first goes to a search over your own documents; only the passages that come back are given to the model, with an instruction to answer from them and cite them. It can still get things wrong — it is reading and summarising, and the search can rank the wrong passage first — but it is wrong in a way your staff can see and correct, rather than invisibly."

**If she asks "do we have to train it on our documents?"** — "No, and that is the point. Nothing is baked into the model, so there is no retraining cost and no lag. Your documents stay where they are, in your control. Add a circular this morning and the assistant uses it this morning. Withdraw one and it stops using it."

**If she asks "what about confidential documents?"** — "The search step runs as the person asking, not as a superuser. A branch officer's question only ever retrieves documents that officer is allowed to open, so the assistant cannot leak upward. That is easier to get right here than in a system that has memorised everything, because the permission check happens at the moment of the lookup."

**If she asks "can it replace the helpdesk?"** — "I would not sell it to you that way. It is very good at 'what is the current rule and where does it say so', which is most of your volume. It is poor at anything needing a calculation across all your data, and it should not be the last word on a high-stakes decision without a person reading the source. Treat it as making your existing staff faster and more accurate, not as removing a step."
