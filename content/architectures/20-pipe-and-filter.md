---
title: Pipe and Filter Architecture
slug: pipe-and-filter
order: 20
level: 5
level_name: Events and data flow
category: Data processing style
one_liner: Data flows through a chain of independent processing steps, each doing one job.
analogy: A water purifier — sediment filter, carbon filter, RO membrane, UV lamp, one after another.
---

# Pipe and Filter Architecture

## What it means
Processing is broken into a series of **filters** — independent steps, each doing one job — connected by **pipes**, the channels that carry data from one step to the next. Each filter receives input, performs one transformation, and passes the result on. Filters know nothing about each other.

Think of a **water purifier**: water passes through a sediment filter, then a carbon filter, then an RO membrane, then a UV lamp. Each stage does one job. You can replace or add a stage without redesigning the purifier. A **car assembly line** works the same way.

**The problem it solves is the thousand-line function.** Work that is genuinely a sequence — validate, clean, convert, enrich, store — written as one long procedure becomes impossible to test in parts, impossible to restart halfway, and risky to extend, because adding a step means editing code that already works.

**The four pieces have names worth knowing:**
- **Source** (sometimes called a *pump*) — where data enters: a file, an upload, a sensor, a queue.
- **Filter** — one processing step. Takes input, transforms, emits output.
- **Pipe** — the channel between filters. It may be memory, a file, or a message queue, and that choice matters a great deal.
- **Sink** — where the result ends up: a database, a report, a file, another system.

**Two properties do most of the work.** Filters are **single-purpose** — one job each — and ideally **stateless**, keeping nothing between items. Stateless filters can be run in parallel, scaled independently, and restarted safely, which is where nearly all the operational benefit comes from.

This is one of the oldest shapes in computing and one of the most reused. Unix pipelines, compilers, ETL jobs, CI/CD stages, media processing, web middleware chains and machine-learning preprocessing are all the same pattern. **If you have ever typed `grep ... | sort | uniq`, you have used it.**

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

**What to notice:**
- **The pipes are as important as the filters.** They carry the data and decouple the stages — and whether a pipe is memory, a file or a durable queue decides whether the pipeline survives a crash.
- **Each filter has one input and one output.** No filter knows which stage precedes or follows it, which is exactly what makes reordering and reuse possible.
- **Source and sink are ends, not special cases** — one produces, one consumes, everything between is a transformation.
- **The contract between stages is the architecture.** Agree one data format and any stage can be inserted, removed or replaced without touching the rest.

**Where the shape bends in practice.** Real pipelines are rarely one straight line. A filter may *fan out* to several downstream branches, several pipelines may run in parallel over different data, and failed items are usually routed aside rather than passed on. The linear picture is the mental model; the implementation often branches.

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

**Why this matters:** the stages have wildly different costs, and that asymmetry is where the operational payoff lives.

Transcoding may take minutes of CPU per video while thumbnailing takes a second. Because they are separate filters connected by queues, you can run fifty transcoding workers and two of everything else — and change that ratio on a Tuesday without touching any code.

**Four things to design deliberately**, because they are where pipelines fail in production:

- **Buffering.** Pipes need somewhere to hold work in flight. Too little and fast stages stall waiting for slow ones; unbounded and a slow stage silently consumes all available memory.
- **Back-pressure.** If one stage is slower than the stage feeding it, work accumulates. **Bounded** queues are what make the pipeline *slow down* instead of falling over — the upstream stage blocks rather than piling up work nobody can process. This is the single most common cause of a pipeline dying under load.
- **Error handling, decided per stage.** Does one bad video stop the batch, or get routed aside for inspection? Both are valid; the mistake is not deciding, and discovering the answer during an incident.
- **Error isolation.** A failure in captions must not corrupt transcoding. Filters are independent, so a fault should stay in its own stage rather than propagating down the pipe.

**Make filters idempotent and restartable.** Long pipelines fail halfway. Re-running a stage on the same input must be safe, or every failure becomes a manual cleanup.

## Real-world example (in plain words)
- **Unix commands**: `cat logs.txt | grep ERROR | sort | uniq -c` — each command is a filter and `|` is the pipe.
- **ETL / data pipelines**: a company extracts sales data from 200 stores every night, cleans it, converts currencies, combines it and loads it into a reporting warehouse.
- **Compilers**: source code → lexer → parser → optimiser → code generator. GCC is a pipeline.
- **Stream processing**: Apache Flink, Kafka Streams and Storm are this pattern applied to continuous data.
- **Web middleware**: Express.js and ASP.NET Core process each HTTP request through a chain of middleware functions — authentication, logging, compression — which is a pipe-and-filter by another name.

**In plain words — the pipeline you use daily.** `cat logs.txt | grep ERROR | sort | uniq -c` is four independent programs, each doing one job, connected by pipes. None knows the others exist, any stage can be swapped, and the whole thing was composed on a command line in seconds. **That composability is not a feature someone built — it is a consequence of the shape.**

**A second example — inserting a stage with no risk.** The video platform decides to detect copyrighted background music. In a monolithic upload handler, that means editing a function that already works and re-testing the whole upload path. As a pipeline, it is a new filter inserted between captions and moderation. The transcoder is not opened, not redeployed, and cannot be broken by the change.

**Where it goes wrong.** A data team built a nightly pipeline with unbounded in-memory queues. For two years it was fine. Then an upstream system sent ten times the usual volume, the slowest stage fell behind, the queues grew until the process ran out of memory, and the job died at 3 a.m. having half-written its output. Nothing was wrong with the architecture — back-pressure had simply never been designed.

## Purpose & use cases
**Good fit**
- **Data processing and transformation**: ETL, log processing, media processing, analytics.
- **Workflows that are naturally a sequence of steps**, where each step is meaningful on its own.
- **When steps need to be reused, reordered or scaled independently** — this is the strongest signal.
- **Batch and stream processing** at volume, where stages have very different costs.
- **Request-processing chains** — middleware, validation, enrichment.

**Not a good fit**
- **Interactive applications** needing back-and-forth with a user — a pipeline flows one way.
- **Processes where steps must share a lot of state** with each other; passing a growing context down the pipe defeats the independence.
- **Latency-critical paths**, where each hop between stages adds delay you cannot afford.
- **Workflows that loop and branch heavily** rather than flowing forward — model those as a workflow engine instead.

**Signs it is working:** adding a processing step means inserting a filter; you can scale the expensive stage on its own; a filter can be tested with a sample input and no other stage running.

**Signs it is the wrong fit:** filters that need to know what the previous stage did; a "context" object growing as it moves down the pipe; stages that must be re-run together because none is independently restartable.

## Design principles
**The business scenario.** A media company ingests 40,000 videos a day from creators. The current upload handler is a single 2,000-line service that validates, transcodes, thumbnails, captions, moderates and publishes. Transcoding dominates the cost, but because it is all one service they scale the whole thing — paying for moderation capacity they do not need. A failure at the captions step loses the transcoding work already done, so the video is re-processed from scratch. They want to add music detection and nobody wants to touch the file.

- **One transformation per filter.** Validate, *or* transcode, *or* caption. A filter doing three jobs cannot be reordered, reused or scaled on its own — which is exactly the problem they have now.
- **Filters know nothing about each other.** A filter reads its input and writes its output. Any filter aware of its neighbours welds the pipeline together and you are back to one service with extra ceremony.
- **Agree one data format between stages.** A shared contract is what lets music detection be inserted without touching transcoding. Version it, because stages will be deployed independently.
- **Keep filters stateless wherever possible.** Stateless filters can be run as fifty parallel workers, restarted freely and scaled independently. This is where nearly all the operational benefit comes from, and the company's current design has none of it.
- **Make every filter idempotent and restartable.** Re-running transcoding on the same video must be safe. Then a captions failure costs one stage, not the whole pipeline — which directly solves their re-processing waste.
- **Scale the slow stage, not the pipeline.** Fifty transcoding workers, two of everything else, and the ratio adjustable without a code change. For this company that is the entire business case.
- **Design back-pressure with bounded queues.** If transcoding falls behind, uploads must slow down rather than accumulate until something runs out of memory. Decide the bound deliberately.
- **Decide the failure policy per stage, and write it down.** A corrupt video should be routed aside for inspection, not stop the night's batch. A moderation service outage probably *should* halt publishing. These are business decisions, not technical defaults.
- **Instrument every stage.** Throughput, queue depth and failure rate per filter. Without per-stage metrics, "the pipeline is slow" is unanswerable — and with them, the bottleneck is obvious.

## How to explain it to a client
**The situation.** Your client is the media company's VP of Operations. Her costs are rising faster than uploads, failures cause expensive re-processing, and her team is reluctant to add the music-detection feature the legal department has asked for.

**What to say:**

> "Think about a bottling plant. Bottles come in, get washed, get filled, get capped, get labelled, get boxed. Each station does one job and passes the bottle along. If the filling station is the slow one, you add more filling machines — you do not duplicate the entire line.
>
> Your upload process today is not a line. It is one large machine that does all six jobs at once. That has two consequences you are already paying for.
>
> **You scale everything to scale one thing.** Converting video formats is by far your most expensive step, but because it is welded to the other five, adding capacity means adding capacity for all six. You are buying moderation capacity you do not need in order to get transcoding capacity you do.
>
> **A failure late in the process throws away the expensive work.** If captioning fails, you re-process the video from the beginning — including the conversion that already succeeded and already cost you.
>
> Separating it into stations fixes both. Each step becomes independent, so we run many conversion machines and few of everything else, and adjust that balance whenever your traffic changes. If captioning fails, we retry captioning — the conversion work is already banked.
>
> It also answers the legal department. Adding music detection becomes installing a new station in the line. We do not open the conversion step at all, so there is no risk to the part of your system that costs the most and works fine.
>
> Two things I want to design properly rather than discover.
>
> **What happens when one station falls behind.** If conversion is backed up, uploads need to slow down gracefully rather than work piling up until something falls over. That is a deliberate design decision and I have seen it skipped — usually discovered at three in the morning when a surge kills the overnight run.
>
> **What should happen to a bad item.** If one video is corrupt, should it stop the whole night's processing, or be set aside for someone to look at? That is your call, not mine, and it may differ per station — a corrupt file set aside, but a moderation outage genuinely should stop publishing."

**If she asks "will this be faster?"** — "Per video, marginally slower — there is a small handover between stations. In total throughput, substantially faster and cheaper, because you can put capacity exactly where the work is. Your 40,000 videos a day finish sooner and cost less, even though any single video takes a fraction longer."

**If she asks "can we do it gradually?"** — "Yes. Pull out conversion first — it is the expensive step and the clearest boundary. Run it as its own station for a month and measure the cost. If the saving is what I expect, separate the rest. If it is not, you have spent one month, not a programme."
