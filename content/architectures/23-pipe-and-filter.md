---
title: Pipe and Filter Architecture
slug: pipe-and-filter
order: 23
level: 5
level_name: Events and data flow
category: Data processing style
one_liner: Data flows through a chain of independent processing steps, each doing one job.
analogy: A water purifier — sediment filter, carbon filter, RO membrane, UV lamp, one after another.
---

# Pipe and Filter Architecture

## What it means
Processing is broken into a series of **filters** (independent steps), connected by **pipes** (channels that carry data from one step to the next). Each filter receives input, does one transformation and passes the output on. Filters don't know about each other.

Think of a **water purifier**: water passes through a sediment filter, then a carbon filter, then an RO membrane, then a UV lamp. Each stage does one job. You can replace or add a stage without redesigning the whole purifier. A **car assembly line** works the same way.

## Architecture diagram
```mermaid
flowchart TB
    SRC["Source: raw data"] -- pipe --> F1["Filter 1: validate"]
    F1 -- pipe --> F2["Filter 2: clean"]
    F2 -- pipe --> F3["Filter 3: transform"]
    F3 -- pipe --> F4["Filter 4: enrich"]
    F4 -- pipe --> SINK["Sink: destination"]
```
**Explanation:**
- **Source** produces the data (files, sensors, uploads).
- **Filters** each perform one transformation and can often run in parallel or be scaled separately.
- **Pipes** carry data between filters (in memory, files, or message queues).
- **Sink** is the final destination (a database, a report, a file).

## Layer-by-layer: a video upload pipeline
```mermaid
flowchart TB
    UP["Creator uploads video"] --> V["Check format and size"]
    V --> T["Transcode to 1080p, 720p, 480p"]
    T --> TH["Generate thumbnails"]
    TH --> CAP["Auto-generate captions"]
    CAP --> MOD["Content moderation check"]
    MOD --> PUB["Publish to video library"]
```
**Explanation:** Each stage is independent, so the transcoding stage (the heaviest) can run on many machines while the others use few. A new stage — say "detect background music" — can be inserted without touching the rest.

## Real-world example (in plain words)
- **Unix commands**: `cat logs.txt | grep ERROR | sort | uniq -c` — each command is a filter and `|` is the pipe.
- **ETL / data pipelines**: a company extracts sales data from 200 stores every night, cleans it, converts currencies, combines it and loads it into a reporting warehouse.
- **Compilers**: source code → lexer → parser → optimiser → code generator.
- **Video platforms**: uploaded videos pass through processing stages like the diagram above.

## Purpose & use cases
**Good fit**
- Data processing and transformation: ETL, log processing, media processing.
- Workflows that are naturally a sequence of steps.
- When steps need to be reused, reordered or scaled independently.

**Not a good fit**
- Interactive applications that need back-and-forth with the user.
- Processes where steps need to share lots of state with each other.
- Situations where long chains would add unacceptable delay.

## How to explain it to a client
> "We process your data like an assembly line: each station does one job and passes the result on. It's easy to add, remove or speed up a single station without rebuilding the whole line."
