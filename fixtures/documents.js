// Local-only sample documents. References and Portable Text match the Studio schemas.
import { site } from "../config/site.js";

const slug = (current) => ({ _type: "slug", current });
const ref = (_ref) => ({ _type: "reference", _ref });
const articleId = (value) => `article-${value}`;

const author = {
  _id: "author-prasad",
  _type: "author",
  slug: slug(site.authorSlug),
  name: site.author,
  bio: "Java Full Stack Developer exploring backend engineering, distributed systems and document-grounded AI applications.",
  extendedBio:
    "My work brings together Java, Spring Boot and the data systems behind web applications. My projects include an authentication system and DocMind AI, a document-grounded question-answering application.",
  githubUrl: site.githubUrl,
};

const categories = [
  [
    "distributed-systems",
    "Distributed Systems",
    "Events, ordering and reliability across service boundaries.",
  ],
  ["applied-ai", "Applied AI", "Retrieval, document processing and grounded answers."],
  ["databases", "Databases", "Query planning, indexes and practical data modeling."],
  ["backend-engineering", "Backend Engineering", "API contracts and the lifecycle of a request."],
].map(([id, name, description], order) => ({
  _type: "category",
  _id: `category-${id}`,
  slug: slug(id),
  name,
  description,
  order,
}));

const tags = [
  ["java", "Java"],
  ["spring-boot", "Spring Boot"],
  ["kafka", "Kafka"],
  ["rag", "RAG"],
  ["postgresql", "PostgreSQL"],
  ["sql", "SQL"],
  ["authentication", "Authentication"],
  ["redis", "Redis"],
  ["react", "React"],
  ["apis", "APIs"],
  ["observability", "Observability"],
].map(([id, name]) => ({ _type: "tag", _id: `tag-${id}`, slug: slug(id), name }));

const span = (text, ...marks) => ({ _type: "span", text, marks });

function block(style, content, markDefs = []) {
  const children = typeof content === "string" ? [span(content)] : content;
  return {
    _type: "block",
    style,
    markDefs,
    children: children.map((child, index) => ({ ...child, _key: `s${index}` })),
  };
}

const p = (text) => block("normal", text);
const h2 = (text) => block("h2", text);
const h3 = (text) => block("h3", text);
const h4 = (text) => block("h4", text);
const code = (language, filename, content) => ({ _type: "code", language, filename, code: content });
const callout = (tone, title, text) => ({ _type: "callout", tone, title, text });
const list = (text, listItem = "bullet", level = 1) => ({ ...p(text), listItem, level });

function linkedParagraph(prefix, label, annotation) {
  return block(
    "normal",
    [span(prefix), span(label, "source"), span(".")],
    [{ ...annotation, _key: "source" }],
  );
}

function article({
  slug: path,
  title,
  description,
  date,
  category,
  topics,
  body,
  cover,
  alt,
  ...other
}) {
  const timestamp = `${date}T09:00:00Z`;
  return {
    _id: articleId(path),
    _type: "article",
    slug: slug(path),
    title,
    description,
    publishedAt: timestamp,
    _createdAt: timestamp,
    _updatedAt: timestamp,
    author: ref(author._id),
    category: ref(`category-${category}`),
    tags: topics.map((topic) => ({ ...ref(`tag-${topic}`), _key: topic })),
    featured: false,
    ...(cover ? { coverImage: { _type: "image", localPath: cover }, coverImageAlt: alt } : {}),
    ...other,
    body: body.map((item, index) => ({ ...item, _key: `b${index + 1}` })),
  };
}

const outboxSlug = "reliable-kafka-events-with-the-transactional-outbox";
const indexSlug = "designing-postgresql-composite-indexes";

const articles = [
  article({
    slug: outboxSlug,
    title: "Reliable Kafka events with the transactional outbox",
    description:
      "How to keep a Spring service’s database writes and Kafka events in step, even when a worker stops between the two.",
    date: "2026-11-24",
    category: "distributed-systems",
    topics: ["java", "spring-boot", "kafka"],
    featured: true,
    lastContentUpdatedAt: "2026-11-25T13:30:00Z",
    _updatedAt: "2026-11-25T13:30:00Z",
    cover: "/art/events.webp",
    alt: "An engineering illustration of packets moving between connected processing nodes.",
    body: [
      p(
        "An order can be confirmed in PostgreSQL while the shipping service still has no idea it exists. A single request has promised to persist an order and tell another service about it. Once those promises cross a process boundary, even a clean Java method can leave the system in an awkward state.",
      ),
      h2("Where the handoff can fail"),
      p(
        "Consider a request that commits an order and then publishes OrderConfirmed to Kafka. If the process exits after the commit, the next worker has nothing durable to retry. Reversing the calls creates another problem. A consumer can receive a message for an order that its originating transaction later rolls back.",
      ),
      block(
        "blockquote",
        "After every durable step, ask what a replacement process would know if it had to start here.",
      ),
      p(
        "The transactional outbox gives the database a second row to commit alongside the order. This row describes the event that still needs delivery. A relay can find it hours later using only the database, the message payload and its normal publishing credentials.",
      ),
      h2("Write the order and its event together"),
      p(
        "Give every event a stable identifier, a type, an aggregate identifier and a payload. Capture values that describe the change at the time of the transaction. If the relay reads an order again tomorrow to construct today's message, the price or delivery address may already have changed.",
      ),
      code(
        "java",
        "OrderService.java",
        `@Transactional
public void confirm(UUID orderId) {
    var order = orders.findForUpdate(orderId);
    if (order.isConfirmed()) return;

    order.confirm();
    orders.save(order);
    outbox.save(OutboxEvent.orderConfirmed(
        UUID.randomUUID(), order.id(), order.version()
    ));
}`,
      ),
      p(
        "In this sketch both repositories use the same database and transaction manager. The row lock serializes changes to one order, and the guard makes a second confirmation harmless. The outbox entry carries the event identifier through every delivery attempt. Generating a new identifier on retry would defeat downstream duplicate detection.",
      ),
      h3("Pick a useful index"),
      p(
        "A small pending set can share a table with months of delivered events. Give the relay an index on the subset it visits. Order by a timestamp and an identifier so records with the same timestamp have a stable tie breaker. Keep a separate retention policy for delivered rows.",
      ),
      code(
        "sql",
        "outbox.sql",
        `CREATE INDEX outbox_waiting_idx
ON outbox_event (created_at, event_id)
WHERE delivered_at IS NULL;

SELECT event_id, aggregate_id, payload
FROM outbox_event
WHERE delivered_at IS NULL
ORDER BY created_at, event_id
LIMIT 50;`,
      ),
      linkedParagraph(
        "For the column-order trade-offs, see ",
        "Designing PostgreSQL composite indexes",
        {
          _type: "internalLink",
          reference: ref(articleId(indexSlug)),
        },
      ),
      h2("Design the relay for a restart"),
      p(
        "Start with one relay if the expected volume allows it. It selects a small batch, publishes each record using the aggregate identifier as the Kafka key, waits for the broker acknowledgement and marks the acknowledged record delivered. If several workers share a queue, add a claim with an expiry and define how to recover abandoned claims.",
      ),
      {
        _type: "technicalImage",
        localPath: "/art/events.webp",
        alt: "Packets follow a sequence of connected processing nodes.",
        caption: "Each handoff needs an acknowledgement and a recovery rule.",
      },
      h3("Trace the ambiguous acknowledgement"),
      p([
        span(
          "Suppose Kafka accepts a message and the relay exits before marking the row delivered. On restart the row still looks ",
        ),
        span("pending", "em"),
        span(
          ". Resending it is the right choice, but a consumer can now see two records with the same event identifier. Even an idempotent producer leaves work to do at this boundary.",
        ),
      ]),
      {
        _type: "articleTable",
        caption: "Recovery at three boundaries",
        columns: ["Last completed step", "Durable evidence", "Recovery"],
        rows: [
          ["Order transaction rolled back", "Neither row exists", "Caller can retry"],
          ["Order transaction committed", "A pending event exists", "Relay publishes it"],
          ["Kafka acknowledged the record", "Row may still be pending", "Consumer deduplicates"],
        ].map(([step, evidence, recovery], i) => ({
          _type: "tableRow",
          _key: `r${i}`,
          cells: [step, evidence, recovery],
        })),
      },
      h4("Give the consumer a receipt"),
      p(
        "One approach is a unique constraint on the pair of consumer name and event identifier. Insert the receipt and apply the domain change in one local transaction. Only the transaction that inserts a new receipt applies the change. A transaction that rolls back takes the receipt with it, which leaves the event eligible for another attempt.",
      ),
      callout(
        "warning",
        "External effects need their own boundary",
        "Sending an email or calling a payment provider takes place outside a local database transaction. Use the provider’s idempotency mechanism or a separate durable delivery record.",
      ),
      h3("Define the order you promise"),
      p(
        "Kafka preserves record order within a partition. Keying messages by order identifier routes related messages together under a stable partitioning scheme. Concurrent relays can still submit later changes first. If consumers require strict per-order sequence, persist an aggregate version and serialize publishing for each aggregate or handle gaps explicitly.",
      ),
      { _type: "separator" },
      h2("Exercise the failure windows"),
      list("Pause the relay, confirm an order and check that both rows commit.", "number"),
      list("Restart the relay and check that the pending event reaches the consumer.", "number"),
      list("Deliver the same event twice and check that the business change occurs once.", "number"),
      list("Inspect two observations for each run.", "number"),
      list("The age of the oldest unacknowledged event.", "bullet", 2),
      list("The number of distinct business actions for a single event identifier.", "bullet", 2),
      p([
        span("Track "),
        span("oldest pending age", "strong"),
        span(
          " alongside queue depth. One stuck record can be important even when there are few pending rows. A long queue can also drain quickly after a planned pause. Keep the event identifier in structured logs so an operator can connect the original transaction, delivery attempt and consumer receipt.",
        ),
      ]),
      callout(
        "tip",
        "Make the restart routine",
        "Record the expected database and consumer states for each failure window. Those expectations make a small integration test much more informative than a successful delivery alone.",
      ),
      linkedParagraph(
        "For broker-level guarantees and the boundary with external systems, read ",
        "Apache Kafka’s delivery semantics",
        {
          _type: "link",
          href: "https://kafka.apache.org/41/design/design/",
        },
      ),
    ],
  }),
  article({
    slug: "chunking-documents-for-retrieval",
    title: "Chunking documents for better retrieval",
    description:
      "A practical approach to splitting technical documents while preserving the context a grounded answer needs.",
    date: "2026-11-17",
    category: "applied-ai",
    topics: ["rag", "postgresql"],
    featured: true,
    cover: "/art/retrieval.webp",
    alt: "Layered document sheets split into smaller retrieval units.",
    body: [
      p(
        "A paragraph that gives a timeout value can look ideal in a search result. If the preceding heading names the component and the footnote narrows the version range, quoting the paragraph alone can still produce a wrong answer.",
      ),
      h2("Keep the document structure"),
      p(
        "Start with structural blocks such as headings, paragraphs, tables and code listings. Keep a heading path with each block. When blocks share a heading, combine them up to a size limit measured with the embedding model’s tokenizer. Retain the original source spans separately so citations can point back to the PDF.",
      ),
      h3("Preserve awkward boundaries"),
      p(
        "A two-page table is usually one logical unit. Repeat the header when splitting its body, then track which original page each row came from. A line-oriented split of a code listing can also lose a method signature. Include the signature as context if the body needs several chunks.",
      ),
      callout(
        "info",
        "Source coordinates are data",
        "Persist document version, page number and source block identifiers with each chunk. These fields can survive a change to the retrieval prompt.",
      ),
      h2("Use questions to evaluate a split"),
      p(
        "Collect questions whose answers depend on definitions, exception clauses and small table cells. Record a supporting passage for each. Compare which versions of the chunks return that passage near the top of search results, and inspect repeated passages before raising the overlap.",
      ),
      block("normal", [
        span("Treat "),
        span("chunk size", "code"),
        span(
          " as an experimental setting. If a larger chunk improves one query, inspect the context it recovered. Preserving a missing heading may solve the same problem with fewer tokens.",
        ),
      ]),
    ],
  }),
  article({
    slug: indexSlug,
    title: "Designing PostgreSQL composite indexes",
    description:
      "Use a real query’s predicates and ordering to choose columns for a multicolumn B-tree index.",
    date: "2026-11-10",
    category: "databases",
    topics: ["postgresql", "sql"],
    featured: true,
    cover: "/art/index.webp",
    alt: "A geometric branching index arranged in layers.",
    body: [
      p(
        "Imagine a support dashboard that shows one customer’s recent tickets. A global timestamp index can deliver them in chronological order, but the database may pass many other customers’ tickets along the way.",
      ),
      h2("Write the query before the index"),
      code(
        "sql",
        "recent_tickets.sql",
        `SELECT id, created_at, subject
FROM ticket
WHERE customer_id = $1
ORDER BY created_at DESC, id DESC
LIMIT 30;

CREATE INDEX ticket_customer_recent_idx
ON ticket (customer_id, created_at DESC, id DESC);`,
      ),
      p(
        "The equality predicate on customer_id restricts the search to a contiguous part of this B-tree. The remaining keys order tickets within that customer. The identifier also gives tickets created in the same instant a consistent order.",
      ),
      h2("Look for the work that disappeared"),
      p(
        "Compare plans with representative customer identifiers. Check whether a sort remains, how many rows the executor visits and how many buffers it touches. A very large customer can behave differently from one with a handful of tickets. Index maintenance also adds work to writes, so keep a clear owner for the query the index supports.",
      ),
      linkedParagraph(
        "The planner can also use skip scans in appropriate cases. See ",
        "PostgreSQL’s guide to multicolumn indexes",
        {
          _type: "link",
          href: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
        },
      ),
    ],
  }),
  article({
    slug: "idempotent-api-requests",
    title: "Making retries safe at the API boundary",
    description:
      "Define how repeated requests share an outcome when the client loses the first response.",
    date: "2026-11-03",
    category: "backend-engineering",
    topics: ["apis", "spring-boot", "postgresql"],
    body: [
      p(
        "An application can create a resource successfully even when its response times out. A client that repeats the request needs a way to distinguish a retry from a second intentional action.",
      ),
      h2("Define the identity of a retry"),
      p(
        "Let the client send a fresh idempotency key for each intended action. Scope the key to the authenticated caller and operation. Persist a fingerprint of the relevant request fields so a reused key with different input receives a clear conflict response.",
      ),
      h2("Store one outcome"),
      p(
        "For work completed entirely in one database, reserve the key, write the business result and record its resource identifier in the same transaction. A unique constraint arbitrates overlapping attempts. Document the retention period because callers can rely on replay only while that record exists.",
      ),
    ],
  }),
  article({
    slug: "hybrid-search-with-rank-fusion",
    title: "Combining lexical and vector results",
    description: "Merge two retrieval strategies without assuming their raw scores share a scale.",
    date: "2026-10-27",
    category: "applied-ai",
    topics: ["rag", "postgresql", "sql"],
    body: [
      p(
        "A user searching for a method name may need an exact string match. Someone describing the same behavior in different words may benefit from a semantic match. The two result sets often overlap only partially.",
      ),
      h2("Combine ranks by document identity"),
      p(
        "Retrieve a small candidate list from each source. Deduplicate on a stable chunk identifier, then sum a reciprocal-rank contribution from each list where the chunk appears. A chunk that ranks well on both lists receives evidence from both paths.",
      ),
      h2("Read the misses"),
      p(
        "Keep identifier-heavy questions separate from paraphrases in your evaluation set. Inspect where the expected passage first appears in each list. If neither list retrieves it, changing the fusion constant cannot bring it into the final context.",
      ),
    ],
  }),
  article({
    slug: "kafka-consumer-checkpoints",
    title: "Choosing a Kafka consumer checkpoint",
    description: "Reason about offsets, work completion and a consumer group rebalance.",
    date: "2026-10-20",
    category: "distributed-systems",
    topics: ["kafka", "java"],
    body: [
      p(
        "A committed offset identifies where a consumer group should resume in a partition. Moving it forward represents a promise that earlier work is safe to skip after a restart.",
      ),
      h2("Track the contiguous completed prefix"),
      p(
        "Concurrent workers can finish later offsets first. If offset 21 finishes while 20 is still in progress, committing 22 could leave 20 behind after reassignment. Advance a partition’s checkpoint only through a contiguous prefix of completed work.",
      ),
      h2("Plan for revocation"),
      p(
        "Keep ownership and checkpoints per partition. When a partition is revoked, stop accepting new work for it and decide how outstanding tasks are cancelled or drained. Consumers should tolerate a repeated record if completion and checkpointing fall on opposite sides of a failure.",
      ),
    ],
  }),
  article({
    slug: "refresh-token-rotation-with-concurrent-tabs",
    title: "A refresh-token rotation race between tabs",
    description:
      "Keep session rotation consistent when two browser tabs request a replacement at the same time.",
    date: "2026-10-13",
    category: "backend-engineering",
    topics: ["authentication", "spring-boot", "redis"],
    body: [
      p(
        "Two quiet browser tabs can become active together. When each notices an expired access token, both may ask the session service for a replacement using the same refresh credential.",
      ),
      h2("Serialize the state change"),
      p(
        "The server needs a single atomic transition from the current refresh credential to its successor. Keep the family identifier, current credential fingerprint and expiry together. Issue replacement credentials only after the matching transition succeeds.",
      ),
      h2("Give the UI a recovery path"),
      p(
        "Coordinate refresh attempts within the browser when possible and document how a rejected attempt is surfaced. Exercise concurrent refresh, sign-out and ordinary expiry. Store diagnostic event identifiers and outcomes in logs while keeping the credentials themselves out of traces.",
      ),
    ],
  }),
  article({
    slug: "reading-postgresql-query-plans",
    title: "Reading a PostgreSQL plan from the leaves",
    description: "Find where a row estimate, repeated loop or sort adds work to a read query.",
    date: "2026-10-06",
    category: "databases",
    topics: ["postgresql", "sql", "observability"],
    body: [
      p(
        "The most expensive-looking line in a plan is often a parent node that includes work from its children. Start with the leaf that accesses a table or index and trace what it hands to the next node.",
      ),
      h2("Check estimates against execution"),
      code(
        "sql",
        "inspect_read.sql",
        `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM ticket
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 30;`,
      ),
      p(
        "EXPLAIN ANALYZE executes the statement. Choose a safe read query and a representative environment. Compare estimated rows with actual rows per loop, then consider the loop count. A modest mismatch on an inner scan can multiply into substantial work.",
      ),
    ],
  }),
  article({
    slug: "streaming-a-grounded-answer",
    title: "Streaming an answer with source citations",
    description: "Separate incremental answer text from the final, durable conversation turn.",
    date: "2026-09-29",
    category: "applied-ai",
    topics: ["rag", "react", "apis"],
    body: [
      p(
        "A streaming answer has two clocks. The interface wants each piece of text as it arrives, while the conversation history needs a coherent record with its sources.",
      ),
      h2("Persist the turn identity first"),
      p(
        "Allocate a turn identifier before streaming. Send text increments in order and keep citation identifiers separate from their display labels. A final event can identify the stored answer version and the source passages that belong to it.",
      ),
      h2("Distinguish completion from disconnection"),
      p(
        "If a connection closes early, reload the turn state by its identifier. The stored state can indicate whether generation finished, failed or is still running. This keeps a partially rendered paragraph from being mistaken for a complete answer.",
      ),
    ],
  }),
  article({
    slug: "a-cursor-for-paginated-queries",
    title: "What belongs in a pagination cursor?",
    description: "Use the complete sort position to continue a query across tied timestamps.",
    date: "2026-09-22",
    category: "databases",
    topics: ["postgresql", "sql", "apis"],
    body: [
      p(
        "If several records share a timestamp, a cursor that stores only time loses information. The next request can revisit or skip a record on the boundary.",
      ),
      h2("Match the cursor to the ordering"),
      code(
        "sql",
        "cursor_page.sql",
        `SELECT id, created_at
FROM ticket
WHERE customer_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT 30;`,
      ),
      p(
        "Use a unique, stable tie breaker and non-null sort keys. Bind the cursor to the filter context, and apply ordinary access controls on every request. A position identifies the next slice of the current data. A frozen snapshot across several requests requires separate support.",
      ),
    ],
  }),
  article({
    slug: "preserving-page-citations-through-ocr",
    title: "Preserving page citations through OCR",
    description: "Track provenance from a scanned page to the passage shown beside an answer.",
    date: "2026-09-15",
    category: "applied-ai",
    topics: ["rag", "java"],
    body: [
      p(
        "A scan can have printed page numbers that disagree with a PDF viewer’s page counter. A citation that stores just the number may send the reader to the wrong place.",
      ),
      h2("Keep physical and printed page identities"),
      p(
        "Persist the document version and zero-based physical page index as stable coordinates. Store a human-facing label separately when it is available. Attach OCR blocks to those coordinates before text normalization or chunking changes the offsets.",
      ),
      h2("Test the return journey"),
      p(
        "Follow a selected answer passage back to its original page. For a passage spanning two pages, retain both anchors. Include a scanned table and a document with a roman-numbered preface in the evaluation set.",
      ),
    ],
  }),
  article({
    slug: "session-lifetimes-in-redis",
    title: "Aligning session lifetimes in Redis",
    description: "Give idle expiry and absolute session expiry distinct jobs.",
    date: "2026-09-08",
    category: "backend-engineering",
    topics: ["authentication", "redis", "java"],
    body: [
      p(
        "A sliding idle timeout can keep an active session available. Many applications also need a fixed upper bound measured from the original sign-in.",
      ),
      h2("Calculate both deadlines"),
      p(
        "Store the absolute expiry alongside session state. When recording activity, compute the next logical expiry as the earlier of the idle deadline and the absolute deadline. A refresh at the end of the session then inherits the remaining lifetime.",
      ),
      h2("Check the boundary"),
      p(
        "Use a controllable clock to test just before and just after each deadline. Expired or missing state should lead to an ordinary reauthentication path. Keep timestamp precision consistent when crossing between Java durations, stored timestamps and Redis expiry commands.",
      ),
    ],
  }),
  article({
    slug: "graceful-shutdown-for-document-workers",
    title: "Graceful shutdown for document workers",
    description:
      "Let a document-processing job survive a worker replacement halfway through extraction.",
    date: "2026-09-01",
    category: "distributed-systems",
    topics: ["java", "spring-boot", "rag"],
    body: [
      p(
        "Parsing and embedding a large document can outlast an application shutdown window. A durable worker needs a useful place for its replacement to resume.",
      ),
      h2("Choose a visible boundary"),
      p(
        "Store output under a document version and stage identifier. Finish a bounded batch, persist its outputs, then advance a checkpoint. If a worker exits between those operations, its successor can recognize already-written outputs by their deterministic identities.",
      ),
      h2("Stop accepting new work"),
      p(
        "On shutdown, stop claiming jobs and let active batches reach a checkpoint while time permits. If work uses expiring leases, prevent the previous owner from overwriting progress after another worker has taken ownership.",
      ),
    ],
  }),
  article({
    slug: "changing-an-event-contract",
    title: "Changing an event contract in small steps",
    description: "Plan a schema change that producers and consumers can adopt on different schedules.",
    date: "2026-08-25",
    category: "distributed-systems",
    topics: ["kafka", "java", "apis"],
    body: [
      p(
        "A producer deployment happens once. Its events may be read by several independently deployed consumers and replayed months later.",
      ),
      h2("Exercise both directions"),
      p(
        "For an added field, decide what an older consumer does with an unknown value and what a newer consumer does when the field is absent. Test each combination against saved examples before changing the producer. Compatibility rules vary with the chosen serialization format.",
      ),
      h2("Keep meaning stable"),
      p(
        "A numeric field that changes from cents to whole currency units can pass a type check and still corrupt an interpretation. Give the new representation its own name and document the transition for readers of archived events.",
      ),
    ],
  }),
];

const hiddenSamples = [
  article({
    _id: "drafts.unpublished-editorial-example",
    slug: "unpublished-editorial-example",
    title: "Unpublished editorial example",
    description: "Draft visibility test.",
    date: "2026-08-01",
    category: "backend-engineering",
    topics: ["java"],
    body: [p("A local draft reserved for publication visibility tests.")],
  }),
  article({
    slug: "future-editorial-example",
    title: "Future editorial example",
    description: "Scheduled visibility test.",
    date: "2099-01-01",
    _createdAt: "2026-11-30T09:00:00Z",
    _updatedAt: "2026-11-30T09:00:00Z",
    category: "backend-engineering",
    topics: ["java"],
    body: [p("A future-dated local document reserved for freshness tests.")],
  }),
];

const referenceDocuments = [author, ...categories, ...tags].map((document) => ({
  _createdAt: "2026-08-01T09:00:00Z",
  _updatedAt: "2026-08-01T09:00:00Z",
  ...document,
}));

export const documents = [...referenceDocuments, ...articles, ...hiddenSamples];
