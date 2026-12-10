/**
 * One knowledge check per architecture lesson.
 *
 * The approved lesson template (design-reference/Hexagonal.dc.html) includes a
 * "Quick question" between "Purpose and use cases" and "Explain it to a
 * client", but content/ carries no quiz data — only the Hexagonal question
 * exists, inside the design file. These are authored from each lesson's own
 * good-fit / not-a-good-fit lists and its headline trade-off, so a learner who
 * read the page can answer, and the feedback restates the lesson's point.
 *
 * `answer` is the 0-based index of the correct option.
 * `slug` must match the lesson's frontmatter slug.
 */
export interface Quiz {
  slug: string;
  question: string;
  options: string[];
  answer: number;
  /** Shown when the learner picks correctly. */
  correct: string;
  /** Shown when they do not — corrective, never just "wrong". */
  wrong: string;
}

export const QUIZZES: Quiz[] = [
  {
    slug: 'monolithic',
    question: 'A four-person startup needs to launch a marketplace in three months. Why is a monolith usually the right first choice?',
    options: [
      'It scales each feature independently from day one',
      'It is the fastest and cheapest way to build, test and run one codebase',
      'It guarantees one bug can never take the whole system down',
    ],
    answer: 1,
    correct: 'Correct. One codebase, one deployment, one database — a small team moves fastest this way, and parts can be split out later if the business grows.',
    wrong: 'Not quite. Independent scaling and failure isolation are what a monolith gives up; what it gives you is speed and low cost for a small team.',
  },
  {
    slug: 'client-server',
    question: 'In a client-server system, why does the business logic live on the server rather than in the mobile app?',
    options: [
      'Because phones are too slow to run business rules',
      'So security and data stay controlled in one place and every device sees the same information',
      'Because clients cannot store any data at all',
    ],
    answer: 1,
    correct: 'Correct. The server owns the data and the rules, so every client — web, Android, iOS — gets the same up-to-date answers under one security model.',
    wrong: 'Not quite. Modern phones are fast and can cache data. The real reason is central control: one place to enforce security and keep data consistent.',
  },
  {
    slug: 'layered',
    question: 'What is the main weakness of a classic Layered architecture?',
    options: [
      'The business layer ends up depending on the data layer, so the database shape leaks into your rules',
      'Developers cannot tell where to put new code',
      'It cannot be used with web frameworks',
    ],
    answer: 0,
    correct: 'Correct. That dependency is exactly what Hexagonal, Onion and Clean fix by inverting it — the next level of the roadmap.',
    wrong: 'Not quite. Layered is popular precisely because developers always know where code belongs, and it is the default in Spring and ASP.NET. Its weakness is the downward dependency onto the database.',
  },
  {
    slug: 'mvc-mvp-mvvm',
    question: 'A client asks whether MVVM alone is enough to architect their whole platform. What do you tell them?',
    options: [
      'Yes — MVVM covers services, databases and integrations',
      'No — it organises the user interface, and sits inside a broader architecture',
      'No — MVVM is only for desktop software',
    ],
    answer: 1,
    correct: 'Correct. MVC, MVP and MVVM organise the presentation layer. They live inside a Layered, Clean or Microservices system, not instead of one.',
    wrong: 'Not quite. MVVM is used widely on web and mobile (Angular, Vue, SwiftUI, Jetpack), but it says nothing about services, data or deployment.',
  },
  {
    slug: 'hexagonal',
    question: 'Your client wants to move from Razorpay to PayU. In a hexagonal system, what has to change?',
    options: [
      'The business rules in the core',
      'Only the payment adapter',
      'The database and the screens',
    ],
    answer: 1,
    correct: 'Correct. The checkout rules talk to a PaymentGateway port, so only a new PayU adapter is written and plugged in.',
    wrong: 'Not quite. The core only knows the PaymentGateway port, so the rules, database and screens stay the same — only the payment adapter changes.',
  },
  {
    slug: 'onion',
    question: 'In Onion Architecture, who defines the repository interface and who implements it?',
    options: [
      'The outer infrastructure ring defines it; the domain implements it',
      'The inner ring defines it; the outer infrastructure ring implements it',
      'Both are defined in the database layer',
    ],
    answer: 1,
    correct: 'Correct — that is dependency inversion. The business says "I need a way to save a policy"; the outer ring supplies the SQL.',
    wrong: 'Not quite. It is the other way round: the inner ring owns the interface, so the database depends on the business, never the business on the database.',
  },
  {
    slug: 'clean',
    question: 'Clean Architecture calls the web framework and the database "details". What does that mean in practice?',
    options: [
      'They are unimportant and can be chosen carelessly',
      'Nothing in the Entities or Use Cases refers to them, so they can be replaced without touching business rules',
      'They should be written last, after the UI',
    ],
    answer: 1,
    correct: 'Correct. The Dependency Rule means source code only points inward — you could swap the web framework for a command-line tool and the use case would not notice.',
    wrong: 'Not quite. "Detail" is about direction of dependency, not importance: the choice still matters, but the inner circles must never know about it.',
  },
  {
    slug: 'tomato',
    question: 'A team has deliberately chosen PostgreSQL and has no plan to leave it. Why does Tomato Architecture skip the repository port interface that Hexagonal would add?',
    options: [
      'Because extra interfaces make the code slower to run',
      'Because an abstraction guarding against a swap that will not happen costs files to write and read without buying anything',
      'Because the business rules can then live in the controller instead',
    ],
    answer: 1,
    correct: 'Correct. Tomato keeps the separation — rules stay out of controllers and jobs — and drops only the speculative indirection. The port comes back the day a second database or vendor is genuinely contracted.',
    wrong: 'Not quite. The cost of an unused interface is files and reading time, not runtime speed — and Tomato never permits business rules in the controller. That separation is the half it keeps.',
  },
  {
    slug: 'vertical-slice',
    question: 'What is the main risk of Vertical Slice Architecture?',
    options: [
      'Shared business rules get copied into many slices',
      'Features can never be released independently',
      'It cannot be combined with CQRS',
    ],
    answer: 0,
    correct: 'Correct. Slices stay independent only if the team has the discipline to extract logic that genuinely is shared.',
    wrong: 'Not quite. Independent release is the point of vertical slices, and the style pairs naturally with CQRS. The risk is duplicated shared logic.',
  },
  {
    slug: 'domain-driven-design',
    question: 'Why does DDD create a separate model of "Patient" for reception, surgery and billing instead of one shared model?',
    options: [
      'To let each team use a different programming language',
      'Because the same word means different things in different parts of the business',
      'To reduce the total amount of code',
    ],
    answer: 1,
    correct: 'Correct. Each bounded context keeps the model that fits its own work, which stops one department’s change from breaking another’s.',
    wrong: 'Not quite. Bounded contexts usually mean more code, not less, and they are not about language choice — they exist because one shared model cannot serve every department’s meaning.',
  },
  {
    slug: 'modular-monolith',
    question: 'In a modular monolith, the Orders module needs product details. Which approach is allowed?',
    options: [
      'Read the catalog tables directly — they are in the same database',
      'Call the Catalog module’s public API, or react to its events',
      'Import the Catalog module’s internal classes for speed',
    ],
    answer: 1,
    correct: 'Correct. Modules talk only through public interfaces or events — that is what keeps them extractable into services later.',
    wrong: 'Not quite. Reaching into another module’s tables or internals is exactly what destroys the boundary, leaving you with an ordinary monolith.',
  },
  {
    slug: 'microkernel',
    question: 'An accounting product sells in India and the UK, where tax rules differ. How does Microkernel handle that?',
    options: [
      'Each country gets its own copy of the whole application',
      'The core stays unchanged and each country’s tax logic ships as a plugin',
      'Tax rules are hard-coded into the core with if-statements per country',
    ],
    answer: 1,
    correct: 'Correct. Launching in a new country means writing one new plugin against the existing contract, not changing the core.',
    wrong: 'Not quite. The whole point is a small, stable core: country-specific behaviour lives in plugins, so neither forking nor per-country branching in the core is needed.',
  },
  {
    slug: 'soa',
    question: 'What is the key structural difference between SOA and Microservices?',
    options: [
      'SOA routes everything through a central, smart ESB; microservices use simple pipes and own their data',
      'SOA uses the cloud and microservices do not',
      'SOA services are always written in Java',
    ],
    answer: 0,
    correct: 'Correct. "Smart pipes, dumb services" versus "smart services, dumb pipes" — and the ESB becoming a bottleneck is why the industry moved on.',
    wrong: 'Not quite. Neither style is tied to a language or a hosting model. The difference is the central ESB and shared databases versus simple transport and per-service data.',
  },
  {
    slug: 'microservices',
    question: 'A client with twelve developers and no CI/CD wants microservices "because Netflix uses them". What is the honest answer?',
    options: [
      'Agreed — microservices suit every team that plans to grow',
      'Start with a modular monolith; microservices without automation and clear boundaries usually fail',
      'Agreed, as long as every service shares one database',
    ],
    answer: 1,
    correct: 'Correct. Netflix and Amazon moved to microservices after they were large. Wrong boundaries plus no DevOps produces a distributed monolith.',
    wrong: 'Not quite. Microservices trade code complexity for operational complexity, and a shared database would remove their main benefit entirely.',
  },
  {
    slug: 'micro-frontends',
    question: 'When are micro-frontends worth their cost?',
    options: [
      'On any site that wants faster page loads',
      'When several frontend teams need to release parts of the same web application independently',
      'Whenever the backend already uses microservices, regardless of team size',
    ],
    answer: 1,
    correct: 'Correct. The benefit is organisational — independent team ownership and release — not raw performance.',
    wrong: 'Not quite. Micro-frontends usually cost some performance and design consistency; they pay off only when multiple teams would otherwise block each other.',
  },
  {
    slug: 'serverless',
    question: 'Which workload is the worst fit for serverless functions?',
    options: [
      'Generating thumbnails when users upload photos',
      'A long-running job under steady, very high traffic',
      'Sending OTP messages triggered by sign-ups',
    ],
    answer: 1,
    correct: 'Correct. Functions have time limits, and at steady high volume dedicated servers are usually cheaper than per-invocation billing.',
    wrong: 'Not quite. Event-triggered, bursty, short jobs like thumbnails and OTPs are exactly what serverless is for. Long and steady is where it stops paying.',
  },
  {
    slug: 'broker',
    question: 'What does a broker give clients that direct connections do not?',
    options: [
      'Clients request a service by name, so servers can move, be added or be replaced without client changes',
      'Guaranteed lower latency on every request',
      'The ability to work with no network at all',
    ],
    answer: 0,
    correct: 'Correct. The broker holds the registry and routes by name — which is why it must itself be made highly available.',
    wrong: 'Not quite. A broker adds an extra hop, so latency rises slightly. What you buy is location independence between clients and servers.',
  },
  {
    slug: 'event-driven',
    question: 'A loyalty-points feature must react to every order. In an event-driven system, what changes in the Order service?',
    options: [
      'It calls the loyalty service after saving the order',
      'Nothing — a new consumer subscribes to the existing OrderPlaced event',
      'It must publish a new, separate loyalty event',
    ],
    answer: 1,
    correct: 'Correct. Publishers do not know their consumers, so adding a reaction means adding a listener — the Order service is untouched.',
    wrong: 'Not quite. If the Order service had to call or publish something new for each consumer, the parts would be tightly coupled again — the opposite of the goal.',
  },
  {
    slug: 'cqrs',
    question: 'Just after placing an order, a user’s order list does not show it yet. In CQRS, why?',
    options: [
      'The write failed and must be retried',
      'The read side is updated from the write side a moment later — it is eventually consistent',
      'The user lacks permission to read their own orders',
    ],
    answer: 1,
    correct: 'Correct. The delay is usually milliseconds, and the UI should be designed for it — for example by showing the confirmation from the command result.',
    wrong: 'Not quite. The write succeeded. The read model is a separate, projected store that catches up shortly after, which is the trade-off CQRS makes for fast reads.',
  },
  {
    slug: 'event-sourcing',
    question: 'In an event-sourced account, how is the current balance obtained?',
    options: [
      'It is read from a balance column that each transaction updates',
      'It is calculated by replaying every stored event, often sped up with snapshots',
      'It is recalculated nightly by a batch job',
    ],
    answer: 1,
    correct: 'Correct. Events are appended and never changed, so you also get a full audit trail and can ask what the state was on any past date.',
    wrong: 'Not quite. Event Sourcing stores the changes rather than the latest value — that is precisely what gives it the audit trail and time travel.',
  },
  {
    slug: 'pipe-and-filter',
    question: 'A video platform wants to add a "detect background music" step to its upload processing. With Pipe and Filter, what does that take?',
    options: [
      'Rewriting the pipeline so every stage knows about the new one',
      'Inserting one new filter into the chain, leaving the other stages untouched',
      'Merging the new logic into the transcoding stage',
    ],
    answer: 1,
    correct: 'Correct. Filters do not know about each other, so stages can be added, removed, reordered or scaled on their own.',
    wrong: 'Not quite. Independence between stages is the whole benefit — neither a rewrite nor merging into an existing stage is needed.',
  },
  {
    slug: 'space-based',
    question: 'Why does Space-Based Architecture survive a ticket-sale rush that would break a normal system?',
    options: [
      'It uses a much faster database engine',
      'Requests are served from in-memory data in many processing units, with the database written in the background',
      'It queues all requests and processes them slowly',
    ],
    answer: 1,
    correct: 'Correct. Taking the database off the critical path is the whole idea — which is why it suits short-lived, high-volume data like seat holds and bids.',
    wrong: 'Not quite. No database engine is fast enough at that burst, and queueing would not keep latency low. The data grid holds the data in memory instead.',
  },
  {
    slug: 'peer-to-peer',
    question: 'What happens to a peer-to-peer network’s capacity as more users join?',
    options: [
      'It grows, because every new peer also serves data to others',
      'It falls, because the central server has more clients to handle',
      'It stays fixed, set by the tracker’s bandwidth',
    ],
    answer: 0,
    correct: 'Correct. Every peer is both client and server, so capacity and resilience increase with the crowd — and there is no single point of failure.',
    wrong: 'Not quite. There is no central server carrying the load; even in hybrid P2P the tracker only helps with discovery, while peers transfer the data.',
  },
];

const BY_SLUG = new Map(QUIZZES.map((q) => [q.slug, q]));

export function quizFor(slug: string): Quiz | null {
  return BY_SLUG.get(slug) ?? null;
}
