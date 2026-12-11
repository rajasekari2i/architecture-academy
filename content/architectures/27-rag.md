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
```mermaid
flowchart LR
    subgraph ING["1. Ingestion — runs in the background"]
        DOCS["Company documents: PDFs, wiki, tickets, policies"] --> CH["Split into small chunks"] --> EM["Convert to embeddings: meaning as numbers"] --> VDB[("Vector database / search index")]
    end
    subgraph QRY["2. Answering — runs for every question"]
        Q["User question"] --> QE["Embed the question"] --> RET["Find the most similar chunks"]
        RET --> PR["Build prompt: question + retrieved chunks + instructions"]
        PR --> LLM["Language model"] --> ANS["Answer with sources"]
    end
    VDB --> RET
```
**Explanation:**
- **Ingestion** prepares your knowledge: documents are cut into chunks, each chunk is turned into an **embedding** (a list of numbers capturing its meaning), and stored in a vector database or search index. It re-runs whenever documents change.
- **Answering** turns the user's question into an embedding, finds the chunks closest in meaning, and sends them to the model with instructions such as "answer only from these sources and cite them".
- Many systems combine meaning-based search with ordinary keyword search, and filter results by the user's permissions so nobody sees documents they shouldn't.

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
**Explanation:** The model never needs to have been trained on the HR policy. When the policy changes, only the documents are re-ingested — no retraining. Quality depends mostly on the **retrieval** step: good chunking, good search and up-to-date documents matter more than the choice of model.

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

## How to explain it to a client
> "Your assistant will look up the answer in your own up-to-date documents before replying, and show where the answer came from. That way it speaks from your policies rather than guessing, and your staff can always check the source."
