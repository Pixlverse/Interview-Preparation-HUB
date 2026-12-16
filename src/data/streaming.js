// Streaming, Kafka & Event-Driven Systems — topics ordered basic -> intermediate -> advanced.
// Angled at the IKEA "System Engineer (Cloud, Data & IoT)" role: sensor, BMS, occupancy and energy data.
// See CONTENT_GUIDE.md for the topic format.

export default {
  id: 'streaming',
  title: 'Streaming, Kafka & Event-Driven Systems',
  icon: '🌊',
  section: 'ikea',
  description: 'From "what is an event?" to Kafka internals, delivery guarantees, schemas, CDC, cloud equivalents (Pub/Sub, Event Hubs, Kinesis) and event-driven patterns — all with smart-building sensor data as the running example.',
  definitionTitle: 'What is event streaming?',
  definition: `An **event** is a small record that says "something happened" — for example *"sensor T-104 in building 12 measured 22.4 °C at 10:15:03"*. A **stream** is an endless, ordered flow of such events. **Event streaming** means capturing these events the moment they happen, storing them durably, and letting many programs react to them in (near) real time instead of waiting for a nightly batch job.

**Apache Kafka** is the most common event-streaming platform. Think of it as a giant, replicated, **append-only log**: producers write events to the end, consumers read them at their own pace, and events stay there for a configured time so they can be re-read. Cloud services do the same job: **Google Cloud Pub/Sub**, **Azure Event Hubs** (which even speaks the Kafka protocol) and **AWS Kinesis** / **Amazon MSK** (managed Kafka).

**Event-driven systems** are applications built around these events: a BMS alarm event creates a work order in Planon, an "occupancy changed" event updates a dashboard and adjusts the ventilation — without the services calling each other directly.

**One-line answer:** "Event streaming is continuously capturing events like sensor readings into a durable, ordered log such as Kafka, so many independent consumers can process them in real time and replay them later."`,
  topics: [
    {
      id: 'events-and-streams',
      title: 'What Is an Event and a Stream?',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'An event is an immutable fact ("this happened at this time"); a stream is an unbounded, ordered sequence of events.',
      what: `An **event** is a record of a fact that **already happened**. It usually has:
- a **key** (what it is about, e.g. \`device_id = "T-104"\`),
- a **value** (the details, e.g. \`{ "metric": "temperature", "value": 22.4 }\`),
- a **timestamp** (when it happened).

Events are **immutable** — you never edit "the sensor said 22.4 °C at 10:15". If a reading was wrong, you send a **new** correcting event.

A **stream** is an **unbounded** (never-ending) sequence of events in order. Your MongoDB \`readings\` collection is a *snapshot* of data at rest; a stream is data *in motion* — new rows keep arriving forever.

**Batch vs streaming:**
- **Batch** = collect data, then process a big chunk at once (e.g. a nightly job that computes yesterday's energy use).
- **Streaming** = process each event (or a small group) within seconds of it arriving (e.g. raise an alarm when CO₂ goes above 1000 ppm *now*).

#### Deeper version
Useful vocabulary interviewers expect:
- **Event time** = when it happened at the sensor. **Processing time** = when your code sees it. They differ because of network delays, gateways buffering offline data, etc. Correct analytics use event time.
- **Late / out-of-order events**: an IoT gateway that was offline for 2 hours uploads old readings. Stream processors handle this with **watermarks** ("I accept data up to 10 minutes late").
- **Bounded vs unbounded** data: a file is bounded; a sensor feed is unbounded. Batch is just streaming over a bounded set — engines like Spark and Flink use one API for both.
- **Event vs command vs query**: an *event* says "TemperatureMeasured" (past tense, fact, many listeners); a *command* says "SetSetpoint" (imperative, one handler, may be rejected); a *query* asks for data.
- **Stream–table duality**: a table is the latest value per key of a stream; a stream is the change log of a table. Kafka compacted topics and CDC are built on this idea.`,
      why: `Buildings produce data continuously — temperature, CO₂, occupancy, energy meters every few seconds. If you only process it once a night:
- alarms (a freezer failing, a pump overheating) are noticed hours late,
- dashboards are stale,
- every system that needs the data has to poll a database.

Streaming lets you react within seconds, feed many consumers (dashboards, the data lake, ML models, Planon work orders) from one source, and **replay** history when you fix a bug or add a new consumer.`,
      analogy: `A **stream** is like a CCTV recording, not a photo. A database table is a photo of the building right now. The stream is the full recording: you can watch it live, or rewind and watch what happened at 3 a.m. Each frame (event) is fixed once recorded — you cannot edit a frame, only record new ones.`,
      code: [
        {
          title: 'A sensor reading event (JSON)',
          lang: 'json',
          code: `{
  "event_id": "8f1c2a4e-6d0b-4c1e-9a77-2b3f0c9d1e55",
  "event_type": "SensorReadingRecorded",
  "site_id": "IN-BLR-01",
  "building_id": "B12",
  "device_id": "T-104",
  "metric": "temperature_c",
  "value": 22.4,
  "event_time": "2026-03-04T10:15:03Z",
  "schema_version": 1
}`,
        },
        {
          title: 'Batch vs streaming in plain Python',
          lang: 'python',
          code: `import random
import time

def sensor_feed(n):
    """Simulates an unbounded stream (we stop after n so the demo ends)."""
    for i in range(n):
        yield {"device_id": "T-104", "value": round(random.uniform(20, 30), 1), "seq": i}
        time.sleep(0.01)

# BATCH: wait for all data, then compute once
batch = list(sensor_feed(5))
print("batch avg:", round(sum(r["value"] for r in batch) / len(batch), 2))

# STREAMING: react to every event as it arrives
for reading in sensor_feed(5):
    if reading["value"] > 28:
        print("ALERT: too hot", reading)
    else:
        print("ok", reading["seq"], reading["value"])`,
        },
      ],
      output: `The JSON event is a self-contained fact: it says *which* device, *where*, *what* metric, *what value* and *when* (event time). It carries an \`event_id\` so consumers can detect duplicates, and a \`schema_version\` so the format can evolve.

In the Python demo, the **batch** part waits until all 5 readings exist and prints one average. The **streaming** part handles each reading the moment it is produced and prints \`ok\` or \`ALERT\` immediately — that is the whole difference: latency per event instead of latency per batch.`,
      questions: [
        {
          q: 'What is an event?',
          a: 'An immutable record of something that happened, usually with a key, a value and a timestamp — for example "sensor T-104 measured 22.4 °C at 10:15".',
        },
        {
          q: 'What is the difference between batch and stream processing?',
          a: 'Batch processes a bounded chunk of data at intervals (e.g. nightly); streaming processes unbounded data continuously, event by event or in micro-batches, with seconds of latency.',
        },
        {
          q: 'What is the difference between event time and processing time?',
          a: 'Event time is when the reading happened at the sensor; processing time is when our system handled it. They differ because of network delays and offline gateways, so windows and aggregations should use event time.',
        },
        {
          q: 'Event vs command — what is the difference?',
          a: 'An event is a past-tense fact (`AlarmRaised`) that any number of services may react to. A command is a request (`CreateWorkOrder`) aimed at one handler that may reject it.',
        },
      ],
      spoken: `"An event is an immutable fact — something that already happened, like a temperature sensor reporting 22.4 degrees at a certain time. It typically has a key, a value and a timestamp. A stream is the never-ending, ordered sequence of those events. Compared to batch, where I'd process yesterday's data at night, streaming processes each reading within seconds, so we can raise alarms, update dashboards and feed the data lake in near real time. One thing I'm careful about with sensor data is event time versus processing time, because gateways can send old readings late."`,
      mistakes: [
        'Calling everything an "event". `SetSetpoint` is a command, not an event — events are past tense and cannot be rejected.',
        'Using processing time for analytics. A gateway that reconnects after an outage would put two hours of readings into the wrong window.',
        'Updating or deleting events in place. Events are immutable; corrections are new events.',
        'Follow-up trap: "Is streaming always better than batch?" No. Streaming costs more to run and operate. Monthly ESG/energy reports are fine as batch; use streaming where latency matters (alarms, live occupancy).',
      ],
      takeaway: 'Events are immutable facts with a timestamp; a stream is the never-ending ordered flow of them — process by event time, not arrival time.',
    },
    {
      id: 'queue-vs-log-vs-pubsub',
      title: 'Message Queue vs Log-Based Broker vs Pub/Sub',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Queues delete a message once one worker handles it; a log (Kafka) keeps messages so many consumers can read and replay; pub/sub fans one message out to every subscriber.',
      what: `A **message broker** is a middleman server that receives messages from senders (**producers**) and hands them to receivers (**consumers**), so they don't have to talk directly. There are three main styles:

**1. Message queue** (RabbitMQ, AWS SQS, Azure Service Bus queues)
- A message goes to **one** consumer. Once it is processed and **acknowledged**, it is **deleted**.
- Great for spreading jobs over workers ("generate this PDF report").

**2. Pub/Sub — publish/subscribe** (Google Pub/Sub, SNS, MQTT topics, RabbitMQ fanout)
- A publisher sends to a **topic**; **every subscription** gets its own copy.
- Within one subscription, messages are still shared among workers like a queue.

**3. Log-based broker** (Apache Kafka, Azure Event Hubs, AWS Kinesis)
- Messages are **appended to a log** and **kept** for a retention period (e.g. 7 days) even after being read.
- Each consumer just remembers a **position** (offset) in the log. Many independent consumers can read the same data, and anyone can **rewind and replay**.

#### Deeper version
Key trade-offs:
| | Queue | Log (Kafka) |
| --- | --- | --- |
| After read | deleted | kept until retention |
| Replay | no | yes (reset offset) |
| Ordering | per queue, weakens with many workers | strict **per partition** |
| Per-message ack | yes (ack/nack/redeliver one message) | no — consumer commits an offset ("everything before X is done") |
| Parallelism | add workers freely | limited by **number of partitions** |
| Routing | rich (RabbitMQ exchanges, filters) | by topic and key only |
| Slow single message | others carry on | blocks its partition (head-of-line blocking) |

Google **Pub/Sub** sits in between: it is pub/sub with per-message ack (queue-like) but also keeps messages and can **seek** to a timestamp to replay.

Note: Kafka 4.x adds **share groups** ("Queues for Kafka", KIP-932) for queue-style per-message ack. It was early access in 4.0 and is maturing in later releases — check the current release notes before relying on it.`,
      why: `Choosing the wrong style causes real pain:
- Using a **queue** for sensor data means once the dashboard reads a reading, the data lake can't — and you can't replay after a bug.
- Using **Kafka** for "send this one email" jobs means you have to build per-message retry yourself, and one slow job blocks a partition.

In the IKEA platform: sensor telemetry and BMS events → **log** (many consumers, replay, ordering per device). Work-order creation jobs → a **queue** or an idempotent Kafka consumer with a dead-letter topic.`,
      analogy: `- **Queue** = a ticket counter: each customer (message) is served by exactly one clerk, then leaves.
- **Pub/Sub** = a newsletter: every subscriber gets a copy.
- **Log** = a newspaper archive: every edition is kept on the shelf. Each reader keeps a bookmark and can go back to any old edition.`,
      code: [
        {
          title: 'Queue vs log semantics in plain Python',
          lang: 'python',
          code: `from collections import deque

# --- QUEUE: a message is removed once consumed ---
queue = deque(["reading-1", "reading-2", "reading-3"])
worker_a = queue.popleft()          # worker A takes reading-1
worker_b = queue.popleft()          # worker B takes reading-2
print("queue left:", list(queue))   # only reading-3 remains

# --- LOG: messages stay; each consumer keeps its own offset ---
log = ["reading-1", "reading-2", "reading-3"]
offsets = {"dashboard": 0, "datalake": 0}

def poll(consumer, max_records=2):
    start = offsets[consumer]
    batch = log[start:start + max_records]
    offsets[consumer] += len(batch)   # "commit" the new position
    return batch

print("dashboard:", poll("dashboard"))   # reading-1, reading-2
print("datalake :", poll("datalake", 3)) # all three - independent of dashboard
offsets["dashboard"] = 0                 # replay: rewind the bookmark
print("dashboard replay:", poll("dashboard", 3))
print("log still has:", log)`,
        },
      ],
      output: `With the **queue**, after two workers take a message each, only \`reading-3\` is left — the others are gone for good.

With the **log**, the dashboard reads two readings and the data lake reads all three **independently** — reading does not remove anything. Resetting the dashboard's offset to 0 replays everything, and the log still contains all three messages at the end. That is exactly how Kafka consumer groups and offsets work.`,
      questions: [
        {
          q: 'When would you choose Kafka over RabbitMQ/SQS?',
          a: 'When many independent consumers need the same data, when I need replay, strict per-key ordering and high throughput — e.g. sensor telemetry. I choose a queue for task distribution with per-message retries and rich routing, like "send this notification".',
        },
        {
          q: 'Does Kafka delete a message after it is consumed?',
          a: 'No. Messages are deleted only by retention (time or size) or replaced by compaction. Consuming just moves the consumer group\'s offset.',
        },
        {
          q: 'Where does Google Pub/Sub fit?',
          a: 'It is a managed pub/sub service: topics with subscriptions, each subscription gets every message, and messages are acked one by one. It retains messages and supports seek/replay, but it hides partitions from you — ordering is per ordering key when enabled.',
        },
        {
          q: 'What is head-of-line blocking in Kafka?',
          a: 'A consumer processes a partition in order, so one slow or failing message stops all later messages in that partition until it is handled or skipped (e.g. moved to a dead-letter topic).',
        },
      ],
      spoken: `"There are three styles. A message queue, like SQS or RabbitMQ, gives each message to one worker and deletes it after the ack — great for distributing jobs. Pub/sub fans a message out so every subscription gets a copy. A log-based broker like Kafka appends messages to a durable log and keeps them for a retention period; each consumer group just tracks its offset, so many systems can read the same data and replay it. For building sensor data I'd pick a log, because the dashboard, the data lake and alerting all need the same readings, ordered per device, and I want replay."`,
      mistakes: [
        'Saying "Kafka is a queue". It is a distributed log; queue-like behaviour comes from consumer groups sharing partitions.',
        'Expecting to scale Kafka consumers beyond the number of partitions — extra consumers in a group sit idle.',
        'Using Kafka for long-running per-message jobs without thinking about head-of-line blocking and retries.',
        'Follow-up trap: "Can RabbitMQ replay?" Classic queues cannot; RabbitMQ Streams (since 3.9) add a log-like, replayable structure. Mention it only if you are sure of the context.',
      ],
      takeaway: 'Queue = one consumer then gone; pub/sub = copy per subscriber; log = kept and replayable, each reader with its own bookmark.',
    },
    {
      id: 'kafka-architecture',
      title: 'Kafka Core: Brokers, Cluster, Topics, Partitions',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A Kafka cluster is a group of broker servers; data lives in topics, which are split into partitions — ordered, append-only logs spread across brokers.',
      what: `The building blocks:
- **Broker** = one Kafka server. It stores data on disk and serves reads/writes.
- **Cluster** = several brokers working together (e.g. 3 or more) so the system survives a server failure.
- **Topic** = a named stream of related events, like \`building.sensor.readings\`. Think of it as a **MongoDB collection you can only append to**.
- **Partition** = a topic is split into N partitions. Each partition is an **ordered, append-only log** stored on one broker (plus copies on others). Partitions let a topic be **bigger and faster than one machine**.
- **Record** (message) = key + value + timestamp + optional headers.
- **Producer** = a client that writes records. **Consumer** = a client that reads them.

Every record in a partition gets a number called its **offset** (0, 1, 2, …). Order is guaranteed **only inside one partition**, not across the whole topic.

#### Deeper version
- Partitions are the unit of **parallelism** (one consumer per partition per group), **ordering** and **replication**.
- Each partition has one **leader** broker that handles all writes (and by default reads) and **follower** replicas that copy it.
- Clients first fetch **metadata** (which broker leads which partition) from any broker (the **bootstrap servers**), then talk directly to the leaders. That is why \`bootstrap.servers\` only needs a few brokers, not all.
- Kafka is fast because it writes sequentially to disk, relies on the OS **page cache**, batches records, and uses **zero-copy** (\`sendfile\`) to send data from disk to network.
- The **controller** manages cluster metadata (leaders, topic configs). In modern Kafka this is done by **KRaft** controllers; older versions used ZooKeeper.
- You can **increase** partitions later but never decrease them — and increasing changes which partition a key maps to.`,
      why: `A single server can only handle so much disk, network and CPU. Splitting a topic into partitions spread over brokers gives:
- **Scale** — writes and reads are spread across machines.
- **Parallel consumers** — 12 partitions can be read by up to 12 consumers in a group at once.
- **Fault tolerance** — each partition is copied to other brokers.

For thousands of building sensors, this is what lets one topic absorb all readings while keeping each device's readings in order.`,
      analogy: `A **topic** is a big ledger book titled "Sensor readings". It's too big for one desk, so it's split into **volumes (partitions)** placed on different desks (**brokers**). Each volume has numbered lines (**offsets**). Within a volume the lines are strictly in order; across volumes there is no global order. Each volume also has photocopies (**replicas**) on other desks in case one desk catches fire.`,
      code: [
        {
          title: 'Create and inspect a topic (Kafka CLI)',
          lang: 'bash',
          code: `# Create a topic with 12 partitions, each copied to 3 brokers
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --create --topic building.sensor.readings \\
  --partitions 12 --replication-factor 3 \\
  --config retention.ms=604800000      # keep 7 days

# See which broker leads each partition and the in-sync replicas
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --describe --topic building.sensor.readings

# Write a few test records with a key (key:value)
kafka-console-producer.sh --bootstrap-server localhost:9092 \\
  --topic building.sensor.readings \\
  --property parse.key=true --property key.separator=:
# > T-104:{"metric":"temperature_c","value":22.4}

# Read from the beginning, printing keys, partitions and offsets
kafka-console-consumer.sh --bootstrap-server localhost:9092 \\
  --topic building.sensor.readings --from-beginning \\
  --property print.key=true --property print.partition=true --property print.offset=true`,
        },
        {
          title: 'Local single-node Kafka (KRaft) with Docker Compose',
          lang: 'yaml',
          code: `services:
  kafka:
    image: apache/kafka:latest   # official image, runs in KRaft mode (no ZooKeeper)
    ports:
      - "9092:9092"
    # With no extra settings the image starts a single combined broker+controller
    # that listens on localhost:9092 - fine for local development only.`,
        },
      ],
      output: `The \`--create\` command makes a topic with 12 partitions, each with 3 copies on different brokers, keeping data 7 days (604,800,000 ms).

\`--describe\` prints one line per partition, e.g. \`Partition: 0 Leader: 2 Replicas: 2,3,1 Isr: 2,3,1\` — broker 2 is the leader, brokers 3 and 1 are followers, and all three are in sync.

The console consumer prints lines like \`Partition:7 Offset:0 T-104 {"metric":...}\`. Run the producer with the same key again and the record lands in the **same partition** at the next offset.`,
      questions: [
        {
          q: 'What is a partition and why does Kafka have them?',
          a: 'A partition is an ordered, append-only log that holds part of a topic. Partitions spread a topic across brokers for scale, allow parallel consumers, and are the unit of replication and ordering.',
        },
        {
          q: 'Does Kafka guarantee ordering across a topic?',
          a: 'No — only within a partition. To keep all events for one device in order, give them the same key so they land in the same partition.',
        },
        {
          q: 'Why is Kafka so fast?',
          a: 'Sequential disk writes, OS page cache, batching and compression, zero-copy transfer from disk to socket, and partitioning across many brokers.',
        },
        {
          q: 'Can you reduce the number of partitions of a topic?',
          a: 'No. You can only add partitions. To reduce, create a new topic and migrate. Adding partitions also changes key-to-partition mapping, which breaks per-key ordering for a while.',
        },
      ],
      spoken: `"A Kafka cluster is a set of brokers — servers that store data. Data is organised into topics, like building sensor readings, and each topic is split into partitions. A partition is an ordered, append-only log, and every record in it has an offset. Partitions are the key idea: they spread load over brokers, let me run one consumer per partition in parallel, and they're the unit of replication — each has a leader and followers on other brokers. Ordering is only guaranteed within a partition, so I key sensor readings by device ID to keep each device's readings in order."`,
      mistakes: [
        'Saying Kafka guarantees global ordering in a topic. It is per partition only.',
        'Listing every broker in `bootstrap.servers` thinking clients need all of them. They need a couple; the rest is discovered through metadata.',
        'Creating topics with 1 partition and replication factor 1 in production — no parallelism and data loss on a disk failure.',
        'Follow-up trap: "What happens if you add partitions to a keyed topic?" New records for some keys go to a different partition, so for a while their ordering across old and new partitions is not guaranteed.',
      ],
      takeaway: 'Topic = named stream; partition = ordered log and the unit of scale, ordering and replication; broker = server; cluster = brokers together.',
    },
    {
      id: 'offsets-segments-retention',
      title: 'Offsets, Segments, Retention & Log Compaction',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Offsets number records in a partition; partitions are stored as segment files; old segments are removed by time/size retention or cleaned by compaction (keep latest per key).',
      what: `- **Offset** = the position number of a record inside a partition (0, 1, 2…). It never changes and is never reused.
- **Segment** = a partition is not one giant file. It is a series of **segment files** on disk (default about 1 GB each, or rolled after a time limit). Only the newest, **active** segment is written to.
- **Retention** = how long Kafka keeps data. Old **closed** segments are deleted when they are older than \`retention.ms\` (default 7 days) or when the partition is bigger than \`retention.bytes\` (default unlimited).
- **Log compaction** (\`cleanup.policy=compact\`) = instead of deleting by age, Kafka keeps **at least the latest record for every key** and removes older records with the same key. A record with a key and **null value** (a **tombstone**) means "delete this key".

#### Deeper version
- Deletion happens **per segment**, so data can live a bit longer than \`retention.ms\` (until its whole segment is old enough). Tune \`segment.ms\`/\`segment.bytes\` if that matters.
- Each segment has an **index** (offset → file position) and a **time index** (timestamp → offset), which is how consumers can seek by time (\`offsetsForTimes\`).
- \`cleanup.policy=compact,delete\` = compact **and** drop very old keys.
- Compaction runs in the background on closed segments; the active segment is not compacted, so you may see duplicates per key for a while. Tombstones are kept for \`delete.retention.ms\` (default 1 day) so consumers can see the delete.
- Compacted topics are used for **"latest state per key"**: device registry (device_id → metadata), latest setpoint per room, Kafka's own \`__consumer_offsets\`, Kafka Connect configs, Kafka Streams changelogs.
- **Tiered storage** (KIP-405, production-ready in Kafka 3.9) moves old segments to object storage (S3/GCS/Azure Blob) so you can keep long history cheaply. Managed services offer similar features.
- \`auto.offset.reset\` decides where a consumer group with **no committed offset** starts: \`earliest\` or \`latest\` (default \`latest\`).`,
      why: `You need to control **how much history** Kafka keeps:
- Raw sensor readings: 7 days in Kafka is usually enough — the **data lake (Delta Lake)** is the long-term store, Kafka is the buffer for replay.
- Device metadata ("device T-104 is in room 3.12, building B12"): you want the **latest** value for every device forever, not 7 days → compaction.

Without retention the disks fill up; without compaction a new service couldn't rebuild "current state of all devices" by reading the topic.`,
      analogy: `- **Offset** = line numbers in a notebook.
- **Segments** = the notebook is actually a stack of separate notepads; when one is full you start a new one, and you throw away whole old notepads, not single pages.
- **Retention** = "throw away notepads older than a week".
- **Compaction** = a contacts list: you only keep the **latest** phone number for each person and cross out the older ones. A blank entry (tombstone) means "delete this contact".`,
      code: [
        {
          title: 'A compacted device-registry topic',
          lang: 'bash',
          code: `# Latest metadata per device, kept forever (compaction, not time deletion)
kafka-topics.sh --bootstrap-server localhost:9092 --create \\
  --topic building.device.registry --partitions 6 --replication-factor 3 \\
  --config cleanup.policy=compact \\
  --config min.cleanable.dirty.ratio=0.1 \\
  --config delete.retention.ms=86400000

# Change retention of the raw readings topic to 3 days
kafka-configs.sh --bootstrap-server localhost:9092 --alter \\
  --entity-type topics --entity-name building.sensor.readings \\
  --add-config retention.ms=259200000`,
        },
        {
          title: 'What compaction keeps (simulation)',
          lang: 'python',
          code: `# (offset, key, value) - value None is a tombstone (delete)
log = [
    (0, "T-104", {"room": "3.12"}),
    (1, "T-105", {"room": "3.14"}),
    (2, "T-104", {"room": "3.15"}),   # device moved
    (3, "T-106", {"room": "1.01"}),
    (4, "T-105", None),               # device decommissioned
]

def compact(records):
    latest = {}
    for offset, key, value in records:
        latest[key] = (offset, key, value)       # later offsets win
    # keep original order by offset; offsets are NOT renumbered
    return sorted(latest.values())

for rec in compact(log):
    print(rec)`,
        },
      ],
      output: `The simulation prints:

\`\`\`text
(2, 'T-104', {'room': '3.15'})
(3, 'T-106', {'room': '1.01'})
(4, 'T-105', None)
\`\`\`

Only the **latest** record per key survives, and the **offsets stay the same** (2, 3, 4 — there are now gaps). The tombstone for \`T-105\` is kept for a while (\`delete.retention.ms\`) so consumers learn the device was removed; later the cleaner drops it completely. A new service reading this topic from the beginning rebuilds the full current device registry.`,
      questions: [
        {
          q: 'What is an offset?',
          a: 'A sequential, immutable ID of a record within one partition. Consumers track progress by committing the next offset they want to read.',
        },
        {
          q: 'What is the difference between retention and compaction?',
          a: 'Retention (delete policy) removes whole old segments by time or size. Compaction keeps the latest record per key and removes older ones, so the topic becomes a "latest state" table.',
        },
        {
          q: 'What is a tombstone?',
          a: 'A record with a key and a null value on a compacted topic. It tells consumers the key is deleted and lets compaction eventually remove the key entirely.',
        },
        {
          q: 'Is Kafka a database? Should it be your long-term store?',
          a: 'It is a durable log and can keep data a long time (especially with tiered storage), but it has no indexes or ad-hoc queries. For sensor history I keep a few days in Kafka for replay and land everything in Delta Lake for long-term analytics.',
        },
      ],
      spoken: `"Each record in a partition has an offset, a sequence number that never changes. On disk a partition is a series of segment files, and Kafka only appends to the newest one. Retention removes whole old segments when they pass retention.ms — seven days by default — or a size limit. Compaction is different: it keeps the latest record per key, so the topic acts like a table of current state; a null value, a tombstone, deletes a key. For a building platform I'd keep raw readings for a few days for replay and land them in Delta Lake, and use a compacted topic for the device registry."`,
      mistakes: [
        'Thinking compaction deletes duplicates immediately. It runs in the background and never touches the active segment.',
        'Thinking compaction renumbers offsets. Offsets are preserved; there are just gaps.',
        'Sending null-key records to a compacted topic — the broker rejects them because compaction needs a key.',
        'Follow-up trap: "Data is older than retention.ms but still there — why?" Deletion is per segment; the segment still contains newer records, so it is not old enough to delete as a whole.',
      ],
      takeaway: 'Offsets are permanent positions; retention deletes old segments by age/size; compaction keeps the latest value per key.',
    },
    {
      id: 'replication-isr',
      title: 'Replication, Leaders/Followers & ISR',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Each partition is copied to replication-factor brokers; one leader takes writes, followers copy it; ISR is the set of replicas fully caught up.',
      what: `- **Replication factor (RF)** = how many copies of each partition exist. RF=3 is the usual production value.
- **Leader** = the one replica that receives writes (and by default serves reads).
- **Followers** = other replicas that keep fetching from the leader to stay a copy.
- **ISR (In-Sync Replicas)** = the leader plus followers that are fully caught up (not lagging more than \`replica.lag.time.max.ms\`, default 30 s).
- If the leader's broker dies, the controller picks a **new leader from the ISR**, so no acknowledged data is lost.

#### Deeper version
- **\`min.insync.replicas\`** (topic/broker setting, commonly 2 with RF=3) + producer **\`acks=all\`**: a write succeeds only when at least 2 replicas have it. If the ISR shrinks below 2, producers get \`NotEnoughReplicas\` errors — Kafka **chooses consistency over availability** for writes.
- RF=3, min.insync=2 tolerates **1 broker down** with no impact on writes, and 2 down without losing acknowledged data (writes stop).
- **High watermark** = the highest offset copied to all ISR members. Consumers can only read up to the high watermark, so they never see data that could disappear in a failover.
- **\`unclean.leader.election.enable\`** (default false): if true, an out-of-sync replica may become leader when no ISR member is alive → availability but **data loss**. Keep it false for important data.
- **Rack awareness** (\`broker.rack\`): spread replicas across availability zones so one zone failure doesn't kill all copies.
- **Follower fetching** (KIP-392, \`client.rack\`): consumers can read from a replica in their own zone to save cross-zone network cost.
- **Preferred leader**: the first replica in the list; Kafka periodically moves leadership back to it to balance load.`,
      why: `Hardware fails. If a partition existed on only one broker, a disk failure would lose sensor history and stop all writes to it. Replication gives **durability** (data survives) and **availability** (another replica takes over within seconds). The ISR + \`min.insync.replicas\` rules let you decide exactly how safe a write must be before it's acknowledged.`,
      analogy: `A **leader** is the teacher writing on the main whiteboard. **Followers** are students copying it into notebooks. The **ISR** is the list of students who are fully up to date. If the teacher leaves, a student from the up-to-date list takes over the board — never one who is three pages behind (that would be an "unclean" election and lose content).`,
      code: [
        {
          title: 'Durable topic settings',
          lang: 'bash',
          code: `# RF=3 and require 2 in-sync copies for acks=all writes
kafka-topics.sh --bootstrap-server localhost:9092 --create \\
  --topic bms.alarms --partitions 6 --replication-factor 3 \\
  --config min.insync.replicas=2 \\
  --config unclean.leader.election.enable=false

# Find partitions where some replica has fallen out of sync
kafka-topics.sh --bootstrap-server localhost:9092 --describe \\
  --under-replicated-partitions`,
        },
        {
          title: 'Will this write succeed? (simulation)',
          lang: 'python',
          code: `def write_allowed(isr_size, acks, min_insync):
    """Mimics broker behaviour for a produce request."""
    if acks in (0, 1):
        return "ok (only the leader is required)"
    # acks = all (-1)
    if isr_size >= min_insync:
        return "ok (written to all %d in-sync replicas)" % isr_size
    return "NotEnoughReplicas error - producer retries"

for isr in (3, 2, 1):
    print("ISR=%d acks=all :" % isr, write_allowed(isr, "all", 2))
print("ISR=1 acks=1   :", write_allowed(1, 1, 2))`,
        },
      ],
      output: `\`\`\`text
ISR=3 acks=all : ok (written to all 3 in-sync replicas)
ISR=2 acks=all : ok (written to all 2 in-sync replicas)
ISR=1 acks=all : NotEnoughReplicas error - producer retries
ISR=1 acks=1   : ok (only the leader is required)
\`\`\`

With RF=3 and \`min.insync.replicas=2\`, losing one broker is fine. Losing two makes \`acks=all\` writes fail (safe — nothing is acknowledged that could be lost), while \`acks=1\` writes still succeed but would be lost if that last broker's disk died. The \`--under-replicated-partitions\` command is what you check first in an incident.`,
      questions: [
        {
          q: 'What is the ISR?',
          a: 'In-Sync Replicas: the leader plus followers that are caught up within `replica.lag.time.max.ms`. Only ISR members can become leader in a clean election.',
        },
        {
          q: 'What does min.insync.replicas do?',
          a: 'With `acks=all`, the leader only acknowledges a write when at least this many replicas (including itself) are in the ISR and have the record. RF=3 with min.insync=2 is the classic durable setup.',
        },
        {
          q: 'What is the high watermark?',
          a: 'The offset up to which all in-sync replicas have the data. Consumers only see records below it, so they never read data that could be lost in a leader change.',
        },
        {
          q: 'What is an unclean leader election?',
          a: 'Electing an out-of-sync replica as leader when no ISR member is available. It restores availability but loses the records it was missing. It is disabled by default.',
        },
      ],
      spoken: `"Every partition is replicated to replication-factor brokers, usually three. One replica is the leader and handles writes; the followers copy from it. The ones that are caught up form the ISR. If the leader fails, a new leader is chosen from the ISR, so acknowledged data isn't lost. For durability I combine replication factor 3, min.insync.replicas 2 and producer acks=all — a write is only acknowledged once two brokers have it, so we survive a broker failure with no data loss. I also spread replicas across availability zones with rack awareness."`,
      mistakes: [
        'Setting `min.insync.replicas` equal to RF (3/3) — one broker restart then blocks all `acks=all` writes.',
        'Thinking `acks=all` alone is enough. If `min.insync.replicas=1` (default), "all" can mean just the leader when followers drop out.',
        'Enabling unclean leader election for alarm or billing data.',
        'Follow-up trap: "Do followers serve reads?" Not by default; since Kafka 2.4 consumers can fetch from the closest replica if `replica.selector.class` and `client.rack` are configured.',
      ],
      takeaway: 'RF=3 + min.insync.replicas=2 + acks=all = survive a broker failure without losing acknowledged data.',
    },
    {
      id: 'kraft-vs-zookeeper',
      title: 'KRaft vs ZooKeeper',
      level: 'basic',
      priority: 'good',
      frequency: 'common',
      summary: 'Kafka used ZooKeeper to store cluster metadata; KRaft replaces it with Kafka\'s own Raft-based controllers. Kafka 4.0 removed ZooKeeper completely.',
      what: `Kafka needs somewhere to keep **cluster metadata**: which brokers are alive, which topics and partitions exist, who leads each partition, configs and ACLs.

- **Old way — ZooKeeper**: a separate distributed coordination system (another cluster to run!). One broker acted as the **controller** and stored metadata in ZooKeeper.
- **New way — KRaft (Kafka Raft)**: a small group of Kafka **controller** nodes (usually 3) keep metadata in an internal, replicated log (\`__cluster_metadata\`) using the **Raft** consensus algorithm. No ZooKeeper.

**Versions (state plainly in interviews):** KRaft became production-ready in Kafka **3.3**, ZooKeeper mode was deprecated in 3.5, **Kafka 3.9** was the last line with ZooKeeper support (and the bridge for migration), and **Kafka 4.0 (March 2025) runs only in KRaft mode**.

#### Deeper version
- **Raft** = a consensus algorithm: nodes elect one leader, and a change is committed once a majority (quorum) stores it. 3 controllers tolerate 1 failure; 5 tolerate 2.
- Nodes have \`process.roles\`: \`broker\`, \`controller\`, or both (**combined mode**, fine for dev, not recommended for big production clusters).
- Benefits: one system to operate and secure, faster controller failover, metadata propagated as an event log, and support for far more partitions (millions) than ZooKeeper mode.
- Migration from ZooKeeper must be done on a 3.x release that supports it (ending with 3.9) **before** upgrading to 4.x.
- Managed services (Confluent Cloud, MSK, Event Hubs) hide this entirely — but MSK lets you choose KRaft for new clusters on supported versions.`,
      why: `Running ZooKeeper meant a second distributed system to deploy, monitor, secure and upgrade, and it limited how many partitions a cluster could handle. KRaft makes Kafka self-contained and simpler. Interviewers ask this to check your knowledge is current: answering "Kafka needs ZooKeeper" is outdated.`,
      analogy: `ZooKeeper was like a company keeping its staff list in **another company's** filing cabinet — every change needed a phone call across the street. KRaft moves the filing cabinet **in-house**, with three managers who must agree (a majority) before a change is written down.`,
      code: [
        {
          title: 'KRaft controller + broker properties (sketch)',
          lang: 'ini',
          code: `# controller.properties  (one of 3 controller nodes)
process.roles=controller
node.id=1
controller.quorum.voters=1@ctrl-1:9093,2@ctrl-2:9093,3@ctrl-3:9093
listeners=CONTROLLER://:9093
controller.listener.names=CONTROLLER
listener.security.protocol.map=CONTROLLER:PLAINTEXT
log.dirs=/var/lib/kafka/meta

# broker.properties
process.roles=broker
node.id=101
controller.quorum.voters=1@ctrl-1:9093,2@ctrl-2:9093,3@ctrl-3:9093
listeners=PLAINTEXT://:9092
controller.listener.names=CONTROLLER
listener.security.protocol.map=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
log.dirs=/var/lib/kafka/data
# storage must be formatted once with a cluster id:
#   kafka-storage.sh format -t <cluster-id> -c broker.properties`,
        },
      ],
      output: `Three controller nodes form the Raft quorum listed in \`controller.quorum.voters\`; brokers learn metadata from them. Before first start, each node's log directory is formatted with the same cluster ID (\`kafka-storage.sh random-uuid\` generates one). Newer releases also support a *dynamic* quorum (\`controller.quorum.bootstrap.servers\`, KIP-853, from 3.9) — the static voters list shown here still works. If one controller dies, the other two still form a majority and the cluster keeps working.`,
      questions: [
        {
          q: 'What is KRaft?',
          a: 'Kafka\'s built-in metadata management using the Raft consensus protocol. A quorum of controller nodes stores metadata in an internal log, replacing ZooKeeper.',
        },
        {
          q: 'Does Kafka still need ZooKeeper?',
          a: 'No. KRaft has been production-ready since 3.3, and Kafka 4.0 removed ZooKeeper support completely.',
        },
        {
          q: 'How many controllers would you run?',
          a: 'Three for most clusters (tolerates one failure), five for very large or critical clusters (tolerates two). Always an odd number for majority voting.',
        },
      ],
      spoken: `"Kafka needs a place for cluster metadata — brokers, topics, partition leaders, configs. Historically that was ZooKeeper, a separate cluster to operate. KRaft replaces it with a quorum of Kafka controller nodes that use the Raft consensus algorithm and store metadata in an internal log. It's simpler to run, fails over faster and scales to many more partitions. KRaft has been production-ready since 3.3 and Kafka 4.0 dropped ZooKeeper entirely, so new clusters are KRaft only; old clusters have to migrate on 3.9 before upgrading."`,
      mistakes: [
        'Saying "Kafka requires ZooKeeper" — outdated since 3.3 and wrong for 4.x.',
        'Running an even number of controllers (2 or 4) — no extra fault tolerance compared to one fewer.',
        'Using combined broker+controller mode for large production clusters.',
        'Follow-up trap: "Can I upgrade a ZooKeeper cluster straight to 4.0?" No — migrate to KRaft on a 3.x bridge release first.',
      ],
      takeaway: 'KRaft = Kafka manages its own metadata with Raft controllers; ZooKeeper is gone in Kafka 4.0.',
    },
    {
      id: 'producers-basics',
      title: 'Producers: Keys, Partitioning & acks',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A producer sends records to a topic; the key decides the partition (same key → same partition → ordered), and acks decides how safe a write must be before it is confirmed.',
      what: `A **producer** is any program that writes records into Kafka — e.g. an IoT gateway service that forwards sensor readings.

**How does a record pick its partition?**
- **With a key** (e.g. \`device_id\`): the client hashes the key and does \`hash % number_of_partitions\`. The **same key always goes to the same partition**, so that device's readings stay **in order**.
- **Without a key** (null): records are spread across partitions. Modern clients use a **sticky** partitioner — fill a batch for one partition, then switch — which gives bigger batches than pure round-robin.
- You can also choose the partition explicitly or write a custom partitioner.

**acks** — how many brokers must confirm before the producer treats a write as successful:
- \`acks=0\` — fire and forget. Fastest, may lose data silently.
- \`acks=1\` — the leader wrote it. Lost if the leader dies before followers copy it.
- \`acks=all\` (\`-1\`) — all in-sync replicas have it (at least \`min.insync.replicas\`). Safest. **Default in the Java client since Kafka 3.0** and in librdkafka.

#### Deeper version
- Sending is **asynchronous**: \`produce()\` puts the record in a local buffer; a background thread batches records per partition and sends them. You learn the result in a **delivery callback** (or an awaited promise in KafkaJS). Always \`flush()\` before exit or buffered records are lost.
- **Hash functions differ between clients!** The Java client and KafkaJS v2's default partitioner use **murmur2**; librdkafka (Python \`confluent-kafka\`, .NET, Go) defaults to \`consistent_random\` (CRC32). If a Python and a Java producer write the same keys to one topic, set \`partitioner=murmur2_random\` in librdkafka so keys land in the same partitions.
- Retries: producers retry transient errors automatically (\`retries\`, \`delivery.timeout.ms\` default 120 s is the total time budget). Without idempotence, retries can create **duplicates** and, with several in-flight requests, **reordering** — see the producer tuning topic.
- **Headers** carry metadata without touching the payload: \`schema-version\`, \`trace-id\`, \`source-gateway\`.
- **Record size**: default max about 1 MB (\`message.max.bytes\` on broker, \`max.request.size\` on Java producer). Don't send images or BIM files through Kafka; store them in blob storage and send a reference (the **claim-check** pattern).`,
      why: `The producer is where most data-loss and ordering bugs start. Choosing the **key** decides ordering and load balance; choosing **acks** decides whether a broker crash can silently lose alarm events. Getting these right at the gateway is cheaper than repairing data downstream.`,
      analogy: `The producer is a postal clerk sorting letters into pigeonholes (partitions). The **key** is the postcode: all letters for the same postcode go in the same pigeonhole, in the order they arrived. **acks** is the receipt policy: no receipt (\`0\`), a receipt from the head office (\`1\`), or a receipt only after the letter is copied into every backup archive (\`all\`).`,
      code: [
        {
          title: 'Python producer (confluent-kafka)',
          lang: 'python',
          code: `import json
from confluent_kafka import Producer

producer = Producer({
    "bootstrap.servers": "localhost:9092",
    "acks": "all",                      # wait for all in-sync replicas
    "enable.idempotence": True,         # no duplicates from retries
    "partitioner": "murmur2_random",    # same key->partition as Java/KafkaJS
})

def on_delivery(err, msg):
    """Called once per record, from poll()/flush(), with the final result."""
    if err is not None:
        print(f"FAILED key={msg.key()}: {err}")
    else:
        print(f"ok key={msg.key().decode()} partition={msg.partition()} offset={msg.offset()}")

readings = [
    {"building_id": "B12", "device_id": "T-104", "metric": "temperature_c", "value": 22.4},
    {"building_id": "B12", "device_id": "CO2-7", "metric": "co2_ppm", "value": 640},
    {"building_id": "B12", "device_id": "T-104", "metric": "temperature_c", "value": 22.6},
]

for r in readings:
    while True:
        try:
            producer.produce(
                "building.sensor.readings",
                key=r["device_id"],                 # same device -> same partition
                value=json.dumps(r).encode("utf-8"),
                headers={"schema-version": "1"},
                on_delivery=on_delivery,
            )
            break
        except BufferError:
            producer.poll(1)   # local queue full: let it drain, then retry
    producer.poll(0)           # serve delivery callbacks without blocking

producer.flush(10)             # wait (max 10 s) until everything is delivered`,
        },
        {
          title: 'Node.js producer (kafkajs)',
          lang: 'javascript',
          code: `import { Kafka, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({ clientId: 'bms-gateway', brokers: ['localhost:9092'] });
const producer = kafka.producer({ idempotent: true }); // requires acks = -1

const readings = [
  { buildingId: 'B12', deviceId: 'T-104', metric: 'temperature_c', value: 22.4 },
  { buildingId: 'B12', deviceId: 'CO2-7', metric: 'co2_ppm', value: 640 },
];

await producer.connect();
const result = await producer.send({
  topic: 'building.sensor.readings',
  acks: -1,                                  // -1 means "all"
  compression: CompressionTypes.GZIP,        // GZIP is built in; others need codec packages
  messages: readings.map((r) => ({
    key: r.deviceId,                         // ordering per device
    value: JSON.stringify(r),
    headers: { 'schema-version': '1' },
  })),
});
console.log(result); // [{ topicName, partition, errorCode, baseOffset, ... }]
await producer.disconnect();`,
        },
      ],
      output: `The Python producer prints one line per record, e.g.:

\`\`\`text
ok key=T-104 partition=5 offset=1201
ok key=CO2-7 partition=2 offset=877
ok key=T-104 partition=5 offset=1202
\`\`\`

Both \`T-104\` readings go to the **same partition** (5) at consecutive offsets, so they stay in order; \`CO2-7\` may land elsewhere. The exact partition numbers depend on the hash and partition count. \`flush()\` blocks until every callback has fired. The KafkaJS \`send()\` resolves with the partition and base offset per batch once the brokers acknowledged with \`acks=-1\`.

Note: KafkaJS has had no new releases since early 2023. Confluent now publishes \`@confluentinc/kafka-javascript\` (librdkafka-based, with a KafkaJS-compatible API) — worth mentioning if asked what you would pick today.`,
      questions: [
        {
          q: 'How does Kafka decide which partition a record goes to?',
          a: 'If there is a key, hash(key) modulo the partition count — so the same key always maps to the same partition. With no key, the sticky partitioner fills a batch for one partition and then moves on. A producer can also choose a partition explicitly.',
        },
        {
          q: 'Explain acks=0, 1 and all.',
          a: '`0`: do not wait for any broker — may lose data. `1`: the leader has written it — lost if the leader fails before replication. `all`: every in-sync replica has it (at least `min.insync.replicas`) — the durable option.',
        },
        {
          q: 'Why might a Python and a Java producer send the same key to different partitions?',
          a: 'librdkafka defaults to a CRC32-based partitioner while Java uses murmur2. Set `partitioner=murmur2_random` in confluent-kafka so both agree.',
        },
        {
          q: 'What happens if you forget flush() before the process exits?',
          a: 'Records still sitting in the client\'s in-memory buffer are never sent, so they are silently lost.',
        },
      ],
      spoken: `"A producer writes records to a topic. The key decides the partition — the client hashes the key modulo the partition count — so all readings for one device land in the same partition and stay in order. Without a key, the sticky partitioner spreads records across partitions in batches. For durability I use acks=all with idempotence enabled, so a write is only confirmed once the in-sync replicas have it and retries can't create duplicates. Sending is asynchronous, so I handle delivery callbacks and always flush on shutdown. One gotcha I watch for: librdkafka and Java use different default hash functions."`,
      mistakes: [
        'Not handling delivery errors — `produce()` returning without an exception does not mean the record was written.',
        'Forgetting `flush()` (Python) or `disconnect()` (KafkaJS) on shutdown and losing buffered records.',
        'Using a random UUID as the key "to spread load" — it destroys per-device ordering. Use null key if you don\'t need ordering, or a meaningful key if you do.',
        'Follow-up trap: "acks=all but data was still lost — how?" `min.insync.replicas` was 1, so "all" meant only the leader once followers fell behind.',
      ],
      takeaway: 'Key → partition → ordering; acks=all + idempotence + handling delivery callbacks = no silent data loss.',
    },
    {
      id: 'consumers-and-groups',
      title: 'Consumers & Consumer Groups',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Consumers in the same group share a topic\'s partitions (each partition goes to one member); different groups each get the full stream independently.',
      what: `A **consumer** is a program that reads records from Kafka. It **pulls** data by calling \`poll()\` in a loop — Kafka does not push.

A **consumer group** is a set of consumers with the same \`group.id\` working as a team:
- Each partition is assigned to **exactly one consumer in the group** at a time.
- So a group splits the work: 12 partitions and 3 consumers → about 4 partitions each.
- If you have **more consumers than partitions**, the extras sit **idle**.
- **Different groups are independent**: the \`dashboard\` group and the \`datalake-ingest\` group each receive **every** record and keep their own offsets.

This one idea gives both **queue** behaviour (within a group) and **pub/sub** behaviour (across groups).

#### Deeper version
- The group's progress is stored as **committed offsets** in the internal compacted topic \`__consumer_offsets\`, keyed by (group, topic, partition).
- One broker acts as the **group coordinator**; it tracks members via **heartbeats** and triggers a **rebalance** when members join/leave or partitions change.
- Consumers fetch in batches (\`fetch.min.bytes\`, \`fetch.max.wait.ms\`, \`max.poll.records\` in Java, \`max.partition.fetch.bytes\`), so a single \`poll()\` usually returns many records.
- Parallelism **inside** one consumer: you may process records from different partitions concurrently, but keep records of the same partition (or same key) in order if ordering matters.
- A Kafka consumer object is **not thread-safe** (Java/librdkafka) — use one consumer per thread, or one poll thread handing work to a pool.
- You can also use **manual assignment** (\`assign()\`) without a group — useful for tools and replays, but then there is no automatic rebalancing.`,
      why: `Consumer groups let you **scale processing horizontally** (add pods up to the partition count) and let **many independent applications** — dashboard, alerting, Delta Lake ingestion, ML feature pipeline — read the same sensor stream without interfering with each other or with the producers.`,
      analogy: `A topic is a set of 12 mailboxes (partitions). A consumer group is a **team of postal workers**: the 12 mailboxes are divided among the team, and each mailbox is emptied by only one worker. A second team (another group) has its **own key to every mailbox** and its own record of what it has read, so both teams see every letter.`,
      code: [
        {
          title: 'Python consumer loop (confluent-kafka, at-least-once)',
          lang: 'python',
          code: `import json
import signal
from confluent_kafka import Consumer, KafkaException

consumer = Consumer({
    "bootstrap.servers": "localhost:9092",
    "group.id": "occupancy-dashboard",     # members with this id share partitions
    "auto.offset.reset": "earliest",       # no committed offset yet -> start at the beginning
    "enable.auto.commit": True,            # background commit every 5 s ...
    "enable.auto.offset.store": False,     # ... but only of offsets WE stored after processing
})

running = True
def stop(*_):
    global running
    running = False
signal.signal(signal.SIGTERM, stop)
signal.signal(signal.SIGINT, stop)

def handle(reading):
    print(reading["building_id"], reading["device_id"], reading["value"])

consumer.subscribe(["building.sensor.readings"])
try:
    while running:
        msg = consumer.poll(1.0)           # also sends heartbeats / handles rebalances
        if msg is None:
            continue
        if msg.error():
            raise KafkaException(msg.error())
        handle(json.loads(msg.value()))
        consumer.store_offsets(message=msg)  # mark as done -> committed in the background
finally:
    consumer.close()                       # commits stored offsets and leaves the group cleanly`,
        },
        {
          title: 'Node.js consumer (kafkajs)',
          lang: 'javascript',
          code: `import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'occupancy-api', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'occupancy-dashboard' });

await consumer.connect();
await consumer.subscribe({ topics: ['building.sensor.readings'], fromBeginning: true });

await consumer.run({
  // autoCommit is on by default: an offset is committed only after eachMessage resolves
  eachMessage: async ({ topic, partition, message }) => {
    const reading = JSON.parse(message.value.toString());
    console.log(partition, message.offset, reading.deviceId, reading.value);
    // throw here -> kafkajs retries the message instead of committing it
  },
});

const shutdown = async () => {
  await consumer.disconnect(); // leave the group so partitions move quickly
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);`,
        },
      ],
      output: `Start the Python consumer twice with the same \`group.id\`: Kafka splits the partitions between the two processes, and each reading is printed by **only one** of them. Start a third copy with a **different** group id and it prints **every** reading again from offset 0 (because \`auto.offset.reset=earliest\` and it has no committed offset).

The pattern \`enable.auto.offset.store=False\` + \`store_offsets()\` after \`handle()\` means an offset is only committed **after** the record was processed — at-least-once. On SIGTERM (e.g. Kubernetes stopping the pod) the loop ends and \`close()\` commits and leaves the group, so its partitions are reassigned immediately instead of after a session timeout.`,
      questions: [
        {
          q: 'What is a consumer group?',
          a: 'A set of consumers sharing a `group.id`. The group\'s partitions are divided so each partition is read by one member; the group has its own committed offsets, independent from other groups.',
        },
        {
          q: 'You have 6 partitions and scale to 10 consumers in one group. What happens?',
          a: '6 consumers get one partition each and 4 sit idle. To use 10 consumers you need at least 10 partitions.',
        },
        {
          q: 'How do two applications both get every message?',
          a: 'Give them different `group.id`s. Each group gets the full stream and tracks its own offsets.',
        },
        {
          q: 'Push or pull — how do Kafka consumers get data?',
          a: 'Pull. Consumers call `poll()`, which lets each consumer go at its own pace and naturally handles backpressure.',
        },
      ],
      spoken: `"Consumers pull records with poll. A consumer group is a set of consumers sharing a group ID; Kafka assigns each partition to exactly one member, so the group splits the work and I can scale out up to the number of partitions — extra consumers sit idle. Different groups are independent: the dashboard and the Delta Lake ingestion job each get every reading and keep their own committed offsets in __consumer_offsets. In code I process first and commit after, close the consumer cleanly on SIGTERM, and remember the client isn't thread-safe."`,
      mistakes: [
        'Scaling consumer pods past the partition count and expecting more throughput.',
        'Reusing the same `group.id` for two different applications — they will steal partitions from each other and each see only part of the data.',
        'Doing slow work (HTTP calls to Planon, big DB writes) between polls for longer than `max.poll.interval.ms` (default 5 min) — the consumer is kicked out of the group.',
        'Follow-up trap: "Where are offsets stored?" In the compacted internal topic `__consumer_offsets` on the brokers — not in ZooKeeper (that was very old Kafka) and not in the consumer.',
      ],
      takeaway: 'Same group = share the partitions (scale); different group = independent full copy (fan-out).',
    },
    {
      id: 'producer-tuning',
      title: 'Idempotent Producer, Batching & Compression',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Idempotence stops retry duplicates and reordering; linger.ms and batch size trade a little latency for big throughput; compression shrinks network and disk use.',
      what: `**Idempotent producer** (\`enable.idempotence=true\`)
"Idempotent" means doing something twice has the same effect as doing it once. Problem it solves: the producer sends a batch, the broker writes it, but the **acknowledgement is lost**; the producer retries and the batch is written **twice**. With idempotence, each producer gets a **producer ID (PID)** and numbers every batch per partition with a **sequence number**. The broker drops a batch it has already seen. Retries also can't **reorder** batches.

**Batching**
The producer groups records for the same partition into a **batch** before sending:
- \`linger.ms\` — how long to wait for more records before sending (Java default 5 ms since Kafka 4.0, previously 0; librdkafka default 5 ms).
- \`batch.size\` — max bytes per batch (Java default 16 KB; raise to 64–256 KB for high throughput).

**Compression** (\`compression.type\`): \`gzip\`, \`snappy\`, \`lz4\`, \`zstd\`. Whole batches are compressed, so bigger batches compress better. Sensor JSON is very repetitive and often shrinks 5–10×.

#### Deeper version
- Idempotence needs \`acks=all\`, \`retries > 0\` and \`max.in.flight.requests.per.connection ≤ 5\`. It is **on by default** in the Java client since 3.0 (if you don't set conflicting configs). In **librdkafka it is off by default** — set it explicitly.
- Idempotence only covers **one producer session and retries inside Kafka**. It does **not** dedupe if your application calls \`produce()\` twice for the same reading, or if the producer restarts with a new PID. For cross-session guarantees use **transactions** (\`transactional.id\`) or dedupe downstream by \`event_id\`.
- Throughput maths: one request per record at 2 ms round trip ≈ 500 req/s per partition; batching 500 records per request turns that into hundreds of thousands of records/s.
- Compression codec choice: **lz4**/**snappy** = fast, lower ratio; **zstd** = best ratio with good speed (common modern choice); **gzip** = good ratio, CPU heavy. The broker stores batches compressed as sent unless the topic's \`compression.type\` differs (then it recompresses — avoid).
- \`buffer.memory\` (Java) / \`queue.buffering.max.kbytes\` (librdkafka) — when the local buffer is full, \`send\` blocks or raises \`BufferError\`. This is producer-side **backpressure**.`,
      why: `IoT gateways send many tiny messages. Without batching and compression you waste network, broker CPU and cloud egress money; without idempotence every network hiccup can duplicate readings and inflate energy totals. These three settings are the first things an interviewer expects you to mention for "make this producer fast and safe".`,
      analogy: `- **Batching** is a delivery van that waits a few minutes to fill up instead of driving to the warehouse with one parcel each time.
- **Compression** is vacuum-packing the parcels.
- **Idempotence** is a parcel number: if the van driver is unsure the warehouse received parcel #42 and delivers it again, the warehouse sees "#42 already received" and ignores the copy.`,
      code: [
        {
          title: 'High-throughput, safe producer config (librdkafka / Python)',
          lang: 'python',
          code: `from confluent_kafka import Producer

producer = Producer({
    "bootstrap.servers": "broker1:9092,broker2:9092",
    # safety
    "enable.idempotence": True,       # PID + sequence numbers; implies acks=all
    "acks": "all",
    "max.in.flight.requests.per.connection": 5,
    "delivery.timeout.ms": 120000,    # total time to keep retrying a record
    # throughput
    "linger.ms": 20,                  # wait up to 20 ms to fill batches
    "batch.size": 262144,             # 256 KB batches
    "compression.type": "zstd",
    "queue.buffering.max.kbytes": 262144,  # 256 MB local buffer before BufferError
})`,
        },
        {
          title: 'Why batching matters (back-of-envelope)',
          lang: 'python',
          code: `rtt_ms = 2.0               # round trip producer -> broker -> ack
record_bytes = 250         # one JSON sensor reading
for records_per_batch in (1, 50, 500):
    requests_per_sec = 1000 / rtt_ms       # one in-flight request, per partition
    records_per_sec = requests_per_sec * records_per_batch
    mb_per_sec = records_per_sec * record_bytes / 1_000_000
    print(f"batch={records_per_batch:>4}: {records_per_sec:>9,.0f} rec/s  {mb_per_sec:6.1f} MB/s")`,
        },
      ],
      output: `The calculation prints:

\`\`\`text
batch=   1:       500 rec/s     0.1 MB/s
batch=  50:    25,000 rec/s     6.2 MB/s
batch= 500:   250,000 rec/s    62.5 MB/s
\`\`\`

Same network, same broker — 500× more records just by batching (real numbers also depend on pipelining up to 5 in-flight requests, compression and broker limits). The config block shows the usual production recipe: idempotence + \`acks=all\` for safety, \`linger.ms\` + large \`batch.size\` + \`zstd\` for throughput, and a bounded local buffer so a broker outage turns into \`BufferError\` backpressure instead of unbounded memory growth.`,
      questions: [
        {
          q: 'What problem does the idempotent producer solve?',
          a: 'Duplicates and reordering caused by producer retries. The broker tracks a producer ID and per-partition sequence numbers and discards batches it has already written.',
        },
        {
          q: 'Does the idempotent producer give end-to-end exactly-once?',
          a: 'No. It only removes duplicates from retries within one producer session. If the app sends the same event twice or restarts, you need transactions or consumer-side dedup by event ID.',
        },
        {
          q: 'How do linger.ms and batch.size affect latency and throughput?',
          a: 'Higher values make bigger batches: fewer requests, better compression, much higher throughput, at the cost of a few milliseconds of latency. A batch is sent when it is full or when linger.ms expires.',
        },
        {
          q: 'Which compression would you choose for sensor JSON?',
          a: 'zstd for the best ratio at good speed, or lz4 if CPU is tight. Repetitive JSON compresses very well, cutting network and storage costs.',
        },
      ],
      spoken: `"For a fast and safe producer I turn on idempotence, which gives the producer an ID and sequence numbers so the broker drops duplicate batches from retries and keeps order; it requires acks=all. Then I tune batching: linger.ms of 10 to 50 milliseconds and a larger batch.size, so the producer sends fewer, bigger requests. Bigger batches also compress better, and I'd use zstd or lz4 — sensor JSON is very repetitive. I'm careful to say idempotence only covers retries inside one session; for end-to-end exactly-once I need transactions or dedup by event ID downstream."`,
      mistakes: [
        'Assuming idempotence is on in Python/Node clients. It is default only in the Java client (3.0+); set it explicitly in librdkafka and KafkaJS.',
        'Setting `max.in.flight.requests.per.connection=1` "for ordering" when idempotence already guarantees ordering with up to 5 — needless throughput loss.',
        'Tiny batches with `linger.ms=0` on a high-volume gateway — thousands of small requests overload brokers.',
        'Follow-up trap: "Why do duplicates still appear with idempotence on?" Your app produced the same reading twice (e.g. re-reading a gateway buffer after restart) — idempotence can\'t know that. Use stable event IDs and dedupe downstream.',
      ],
      takeaway: 'Idempotence kills retry duplicates; linger.ms + batch.size + zstd buy massive throughput for a few ms of latency.',
    },
    {
      id: 'offset-commits-lag',
      title: 'Offset Commits & Consumer Lag',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Committing an offset saves "I have processed everything before this"; when you commit decides duplicates vs data loss; lag = latest offset − committed offset.',
      what: `A consumer group stores its progress per partition as a **committed offset** — the offset of the **next record to read** (last processed + 1).

**Auto commit** (\`enable.auto.commit=true\`, every 5 s by default): easy, but the client commits whatever \`poll()\` returned, which may not be processed yet (crash → lost) or processed but not yet committed (crash → re-read).

**Manual commit**: you commit after processing.
- **Synchronous** (\`commitSync\` / \`commit(asynchronous=False)\`) — waits for the broker; safe but slower.
- **Asynchronous** — faster, but no retry ordering guarantees; usually async during the loop + sync on shutdown.

**Consumer lag** = (latest offset in the partition, the **log-end offset**) − (group's committed offset). It means "how many records are waiting". Lag growing steadily = consumers can't keep up.

#### Deeper version
- **Commit timing decides semantics**: commit **before** processing → at-most-once (may lose); commit **after** → at-least-once (may duplicate). Exactly-once needs transactions or an idempotent sink.
- Commit **in batches** (every N records or T seconds), not after every single record — committing is a network round trip.
- With async processing (thread pool, \`Promise.all\`), only commit offset X when **all** records below X in that partition are done — otherwise a crash skips unfinished records. Track the lowest unfinished offset per partition.
- Commit on **rebalance** (in the partitions-revoked callback) so the next owner doesn't redo work.
- Lag in **time** ("data is 4 minutes behind") is often more meaningful than lag in records. Tools: Burrow, Kafka Exporter + Prometheus, Confluent Control Center, cloud metrics (Event Hubs, Pub/Sub \`oldest_unacked_message_age\`, Kinesis \`IteratorAgeMilliseconds\`).
- \`offsets.retention.minutes\` (default 7 days): committed offsets of an **empty** group expire; when it comes back, \`auto.offset.reset\` applies.
- Reset offsets for replay with \`kafka-consumer-groups.sh --reset-offsets\` (group must be stopped).`,
      why: `Every "we lost data" or "we have duplicate readings" incident traces back to **when** offsets were committed. And **lag** is the single most important health signal of a streaming system — it tells you whether dashboards and alarms are real-time or 30 minutes behind.`,
      analogy: `Reading a long book with a bookmark. **Committing** is moving the bookmark. Move it before you read the page (at-most-once) and if you fall asleep you skip a page. Move it after reading (at-least-once) and if you fall asleep before moving it you re-read the page. **Lag** is how many pages are left between your bookmark and the end of the book — while the author keeps adding pages.`,
      code: [
        {
          title: 'Manual batch commits (confluent-kafka)',
          lang: 'python',
          code: `import json
from confluent_kafka import Consumer, KafkaException

consumer = Consumer({
    "bootstrap.servers": "localhost:9092",
    "group.id": "energy-aggregator",
    "enable.auto.commit": False,
    "auto.offset.reset": "earliest",
})
consumer.subscribe(["building.energy.meter"])

def write_to_delta(rows):
    print(f"wrote {len(rows)} rows")   # stand-in for a real sink

try:
    while True:
        msgs = consumer.consume(num_messages=500, timeout=1.0)   # a batch
        if not msgs:
            continue
        rows = []
        for m in msgs:
            if m.error():
                raise KafkaException(m.error())
            rows.append(json.loads(m.value()))
        write_to_delta(rows)                       # 1. process the whole batch
        consumer.commit(asynchronous=False)        # 2. then commit positions of all consumed msgs
finally:
    consumer.close()`,
        },
        {
          title: 'Check lag and reset offsets (CLI)',
          lang: 'bash',
          code: `# Lag per partition for a group
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group energy-aggregator
# GROUP             TOPIC                  PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
# energy-aggregator building.energy.meter  0         10500          10620          120

# Replay the last 6 hours after fixing a bug (group must be stopped)
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group energy-aggregator --topic building.energy.meter \\
  --reset-offsets --by-duration PT6H --execute`,
        },
      ],
      output: `The consumer reads up to 500 records, writes them all, and **only then** commits. If it crashes after writing but before committing, the next owner re-reads those 500 → duplicates, never loss (at-least-once). So the sink must be idempotent (e.g. \`MERGE\` on \`event_id\`).

The CLI output shows \`LAG 120\` = 10620 − 10500 records waiting in partition 0. \`--reset-offsets --by-duration PT6H\` moves the group's bookmark back 6 hours so it reprocesses that window.`,
      questions: [
        {
          q: 'What does a committed offset mean exactly?',
          a: 'The offset of the next record the group should read — i.e. last processed offset + 1 — stored per partition in `__consumer_offsets`.',
        },
        {
          q: 'Why is auto commit risky?',
          a: 'It commits on a timer based on what was polled, not what was processed. A crash can lose records already committed but not processed, or re-process records processed but not committed.',
        },
        {
          q: 'What is consumer lag and how do you monitor it?',
          a: 'Log-end offset minus committed offset per partition. Monitor it with Kafka Exporter/Burrow + Prometheus/Grafana or cloud metrics, and alert on lag growing over time or lag measured in minutes.',
        },
        {
          q: 'How do you replay data for one consumer group?',
          a: 'Stop the group, then `kafka-consumer-groups.sh --reset-offsets` to an offset, timestamp or duration, and restart. Other groups are unaffected.',
        },
      ],
      spoken: `"A committed offset is the group's bookmark per partition — the next record to read. When I commit decides the guarantee: commit after processing gives at-least-once, so I make the sink idempotent; committing before gives at-most-once. I avoid plain auto commit for important data, and I commit in batches rather than per record, plus a final sync commit on shutdown or rebalance. Lag is log-end offset minus committed offset; it's my main health metric, and I alert when it keeps growing or when it's more than a few minutes behind in time."`,
      mistakes: [
        'Committing after every record synchronously — throughput collapses.',
        'With parallel processing, committing the highest finished offset while lower ones are still running — a crash skips them.',
        'Forgetting that offsets of an idle group expire after `offsets.retention.minutes`, then being surprised by a full replay (or a skip) because of `auto.offset.reset`.',
        'Follow-up trap: "Lag is zero, so everything is fine?" Not necessarily — the consumer could be committing without processing (e.g. swallowing exceptions), or the producers might have stopped.',
      ],
      takeaway: 'Process, then commit (in batches) = at-least-once; lag = log-end − committed, and it is the #1 stream health metric.',
    },
    {
      id: 'rebalancing',
      title: 'Consumer Group Rebalancing',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'A rebalance reassigns partitions when consumers join, leave or crash; cooperative-sticky assignment, static membership and the new KIP-848 protocol reduce the disruption.',
      what: `A **rebalance** is when the group redistributes partitions among its members. It happens when:
- a consumer **joins** (new pod scaled up) or **leaves** (pod stopped),
- a consumer is considered **dead** (no heartbeat within \`session.timeout.ms\`, default 45 s) or **stuck** (no \`poll()\` within \`max.poll.interval.ms\`, default 5 min),
- the topic's partitions change, or a subscription pattern matches a new topic.

In the classic **eager** protocol, **every** consumer stops and gives up **all** partitions, then everyone gets a new assignment — a "stop-the-world" pause. Frequent rebalances = lag spikes.

#### Deeper version
Ways to reduce pain:
- **Cooperative incremental rebalancing** (\`partition.assignment.strategy=cooperative-sticky\`): only the partitions that actually need to move are revoked; others keep processing.
- **Static membership** (\`group.instance.id\` = a stable name like the pod name in a StatefulSet): a restarting consumer gets its old partitions back without a rebalance, if it returns within \`session.timeout.ms\`.
- **New consumer rebalance protocol (KIP-848)**, GA in Kafka **4.0** with \`group.protocol=consumer\`: the **broker** computes assignments incrementally; no global sync barrier. Supported by the Java client and recent librdkafka versions — check your client version.
- Keep processing per \`poll()\` short (lower \`max.poll.records\`) or move slow work off the poll thread, so you don't exceed \`max.poll.interval.ms\`.
- Use **rebalance callbacks** (\`on_assign\` / \`on_revoke\`) to commit offsets and flush state before losing partitions.
- Kubernetes: a rolling deploy of 10 pods can cause 10+ rebalances; static membership + cooperative-sticky smooths this.`,
      why: `During a rebalance affected partitions are not consumed, so alarms and dashboards stall. A consumer that takes too long per batch gets kicked out, its partitions move, the new owner re-reads uncommitted records, and the cycle repeats — a classic "rebalance storm" with exploding lag and duplicates.`,
      analogy: `A team of cashiers sharing checkout lanes. **Eager** rebalance: every time someone joins or leaves, **all** cashiers close their lanes, the manager reassigns lanes, then all reopen. **Cooperative**: only the lanes that change owner close briefly. **Static membership**: when a cashier goes on a 2-minute break, their lane is kept for them instead of being reassigned.`,
      code: [
        {
          title: 'Rebalance-friendly consumer (confluent-kafka)',
          lang: 'python',
          code: `import os
from confluent_kafka import Consumer

consumer = Consumer({
    "bootstrap.servers": "localhost:9092",
    "group.id": "bms-alarm-router",
    "group.instance.id": os.environ.get("POD_NAME", "alarm-router-0"),  # static membership
    "partition.assignment.strategy": "cooperative-sticky",
    "session.timeout.ms": 45000,
    "max.poll.interval.ms": 300000,
    "enable.auto.commit": False,
})

def on_assign(c, partitions):
    print("assigned:", [p.partition for p in partitions])

def on_revoke(c, partitions):
    # Commit what we've finished before the partitions move to someone else
    print("revoked:", [p.partition for p in partitions])
    try:
        c.commit(asynchronous=False)
    except Exception as exc:          # nothing to commit yet raises _NO_OFFSET
        print("commit on revoke skipped:", exc)

consumer.subscribe(["bms.alarms"], on_assign=on_assign, on_revoke=on_revoke)`,
        },
      ],
      output: `When a second pod starts, the log shows only the moving partitions being revoked (e.g. \`revoked: [3, 4, 5]\`) on the first pod and \`assigned: [3, 4, 5]\` on the second; partitions 0–2 keep flowing. If a pod restarts quickly with the same \`POD_NAME\`, no rebalance happens at all thanks to \`group.instance.id\`. The revoke callback commits progress so the new owner doesn't redo finished work.

Note: with cooperative-sticky in librdkafka, the incremental assign/unassign is handled for you when you pass callbacks to \`subscribe\`; if you call \`assign()\` yourself in callbacks, use \`incremental_assign\` / \`incremental_unassign\`.`,
      questions: [
        {
          q: 'What triggers a rebalance?',
          a: 'A member joining or leaving, a member missing heartbeats past `session.timeout.ms`, a member not calling poll within `max.poll.interval.ms`, or partition/subscription changes.',
        },
        {
          q: 'Eager vs cooperative rebalancing?',
          a: 'Eager revokes all partitions from all members and reassigns everything (stop-the-world). Cooperative only revokes partitions that move, so most consumption continues.',
        },
        {
          q: 'What is static membership?',
          a: 'Giving each consumer a stable `group.instance.id`. If it restarts within the session timeout, it gets the same partitions back without triggering a rebalance.',
        },
        {
          q: 'A consumer keeps getting kicked out of the group. Why?',
          a: 'Usually processing one poll\'s batch takes longer than `max.poll.interval.ms` (e.g. slow HTTP calls). Reduce `max.poll.records`, speed up processing, or process asynchronously while still polling (pause/resume).',
        },
      ],
      spoken: `"A rebalance is the group reassigning partitions when members join, leave or are considered dead — either missing heartbeats or not polling within max.poll.interval.ms. The old eager protocol stops all consumers, so frequent rebalances cause lag spikes and duplicates. I reduce that with cooperative-sticky assignment, so only moving partitions pause, and static membership with the pod name as group.instance.id, so restarts don't trigger rebalances. Kafka 4.0 also has the new broker-driven protocol from KIP-848. And I keep per-poll work short and commit in the revoke callback."`,
      mistakes: [
        'Doing a 10-minute backfill inside one poll loop iteration — exceeds `max.poll.interval.ms` and causes a rebalance loop.',
        'Mixing eager and cooperative assignors carelessly during an upgrade — switching needs a two-step rolling bounce.',
        'Not committing in `on_revoke`, so every rebalance reprocesses a big chunk.',
        'Follow-up trap: "Heartbeats are fine, but it still rebalances?" Heartbeats run on a background thread; `max.poll.interval.ms` is a separate check that your processing loop is alive.',
      ],
      takeaway: 'Rebalances pause consumption; use cooperative-sticky, static membership and short poll loops to keep them rare and cheap.',
    },
    {
      id: 'delivery-semantics',
      title: 'Delivery Semantics: At-Most, At-Least, Exactly-Once',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'At-most-once may lose, at-least-once may duplicate, exactly-once means each event affects the result once — usually achieved as at-least-once delivery plus idempotent processing.',
      what: `Networks fail and processes crash, so a system must choose what happens to a message in those moments:

- **At-most-once** — every message is delivered **0 or 1 times**. Never duplicates, but may **lose** messages. (Commit before processing; producer \`acks=0\`.)
- **At-least-once** — every message is delivered **1 or more times**. Never loses, but may **duplicate**. (Commit after processing; producer retries.) **The usual default.**
- **Exactly-once** — every message **affects the result once**, even if it is physically delivered more than once.

The honest statement: true exactly-once **delivery** over a network is impossible in general; what systems offer is **exactly-once processing (effects)** — duplicates happen but are made harmless.

#### Deeper version
How exactly-once is achieved in practice:
1. **Inside Kafka** (read from Kafka → process → write to Kafka): idempotent producer + **transactions** + consumers with \`isolation.level=read_committed\`. Kafka Streams turns this on with \`processing.guarantee=exactly_once_v2\`.
2. **Kafka → external system** (Postgres, Delta Lake, Planon API): Kafka transactions don't cover the external system. Use either
   - an **idempotent sink**: upsert / \`MERGE\` keyed by \`event_id\`, or a unique constraint + "ignore conflict", or an idempotency key in the API call; or
   - **store the offset together with the result** in the same database transaction, and on startup seek to the stored offset.
3. **Spark Structured Streaming** to Delta Lake: checkpoints (offsets + state) + Delta's transactional, idempotent commits give end-to-end exactly-once for the Delta sink. \`foreachBatch\` is only exactly-once if your batch write is idempotent (e.g. \`MERGE\`, or Delta's \`txnAppId\`/\`txnVersion\` options).
4. Cloud: Google Pub/Sub has an **exactly-once delivery** option for pull subscriptions (within a region, based on ack IDs); Event Hubs and Kinesis are at-least-once — dedupe downstream.`,
      why: `Duplicated meter readings double-count energy use in ESG reports; lost BMS alarms mean a failed chiller goes unnoticed. You must know which guarantee each pipeline needs and how to get it cheaply — interviewers love asking "how do you guarantee exactly-once?" to see if you know the nuance.`,
      analogy: `Sending an important letter:
- **At-most-once**: post it once, never check. It may get lost.
- **At-least-once**: keep sending copies until you get a receipt. The recipient may get two copies.
- **Exactly-once (effect)**: keep sending copies, but each has a reference number; the recipient files it only if that number is new. Two copies arrive, one is filed.`,
      code: [
        {
          title: 'The three semantics as commit order',
          lang: 'python',
          code: `processed = []          # the "database"
committed = {"offset": 0}
seen_ids = set()        # for the idempotent version
log = [{"id": "e1", "kwh": 5}, {"id": "e2", "kwh": 7}, {"id": "e3", "kwh": 3}]

def run(mode, crash_at):
    """Process the log once, 'crash' at crash_at, then restart from the commit."""
    for attempt in range(2):
        i = committed["offset"]
        while i < len(log):
            event = log[i]
            if mode == "at-most-once":
                committed["offset"] = i + 1          # commit first
            if attempt == 0 and i == crash_at:
                break                                # crash!
            if mode == "exactly-once-effect" and event["id"] in seen_ids:
                pass                                 # duplicate -> ignore
            else:
                processed.append(event["kwh"])
                seen_ids.add(event["id"])
            if mode != "at-most-once":
                committed["offset"] = i + 1          # commit after
            i += 1

for mode in ("at-most-once", "at-least-once", "exactly-once-effect"):
    processed.clear(); seen_ids.clear(); committed["offset"] = 0
    run(mode, crash_at=1)                   # crash while handling e2
    print(f"{mode:20} total kWh = {sum(processed)}  (correct = 15)")`,
        },
      ],
      output: `\`\`\`text
at-most-once         total kWh = 8  (correct = 15)
at-least-once        total kWh = 15  (correct = 15)
exactly-once-effect  total kWh = 15  (correct = 15)
\`\`\`

The crash happens at \`e2\`, before it is processed. **At-most-once** already committed offset 2, so after the restart \`e2\` is skipped → 8 kWh, data lost. **At-least-once** had not committed, so \`e2\` is re-read → correct. To see a duplicate with at-least-once, imagine the crash happening *after* processing but *before* the commit: \`e2\` would be counted twice (22 kWh). The **idempotent** version would ignore the second \`e2\` because its \`id\` is already in \`seen_ids\` — that is the practical way to get exactly-once effects.`,
      questions: [
        {
          q: 'Explain at-most-once, at-least-once and exactly-once.',
          a: 'At-most-once: may lose, never duplicates (commit before processing). At-least-once: never loses, may duplicate (commit after processing). Exactly-once: each event affects the result once, typically at-least-once delivery plus idempotent or transactional processing.',
        },
        {
          q: 'How do you get exactly-once from Kafka into Postgres?',
          a: 'Either upsert keyed by a unique event ID so replays are harmless, or store the consumed offsets in the same Postgres transaction as the data and seek to them on restart.',
        },
        {
          q: 'Does Kafka support exactly-once?',
          a: 'Yes, for read-process-write within Kafka: idempotent producer, transactions that atomically write outputs and consumer offsets, and `read_committed` consumers. It does not automatically cover external systems.',
        },
        {
          q: 'Which semantics would you choose for BMS alarms?',
          a: 'At-least-once with an idempotent consumer: losing an alarm is unacceptable, and a duplicate is easy to ignore by alarm ID or by checking for an open work order.',
        },
      ],
      spoken: `"At-most-once means a message is processed zero or one times — I commit before processing, so a crash loses it. At-least-once means one or more times — I commit after processing, so a crash causes a re-read and a possible duplicate; it's the default I use. Exactly-once really means exactly-once effects: inside Kafka I get it with the idempotent producer, transactions and read_committed consumers, and towards external systems I make the sink idempotent, for example a MERGE on event ID into Delta Lake, or store offsets in the same database transaction. For alarms, at-least-once plus dedup by alarm ID is the pragmatic choice."`,
      mistakes: [
        'Claiming "Kafka gives exactly-once to my database out of the box". Transactions stop at Kafka\'s boundary.',
        'Using at-most-once for anything important just because it is simpler.',
        'Deduplicating with an in-memory set only — it is lost on restart and not shared between consumers. Use a database constraint, a Delta MERGE or a keyed state store with a TTL.',
        'Follow-up trap: "Exactly-once delivery is impossible — so why does Kafka advertise it?" Kafka provides exactly-once processing semantics through transactions; messages may be physically resent, but the committed result reflects each once.',
      ],
      takeaway: 'Default to at-least-once + idempotent processing; use Kafka transactions only for Kafka-to-Kafka pipelines.',
    },
    {
      id: 'ordering-guarantees',
      title: 'Ordering Guarantees',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Kafka orders records only within a partition; keep related events on one key, keep idempotence on, and don\'t break order with parallel processing or retries to other topics.',
      what: `**What Kafka promises:** records in **one partition** are stored and delivered in the order they were written. Nothing is promised **across** partitions.

So "ordering" in practice means **"ordering per key"**: if every event for \`device_id = T-104\` has key \`T-104\`, they share a partition and are read in order.

Ordering can still break in these places:
1. **Producer retries** without idempotence and with several in-flight requests: batch 1 fails, batch 2 succeeds, batch 1 is retried → 2 before 1. Fix: \`enable.idempotence=true\`.
2. **Changing the partition count** — keys move to new partitions.
3. **Consumer-side parallelism** — processing a partition's records in a thread pool finishes them out of order.
4. **Retry topics / DLQs** — moving a failed event aside and continuing means later events for the same key are processed first.
5. **Multiple producers** for the same key (two gateways) — Kafka orders by **arrival at the broker**, not by event time.

#### Deeper version
- **Event-time ordering is your job.** Kafka orders by write order. Sensor data can arrive late (gateway buffering), so consumers that care should compare \`event_time\` (or a per-device **sequence number**) and handle late or stale updates — e.g. "only update the latest state if the new event_time is newer".
- **Ordered parallel processing:** process different **keys** in parallel but each key sequentially (key-based worker sharding). Confluent's **Parallel Consumer** library (Java) does exactly this.
- **Retry while keeping order**: when an event for key K goes to a retry topic, either block the partition (simple, hurts throughput) or **park all later events for K** until the failed one is resolved.
- **Cloud services:** Pub/Sub orders only with **ordering keys** enabled on the subscription (and publishing to one region); Event Hubs orders per partition (use a partition key); Kinesis orders per shard (partition key → shard).
- Global ordering across the whole topic needs **1 partition** — which kills parallelism. Almost never the right answer.`,
      why: `For building data order often matters: "door open" then "door closed" processed backwards leaves a door shown as open; an "alarm cleared" processed before "alarm raised" leaves a phantom alarm and an unnecessary Planon work order; HVAC setpoint changes must apply in order.`,
      analogy: `Several checkout lanes (partitions) at a supermarket. Customers in **one lane** are served in order, but you can't say whether the customer in lane 1 finished before the customer in lane 4. If you want a family (one key) to stay in order, send the whole family to the same lane.`,
      code: [
        {
          title: 'Process keys in parallel, each key in order',
          lang: 'python',
          code: `import asyncio
import random
from collections import defaultdict

events = [  # (key, seq) - all from one partition, in partition order
    ("door-1", 1), ("door-2", 1), ("door-1", 2), ("door-3", 1),
    ("door-2", 2), ("door-1", 3), ("door-3", 2),
]

async def handle(key, seq, results):
    await asyncio.sleep(random.uniform(0, 0.02))   # variable work time
    results[key].append(seq)

async def worker(queue, results):
    while True:
        key, seq = await queue.get()
        await handle(key, seq, results)
        queue.task_done()

async def main(n_workers=3):
    queues = [asyncio.Queue() for _ in range(n_workers)]
    results = defaultdict(list)
    tasks = [asyncio.create_task(worker(q, results)) for q in queues]
    for key, seq in events:
        # same key -> same worker queue -> sequential for that key
        # (built-in hash() is fine inside one process; use a stable hash across processes)
        queues[hash(key) % n_workers].put_nowait((key, seq))
    await asyncio.gather(*(q.join() for q in queues))
    for t in tasks:
        t.cancel()
    return dict(results)

print(asyncio.run(main()))`,
        },
        {
          title: 'Ignore stale updates by event time',
          lang: 'sql',
          code: `-- Latest state per device: only overwrite if the incoming event is newer
INSERT INTO device_latest_state (device_id, metric, value, event_time)
VALUES ('T-104', 'temperature_c', 22.6, '2026-03-04T10:15:03Z')
ON CONFLICT (device_id, metric) DO UPDATE
SET value = EXCLUDED.value,
    event_time = EXCLUDED.event_time
WHERE device_latest_state.event_time < EXCLUDED.event_time;  -- late/old events are ignored`,
        },
      ],
      output: `The asyncio demo prints something like:

\`\`\`text
{'door-1': [1, 2, 3], 'door-2': [1, 2], 'door-3': [1, 2]}
\`\`\`

The dict's key order may change between runs (work times are random), but **each key's sequence is always in order**, because one key always goes to the same worker queue and a worker handles one item at a time. Different keys run concurrently, so you get parallelism without breaking per-key ordering.

The SQL upsert keeps a "latest state" table correct even when events arrive late: an old reading arriving after a newer one does not overwrite it.`,
      questions: [
        {
          q: 'What ordering does Kafka guarantee?',
          a: 'Ordering within a partition, in the order the broker received the records. There is no ordering across partitions.',
        },
        {
          q: 'How do you keep all events of one device in order?',
          a: 'Use the device ID as the key so they go to one partition, keep the producer idempotent so retries don\'t reorder, don\'t change the partition count casually, and process each key sequentially on the consumer.',
        },
        {
          q: 'How can you scale a consumer without breaking per-key order?',
          a: 'Add partitions/consumers, or inside one consumer shard work by key: different keys in parallel, same key sequentially. Commit only offsets below which everything is done.',
        },
        {
          q: 'Two gateways send readings for the same sensor. Is the order correct?',
          a: 'Kafka orders by arrival, not event time, so it may not match reality. Use event time or a device sequence number and ignore stale updates.',
        },
      ],
      spoken: `"Kafka only guarantees order inside a partition. So I think in terms of ordering per key: I key events by device ID or alarm ID so all related events land in the same partition. Then I protect that order end to end: idempotent producer so retries can't reorder, no casual partition increases, and on the consumer I parallelise across keys but process each key sequentially. And because Kafka orders by arrival, not by when the sensor measured it, I still compare event time when updating latest state, so late readings don't overwrite newer ones."`,
      mistakes: [
        'Asking for "global ordering" and creating a single-partition topic for all sensors — no scalability.',
        'Processing a partition\'s records with `Promise.all` and assuming order is kept.',
        'Sending a failed event to a retry topic while later events for the same key carry on — the order for that key is now broken.',
        'Follow-up trap: "Is order guaranteed when the producer has max.in.flight=5?" Yes, if idempotence is enabled; without it, retries can reorder batches.',
      ],
      takeaway: 'Ordering is per partition, so think per key — and protect it at the producer, the partition count and the consumer.',
    },
    {
      id: 'partition-keys-sensor-data',
      title: 'Choosing Partition Keys for Sensor Data & Hot Partitions',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Pick the key that matches your ordering need with enough distinct, evenly-busy values — usually device_id for telemetry; building_id only when you need per-building order and the load is even.',
      what: `The partition key decides **two things at once**: what stays **in order** and how evenly load is **spread**.

Common candidates for building data:
- **\`device_id\`** — thousands of distinct values, each device sends at a similar rate → **even spread**, and each device's readings are ordered. **Best default for raw telemetry.**
- **\`building_id\`** — keeps all events of a building together (handy for per-building aggregation), but only a few hundred values and **very uneven sizes** (a big store or DC has 20× the sensors of a small office) → **hot partitions**.
- **\`site_id\`** — even fewer values; usually too coarse.
- **\`null\` (no key)** — perfect spread, no ordering. Fine for independent events where order doesn't matter.

A **hot partition** is one partition getting far more traffic than the others. Its consumer falls behind (lag grows) while others idle, and you can't fix it by adding consumers because **one partition = one consumer**.

#### Deeper version
Rules of thumb:
- Key by the **smallest unit that needs ordering**. Telemetry: device (or device + metric). Alarms: \`alarm_id\` or \`equipment_id\`. Work orders: \`work_order_id\`.
- Need many distinct values (cardinality ≫ partitions, ideally 10–100×) and **even activity** per value.
- If you need per-building aggregates, you **don't need** the building key on the raw topic — a stream processor can **re-key/repartition** (\`groupBy(building_id)\`), or aggregate in Spark by \`building_id\` regardless of Kafka partitioning.
- Fixing a hot key:
  - **Salting / composite key**: \`building_id + "-" + (hash(device_id) % 8)\` spreads a big building over 8 sub-keys (order is then only per sub-key).
  - Separate topic for the very noisy source (e.g. high-frequency power-quality meters at 1 Hz).
  - Custom partitioner that maps known large buildings to dedicated partitions.
- **Watch out:** the hash is \`hash(key) % partitions\` — changing partition count remaps keys. Choose enough partitions up front.
- Measure skew: per-partition bytes-in and per-partition consumer lag. A max/mean ratio above ~2 is worth fixing.`,
      why: `This is a classic design question for an IoT role: "You have 400 buildings and 500k sensors — what key do you use?" A wrong key makes one consumer permanently behind (stale dashboards for the biggest stores), or breaks ordering for devices. Re-keying later means migrating topics, so it's worth getting right.`,
      analogy: `Assigning supermarket customers to checkout lanes by **family surname** (device_id): lots of surnames, so lanes stay balanced. Assigning by **town** (building_id): the customers from the big city all queue in one lane while the lane for the small village is empty. Salting = "big-city customers use lanes 3a–3h depending on their house number".`,
      code: [
        {
          title: 'Measure skew: device_id vs building_id vs salted key',
          lang: 'python',
          code: `import random
import zlib
from collections import Counter

random.seed(7)
PARTITIONS = 12

# 40 buildings; a few are huge (distribution centres), most are small
buildings = {f"B{i:02d}": (2000 if i < 3 else 100) for i in range(40)}
devices = [(b, f"{b}-D{d}") for b, n in buildings.items() for d in range(n)]

def part(key):                     # stable hash, like a Kafka partitioner
    return zlib.crc32(key.encode()) % PARTITIONS

def skew(key_fn):
    load = Counter(part(key_fn(b, d)) for b, d in devices)   # 1 msg/device
    counts = [load.get(p, 0) for p in range(PARTITIONS)]
    return max(counts) / (sum(counts) / PARTITIONS)

def salted(b, d):
    return f"{b}-{zlib.crc32(d.encode()) % 8}"

print(f"key=device_id   max/mean = {skew(lambda b, d: d):.2f}")
print(f"key=building_id max/mean = {skew(lambda b, d: b):.2f}")
print(f"key=salted      max/mean = {skew(salted):.2f}")`,
        },
      ],
      output: `Output (CRC32 is deterministic, so you get exactly this):

\`\`\`text
key=device_id   max/mean = 1.05
key=building_id max/mean = 5.20
key=salted      max/mean = 1.95
\`\`\`

With \`device_id\`, ~9,700 keys spread almost perfectly (1.05 = the busiest partition has 5% more than average). With \`building_id\`, only 40 keys, and the three 2,000-sensor buildings dominate their partitions: the busiest partition carries **5×** the average, so its consumer is the bottleneck no matter how many pods you add. **Salting** each building into 8 sub-keys cuts the skew to about 2×; with 32 buckets it drops to about 1.3×. The trade-off: more buckets = better balance but a building's data is spread over more keys (ordering only per sub-key).`,
      questions: [
        {
          q: 'What partition key would you use for building sensor telemetry?',
          a: '`device_id` (or device + metric): high cardinality, similar rates per device, and it gives per-device ordering, which is what most consumers need. Per-building aggregation can be done downstream by grouping on `building_id`.',
        },
        {
          q: 'What is a hot partition and how do you detect it?',
          a: 'A partition with much more traffic than others, usually from a skewed key. Detect it via per-partition bytes-in/messages-in metrics and one partition\'s lag growing while others are fine.',
        },
        {
          q: 'How do you fix a hot key?',
          a: 'Choose a finer key, salt the key (key + bucket number) accepting weaker ordering, give the noisy source its own topic, or use a custom partitioner for known large keys.',
        },
        {
          q: 'When would building_id be a good key?',
          a: 'When a consumer truly needs all events of a building in order (e.g. a per-building state machine), buildings have similar volumes, and there are many more buildings than partitions.',
        },
      ],
      spoken: `"The key decides ordering and load balance at the same time. For raw telemetry I'd key by device ID: there are thousands of devices with similar rates, so partitions stay even, and each device's readings stay in order. Building ID looks attractive for per-building aggregation, but there are few buildings and very uneven sizes, so a big distribution centre becomes a hot partition whose consumer always lags. I'd aggregate by building downstream instead, or salt the building key if I really need it. I'd check skew with per-partition throughput and lag metrics."`,
      mistakes: [
        'Keying by `site_id` or `building_id` "because dashboards are per building" — creates hot partitions.',
        'Keying by timestamp or a constant value — everything lands in one or a few partitions.',
        'Salting a key and then still expecting strict per-building ordering.',
        'Follow-up trap: "Can you just add partitions to fix the hot partition?" No — the hot key still hashes to a single partition; you must change the key.',
      ],
      takeaway: 'Key by the smallest unit that needs ordering, with high cardinality and even load — usually device_id, not building_id.',
    },
    {
      id: 'schemas-registry',
      title: 'Schemas: Avro, Protobuf, JSON Schema & Schema Registry',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'A schema is the contract for event structure; a Schema Registry stores versions and enforces compatibility so producers can evolve events without breaking consumers.',
      what: `Kafka only stores **bytes** — it doesn't know or care what's inside. A **schema** is a formal description of an event's fields and types (like a Mongoose schema, but shared between teams and languages).

Three common formats:
- **Avro** — compact binary, schema written in JSON, great support for evolution; the classic Kafka choice.
- **Protobuf** (Protocol Buffers) — Google's compact binary format, schema in \`.proto\` files, generates code for many languages, also used by gRPC.
- **JSON Schema** — validates plain JSON; human-readable but bigger messages and weaker evolution rules.

A **Schema Registry** (Confluent Schema Registry, Apicurio, AWS Glue Schema Registry, Azure Schema Registry in Event Hubs) is a service that:
1. stores every **version** of each schema under a **subject** (usually \`<topic>-value\`),
2. gives each schema an **ID**; the producer puts the ID in the message instead of the whole schema,
3. checks **compatibility** when a new version is registered — and rejects breaking changes.

#### Deeper version
**Wire format (Confluent):** byte 0 = magic byte \`0\`, bytes 1–4 = schema ID (big-endian int), then the Avro/Protobuf/JSON payload. Consumers fetch the schema by ID (and cache it).

**Compatibility modes:**
| Mode | Meaning | Who upgrades first |
| --- | --- | --- |
| **BACKWARD** (default) | new schema can read data written with the previous one | consumers |
| **FORWARD** | old schema can read data written with the new one | producers |
| **FULL** | both directions | either |
| \`*_TRANSITIVE\` | checked against **all** earlier versions, not only the last | — |
| **NONE** | no checks | — |

Safe changes in Avro: **add a field with a default**, remove a field that had a default. Breaking: rename a field (unless using aliases), change a type incompatibly, add a required field without default.

In Protobuf: never reuse field numbers; add new optional fields; mark removed numbers as \`reserved\`.

Other points: schema validation can also be enforced broker-side in Confluent Server/Cloud; data contracts can add rules (e.g. "value must be between -50 and 150"); Databricks reads Avro/Protobuf from Kafka with \`from_avro\`/\`from_protobuf\` and can integrate with Schema Registry.`,
      why: `Without schemas, one gateway firmware update that renames \`value\` to \`val\` or sends temperatures as strings silently breaks every consumer — dashboards, Delta ingestion, ML features. With dozens of building systems (BMS vendors, meters, Planon), a registry with compatibility checks turns "it broke in production" into "the producer's CI build failed".`,
      analogy: `A schema is the **form template** everyone agrees to fill in. The Schema Registry is the **forms office**: it keeps every version of the form, gives each a number (so letters just say "form v7" instead of attaching the whole template), and refuses to publish a new version that would confuse people still using the old one.`,
      code: [
        {
          title: 'Avro schema for a sensor reading (v2 adds a field safely)',
          lang: 'json',
          code: `{
  "type": "record",
  "name": "SensorReading",
  "namespace": "com.example.buildings",
  "fields": [
    { "name": "event_id",    "type": "string" },
    { "name": "building_id", "type": "string" },
    { "name": "device_id",   "type": "string" },
    { "name": "metric",      "type": "string" },
    { "name": "value",       "type": "double" },
    { "name": "event_time",  "type": { "type": "long", "logicalType": "timestamp-millis" } },
    { "name": "unit",        "type": ["null", "string"], "default": null }
  ]
}`,
        },
        {
          title: 'Produce Avro with Schema Registry (confluent-kafka)',
          lang: 'python',
          code: `import time
import uuid
from confluent_kafka import Producer
from confluent_kafka.schema_registry import SchemaRegistryClient
from confluent_kafka.schema_registry.avro import AvroSerializer
from confluent_kafka.serialization import SerializationContext, MessageField

with open("sensor_reading.avsc") as f:
    schema_str = f.read()

registry = SchemaRegistryClient({"url": "http://localhost:8081"})
serialize = AvroSerializer(registry, schema_str)   # registers the schema on first use
producer = Producer({"bootstrap.servers": "localhost:9092", "enable.idempotence": True})

topic = "building.sensor.readings.avro"
reading = {
    "event_id": str(uuid.uuid4()),
    "building_id": "B12",
    "device_id": "T-104",
    "metric": "temperature_c",
    "value": 22.4,
    "event_time": int(time.time() * 1000),
    "unit": "C",
}
producer.produce(
    topic,
    key=reading["device_id"],
    value=serialize(reading, SerializationContext(topic, MessageField.VALUE)),
)
producer.flush()`,
        },
        {
          title: 'Set and test compatibility (Schema Registry REST API)',
          lang: 'bash',
          code: `# Require FULL_TRANSITIVE compatibility for this subject
curl -X PUT -H "Content-Type: application/vnd.schemaregistry.v1+json" \\
  --data '{"compatibility": "FULL_TRANSITIVE"}' \\
  http://localhost:8081/config/building.sensor.readings.avro-value

# Would this new schema be accepted? (run in CI before deploying the producer)
curl -X POST -H "Content-Type: application/vnd.schemaregistry.v1+json" \\
  --data "{\\"schema\\": $(jq -Rs . < sensor_reading_v3.avsc)}" \\
  http://localhost:8081/compatibility/subjects/building.sensor.readings.avro-value/versions/latest
# -> {"is_compatible": true}`,
        },
      ],
      output: `The Avro schema's new \`unit\` field is a union with \`null\` and a **default**, so it is both backward- and forward-compatible: old consumers ignore it, new consumers reading old data get \`null\`.

The Python producer serialises the dict into Avro binary; the first call registers the schema under the subject \`building.sensor.readings.avro-value\` and gets back an ID. Each message is then: magic byte + 4-byte schema ID + compact binary — much smaller than JSON, with no field names repeated.

The \`curl\` compatibility check returns \`{"is_compatible": false}\` if, say, someone renamed \`value\` — perfect for a CI gate before a producer deploy.`,
      questions: [
        {
          q: 'Why use a Schema Registry?',
          a: 'It is a central store of versioned schemas that enforces compatibility rules, so producers can\'t publish breaking changes, and messages carry only a small schema ID instead of the full schema.',
        },
        {
          q: 'Explain BACKWARD vs FORWARD compatibility.',
          a: 'BACKWARD: consumers using the new schema can read data written with the old one, so you upgrade consumers first. FORWARD: consumers with the old schema can read data written with the new one, so you upgrade producers first. FULL is both.',
        },
        {
          q: 'Avro vs Protobuf vs JSON Schema?',
          a: 'Avro: compact, excellent evolution, the Kafka/Hadoop classic. Protobuf: compact, great code generation and gRPC ecosystem. JSON Schema: human-readable, easy debugging, but larger payloads and weaker evolution guarantees.',
        },
        {
          q: 'Which schema changes are safe in Avro?',
          a: 'Adding a field with a default and removing a field that had a default. Renaming without an alias, changing types incompatibly, or adding a field without a default break compatibility.',
        },
      ],
      spoken: `"Kafka only stores bytes, so the schema is the contract between producers and consumers. I'd use Avro or Protobuf with a Schema Registry: every version is stored under a subject, messages carry just a 4-byte schema ID, and the registry rejects incompatible changes. The default mode is BACKWARD — new readers can read old data — and for long-lived topics I like FULL_TRANSITIVE. The practical rule is: add optional fields with defaults, never rename or retype. I'd also run the compatibility check in CI, so a gateway or BMS integration change fails the build instead of breaking the data lake."`,
      mistakes: [
        'Shipping free-form JSON between many teams with no contract — silent breakage.',
        'Adding a new required field without a default — breaks backward compatibility.',
        'Reusing a Protobuf field number for a different field — old data is decoded as the wrong field.',
        'Follow-up trap: "What subject naming strategy?" Default TopicNameStrategy (`<topic>-value`) = one schema per topic. RecordNameStrategy / TopicRecordNameStrategy allow several event types in one topic.',
      ],
      takeaway: 'Schemas are contracts; a registry stores versions, puts a schema ID in each message and blocks breaking changes.',
    },
    {
      id: 'kafka-connect-debezium',
      title: 'Kafka Connect, Connectors & Debezium CDC',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Kafka Connect moves data between Kafka and other systems using configurable connectors (no custom code); Debezium is a source connector that streams database changes (CDC) from the transaction log.',
      what: `**Kafka Connect** is a framework (part of Apache Kafka) for **moving data in and out of Kafka without writing producer/consumer code**. You run Connect **workers** and submit **connector** configurations as JSON through a REST API.

- **Source connector**: external system → Kafka (e.g. a database, MQTT broker, files).
- **Sink connector**: Kafka → external system (e.g. S3/ADLS/GCS, Elasticsearch, JDBC databases, Snowflake).
- **Tasks**: a connector is split into tasks that run in parallel across workers.
- **Converters**: turn bytes into Connect records (JSON, Avro + Schema Registry, Protobuf).
- **SMTs (Single Message Transforms)**: small per-record changes — rename a field, add a timestamp, route to another topic.

**CDC (Change Data Capture)** = capturing every insert/update/delete in a database as an event. **Debezium** is the best-known open-source CDC tool: it reads the database's **transaction log** (Postgres WAL via logical replication, MySQL binlog, SQL Server CDC tables, MongoDB change streams, Oracle) and writes one event per row change to Kafka.

#### Deeper version
- **Log-based CDC vs polling**: polling (\`SELECT ... WHERE updated_at > ?\`) misses deletes and intermediate updates and loads the DB; log-based CDC captures every change, in commit order, with low overhead.
- A Debezium event has \`before\`, \`after\`, \`op\` (\`c\` create, \`u\` update, \`d\` delete, \`r\` snapshot read), \`source\` (table, LSN, transaction) and \`ts_ms\`. Deletes are followed by a **tombstone** so compacted topics can drop the key.
- On first start Debezium takes an **initial snapshot** of existing rows, then streams changes. **Incremental snapshots** let you re-snapshot tables without stopping streaming.
- Connect runs in **distributed mode** (workers share config/offsets/status in Kafka topics) for production; standalone mode is for dev.
- Error handling: \`errors.tolerance=all\` + \`errors.deadletterqueue.topic.name\` (sink connectors) sends bad records to a DLQ instead of killing the task.
- Managed: Confluent Cloud connectors, **MSK Connect**, Azure Event Hubs supports Kafka Connect against its Kafka endpoint; Debezium Server can write to Pub/Sub, Kinesis or Event Hubs without Kafka.
- On Databricks, you can also get CDC from Delta tables themselves via **Change Data Feed**, and Lakeflow Connect offers managed ingestion connectors (check current availability per source).
- Postgres CDC requires \`wal_level=logical\` and a replication slot; a stuck connector makes the slot **retain WAL** and can fill the DB disk — monitor it.`,
      why: `In a building platform, much important data sits in **databases** — Planon's IWMS database (if direct access is allowed), asset registers, lease and space data. CDC turns those tables into real-time event streams (e.g. "room 3.12 reassigned to team X", "work order closed") without changing the source application and without nightly full exports. Connect sinks then land Kafka topics into the lake with no custom code.`,
      analogy: `Kafka Connect is a set of **standard plumbing fittings**: instead of welding your own pipe between every system, you screw on a ready-made adapter. Debezium is a **CCTV camera pointed at the database's diary** (transaction log): every time the database writes "row 42 changed", the camera reports it, without disturbing the database's work.`,
      code: [
        {
          title: 'Debezium Postgres source connector config',
          lang: 'json',
          code: `{
  "name": "assets-db-cdc",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "assets-db.internal",
    "database.port": "5432",
    "database.user": "debezium",
    "database.password": "\${file:/opt/secrets/db.properties:password}",
    "database.dbname": "assets",
    "topic.prefix": "assets",
    "plugin.name": "pgoutput",
    "slot.name": "debezium_assets",
    "table.include.list": "public.equipment,public.rooms",
    "snapshot.mode": "initial",
    "key.converter": "io.confluent.connect.avro.AvroConverter",
    "key.converter.schema.registry.url": "http://schema-registry:8081",
    "value.converter": "io.confluent.connect.avro.AvroConverter",
    "value.converter.schema.registry.url": "http://schema-registry:8081"
  }
}`,
        },
        {
          title: 'Deploy it and check status (Connect REST API)',
          lang: 'bash',
          code: `curl -X POST -H "Content-Type: application/json" \\
  --data @assets-db-cdc.json http://connect:8083/connectors

curl http://connect:8083/connectors/assets-db-cdc/status
# {"connector":{"state":"RUNNING"},"tasks":[{"id":0,"state":"RUNNING"}]}`,
        },
        {
          title: 'A Debezium change event (value, simplified)',
          lang: 'json',
          code: `{
  "before": { "id": 42, "room_id": "3.12", "status": "OK" },
  "after":  { "id": 42, "room_id": "3.12", "status": "FAULT" },
  "op": "u",
  "ts_ms": 1772619303000,
  "source": { "connector": "postgresql", "db": "assets", "table": "equipment", "lsn": 2436523616 }
}`,
        },
      ],
      output: `Posting the config starts the connector: Debezium snapshots \`equipment\` and \`rooms\`, then streams every change to topics named \`<topic.prefix>.<schema>.<table>\` — \`assets.public.equipment\` and \`assets.public.rooms\`. The \`\${file:...}\` syntax is a Connect **config provider** reading the password from a mounted secret, so it isn't stored in plain text in the connector config.

The change event shows equipment 42 going from \`OK\` to \`FAULT\` (\`op: "u"\`). A consumer can turn that into a "maintenance needed" workflow without touching the asset application at all.`,
      questions: [
        {
          q: 'What is Kafka Connect and why use it?',
          a: 'A framework for streaming data between Kafka and other systems with reusable, configurable connectors, handling scaling, offsets, retries and converters for you — so you don\'t write and operate custom producer/consumer code for standard integrations.',
        },
        {
          q: 'What is CDC and why is log-based CDC better than polling?',
          a: 'Change Data Capture turns database changes into events. Log-based CDC reads the transaction log, so it captures every insert, update and delete in order with low load, while polling misses deletes and intermediate states.',
        },
        {
          q: 'What does a Debezium event contain?',
          a: '`before` and `after` row images, the operation (`c`, `u`, `d`, `r`), a timestamp and source metadata like table and log position. Deletes are followed by a tombstone.',
        },
        {
          q: 'What can go wrong with Postgres CDC?',
          a: 'If the connector stops, its replication slot keeps WAL on the database server, which can fill the disk. Monitor slot lag and drop unused slots. Also schema changes and large initial snapshots need planning.',
        },
      ],
      spoken: `"Kafka Connect is Kafka's integration framework: instead of writing custom producers and consumers, I deploy source and sink connectors as JSON configs, and Connect handles parallel tasks, offsets, retries and converters with Schema Registry. Debezium is a source connector for change data capture — it reads the database transaction log, like the Postgres WAL, and emits an event for every insert, update and delete with before and after images. That's how I'd stream changes from an asset or IWMS database into the platform without touching the application, and I'd watch replication slot lag closely."`,
      mistakes: [
        'Putting database passwords in plain text in connector JSON — use config providers or a secrets manager.',
        'Forgetting that a paused/failed Debezium connector makes Postgres retain WAL and fill the disk.',
        'Using query-based polling CDC and wondering why deletes never show up.',
        'Follow-up trap: "Can you CDC Planon\'s SaaS database directly?" Usually not — SaaS IWMS products expose APIs/exports, not DB logs. Then you poll the API incrementally or use its webhooks/integration features. Check what the vendor supports.',
      ],
      takeaway: 'Connect = configurable plumbing in and out of Kafka; Debezium = every DB row change as an event, from the transaction log.',
    },
    {
      id: 'dlq-retries-poison',
      title: 'Retries, Dead-Letter Queues & Poison Messages',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Retry transient failures with backoff, send messages that keep failing (poison messages) to a dead-letter topic with error details, and never let one bad message block a partition forever.',
      what: `A **poison message** is a message that fails **every** time you process it — bad JSON, a value of \`"NaN"\`, an unknown device ID, a schema mismatch. In a log-based system the consumer processes a partition in order, so a poison message can **block the whole partition forever** (retry, crash, restart, retry…).

Two kinds of failures:
- **Transient** — temporary: Planon API timeout, DB connection lost, HTTP 503. → **Retry** with **exponential backoff** (wait 1 s, 2 s, 4 s…, plus random **jitter**).
- **Permanent** — will never succeed: invalid data, HTTP 400, validation error. → **Don't retry**; send to a **dead-letter queue/topic (DLQ)** and move on.

A **DLQ** is a separate topic (e.g. \`bms.alarms.dlq\`) holding failed messages **plus why they failed** (headers: error, stack trace, original topic/partition/offset, attempt count) so someone can inspect, fix and **replay** them.

#### Deeper version
- **Non-blocking retries with retry topics**: on failure, publish to \`orders.retry.1m\`, then \`.retry.10m\`, then \`.dlq\`. Separate consumers read retry topics and wait until the message is due. Keeps the main partition flowing — but **breaks per-key ordering** (see ordering topic).
- **Blocking retries**: retry in place a few times (pause the partition with \`consumer.pause()\` so you still \`poll()\` and stay in the group). Preserves order; one bad dependency stalls the partition.
- **Circuit breaker**: if Planon is down, *every* message fails — that's not poison. Stop consuming (pause) until the dependency recovers instead of dumping everything into the DLQ.
- **Deserialisation errors** happen before your code runs — handle them explicitly (catch serializer errors; Kafka Connect: \`errors.tolerance=all\` + \`errors.deadletterqueue.topic.name\`; Spark: parse with \`from_json\` and route rows where the result is null to a quarantine table).
- Cloud equivalents: **Pub/Sub dead-letter topics** (max delivery attempts 5–100), **Service Bus** dead-letter sub-queue (max delivery count), **SQS redrive policy**; Event Hubs and Kinesis have no built-in DLQ — build it.
- **Alert on DLQ size**. A DLQ nobody watches is just a slower way to lose data. Build a replay tool (DLQ → original topic) with care for duplicates.`,
      why: `In production some data is always bad: a BMS vendor sends a malformed payload, a sensor reports 6553.5 °C (an overflow code), a Planon API returns 400 for a closed building. Without a retry/DLQ strategy you either **lose** these silently or **block** all alarms behind them — both are unacceptable for facilities operations.`,
      analogy: `A post office sorting line. If one parcel has a smudged address, the worker doesn't stop the entire line forever; they put it on the **"problem parcels" shelf** (DLQ) with a note saying what was wrong, and keep sorting. If the delivery van is simply late (transient), they wait a bit and try again. If **no** vans are coming (outage), they pause the line rather than filling the problem shelf with good parcels.`,
      code: [
        {
          title: 'Consumer with retry + backoff + DLQ (confluent-kafka)',
          lang: 'python',
          code: `import json
import random
import time
import traceback
from confluent_kafka import Consumer, Producer

class PermanentError(Exception):
    """Bad data - retrying will never help."""

consumer = Consumer({"bootstrap.servers": "localhost:9092", "group.id": "alarm-to-workorder",
                     "enable.auto.commit": False, "auto.offset.reset": "earliest"})
dlq = Producer({"bootstrap.servers": "localhost:9092", "enable.idempotence": True})
consumer.subscribe(["bms.alarms"])

def create_work_order(alarm):
    if "equipment_id" not in alarm:
        raise PermanentError("missing equipment_id")
    # call the IWMS API here; a timeout would raise a normal (transient) exception
    print("work order for", alarm["equipment_id"])

def send_to_dlq(msg, exc, attempts):
    dlq.produce("bms.alarms.dlq", key=msg.key(), value=msg.value(), headers={
        "error": f"{type(exc).__name__}: {exc}",
        "stack": traceback.format_exc()[-1000:],
        "orig-topic": msg.topic(), "orig-partition": str(msg.partition()),
        "orig-offset": str(msg.offset()), "attempts": str(attempts),
    })
    dlq.flush(10)          # make sure the DLQ write succeeded before we commit

def process_with_retry(msg, max_attempts=5):
    for attempt in range(1, max_attempts + 1):
        try:
            create_work_order(json.loads(msg.value()))
            return
        except (PermanentError, json.JSONDecodeError) as exc:
            send_to_dlq(msg, exc, attempt)          # poison: don't retry
            return
        except Exception as exc:                    # transient
            if attempt == max_attempts:
                send_to_dlq(msg, exc, attempt)
                return
            delay = min(30, 2 ** attempt) + random.uniform(0, 1)  # backoff + jitter
            # stays well below max.poll.interval.ms (5 min); for longer waits, pause() the partition
            time.sleep(delay)

try:
    while True:
        msg = consumer.poll(1.0)
        if msg is None or msg.error():
            continue
        process_with_retry(msg)
        consumer.commit(message=msg, asynchronous=False)   # handled (ok or DLQ) -> move on
finally:
    consumer.close()`,
        },
      ],
      output: `For a good alarm the work order is created and the offset committed. For \`{"severity": "HIGH"}\` (no \`equipment_id\`) a \`PermanentError\` is raised: the message goes to \`bms.alarms.dlq\` **once**, with headers saying what failed and where it came from, and the consumer moves on. For a timeout, it retries after ~2, 4, 8, 16 s (+ jitter) and only dead-letters after 5 attempts.

The offset is committed only **after** the message is either processed or safely in the DLQ (\`flush\` before commit), so nothing is lost. Total retry time (~30 s) stays far below \`max.poll.interval.ms\`; for longer waits you would \`pause()\` the partition and keep polling.`,
      questions: [
        {
          q: 'What is a poison message?',
          a: 'A message that fails processing every time, usually because of bad data. In Kafka it blocks its partition unless you skip it or move it to a dead-letter topic.',
        },
        {
          q: 'How do you handle failures in a Kafka consumer?',
          a: 'Classify errors: retry transient ones with exponential backoff and jitter; send permanent ones (and transient ones that exhaust retries) to a DLQ with error metadata; commit only after success or DLQ write; alert on DLQ growth and provide a replay tool.',
        },
        {
          q: 'What should a DLQ message contain?',
          a: 'The original key and value untouched, plus headers: error message, stack trace, original topic/partition/offset, timestamp and attempt count.',
        },
        {
          q: 'Planon\'s API is down and every message fails. Should they all go to the DLQ?',
          a: 'No — that\'s an outage, not poison data. Use a circuit breaker: pause consumption, retry the dependency with backoff, and resume when it recovers. Lag grows but nothing is lost.',
        },
      ],
      spoken: `"I split failures into transient and permanent. Transient ones — timeouts, 503s — get retried with exponential backoff and jitter. Permanent ones — bad JSON, a missing equipment ID, a 400 from the API — go straight to a dead-letter topic with the original message and headers describing the error and the original topic, partition and offset. I only commit after the message is processed or safely in the DLQ, so nothing is lost and one poison message can't block the partition. If the downstream system is completely down, I pause consumption with a circuit breaker rather than flooding the DLQ. And I alert on DLQ size and keep a replay tool."`,
      mistakes: [
        'Retrying forever in place — one poison message blocks the partition and lag grows without limit.',
        'Logging and skipping bad messages with no DLQ — silent data loss.',
        'Sending everything to the DLQ during a downstream outage.',
        'Follow-up trap: "Does a retry topic preserve ordering?" No — later events for the same key are processed before the retried one. If order matters, block the key or park its subsequent events.',
      ],
      takeaway: 'Retry transient errors with backoff, dead-letter permanent ones with context, pause on outages — and never block a partition forever.',
    },
    {
      id: 'idempotent-consumers-dedup',
      title: 'Idempotent Consumers & Deduplication',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'With at-least-once delivery duplicates will happen, so design consumers so processing the same event twice has the same effect as once — via event IDs, upserts and unique constraints.',
      what: `**Idempotent** = doing it twice has the same effect as doing it once. Setting \`status = 'CLOSED'\` is idempotent; \`count = count + 1\` is **not**.

With at-least-once delivery (the normal case for Kafka, Pub/Sub, Event Hubs, Kinesis, MQTT QoS 1), **duplicates are guaranteed to happen sometimes** — after a crash, a rebalance, a producer retry, or a gateway resending its buffer. So consumers must be idempotent.

Main techniques:
1. **Natural idempotence** — write operations that are already idempotent: \`UPSERT\`/\`MERGE\` on a key, \`SET\` instead of \`INCREMENT\`.
2. **Event ID + dedup store** — every event carries a unique \`event_id\`; the consumer records processed IDs (DB table with a **unique constraint**, Redis \`SET NX\` with a TTL) and skips IDs it has seen.
3. **Idempotency keys for external APIs** — send \`Idempotency-Key: <event_id>\` (or check "is there already an open work order for alarm X?") so a retried call doesn't create a second work order.
4. **Version / sequence checks** — only apply an update if its version is newer than what's stored.

#### Deeper version
- Do the dedup check and the side effect **atomically** where possible: in one DB transaction insert into \`processed_events\` (unique) **and** write the result. If the insert conflicts, the transaction is a no-op.
- When the side effect is in **another system** (Planon API), you can't share a transaction. Use the target's idempotency key or a natural business key ("one open work order per alarm_id"), or the **outbox** pattern for the reverse direction.
- **Dedup window**: you can't keep every ID forever. Keep IDs as long as duplicates can realistically arrive (Kafka retention, gateway buffer length) — e.g. 7 days with a TTL or partitioned table.
- **Where does the ID come from?** Generate it as close to the source as possible (the gateway), deterministically if you can: e.g. \`hash(device_id + event_time + metric)\` so a re-sent reading gets the **same** ID. A UUID generated per send would make duplicates look unique.
- In **Spark Structured Streaming**: \`dropDuplicatesWithinWatermark("event_id")\` (Spark 3.5+) or \`dropDuplicates\` with a watermark to bound state; then \`MERGE INTO\` Delta on \`event_id\` in \`foreachBatch\`.
- Delta Lake \`MERGE ... WHEN NOT MATCHED THEN INSERT\` is a classic insert-if-absent dedup for sensor data.`,
      why: `Duplicate meter readings inflate energy totals and CO₂ reports; duplicate alarm events create two work orders and send two technicians. Since exactly-once end to end is expensive or impossible with external systems, **idempotent consumers are the standard, interview-expected answer** to "how do you handle duplicates?".`,
      analogy: `A cashier who stamps each receipt "PAID" with its receipt number. If a customer hands the same receipt in twice, the cashier sees the stamp and doesn't charge again. Pressing a lift button is naturally idempotent — pressing it five times still calls the lift once.`,
      code: [
        {
          title: 'Dedup with a unique constraint (SQLite stand-in for Postgres)',
          lang: 'python',
          code: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE processed_events (event_id TEXT PRIMARY KEY);
CREATE TABLE energy_kwh (building_id TEXT PRIMARY KEY, total REAL NOT NULL);
""")

def handle(event):
    """Insert the event id and apply the effect in ONE transaction."""
    with db:  # commits on success, rolls back on exception
        cur = db.execute(
            "INSERT OR IGNORE INTO processed_events(event_id) VALUES (?)", (event["event_id"],))
        if cur.rowcount == 0:
            return "duplicate - skipped"
        db.execute("""
            INSERT INTO energy_kwh(building_id, total) VALUES (?, ?)
            ON CONFLICT(building_id) DO UPDATE SET total = total + excluded.total
        """, (event["building_id"], event["kwh"]))
        return "applied"

events = [
    {"event_id": "m-1", "building_id": "B12", "kwh": 5.0},
    {"event_id": "m-2", "building_id": "B12", "kwh": 7.5},
    {"event_id": "m-1", "building_id": "B12", "kwh": 5.0},   # redelivered after a crash
]
for e in events:
    print(e["event_id"], handle(e))
print(db.execute("SELECT * FROM energy_kwh").fetchall())`,
        },
        {
          title: 'Deterministic event IDs at the gateway',
          lang: 'python',
          code: `import hashlib

def event_id(device_id, metric, event_time_iso):
    """Same reading re-sent -> same id, so downstream dedup works."""
    raw = f"{device_id}|{metric}|{event_time_iso}".encode()
    return hashlib.sha256(raw).hexdigest()[:32]

a = event_id("T-104", "temperature_c", "2026-03-04T10:15:03Z")
b = event_id("T-104", "temperature_c", "2026-03-04T10:15:03Z")   # resend after reconnect
print(a == b, a)`,
        },
        {
          title: 'Idempotent upsert into Delta Lake (Databricks SQL)',
          lang: 'sql',
          code: `MERGE INTO bronze.sensor_readings AS t
USING updates AS s              -- the micro-batch, already deduped within itself
ON t.event_id = s.event_id
WHEN NOT MATCHED THEN INSERT *; -- replays and duplicates are ignored`,
        },
      ],
      output: `The first script prints:

\`\`\`text
m-1 applied
m-2 applied
m-1 duplicate - skipped
[('B12', 12.5)]
\`\`\`

The redelivered \`m-1\` is skipped because its ID already exists, so the total is 12.5 kWh, not 17.5. Because the ID insert and the counter update are in the **same transaction**, a crash between them can't leave "ID recorded but kWh not added".

The gateway function prints \`True\` and the same hash for both calls — a re-sent reading keeps its identity. The Delta \`MERGE\` does the same "insert only if new" at lake scale.`,
      questions: [
        {
          q: 'What is an idempotent consumer?',
          a: 'A consumer for which processing the same message more than once has the same effect as processing it once — needed because at-least-once delivery produces duplicates.',
        },
        {
          q: 'How do you implement deduplication?',
          a: 'Give each event a unique, stable ID. Record processed IDs with a unique constraint in the same transaction as the effect (or use upsert/MERGE on the ID), and expire IDs after a dedup window.',
        },
        {
          q: 'Why not just use an in-memory Set?',
          a: 'It is lost on restart, not shared across consumer instances or after a rebalance, and grows without bound. Use a durable store with a TTL.',
        },
        {
          q: 'How do you avoid duplicate work orders when calling an external API?',
          a: 'Use an idempotency key (the alarm/event ID) if the API supports it, or check for an existing open work order for that alarm ID before creating one, and record the mapping alarm → work order.',
        },
      ],
      spoken: `"Because Kafka and the cloud brokers are at-least-once in practice, I assume duplicates will happen and make consumers idempotent. Every event carries a stable ID, ideally generated deterministically at the gateway so a resend has the same ID. Then either the write is naturally idempotent, like a MERGE on event ID into Delta Lake, or I insert the ID into a processed-events table with a unique constraint in the same transaction as the effect. For external APIs like creating a work order, I use an idempotency key or check for an existing open work order for that alarm."`,
      mistakes: [
        'Generating a new UUID on every send attempt — duplicates get different IDs and dedup can\'t catch them.',
        'Checking "seen?" and writing the effect in two separate steps — a crash in between causes loss or duplicates.',
        'Using `count = count + 1` style updates without a dedup guard.',
        'Follow-up trap: "How long do you keep dedup IDs?" At least as long as a duplicate can arrive — e.g. Kafka retention or the gateway\'s max buffer — then expire with a TTL/partition drop.',
      ],
      takeaway: 'Assume duplicates: stable event IDs + upsert/unique constraint in the same transaction as the effect.',
    },
    {
      id: 'backpressure',
      title: 'Backpressure & Flow Control',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Backpressure is how a slow downstream tells a fast upstream to slow down; with Kafka the log absorbs bursts, and consumers use bounded buffers, pause/resume and rate limits.',
      what: `**Backpressure** = when a later stage can't keep up, it pushes back on the earlier stage so the system **slows down safely** instead of running out of memory or dropping data.

Example: 3,000 sensors send a burst after a gateway reconnects; your consumer writes to a database that handles 500 writes/s. Without backpressure the consumer would read everything into memory and crash.

How it is handled in streaming systems:
- **Kafka itself is a buffer.** Consumers **pull**, so a slow consumer simply reads slower; the data waits safely on disk and **lag** grows. This is the biggest reason to put a log between producers and slow systems.
- **Bounded in-memory queues** between the poll loop and workers: when the queue is full, stop fetching.
- **Pause / resume** partitions: keep calling \`poll()\` (so you stay in the group) but receive no records until downstream recovers.
- **Rate limiting** calls to external APIs (e.g. the Planon API allows N requests/s).
- **Producer side**: the producer's buffer fills up → \`send\` blocks or raises \`BufferError\`; the gateway should then buffer to local disk, not drop.

#### Deeper version
- **Spark Structured Streaming**: \`maxOffsetsPerTrigger\` (Kafka source) or \`maxFilesPerTrigger\`/\`maxBytesPerTrigger\` (Auto Loader) cap how much each micro-batch reads, so a huge backlog is processed in digestible chunks.
- **Flink** has built-in credit-based backpressure between operators; the UI shows which operator is the bottleneck.
- **Google Pub/Sub** client libraries have **flow control** (\`max_messages\`, \`max_bytes\` outstanding); Event Hubs processors use prefetch/batch size settings; Kinesis KCL controls records per \`GetRecords\`.
- **MQTT** at the edge: QoS 1 with limited in-flight messages (\`Receive Maximum\` in MQTT 5) plus store-and-forward on the gateway.
- Reactive Streams (RxJS, Node streams' \`highWaterMark\`, \`pipeline()\`) apply the same idea inside one process — Node's \`readable.pipe()\` pauses the source when the destination's buffer is full.
- Backpressure you **don't** handle shows up as: memory growing, OOM kills, timeouts, rebalances from exceeding \`max.poll.interval.ms\`, and dropped data.`,
      why: `Building data is bursty: gateways reconnect after outages, BMS systems flush logs, everybody arrives at 9 a.m. A pipeline must survive a 20× burst without crashing or losing data, then catch up. Interviewers ask "what if the consumer is slower than the producer?" to see whether you understand buffering, lag and bounded resources.`,
      analogy: `A kitchen with a ticket rail. Waiters (producers) keep hanging orders on the rail (Kafka). Cooks (consumers) take the next ticket only when they have a free pan. If orders come faster than cooks can cook, the rail gets longer (lag) — but nobody tries to cook 50 dishes at once and burns the kitchen down (OOM).`,
      code: [
        {
          title: 'Bounded queue = automatic backpressure (asyncio)',
          lang: 'python',
          code: `import asyncio
import time

async def producer(queue, n):
    start = time.perf_counter()
    for i in range(n):
        await queue.put(i)            # waits when the queue is full -> producer slows down
    print(f"producer done after {time.perf_counter() - start:.2f}s")

async def slow_db_writer(queue, writes_per_sec):
    while True:
        await queue.get()
        await asyncio.sleep(1 / writes_per_sec)   # e.g. DB limited to 200 writes/s
        queue.task_done()

async def main():
    queue = asyncio.Queue(maxsize=50)  # bounded buffer: memory can never explode
    writer = asyncio.create_task(slow_db_writer(queue, writes_per_sec=200))
    await producer(queue, 300)
    await queue.join()
    writer.cancel()
    print("max items ever buffered: 50; all 300 written")

asyncio.run(main())`,
        },
        {
          title: 'Pause/resume a Kafka consumer (kafkajs)',
          lang: 'javascript',
          code: `import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'workorder-sync', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'alarm-to-workorder' });
const TOPIC = 'bms.alarms';

async function createWorkOrder(alarm) {
  const res = await fetch('https://iwms.example.com/api/workorders', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'idempotency-key': alarm.alarmId },
    body: JSON.stringify(alarm),
  });
  if (res.status === 429 || res.status >= 500) {
    const err = new Error('IWMS busy: ' + res.status);
    err.retryable = true;
    throw err;
  }
}

await consumer.connect();
await consumer.subscribe({ topics: [TOPIC] });
await consumer.run({
  eachMessage: async ({ partition, message }) => {
    try {
      await createWorkOrder(JSON.parse(message.value.toString()));
    } catch (err) {
      if (!err.retryable) throw err;
      // Downstream overloaded: stop fetching this partition for 30 s.
      consumer.pause([{ topic: TOPIC, partitions: [partition] }]);
      setTimeout(() => consumer.resume([{ topic: TOPIC, partitions: [partition] }]), 30_000);
      throw err; // not committed -> the same message is retried after resume
    }
  },
});`,
        },
      ],
      output: `The asyncio demo prints something like \`producer done after 1.3s\`–\`1.5s\` and then \`max items ever buffered: 50; all 300 written\`. The producer could create 300 items instantly, but \`queue.put\` waits whenever 50 items are queued, so it is slowed to the writer's pace (200/s) — about 250 items had to wait for space ≈ 1.25 s, plus timer overhead. Memory never holds more than 50 items.

In the KafkaJS consumer, a 429 or 5xx from the IWMS API pauses just that partition for 30 seconds. The message isn't committed, so after \`resume\` it is fetched again. Kafka keeps the backlog safely on disk; lag grows during the pause and shrinks afterwards.`,
      questions: [
        {
          q: 'What is backpressure?',
          a: 'A mechanism for a slow downstream stage to slow down the upstream stage, so the system buffers safely or throttles instead of running out of memory or dropping data.',
        },
        {
          q: 'What happens in Kafka when consumers are slower than producers?',
          a: 'Data accumulates in the log and consumer lag grows. Nothing is lost as long as consumers catch up before retention deletes the data. You scale consumers (up to the partition count) or speed up processing.',
        },
        {
          q: 'How do you protect a rate-limited external API from a Kafka consumer?',
          a: 'Limit concurrency and rate in the consumer, pause the partition on 429/503 and resume later, and size retention so the backlog is safe while paused.',
        },
        {
          q: 'How does Spark Structured Streaming cope with a huge backlog?',
          a: 'Set `maxOffsetsPerTrigger` on the Kafka source so each micro-batch reads a bounded amount, letting the job catch up steadily instead of one giant batch.',
        },
      ],
      spoken: `"Backpressure is the downstream telling the upstream to slow down. Kafka gives me a lot of it for free: consumers pull, so a slow consumer just reads slower and the backlog waits on disk as lag — that's why I put a log in front of slow systems like a database or the IWMS API. Inside the consumer I use bounded queues, limit concurrency, and pause partitions when the downstream returns 429 or 503, then resume. In Spark I cap each micro-batch with maxOffsetsPerTrigger. The key is to bound memory and make sure retention is long enough to survive the backlog."`,
      mistakes: [
        'Unbounded in-memory queues between the poll loop and workers — the first big burst causes an OOM kill.',
        'Stopping `poll()` entirely to "slow down" — the consumer is kicked out of the group. Use pause/resume and keep polling.',
        'Not checking retention: if the backlog grows longer than retention, the oldest unprocessed data is deleted.',
        'Follow-up trap: "Can you just scale consumers?" Only up to the number of partitions, and only if the bottleneck isn\'t the shared downstream system itself.',
      ],
      takeaway: 'Let the log absorb bursts, bound everything in memory, pause instead of drop — and watch lag versus retention.',
    },
    {
      id: 'cloud-streaming-services',
      title: 'Cloud Equivalents: Pub/Sub, Event Hubs, IoT Hub, Kinesis, MSK',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Every cloud has a managed log/pub-sub service: GCP Pub/Sub (no partitions to manage), Azure Event Hubs (Kafka-compatible) with IoT Hub in front of devices, AWS Kinesis (shards) or MSK (real Kafka).',
      what: `You don't have to run Kafka yourself. Each cloud offers managed services:

**Google Cloud**
- **Pub/Sub** — serverless pub/sub. Topics + subscriptions (pull, push to an HTTPS endpoint, or direct export subscriptions to BigQuery / Cloud Storage). **No partitions to size**; it scales automatically. Per-message ack. Ordering only with **ordering keys**. Dead-letter topics, seek/replay, optional exactly-once delivery (pull).
- (Pub/Sub **Lite**, the cheaper partitioned variant, was deprecated and shut down — don't propose it.)
- Also: **Managed Service for Apache Kafka** if you want real Kafka on GCP.

**Azure**
- **Event Hubs** — partitioned log, very Kafka-like: namespace → event hub (≈ topic) → partitions, consumer groups, checkpoints. Exposes a **Kafka endpoint** (Standard tier and above), so Kafka clients work by changing config. **Capture** writes events to ADLS/Blob automatically.
- **IoT Hub** — the front door for **devices**: per-device identity and authentication, MQTT/AMQP/HTTPS, device twins, cloud-to-device commands. **Message routing** sends device messages (filtered by query) to Event Hubs, Service Bus, Storage or Cosmos DB; its built-in endpoint is Event Hubs-compatible.
- **Service Bus** — enterprise queue/topic broker (sessions, dead-letter queue) for commands and workflows.

**AWS**
- **Kinesis Data Streams** — partitioned log using **shards** (each shard: 1 MB/s or 1,000 records/s in, 2 MB/s out). Provisioned or on-demand capacity. **Amazon Data Firehose** (formerly Kinesis Data Firehose) delivers streams into S3/Redshift etc.
- **Amazon MSK** — managed Apache Kafka (provisioned or serverless) + MSK Connect.
- **AWS IoT Core** — device MQTT broker + **rules engine** routing to Kinesis, Lambda, S3, etc.

#### Deeper version
| | Kafka (self/MSK/Confluent) | GCP Pub/Sub | Azure Event Hubs | AWS Kinesis Data Streams |
| --- | --- | --- | --- | --- |
| Model | partitioned log | pub/sub, per-message ack | partitioned log | partitioned log (shards) |
| Scaling unit | partitions + brokers | automatic | partitions + TUs/PUs | shards (or on-demand) |
| Ordering | per partition (key) | per ordering key | per partition (key) | per shard (partition key) |
| Retention | configurable, unlimited with tiered storage | subscription up to 7 days; topic retention up to 31 days | tier-dependent: up to 7 days (Standard), up to 90 days (Premium/Dedicated) | 24 h default, up to 365 days |
| Consumer progress | committed offsets | acks | checkpoints (usually in Blob storage) | checkpoints (KCL uses DynamoDB) |
| Replay | reset offsets | seek to time/snapshot | from offset/time | from sequence number/time |
| DLQ | build it (or Connect DLQ) | built-in dead-letter topic | build it | build it |
| Kafka API | native | no | yes | no (MSK is the Kafka option) |
| Archive to lake | Connect sinks | BigQuery/GCS subscriptions | Capture | Firehose |

Typical IoT pipelines:
- **Azure**: devices → IoT Hub (or IoT Edge / Azure IoT Operations at the site) → routing → Event Hubs → Databricks Structured Streaming (Kafka endpoint) → Delta Lake.
- **GCP**: gateways → Pub/Sub → Dataflow or Databricks on GCP → Delta/BigQuery. (Google retired **Cloud IoT Core** in 2023, so device management is via partners or your own MQTT broker.)
- **AWS**: devices → IoT Core → rules → Kinesis or MSK → Databricks/Glue → S3/Delta.

Quota numbers change — say "check current limits" in interviews rather than quoting a number you're not sure of.`,
      why: `The JD says GCP/Azure/AWS and "Kafka/Pub/Sub". IKEA-type estates span many regions and some teams prefer managed services over operating Kafka. You should be able to map Kafka concepts to each cloud and say **why** you'd choose one: Event Hubs if you're on Azure and want Kafka clients without running Kafka; Pub/Sub for zero-ops fan-out on GCP; MSK/Confluent when you need full Kafka features (compaction, transactions, Connect, Streams).`,
      analogy: `Kafka is **owning a car**: full control, you do the maintenance. Event Hubs is **leasing the same model** — it drives like your car (Kafka API) but the dealer services it. Pub/Sub is **a taxi service**: you don't think about the engine or the number of seats (partitions); you just say where the message goes. IoT Hub is the **security gate** at the car park that checks each device's ID before letting its data in.`,
      code: [
        {
          title: 'Kafka client → Azure Event Hubs (only config changes)',
          lang: 'python',
          code: `import os
from confluent_kafka import Producer

NAMESPACE = "bldg-telemetry-ns"
producer = Producer({
    "bootstrap.servers": f"{NAMESPACE}.servicebus.windows.net:9093",
    "security.protocol": "SASL_SSL",
    "sasl.mechanism": "PLAIN",
    "sasl.username": "$ConnectionString",               # literally this string
    "sasl.password": os.environ["EVENTHUB_CONNECTION_STRING"],
    "enable.idempotence": False,   # keep it off unless your tier/docs confirm support
    "acks": "all",
})
# "topic" = the event hub name
producer.produce("sensor-readings", key="T-104", value=b'{"value": 22.4}')
producer.flush(10)`,
        },
        {
          title: 'GCP Pub/Sub publish with ordering key + pull subscriber',
          lang: 'python',
          code: `import json
from google.cloud import pubsub_v1

PROJECT, TOPIC, SUB = "bldg-data", "sensor-readings", "sensor-readings-dashboard"

publisher = pubsub_v1.PublisherClient(
    publisher_options=pubsub_v1.types.PublisherOptions(enable_message_ordering=True))
topic_path = publisher.topic_path(PROJECT, TOPIC)
future = publisher.publish(
    topic_path,
    json.dumps({"device_id": "T-104", "value": 22.4}).encode(),
    ordering_key="T-104",          # ordering only within this key (subscription must enable ordering)
    building_id="B12",             # attributes = like Kafka headers, usable in subscription filters
)
print("published message id", future.result())

subscriber = pubsub_v1.SubscriberClient()
sub_path = subscriber.subscription_path(PROJECT, SUB)

def callback(message):
    print(message.attributes.get("building_id"), json.loads(message.data))
    message.ack()                  # per-message ack (nack -> redelivery)

flow = pubsub_v1.types.FlowControl(max_messages=500)   # client-side backpressure
streaming_pull = subscriber.subscribe(sub_path, callback=callback, flow_control=flow)
try:
    streaming_pull.result(timeout=30)
except Exception:
    streaming_pull.cancel()`,
        },
        {
          title: 'Databricks: read Event Hubs through its Kafka endpoint',
          lang: 'python',
          code: `# Runs in a Databricks notebook (spark and dbutils are provided).
conn = dbutils.secrets.get(scope="iot", key="eventhub-conn")
jaas = ('kafkashaded.org.apache.kafka.common.security.plain.PlainLoginModule required '
        f'username="$ConnectionString" password="{conn}";')

raw = (spark.readStream.format("kafka")
       .option("kafka.bootstrap.servers", "bldg-telemetry-ns.servicebus.windows.net:9093")
       .option("subscribe", "sensor-readings")
       .option("kafka.security.protocol", "SASL_SSL")
       .option("kafka.sasl.mechanism", "PLAIN")
       .option("kafka.sasl.jaas.config", jaas)
       .option("startingOffsets", "earliest")
       .load())
# raw has columns: key, value (binary), topic, partition, offset, timestamp, ...`,
        },
      ],
      output: `The Event Hubs example is a normal Kafka producer: only the bootstrap address (port **9093**), SASL_SSL and the connection string change. The event hub name is used as the topic.

The Pub/Sub example publishes with an **ordering key** and an attribute, prints the server-assigned message ID, then pulls for 30 seconds, printing and acking each message. There are no partitions or offsets — just ack or nack per message.

The Databricks snippet shows the well-known detail that on Databricks the Kafka classes are **shaded**, so the JAAS login module is \`kafkashaded.org.apache.kafka...\`. The resulting streaming DataFrame can be parsed with \`from_json\` and written to Delta.`,
      questions: [
        {
          q: 'How does Azure Event Hubs relate to Kafka?',
          a: 'It is a managed partitioned log with the same concepts (partitions, consumer groups, offsets) and it exposes a Kafka-protocol endpoint (Standard tier and above), so existing Kafka clients and Spark\'s Kafka source work with config changes only.',
        },
        {
          q: 'What does IoT Hub add on top of Event Hubs?',
          a: 'Device-facing features: per-device identity and auth, MQTT/AMQP/HTTPS, device twins, cloud-to-device messages and direct methods, and message routing with filters to multiple endpoints.',
        },
        {
          q: 'Kafka vs Pub/Sub — key differences?',
          a: 'Kafka exposes partitions and offsets, offers compaction, transactions and the Connect/Streams ecosystem, and you size it. Pub/Sub is serverless with per-message ack, automatic scaling, built-in dead-letter topics and push/BigQuery subscriptions, with ordering only per ordering key.',
        },
        {
          q: 'How do Kinesis shards compare to Kafka partitions?',
          a: 'Same idea — ordered units of parallelism chosen by partition key. Each shard has fixed throughput limits (1 MB/s or 1,000 records/s in, 2 MB/s out), and consumers checkpoint progress (KCL stores it in DynamoDB).',
        },
      ],
      spoken: `"All three clouds have a managed equivalent. On Azure, Event Hubs is a partitioned log that even speaks the Kafka protocol, and IoT Hub sits in front of devices with per-device identity, MQTT and message routing into Event Hubs or storage. On GCP, Pub/Sub is serverless: no partitions to size, per-message acks, ordering keys, dead-letter topics and direct BigQuery subscriptions. On AWS there's Kinesis with shards, or MSK for real Kafka. I'd choose based on the cloud we're on and the features needed — if we need compaction, transactions or Kafka Connect, I'd go with MSK or Confluent; for plain telemetry ingestion, the native service is less to operate."`,
      mistakes: [
        'Saying Pub/Sub has partitions you must size — it doesn\'t (only the retired Pub/Sub Lite did).',
        'Using the Event Hubs Basic tier and expecting the Kafka endpoint — it needs Standard or above.',
        'Proposing Google Cloud IoT Core — it was retired in August 2023.',
        'Follow-up trap: "Does Event Hubs support every Kafka feature?" No — support for things like compaction and transactions depends on tier and has changed over time; check the current docs before relying on them.',
      ],
      takeaway: 'Same concepts, different names: partitions ≈ partitions ≈ shards; Pub/Sub hides them; IoT Hub/IoT Core is the device front door.',
    },
    {
      id: 'sync-vs-async-microservices',
      title: 'Microservice Communication: Sync REST/gRPC vs Async Events',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Use synchronous calls (REST/gRPC) when the caller needs an answer now; use asynchronous events when others just need to know something happened — loose coupling, resilience and fan-out.',
      what: `Services can talk in two ways:

**Synchronous (request/response)** — caller sends a request and **waits** for the answer.
- **REST** over HTTP/JSON: simple, universal, browser-friendly. What you know from Express.
- **gRPC**: HTTP/2 + Protobuf, strongly typed contracts, generated clients, streaming, fast — great for service-to-service calls.
- Downside: **temporal coupling** — if the called service is down or slow, the caller is down or slow too. Long chains (A → B → C → D) multiply latency and failure probability.

**Asynchronous (events/messages)** — the sender publishes an event to a broker and **doesn't wait**.
- Producer and consumers are **decoupled**: they don't need to be up at the same time, and new consumers can be added without changing the producer.
- Downside: **eventual consistency** (data isn't updated everywhere instantly), harder debugging, need for idempotency, ordering and schema management.

#### Deeper version
Rules of thumb:
- **Queries** ("what's the current occupancy of B12?") → sync (REST/GraphQL/gRPC), served from a read store.
- **Commands needing an immediate yes/no** ("can I book this room?") → sync.
- **Facts others react to** ("OccupancyChanged", "AlarmRaised") → async events.
- **Long-running work** ("generate the annual energy report") → async command + status endpoint (\`202 Accepted\` + polling or webhook).

Resilience for sync calls: **timeouts** (always), **retries** with backoff for idempotent requests only, **circuit breakers**, bulkheads, and fallbacks (cached values).

**Choreography vs orchestration** (multi-step flows):
- **Choreography**: services react to each other's events; no central brain. Simple for few steps, but the flow is hard to see.
- **Orchestration**: one coordinator (a workflow engine such as Temporal, Azure Durable Functions, AWS Step Functions, or your own saga orchestrator) tells each service what to do. Clear flow, easier error handling.

Request-reply over Kafka is possible (reply topic + correlation ID) but usually a smell — if you need an answer, call an API.`,
      why: `The JD asks for "APIs/microservices/event-driven" systems. A building platform mixes both: the React dashboard calls REST/GraphQL APIs synchronously; sensor readings, alarms and occupancy changes flow as events so the dashboard, the lake, ML models and Planon integration all react independently. Knowing when to choose which is a standard senior question.`,
      analogy: `A **phone call** is synchronous: both must be available, and you wait for the answer. An **email or a notice-board post** is asynchronous: you send it and carry on; whoever needs it reads it when they can, and you can add more readers without calling each one.`,
      code: [
        {
          title: 'Sync call done safely: timeout + retry + fallback (Node)',
          lang: 'javascript',
          code: `// Ask the occupancy service for the current count, but never hang the dashboard API.
const cache = new Map(); // last known good values

async function getOccupancy(buildingId, { retries = 2, timeoutMs = 800 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch('http://occupancy-svc/buildings/' + buildingId + '/occupancy', {
        signal: AbortSignal.timeout(timeoutMs),       // hard timeout per attempt
      });
      if (res.status >= 500) throw new Error('upstream ' + res.status);
      if (!res.ok) return { error: res.status };      // 4xx: don't retry
      const body = await res.json();
      cache.set(buildingId, body);
      return body;
    } catch (err) {
      if (attempt === retries) break;
      await new Promise((r) => setTimeout(r, 100 * 2 ** attempt)); // backoff
    }
  }
  // fallback: stale-but-useful data, clearly marked
  return cache.has(buildingId) ? { ...cache.get(buildingId), stale: true } : { error: 'unavailable' };
}

export { getOccupancy };`,
        },
        {
          title: 'Async: publish a fact and let others react (kafkajs)',
          lang: 'javascript',
          code: `import { Kafka } from 'kafkajs';
import { randomUUID } from 'node:crypto';

const producer = new Kafka({ clientId: 'occupancy-svc', brokers: ['localhost:9092'] })
  .producer({ idempotent: true });
await producer.connect();

// The occupancy service doesn't know or care who listens:
// dashboard, HVAC optimiser, cleaning scheduler, Delta Lake ingestion...
await producer.send({
  topic: 'building.occupancy.changed',
  acks: -1,
  messages: [{
    key: 'B12-3.12',                         // building + room -> ordered per room
    value: JSON.stringify({
      eventId: randomUUID(),
      type: 'OccupancyChanged',
      buildingId: 'B12', roomId: '3.12',
      previous: 4, current: 11,
      eventTime: new Date().toISOString(),
    }),
  }],
});
await producer.disconnect();`,
        },
      ],
      output: `The sync helper always answers within roughly \`timeoutMs × attempts + backoff\` (~2.7 s worst case): 5xx and timeouts are retried with 100 ms, 200 ms backoff, 4xx are returned immediately, and if everything fails it returns the last cached value marked \`stale: true\` instead of failing the whole dashboard.

The async publisher sends one \`OccupancyChanged\` event and is done. Any number of services can subscribe later with their own consumer groups; if the HVAC optimiser is down, it catches up from its offset when it restarts — the occupancy service is unaffected.`,
      questions: [
        {
          q: 'When do you use synchronous vs asynchronous communication?',
          a: 'Sync when the caller needs the answer to continue (queries, validations, user-facing requests). Async for notifying others of facts, fan-out to many consumers, long-running work, and when services must keep working while others are down.',
        },
        {
          q: 'REST vs gRPC between services?',
          a: 'REST/JSON is simple and universal, best for public and browser-facing APIs. gRPC uses HTTP/2 and Protobuf: typed contracts, code generation, streaming and lower overhead — good for internal service-to-service calls.',
        },
        {
          q: 'What is temporal coupling?',
          a: 'When both services must be available at the same moment for an operation to succeed — the main weakness of synchronous calls. Events through a broker remove it.',
        },
        {
          q: 'Choreography or orchestration?',
          a: 'Choreography (services react to events) for simple flows with few steps; orchestration (a coordinator/workflow engine) when the flow has many steps, compensations or needs visibility — e.g. alarm → triage → work order → technician assignment → closure.',
        },
      ],
      spoken: `"I use synchronous REST or gRPC when the caller needs an answer right now — like the dashboard asking for current occupancy — always with timeouts, limited retries and a fallback. I use asynchronous events for facts other services react to, like OccupancyChanged or AlarmRaised: the producer doesn't know the consumers, they can be down and catch up later, and I can add new consumers like an HVAC optimiser without touching the producer. The price is eventual consistency, idempotency and schema management. For multi-step processes I prefer orchestration when there are many steps or compensations."`,
      mistakes: [
        'Long synchronous call chains between microservices — a "distributed monolith" where one slow service takes everything down.',
        'Calls without timeouts — one hanging dependency exhausts all connections.',
        'Retrying non-idempotent POSTs blindly — duplicate work orders.',
        'Follow-up trap: "Should the dashboard read directly from Kafka?" No — Kafka isn\'t a query store. Consume events into a read model (DB/cache) and serve the dashboard from that via an API, or push live updates via WebSocket/SSE.',
      ],
      takeaway: 'Sync for "I need an answer now", async for "this happened" — and always timeouts on sync, idempotency on async.',
    },
    {
      id: 'building-data-apis',
      title: 'APIs for Building Data: REST vs GraphQL & Time-Series Pagination',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Expose building data through APIs served from read-optimised stores; use cursor (keyset) pagination on (ts, id), time-range limits, downsampling, and GraphQL where clients need flexible shapes.',
      what: `Front-ends (React dashboards), partner systems and Power BI need building data. You expose it through an **API**, not by letting them query Kafka or the raw lake directly.

**REST** — resources and URLs: \`GET /buildings/B12/devices/T-104/readings?from=...&to=...&interval=15m\`. Simple, cacheable with HTTP caching, easy to secure and document (OpenAPI).

**GraphQL** — one endpoint; the client asks for exactly the fields it needs, across related objects in one request (building → floors → rooms → latest occupancy). Great for dashboards with varied screens. Costs: harder HTTP caching, risk of very expensive queries (needs depth/complexity limits), N+1 queries (use DataLoader).

**Pagination of time series** — sensor tables have billions of rows:
- **Offset pagination** (\`?page=500&size=100\` → \`OFFSET 49900\`) gets slower the deeper you go and **skips/duplicates rows** when new data arrives.
- **Cursor / keyset pagination**: "give me rows **after** (ts, device_id) = (last seen)". Uses the index, constant speed, stable under inserts. Return an opaque \`next_cursor\`.

#### Deeper version
API design checklist for time-series:
- **Always require a time range** and cap it (e.g. max 31 days of raw data); larger ranges must use **aggregates**.
- **Downsampling**: \`interval=1h&agg=avg\` served from pre-aggregated gold tables (15-min / hourly / daily rollups), not computed from raw on every request.
- Stable sort key: \`(ts, device_id)\` (ts alone isn't unique).
- Consistent **units and time zones**: return UTC ISO-8601 with \`Z\`; include \`unit\`.
- **Serving layer**: Databricks SQL warehouse is fine for analytics, but for low-latency, high-QPS APIs use a serving store (Postgres/TimescaleDB, Azure Data Explorer, Bigtable, Redis for "latest value", or Databricks' Lakebase Postgres offering — check current availability) fed from the lake/stream.
- **Live updates**: WebSocket or Server-Sent Events fed by a Kafka consumer; or GraphQL subscriptions.
- Security: OAuth2/OIDC (Entra ID), per-site authorisation (row-level: a store manager sees only their store), rate limiting, no personal data in occupancy APIs (GDPR — aggregate counts, not individuals).
- Versioning (\`/v1/\`), ETags/\`Cache-Control\` for slow-changing data (building metadata), \`202 Accepted\` + job URL for large exports.`,
      why: `The JD explicitly says "web front-ends exposing building data (REST/GraphQL, React)". Dashboards showing a month of 1-minute readings for 500 devices will melt the database with naive APIs. Interviewers check whether you know keyset pagination, time-bounded queries and pre-aggregation.`,
      analogy: `**Offset pagination** is reading a book by saying "skip the first 49,900 words" every time — you must count them all again and if someone inserts a sentence you lose your place. **Cursor pagination** is a bookmark: "continue after this exact word". **Downsampling** is reading the chapter summaries instead of every page when you only need the big picture.`,
      code: [
        {
          title: 'Keyset pagination over readings (runnable, SQLite)',
          lang: 'python',
          code: `import base64
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE readings (device_id TEXT, ts TEXT, value REAL)")
db.execute("CREATE INDEX ix_readings ON readings (ts, device_id)")
rows = [(f"T-{d}", f"2026-03-04T10:{m:02d}:00Z", 20 + d + m / 100)
        for m in range(3) for d in (101, 102, 103)]
db.executemany("INSERT INTO readings VALUES (?, ?, ?)", rows)

def encode(cur):  return base64.urlsafe_b64encode(json.dumps(cur).encode()).decode()
def decode(tok):  return json.loads(base64.urlsafe_b64decode(tok))

def get_readings(t_from, t_to, limit=4, cursor=None):
    last_ts, last_dev = decode(cursor) if cursor else ("", "")
    page = db.execute("""
        SELECT device_id, ts, value FROM readings
        WHERE ts >= ? AND ts < ?
          AND (ts > ? OR (ts = ? AND device_id > ?))      -- strictly after the cursor
        ORDER BY ts, device_id
        LIMIT ?""", (t_from, t_to, last_ts, last_ts, last_dev, limit)).fetchall()
    nxt = encode([page[-1][1], page[-1][0]]) if len(page) == limit else None
    return {"data": page, "next_cursor": nxt}

cursor, n = None, 1
while True:
    resp = get_readings("2026-03-04T10:00:00Z", "2026-03-04T11:00:00Z", cursor=cursor)
    print(f"page {n}:", [f"{d}@{ts[11:16]}" for d, ts, _ in resp["data"]])
    cursor, n = resp["next_cursor"], n + 1
    if not cursor:
        break`,
        },
        {
          title: 'Express endpoint with validation, limits and downsampling',
          lang: 'javascript',
          code: `import express from 'express';
import pg from 'pg';

const pool = new pg.Pool(); // PG* env vars
const app = express();
const MAX_RAW_DAYS = 31;
const BUCKETS = { '15m': 'readings_15m', '1h': 'readings_1h', '1d': 'readings_1d' };

app.get('/v1/devices/:deviceId/readings', async (req, res) => {
  const { from, to, interval = 'raw', limit = '1000', cursor } = req.query;
  const start = new Date(from), end = new Date(to);
  if (isNaN(start) || isNaN(end) || end <= start) {
    return res.status(400).json({ error: 'from/to must be ISO-8601 and from < to' });
  }
  const days = (end - start) / 86_400_000;
  if (interval === 'raw' && days > MAX_RAW_DAYS) {
    return res.status(400).json({ error: 'use interval=15m|1h|1d for ranges over 31 days' });
  }
  const table = interval === 'raw' ? 'readings' : BUCKETS[interval];
  if (!table) return res.status(400).json({ error: 'bad interval' });
  const pageSize = Math.min(Number(limit) || 1000, 5000);
  const after = cursor ? new Date(Buffer.from(cursor, 'base64url').toString()) : start;
  if (isNaN(after)) return res.status(400).json({ error: 'bad cursor' });

  // One device -> ts is unique per device, so ts alone is a valid keyset cursor here.
  // First page: ts >= from. Next pages: ts > last ts we returned.
  const { rows } = await pool.query(
    'SELECT ts, value FROM ' + table +
    ' WHERE device_id = $1 AND ts ' + (cursor ? '>' : '>=') + ' $2 AND ts < $3' +
    ' ORDER BY ts LIMIT $4',
    [req.params.deviceId, after, end, pageSize],
  );
  const next = rows.length === pageSize
    ? Buffer.from(rows.at(-1).ts.toISOString()).toString('base64url') : null;
  res.set('Cache-Control', 'private, max-age=30').json({ data: rows, next_cursor: next });
});

app.listen(3000);`,
        },
        {
          title: 'The same data via GraphQL (schema sketch)',
          lang: 'graphql',
          code: `type Query {
  building(id: ID!): Building
}

type Building {
  id: ID!
  name: String!
  floors: [Floor!]!
  energy(from: DateTime!, to: DateTime!, interval: Interval!): [EnergyPoint!]!
}

type Floor { id: ID!, level: Int!, rooms: [Room!]! }
type Room  { id: ID!, name: String!, capacity: Int, occupancy: Occupancy }
type Occupancy { current: Int!, updatedAt: DateTime! }
type EnergyPoint { ts: DateTime!, kwh: Float! }

enum Interval { FIFTEEN_MIN HOUR DAY }
scalar DateTime`,
        },
      ],
      output: `The Python demo has 9 readings (3 devices × 3 minutes) and pages through them 4 at a time:

\`\`\`text
page 1: ['T-101@10:00', 'T-102@10:00', 'T-103@10:00', 'T-101@10:01']
page 2: ['T-102@10:01', 'T-103@10:01', 'T-101@10:02', 'T-102@10:02']
page 3: ['T-103@10:02']
\`\`\`

Each page continues **strictly after** the last \`(ts, device_id)\`, so no row is skipped or repeated even if new readings are inserted meanwhile, and the query always uses the index instead of scanning and discarding an \`OFFSET\`.

The Express endpoint enforces a valid time range, forces aggregated tables for long ranges, caps page size and returns an opaque base64url cursor. The table name comes only from a whitelist (\`BUCKETS\`), never from user input, so it is safe to concatenate; all values are bound parameters. The GraphQL schema lets one dashboard query fetch a building, its floors, rooms and current occupancy in one round trip.`,
      questions: [
        {
          q: 'Why is offset pagination bad for sensor data?',
          a: 'Large offsets force the database to scan and throw away rows (slow), and inserts between requests shift rows so pages skip or duplicate data. Keyset/cursor pagination avoids both.',
        },
        {
          q: 'How would you design an API returning a year of readings?',
          a: 'Require from/to, cap raw ranges, and serve long ranges from pre-aggregated rollups (hourly/daily) with an interval parameter. For bulk raw exports, create an async export job that writes a file and returns a download link.',
        },
        {
          q: 'REST or GraphQL for a building dashboard?',
          a: 'REST for simple, cacheable resources and public/partner APIs. GraphQL when many screens need different nested shapes (building → floors → rooms → occupancy) in one request — with depth/complexity limits and DataLoader batching.',
        },
        {
          q: 'How do you push live readings to the React dashboard?',
          a: 'A backend service consumes the Kafka/Event Hubs topic and pushes updates to browsers over WebSockets or Server-Sent Events (or GraphQL subscriptions). Browsers never connect to Kafka directly.',
        },
      ],
      spoken: `"I'd serve building data through versioned REST endpoints, plus GraphQL if the dashboards need flexible nested data like building, floors, rooms and occupancy in one call. For time series the rules are: always require a time range, cap raw ranges and serve longer ones from pre-aggregated 15-minute, hourly or daily tables, and use cursor or keyset pagination on timestamp plus device ID instead of offsets, which are slow and skip rows as data arrives. The API reads from a serving store, not Kafka, and live updates go to the browser over WebSockets or SSE. And of course OAuth, per-site authorisation and no personal data in occupancy."`,
      mistakes: [
        'Using `OFFSET` pagination on a billion-row readings table.',
        'Allowing unbounded time ranges — one request for "all data" takes the database down.',
        'Returning local times without time zone, mixing units between devices.',
        'Follow-up trap: "GraphQL solves over-fetching, so it\'s always better?" No — it complicates caching, rate limiting and query cost control; for simple resource APIs REST is easier.',
      ],
      takeaway: 'Bounded time ranges, pre-aggregated rollups, keyset cursors on (ts, id), and a serving store behind the API.',
    },
    {
      id: 'webhooks',
      title: 'Webhooks: Receiving and Sending Events over HTTP',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'A webhook is an HTTP POST a system sends to your URL when something happens; verify the signature, respond 2xx fast, enqueue the work, and dedupe because senders retry.',
      what: `A **webhook** is a "reverse API": instead of you polling a system every minute ("any new work orders?"), the system **calls your URL** with an HTTP POST when an event happens ("work order WO-881 was closed").

Typical in building platforms: the IWMS (e.g. Planon, depending on its integration options), a SaaS occupancy-sensor vendor, or a ticketing tool notifies your platform of changes.

Receiving webhooks safely — the four rules:
1. **Verify authenticity**: the sender signs the body with a shared secret (**HMAC-SHA256**) and puts the signature in a header. Recompute it over the **raw body** and compare with a **constant-time** comparison.
2. **Respond fast** (\`200\`/\`202\` within a few seconds): don't do the work in the request; **enqueue** it (publish to Kafka/Pub/Sub) and return.
3. **Expect retries and duplicates**: senders retry on timeouts and errors, so dedupe by the event ID.
4. **Prevent replays**: include a timestamp in the signed content and reject old requests (e.g. older than 5 minutes).

#### Deeper version
- **Sending** webhooks (your platform notifying partners): sign payloads, retry with exponential backoff for hours/days, keep a delivery log, let consumers re-request (replay) events, disable endpoints that fail permanently, and send **thin events** (IDs + type) when data is sensitive — the receiver fetches details via the API with its own auth.
- Ordering is **not guaranteed** with webhooks (retries reorder) — include a version or timestamp.
- Use the **outbox pattern** on the sending side so "DB updated" and "webhook queued" can't diverge.
- Network: webhook receivers must be reachable from the internet (or the vendor's network) — put them behind an API gateway/WAF, allow-list sender IPs where possible, and keep them separate from internal services.
- Alternatives when the vendor has no webhooks: incremental polling with a \`modified_since\` cursor, or CDC if you control the database.`,
      why: `Many building and facility SaaS systems integrate via webhooks. A naive receiver that does heavy work inline, trusts unsigned requests, or double-processes retries creates security holes and duplicate work orders. Turning webhooks into events on Kafka/Pub/Sub makes them part of the same reliable pipeline.`,
      analogy: `Polling is calling the pizza shop every 5 minutes: "Is it ready yet?". A webhook is the shop **calling you** when it's ready. The signature is the caller ID you check so a prankster can't pretend to be the pizza shop. Answering quickly ("thanks!") and then going to the door is responding 200 and processing asynchronously.`,
      code: [
        {
          title: 'Verify an HMAC signature (runnable Python)',
          lang: 'python',
          code: `import hashlib
import hmac
import json
import time

SECRET = b"shared-webhook-secret"

def sign(body: bytes, ts: int) -> str:
    msg = str(ts).encode() + b"." + body                 # timestamp is part of what's signed
    return hmac.new(SECRET, msg, hashlib.sha256).hexdigest()

def verify(body: bytes, ts_header: str, sig_header: str, tolerance_s=300) -> bool:
    ts = int(ts_header)
    if abs(time.time() - ts) > tolerance_s:              # replay protection
        return False
    expected = sign(body, ts)
    return hmac.compare_digest(expected, sig_header)    # constant-time compare

body = json.dumps({"event_id": "evt-77", "type": "WorkOrderClosed", "work_order": "WO-881"}).encode()
now = int(time.time())
sig = sign(body, now)

print("valid      :", verify(body, str(now), sig))
print("tampered   :", verify(body.replace(b"881", b"882"), str(now), sig))
print("too old    :", verify(body, str(now - 3600), sign(body, now - 3600)))`,
        },
        {
          title: 'Express receiver: raw body, verify, enqueue, 202',
          lang: 'javascript',
          code: `import express from 'express';
import crypto from 'node:crypto';
import { Kafka } from 'kafkajs';

const SECRET = process.env.WEBHOOK_SECRET;
const producer = new Kafka({ clientId: 'webhook-gw', brokers: ['localhost:9092'] })
  .producer({ idempotent: true });
await producer.connect();

const app = express();

// Use the RAW body: re-serialising parsed JSON changes bytes and breaks the signature.
app.post('/webhooks/iwms', express.raw({ type: 'application/json' }), async (req, res) => {
  const ts = req.get('x-signature-timestamp');
  const sig = req.get('x-signature') ?? '';
  if (!ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return res.sendStatus(401);

  const expected = crypto.createHmac('sha256', SECRET)
    .update(ts + '.').update(req.body).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(sig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.sendStatus(401);

  const event = JSON.parse(req.body.toString('utf8'));
  await producer.send({                      // hand off; consumers dedupe by event_id
    topic: 'iwms.webhook.events',
    acks: -1,
    messages: [{ key: event.event_id, value: req.body }],
  });
  res.sendStatus(202);                       // fast ack; real work happens downstream
});

app.listen(3000);`,
        },
      ],
      output: `The Python demo prints:

\`\`\`text
valid      : True
tampered   : False
too old    : False
\`\`\`

Changing one character of the body changes the HMAC, and a correctly signed but hour-old request is rejected by the timestamp check (replay protection). \`hmac.compare_digest\` / \`crypto.timingSafeEqual\` take the same time whether the first or last character differs, so attackers can't guess the signature byte by byte through timing.

The Express receiver checks the length first (\`timingSafeEqual\` throws on different lengths), publishes the raw event to Kafka keyed by \`event_id\`, and returns \`202\` in milliseconds. If the sender retries, the duplicate lands on Kafka too — the downstream consumer dedupes by \`event_id\`.`,
      questions: [
        {
          q: 'What is a webhook?',
          a: 'An HTTP callback: a system sends an HTTP POST to a URL you registered whenever an event happens, instead of you polling it.',
        },
        {
          q: 'How do you secure a webhook endpoint?',
          a: 'HTTPS only, verify an HMAC signature over the raw body with a shared secret using constant-time comparison, check a signed timestamp to block replays, and optionally allow-list sender IPs behind a gateway/WAF.',
        },
        {
          q: 'Why respond quickly and process asynchronously?',
          a: 'Senders have short timeouts and retry on failure. Slow inline processing causes timeouts, retries and duplicates. Enqueue the event and return 2xx immediately.',
        },
        {
          q: 'How do you handle duplicate webhook deliveries?',
          a: 'Use the event ID from the payload as an idempotency key: dedupe in the consumer (unique constraint / upsert) so repeated deliveries have no extra effect.',
        },
      ],
      spoken: `"A webhook is the source system calling my HTTP endpoint when something happens, instead of me polling. On the receiving side I verify an HMAC signature computed over the raw body plus a timestamp, using a constant-time comparison, and reject old timestamps to prevent replays. Then I don't do the work inline — I publish the event to Kafka or Pub/Sub and return 202 immediately, because senders time out and retry. Since retries mean duplicates, consumers dedupe by the event ID. When sending webhooks I sign them, retry with backoff and keep a delivery log so partners can replay."`,
      mistakes: [
        'Verifying the signature over `JSON.stringify(req.body)` instead of the raw bytes — signatures randomly fail.',
        'Comparing signatures with `===` — vulnerable to timing attacks.',
        'Doing slow work (DB writes, API calls) before responding — timeouts and retry storms.',
        'Follow-up trap: "Are webhooks delivered in order?" No guarantee — retries reorder them. Use a version/timestamp and ignore stale updates.',
      ],
      takeaway: 'Verify the HMAC on the raw body, ack fast, enqueue, dedupe — webhooks are at-least-once and unordered.',
    },
    {
      id: 'monitoring-streams',
      title: 'Monitoring Streaming Systems: Lag, Throughput & Health',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Watch consumer lag (in records and time), throughput in/out, errors and DLQ size, under-replicated partitions, end-to-end latency and data freshness — and alert on trends, not single blips.',
      what: `A streaming pipeline can look "up" while silently falling behind. Key signals, grouped by layer:

**Consumers (most important)**
- **Consumer lag** per group and partition — records waiting. Better: **lag in time** ("data is 6 minutes behind").
- Records consumed/s, processing errors, **DLQ size**, rebalance rate.

**Producers**
- Send rate, error/retry rate, request latency, buffer usage (\`BufferError\`s).

**Brokers / cluster**
- **UnderReplicatedPartitions** (should be 0), **OfflinePartitionsCount** (must be 0), exactly **one active controller**.
- Bytes in/out per broker, request latency, request handler idle %, disk usage and growth.

**End-to-end / data**
- **End-to-end latency**: now − \`event_time\` of the latest processed record.
- **Freshness**: last time each building/device sent data — catches a dead gateway (no data ≠ no lag!).
- Volume anomalies: messages per building per hour vs normal.

#### Deeper version
- Tools: Prometheus + **JMX exporter** (broker/client metrics) + **kafka-exporter** or **Burrow** (lag) + Grafana; Confluent Control Center / Cloud metrics; cloud-native: Azure Monitor for Event Hubs (incoming/outgoing messages, throttled requests), GCP Cloud Monitoring for Pub/Sub (\`subscription/num_undelivered_messages\`, \`oldest_unacked_message_age\`), CloudWatch for Kinesis (\`GetRecords.IteratorAgeMilliseconds\`, \`WriteProvisionedThroughputExceeded\`).
- Spark Structured Streaming: \`StreamingQueryListener\` / query progress (\`inputRowsPerSecond\`, \`processedRowsPerSecond\`, batch duration, Kafka source \`avgOffsetsBehindLatest\` metrics); Databricks shows these in the streaming UI and system tables.
- **Alerting**: alert on **lag growing for N minutes** or **time-lag > SLO** (e.g. alarms > 60 s behind), not on a single spike. Page on OfflinePartitions and ISR shrink; ticket on slow trends.
- **Tracing**: propagate a \`traceparent\` (W3C Trace Context) header through Kafka headers so OpenTelemetry can link gateway → Kafka → consumer → API spans.
- **Capacity**: if processed/s < produced/s for a sustained period, lag will grow without bound → scale consumers (up to partitions) or optimise.
- Data-quality monitoring (nulls, out-of-range values, schema drift) belongs here too — e.g. Databricks Lakehouse Monitoring or expectations in pipelines.`,
      why: `Facility managers trust dashboards and alarms only if they are current. A stuck consumer means a failed freezer alarm arrives an hour late. Interviewers want to hear "consumer lag" first, then the broker health metrics and freshness — the things that actually page on-call engineers.`,
      analogy: `Monitoring a stream is like monitoring a **baggage belt** at an airport: how many bags are waiting (lag), how fast bags come in vs. are picked up (throughput), how long the oldest bag has waited (time lag), whether a whole flight's bags never showed up (freshness), and how many bags went to the "problem bags" office (DLQ).`,
      code: [
        {
          title: 'Compute lag per partition (confluent-kafka)',
          lang: 'python',
          code: `from confluent_kafka import Consumer, TopicPartition

TOPIC, GROUP = "building.sensor.readings", "datalake-ingest"
# A separate consumer with the same group.id can read committed offsets without joining (no subscribe()).
c = Consumer({"bootstrap.servers": "localhost:9092", "group.id": GROUP, "enable.auto.commit": False})

partitions = c.list_topics(TOPIC, timeout=10).topics[TOPIC].partitions
tps = [TopicPartition(TOPIC, p) for p in partitions]
total = 0
for tp in c.committed(tps, timeout=10):
    low, high = c.get_watermark_offsets(tp, timeout=10)
    committed = tp.offset if tp.offset >= 0 else low     # no commit yet -> whole partition
    lag = high - committed
    total += lag
    print(f"partition {tp.partition:>2}: committed={committed} end={high} lag={lag}")
print("total lag:", total)
c.close()`,
        },
        {
          title: 'Prometheus alert rules (kafka-exporter metrics)',
          lang: 'yaml',
          code: `groups:
  - name: streaming
    rules:
      - alert: ConsumerLagGrowing
        # lag is higher than 10 minutes ago and above 10k records, for 15 minutes
        expr: |
          sum by (consumergroup, topic) (kafka_consumergroup_lag) > 10000
          and
          sum by (consumergroup, topic) (kafka_consumergroup_lag)
            > sum by (consumergroup, topic) (kafka_consumergroup_lag offset 10m)
        for: 15m
        labels: { severity: ticket }
        annotations:
          summary: "{{ $labels.consumergroup }} is falling behind on {{ $labels.topic }}"
      - alert: UnderReplicatedPartitions
        expr: sum(kafka_topic_partition_under_replicated_partition) > 0
        for: 5m
        labels: { severity: page }`,
        },
      ],
      output: `The Python script prints one line per partition, e.g. \`partition  3: committed=10500 end=10620 lag=120\`, then the total. \`get_watermark_offsets\` returns the low (oldest available) and high (next offset to be written) marks; \`committed()\` returns the group's bookmark, or a negative "invalid" offset if the group never committed — then the whole retained partition counts as lag.

The first alert fires only when lag is both large and **still growing** compared to 10 minutes ago, sustained for 15 minutes — avoiding pages for short bursts that consumers absorb. Under-replicated partitions page immediately (5 minutes) because they mean reduced durability. (Metric names depend on the exporter version — check yours.)`,
      questions: [
        {
          q: 'What are the most important metrics for a Kafka pipeline?',
          a: 'Consumer lag (records and time) per group, throughput in vs out, error and DLQ rates, under-replicated/offline partitions and controller count on the brokers, and end-to-end latency/freshness of the data.',
        },
        {
          q: 'Lag is zero but the dashboard shows no new data. What could be wrong?',
          a: 'The producers stopped — e.g. a gateway or BMS connector is down. Lag only measures consumers. Monitor freshness (last event time per building/device) and incoming message rates too.',
        },
        {
          q: 'How do you measure end-to-end latency?',
          a: 'Compare the event_time (or the Kafka record timestamp) with the processing time at the sink, export it as a histogram metric, and alert on a percentile like p95 exceeding the SLO.',
        },
        {
          q: 'What do you monitor in a Spark Structured Streaming job reading Kafka?',
          a: 'Input vs processed rows per second, batch duration vs trigger interval, offsets behind latest, state store size, and failures/restarts — via the streaming UI, query progress events or a StreamingQueryListener.',
        },
      ],
      spoken: `"The first metric I watch is consumer lag per group, ideally converted to time — how many minutes behind the data is. I alert when lag is above a threshold and still growing for a while, not on single spikes. On the brokers I watch under-replicated and offline partitions, the active controller and disk. End to end I track latency from event time to the sink and freshness per building, because a dead gateway shows zero lag but no data. Plus DLQ size and error rates. I'd use Prometheus exporters and Grafana, or the cloud-native metrics like Pub/Sub's oldest unacked message age."`,
      mistakes: [
        'Monitoring only broker CPU/disk and not consumer lag.',
        'Alerting on absolute lag spikes during normal bursts — alert fatigue. Use growth + duration or time-based lag.',
        'Equating "no lag" with "healthy" — producers might be dead. Monitor freshness.',
        'Follow-up trap: "Lag keeps growing even after adding consumers — why?" Consumers ≥ partitions already, a hot partition, or the bottleneck is the downstream system (DB/API), not the consumer count.',
      ],
      takeaway: 'Lag (in time), throughput in vs out, broker replication health and data freshness — alert on sustained trends.',
    },
// __MORE_TOPICS__
  ],
  rapidFire: [
// __RAPID_FIRE__
  ],
};
