// Data Engineering Fundamentals — topics ordered basic -> intermediate -> advanced.
// Written for the IKEA/Ingka "System Engineer (Cloud, Data & IoT)" role: every example uses
// smart-building data (sensors, energy meters, occupancy, BMS, IWMS/Planon).
// See CONTENT_GUIDE.md for the topic format.

export default {
  id: 'data-engineering',
  title: 'Data Engineering Fundamentals',
  icon: '🏗️',
  section: 'ikea',
  description: 'The core ideas behind moving, storing, modelling and governing data at scale — from OLTP vs OLAP and lakehouses to star schemas, time-series sensor modelling, late data, CDC, data quality and GDPR. All examples use smart-building data.',
  definitionTitle: 'What is Data Engineering?',
  definition: `**Data engineering** is the job of building the "plumbing" that moves data from where it is created (apps, sensors, business systems) to where it is used (dashboards, reports, machine-learning models) — reliably, on time, at the right quality, and safely.

A data engineer builds **pipelines** (programs that read data, clean and reshape it, and write it somewhere else), designs **storage** (data lakes, warehouses, lakehouses), designs **data models** (how tables relate, what one row means), and owns **quality, governance and cost**. If a MERN developer builds the app that *writes* data into MongoDB, the data engineer builds the system that *collects* data from hundreds of such apps and devices and makes it easy to *analyse*.

For a smart-building platform this means: pull readings from thousands of sensors and energy meters (often via MQTT/BACnet gateways), pull business data like rooms, floors and work orders from an IWMS such as Planon, land it in a lakehouse (e.g. Databricks + Delta Lake), clean it into trustworthy tables, and expose KPIs such as kWh per m², occupancy rate and comfort hours.

**One-line answer:** "Data engineering is designing and running the pipelines, storage and data models that turn raw data from many sources into reliable, governed, analysis-ready datasets — batch or streaming — at a sensible cost."`,
  topics: [
    // ───────────────────────────── BASIC ─────────────────────────────
    {
      id: 'what-data-engineer-does',
      title: 'What a Data Engineer Does',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Builds and runs the pipelines, storage and models that turn raw data from many sources into trusted, analysis-ready tables.',
      what: `A **data engineer** makes sure the right data is in the right place, in the right shape, at the right time, for the people and programs that need it.

Day to day that means:
- **Ingestion** — getting data in: reading from APIs, files, databases, message queues (like Kafka) and IoT devices.
- **Transformation** — cleaning (removing bad values, fixing units), joining and aggregating data. Usually in SQL or Python/PySpark.
- **Storage** — choosing where data lives (a data lake, warehouse or lakehouse) and in which format (e.g. Parquet, Delta).
- **Modelling** — deciding what tables exist and what one row means (e.g. "one row = one sensor reading").
- **Orchestration** — scheduling pipelines and making them run in the right order with retries (Airflow, Databricks Workflows).
- **Quality, governance and cost** — tests on data, access control, privacy (GDPR), and not burning money on compute.

A **pipeline** is just a program that reads data from somewhere, changes it, and writes it somewhere else — often on a schedule or continuously.

#### Deeper version
The role sits between **producers** (app teams, device/OT teams, business systems like Planon) and **consumers** (analysts, BI dashboards in Power BI, data scientists training predictive-maintenance models). A senior data engineer thinks in **data products**: datasets with an owner, a documented schema, freshness and quality SLAs (promises like "updated every 15 minutes, 99.5% of sensors present"), and access rules. They design for **idempotency** (re-running gives the same result), **backfills** (re-processing old data), **schema change**, **late data**, and **cost**. Compared with a backend developer, the unit of work is not a request but a **dataset** — and the main failure mode is not a 500 error but **silently wrong numbers**.`,
      why: `Raw data is scattered, messy and in different formats. A BMS (Building Management System) sends temperatures every minute, energy meters send cumulative kWh counters, Planon holds rooms and floor areas, HR systems hold headcount. Nobody can compute "energy per m² per building" until someone collects, cleans, aligns and joins all of it. Without data engineering, every analyst writes their own fragile scripts and gets a different answer.`,
      analogy: `A data engineer is like the water utility for a city. Rivers and wells (sources) have water of different quality. The utility builds pipes (pipelines), treatment plants (cleaning/transformation), reservoirs (storage) and meters (monitoring), so that anyone who opens a tap (a dashboard or model) gets clean water without thinking about where it came from.`,
      code: [
        {
          title: 'The smallest possible pipeline: extract, transform, load (plain Python)',
          lang: 'python',
          code: `import csv, io, json
from collections import defaultdict

# EXTRACT: raw CSV export from a BMS (in real life: a file in cloud storage or an API)
raw = """device_id,ts,metric,value,unit
AHU-1-T,2026-03-01T10:00:00Z,temperature,21.5,C
AHU-1-T,2026-03-01T10:01:00Z,temperature,71.0,F
AHU-1-T,2026-03-01T10:02:00Z,temperature,,C
AHU-2-T,2026-03-01T10:00:00Z,temperature,22.1,C
"""

rows = list(csv.DictReader(io.StringIO(raw)))

# TRANSFORM: drop empty values, convert Fahrenheit to Celsius
clean = []
for r in rows:
    if not r["value"]:
        continue                      # data-quality rule: no empty readings
    v = float(r["value"])
    if r["unit"] == "F":
        v = round((v - 32) * 5 / 9, 2)  # standardise units
    clean.append({"device_id": r["device_id"], "ts": r["ts"], "temp_c": v})

# AGGREGATE: average temperature per device
sums = defaultdict(lambda: [0.0, 0])
for r in clean:
    sums[r["device_id"]][0] += r["temp_c"]
    sums[r["device_id"]][1] += 1
result = {d: round(s / n, 2) for d, (s, n) in sums.items()}

# LOAD: in real life, write to a Delta table; here we print JSON
print(json.dumps(result, indent=2))`,
        },
      ],
      output: `\`\`\`text
{
  "AHU-1-T": 21.59,
  "AHU-2-T": 22.1
}
\`\`\`

The empty reading is dropped, the 71 °F reading becomes 21.67 °C, and the average for \`AHU-1-T\` is (21.5 + 21.67) / 2 = 21.585, printed as 21.59. This toy shows the three steps every real pipeline has: **extract**, **transform** (clean + standardise), **load**. In production the same logic runs in PySpark over billions of rows, on a schedule, with tests and monitoring.`,
      questions: [
        { q: 'What does a data engineer do?', a: 'Builds and operates pipelines that ingest data from sources, transform it into clean, modelled tables, and serve it to analysts, dashboards and ML — with quality checks, governance and cost control.' },
        { q: 'How is a data engineer different from a data scientist or analyst?', a: 'The engineer builds the reliable data foundation (pipelines, storage, models). The analyst answers business questions with it (SQL, dashboards). The data scientist builds predictive models on it. Engineers care most about reliability, scale and correctness.' },
        { q: 'What makes a pipeline "production-ready"?', a: 'It is idempotent (safe to re-run), monitored and alerted, tested (code and data), handles late and bad data, supports backfills, is documented with an owner, and has access control.' },
        { q: 'How does your MERN background help here?', a: 'I already know APIs, JSON, SQL/NoSQL, Docker and cloud basics. Ingesting from REST APIs, writing services that expose data, and thinking about schemas and indexes all carry over. What changes is scale (distributed processing) and the focus on datasets instead of requests.' },
      ],
      spoken: `"A data engineer builds the plumbing that turns raw data into trusted, analysis-ready data. For a smart-building platform that means ingesting sensor and meter readings, BMS data and business data from something like Planon, cleaning and standardising it — units, timestamps, duplicates — modelling it into tables that answer questions like energy per square metre, and running all that reliably on a schedule or as a stream. The job also covers data quality checks, access control and GDPR, and keeping compute costs sensible. The output is not an app, it's datasets people can trust."`,
      mistakes: [
        'Thinking the job is "just writing ETL scripts". Modelling, quality, governance, reliability and cost are at least half the work.',
        'Building pipelines that only work when run once. Real pipelines get re-run, back-filled and retried, so they must be idempotent.',
        'Ignoring the consumer. A perfectly engineered table that does not answer the business question (e.g. kWh per m²) is useless.',
        'Follow-up trap: "What is the most common failure in data pipelines?" Not crashes — silently wrong data (duplicates, unit mix-ups, missing sensors). That is why data-quality checks matter.',
      ],
      takeaway: 'A data engineer turns scattered raw data into reliable, modelled, governed datasets — the job is trust at scale, not just moving bytes.',
    },
    {
      id: 'oltp-vs-olap',
      title: 'OLTP vs OLAP',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'OLTP systems run the business (many small reads/writes); OLAP systems analyse it (few huge scans and aggregations).',
      what: `**OLTP** = **Online Transaction Processing**. These are the databases behind apps: MongoDB for your MERN app, PostgreSQL behind a booking system, the Planon database behind work orders. They handle **many small, fast operations**: "insert this booking", "update this work order", "read user 42".

**OLAP** = **Online Analytical Processing**. These systems answer **big questions over lots of history**: "average energy per m² per building per month for 3 years". They do **few, huge reads** that scan millions or billions of rows and aggregate them.

They are built differently:
- OLTP stores data **row by row** (good for reading/writing one whole record).
- OLAP usually stores data **column by column** (good for reading one column across billions of rows).

#### Deeper version
- **OLTP**: normalised schemas (3NF — no duplicated data, many small tables), indexes on keys, ACID transactions, low latency (milliseconds), high concurrency, current state only.
- **OLAP**: denormalised schemas (star schemas, wide tables), columnar storage, compression, partition pruning, massively parallel processing (MPP), history over years, latency in seconds.
- You **never run heavy analytics on the production OLTP database** — a big scan would slow down the live app. Instead you copy data out (ETL/ELT or **CDC**) into an OLAP store like Databricks SQL, BigQuery, Snowflake or Synapse.
- **HTAP** (Hybrid) systems try to do both; they exist but are not the default architecture.`,
      why: `They solve opposite problems. An app needs to save one booking in 5 ms while 1,000 users do the same. An analyst needs to scan 2 billion sensor readings. One engine optimised for both would be bad at both, so we separate them and move data from OLTP to OLAP.`,
      analogy: `OLTP is the shop's cash register: thousands of quick, small transactions all day. OLAP is the accountant at the end of the quarter going through every receipt to find trends. You don't let the accountant block the till while customers are queuing.`,
      code: [
        {
          title: 'Typical OLTP query vs typical OLAP query',
          lang: 'sql',
          code: `-- OLTP (Planon / app database): touch ONE row, needs an index, must be fast
UPDATE work_orders
SET status = 'CLOSED', closed_at = now()
WHERE work_order_id = 918273;

-- OLAP (lakehouse): scan YEARS of readings, read only 4 columns, aggregate
SELECT b.building_name,
       date_trunc('MONTH', r.ts)            AS month,
       SUM(r.value) / MAX(b.gross_area_m2)  AS kwh_per_m2
FROM   readings r
JOIN   dim_building b ON b.building_id = r.building_id
WHERE  r.metric = 'energy_kwh'
  AND  r.ts >= '2023-01-01'
GROUP BY b.building_name, date_trunc('MONTH', r.ts)
ORDER BY month, kwh_per_m2 DESC;`,
        },
      ],
      output: `The first query finds one row by primary key and changes it — milliseconds, using an index. The second reads only the \`ts\`, \`metric\`, \`value\` and \`building_id\` columns of perhaps billions of rows, groups them by building and month, and returns a few hundred result rows. On a columnar OLAP engine it skips all other columns and all partitions before 2023, so it is fast; on an OLTP row store it would scan everything and hurt the live app.`,
      questions: [
        { q: 'What is the difference between OLTP and OLAP?', a: 'OLTP handles many small, fast transactions on current data (apps). OLAP handles few, large analytical queries over lots of history (reporting). OLTP is row-oriented and normalised; OLAP is columnar and denormalised.' },
        { q: 'Why not run reports directly on the production database?', a: 'Large scans compete for CPU, memory and locks with the live app, slowing users down. Also the OLTP schema is normalised and holds only current state, so history and analytics-friendly shapes are missing.' },
        { q: 'Is MongoDB OLTP or OLAP?', a: 'OLTP. It is built for document reads/writes by key. Its aggregation pipeline can do analytics on modest data, but for large-scale analytics you copy data out into a lakehouse or warehouse.' },
        { q: 'How do you get data from OLTP to OLAP?', a: 'Batch extracts (full or incremental by updated_at), or CDC (change data capture) which streams inserts/updates/deletes from the database log, then merge into the analytical tables.' },
      ],
      spoken: `"OLTP systems run the business — think the MongoDB behind a MERN app or the Planon database: many small reads and writes, normalised, row-oriented, millisecond latency. OLAP systems analyse the business — scans over years of history, like energy per square metre per building per month. They're columnar, denormalised and massively parallel. We keep them separate because a heavy analytical scan would hurt the live app, so we move data from OLTP into a lakehouse or warehouse using batch extracts or change data capture."`,
      mistakes: [
        'Pointing BI dashboards straight at the production database "because it is easier". It works on day one and causes outages later.',
        'Copying the normalised OLTP schema 1:1 into the warehouse and expecting analysts to join 15 tables. Model it (star schema) for analytics.',
        'Thinking columnar means "faster for everything". Single-row lookups and frequent small updates are slower on columnar stores.',
        'Follow-up trap: "Where does time-series sensor data fit?" Ingestion is write-heavy (OLTP-like) but use is analytical (OLAP). That is why we land it in append-only files/streams and analyse in a lakehouse or a time-series database.',
      ],
      takeaway: 'OLTP runs the business with small fast transactions; OLAP analyses it with big columnar scans — keep them separate and move data between them.',
    },
    {
      id: 'warehouse-lake-lakehouse',
      title: 'Data Warehouse vs Data Lake vs Lakehouse',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Warehouse = structured, governed SQL tables; lake = cheap files of any kind; lakehouse = warehouse features (ACID, schema, SQL) on top of lake files.',
      what: `Three places to keep data for analysis:

- **Data warehouse** — a database built for analytics. Data is cleaned and structured into tables **before** it goes in ("schema-on-write"). Great SQL performance and governance. Examples: Snowflake, BigQuery, Azure Synapse dedicated pools, Amazon Redshift. Historically expensive and only for structured data.
- **Data lake** — cheap **object storage** (Amazon S3, Azure Data Lake Storage Gen2, Google Cloud Storage) where you dump files of any kind: CSV, JSON, Parquet, images, logs. Structure is applied **when you read** ("schema-on-read"). Cheap and flexible, but easily becomes a "data swamp" — no transactions, no quality, nobody knows what is there.
- **Lakehouse** — keep the cheap lake storage, but add a **table format** (Delta Lake, Apache Iceberg, Apache Hudi) on top that gives warehouse features: **ACID transactions** (all-or-nothing writes), schemas, updates/deletes (MERGE), time travel, and fast SQL. Databricks is the best-known lakehouse platform.

**Object storage** = storage where you save whole files ("objects") by a key/path, like a giant cloud folder. It is cheap and virtually unlimited.

#### Deeper version
- The lakehouse **separates storage and compute**: files sit in your cloud account; any number of engines (Spark clusters, SQL warehouses, serverless) can read them. You pay for compute only when running.
- Open formats (Parquet + Delta/Iceberg) avoid vendor lock-in; many engines can read them. Interoperability layers exist (e.g. Delta UniForm can expose Iceberg metadata; check current docs for exact support).
- Governance comes from a **catalog** (Unity Catalog in Databricks): one place for permissions, lineage and discovery across all tables and files.
- Warehouses have also moved toward the lake: BigQuery and Snowflake can query Iceberg tables in object storage. The lines are blurring; in interviews, explain the *properties* (schema-on-write vs read, ACID, cost, data types) rather than brands.`,
      why: `Smart-building data is a mix: high-volume time-series readings (perfect for cheap lake storage), structured business data from Planon (perfect for warehouse tables), and sometimes unstructured data (floor plans, BIM files, images). Running two separate systems (lake for raw + warehouse for BI) means copying data, two security models and stale copies. A lakehouse lets one copy of data serve BI, SQL analytics, streaming and ML.`,
      analogy: `A warehouse is a supermarket: everything is labelled, on the right shelf, easy to find, but someone had to sort it first. A lake is a giant storage unit: you can throw anything in quickly and cheaply, but finding things later is hard. A lakehouse is that storage unit with a proper inventory system, shelves and locks added — cheap space, supermarket order.`,
      code: [
        {
          title: 'Lake vs lakehouse in PySpark (Databricks)',
          lang: 'python',
          code: `# Data LAKE style: plain Parquet files, no transactions.
# If this job crashes halfway, readers may see half-written files.
(df.write
   .mode("append")
   .parquet("abfss://lake@stbuildings.dfs.core.windows.net/raw/readings/"))

# LAKEHOUSE style: a Delta table registered in Unity Catalog.
# Writes are atomic (all or nothing), the schema is enforced,
# and you can UPDATE/DELETE/MERGE and time-travel.
(df.write
   .format("delta")
   .mode("append")
   .saveAsTable("buildings.silver.readings"))   # catalog.schema.table

# Time travel: read the table as it was at an earlier version
old = spark.read.option("versionAsOf", 12).table("buildings.silver.readings")`,
        },
      ],
      output: `Both writes put Parquet files in cloud storage. The difference: the Delta write also records a **transaction log** entry (\`_delta_log/\`). Readers only see files listed in a committed log entry, so a crash never exposes half a write. The schema is checked on write, and \`versionAsOf\` lets you read the table exactly as it was at version 12 — useful for debugging and audits.`,
      questions: [
        { q: 'Data lake vs data warehouse?', a: 'A lake stores raw files of any type cheaply with schema-on-read. A warehouse stores structured, cleaned data with schema-on-write and fast SQL. Lakes are flexible and cheap but risk becoming swamps; warehouses are governed but rigid and historically costly.' },
        { q: 'What is a lakehouse?', a: 'An architecture that adds warehouse features — ACID transactions, schema enforcement, updates/deletes, time travel, governance and fast SQL — on top of open files in cheap object storage, using a table format like Delta Lake or Iceberg.' },
        { q: 'What is schema-on-read vs schema-on-write?', a: 'Schema-on-write validates and structures data when it is stored (warehouse). Schema-on-read stores it as-is and applies structure when queried (lake). Lakehouses usually land raw data schema-on-read (bronze) and enforce schemas in curated layers.' },
        { q: 'Why does separating storage and compute matter?', a: 'You can scale and pay for them independently: store petabytes cheaply, spin up compute only when needed, and let several engines/teams read the same data without copying it.' },
      ],
      spoken: `"A warehouse is a structured analytics database — schema-on-write, great SQL, strong governance, but traditionally only structured data and more expensive. A data lake is cheap object storage where you drop any files, schema-on-read — flexible but it turns into a swamp without transactions or governance. A lakehouse, like Databricks with Delta Lake, keeps data as open Parquet files in the lake but adds a transaction log, so you get ACID writes, schema enforcement, MERGE, time travel and fast SQL. For a building platform that means one copy of sensor and Planon data serving BI, streaming and ML."`,
      mistakes: [
        'Saying a lakehouse "is Databricks". It is an architecture; Databricks is one implementation. Iceberg on S3 with Trino is also a lakehouse.',
        'Thinking a lake is fine without a catalog. Without ownership, schemas and access control it becomes a data swamp within a year.',
        'Assuming Parquet alone gives transactions. Parquet is a file format; ACID comes from the table format\'s log (Delta/Iceberg/Hudi).',
        'Follow-up trap: "When would you still choose a classic warehouse?" Mostly structured BI workloads, a small team, and an organisation already standardised on it — less to operate.',
      ],
      takeaway: 'Lake = cheap flexible files, warehouse = governed fast SQL, lakehouse = both, by adding a transactional table format and a catalog on top of lake files.',
    },
    {
      id: 'etl-vs-elt',
      title: 'ETL vs ELT',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'ETL transforms data before loading it into the target; ELT loads raw data first and transforms it inside the powerful target platform.',
      what: `Both describe the three steps of moving data: **E**xtract (read from source), **T**ransform (clean, join, reshape), **L**oad (write to target). The difference is the **order**.

- **ETL** — Extract → Transform → Load. Data is transformed on a separate server/tool **before** it reaches the warehouse. Classic in the old days when warehouse compute was expensive (tools like Informatica, SSIS).
- **ELT** — Extract → Load → Transform. Raw data is loaded **first** into the lake/lakehouse, then transformed **inside** it with SQL or Spark. This is the modern default, because cloud compute is elastic and storage is cheap.

#### Deeper version
- ELT keeps the **raw copy** (the bronze layer), so if a transformation bug is found you can **reprocess history** without asking the source system again — a huge win for sensor data, where the source (a gateway) may only buffer a few days.
- ELT works well with tools like **dbt** (SQL transformations with tests and lineage) and Databricks SQL / Lakeflow Declarative Pipelines (formerly Delta Live Tables).
- ETL still makes sense when you **must** change data before it lands: e.g. **remove or pseudonymise personal data** (GDPR minimisation) before it leaves a region, or filter/aggregate at the **edge** gateway to cut bandwidth from a building with a weak network.
- In practice, most platforms are a mix: light transformation at ingestion (parse, add metadata like \`_ingested_at\` and \`_source_file\`), heavy transformation in the platform.`,
      why: `The choice decides where compute happens, whether you can replay history, and where privacy controls sit. For IoT, ELT with a raw layer means a bug in unit conversion last month can be fixed by simply re-running the transformation over the stored raw data.`,
      analogy: `ETL is cooking at home and bringing the finished dish to a party. ELT is bringing the raw ingredients to a party house with a huge kitchen and cooking there — and if the dish goes wrong you still have ingredients to try again.`,
      code: [
        {
          title: 'ELT: load raw first, transform in the lakehouse with SQL',
          lang: 'sql',
          code: `-- 1) LOAD: raw JSON from the IoT gateway lands as-is in bronze (no cleaning)
--    (done by Auto Loader / an ingestion job; columns: payload STRING, _ingested_at, _source_file)

-- 2) TRANSFORM inside the platform: parse, clean, standardise into silver
CREATE OR REPLACE TABLE buildings.silver.readings AS
SELECT
  payload:device_id::STRING                        AS device_id,
  CAST(payload:ts AS TIMESTAMP)                     AS ts,
  payload:metric::STRING                            AS metric,
  CASE WHEN payload:unit::STRING = 'F'
       THEN (payload:value::DOUBLE - 32) * 5 / 9
       ELSE payload:value::DOUBLE END               AS value_c,
  _ingested_at
FROM buildings.bronze.gateway_raw
WHERE payload:value IS NOT NULL;`,
        },
      ],
      output: `The raw JSON stays untouched in \`bronze.gateway_raw\`. The \`silver.readings\` table is derived from it inside Databricks using the \`:\` JSON path syntax (Databricks SQL) to pull fields out of the string, cast types, convert Fahrenheit to Celsius and drop empty values. If the conversion rule changes, you rebuild silver from bronze — no need to re-collect data from buildings. (In production you would make this incremental instead of \`CREATE OR REPLACE\` over all history.)`,
      questions: [
        { q: 'ETL vs ELT?', a: 'ETL transforms before loading into the target; ELT loads raw data into the target first and transforms it there. ELT is the modern default with cheap storage and elastic cloud compute.' },
        { q: 'Why is ELT popular now?', a: 'Cloud warehouses/lakehouses have elastic compute, storage is cheap, and keeping raw data lets you reprocess history when logic changes. SQL-based transformation tools (dbt, Databricks SQL) also made in-platform transforms easy to test and version.' },
        { q: 'When would you still do ETL?', a: 'When data must be changed before landing: removing/pseudonymising PII for GDPR, edge aggregation to save bandwidth, or when the target cannot handle the raw volume or format.' },
      ],
      spoken: `"ETL means transform before loading, on a separate engine; ELT means load the raw data first, then transform inside the lakehouse or warehouse. Today I'd default to ELT: land the raw sensor and Planon data in bronze, then transform with Spark or SQL into silver and gold. The big benefit is replay — if I find a unit-conversion bug I can rebuild from raw. I'd still transform early where I must, for example pseudonymising personal data before it lands, or aggregating at the edge gateway when bandwidth is limited."`,
      mistakes: [
        'Throwing away raw data after transforming it. Then any bug means data loss, because IoT sources rarely keep history.',
        'Saying "ELT means no transformation at ingestion". Adding metadata (ingest time, source file) and basic parsing at load time is normal.',
        'Loading personal data raw "because ELT" without checking GDPR — minimisation may require dropping or pseudonymising fields first.',
        'Follow-up trap: "Is dbt ETL or ELT?" ELT — it only does the T, running SQL inside the warehouse/lakehouse.',
      ],
      takeaway: 'ELT (load raw, transform in-platform) is the modern default because it keeps a replayable raw copy; ETL is for when data must change before it lands.',
    },
    {
      id: 'batch-streaming-microbatch',
      title: 'Batch vs Streaming vs Micro-batch',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Batch processes a bounded chunk on a schedule; streaming processes events continuously as they arrive; micro-batch processes tiny batches every few seconds.',
      what: `- **Batch** — process a **bounded** (finite) chunk of data at a time, usually on a schedule: "every night, process yesterday's readings". Simple, cheap, high latency (minutes to hours).
- **Streaming** — process an **unbounded** (never-ending) flow of events **as they arrive**, record by record. Low latency (milliseconds to seconds). Engines: Apache Flink, Kafka Streams.
- **Micro-batch** — a middle way: the stream is cut into **tiny batches** every few seconds and each is processed like a small batch job. **Spark Structured Streaming** works this way by default.

**Latency** = how long between an event happening and the result being available.

#### Deeper version
- Spark Structured Streaming treats a stream as an **ever-growing table**; you write normal DataFrame/SQL code and Spark runs it incrementally. It keeps progress in a **checkpoint** (which offsets/files are done, plus state) so it can restart where it stopped.
- Triggers: default (next micro-batch as soon as the previous ends), \`processingTime='1 minute'\`, and \`availableNow=True\` — process everything available now in micro-batches, then **stop**. \`availableNow\` lets you run streaming code as a cheap scheduled batch job; very common on Databricks.
- Real-time mode / continuous processing exists for very low latency, but check the current Databricks/Spark docs before promising millisecond latency.
- Rule of thumb: **use the slowest (cheapest) latency the business accepts**. Monthly ESG energy reports → daily batch. Dashboards → minutes (micro-batch). Alarm on a freezer temperature or a water leak → seconds (streaming, often at the edge/BMS itself).`,
      why: `Different use cases need different freshness. Running everything as always-on streaming is expensive and complex (state, late data, 24/7 clusters). Running everything as nightly batch makes alerts useless. Knowing the trade-off is a classic interview question.`,
      analogy: `Batch is the postman delivering once a day. Streaming is a phone call — each word arrives as it is said. Micro-batch is a group chat where messages are delivered in small bursts every few seconds.`,
      code: [
        {
          title: 'Same pipeline as batch and as micro-batch streaming (PySpark)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

# BATCH: read everything for one day, aggregate, overwrite that day's output
daily = (spark.read.table("buildings.silver.readings")
         .where(F.col("ts").cast("date") == "2026-03-01")
         .groupBy("building_id", "metric")
         .agg(F.avg("value").alias("avg_value")))

# STREAMING (micro-batch): read new rows of a Delta table incrementally
stream = (spark.readStream.table("buildings.bronze.readings")
          .where(F.col("value").isNotNull()))

(stream.writeStream
   .option("checkpointLocation", "/Volumes/buildings/chk/readings_silver")  # remembers progress
   .trigger(availableNow=True)      # process all new data, then stop (cheap, scheduled)
   # .trigger(processingTime="1 minute")  # or: keep running, one micro-batch per minute
   .toTable("buildings.silver.readings_clean"))`,
        },
      ],
      output: `The batch job reads a fixed day of data and finishes. The streaming job reads only rows it has **not seen before** (tracked in the checkpoint), writes them, and — with \`availableNow\` — stops when caught up, so you can schedule it every 15 minutes and pay only while it runs. Switching to \`processingTime="1 minute"\` turns the same code into an always-on stream with ~1-minute latency.`,
      questions: [
        { q: 'Batch vs streaming?', a: 'Batch processes bounded data on a schedule with high latency and low cost. Streaming processes unbounded data continuously with low latency but more complexity (state, late data, always-on compute).' },
        { q: 'Is Spark Structured Streaming true streaming?', a: 'By default it is micro-batch: it processes small batches every few seconds. That is enough for most use cases. For very low latency there are other modes/engines (e.g. Flink); check current Spark/Databricks docs for real-time options.' },
        { q: 'What is a checkpoint in Structured Streaming?', a: 'A storage location where the query saves its progress (source offsets processed) and state. On restart it continues from there, which is the basis for exactly-once output to idempotent sinks like Delta.' },
        { q: 'What does trigger(availableNow=True) do?', a: 'Processes all data available at start time in one or more micro-batches, then stops. It gives incremental, checkpointed processing at batch cost — great for jobs scheduled every few minutes or hours.' },
      ],
      spoken: `"Batch processes a bounded chunk of data on a schedule — simple and cheap, but hours of latency. Streaming processes events continuously as they arrive — seconds of latency, but always-on cost and harder problems like state and late data. Spark Structured Streaming is micro-batch: it cuts the stream into small batches and tracks progress in a checkpoint. On Databricks I often write streaming code but run it with availableNow, so it's incremental but only costs money while it runs. I pick the slowest latency the business actually needs — daily for ESG reports, minutes for dashboards, seconds only for alarms."`,
      mistakes: [
        'Choosing streaming because it sounds modern. If the dashboard is looked at once a day, a daily batch is cheaper and simpler.',
        'Deleting or sharing a checkpoint folder between two streams. The checkpoint is the stream\'s memory; deleting it re-processes or skips data.',
        'Forgetting late and out-of-order data. A streaming aggregation needs watermarks or its state grows forever.',
        'Follow-up trap: "Should critical safety alarms go through the cloud pipeline?" No — life-safety and equipment alarms belong in the BMS/edge with local logic; the cloud is for analytics and non-critical alerting.',
      ],
      takeaway: 'Pick the cheapest latency the use case accepts: batch for reports, micro-batch for dashboards, true low-latency streaming (or the edge) only for alerts.',
    },
    {
      id: 'file-formats',
      title: 'File Formats: CSV, JSON, Parquet, Avro, ORC',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'CSV/JSON are human-readable row formats; Avro is a compact row format with schema (great for streaming); Parquet/ORC are compressed columnar formats for analytics.',
      what: `How data is laid out in a file matters a lot for speed and cost.

- **CSV** — plain text, comma-separated rows. Human-readable, universal, but **no types** (is "01" a number or string?), no schema, no nesting, big and slow. Common for exports from business systems like Planon.
- **JSON** — text with nesting (objects, arrays). Self-describing keys, but keys repeat on every row (large), and types are loose. Typical for APIs and IoT messages (MQTT payloads).
- **Avro** — **binary, row-based**, and the **schema travels with the data** (in the file header or via a schema registry). Compact, fast to write record by record, supports schema evolution. Popular in **Kafka** messages.
- **Parquet** — **binary, columnar** (stores each column together), compressed, typed, with min/max statistics per chunk. The default for analytics and the file format under Delta Lake and Iceberg.
- **ORC** — another columnar format, from the Hive/Hadoop world. Similar idea to Parquet; less common today outside Hive.

**Row-based** = all fields of one record stored together. **Columnar** = all values of one field stored together.

#### Deeper version
- Parquet layout: a file is split into **row groups** (e.g. ~128 MB), each row group holds a **column chunk** per column, split into pages. The **footer** has the schema and per-chunk **statistics** (min, max, null count), so engines can **skip** row groups that can't match a filter (predicate pushdown).
- Compression: columns contain similar values (the same \`device_id\` repeated), so encodings like **dictionary** and **run-length encoding** plus codecs like Snappy/Zstd shrink them a lot — often 5–10× smaller than CSV.
- Rule: **Avro for moving records (write-heavy, streaming), Parquet for storing and querying (read-heavy analytics)**. CSV/JSON only at the edges (ingest/export).
- Parquet files are **immutable** — you cannot update a row in place. Table formats (Delta/Iceberg/Hudi) handle updates by rewriting files and tracking which files are current.`,
      why: `A query like "average temperature per building last month" only needs 3 columns. With CSV you must read and parse every byte of every row. With Parquet you read just those 3 compressed columns and skip months you don't need — often 10–100× less data read, which directly means faster and cheaper queries.`,
      analogy: `A CSV is a handwritten notebook: anyone can read it but finding all temperatures means reading every page. Parquet is a filing cabinet with one drawer per column and a label on each folder saying "values from 18 to 24" — you open only the drawers and folders you need.`,
      code: [
        {
          title: 'Why columnar + compression wins: a size experiment in plain Python',
          lang: 'python',
          code: `import csv, io, json, zlib, random

random.seed(1)
rows = [{"device_id": f"FL3-TEMP-{i % 50:03d}",
         "ts": f"2026-03-01T10:{i % 60:02d}:00Z",
         "metric": "temperature",
         "value": round(20 + random.random() * 3, 1)} for i in range(20000)]

# Row-oriented text formats
buf = io.StringIO()
w = csv.DictWriter(buf, fieldnames=rows[0].keys()); w.writeheader(); w.writerows(rows)
csv_bytes = buf.getvalue().encode()
json_bytes = "\\n".join(json.dumps(r) for r in rows).encode()   # JSON Lines

# Column-oriented: store each column together, then compress (what Parquet does, simplified)
columns = {k: "\\n".join(str(r[k]) for r in rows).encode() for k in rows[0]}
col_compressed = sum(len(zlib.compress(v)) for v in columns.values())

print("CSV          :", len(csv_bytes))
print("JSON lines   :", len(json_bytes))
print("CSV gzip     :", len(zlib.compress(csv_bytes)))
print("columnar zlib:", col_compressed)
# Reading only 'value' from the columnar layout touches one column:
print("only 'value' column compressed:", len(zlib.compress(columns["value"])))`,
        },
      ],
      output: `On Python 3.9 this printed about: CSV 1,040,027 bytes, JSON lines 1,999,999, gzipped CSV 82,038, columnar+zlib 24,127, and the \`value\` column alone 19,806. JSON is the biggest (keys repeat on every line), CSV is smaller, compressed CSV is much smaller, and the columnar layout compresses best because each column holds similar values (\`metric\` is the same word 20,000 times and compresses to almost nothing). Most importantly, a query that needs only \`value\` reads just that one small column. Real Parquet adds types, dictionary/run-length encoding and min/max statistics on top of this idea.`,
      questions: [
        { q: 'Parquet vs Avro — when to use which?', a: 'Avro is row-based binary with an embedded schema: good for writing records one at a time, e.g. Kafka messages and ingestion. Parquet is columnar: good for analytics where you read a few columns over many rows. Typical flow: Avro/JSON in transit, Parquet/Delta at rest.' },
        { q: 'Why is Parquet faster for analytics?', a: 'It reads only the needed columns (column pruning), skips row groups using min/max statistics (predicate pushdown), and compresses well because similar values sit together, so less I/O.' },
        { q: 'What are the downsides of CSV?', a: 'No types or schema, no nesting, ambiguous quoting/delimiters/encodings, no compression by default, must parse every row and column. Fine for small exchanges, bad for storage at scale.' },
        { q: 'Can you update a row in a Parquet file?', a: 'No, Parquet files are immutable. To "update", you rewrite the file. Delta Lake/Iceberg/Hudi manage this by writing new files and recording in a transaction log which files are current.' },
      ],
      spoken: `"CSV and JSON are text formats — readable and universal, but untyped, big and slow to scan, so I use them only at the edges, like Planon exports or MQTT payloads. Avro is binary and row-based with the schema attached, which makes it ideal for streaming records through Kafka. Parquet is columnar and compressed with min/max stats per row group, so a query reads only the columns it needs and skips chunks that can't match — that's why it's the storage format under Delta Lake. ORC is the Hive-world equivalent. So: Avro in motion, Parquet at rest."`,
      mistakes: [
        'Storing years of sensor data as CSV or JSON in the lake. It costs more to store and much more to query.',
        'Using \`SELECT *\` on Parquet tables — it throws away the main benefit (reading only needed columns).',
        'Assuming CSV is "simple". Different delimiters, decimal commas (European exports!), encodings and embedded newlines break naive parsers.',
        'Follow-up trap: "Is Delta a file format?" No. Delta is a table format: Parquet data files plus a transaction log.',
      ],
      takeaway: 'Text formats (CSV/JSON) for exchange, Avro for streaming records, Parquet (under Delta/Iceberg) for analytical storage.',
    },
    {
      id: 'columnar-storage',
      title: 'Columnar Storage, Pruning and Data Skipping',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Analytical engines read only the columns and file chunks a query needs, using column pruning, partition pruning and min/max statistics.',
      what: `In a **columnar** store, values of one column are stored next to each other. That enables three tricks that make analytics fast:

1. **Column pruning** — read only the columns the query uses.
2. **Partition pruning** — if the table is split into folders by, say, date, skip folders the \`WHERE\` clause excludes.
3. **Data skipping (predicate pushdown)** — every file/row group stores **min and max** values per column. If a query asks for \`ts >= '2026-03-01'\` and a file's max \`ts\` is February, skip the whole file without opening it.

**Predicate** = a condition in the \`WHERE\` clause. **Pushdown** = applying it as early as possible, at the storage level.

#### Deeper version
- Data skipping only works well if **similar values are close together** in files. If every file contains every device and every day, min/max ranges are wide and nothing is skipped. That is why we **cluster** data: \`OPTIMIZE ... ZORDER BY (device_id)\` (older approach) or **liquid clustering** (\`CLUSTER BY\`, the current Databricks recommendation for new tables) to co-locate rows.
- Delta collects statistics on the first 32 columns by default (configurable via \`delta.dataSkippingNumIndexedCols\` or \`delta.dataSkippingStatsColumns\`) — put filter columns early or configure them.
- Columnar engines also use **vectorised execution** (process a batch of values from one column at once with CPU-friendly loops) — another reason they beat row stores for aggregations.
- Trade-off: writing and single-row updates are more expensive, so columnar formats prefer **append** and **bulk** operations.`,
      why: `Sensor tables become huge fast: 50,000 points × 1 reading/min = 72 million rows a day. Without pruning and skipping, every dashboard query would scan years of data. With good layout, the same query might touch 0.1% of the files.`,
      analogy: `A library with books sorted by topic and a card on each shelf saying "A–C". To find a book on "Boilers" you skip every shelf whose card doesn't cover B. Without sorting (no clustering), every shelf says "A–Z" and you must check them all.`,
      code: [
        {
          title: 'Write queries and layouts that the engine can prune',
          lang: 'sql',
          code: `-- Good: few columns, filter on clustering/partition columns
SELECT device_id, avg(value)
FROM buildings.silver.readings
WHERE ts >= '2026-03-01' AND ts < '2026-03-02'   -- range on ts: files outside are skipped
  AND site_id = 'SE-ALM'                           -- clustered column: more skipping
GROUP BY device_id;

-- Bad: wrapping the column in a function can block skipping on some engines
-- WHERE date_format(ts, 'yyyy-MM-dd') = '2026-03-01'

-- Layout: cluster the table so similar site/time values sit in the same files
ALTER TABLE buildings.silver.readings CLUSTER BY (site_id, ts);
OPTIMIZE buildings.silver.readings;   -- rewrites files according to the clustering keys

-- See what the engine did: look for "files pruned" / "PushedFilters" in the plan
EXPLAIN FORMATTED
SELECT count(*) FROM buildings.silver.readings WHERE site_id = 'SE-ALM';`,
        },
      ],
      output: `The first query reads only \`device_id\`, \`value\`, \`ts\` and \`site_id\`, and only files whose min/max \`ts\` overlap 1 March and whose \`site_id\` range contains \`SE-ALM\`. After clustering, rows from one site and time range sit together, so most files are skipped. In the Databricks query profile you can see "files read" vs "files pruned" to confirm it worked.`,
      questions: [
        { q: 'What is predicate pushdown?', a: 'Applying WHERE filters at the storage/scan level — using file and row-group statistics or partition folders — so data that cannot match is never read.' },
        { q: 'Column pruning vs partition pruning?', a: 'Column pruning skips columns you did not select. Partition pruning skips whole directories/partitions excluded by your filter on the partition column.' },
        { q: 'Why does clustering/Z-ordering help?', a: 'Data skipping uses per-file min/max. Clustering puts similar values in the same files, so ranges are narrow and more files can be skipped for a filter.' },
      ],
      spoken: `"Columnar storage keeps each column together, which lets the engine do three things: read only the columns in the query, skip partitions that the WHERE clause excludes, and skip files or row groups using min and max statistics. That last one only works if data is laid out well, so on Delta I'd use liquid clustering on columns like site and timestamp. For sensor tables with billions of rows that's the difference between scanning everything and touching a tiny fraction of files."`,
      mistakes: [
        '\`SELECT *\` in dashboards and views — reads every column.',
        'Filtering on an expression of the column (e.g. formatting a timestamp as a string) instead of a plain range — may prevent skipping.',
        'Clustering on a column nobody filters by. Choose keys from real query patterns.',
        'Follow-up trap: "Does Z-order still matter?" It still works, but Databricks recommends liquid clustering for new Delta tables; Z-order and partitioning remain for existing tables.',
      ],
      takeaway: 'Fast analytics = read fewer bytes: select few columns, filter on clustered/partitioned columns, and lay out data so min/max skipping works.',
    },
    {
      id: 'table-formats',
      title: 'Table Formats: Delta Lake, Apache Iceberg, Apache Hudi',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A table format adds a transaction log on top of Parquet files, giving ACID writes, schema, updates/deletes, time travel and concurrent access.',
      what: `A folder of Parquet files is not a "table" — there is no way to know which files belong to it right now, no safe concurrent writes, no updates. A **table format** fixes that by adding **metadata** (a log of changes) next to the files.

- **Delta Lake** — created by Databricks, open source. A \`_delta_log/\` folder holds numbered JSON commit files (plus periodic Parquet checkpoints). Each commit says "add these files, remove those files". The default table format on Databricks.
- **Apache Iceberg** — created at Netflix. Uses a tree of metadata files (metadata.json → manifest lists → manifests). Strong multi-engine support (Spark, Trino, Flink, Snowflake, BigQuery). Features like hidden partitioning and partition evolution.
- **Apache Hudi** — created at Uber, focused on fast upserts and incremental pulls; offers Copy-on-Write and Merge-on-Read table types.

All three give: **ACID** transactions, **schema enforcement and evolution**, **UPDATE/DELETE/MERGE**, **time travel** (query older versions), and **scalable metadata** (no slow file listing).

**ACID** = Atomic (all or nothing), Consistent (rules kept), Isolated (concurrent writers don't corrupt each other), Durable (once committed, it stays).

#### Deeper version
- Delta uses **optimistic concurrency control**: writers prepare files, then try to commit the next log version; if someone else committed a conflicting change first, the commit fails and is retried/aborted.
- **Copy-on-write vs merge-on-read**: updating one row in a Parquet file means rewriting the whole file (copy-on-write). **Deletion vectors** (Delta) / delete files (Iceberg) / MoR (Hudi) instead mark rows as deleted and merge at read time — faster writes, slightly slower reads, compacted later.
- Maintenance: \`OPTIMIZE\` compacts small files; \`VACUUM\` physically deletes files no longer referenced (after a retention period, default 7 days) — important for GDPR erasure because time travel keeps old files until vacuumed.
- **Delta UniForm** can generate Iceberg (and Hudi) metadata for a Delta table so Iceberg readers can use it; and Databricks Unity Catalog can also manage Iceberg tables. Check current docs for the exact support level — this area moves quickly.`,
      why: `Sensor pipelines constantly append, correct, de-duplicate and delete data (GDPR!). Without a table format, a failed job leaves half-written files, two jobs writing at once corrupt each other, and "delete this person's data" means rewriting folders by hand.`,
      analogy: `The Parquet files are pages in a binder. The transaction log is the binder's table of contents with a dated change history: "v12: added pages 40-45, removed page 7". Readers trust only the table of contents, so a page someone is still writing (not listed yet) is invisible, and you can look at the contents page from last Tuesday (time travel).`,
      code: [
        {
          title: 'Delta Lake features in Databricks SQL',
          lang: 'sql',
          code: `-- Create a managed Delta table in Unity Catalog
CREATE TABLE IF NOT EXISTS buildings.silver.readings (
  site_id STRING, building_id STRING, device_id STRING,
  metric STRING, value DOUBLE, ts TIMESTAMP
) CLUSTER BY (site_id, ts);

-- ACID update/delete (rewrites or marks affected files, one atomic commit)
DELETE FROM buildings.silver.readings WHERE device_id = 'TEST-SIM-01';

-- Every commit is a version
DESCRIBE HISTORY buildings.silver.readings;

-- Time travel: what did the table look like yesterday / at version 41?
SELECT count(*) FROM buildings.silver.readings TIMESTAMP AS OF '2026-03-01';
SELECT count(*) FROM buildings.silver.readings VERSION AS OF 41;

-- Undo a bad load
RESTORE TABLE buildings.silver.readings TO VERSION AS OF 41;

-- Maintenance: compact small files, then remove unreferenced old files (> 7 days old)
OPTIMIZE buildings.silver.readings;
VACUUM buildings.silver.readings;`,
        },
      ],
      output: `\`DESCRIBE HISTORY\` lists each version with the operation (WRITE, DELETE, MERGE, OPTIMIZE), user and metrics. \`VERSION AS OF 41\` reads the files that were current at version 41. \`RESTORE\` creates a new version that points back to the old file set — a fast "undo" for a bad load. \`VACUUM\` then deletes files that are no longer referenced and older than the retention window, after which time travel to those versions is no longer possible.`,
      questions: [
        { q: 'What is Delta Lake?', a: 'An open-source table format: Parquet data files plus a transaction log (_delta_log) that gives ACID transactions, schema enforcement/evolution, MERGE/UPDATE/DELETE, time travel and scalable metadata on object storage.' },
        { q: 'Delta vs Iceberg?', a: 'Same goal, different metadata design and ecosystems. Delta is native and most optimised on Databricks. Iceberg has very broad multi-engine support and features like hidden partitioning. Interop tools (UniForm) narrow the gap.' },
        { q: 'What do OPTIMIZE and VACUUM do?', a: 'OPTIMIZE compacts many small files into fewer larger ones (and applies clustering). VACUUM physically deletes data files no longer referenced by the table and older than the retention threshold (default 7 days).' },
        { q: 'How does Delta handle two writers at once?', a: 'Optimistic concurrency: each writer tries to commit the next log version atomically; if a conflicting commit happened meanwhile, the later writer gets a conflict exception and must retry.' },
      ],
      spoken: `"A table format turns a folder of Parquet files into a real table. Delta Lake keeps a transaction log next to the files; each commit records which files were added and removed, so writes are atomic, readers never see half-written data, and you get MERGE, deletes, schema enforcement and time travel. Iceberg and Hudi solve the same problem with different metadata designs — Iceberg is very strong on multi-engine support. On Databricks I'd use Delta, run OPTIMIZE to compact small files, and VACUUM to clean up old files — which also matters for GDPR deletes."`,
      mistakes: [
        'Thinking DELETE removes data physically. Old files stay for time travel until VACUUM runs — relevant for GDPR erasure.',
        'Setting VACUUM retention to 0 hours casually — it can break running readers/streams and removes your undo ability.',
        'Writing to a Delta table\'s folder with plain Parquet writers or deleting files by hand — it corrupts the table\'s consistency.',
        'Follow-up trap: "Is time travel a backup?" No. It depends on the same storage and is limited by VACUUM/log retention. Use proper backups/replication for disaster recovery.',
      ],
      takeaway: 'Delta/Iceberg/Hudi = Parquet + a transaction log, which is what makes lake files behave like reliable database tables.',
    },
    {
      id: 'medallion-architecture',
      title: 'Medallion Architecture (Bronze, Silver, Gold)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Organise the lakehouse in layers: bronze = raw as received, silver = cleaned and conformed, gold = business-ready aggregates and models.',
      what: `**Medallion architecture** is a simple way to organise tables in a lakehouse into three quality layers:

- **Bronze (raw)** — data exactly as it arrived from the source, plus metadata like \`_ingested_at\` and \`_source_file\`. Append-only. Nothing is thrown away. Example: raw MQTT JSON messages from building gateways, raw Planon API responses.
- **Silver (clean, conformed)** — parsed, typed, de-duplicated, validated, units standardised, timestamps in UTC, joined to reference data (which device is in which room). One clean row per reading. Example: \`silver.readings\`, \`silver.spaces\`.
- **Gold (business-ready)** — aggregated and modelled for a use case: star schemas, KPIs, features for ML. Example: \`gold.fact_energy_hourly\`, \`gold.space_utilisation_daily\`.

#### Deeper version
- Each hop is a pipeline, ideally **incremental** (process only new data) and **idempotent**.
- Bronze is your **replay buffer**: if silver logic is wrong, rebuild silver from bronze. Keep bronze retention long enough (and GDPR-compliant — bronze may contain personal data, so it needs strict access and retention too).
- Silver is where **data-quality rules** live; bad rows go to a **quarantine** table instead of silently disappearing.
- Gold is shaped by **consumers**: Power BI semantic models, an energy-optimisation model, an API for a React dashboard.
- Map layers to **Unity Catalog schemas** or catalogs (\`buildings.bronze\`, \`buildings.silver\`, \`buildings.gold\`) with different permissions: few people read bronze, analysts read gold.
- Medallion is a convention, not a law. Some teams add a "landing" zone (files before bronze) or split gold into "marts". Don't over-layer — every copy costs storage and compute.`,
      why: `Without layers, every consumer cleans raw data their own way and numbers differ between teams. Layers give a clear contract: "if you read silver, it's deduplicated and in UTC; if you read gold, it's the official KPI". They also make debugging easy: you can compare bronze vs silver to see what a rule dropped.`,
      analogy: `Like a water treatment plant: bronze is the raw river water in the intake tank, silver is filtered and cleaned water, gold is bottled water with a label, ready for a specific customer.`,
      code: [
        {
          title: 'Bronze → Silver → Gold with PySpark on Databricks',
          lang: 'python',
          code: `from pyspark.sql import functions as F

# BRONZE: Auto Loader picks up new JSON files from the landing folder, stores them raw
(spark.readStream.format("cloudFiles")
   .option("cloudFiles.format", "json")
   .option("cloudFiles.schemaLocation", "/Volumes/buildings/meta/schemas/gateway")
   .load("/Volumes/buildings/landing/gateway/")
   .withColumn("_ingested_at", F.current_timestamp())
   .withColumn("_source_file", F.col("_metadata.file_path"))
   .writeStream
   .option("checkpointLocation", "/Volumes/buildings/meta/chk/bronze_gateway")
   .trigger(availableNow=True)
   .toTable("buildings.bronze.gateway_raw"))

# SILVER: type, clean, standardise, de-duplicate
silver = (spark.read.table("buildings.bronze.gateway_raw")
  .select("device_id", F.to_timestamp("ts").alias("ts"),
          "metric", F.col("value").cast("double").alias("value"))
  .where(F.col("value").isNotNull())
  .dropDuplicates(["device_id", "metric", "ts"]))

# GOLD: hourly energy per building, joined to the device->building mapping
gold = (silver.where("metric = 'energy_kwh'")
  .join(spark.read.table("buildings.silver.devices"), "device_id")
  .groupBy("building_id", F.date_trunc("hour", "ts").alias("hour"))
  .agg(F.sum("value").alias("kwh")))
gold.write.mode("overwrite").saveAsTable("buildings.gold.energy_hourly")`,
        },
      ],
      output: `Bronze receives every file exactly once (Auto Loader tracks which files it has processed in the checkpoint) and keeps the raw content. Silver has typed, de-duplicated readings. Gold has one row per building per hour with total kWh, ready for a dashboard. For brevity silver and gold here are full recomputes; in production they would be incremental (streaming with \`availableNow\` or MERGE by time window) — see the idempotency and late-data topics.`,
      questions: [
        { q: 'What is the medallion architecture?', a: 'A layering pattern: bronze holds raw data as ingested, silver holds cleaned, validated, conformed data, gold holds business-level aggregates and models for specific consumers.' },
        { q: 'Why keep bronze if silver is cleaned?', a: 'Bronze is the replayable source of truth. When cleaning logic changes or has a bug, you rebuild silver from bronze without re-collecting from devices or source systems, and you can audit what arrived.' },
        { q: 'Where do data-quality checks go?', a: 'Mostly at bronze → silver (schema, nulls, ranges, duplicates) with failing rows quarantined, plus business-rule checks on gold (e.g. building totals match meter totals).' },
        { q: 'Is gold always aggregated?', a: 'Not necessarily. Gold is "consumer-ready": it can be a star schema with fine-grained facts, a KPI table, or an ML feature table.' },
      ],
      spoken: `"Medallion architecture organises the lakehouse in three layers. Bronze is raw data exactly as it arrived — gateway JSON, Planon API responses — plus ingestion metadata, append-only, so I can always replay. Silver is cleaned and conformed: typed, de-duplicated, UTC timestamps, standard units, joined to the device and space reference data, with bad rows quarantined. Gold is business-ready: star schemas and KPIs like hourly energy per building or daily space utilisation, feeding Power BI or ML. Each layer gets its own Unity Catalog schema and permissions."`,
      mistakes: [
        'Cleaning or filtering in bronze. Then you cannot replay or audit what the source really sent.',
        'Creating dozens of layers ("silver2", "gold_final_v3"). More copies = more cost and confusion.',
        'Forgetting that bronze may hold personal data (badge IDs, emails in work orders) and giving it broad access.',
        'Follow-up trap: "Is medallion a Databricks feature?" No, it is a design convention; Databricks popularised the name.',
      ],
      takeaway: 'Bronze = raw and replayable, silver = clean and trustworthy, gold = shaped for a consumer — each layer with its own contract and permissions.',
    },
    // ────────────────────────── INTERMEDIATE ──────────────────────────
    {
      id: 'partitioning-small-files',
      title: 'Partitioning and the Small-Files Problem',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Partition big tables by a low-cardinality column (like date) so queries skip folders — but too many partitions create millions of tiny files that kill performance.',
      what: `**Partitioning** = splitting a table's files into folders by the value of a column, e.g. \`/readings/date=2026-03-01/\`. A query with \`WHERE date = '2026-03-01'\` reads only that folder (**partition pruning**).

The **small-files problem**: every file has a fixed overhead (opening it, reading its footer, listing it in object storage, a task in Spark). Ten thousand 50 KB files are **much** slower than ten 50 MB files holding the same data. Small files appear when:
- you partition by a **high-cardinality** column (many distinct values) like \`device_id\` → one tiny file per device per day,
- streaming jobs write a few rows every few seconds,
- many parallel tasks each write a small piece.

**Cardinality** = the number of distinct values in a column.

#### Deeper version
- Classic guidance for Delta/Parquet: target files of roughly **100 MB – 1 GB**; only partition tables larger than about **1 TB**, and make sure each partition holds at least ~1 GB. Partition by **date** (not by timestamp, not by device).
- On Databricks, for new tables, **liquid clustering** (\`CLUSTER BY\`) is recommended instead of partitioning + Z-order: it organises data by keys without fixed folders, and you can change keys later. Predictive optimization (managed tables) can run \`OPTIMIZE\`/\`VACUUM\` automatically.
- Fixes for small files: \`OPTIMIZE\` (compaction), **optimized writes** and **auto compaction** table properties, \`coalesce\`/\`repartition\` before writing in plain Spark, longer streaming trigger intervals.
- Too few, huge files is also bad: less parallelism and no skipping. Balance.
- Iceberg's **hidden partitioning** stores the transform (e.g. \`day(ts)\`) in metadata, so users filter on \`ts\` and still get pruning.`,
      why: `IoT data is the textbook small-files generator: thousands of devices each sending small messages continuously. A table partitioned by \`device_id\` and date for 20,000 devices produces 7 million folders a year — listing them alone takes minutes. Getting layout right is one of the biggest cost and performance levers in the job.`,
      analogy: `Partitioning is putting letters into monthly folders so you only open March. The small-files problem is putting every single letter into its own envelope inside its own folder — you spend all your time opening envelopes instead of reading.`,
      code: [
        {
          title: 'Good vs bad layout for a sensor table',
          lang: 'python',
          code: `from pyspark.sql import functions as F

df = spark.read.table("buildings.bronze.readings_parsed")

# BAD: partition by device_id -> 20,000 devices x 365 days = millions of tiny files
# df.write.partitionBy("device_id", "date").saveAsTable("buildings.silver.readings_bad")

# OK (classic): partition by date only, and make files bigger before writing
(df.withColumn("date", F.to_date("ts"))
   .repartition("date")                 # one shuffle so each date's rows are written together
   .write.format("delta")
   .partitionBy("date")
   .mode("overwrite")
   .saveAsTable("buildings.silver.readings_by_date"))

# RECOMMENDED on Databricks for new tables: liquid clustering, no folders
spark.sql("""
  CREATE TABLE IF NOT EXISTS buildings.silver.readings
  (site_id STRING, building_id STRING, device_id STRING,
   metric STRING, value DOUBLE, ts TIMESTAMP)
  CLUSTER BY (site_id, ts)
""")

# Compact small files produced by streaming appends
spark.sql("OPTIMIZE buildings.silver.readings")

# Inspect: number of files and total size
spark.sql("DESCRIBE DETAIL buildings.silver.readings").select("numFiles", "sizeInBytes").show()`,
        },
      ],
      output: `\`DESCRIBE DETAIL\` shows \`numFiles\` and \`sizeInBytes\`. Divide size by files to get the average file size: if it's a few KB or MB, you have a small-files problem and should run \`OPTIMIZE\` (and fix the writer). After \`OPTIMIZE\`, the same data sits in fewer, larger files and queries plan and run faster.`,
      questions: [
        { q: 'What column would you partition a sensor table by?', a: 'A low-cardinality column used in almost every filter — the date (derived from event time). Never device_id or a raw timestamp. On Databricks for new tables I would prefer liquid clustering on (site_id, ts) instead.' },
        { q: 'What is the small-files problem and how do you fix it?', a: 'Too many tiny files make listing, planning and reading slow due to per-file overhead. Fix with compaction (OPTIMIZE), optimized writes/auto compaction, repartitioning before writes, fewer partitions, and longer streaming trigger intervals.' },
        { q: 'What is liquid clustering?', a: 'A Delta Lake layout feature (CLUSTER BY) that clusters data by chosen keys without fixed partition folders; keys can be changed later and clustering is incremental. Databricks recommends it for new tables instead of partitioning and Z-order.' },
        { q: 'Can a table be over-partitioned even if partitions are by date?', a: 'Yes, if each day holds only a few MB. Then you get many small partitions. For small tables, don\'t partition at all.' },
      ],
      spoken: `"Partitioning splits a table into folders by a column so queries can skip folders — for sensor data that's the event date, never the device ID. The trap is the small-files problem: IoT streams and high-cardinality partitions create millions of tiny files, and per-file overhead dominates. I'd aim for files in the hundreds of megabytes, run OPTIMIZE or enable auto compaction, and on Databricks for new tables use liquid clustering on site and timestamp instead of hard partitions, because it avoids tiny folders and lets me change the keys later."`,
      mistakes: [
        'Partitioning by \`device_id\`, \`building_id\` or a full timestamp — the classic small-files disaster.',
        'Partitioning a 50 GB table at all. Below ~1 TB, partitioning often hurts more than it helps.',
        'Running a streaming job with a 1-second trigger forever and never compacting.',
        'Follow-up trap: "Can you combine liquid clustering with partitioning?" No — on Delta a table uses liquid clustering instead of partitioning/Z-order, not both.',
      ],
      takeaway: 'Partition only big tables, only by date; fight small files with compaction — and on Databricks prefer liquid clustering for new tables.',
    },
    {
      id: 'dimensional-modelling',
      title: 'Dimensional Modelling: Facts, Dimensions and Grain',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Model analytics data as fact tables (measurements/events) surrounded by dimension tables (the who/what/where/when context), with a clearly declared grain.',
      what: `**Dimensional modelling** (from Ralph Kimball) is the classic way to design tables for analytics.

- A **fact table** stores **measurements** of a business process — numbers you sum, average or count. Example: \`fact_energy_hourly\` with \`kwh\`; \`fact_space_occupancy\` with \`people_count\`; \`fact_work_order\` with \`hours_spent\`, \`cost\`.
- A **dimension table** stores the **context** used to filter and group: \`dim_building\` (name, country, gross area m²), \`dim_space\` (floor, room type, capacity), \`dim_device\`, \`dim_date\`, \`dim_time\`.
- Facts point to dimensions with **keys** (foreign keys).
- The **grain** is the exact meaning of **one row** in the fact table: "one row = one meter, one hour". Declaring the grain is the **first** design step.

#### Deeper version
Kimball's 4 steps: (1) pick the **business process** (e.g. energy consumption), (2) declare the **grain**, (3) choose the **dimensions**, (4) identify the **facts**.

Kinds of facts:
- **Additive** — can be summed across all dimensions (kWh, cost).
- **Semi-additive** — can be summed across some dimensions but **not time** (a temperature, a meter's cumulative counter, people present at 10:00 — you average or take last value over time, never sum).
- **Non-additive** — ratios like utilisation %, kWh/m²: store the numerator and denominator, compute the ratio at query time.

Kinds of fact tables:
- **Transaction** facts (one row per event: a work order closed),
- **Periodic snapshot** (one row per thing per period: occupancy per room per 15 min),
- **Accumulating snapshot** (one row per process instance, updated as it moves through milestones: work order created → assigned → completed).

Also: **conformed dimensions** (the same \`dim_building\` used by energy, occupancy and maintenance facts so they can be compared), the **date dimension** (holidays, weekdays, fiscal periods, local site calendars), and **factless facts** (events with no number, e.g. a badge swipe or a room booking — you count rows).`,
      why: `Analysts and BI tools (Power BI, Looker) think in "measures by dimensions": kWh **by** building **by** month. A star of facts and dimensions maps directly to that, is easy to understand, and performs well. A clear grain prevents the #1 modelling bug: double counting.`,
      analogy: `A fact table is a till receipt: lines of things that happened with amounts. Dimensions are the labels that let you slice the receipts: which shop, which product, which day. The grain is the rule "one line = one product scanned" — if some lines are "one basket", your totals break.`,
      code: [
        {
          title: 'A small energy & occupancy star schema (Databricks SQL)',
          lang: 'sql',
          code: `-- DIMENSIONS: descriptive context
CREATE TABLE gold.dim_building (
  building_key   BIGINT GENERATED ALWAYS AS IDENTITY,  -- surrogate key
  building_id    STRING,       -- business key (e.g. Planon property code)
  building_name  STRING,
  country        STRING,
  gross_area_m2  DOUBLE,
  building_type  STRING        -- store, office, warehouse
);

CREATE TABLE gold.dim_date (
  date_key INT,                -- 20260301
  date DATE, weekday STRING, is_weekend BOOLEAN, is_public_holiday BOOLEAN, iso_week INT
);

-- FACT: grain = one meter, one hour
CREATE TABLE gold.fact_energy_hourly (
  building_key BIGINT,
  meter_key    BIGINT,
  date_key     INT,
  hour         TINYINT,
  kwh          DOUBLE,          -- additive
  peak_kw      DOUBLE           -- NOT additive over time: use MAX
);

-- Typical question: kWh per m2 per building in March (ratio computed at query time)
SELECT b.building_name,
       SUM(f.kwh) / MAX(b.gross_area_m2) AS kwh_per_m2
FROM gold.fact_energy_hourly f
JOIN gold.dim_building b ON b.building_key = f.building_key
JOIN gold.dim_date d     ON d.date_key     = f.date_key
WHERE d.date BETWEEN '2026-03-01' AND '2026-03-31'
GROUP BY b.building_name;`,
        },
      ],
      output: `The fact table is long and narrow (millions of meter-hours) and holds only keys and numbers. Dimensions are short and wide with descriptive text. The query sums the additive \`kwh\` over the month, then divides by the building area — computing the ratio **after** summing, not averaging per-row ratios, which would give a wrong answer.`,
      questions: [
        { q: 'What is the grain of a fact table and why declare it first?', a: 'The grain is what one row represents (e.g. one meter per hour). Declaring it first decides which dimensions and facts fit, and prevents mixing levels of detail, which causes double counting.' },
        { q: 'Fact vs dimension?', a: 'Facts are numeric measurements of events or states (kWh, people count, cost). Dimensions are descriptive context to filter and group by (building, space, device, date).' },
        { q: 'What is a semi-additive fact? Give an IoT example.', a: 'A measure that can be summed across some dimensions but not time — e.g. room temperature, people present at a moment, or a meter\'s cumulative counter reading. Over time you average, take min/max or last value.' },
        { q: 'What is a conformed dimension?', a: 'A dimension shared with the same keys and meaning across several fact tables (e.g. dim_building used by energy, occupancy and maintenance facts), so they can be combined and compared.' },
        { q: 'How would you store a ratio like utilisation %?', a: 'Store the components (occupied minutes, available minutes) as additive facts and compute the ratio at query time (SUM/SUM), because averaging ratios gives wrong results.' },
      ],
      spoken: `"Dimensional modelling splits analytics data into fact tables — measurements like kWh, people count or work-order cost — and dimension tables — the context like building, space, device and date. The first step is to declare the grain, for example one row per meter per hour, because mixing grains is how you double count. I'm careful with additivity: energy is additive, but temperature or occupancy at a point in time is semi-additive, so you never sum it over time. And ratios like kWh per square metre are computed at query time from summed components, using conformed dimensions shared across energy, occupancy and maintenance."`,
      mistakes: [
        'Not declaring the grain, then mixing hourly and daily rows in one fact table.',
        'Summing semi-additive values over time — e.g. adding up 15-minute people counts to get "people per day".',
        'Storing pre-computed percentages and then averaging them across buildings (Simpson-style wrong totals).',
        'Follow-up trap: "Where do you put the room\'s capacity — fact or dimension?" A descriptive attribute of the room, so the space dimension; but if you need capacity-minutes for utilisation, also store available capacity per period as a fact.',
      ],
      takeaway: 'Declare the grain first, put numbers in facts and context in dimensions, and respect additivity — especially for time-series values.',
    },
    {
      id: 'star-vs-snowflake',
      title: 'Star vs Snowflake Schema',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Star = facts joined to flat, denormalised dimensions; snowflake = dimensions further normalised into sub-tables. Star is simpler and usually faster for BI.',
      what: `Both are ways to arrange facts and dimensions.

- **Star schema** — a fact table in the middle, each dimension is **one flat table** directly joined to it. \`dim_space\` contains room, floor, building, site and country columns all together (some text repeats — that's fine).
- **Snowflake schema** — dimensions are **normalised** into a chain: \`dim_space → dim_floor → dim_building → dim_site → dim_country\`. Less duplication, more joins. The diagram looks like a snowflake.

**Normalise** = split data into more tables so each fact is stored once (what you did in PostgreSQL with 3NF). **Denormalise** = copy attributes into one table to avoid joins.

#### Deeper version
- **Star is the default for BI.** Power BI's documentation explicitly recommends star schemas for its semantic models; fewer joins = simpler DAX and faster queries. Columnar compression makes the repeated text in dimensions cheap.
- Snowflaking is reasonable when a sub-dimension is huge or shared and changes independently, or when the upstream source is already normalised (Planon's property → building → floor → space hierarchy) — you can keep it snowflaked in silver and **flatten into a star in gold**.
- **Hierarchies** (site → building → floor → space) are naturally flattened as columns in the star dimension.
- Don't confuse "snowflake schema" with **Snowflake** the company.`,
      why: `Interviewers use this to check you understand the trade-off between storage/duplication and query simplicity. For building analytics the hierarchy country → site → building → floor → space is everywhere, and how you model it decides how easy every dashboard is.`,
      analogy: `A star is a contact card with name, street, city and country all on one card. A snowflake stores the city on a separate card linked to a country card — no repetition, but you flip through three cards to address an envelope.`,
      code: [
        {
          title: 'Snowflaked in silver, flattened to a star dimension in gold',
          lang: 'sql',
          code: `-- Silver: normalised hierarchy, as Planon delivers it
-- silver.spaces(space_id, floor_id, name, room_type, capacity, area_m2)
-- silver.floors(floor_id, building_id, level)
-- silver.buildings(building_id, site_id, name, gross_area_m2)
-- silver.sites(site_id, country, city)

-- Gold: one flat star dimension, one join from any fact
CREATE OR REPLACE TABLE gold.dim_space AS
SELECT
  s.space_id,
  s.name          AS space_name,
  s.room_type,
  s.capacity,
  s.area_m2,
  f.level         AS floor_level,
  b.building_id,
  b.name          AS building_name,
  st.site_id,
  st.city,
  st.country
FROM silver.spaces s
JOIN silver.floors    f  ON f.floor_id    = s.floor_id
JOIN silver.buildings b  ON b.building_id = f.building_id
JOIN silver.sites     st ON st.site_id    = b.site_id;

-- BI query on the star: only ONE join
SELECT d.country, d.room_type, AVG(o.people_count) AS avg_people
FROM gold.fact_occupancy_15min o
JOIN gold.dim_space d ON d.space_id = o.space_id
GROUP BY d.country, d.room_type;`,
        },
      ],
      output: `The gold \`dim_space\` repeats building and country text on every room row, but analysts and Power BI can now slice occupancy by any level of the hierarchy with one join. With the snowflake version, the same report would need four joins. (In a real gold dimension you would use surrogate keys and handle history — see the SCD topic.)`,
      questions: [
        { q: 'Star vs snowflake schema?', a: 'Star: fact plus flat denormalised dimensions — fewer joins, simpler, faster for BI. Snowflake: dimensions normalised into sub-tables — less redundancy, more joins and complexity.' },
        { q: 'Which would you choose for Power BI?', a: 'Star. Power BI\'s modelling guidance recommends star schemas; relationships are simpler, DAX is easier and performance is better.' },
        { q: 'Isn\'t duplication in a star schema wasteful?', a: 'Dimensions are small compared to facts, and columnar compression makes repeated values cheap. The query simplicity is worth far more than the storage.' },
      ],
      spoken: `"In a star schema each dimension is one flat table joined directly to the fact — so the space dimension carries floor, building, site and country as columns. In a snowflake schema those levels are normalised into separate tables, which means less duplication but more joins. For BI I'd default to a star — Power BI recommends it and the duplication is cheap in columnar storage. Practically, I'd keep Planon's normalised hierarchy in silver and flatten it into star dimensions in gold."`,
      mistakes: [
        'Bringing the fully normalised OLTP model into Power BI and calling it a "snowflake". Analysts drown in joins.',
        'Joining fact to fact directly. Combine facts through conformed dimensions instead.',
        'Thinking the star schema needs a physical star in storage; on a lakehouse it is just tables with keys (foreign keys are informational).',
        'Follow-up trap: "Does Databricks enforce foreign keys?" Primary/foreign key constraints in Unity Catalog are informational (not enforced); they help documentation and query optimisation.',
      ],
      takeaway: 'Star schema (flat dimensions) for consumption; keep normalised hierarchies upstream and flatten them in gold.',
    },
    {
      id: 'scd-surrogate-keys',
      title: 'Slowly Changing Dimensions (SCD Type 1 & 2) and Surrogate Keys',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'SCD1 overwrites old attribute values; SCD2 keeps history by adding a new row with valid_from/valid_to and a new surrogate key.',
      what: `Dimension attributes change slowly over time: a room is converted from "meeting room" to "focus room", a sensor is moved to another floor, a building's area changes after a renovation. A **slowly changing dimension (SCD)** strategy decides what happens to history.

- **SCD Type 1 — overwrite.** Just update the value. No history. Use for corrections (a typo in a name) or when history doesn't matter.
- **SCD Type 2 — add a new row.** Close the old row (\`valid_to = change time\`, \`is_current = false\`) and insert a new row (\`valid_from = change time\`, \`is_current = true\`). Facts recorded before the change keep pointing to the old row. Use when reports must reflect "how it was at the time".
- (Type 0 = never change, Type 3 = keep "previous value" in an extra column, Type 4/6 = hybrids — mention only if asked.)

A **surrogate key** is a meaningless ID generated by the warehouse (1, 2, 3… or a hash), different from the **business/natural key** that comes from the source (Planon's space code \`SE-ALM-B1-3-042\`). In SCD2, one business key has **many** surrogate keys — one per version.

#### Deeper version
- Why surrogate keys: business keys can be reused, changed or collide across sources (two IWMS systems both have space "101"); SCD2 needs a unique key per version; integer keys join fast.
- On Databricks: \`GENERATED ALWAYS AS IDENTITY\` columns, or a deterministic hash like \`sha2(concat_ws('|', space_id, valid_from), 256)\` (hash keys are reproducible across rebuilds; identity values are not).
- Fact loading must look up the dimension version valid **at the event time**: \`fact.ts >= dim.valid_from AND fact.ts < dim.valid_to\` ("point-in-time join").
- Use a far-future \`valid_to\` (e.g. 9999-12-31) instead of NULL to make range joins simple.
- Only track history for attributes that matter (room type, department, floor); treat others as Type 1. Hash the tracked columns to detect changes cheaply.
- Lakeflow Declarative Pipelines (formerly Delta Live Tables) has \`AUTO CDC\` (previously \`APPLY CHANGES INTO\`) with \`STORED AS SCD TYPE 2\` to do this declaratively — check the current docs for the exact syntax name.`,
      why: `Imagine occupancy reports by department. In June, floor 3 moves from the Finance department to IT. With SCD1, all of 2025's Finance occupancy suddenly shows as IT — history is rewritten and last year's report changes. With SCD2, January's facts still point to the Finance version of the room.`,
      analogy: `SCD1 is editing your address in your phone contacts — the old one is gone. SCD2 is a passport history: each new passport has its own number and valid dates, and old stamps remain in the old passport.`,
      code: [
        {
          title: 'SCD Type 2 with MERGE (Databricks SQL)',
          lang: 'sql',
          code: `-- Target: gold.dim_space(space_sk, space_id, room_type, department,
--                         valid_from, valid_to, is_current)
-- Source: silver.spaces_latest (today's snapshot from Planon) with updated_at

MERGE INTO gold.dim_space AS t
USING (
  -- Rows to process: every source row keyed normally...
  SELECT s.space_id AS merge_key, s.* FROM silver.spaces_latest s
  UNION ALL
  -- ...plus a duplicate with NULL key for CHANGED rows, so they get INSERTED as a new version
  SELECT NULL AS merge_key, s.*
  FROM silver.spaces_latest s
  JOIN gold.dim_space d
    ON d.space_id = s.space_id AND d.is_current
  WHERE d.room_type <> s.room_type OR d.department <> s.department
) AS src
ON t.space_id = src.merge_key AND t.is_current
WHEN MATCHED AND (t.room_type <> src.room_type OR t.department <> src.department) THEN
  UPDATE SET t.is_current = false, t.valid_to = src.updated_at      -- close old version
WHEN NOT MATCHED THEN
  INSERT (space_id, room_type, department, valid_from, valid_to, is_current)
  VALUES (src.space_id, src.room_type, src.department,
          src.updated_at, TIMESTAMP'9999-12-31', true);              -- new version
-- (space_sk is an IDENTITY column, filled automatically.
--  NULL-safe comparison: use NOT (a <=> b) if attributes can be NULL.)`,
        },
        {
          title: 'Runnable SCD2 + point-in-time join demo (Python + SQLite)',
          lang: 'python',
          code: `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE dim_space (space_sk INTEGER PRIMARY KEY, space_id TEXT, department TEXT,
                        valid_from TEXT, valid_to TEXT, is_current INT);
INSERT INTO dim_space VALUES (1, 'B1-3-042', 'Finance', '2025-01-01', '9999-12-31', 1);

CREATE TABLE occupancy (space_id TEXT, ts TEXT, people INT);
INSERT INTO occupancy VALUES ('B1-3-042', '2026-05-10 10:00', 6),
                             ('B1-3-042', '2026-07-02 10:00', 4);
""")

def apply_change(space_id, new_dept, changed_at):
    cur = db.execute("SELECT department FROM dim_space WHERE space_id=? AND is_current=1",
                     (space_id,)).fetchone()
    if cur and cur[0] == new_dept:
        return                                   # no change -> nothing to do (idempotent)
    db.execute("UPDATE dim_space SET valid_to=?, is_current=0 "
               "WHERE space_id=? AND is_current=1", (changed_at, space_id))
    db.execute("INSERT INTO dim_space (space_id, department, valid_from, valid_to, is_current) "
               "VALUES (?, ?, ?, '9999-12-31', 1)", (space_id, new_dept, changed_at))

apply_change("B1-3-042", "IT", "2026-06-15")
apply_change("B1-3-042", "IT", "2026-06-15")     # re-run: no duplicate version

for row in db.execute("SELECT * FROM dim_space"):
    print(row)

# Point-in-time join: each reading gets the department valid AT ITS TIME
q = """SELECT o.ts, d.department, o.people
       FROM occupancy o JOIN dim_space d
         ON d.space_id = o.space_id AND o.ts >= d.valid_from AND o.ts < d.valid_to
       ORDER BY o.ts"""
for row in db.execute(q):
    print(row)`,
        },
      ],
      output: `The Python demo prints:

\`\`\`text
(1, 'B1-3-042', 'Finance', '2025-01-01', '2026-06-15', 0)
(2, 'B1-3-042', 'IT', '2026-06-15', '9999-12-31', 1)
('2026-05-10 10:00', 'Finance', 6)
('2026-07-02 10:00', 'IT', 4)
\`\`\`

The old version is closed on 15 June and a new version with a new surrogate key (2) is opened. Running the change twice does not create a third row. The May reading is attributed to Finance and the July reading to IT — history is preserved. The MERGE version does the same at scale: the "NULL merge key" trick makes a changed row both **update** (close the old version) and **insert** (open the new one) in one atomic statement.`,
      questions: [
        { q: 'SCD Type 1 vs Type 2?', a: 'Type 1 overwrites the attribute, losing history — use for corrections. Type 2 closes the current row and inserts a new versioned row with validity dates, preserving history so old facts keep their original context.' },
        { q: 'Why use surrogate keys instead of the source ID?', a: 'Source keys may change, be reused or collide across systems, and in SCD2 one business key has many versions, each needing its own unique key. Surrogate keys also decouple the warehouse from source systems.' },
        { q: 'How do you join facts to an SCD2 dimension?', a: 'Either store the correct surrogate key in the fact at load time (look up the version valid at the event time), or do a point-in-time range join on business key plus ts between valid_from and valid_to.' },
        { q: 'How do you implement SCD2 on Delta Lake?', a: 'A MERGE that closes changed current rows and inserts new versions (staging union trick), or declaratively with Lakeflow Declarative Pipelines\' AUTO CDC / APPLY CHANGES with SCD type 2.' },
      ],
      spoken: `"Slowly changing dimensions are about how to handle changes in dimension attributes. Type 1 just overwrites — fine for fixing a typo. Type 2 keeps history: I close the current row with a valid_to date and insert a new row with a new surrogate key, so when a floor moves from Finance to IT, last year's occupancy still reports under Finance. Surrogate keys matter because one business key from Planon now has several versions. On Delta I implement it with a MERGE that both closes and inserts, or with AUTO CDC in Lakeflow Declarative Pipelines, and I join facts using the version valid at the event time."`,
      mistakes: [
        'Using SCD2 for every column. Track history only for attributes that change the meaning of reports; it adds rows and complexity.',
        'Joining facts to the dimension on business key + \`is_current = true\` — this silently re-labels all history with today\'s values.',
        'Comparing attributes with \`<>\` when they can be NULL — NULL <> \'x\' is NULL, so changes are missed. Use the null-safe \`<=>\` operator.',
        'Follow-up trap: "What if a change arrives late, with a date in the past?" Then you must split an existing version (back-dated SCD2), which is much harder — design ingestion so effective dates come from the source.',
      ],
      takeaway: 'SCD1 overwrites, SCD2 versions; with SCD2 use surrogate keys and point-in-time joins so history stays true.',
    },
    {
      id: 'data-vault-obt',
      title: 'Data Vault and One-Big-Table (OBT)',
      level: 'intermediate',
      priority: 'good',
      frequency: 'occasional',
      summary: 'Data Vault = hubs, links and satellites for an auditable, source-agnostic integration layer; OBT = one wide denormalised table for simple, fast consumption.',
      what: `Two other modelling styles you should be able to describe.

**Data Vault** (Dan Linstedt) splits data into three kinds of tables:
- **Hubs** — one row per unique **business key** (e.g. every building code ever seen).
- **Links** — relationships between hubs (building ↔ meter).
- **Satellites** — descriptive attributes **with history**, hanging off a hub or link (building name, area, with load dates).

It is **insert-only**, keeps full history and source lineage, and makes adding a new source easy. Downside: many tables and joins — you usually build star schemas on top for reporting.

**One-Big-Table (OBT)** — pre-join everything into one very wide denormalised table: each occupancy reading row also carries room type, floor, building name, country, department… No joins at query time.

#### Deeper version
- Data Vault shines in large enterprises integrating many systems (several IWMS, ERP, HR, multiple BMS vendors) with heavy audit needs. Keys are usually **hash keys** of business keys so loads can run in parallel. It typically sits in the silver layer ("raw vault" / "business vault"), with stars in gold.
- OBT works well on columnar engines (unused columns cost nothing to read, repeated values compress well) and for tools that dislike joins, ML feature tables and quick dashboards. Problems: dimension changes force rewriting huge tables, different grains can't live together, and the table drifts into a dumping ground.
- A pragmatic platform often uses: normalised/vault-ish silver for integration → star schema gold for BI → OBT/wide feature tables for specific dashboards or ML.`,
      why: `Interviewers ask "which modelling approach would you use?" They want to hear you know the options and choose based on sources, audit needs and consumers — not dogma.`,
      analogy: `Data Vault is a library's card catalogue: one card per book (hub), cards linking books to authors (links), and dated notes about each edition (satellites) — perfect for librarians, tedious for readers. OBT is a printed "everything you need" handout: easy to read, painful to update.`,
      code: [
        {
          title: 'Data Vault tables vs one big table',
          lang: 'sql',
          code: `-- DATA VAULT (silver integration layer)
CREATE TABLE silver.hub_building (
  building_hk  STRING,     -- sha2(upper(trim(building_code)), 256)
  building_code STRING,    -- business key
  load_ts TIMESTAMP, record_source STRING
);
CREATE TABLE silver.link_building_meter (
  building_meter_hk STRING, building_hk STRING, meter_hk STRING,
  load_ts TIMESTAMP, record_source STRING
);
CREATE TABLE silver.sat_building_planon (
  building_hk STRING, load_ts TIMESTAMP, hash_diff STRING,   -- hash of attributes to detect change
  name STRING, gross_area_m2 DOUBLE, building_type STRING, record_source STRING
);

-- ONE BIG TABLE (gold, for a single dashboard or ML feature set)
CREATE OR REPLACE TABLE gold.obt_occupancy_15min AS
SELECT o.ts_15min, o.people_count, o.capacity,
       sp.space_name, sp.room_type, sp.floor_level,
       sp.building_name, sp.city, sp.country, sp.department
FROM gold.fact_occupancy_15min o
JOIN gold.dim_space sp ON sp.space_sk = o.space_sk;`,
        },
      ],
      output: `The vault keeps building keys, relationships and attribute history separately — easy to add a second IWMS as a new satellite with its own \`record_source\`. The OBT gives a dashboard author one table with everything; filtering by country or room type needs no joins.`,
      questions: [
        { q: 'What are hubs, links and satellites?', a: 'Hubs hold unique business keys, links hold relationships between hubs, satellites hold descriptive attributes with history and source metadata attached to a hub or link.' },
        { q: 'When would you use Data Vault?', a: 'When integrating many changing source systems with strong audit/lineage requirements, usually as an integration layer under star-schema marts. For a small platform it is often overkill.' },
        { q: 'Pros and cons of one-big-table?', a: 'Pros: no joins, simple for analysts and ML, fast on columnar storage. Cons: duplication, expensive rewrites when dimensions change, can\'t mix grains, tends to become messy.' },
      ],
      spoken: `"Data Vault models integration data as hubs for business keys, links for relationships and satellites for historised attributes. It's insert-only and very auditable, and adding a new source like a second IWMS is just a new satellite — but it's join-heavy, so you build star schemas on top for reporting. One-big-table is the opposite extreme: everything pre-joined into one wide table, great for a single dashboard or an ML feature set on columnar storage, but painful when dimensions change. I'd use stars as the default gold model and pick vault or OBT only when the situation calls for it."`,
      mistakes: [
        'Exposing a Data Vault directly to BI users — they need stars or views on top.',
        'Building an OBT that mixes grains (hourly energy and daily occupancy in one table).',
        'Choosing Data Vault for a team of two with three sources — the overhead outweighs the benefit.',
        'Follow-up trap: "Is OBT bad practice?" Not inherently — it is a consumption shape. It is bad as the only, central model.',
      ],
      takeaway: 'Data Vault for auditable multi-source integration, star schema for BI, OBT for narrow, specific consumers — choose by need.',
    },
    {
      id: 'time-series-modelling',
      title: 'Time-Series Modelling for Sensor Data (Wide vs Long, Units, Metadata)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Store sensor data long/narrow (one row per device, metric, timestamp, value) in UTC with standard units, and keep device/point metadata in separate dimension tables.',
      what: `Sensor data is **time-series**: a sequence of values for the same thing over time. Two basic table shapes:

- **Long / narrow** (also called "tall" or EAV): one row per reading → \`(device_id, metric, ts, value)\`. Adding a new metric (e.g. "voc_ppb") needs **no schema change**. Every device can have different metrics.
- **Wide**: one row per device per timestamp, one column per metric → \`(device_id, ts, temperature, humidity, co2, occupancy)\`. Easy to read and to feed to ML, but sparse (many NULLs) when devices report different things or at different times, and every new metric is a schema change.

Rules of thumb for building data:
- **Silver: long.** Flexible, matches how sensors actually report.
- **Gold: wide** where a consumer needs it (e.g. a "room comfort per 15 min" table for a dashboard or an ML feature table), produced by **pivoting** after aligning to time buckets.
- Timestamps in **UTC**, plus the site's **time zone** in a dimension to compute local hours (opening hours, weekends).
- **Units standardised** (°C, kWh, ppm), with the original unit kept or validated.
- **Metadata separate**: a device/point dimension says what each sensor measures, its unit, which room/asset it is in, the sampling interval and whether the value is instantaneous, an average or a **cumulative counter**.

#### Deeper version
- **Kinds of measures**: instantaneous (temperature now), interval (kWh consumed in last 15 min), cumulative counter (meter total since installation — compute consumption as the difference between readings, and handle **counter resets/rollovers**), state/boolean (door open, PIR motion), events (alarm raised).
- **Semantic tagging**: BMS point names are chaotic ("AHU01_SAT_C", "B2.L3.VAV12.ZnT"). Standards like **Project Haystack** and **Brick Schema** give machine-readable tags/ontologies (e.g. "zone air temperature sensor in VAV 12") so you can query "all supply-air temperatures" across vendors. Mapping points to a common model is a big part of a building data platform.
- **Precision and types**: \`DOUBLE\` for values, \`TIMESTAMP\` (UTC) for ts; keep \`quality\` flags from the source (BACnet and OPC UA carry status/quality codes).
- **Dedicated TSDBs** (InfluxDB, TimescaleDB, Azure Data Explorer) excel at recent-data queries and downsampling; the lakehouse is better for long history, joins with business data, and ML. Many platforms use both.
- **Volume math**: 30,000 points × 1/min ≈ 43 million rows/day ≈ 16 billion/year → clustering on (site, ts) and pre-aggregated gold tables are mandatory.`,
      why: `Most of the IKEA platform's data volume is sensor time-series. The model decides whether adding a new sensor type is a config change or a schema migration, whether dashboards are fast, and whether numbers are correct (summing cumulative counters or mixing °F and °C gives nonsense).`,
      analogy: `Long format is a diary: each line says "10:00 — temperature — 21.5". Wide format is a spreadsheet with a column per measurement. A diary never runs out of columns; a spreadsheet is easier to scan by eye but full of empty cells if you didn't measure everything every time.`,
      code: [
        {
          title: 'Long silver table, device metadata, and a pivot to wide gold',
          lang: 'sql',
          code: `-- Silver, LONG: one row per reading
CREATE TABLE IF NOT EXISTS buildings.silver.readings (
  device_id STRING, point_id STRING, metric STRING,   -- e.g. 'zone_air_temp'
  value DOUBLE, unit STRING,                          -- standardised unit, e.g. 'degC'
  quality STRING,                                     -- source quality flag ('good','uncertain')
  ts TIMESTAMP,                                       -- event time, UTC
  _ingested_at TIMESTAMP
) CLUSTER BY (device_id, ts);

-- Dimension: what each point measures and where it is
-- silver.points(point_id, device_id, space_id, metric, unit,
--               measure_kind,   -- 'instant' | 'interval' | 'cumulative' | 'state'
--               sample_interval_s, brick_class)

-- Gold, WIDE: comfort per room per 15 minutes (pivot after bucketing)
CREATE OR REPLACE TABLE buildings.gold.room_comfort_15min AS
SELECT p.space_id,
       window(r.ts, '15 minutes').start                            AS bucket_start,
       AVG(CASE WHEN r.metric = 'zone_air_temp' THEN r.value END)   AS temp_c,
       AVG(CASE WHEN r.metric = 'zone_rh'       THEN r.value END)   AS rh_pct,
       MAX(CASE WHEN r.metric = 'zone_co2'      THEN r.value END)   AS co2_ppm_max
FROM buildings.silver.readings r
JOIN buildings.silver.points p ON p.point_id = r.point_id
WHERE r.quality = 'good'
GROUP BY p.space_id, window(r.ts, '15 minutes');`,
        },
        {
          title: 'Turning a cumulative meter counter into consumption (plain Python)',
          lang: 'python',
          code: `# Energy meters often report a running total (kWh since installation).
readings = [("2026-03-01T10:00Z", 1500.0), ("2026-03-01T10:15Z", 1512.5),
            ("2026-03-01T10:30Z", 1526.0),
            ("2026-03-01T10:45Z", 3.0),       # meter replaced / counter reset!
            ("2026-03-01T11:00Z", 15.5)]

consumption = []
for (t0, v0), (t1, v1) in zip(readings, readings[1:]):
    delta = v1 - v0
    if delta < 0:            # reset: assume the counter restarted at 0
        delta = v1           # (flag it for review in real life)
    consumption.append((t1, round(delta, 2)))

for row in consumption:
    print(row)
print("total kWh:", sum(d for _, d in consumption))`,
        },
      ],
      output: `The Python snippet prints:

\`\`\`text
('2026-03-01T10:15Z', 12.5)
('2026-03-01T10:30Z', 13.5)
('2026-03-01T10:45Z', 3.0)
('2026-03-01T11:00Z', 12.5)
total kWh: 41.5
\`\`\`

Summing the raw counter values would give 4,557 "kWh" — nonsense. Differencing gives real consumption, and the negative jump (reset) is handled instead of producing −1,523 kWh. In the SQL, the long silver table absorbs any new metric without a schema change, and the gold pivot produces one tidy row per room per 15 minutes for dashboards. In Spark, \`window(ts, '15 minutes')\` returns a struct whose \`.start\` is the bucket start.`,
      questions: [
        { q: 'Wide or long format for sensor data?', a: 'Long (device, metric, ts, value) for ingestion and silver: flexible and handles heterogeneous, irregular sensors without schema changes. Wide for specific consumers (dashboards, ML features) after bucketing and pivoting.' },
        { q: 'How do you handle cumulative energy meter readings?', a: 'Compute consumption as the difference between consecutive readings per meter (LAG), handle counter resets/rollovers and meter replacements, and attribute deltas to intervals. Never sum the raw counter values.' },
        { q: 'Why store timestamps in UTC?', a: 'Sites span time zones and daylight-saving changes create duplicate or missing local hours. Store UTC, keep the site time zone in a dimension, and convert to local time only for local-time logic like opening hours.' },
        { q: 'How do you make sensors from different BMS vendors comparable?', a: 'Map raw point names to a common semantic model (e.g. Brick Schema or Haystack tags), standardise units, and keep the mapping in a point dimension managed as reference data.' },
      ],
      spoken: `"For sensor data I'd store silver in long format — device, point, metric, value, unit, quality and a UTC event timestamp — because sensors are heterogeneous and new metrics shouldn't need a schema change. Metadata goes in a point dimension: what it measures, unit, which room, sampling interval and whether it's instantaneous, interval or a cumulative counter, ideally tagged with something like Brick Schema. For consumers I pivot into wide gold tables after bucketing, like comfort per room per fifteen minutes. And I'm careful with semantics — cumulative meters are differenced with reset handling, never summed."`,
      mistakes: [
        'Mixing units in one column (°C and °F, Wh and kWh) without a unit column or standardisation.',
        'Storing local time without the zone — daylight-saving changes create duplicate and missing hours.',
        'Summing cumulative counters or averaging energy instead of summing interval consumption.',
        'Follow-up trap: "Why not just use a wide table with 200 columns?" Most would be NULL for most devices, every new point type is a migration, and different sampling rates don\'t align on one timestamp.',
      ],
      takeaway: 'Long + UTC + standard units + rich point metadata in silver; wide, bucketed tables only for specific consumers — and know whether each measure is instant, interval or cumulative.',
    },
    {
      id: 'downsampling-gaps-interpolation',
      title: 'Downsampling, Aggregation Windows, Irregular Intervals, Gaps and Interpolation',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Align irregular sensor readings into fixed time buckets, pick the right aggregate per measure, detect gaps, and fill them only when it is safe (and flag it).',
      what: `Real sensors don't report neatly every minute. Some send **every 30 s**, some **only on change** (change-of-value, COV — common in BACnet), some go **offline**. To analyse them together you need to:

- **Downsample** — turn many fine readings into fewer coarse ones: 1-minute data → 15-minute or hourly buckets. Saves storage and makes dashboards fast.
- **Choose the aggregation per measure**: average for temperature, **sum** for interval energy, **max** for CO₂ peak or peak kW, **last value** for a state, **count** for motion events.
- **Window types**: **tumbling** (fixed, non-overlapping: 10:00–10:15, 10:15–10:30), **sliding/hopping** (overlapping: last 60 min every 5 min), **session** (grouped by activity with an inactivity gap).
- **Detect gaps** — a bucket with no readings, or the time between two readings longer than expected (e.g. > 3 × the sampling interval).
- **Fill gaps** (interpolation) — only if it is safe:
  - **Forward fill** (carry the last value forward) — right for COV/state sensors, where "no message" means "no change". Limit how far you carry it.
  - **Linear interpolation** — draw a straight line between known points; OK for slow-moving temperature over short gaps.
  - **Leave NULL** — for long gaps, or for energy (you can't invent consumption; but you can spread a cumulative counter delta across the gap).

#### Deeper version
- **Time-weighted average**: for irregular or COV data, a plain average of readings is biased (10 readings during a 2-minute spike outweigh 1 reading covering 58 calm minutes). Weight each value by how long it was valid.
- **Bucket boundaries**: define buckets in UTC, label by bucket start, make them half-open [start, end). For **local-day** reports convert to the site time zone first (DST days have 23 or 25 hours).
- **Coverage/completeness**: store \`sample_count\` and \`coverage_pct\` with each bucket so consumers know if "average 21 °C" is based on 15 readings or 1.
- Always **flag imputed values** (\`is_interpolated\`) — ML models and auditors need to know.
- Spark helpers: \`window()\`, \`date_trunc()\`; for gap filling, generate the full bucket grid (\`sequence\` + \`explode\`) and LEFT JOIN, then use \`last(value, ignorenulls=True)\` over a window for forward fill. Recent Databricks runtimes have more time-series helpers — check docs before relying on them.
- Keep raw data (silver) for a period and **aggregates forever** — a common retention tiering.`,
      why: `Energy and comfort KPIs are computed over fixed periods. If gaps are ignored, a building with a dead meter looks super-efficient; if gaps are filled blindly, you invent data. Interviewers love this because it shows you understand the data, not just the tools.`,
      analogy: `Downsampling is summarising a day's diary into one line per hour. Forward fill is assuming the light is still on because nobody wrote "light off". Interpolation is guessing the temperature at 10:30 from 10:00 and 11:00. Both guesses are fine for short gaps; for a 6-hour gap you'd be making things up.`,
      code: [
        {
          title: 'Bucket, time-weight, detect gaps and forward-fill with a limit (plain Python)',
          lang: 'python',
          code: `from datetime import datetime, timedelta

def t(s):
    return datetime.strptime(s, "%H:%M")

# Change-of-value temperature sensor: reports only when the value changes
readings = [(t("10:00"), 21.0), (t("10:02"), 23.0), (t("10:04"), 21.0),
            (t("10:40"), 21.5)]                      # silent 10:04 -> 10:40
BUCKET = timedelta(minutes=15)
MAX_FILL = timedelta(minutes=20)                     # don't carry a value further than this

start, end = t("10:00"), t("11:00")
b = start
while b < end:
    b_end = b + BUCKET
    # value valid at each moment = last reading at or before it (forward fill)
    weighted, covered = 0.0, timedelta(0)
    for i, (ts, val) in enumerate(readings):
        nxt = readings[i + 1][0] if i + 1 < len(readings) else end
        valid_until = min(nxt, ts + MAX_FILL)        # limit forward fill
        lo, hi = max(ts, b), min(valid_until, b_end)
        if hi > lo:
            weighted += val * (hi - lo).total_seconds()
            covered += hi - lo
    raw = [v for ts, v in readings if b <= ts < b_end]
    simple = round(sum(raw) / len(raw), 2) if raw else None
    twa = round(weighted / covered.total_seconds(), 2) if covered else None
    print(b.strftime("%H:%M"), "simple avg:", simple, "| time-weighted:", twa,
          "| coverage %:", round(100 * covered / BUCKET))
    b = b_end`,
        },
      ],
      output: `\`\`\`text
10:00 simple avg: 21.67 | time-weighted: 21.27 | coverage %: 100
10:15 simple avg: None | time-weighted: 21.0 | coverage %: 60
10:30 simple avg: 21.5 | time-weighted: 21.5 | coverage %: 33
10:45 simple avg: None | time-weighted: 21.5 | coverage %: 100
\`\`\`

- 10:00 bucket: the simple average (21.67) over-weights the brief 2-minute spike to 23 °C; the time-weighted average (21.27) reflects that it was 21 °C for 13 of 15 minutes.
- 10:15 bucket: no readings at all, but the COV sensor's last value (21.0) is carried forward — only until 10:24 because of the 20-minute fill limit, so coverage is 60%.
- 10:30 bucket: the gap from 10:24 to 10:40 is left unfilled; only 10:40–10:45 is covered (33%).
- A consumer can now decide: show 10:30 as "low confidence" because coverage is only 33%.`,
      questions: [
        { q: 'How do you downsample 1-minute data to hourly?', a: 'Group by device and a time bucket (date_trunc/window), using the right aggregate per measure: avg (ideally time-weighted) for temperature, sum for interval energy, max for peaks, last for states; also store sample count/coverage.' },
        { q: 'How do you handle gaps in sensor data?', a: 'Detect them (missing buckets or intervals longer than expected), then fill only when justified: forward fill for COV/state sensors with a max duration, linear interpolation for short gaps in slow signals, otherwise leave NULL. Always flag imputed values.' },
        { q: 'Why is a simple average wrong for irregular data?', a: 'Readings are not equally spaced, so periods with many readings get more weight. A time-weighted average weights each value by how long it was valid.' },
        { q: 'Tumbling vs sliding windows?', a: 'Tumbling windows are fixed and non-overlapping (each event in exactly one window, e.g. per 15 min). Sliding/hopping windows overlap (e.g. last hour, updated every 5 min), so an event can be in several windows.' },
      ],
      spoken: `"Sensor data is irregular — some devices report every minute, BACnet points often only on change of value, and some go offline. So I align everything to fixed UTC buckets, with the right aggregate per measure: time-weighted average for temperatures, sum for interval energy, max for peaks, last for states. I detect gaps explicitly and only fill them when it's justified — forward fill with a maximum duration for change-of-value sensors, linear interpolation for short gaps — and I flag imputed values and store a coverage percentage, so a dashboard or a model knows when a number is low confidence."`,
      mistakes: [
        'Averaging readings from a change-of-value sensor — gives heavy weight to periods with frequent changes.',
        'Forward-filling forever: a dead sensor then looks perfectly stable for weeks.',
        'Interpolating energy consumption from nothing — you invent kWh. With cumulative counters, spread the measured delta instead.',
        'Follow-up trap: "How do you tell \'no change\' from \'device offline\'?" Use heartbeats/last-seen timestamps or BACnet/OPC UA status flags; COV devices still send periodic updates or keep-alives on many setups.',
      ],
      takeaway: 'Bucket in UTC, aggregate per measure type (time-weighted for irregular data), detect gaps, fill only with limits — and always record coverage and imputation.',
    },
    {
      id: 'event-time-late-data-watermarks',
      title: 'Event Time vs Processing Time, Late and Out-of-Order Data, Watermarks',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Aggregate by when the reading happened (event time), not when it arrived; use watermarks to decide how long to wait for late data before finalising a window.',
      what: `Every reading has (at least) two times:

- **Event time** — when it **happened** at the sensor (\`ts\` in the payload).
- **Processing time** (or ingestion time) — when your pipeline **received/processed** it.

They differ because gateways buffer data when the building's network is down, MQTT messages get retried, and batches are uploaded late. So data arrives:
- **Late** — e.g. a reading from 09:58 arrives at 11:30.
- **Out of order** — 10:05 arrives before 10:03.

**Always aggregate on event time** — otherwise a network outage moves energy from 09:00 into 11:00.

A **watermark** is the pipeline's rule for "how late can data be and still count?". With a watermark of 2 hours, Spark keeps the state of a 10:00–10:15 window open until it has seen event times beyond 12:15; after that, the window is **finalised** and later data for it is **dropped** (in a streaming aggregation).

#### Deeper version
- In Spark: \`.withWatermark("ts", "2 hours")\` before a \`groupBy(window(...))\`. Watermark = max event time seen − delay. It bounds the **state** Spark keeps in memory (without it, state grows forever).
- **Output modes**: \`append\` emits a window only once, after the watermark passes (final, but delayed); \`update\` emits changing partial results each micro-batch (fast, but consumers see revisions); \`complete\` re-emits everything (small results only).
- Choosing the delay is a business trade-off: longer = more complete, more state/latency; shorter = fresher, more dropped data. Measure actual lateness (\`_ingested_at - ts\` percentiles) per site/gateway before choosing.
- Data later than any watermark (a gateway reconnects after 3 days) still lands in bronze. Handle it with a **batch correction**: recompute affected buckets from silver (e.g. a daily job re-aggregates the last N days with MERGE/replaceWhere). This "streaming for freshness + batch for correctness" combination is very common.
- Watch out for **bad clocks**: devices with wrong time (1970, or a year in the future) can push the watermark forward and cause everything else to be dropped. Validate event times against ingestion time (e.g. reject ts > now + 5 min) **before** the watermark.
- Also watch **time zones** and DST in event time — normalise to UTC at ingestion.`,
      why: `Buildings have flaky networks. IoT gateways (the box that collects BACnet/Modbus data and sends it to the cloud) buffer during outages and flush later. If you aggregate by arrival time, reports are wrong; if you never close windows, streaming state explodes. This is one of the most asked streaming questions.`,
      analogy: `Event time is the date on a postcard; processing time is when the postman delivers it. To count postcards "sent in March" you use the date written on them. The watermark is the rule "we close the March count on April 10th; anything later goes into a corrections pile."`,
      code: [
        {
          title: 'Streaming 15-minute aggregates with a watermark (PySpark)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

readings = (spark.readStream.table("buildings.silver.readings")
  # 1) Reject impossible event times BEFORE the watermark (bad device clocks)
  .where(F.col("ts") <= F.col("_ingested_at") + F.expr("INTERVAL 5 MINUTES"))
  .where(F.col("ts") >= F.col("_ingested_at") - F.expr("INTERVAL 7 DAYS")))

agg = (readings
  .withWatermark("ts", "2 hours")                       # wait up to 2h for late data
  .groupBy("device_id", "metric", F.window("ts", "15 minutes"))
  .agg(F.avg("value").alias("avg_value"),
       F.count("*").alias("sample_count"))
  .select("device_id", "metric",
          F.col("window.start").alias("bucket_start"),
          "avg_value", "sample_count"))

(agg.writeStream
   .outputMode("append")             # emit each window once, after the watermark passes it
   .option("checkpointLocation", "/Volumes/buildings/meta/chk/agg_15min")
   .trigger(processingTime="1 minute")
   .toTable("buildings.gold.readings_15min"))`,
        },
        {
          title: 'Simulating a watermark (plain Python)',
          lang: 'python',
          code: `from datetime import datetime, timedelta

def t(s): return datetime.strptime(s, "%H:%M")

DELAY = timedelta(minutes=30)
arrivals = [("10:01", 20.0), ("10:07", 21.0), ("10:20", 22.0),
            ("10:05", 20.5),   # out of order but within delay -> accepted
            ("10:50", 23.0),   # watermark moves to 10:20
            ("10:10", 19.0)]   # older than watermark -> dropped

max_event = None
windows = {}
for ts_s, v in arrivals:
    ts = t(ts_s)
    watermark = (max_event - DELAY) if max_event else None
    if watermark and ts < watermark:
        print(f"DROP {ts_s} (watermark {watermark:%H:%M})")
        continue
    start = ts.replace(minute=ts.minute // 15 * 15)
    windows.setdefault(start, []).append(v)
    max_event = max(max_event or ts, ts)

for start, vals in sorted(windows.items()):
    print(f"{start:%H:%M} window: {vals}")`,
        },
      ],
      output: `The simulation prints:

\`\`\`text
DROP 10:10 (watermark 10:20)
10:00 window: [20.0, 21.0, 20.5]
10:15 window: [22.0]
10:45 window: [23.0]
\`\`\`

The 10:05 reading arrived after 10:20 but is still accepted (within 30 minutes of the max event time seen). After a 10:50 reading arrives, the watermark is 10:20, so the 10:10 reading is too late and is dropped from the streaming aggregate — in a real platform it still sits in bronze/silver and a batch correction job can recompute that window. In the Spark job, \`append\` mode writes each 15-minute window only once the watermark has passed its end.`,
      questions: [
        { q: 'Event time vs processing time?', a: 'Event time is when the reading happened at the source; processing time is when the pipeline handles it. Aggregate on event time so delays and outages don\'t shift data into the wrong period.' },
        { q: 'What is a watermark in Spark Structured Streaming?', a: 'A threshold (max event time seen minus an allowed delay) that tells Spark how long to wait for late data. Windows older than the watermark are finalised and their state is dropped; later data for them is ignored by that aggregation.' },
        { q: 'What happens to data that arrives after the watermark?', a: 'The streaming aggregation drops it. It should still be stored raw (bronze/silver), and a periodic batch job recomputes affected windows to correct gold tables.' },
        { q: 'How do you choose the watermark delay?', a: 'Measure actual lateness (ingestion time minus event time) per source, pick a percentile that meets the freshness/completeness trade-off, and cover the rest with batch corrections.' },
      ],
      spoken: `"Event time is when the reading happened, processing time is when we got it. With building gateways buffering during network outages, data often arrives late and out of order, so I always aggregate on event time. In Spark Structured Streaming I set a watermark — say two hours — which tells Spark how long to keep a window open; after that the window is finalised and state is freed. Anything later still lands in bronze, and a daily batch job recomputes affected buckets. I also filter impossible device timestamps before the watermark, because one sensor stuck in the future can push the watermark forward and drop everyone else's data."`,
      mistakes: [
        'Grouping by ingestion time or \`current_timestamp()\` — a network outage then moves consumption between hours.',
        'No watermark on a streaming aggregation — state grows until the job runs out of memory.',
        'Letting future-dated readings from a bad clock advance the watermark.',
        'Follow-up trap: "Does a watermark guarantee all late data inside the delay is included?" In append mode, data within the delay is included; the guarantee is one-directional — Spark may also keep some data older than the watermark, but you must not rely on it.',
      ],
      takeaway: 'Aggregate on event time, bound lateness with a watermark, validate device clocks, and correct very late data with batch re-aggregation.',
    },
    {
      id: 'idempotent-pipelines-backfills',
      title: 'Idempotent Pipelines, Reprocessing and Backfills',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A pipeline is idempotent if running it again for the same input gives the same result — the foundation for safe retries, reprocessing and backfills.',
      what: `**Idempotent** = doing it once or many times has the same effect. A pipeline run for "2026-03-01" should produce the same table whether it runs once, twice (a retry) or again next month (a re-run after a bug fix).

Pipelines get re-run all the time: the orchestrator retries a failed task, someone fixes a bug and re-runs last week, a new KPI needs 3 years of history (**backfill** = processing past periods that were missed or need recalculation). If the pipeline just **appends**, every re-run creates **duplicates**.

Ways to make writes idempotent:
- **Overwrite the slice you own**: a run for a day replaces exactly that day's data (\`replaceWhere\` / dynamic partition overwrite / \`INSERT OVERWRITE ... PARTITION\`).
- **MERGE on a unique key**: insert new rows, update existing ones — re-running finds them already there.
- **Deterministic inputs**: the run is driven by a **logical date** parameter (the period it processes), never by "now".
- **Streaming checkpoints**: Structured Streaming + Delta sink records which batches were committed, so a restart doesn't write a batch twice.

#### Deeper version
- **Parameterise by interval**: \`process(start, end)\` with half-open \`[start, end)\` boundaries. Airflow's \`data_interval_start/end\` and Databricks job parameters exist for exactly this. Never compute "yesterday" from the wall clock inside the job — a re-run next week would process the wrong day.
- **Delta \`replaceWhere\`** atomically deletes rows matching a predicate and inserts the new ones in one commit — readers never see the gap.
- **Deterministic transforms**: avoid \`current_timestamp()\` in business columns, random IDs (use hash keys), and non-deterministic dedup (\`dropDuplicates\` without ordering keeps an arbitrary row — use \`row_number()\` with a tie-breaker).
- **Side effects** (sending an alert email, calling an API) are not idempotent by default — record what was sent (an outbox/log table keyed by event id).
- **Backfills at scale**: run in chunks (e.g. a month at a time) to control cost, from bronze, in a separate job/cluster so daily runs aren't blocked; compare totals before/after; announce to consumers.
- Delta's **idempotent writes** options (\`txnAppId\` + \`txnVersion\`) let \`foreachBatch\` writes skip a batch that was already committed.`,
      why: `Retries and re-runs are guaranteed in production. Non-idempotent pipelines turn every incident into a manual data-cleaning exercise ("why did kWh double on 3 March?"). Interviewers often ask "what happens if your job runs twice?" — the right answer is "nothing bad".`,
      analogy: `Pressing a lift button five times still calls one lift — that's idempotent. Ordering a pizza five times gets you five pizzas — not idempotent. Your pipeline must be a lift button.`,
      code: [
        {
          title: 'Idempotent daily job: overwrite exactly the processed day (PySpark + Delta)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

def build_daily_energy(run_date: str) -> None:
    """Rebuild one day of gold.energy_daily. Safe to run any number of times."""
    start, end = f"{run_date} 00:00:00", f"{run_date} 23:59:59.999999"

    daily = (spark.read.table("buildings.silver.energy_interval")
             .where(F.col("ts").between(start, end))          # input decided by the PARAMETER
             .groupBy("building_id", F.to_date("ts").alias("date"))
             .agg(F.sum("kwh").alias("kwh"),
                  F.count("*").alias("intervals")))

    (daily.write.format("delta")
        .mode("overwrite")
        .option("replaceWhere", f"date = '{run_date}'")   # atomically replace ONLY this day
        .saveAsTable("buildings.gold.energy_daily"))

# The orchestrator passes the logical date; a retry or a backfill just calls it again
for d in ["2026-03-01", "2026-03-02", "2026-03-01"]:   # 03-01 twice -> still one copy
    build_daily_energy(d)`,
        },
        {
          title: 'Append vs overwrite-the-slice, demonstrated (plain Python)',
          lang: 'python',
          code: `table = []   # pretend Delta table: list of (date, building, kwh)

def run_append(day, rows):
    table.extend(rows)                          # NOT idempotent

def run_replace(day, rows):
    global table
    table = [r for r in table if r[0] != day]   # delete the slice this run owns
    table.extend(rows)                          # then insert -> idempotent

rows = [("2026-03-01", "SE-ALM", 812.0), ("2026-03-01", "DE-BER", 640.5)]

run_append("2026-03-01", rows); run_append("2026-03-01", rows)   # retry happened
print("append  rows:", len(table), "total kWh:", sum(r[2] for r in table))

table = []
run_replace("2026-03-01", rows); run_replace("2026-03-01", rows)
print("replace rows:", len(table), "total kWh:", sum(r[2] for r in table))`,
        },
      ],
      output: `The plain-Python demo prints:

\`\`\`text
append  rows: 4 total kWh: 2905.0
replace rows: 2 total kWh: 1452.5
\`\`\`

With append, the retry doubled the energy. With "replace the slice I own", running twice gives the same answer. The Spark job does the same thing with \`replaceWhere\`: each run for a date atomically swaps in that date's rows, so retries and backfills (looping over dates) are safe. (Note \`f"{run_date}"\` here is a Python f-string, not a template literal.)`,
      questions: [
        { q: 'What does idempotent mean for a data pipeline?', a: 'Running it multiple times for the same input/interval produces the same output as running it once — no duplicates, no drift.' },
        { q: 'How do you make a batch job idempotent?', a: 'Parameterise by a logical interval, read deterministically, and write with overwrite-of-the-slice (replaceWhere/partition overwrite) or MERGE on a unique key — never blind appends.' },
        { q: 'How would you backfill 3 years of data for a new KPI?', a: 'Use the same idempotent job, parameterised by interval, from bronze/silver; run it in chunks (e.g. monthly) on a separate cluster with controlled parallelism; validate totals; then switch the daily schedule on. Communicate to consumers.' },
        { q: 'Why is using "now" inside a job a problem?', a: 'A retry or re-run later would process a different period. The period must come from a parameter (the logical/data interval), so any run is reproducible.' },
      ],
      spoken: `"Idempotent means I can run the pipeline for the same period any number of times and get the same result. That matters because orchestrators retry, we re-run after bug fixes and we backfill history. I parameterise every job by a logical interval instead of using now, and I write either by replacing exactly the slice the run owns — Delta's replaceWhere does that atomically — or by MERGE on a unique key. Streaming jobs rely on checkpoints plus Delta's transactional sink. For a backfill I just run the same job over past intervals in chunks, from bronze, and reconcile totals."`,
      mistakes: [
        '\`mode("append")\` in a scheduled batch job — every retry duplicates data.',
        'Deriving the processing date from the system clock instead of a parameter.',
        'Non-deterministic dedup (\`dropDuplicates\` keeps any row) — re-runs give different results.',
        'Follow-up trap: "Your job sends an alert email. Is it idempotent?" No — side effects must be tracked (store sent alert ids) or moved to a separate, idempotent step.',
      ],
      takeaway: 'Every pipeline will be re-run: parameterise by interval and write by replace-the-slice or MERGE so re-runs are harmless.',
    },
    {
      id: 'delivery-semantics-dedup',
      title: 'Exactly-once vs At-least-once Delivery and Deduplication',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Most IoT and messaging systems deliver at-least-once (duplicates possible); you get "effectively exactly-once" results by combining replay with idempotent writes and deduplication.',
      what: `Delivery guarantees describe what happens to messages when things fail:

- **At-most-once** — each message is delivered 0 or 1 times. Fast, but data can be **lost**. (MQTT QoS 0.)
- **At-least-once** — each message is delivered 1 or more times. Nothing lost, but **duplicates** happen on retries. (MQTT QoS 1, Kafka's default consumer behaviour, most webhooks.)
- **Exactly-once** — each message affects the result exactly once. Hard end-to-end; usually achieved as **"effectively once"** = at-least-once delivery + idempotent processing/dedup.

**Deduplication** = removing repeated copies of the same record, using a key that identifies it: e.g. \`(device_id, metric, ts)\` or a message ID.

#### Deeper version
- MQTT QoS 2 gives exactly-once **between client and broker** only; once data flows to Kafka/Event Hubs and Spark, you are back to at-least-once guarantees per hop.
- **Kafka**: idempotent producers + transactions give exactly-once within Kafka (read-process-write to Kafka). Writing to an external sink needs the sink to be idempotent.
- **Spark Structured Streaming + Delta**: replayable source (Kafka offsets / files) + checkpoint + Delta's transactional sink = exactly-once **writes of each micro-batch**. But if the source itself contains duplicates (the device sent twice), you still need **dedup**.
- **Streaming dedup**: \`dropDuplicatesWithinWatermark(["device_id","metric","ts"])\` (Spark 3.5+) with a watermark bounds the state; or a MERGE into silver with "insert when not matched" (insert-only merge) on the unique key.
- **Which copy to keep?** For exact duplicates, any. For "same key, different value" (a corrected reading), decide a rule: latest \`_ingested_at\` wins, or source sequence number wins. Make it deterministic with \`row_number()\` ordered by a tie-breaker.
- Choose the **natural key** carefully: if a device sends two different readings in the same second, \`(device, ts)\` is not unique — include metric/point or a sequence number.`,
      why: `Duplicates are the most common silent error in IoT data: a gateway reconnects and resends its buffer, MQTT QoS 1 redelivers, an upload job retries. Doubled readings double kWh. Interviewers ask "how do you guarantee exactly-once?" to see if you know it's an end-to-end property, not a checkbox.`,
      analogy: `At-least-once is a courier who, unsure if you got the parcel, sends another one. Exactly-once is achieved not by a perfect courier, but by you checking the parcel number and refusing ones you already have.`,
      code: [
        {
          title: 'Dedup in batch (deterministic) and in streaming (bounded state)',
          lang: 'python',
          code: `from pyspark.sql import functions as F, Window

# BATCH: keep exactly one row per natural key, deterministically (latest ingestion wins)
w = Window.partitionBy("device_id", "metric", "ts").orderBy(F.col("_ingested_at").desc(),
                                                             F.col("_source_file").desc())
silver_batch = (spark.read.table("buildings.bronze.readings_parsed")
                .withColumn("rn", F.row_number().over(w))
                .where("rn = 1").drop("rn"))

# STREAMING: drop duplicates arriving within the watermark window (Spark 3.5+)
silver_stream = (spark.readStream.table("buildings.bronze.readings_parsed")
                 .withWatermark("ts", "2 hours")
                 .dropDuplicatesWithinWatermark(["device_id", "metric", "ts"]))

# SINK-SIDE GUARANTEE: insert-only MERGE, so a replayed batch can't insert twice
def upsert_batch(batch_df, batch_id):
    batch_df.createOrReplaceTempView("incoming")
    batch_df.sparkSession.sql("""
        MERGE INTO buildings.silver.readings t
        USING incoming s
        ON  t.device_id = s.device_id AND t.metric = s.metric AND t.ts = s.ts
        WHEN NOT MATCHED THEN INSERT *
    """)

(silver_stream.writeStream
   .foreachBatch(upsert_batch)
   .option("checkpointLocation", "/Volumes/buildings/meta/chk/silver_readings")
   .trigger(availableNow=True)
   .start())`,
        },
        {
          title: 'At-least-once delivery + dedup = correct total (plain Python)',
          lang: 'python',
          code: `# A gateway lost its ACK and re-sent its buffer: messages 2 and 3 arrive twice
messages = [
    {"msg_id": "gw7-001", "meter": "M1", "ts": "10:00", "kwh": 4.0},
    {"msg_id": "gw7-002", "meter": "M1", "ts": "10:15", "kwh": 4.5},
    {"msg_id": "gw7-003", "meter": "M1", "ts": "10:30", "kwh": 5.0},
    {"msg_id": "gw7-002", "meter": "M1", "ts": "10:15", "kwh": 4.5},   # duplicate
    {"msg_id": "gw7-003", "meter": "M1", "ts": "10:30", "kwh": 5.0},   # duplicate
]
print("naive total:", sum(m["kwh"] for m in messages))

seen, total = set(), 0.0
for m in messages:
    key = (m["meter"], m["ts"])      # natural key; msg_id would also work here
    if key in seen:
        continue
    seen.add(key)
    total += m["kwh"]
print("dedup total:", total)`,
        },
      ],
      output: `The Python demo prints \`naive total: 23.0\` and \`dedup total: 13.5\` — duplicates inflated energy by 70%. In Spark, the batch version keeps one deterministic row per key; the streaming version drops duplicates within the watermark (bounded memory), and the insert-only MERGE in \`foreachBatch\` makes even a replayed micro-batch harmless. Together: at-least-once delivery, exactly-once effect.`,
      questions: [
        { q: 'At-least-once vs exactly-once?', a: 'At-least-once never loses messages but may deliver duplicates. Exactly-once means each message affects the result once; in practice it is built from at-least-once delivery plus idempotent writes or deduplication.' },
        { q: 'Does Spark Structured Streaming give exactly-once?', a: 'With a replayable source, checkpointing and an idempotent/transactional sink like Delta, each micro-batch\'s output is committed exactly once. Duplicates already present in the source still need dedup.' },
        { q: 'What key would you use to deduplicate sensor readings?', a: 'A natural key that uniquely identifies a reading, like (device_id or point_id, metric, event ts), or a source message/sequence ID if devices provide one. Check uniqueness assumptions against real data.' },
        { q: 'What MQTT QoS level would you use for meter data?', a: 'Usually QoS 1 (at-least-once) — no data loss, and duplicates are removed downstream. QoS 2 costs more round-trips and only covers the client-broker hop.' },
      ],
      spoken: `"Delivery guarantees are about failures. At-most-once can lose data, at-least-once can duplicate it, and exactly-once is really an end-to-end outcome, not a transport setting. IoT gateways and MQTT QoS 1 are at-least-once, so I design for duplicates: Spark with a replayable source, a checkpoint and Delta gives exactly-once writes per micro-batch, and I add deduplication on a natural key — device, metric and event time — using dropDuplicatesWithinWatermark in streaming or an insert-only MERGE. So delivery is at-least-once, but the result is effectively exactly-once."`,
      mistakes: [
        'Claiming "Kafka gives exactly-once" end-to-end. It does within Kafka with transactions; external sinks need idempotency.',
        'Streaming \`dropDuplicates\` without a watermark — the dedup state grows forever.',
        'Picking a dedup key that isn\'t unique (device + second when devices send several metrics per second) and deleting real data.',
        'Follow-up trap: "Same key, different value — duplicate or correction?" Decide a rule with the data owner (latest ingestion/sequence wins) and log it; don\'t silently pick one.',
      ],
      takeaway: 'Assume at-least-once everywhere; get exactly-once results with replay + transactional/idempotent sinks + deduplication on a well-chosen key.',
    },
    {
      id: 'incremental-loads-cdc',
      title: 'Incremental Loads and Change Data Capture (CDC)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Load only what changed since last time — using a high-water mark (updated_at/ID) or CDC from the database log — instead of copying full tables every run.',
      what: `A **full load** copies the entire source table every run. Simple, but slow and expensive once tables are big, and it hammers the source system.

An **incremental load** copies only **new or changed** rows:
- **High-water mark** (watermark column): remember the largest \`updated_at\` (or ID) you loaded; next run, ask for rows with \`updated_at > last_value\`. Simple, works with any API or database that has such a column.
- **Change Data Capture (CDC)**: read the database's **transaction log** (PostgreSQL WAL, SQL Server CDC tables, MySQL binlog, MongoDB change streams) to get every insert, update and **delete** as an event, in order. Tools: Debezium, Azure Data Factory/Fabric CDC, Databricks Lakeflow Connect, Fivetran.

Then you **apply** the changes to your target with MERGE (upsert + delete).

#### Deeper version
- High-water-mark pitfalls: **deletes are invisible** (a deleted row just stops appearing); rows updated without touching \`updated_at\` are missed; clock skew and long-running transactions can commit rows with an older timestamp after you read — use an **overlap window** (re-read the last N minutes) and dedup with MERGE.
- Log-based CDC captures deletes and every intermediate change with low source impact, but needs database permissions and setup (replication slots, CDC enabled) — often a negotiation with the system owner.
- CDC event shape: \`op\` (c/u/d or INSERT/UPDATE/DELETE), \`before\`/\`after\` images, a **sequence/LSN** for ordering, commit timestamp.
- Apply changes in order: within one micro-batch, multiple changes for the same key must be collapsed to the **latest** by sequence number before MERGE (MERGE fails if several source rows match one target row).
- Delta **Change Data Feed (CDF)**: Delta tables can expose their own row-level changes (\`readChangeFeed\`), so downstream layers (silver → gold) can also be incremental.
- **Snapshot diff**: when the source offers neither updated_at nor logs (e.g. a nightly CSV export from an IWMS), compare today's full snapshot to yesterday's (hash of columns) to derive inserts/updates/deletes.
- Periodic **full reconciliation** (counts/hashes vs source) catches drift from missed changes.`,
      why: `Business systems like Planon have hundreds of thousands of spaces, assets and work orders; reading all of them every 15 minutes is slow and may be throttled by the API. Incremental loads keep the lakehouse fresh and cheap — and only CDC (or snapshot diff) captures deletes, which matter for both correctness and GDPR.`,
      analogy: `A full load is re-reading the whole newspaper every hour. High-water mark is reading only articles published after the last time you checked. CDC is subscribing to the editor's change log: "article 12 added, article 7 corrected, article 3 retracted".`,
      code: [
        {
          title: 'High-water-mark incremental load from an API/database (Python)',
          lang: 'python',
          code: `import json
from datetime import datetime, timedelta, timezone

STATE_FILE = "planon_workorders_state.json"
OVERLAP = timedelta(minutes=10)      # re-read a little to catch late commits / clock skew

def load_state():
    try:
        with open(STATE_FILE) as f:
            return datetime.fromisoformat(json.load(f)["high_water_mark"])
    except FileNotFoundError:
        return datetime(2020, 1, 1, tzinfo=timezone.utc)   # first run = full load

def save_state(hwm):
    with open(STATE_FILE, "w") as f:
        json.dump({"high_water_mark": hwm.isoformat()}, f)

def fetch_changed_since(since):
    # In real life: GET /workorders?modifiedAfter=... (paginated). Fake data here:
    return [{"id": 1, "status": "OPEN",   "modified": "2026-03-01T09:00:00+00:00"},
            {"id": 2, "status": "CLOSED", "modified": "2026-03-01T09:30:00+00:00"}]

since = load_state() - OVERLAP
rows = [r for r in fetch_changed_since(since)
        if datetime.fromisoformat(r["modified"]) > since]
print(f"fetched {len(rows)} changed rows since {since.isoformat()}")
# ... write rows to bronze, then MERGE into silver on id (duplicates from overlap are harmless)
if rows:
    save_state(max(datetime.fromisoformat(r["modified"]) for r in rows))  # only after success`,
        },
        {
          title: 'Applying a CDC feed with MERGE (latest change per key wins)',
          lang: 'sql',
          code: `-- bronze.planon_spaces_cdc: space_id, name, room_type, op ('I','U','D'), seq (LSN), commit_ts
MERGE INTO silver.spaces AS t
USING (
  SELECT * FROM (
    SELECT *, row_number() OVER (PARTITION BY space_id ORDER BY seq DESC) AS rn
    FROM bronze.planon_spaces_cdc
    WHERE commit_ts > (SELECT coalesce(max(_cdc_commit_ts), TIMESTAMP'1970-01-01') FROM silver.spaces)
  ) WHERE rn = 1                                   -- collapse many changes to the latest
) AS s
ON t.space_id = s.space_id
WHEN MATCHED AND s.op = 'D' THEN DELETE
WHEN MATCHED THEN UPDATE SET
  t.name = s.name, t.room_type = s.room_type, t._cdc_commit_ts = s.commit_ts
WHEN NOT MATCHED AND s.op <> 'D' THEN INSERT
  (space_id, name, room_type, _cdc_commit_ts) VALUES (s.space_id, s.name, s.room_type, s.commit_ts);`,
        },
      ],
      output: `The Python loader prints \`fetched 2 changed rows since 2019-12-31T23:50:00+00:00\` on the first run, writes the state file, and on later runs asks only for rows modified after the saved high-water mark (minus 10 minutes overlap). The state is saved **only after** a successful write, so a crash means the next run re-reads — at-least-once, made safe by the MERGE. The SQL collapses several changes per space to the latest one by sequence number, then deletes, updates or inserts accordingly. (Using \`max(_cdc_commit_ts)\` from the target as the cutoff is a simple approach; in production you'd track progress per run or use streaming checkpoints, and beware of deletes resetting the max.)`,
      questions: [
        { q: 'What is CDC?', a: 'Change Data Capture: capturing row-level inserts, updates and deletes from a source (usually from its transaction log) as an ordered stream of change events, so targets can be updated incrementally.' },
        { q: 'High-water mark vs log-based CDC?', a: 'High-water mark queries rows with updated_at/ID greater than the last loaded value — simple but misses deletes and untouched updates. Log-based CDC reads the DB log, captures every change including deletes, with low source load, but needs more setup and permissions.' },
        { q: 'How do you capture deletes without CDC?', a: 'Soft-delete flags in the source, periodic full snapshots compared with the previous snapshot (anti-join / hash diff), or a full key-list reconciliation.' },
        { q: 'Why might a MERGE fail with CDC data?', a: 'If one batch has several changes for the same key, multiple source rows match one target row and Delta raises an error. Deduplicate to the latest change per key (by sequence number) first.' },
      ],
      spoken: `"Instead of copying whole tables every run, I load only changes. The simple way is a high-water mark — remember the max updated_at and ask for anything newer, with a small overlap to catch late commits, then MERGE so the overlap is harmless. Its weakness is deletes and updates that don't touch updated_at. Log-based CDC, with something like Debezium or Lakeflow Connect, reads the database log and gives every insert, update and delete in order. I collapse multiple changes per key to the latest by sequence number, then MERGE with delete, update and insert branches. If a system only gives nightly exports, I diff snapshots."`,
      mistakes: [
        'Using \`>=\` vs \`>\` carelessly — either duplicates (fine with MERGE) or missed rows with the same timestamp (not fine). Prefer overlap + MERGE.',
        'Saving the high-water mark before the write succeeds — a crash then skips data forever.',
        'Ignoring deletes: a space removed in Planon stays in the lakehouse and inflates "total area".',
        'Follow-up trap: "Is MongoDB change streams CDC?" Yes — it exposes the oplog as change events; resume tokens play the role of offsets.',
      ],
      takeaway: 'Load only changes: high-water mark for simplicity, log-based CDC for deletes and accuracy — and always apply with an idempotent MERGE.',
    },
    {
      id: 'upserts-merge',
      title: 'Upserts with MERGE (Delta Lake)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'MERGE INTO matches incoming rows to a target on a key and, in one atomic operation, updates matches, inserts new rows and optionally deletes.',
      what: `An **upsert** = "**up**date if it exists, in**sert** if not". In MongoDB you did \`updateOne(filter, update, { upsert: true })\`. In a lakehouse you use **\`MERGE INTO\`**:

\`\`\`sql
MERGE INTO target t
USING source s
ON t.key = s.key
WHEN MATCHED THEN UPDATE SET ...
WHEN NOT MATCHED THEN INSERT ...
\`\`\`

Clauses:
- \`WHEN MATCHED [AND condition] THEN UPDATE / DELETE\`
- \`WHEN NOT MATCHED [AND condition] THEN INSERT\` (row exists in source, not in target)
- \`WHEN NOT MATCHED BY SOURCE [AND condition] THEN UPDATE / DELETE\` (row exists in target, not in source — for syncing full snapshots; Databricks supports this)

The whole MERGE is **one atomic transaction** on Delta.

#### Deeper version
- **Cost**: Delta must find which files contain matching keys and rewrite them (copy-on-write), or write deletion vectors. MERGE on a huge target with no filter can rewrite much of the table. **Add predicates** that limit the target scan — e.g. \`ON t.device_id = s.device_id AND t.ts = s.ts AND t.ts >= '2026-03-01'\` — and cluster the target on the merge keys.
- **Duplicate source keys** cause "multiple source rows matched" errors — dedup the source first.
- \`UPDATE SET *\` / \`INSERT *\` map columns by name — handy, but combine with schema evolution carefully (\`WITH SCHEMA EVOLUTION\` / \`spark.databricks.delta.schema.autoMerge.enabled\`).
- **Conditional updates** protect against out-of-order data: \`WHEN MATCHED AND s.seq > t.seq THEN UPDATE\` — never let an older change overwrite a newer one.
- For pure append-with-dedup, an **insert-only MERGE** (\`WHEN NOT MATCHED THEN INSERT\` only) is cheaper and idempotent.
- In streaming, run MERGE inside \`foreachBatch\`. In Lakeflow Declarative Pipelines, \`AUTO CDC\` (formerly \`APPLY CHANGES\`) handles ordering and SCD for you.
- Python API: \`DeltaTable.forName(spark, "...").alias("t").merge(src.alias("s"), "t.id = s.id").whenMatchedUpdateAll().whenNotMatchedInsertAll().execute()\`.`,
      why: `Most silver and gold tables are kept up to date by MERGE: applying CDC from Planon, correcting late sensor readings, maintaining SCD2 dimensions, deduplicating streams. It is the workhorse statement of lakehouse engineering and a near-certain interview topic.`,
      analogy: `MERGE is like updating a class register from a list of today's changes: for each name on the list, if they're already in the register, update their details; if not, add them; if the list says "left school", remove them — all done in one go so nobody sees a half-updated register.`,
      code: [
        {
          title: 'Upsert corrected sensor readings with an out-of-order guard',
          lang: 'sql',
          code: `-- Incoming batch may contain corrections (same key, new value) and late readings
MERGE INTO buildings.silver.readings AS t
USING (
  SELECT * FROM (
    SELECT *, row_number() OVER (PARTITION BY device_id, metric, ts
                                 ORDER BY source_seq DESC) AS rn
    FROM buildings.bronze.readings_batch
  ) WHERE rn = 1                                          -- 1) no duplicate keys in source
) AS s
ON  t.device_id = s.device_id
AND t.metric    = s.metric
AND t.ts        = s.ts
AND t.ts >= current_date() - INTERVAL 30 DAYS             -- 2) limit target scan (late data <= 30 days)
WHEN MATCHED AND s.source_seq > t.source_seq THEN         -- 3) only newer versions overwrite
  UPDATE SET t.value = s.value, t.quality = s.quality, t.source_seq = s.source_seq
WHEN NOT MATCHED THEN
  INSERT (device_id, metric, ts, value, quality, source_seq)
  VALUES (s.device_id, s.metric, s.ts, s.value, s.quality, s.source_seq);`,
        },
        {
          title: 'The same in PySpark with the DeltaTable API',
          lang: 'python',
          code: `from delta.tables import DeltaTable

target = DeltaTable.forName(spark, "buildings.silver.spaces")
updates = spark.read.table("buildings.bronze.planon_spaces_latest")

(target.alias("t")
   .merge(updates.alias("s"), "t.space_id = s.space_id")
   .whenMatchedUpdateAll(condition="t.row_hash <> s.row_hash")   # skip unchanged rows
   .whenNotMatchedInsertAll()
   .whenNotMatchedBySourceDelete()        # space no longer in Planon's full snapshot -> delete
   .execute())`,
        },
      ],
      output: `In the SQL version, a reading that already exists is updated only if the incoming version is newer (\`source_seq\` higher), new readings are inserted, and the extra \`t.ts\` predicate lets Delta skip files older than 30 days. Re-running the same batch changes nothing — it is idempotent. In the Python version, unchanged spaces (same hash) are not rewritten, new spaces are inserted, and spaces missing from Planon's full snapshot are deleted (\`whenNotMatchedBySourceDelete\` — only valid when the source is a **complete** snapshot!).`,
      questions: [
        { q: 'What is an upsert and how do you do it in Delta Lake?', a: 'Update-or-insert by key. In Delta Lake: MERGE INTO target USING source ON key WHEN MATCHED THEN UPDATE WHEN NOT MATCHED THEN INSERT — atomically in one commit.' },
        { q: 'Why can MERGE be slow and how do you speed it up?', a: 'It must locate and rewrite files containing matched keys. Speed up by adding partition/time predicates to the ON clause, clustering the target on merge keys, deduplicating and shrinking the source, skipping unchanged rows, and enabling deletion vectors.' },
        { q: 'What error do you get if the source has duplicate keys?', a: 'A "multiple source rows matched and attempted to modify the same target row" error. Dedup the source to one row per key first.' },
        { q: 'How do you protect against out-of-order updates?', a: 'Add a condition on the matched clause comparing a version/sequence/timestamp, e.g. WHEN MATCHED AND s.seq > t.seq THEN UPDATE.' },
      ],
      spoken: `"MERGE is the lakehouse upsert — like Mongo's upsert option but for whole batches, and atomic. I match source to target on a key, update matched rows, insert new ones, and can delete — including NOT MATCHED BY SOURCE when I'm syncing a full snapshot from Planon. The practical rules: deduplicate the source first, guard updates with a sequence so an older change can't overwrite a newer one, and add a time or partition predicate to the ON clause so Delta only rewrites recent files. Done right, MERGE is idempotent, which makes retries safe."`,
      mistakes: [
        'MERGE with duplicate source keys — runtime error (or wrong results on engines that don\'t check).',
        'No pruning predicate on a multi-billion-row target — MERGE scans and rewrites far more than needed.',
        'Using \`WHEN NOT MATCHED BY SOURCE THEN DELETE\` with an incremental (partial) source — deletes most of the target!',
        'Follow-up trap: "MERGE or replaceWhere?" replaceWhere when you own a whole slice (a day) and recompute it fully; MERGE when changes are scattered by key.',
      ],
      takeaway: 'MERGE = atomic upsert/delete by key; dedup the source, guard with versions, and prune the target to keep it fast.',
    },
    {
      id: 'orchestration',
      title: 'Orchestration: Airflow, Databricks Workflows (Lakeflow Jobs), Azure Data Factory',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'An orchestrator runs pipeline tasks as a DAG — in the right order, on a schedule or trigger, with retries, alerts, parameters and SLAs.',
      what: `A real platform has dozens of steps: pull Planon spaces → refresh space dimension → aggregate occupancy → refresh Power BI. Doing this with cron jobs breaks quickly. An **orchestrator** manages it:

- **DAG** (Directed Acyclic Graph) — tasks with arrows for "B runs after A". *Acyclic* = no loops.
- **Scheduling** — cron-like schedules, or **triggers** (a file arrived, a table updated).
- **Retries** — rerun a failed task automatically (with delay/backoff).
- **Dependencies** — run a task only if its upstream tasks succeeded.
- **Parameters** — pass the logical date/interval so tasks are idempotent and backfillable.
- **Alerts and SLAs** — notify when a run fails or when data isn't ready by a deadline (e.g. "gold energy table updated by 06:00 local").

The main tools for this job:
- **Apache Airflow** — open source, DAGs written in Python; managed versions exist (Cloud Composer on GCP, Amazon MWAA, Astronomer, Azure-hosted options).
- **Databricks Workflows / Jobs** — Databricks' built-in orchestrator (now branded **Lakeflow Jobs**): tasks can be notebooks, Python scripts, SQL, pipelines, dbt; defined in UI, API or **Databricks Asset Bundles** (YAML in Git).
- **Azure Data Factory (ADF)** — Azure's low-code data integration and orchestration service: **pipelines** of **activities** (Copy, Databricks Notebook, Web), **linked services** (connections), **triggers** (schedule, tumbling window, storage event). Very common for copying data from business systems into ADLS. (Microsoft Fabric has a similar "Data Factory" experience.)

#### Deeper version
- **Orchestrate, don't compute**: the orchestrator should call Spark/SQL/Databricks; heavy processing inside Airflow workers is an anti-pattern.
- **Data-aware scheduling**: Airflow Datasets (renamed Assets in Airflow 3), Databricks table-update/file-arrival triggers — run when upstream data changes, not at fixed times.
- **Backfill/catchup**: Airflow can create runs for past intervals (\`catchup\`, \`airflow dags backfill\` / the backfill feature in Airflow 3); tasks must be idempotent.
- **Retries are only safe with idempotent tasks**; set sensible retries for transient errors (API 429/503, cluster start) and alert on the rest.
- **Observability**: run history, duration trends, data freshness checks, lineage. Separate "job failed" alerts from "data late/wrong" alerts.
- **Deployment**: DAGs and job definitions in Git, deployed via CI/CD (GitHub Actions/Azure DevOps) — Databricks Asset Bundles (\`databricks bundle deploy\`) for Databricks.
- Typical combo in Azure shops: ADF copies from on-prem/SaaS (via self-hosted integration runtime) to ADLS, Databricks Workflows does the transformations — or Databricks does both with Lakeflow Connect.`,
      why: `Without orchestration, a failed Planon pull silently leads to a stale space dimension and wrong utilisation numbers in every dashboard. Orchestrators make order, retries, alerting and backfills systematic — and SLAs make "the data is late" visible before the business notices.`,
      analogy: `An orchestrator is a kitchen's head chef with the order tickets: the sauce can't start until the stock is done, if the oven fails try again in 5 minutes, and if the main course isn't out by 8 pm someone gets shouted at (SLA).`,
      code: [
        {
          title: 'Airflow DAG (Airflow 2.x TaskFlow style) calling Databricks',
          lang: 'python',
          code: `from datetime import datetime, timedelta
from airflow.decorators import dag, task
from airflow.providers.databricks.operators.databricks import DatabricksRunNowOperator

default_args = {"retries": 3, "retry_delay": timedelta(minutes=5),
                "retry_exponential_backoff": True}

@dag(schedule="0 2 * * *",              # 02:00 UTC daily
     start_date=datetime(2026, 1, 1), catchup=False,
     default_args=default_args, tags=["buildings", "energy"])
def building_energy_daily():

    @task
    def check_planon_export(ds=None):    # ds = logical date 'YYYY-MM-DD'
        print(f"checking Planon export for {ds}")
        return ds

    run_silver = DatabricksRunNowOperator(
        task_id="silver_energy",
        job_id=1234,                                   # a Databricks job
        job_parameters={"run_date": "{{ ds }}"},       # pass the logical date -> idempotent
    )
    run_gold = DatabricksRunNowOperator(
        task_id="gold_energy_kpis", job_id=5678,
        job_parameters={"run_date": "{{ ds }}"},
    )

    check_planon_export() >> run_silver >> run_gold   # the DAG edges

building_energy_daily()`,
        },
        {
          title: 'The same flow as a Databricks Asset Bundle job (YAML)',
          lang: 'yaml',
          code: `# databricks.yml (excerpt) — deployed with: databricks bundle deploy -t prod
resources:
  jobs:
    building_energy_daily:
      name: building-energy-daily
      schedule:
        quartz_cron_expression: "0 0 2 * * ?"
        timezone_id: UTC
      parameters:
        - name: run_date
          default: "{{job.start_time.iso_date}}"
      email_notifications:
        on_failure: [data-platform-oncall@example.com]
      tasks:
        - task_key: silver_energy
          notebook_task:
            notebook_path: ../src/silver_energy.py
          max_retries: 3
          min_retry_interval_millis: 300000
        - task_key: gold_energy_kpis
          depends_on:
            - task_key: silver_energy
          notebook_task:
            notebook_path: ../src/gold_energy_kpis.py
      health:
        rules:
          - metric: RUN_DURATION_SECONDS
            op: GREATER_THAN
            value: 3600          # alert if a run takes more than 1 hour`,
        },
      ],
      output: `Both define the same DAG: check/ingest → silver → gold, daily at 02:00 UTC, each task retried up to 3 times with a delay, the logical date passed as a parameter, and alerts on failure. In Airflow, \`{{ ds }}\` is a Jinja template rendered to the run's logical date. In the bundle, \`depends_on\` creates the edge and the \`health\` rule raises an alert if the run is slow — a simple SLA. Check exact field names against current Airflow/Databricks docs when you write them for real; both evolve.`,
      questions: [
        { q: 'What is a DAG in orchestration?', a: 'A directed acyclic graph of tasks: nodes are tasks, edges are dependencies, and there are no cycles, so the orchestrator can compute a valid execution order and run independent tasks in parallel.' },
        { q: 'Airflow vs Databricks Workflows vs ADF?', a: 'Airflow: open-source, Python-defined, orchestrates anything, needs hosting. Databricks Workflows/Lakeflow Jobs: built into Databricks, great for Databricks-centric pipelines, no extra infra. ADF: Azure low-code integration with many connectors, strong for copying data from on-prem/SaaS sources into Azure.' },
        { q: 'How do retries interact with idempotency?', a: 'Retries re-run tasks after partial failures, so tasks must be idempotent (overwrite-the-slice or MERGE). Otherwise a retry creates duplicates.' },
        { q: 'What is an SLA in data pipelines?', a: 'A promise about data, typically freshness ("gold energy updated by 06:00 local") or completeness. The orchestrator or monitoring alerts when it is missed so the team reacts before consumers notice.' },
      ],
      spoken: `"An orchestrator runs pipelines as a DAG — tasks with dependencies — on schedules or triggers, with retries, parameters, alerting and SLAs. For this role I'd mainly use Databricks Workflows, now called Lakeflow Jobs, defined in Asset Bundles and deployed through CI/CD; Airflow when the organisation orchestrates across many tools; and ADF when we need to copy data from on-prem or SaaS business systems into Azure. Key principles: the orchestrator orchestrates rather than computes, every task takes the logical date as a parameter so retries and backfills are safe, and I alert on data freshness, not just job failures."`,
      mistakes: [
        'Doing heavy data processing inside Airflow workers instead of delegating to Spark/Databricks.',
        'Retries on non-idempotent tasks — each retry appends duplicates.',
        'Using wall-clock "today" inside tasks instead of the run\'s logical date — backfills compute the wrong day.',
        'Follow-up trap: "Job succeeded but the dashboard is empty — why?" Success only means no exception. Add data checks (row counts, freshness) as tasks that can fail the run.',
      ],
      takeaway: 'Orchestrators give order, retries, parameters and SLAs — but only idempotent, parameterised tasks make retries and backfills safe.',
    },
    {
      id: 'data-quality',
      title: 'Data Quality: Checks, Expectations and Quarantine',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Test data like you test code: declare expectations (not null, ranges, uniqueness, freshness, volume), decide warn/drop/fail per rule, and quarantine bad rows instead of losing them.',
      what: `**Data quality** = how fit data is for its use. Common **dimensions**:
- **Completeness** — are values/rows missing? (Are all 2,400 meters reporting?)
- **Validity** — do values follow rules? (Temperature between −30 and 60 °C, unit in an allowed list.)
- **Uniqueness** — no duplicate keys.
- **Consistency** — data agrees across tables (every reading's device exists in the device dimension).
- **Timeliness/freshness** — is the data recent enough?
- **Accuracy** — does it reflect reality? (Hardest; e.g. sum of sub-meters ≈ main meter.)

An **expectation** is a rule you declare about the data, like a unit test: "\`value\` is not null", "\`ts\` is not in the future". For each rule you decide the **action**: **warn** (keep the row, record a metric), **drop** the row, or **fail** the pipeline.

A **quarantine table** stores rows that failed rules, with the reason, so nothing disappears silently and they can be fixed and replayed.

#### Deeper version
- **Lakeflow Declarative Pipelines** (formerly Delta Live Tables, DLT) has built-in **expectations**: \`@dlt.expect\` (warn), \`@dlt.expect_or_drop\`, \`@dlt.expect_or_fail\`, plus \`expect_all*\` variants; metrics appear in the pipeline UI/event log. The Python module is still imported as \`dlt\` in many examples; newer docs also show \`from pyspark import pipelines as dp\` — check current docs.
- **Great Expectations (GX)** — an open-source Python library for declaring expectations (\`expect_column_values_to_be_between\`), running them as checkpoints and producing data docs. Its API changed significantly between versions (0.x vs 1.x) — verify the version you use.
- Other options: **dbt tests**, **Soda**, Databricks **Lakehouse Monitoring** (profiling and drift on tables), and plain SQL assertions in jobs.
- **Row-level vs dataset-level** checks: row rules (range, not null) vs table rules (row count within ±20% of last week, no gaps in daily partitions, ≥ 98% of meters reported).
- IoT-specific checks: **flatlining** (same value for hours = stuck sensor), **spikes** (physically impossible jumps), **stale devices** (no data for N hours), **counter going backwards**, **clock drift** (event time far from ingestion time), **unit sanity** (values around 70 in a °C field = probably °F).
- **Where**: at bronze → silver (structural) and silver → gold (business). Fail fast on critical rules (wrong schema, zero rows), warn on noisy ones.
- **Ownership**: a failed check needs an owner and a runbook, otherwise people learn to ignore alerts.`,
      why: `The worst data failures don't crash — a sensor stuck at 0 makes a building look super-efficient, duplicated meter data doubles energy, a Fahrenheit device skews averages. Trust in the platform depends on catching these before an executive's ESG report does.`,
      analogy: `Quality checks are airport security for data: every row walks through the scanner; most pass, suspicious ones go to a side room (quarantine) for inspection rather than being thrown away, and if the scanner itself breaks (critical failure), the gate closes.`,
      code: [
        {
          title: 'Expectations in Lakeflow Declarative Pipelines (formerly DLT)',
          lang: 'python',
          code: `import dlt
from pyspark.sql import functions as F

RULES = {
    "valid_value":   "value IS NOT NULL",
    "valid_ts":      "ts IS NOT NULL AND ts <= _ingested_at + INTERVAL 5 MINUTES",
    "temp_in_range": "metric <> 'zone_air_temp' OR value BETWEEN -30 AND 60",
}
QUARANTINE_IF = "NOT ({})".format(" AND ".join(f"({r})" for r in RULES.values()))

@dlt.table(comment="Clean readings")
@dlt.expect_all_or_drop(RULES)                 # rows breaking any rule are dropped here...
def readings_silver():
    return dlt.read_stream("readings_bronze")

@dlt.table(comment="Rows that failed a rule, kept for inspection and replay")
def readings_quarantine():
    return (dlt.read_stream("readings_bronze")
            .where(F.expr(QUARANTINE_IF))      # ...and kept here instead of vanishing
            .withColumn("_quarantined_at", F.current_timestamp()))

@dlt.table
@dlt.expect_or_fail("has_rows", "n > 0")       # dataset-level rule: fail the update if empty
def daily_row_count():
    return (dlt.read("readings_silver")
            .groupBy(F.to_date("ts").alias("d")).agg(F.count("*").alias("n")))`,
        },
        {
          title: 'IoT data-quality checks in plain Python (stuck, spike, stale, range)',
          lang: 'python',
          code: `from datetime import datetime, timedelta

now = datetime(2026, 3, 1, 12, 0)
series = {   # device -> list of (minutes ago, value)
    "T-101": [(60, 21.0), (45, 21.2), (30, 21.1), (15, 21.3), (0, 21.2)],
    "T-102": [(60, 19.0), (45, 19.0), (30, 19.0), (15, 19.0), (0, 19.0)],   # stuck?
    "T-103": [(60, 22.0), (45, 22.1), (30, 85.0), (15, 22.2), (0, 22.0)],   # spike
    "T-104": [(300, 20.5), (285, 20.6)],                                    # stale
}

def check(device, points):
    issues = []
    last_seen = now - timedelta(minutes=min(m for m, _ in points))
    if now - last_seen > timedelta(hours=1):
        issues.append(f"stale: last seen {last_seen:%H:%M}")
    values = [v for _, v in sorted(points, reverse=True)]
    if len(values) >= 5 and max(values) - min(values) == 0:
        issues.append("flatline: identical values")
    for a, b in zip(values, values[1:]):
        if abs(b - a) > 10:
            issues.append(f"spike: {a} -> {b}")
            break
    if any(not -30 <= v <= 60 for v in values):
        issues.append("out of range")
    return issues or ["ok"]

for dev, pts in series.items():
    print(dev, check(dev, pts))`,
        },
      ],
      output: `The plain-Python checks print:

\`\`\`text
T-101 ['ok']
T-102 ['flatline: identical values']
T-103 ['spike: 22.1 -> 85.0', 'out of range']
T-104 ['stale: last seen 07:15']
\`\`\`

In the pipeline, rows breaking a rule are dropped from silver but captured in the quarantine table with a timestamp, so analysts trust silver and engineers can investigate or replay the quarantined rows. The \`expect_or_fail\` rule stops the update if a day has no rows at all — better to fail loudly than to publish an empty dashboard. Expectation pass/fail counts are visible in the pipeline UI/event log.`,
      questions: [
        { q: 'What data quality checks would you put on sensor data?', a: 'Schema/type, not-null keys, valid ranges per metric, uniqueness on (device, metric, ts), future/too-old timestamps, stale devices, flatlines, spikes, counters going backwards, unit sanity, completeness (% of devices reporting), and volume vs history.' },
        { q: 'Drop, warn or fail — how do you choose?', a: 'Fail for problems that make the whole dataset untrustworthy (schema break, no data, massive volume drop). Drop+quarantine for individually bad rows. Warn for soft rules where data is still usable but should be monitored.' },
        { q: 'What is a quarantine table?', a: 'A table holding rows that failed validation, with the failure reason and metadata, so bad data is not silently lost and can be fixed and reprocessed.' },
        { q: 'What are DLT/Lakeflow expectations?', a: 'Declarative data-quality constraints on pipeline tables (expect, expect_or_drop, expect_or_fail and expect_all variants) with metrics recorded in the pipeline event log.' },
      ],
      spoken: `"I treat data quality like testing: I declare expectations — not-null keys, valid ranges per metric, uniqueness on device, metric and timestamp, no future timestamps, freshness and volume — and for each I decide whether to warn, drop or fail. Dropped rows go to a quarantine table with the reason so nothing disappears silently. For IoT I add domain checks like flatlining, spikes, stale devices and counters going backwards. On Databricks I'd use Lakeflow Declarative Pipelines expectations — formerly DLT — or Great Expectations, plus Lakehouse Monitoring for drift, and every check has an owner and a runbook."`,
      mistakes: [
        'Silently filtering bad rows with a WHERE clause — nobody ever knows how much data was lost.',
        'Failing the whole pipeline for one bad sensor reading — one broken device stops 400 buildings\' dashboards.',
        'Only row-level checks: a day with 10% of normal volume passes every row rule.',
        'Follow-up trap: "Who fixes a failed check?" Define ownership (data product owner/source team) and a runbook; alerts without owners get muted.',
      ],
      takeaway: 'Declare expectations, choose warn/drop/fail per rule, quarantine instead of deleting, and add IoT-specific checks like stuck, spiking and stale sensors.',
    },
    {
      id: 'schema-evolution',
      title: 'Schema Evolution and Schema Enforcement',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Enforcement rejects writes that do not match the table schema; evolution allows safe, controlled changes like adding columns — breaking changes need versioning and migration.',
      what: `A **schema** is the list of columns and their types. Sources change: a new firmware adds a \`battery_pct\` field, Planon adds a custom attribute, a vendor renames \`temp\` to \`temperature\`.

- **Schema enforcement** (schema-on-write): Delta **rejects** writes whose columns/types don't match the table. Protects you from garbage.
- **Schema evolution**: you **allow** certain changes to flow in automatically — typically **adding new columns**. Enabled per write (\`.option("mergeSchema", "true")\`) or for MERGE (\`MERGE WITH SCHEMA EVOLUTION\` on Databricks).

Change types:
- **Additive / non-breaking**: new nullable column → usually safe to evolve automatically.
- **Breaking**: renaming or dropping a column, changing a type (string → int), changing meaning (unit changes from Wh to kWh!) → needs a plan.

#### Deeper version
- **Auto Loader** schema handling: infers the schema, stores it in \`schemaLocation\`, and with \`cloudFiles.schemaEvolutionMode = addNewColumns\` (default) the stream **stops** when new columns appear, updates the schema, and continues after restart (jobs with retries handle this). Unexpected data that doesn't fit goes to the **\`_rescued_data\`** column instead of being lost. Other modes: \`rescue\`, \`failOnNewColumns\`, \`none\`.
- Delta supports **column mapping** (\`delta.columnMapping.mode = 'name'\`) which allows **renaming and dropping** columns without rewriting data; **type widening** (e.g. INT → BIGINT, FLOAT → DOUBLE) is supported in recent Delta/Databricks versions — check docs for the exact list.
- Avro + **schema registry** (Confluent, Azure Schema Registry) enforces **compatibility rules** (backward, forward, full) on Kafka topics, so producers can't publish breaking changes.
- **Semantic changes** are the dangerous ones: same column, same type, different meaning (energy now in Wh). Only data contracts, metadata and range checks catch them.
- Strategy: **bronze tolerant** (keep everything, rescue unknown fields), **silver strict** (explicit schema, evolve deliberately), **gold versioned** (breaking changes → new column or table version, deprecate old with notice).`,
      why: `IoT fleets update firmware, BMS integrators add points, and business systems add fields — schemas change constantly. Without enforcement, a bad file corrupts tables; without evolution, every new field breaks the pipeline at 3 am.`,
      analogy: `A form at the town hall: enforcement means the clerk rejects forms with missing or wrong fields. Evolution means the town agrees to add a new optional "email" box to the form — old forms are still valid. Renaming "Surname" to "Family name" overnight would confuse every clerk — that needs a planned change.`,
      code: [
        {
          title: 'Enforcement, evolution and rescued data on Delta/Auto Loader',
          lang: 'python',
          code: `from pyspark.sql import functions as F

# 1) ENFORCEMENT: this write FAILS if new_df has an extra column (e.g. battery_pct)
# new_df.write.mode("append").saveAsTable("buildings.silver.readings")
# -> AnalysisException: A schema mismatch detected when writing to the Delta table

# 2) EVOLUTION (explicit opt-in): add the new nullable column to the table
(new_df.write.mode("append")
   .option("mergeSchema", "true")
   .saveAsTable("buildings.silver.readings"))

# 3) AUTO LOADER in bronze: tolerate change, never lose data
bronze = (spark.readStream.format("cloudFiles")
  .option("cloudFiles.format", "json")
  .option("cloudFiles.schemaLocation", "/Volumes/buildings/meta/schemas/gateway")
  .option("cloudFiles.schemaEvolutionMode", "addNewColumns")  # stop, evolve, restart
  .option("cloudFiles.schemaHints", "value DOUBLE, ts TIMESTAMP")
  .load("/Volumes/buildings/landing/gateway/"))
# Values that don't match the schema (e.g. value = "N/A") land in _rescued_data as JSON

# 4) Monitor rescued data so silent problems become visible
(spark.read.table("buildings.bronze.gateway_raw")
   .where(F.col("_rescued_data").isNotNull())
   .groupBy(F.to_date("_ingested_at").alias("d")).count()
   .show())`,
        },
        {
          title: 'Rename a column without rewriting data (Delta column mapping)',
          lang: 'sql',
          code: `ALTER TABLE buildings.silver.devices SET TBLPROPERTIES (
  'delta.columnMapping.mode' = 'name'
);
ALTER TABLE buildings.silver.devices RENAME COLUMN temp_sp TO setpoint_c;
ALTER TABLE buildings.silver.devices ADD COLUMNS (firmware_version STRING COMMENT 'from gateway');`,
        },
      ],
      output: `The plain append fails with a schema mismatch — enforcement working. With \`mergeSchema\`, \`battery_pct\` is added to the table and old rows show NULL for it. Auto Loader stops the stream once when it detects a new field, records the new schema, and continues after the (automatic) restart; a value like \`"N/A"\` in a DOUBLE field goes into \`_rescued_data\` instead of failing or disappearing. Column mapping lets you rename a column as a metadata-only change. Note: enabling column mapping can affect some downstream readers/streams — check compatibility first.`,
      questions: [
        { q: 'Schema enforcement vs schema evolution?', a: 'Enforcement rejects writes that don\'t match the table schema. Evolution lets compatible changes, mainly new columns, be applied to the table schema, usually via an explicit opt-in like mergeSchema.' },
        { q: 'How does Auto Loader handle new columns?', a: 'In the default addNewColumns mode it stops the stream when new columns appear, updates the stored schema and continues after restart. Data that doesn\'t fit goes to the _rescued_data column.' },
        { q: 'How do you handle a breaking change like a rename or type change?', a: 'Coordinate via a data contract: version the schema, dual-write or add a new column, migrate consumers, then deprecate. On Delta, column mapping allows renames/drops as metadata operations and type widening supports some type changes.' },
        { q: 'What schema change is the most dangerous?', a: 'A semantic change with no structural change, e.g. a meter switching from Wh to kWh. Schemas still match; only contracts, metadata and range/volume checks catch it.' },
      ],
      spoken: `"Schema enforcement means Delta rejects writes that don't match the table, which protects silver and gold from garbage. Schema evolution means I explicitly allow safe changes, mostly new nullable columns, with mergeSchema or MERGE WITH SCHEMA EVOLUTION. In bronze I'm tolerant: Auto Loader evolves on new columns and puts anything that doesn't fit into _rescued_data, which I monitor. Breaking changes — renames, type changes, or worse, a unit changing from Wh to kWh with the same column — need a data contract, versioning and a migration plan, not automatic evolution."`,
      mistakes: [
        'Turning on automatic schema merge everywhere — a typo in one source file adds a junk column to a gold table.',
        'Ignoring \`_rescued_data\` — it silently fills up with values that never reach silver.',
        'Changing a column type in place and breaking every downstream query and dashboard.',
        'Follow-up trap: "Does mergeSchema handle a column rename?" No — it sees a new column and keeps the old one with NULLs. Renames need column mapping or a migration.',
      ],
      takeaway: 'Enforce schemas by default, evolve additive changes deliberately, rescue unknown data in bronze, and treat renames, type and unit changes as contract changes.',
    },
    {
      id: 'sql-window-functions',
      title: 'SQL Window Functions for Analytics (LAG, Running Totals, Rankings)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Window functions compute values across related rows (per device, ordered by time) without collapsing them — the backbone of time-series SQL.',
      what: `A **window function** looks at a group of rows related to the current row — its **window** — and returns a value **for every row** (unlike \`GROUP BY\`, which collapses rows into one).

\`\`\`sql
function(...) OVER (PARTITION BY device_id ORDER BY ts ROWS BETWEEN ... AND ...)
\`\`\`
- \`PARTITION BY\` — split rows into groups (per device, per building). Like \`GROUP BY\` but rows are kept.
- \`ORDER BY\` — order inside each group (by time).
- **Frame** (\`ROWS BETWEEN 3 PRECEDING AND CURRENT ROW\`) — which rows around the current one to use.

The ones you need most:
- \`LAG(col)\` / \`LEAD(col)\` — previous/next row's value → consumption from cumulative meters, time between readings (gap detection).
- \`ROW_NUMBER()\` — 1, 2, 3… per group → "latest reading per device", deduplication.
- \`RANK()\` / \`DENSE_RANK()\` — ranking with ties → "top 5 buildings by energy".
- \`SUM(...) OVER (ORDER BY ts)\` — **running total** → cumulative energy this month.
- \`AVG(...) OVER (... ROWS BETWEEN n PRECEDING AND CURRENT ROW)\` — **moving average** → smoothing noisy sensors.
- \`FIRST_VALUE\` / \`LAST_VALUE\`, \`NTILE\`, \`PERCENT_RANK\`.

#### Deeper version
- **ROWS vs RANGE**: \`ROWS\` counts physical rows (3 previous readings); \`RANGE\` uses value distance on the ORDER BY column (e.g. \`RANGE BETWEEN INTERVAL 1 HOUR PRECEDING AND CURRENT ROW\` in Spark SQL — a true time-based window that handles irregular data). With \`ORDER BY\` and no frame, the default frame is \`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\` — ties (same ts) are included together, which can surprise you.
- \`LAST_VALUE\` with the default frame returns the **current** row — use an explicit full frame or \`ignore nulls\` variants for forward fill: \`last(value, true) OVER (PARTITION BY device ORDER BY ts ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\` in Spark.
- Window functions run **after** WHERE/GROUP BY and **before** ORDER BY/LIMIT; to filter on them (e.g. \`rn = 1\`) wrap in a subquery/CTE or use \`QUALIFY\` (supported in Databricks SQL, Snowflake, BigQuery; not in PostgreSQL).
- **Performance in Spark**: \`PARTITION BY device_id\` shuffles data by device; a window **without** \`PARTITION BY\` moves all rows to one task — a classic slow job. Skewed partitions (one chatty device) also hurt.`,
      why: `Nearly every time-series question is a window question: "consumption per hour from a cumulative counter" (LAG), "latest status per device" (ROW_NUMBER), "rolling 24-hour average CO₂" (moving average), "month-to-date energy" (running total), "worst 10 buildings" (RANK). Interviewers test this constantly.`,
      analogy: `\`GROUP BY\` is a class photo: everyone squeezed into one picture per class. A window function is giving each student a report card that also shows the class average and their rank — every student keeps their own card, but it contains information about the whole class.`,
      code: [
        {
          title: 'Spark/Databricks SQL patterns on a readings table',
          lang: 'sql',
          code: `-- 1) Latest reading per device (Databricks SQL supports QUALIFY)
SELECT device_id, ts, value
FROM silver.readings
WHERE metric = 'zone_air_temp'
QUALIFY ROW_NUMBER() OVER (PARTITION BY device_id ORDER BY ts DESC) = 1;

-- 2) Consumption from a cumulative meter + time since previous reading
SELECT meter_id, ts,
       kwh_total - LAG(kwh_total) OVER w                       AS kwh_delta,
       (unix_timestamp(ts) - unix_timestamp(LAG(ts) OVER w)) / 60 AS minutes_since_prev
FROM silver.meter_readings
WINDOW w AS (PARTITION BY meter_id ORDER BY ts);

-- 3) Rolling 1-hour average CO2 using a TIME-based frame (irregular data safe)
SELECT device_id, ts, value,
       AVG(value) OVER (PARTITION BY device_id ORDER BY ts
                        RANGE BETWEEN INTERVAL 1 HOUR PRECEDING AND CURRENT ROW) AS co2_1h_avg
FROM silver.readings
WHERE metric = 'zone_co2';

-- 4) Month-to-date energy and rank of buildings per day
SELECT building_id, date, kwh,
       SUM(kwh) OVER (PARTITION BY building_id, date_trunc('MONTH', date) ORDER BY date) AS mtd_kwh,
       DENSE_RANK() OVER (PARTITION BY date ORDER BY kwh DESC)                          AS daily_rank
FROM gold.energy_daily;`,
        },
        {
          title: 'Runnable: LAG, running total, moving average, rank (Python + SQLite)',
          lang: 'python',
          code: `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE meter (building TEXT, ts TEXT, kwh_total REAL);   -- cumulative counter
INSERT INTO meter VALUES
 ('SE-ALM','2026-03-01 00:00',1000),('SE-ALM','2026-03-01 01:00',1040),
 ('SE-ALM','2026-03-01 02:00',1075),('SE-ALM','2026-03-01 03:00',1135),
 ('DE-BER','2026-03-01 00:00', 500),('DE-BER','2026-03-01 01:00', 520),
 ('DE-BER','2026-03-01 02:00', 548),('DE-BER','2026-03-01 03:00', 570);
""")
q = """
WITH hourly AS (
  SELECT building, ts,
         kwh_total - LAG(kwh_total) OVER (PARTITION BY building ORDER BY ts) AS kwh
  FROM meter
)
SELECT building, ts, kwh,
       SUM(kwh) OVER (PARTITION BY building ORDER BY ts
                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_kwh,
       ROUND(AVG(kwh) OVER (PARTITION BY building ORDER BY ts
                      ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 1)     AS moving_avg_2h,
       RANK() OVER (PARTITION BY ts ORDER BY kwh DESC)                    AS rank_in_hour
FROM hourly
WHERE kwh IS NOT NULL
ORDER BY building, ts
"""
print(f"{'building':8} {'ts':16} {'kwh':>5} {'running':>7} {'mavg2h':>6} {'rank':>4}")
for b, ts, kwh, run, mavg, rk in db.execute(q):
    print(f"{b:8} {ts:16} {kwh:5.0f} {run:7.0f} {mavg:6.1f} {rk:4d}")

latest = """
SELECT building, ts, kwh_total FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY building ORDER BY ts DESC) AS rn FROM meter
) WHERE rn = 1 ORDER BY building
"""
print("latest per building:", db.execute(latest).fetchall())`,
        },
      ],
      output: `The SQLite demo prints:

\`\`\`text
building ts                 kwh running mavg2h rank
DE-BER   2026-03-01 01:00    20      20   20.0    2
DE-BER   2026-03-01 02:00    28      48   24.0    2
DE-BER   2026-03-01 03:00    22      70   25.0    2
SE-ALM   2026-03-01 01:00    40      40   40.0    1
SE-ALM   2026-03-01 02:00    35      75   37.5    1
SE-ALM   2026-03-01 03:00    60     135   47.5    1
latest per building: [('DE-BER', '2026-03-01 03:00', 570.0), ('SE-ALM', '2026-03-01 03:00', 1135.0)]
\`\`\`

\`LAG\` turns the cumulative counter into hourly consumption (the first hour has no previous value, so it is NULL and filtered out). The running total accumulates per building, the 2-hour moving average smooths it, and \`RANK\` compares buildings within each hour. \`ROW_NUMBER ... DESC\` + \`rn = 1\` picks the latest reading per building. Note the outer \`WHERE\` runs before the outer window functions, so they only see non-NULL rows.`,
      questions: [
        { q: 'Difference between GROUP BY and a window function?', a: 'GROUP BY collapses rows into one per group. A window function computes a value over a group of related rows but returns one result per input row, so detail is kept.' },
        { q: 'How do you get the latest reading per device?', a: 'ROW_NUMBER() OVER (PARTITION BY device_id ORDER BY ts DESC) and keep rn = 1 (via subquery/CTE or QUALIFY). Add a tie-breaker column if timestamps can repeat.' },
        { q: 'ROW_NUMBER vs RANK vs DENSE_RANK?', a: 'ROW_NUMBER gives unique numbers even for ties. RANK gives ties the same number and skips the next (1,1,3). DENSE_RANK gives ties the same number without gaps (1,1,2).' },
        { q: 'ROWS vs RANGE frames?', a: 'ROWS counts physical rows around the current one. RANGE uses the ORDER BY value distance (e.g. 1 hour before), which is correct for irregular time series and includes ties.' },
      ],
      spoken: `"Window functions compute across related rows but keep every row, unlike GROUP BY. For sensor data I use them constantly: LAG to turn cumulative meter readings into consumption and to measure gaps between readings, ROW_NUMBER for latest-per-device and deterministic dedup, SUM OVER ORDER BY for running totals like month-to-date energy, and AVG over a frame for moving averages — with a RANGE time frame when data is irregular. In Spark I always partition the window, because a window without PARTITION BY sends everything to one task."`,
      mistakes: [
        'Filtering on a window result in the same SELECT\'s WHERE — not allowed; use a CTE/subquery or QUALIFY.',
        'Moving average with \`ROWS\` on irregular data — "last 4 rows" may span 4 minutes or 4 hours.',
        'Forgetting a tie-breaker in ROW_NUMBER — results change between runs when timestamps tie.',
        'Follow-up trap: "Why does LAST_VALUE return the current row?" The default frame ends at the current row; specify ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.',
      ],
      takeaway: 'PARTITION BY the entity, ORDER BY time, choose the frame deliberately — LAG, ROW_NUMBER and running SUM solve most time-series questions.',
    },
    {
      id: 'sql-time-series-patterns',
      title: 'SQL Time-Series Patterns: Time Bucketing, Gaps-and-Islands, Percentiles',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Bucket timestamps into fixed intervals, find continuous periods (islands) and missing periods (gaps), and use percentiles instead of averages for skewed sensor data.',
      what: `Three patterns that come up in almost every building-data interview.

**1. Time bucketing** — group timestamps into fixed intervals:
- Hourly/daily: \`date_trunc('HOUR', ts)\`.
- 15 minutes: Spark \`window(ts, '15 minutes')\`, or arithmetic: \`timestamp_seconds(floor(unix_timestamp(ts) / 900) * 900)\` (900 s = 15 min). PostgreSQL has \`date_bin('15 minutes', ts, origin)\`.
- Local-day buckets: convert first — \`from_utc_timestamp(ts, site_tz)\`.

**2. Gaps and islands** — find **continuous runs** of rows that share a condition (islands) or **missing stretches** (gaps):
- "When was CO₂ above 1000 ppm continuously, and for how long?" (islands)
- "When was each meter offline for more than 30 minutes?" (gaps)
- Classic trick: flag where the condition **changes** (with \`LAG\`), then a **running sum** of those flags gives each island an ID; group by it.
- For gaps: \`LEAD(ts) - ts > expected interval\`.

**3. Percentiles** — the value below which a given % of data falls. **Median** = 50th percentile, **p95** = 95th. Sensor data is skewed by spikes, so medians/p95 often tell the truth better than averages (e.g. "p95 CO₂ in meeting rooms").
- Spark/Databricks: \`percentile_approx(value, 0.95)\` (fast, approximate), \`percentile(value, 0.95)\` / \`percentile_cont(0.95) WITHIN GROUP (ORDER BY value)\` (exact, more expensive), \`median(value)\`.

#### Deeper version
- Gaps-and-islands alternative: \`ROW_NUMBER() OVER (ORDER BY ts) - ROW_NUMBER() OVER (PARTITION BY state ORDER BY ts)\` is constant within an island — works when rows are regular.
- Island **duration**: use the first ts of the island and the first ts **after** it (via LEAD), not just min/max of rows inside, or a single reading looks like a 0-minute event.
- **Building a full time grid**: to show empty buckets (e.g. occupancy 0, or "no data"), generate all buckets with \`explode(sequence(start, end, INTERVAL 15 MINUTES))\` and LEFT JOIN readings — then you can distinguish "zero" from "missing".
- Exact percentiles need sorting all values per group (expensive at scale); \`percentile_approx\` uses a sketch with an accuracy parameter. Percentiles are **not additive** — you can't average hourly p95s into a daily p95; recompute from raw or store sketches.
- **Utilisation** pattern: \`SUM(occupied_minutes) / SUM(available_minutes)\` within opening hours — compute from buckets joined to a calendar.`,
      why: `Comfort compliance ("% of occupied hours between 20 and 24 °C"), downtime reports ("meter offline periods"), alarms ("CO₂ above 1000 for 30+ minutes") and occupancy KPIs are all built from these three patterns. Expect at least one live SQL question like this.`,
      analogy: `Gaps and islands is like looking at a strip of beach and sea from a plane: you want to list each island (continuous land) with where it starts and ends, and each stretch of open water between them. The running-sum trick is giving every island a number by counting "coastlines" as you fly along.`,
      code: [
        {
          title: 'Databricks SQL: buckets, islands, gaps, percentiles',
          lang: 'sql',
          code: `-- 1) 15-minute buckets per room
SELECT device_id,
       window(ts, '15 minutes').start AS bucket_start,
       avg(value) AS avg_co2, max(value) AS max_co2, count(*) AS samples
FROM silver.readings
WHERE metric = 'zone_co2'
GROUP BY device_id, window(ts, '15 minutes');

-- 2) ISLANDS: continuous periods with CO2 > 1000 ppm, lasting >= 30 minutes
WITH flagged AS (
  SELECT device_id, ts, value, value > 1000 AS high,
         LEAD(ts) OVER (PARTITION BY device_id ORDER BY ts) AS next_ts
  FROM silver.readings WHERE metric = 'zone_co2'
),
marked AS (
  SELECT *, CASE WHEN high = LAG(high) OVER (PARTITION BY device_id ORDER BY ts)
                 THEN 0 ELSE 1 END AS new_island
  FROM flagged
),
numbered AS (
  SELECT *, SUM(new_island) OVER (PARTITION BY device_id ORDER BY ts) AS island_id
  FROM marked
)
SELECT device_id, min(ts) AS start_ts, max(next_ts) AS end_ts,
       (unix_timestamp(max(next_ts)) - unix_timestamp(min(ts))) / 60 AS minutes,
       max(value) AS peak_ppm
FROM numbered
WHERE high
GROUP BY device_id, island_id
HAVING minutes >= 30;

-- 3) GAPS: meters silent for more than 30 minutes
SELECT meter_id, ts AS last_seen, next_ts AS back_at,
       (unix_timestamp(next_ts) - unix_timestamp(ts)) / 60 AS gap_minutes
FROM (SELECT meter_id, ts, LEAD(ts) OVER (PARTITION BY meter_id ORDER BY ts) AS next_ts
      FROM silver.meter_readings)
WHERE next_ts > ts + INTERVAL 30 MINUTES;

-- 4) PERCENTILES: median and p95 CO2 per building per day (approximate = cheap)
SELECT building_id, to_date(ts) AS d,
       percentile_approx(value, 0.5)  AS median_co2,
       percentile_approx(value, 0.95) AS p95_co2
FROM silver.readings_enriched
WHERE metric = 'zone_co2'
GROUP BY building_id, to_date(ts);`,
        },
        {
          title: 'Runnable gaps-and-islands (Python + SQLite)',
          lang: 'python',
          code: `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE co2 (room TEXT, ts TEXT, ppm REAL)")
data = {"R-301": [820, 950, 1080, 1150, 1210, 990, 1020, 1100, 870, 800],
        "R-302": [600, 650, 1010, 1030, 700, 690, 680, 660, 650, 640]}
for room, vals in data.items():
    for i, v in enumerate(vals):          # one reading every 5 minutes from 09:00
        db.execute("INSERT INTO co2 VALUES (?, ?, ?)", (room, f"2026-03-02 09:{i*5:02d}", v))

q = """
WITH flagged AS (
  SELECT room, ts, ppm,
         CASE WHEN ppm > 1000 THEN 1 ELSE 0 END AS high
  FROM co2
),
changes AS (
  SELECT *,
         CASE WHEN high <> LAG(high, 1, -1) OVER (PARTITION BY room ORDER BY ts)
              THEN 1 ELSE 0 END AS is_start
  FROM flagged
),
islands AS (
  SELECT *, SUM(is_start) OVER (PARTITION BY room ORDER BY ts) AS island_id
  FROM changes
)
SELECT room, MIN(ts) AS start_ts, MAX(ts) AS last_ts, COUNT(*) AS readings, MAX(ppm) AS peak
FROM islands
WHERE high = 1
GROUP BY room, island_id
ORDER BY room, start_ts
"""
for row in db.execute(q):
    print(row)`,
        },
      ],
      output: `The SQLite demo prints:

\`\`\`text
('R-301', '2026-03-02 09:10', '2026-03-02 09:20', 3, 1210.0)
('R-301', '2026-03-02 09:30', '2026-03-02 09:35', 2, 1100.0)
('R-302', '2026-03-02 09:10', '2026-03-02 09:15', 2, 1030.0)
\`\`\`

Room R-301 had two separate high-CO₂ episodes (the 990 reading at 09:25 broke the first island), R-302 had one. \`LAG(high, 1, -1)\` uses −1 as the default so the very first row always starts an island; the running \`SUM(is_start)\` numbers the islands. The Databricks version also uses \`LEAD(ts)\` so an island's end is when the **next** reading arrived — that is how you get realistic durations and filter "at least 30 minutes".`,
      questions: [
        { q: 'How do you bucket timestamps into 15-minute intervals in Spark SQL?', a: 'window(ts, \'15 minutes\') in a GROUP BY (use .start), or arithmetic: timestamp_seconds(floor(unix_timestamp(ts)/900)*900). For local-time buckets convert from UTC to the site time zone first.' },
        { q: 'Explain the gaps-and-islands technique.', a: 'Flag rows where the condition changes compared with the previous row (LAG), take a running SUM of the flags to give each continuous run an ID, then GROUP BY that ID to get start, end, duration and stats of each island.' },
        { q: 'How do you find periods when a sensor was offline?', a: 'Use LEAD(ts) per device and return rows where the next timestamp is more than the expected interval (e.g. 3x sampling period) later; or LEFT JOIN a generated time grid and find empty buckets.' },
        { q: 'Why use median or p95 instead of average?', a: 'Sensor data is skewed by spikes and faults; averages hide extremes and are distorted by outliers. Median shows the typical value, p95 shows the near-worst case, which is what comfort or SLA questions need.' },
        { q: 'Can you average hourly p95 values to get a daily p95?', a: 'No — percentiles are not additive. Recompute from raw data, or store mergeable sketches (approximate quantile digests) and merge them.' },
      ],
      spoken: `"For time-series SQL I rely on three patterns. Bucketing: window or date_trunc in UTC, or converting to the site's time zone for local-day reports. Gaps and islands: I flag rows where a condition changes using LAG, then a running sum gives each continuous period an ID, so I can report things like 'CO2 above 1000 for at least 30 minutes', and LEAD on timestamps finds devices that went silent. And percentiles: for skewed sensor data I report median and p95 with percentile_approx rather than averages — and I remember percentiles aren't additive, so I recompute them per period."`,
      mistakes: [
        'Measuring island duration as max(ts) − min(ts) — a single reading becomes 0 minutes; use the next reading\'s time (LEAD) as the end.',
        'Bucketing UTC timestamps into "days" for a site in UTC+5:30 or with DST — the day boundaries are wrong for local reports.',
        'Averaging percentiles across buckets or buildings.',
        'Follow-up trap: "How do you show buckets with no data at all?" GROUP BY can\'t invent rows; generate a time grid (sequence + explode) and LEFT JOIN.',
      ],
      takeaway: 'Bucket in the right time zone, use LAG + running SUM for islands and LEAD for gaps, and prefer median/p95 (recomputed, never averaged) for skewed sensor data.',
    },
    {
      id: 'integrating-business-systems',
      title: 'Integrating Business Systems via APIs and Files (e.g. Planon IWMS)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Pull reference and transactional data from systems like an IWMS through APIs, exports or connectors — paginated, incremental, retried, landed raw, then conformed with sensor data.',
      what: `Sensors tell you **what** happens; business systems tell you **where and why**. An **IWMS** (Integrated Workplace Management System) like **Planon** holds the master data of real estate: properties, buildings, floors, spaces with areas and types, assets (AHUs, chillers), contracts, cost centres, maintenance **work orders**, and sometimes reservations. Other sources: ERP (costs), HR (headcount — personal data!), booking systems, energy supplier portals.

Ways to get data out:
- **REST/SOAP/OData APIs** — paginated JSON/XML; needs auth (OAuth2 client credentials or API keys), respect **rate limits**.
- **File exports** — scheduled CSV/Excel/XML dumps to SFTP or blob storage. Low-tech but common and reliable.
- **Database access / CDC** — read replica or CDC for on-prem installations (only with the vendor's/owner's blessing).
- **Webhooks/events** — the system pushes changes (e.g. "work order closed").
- **Managed connectors** — Azure Data Factory, Fabric, Lakeflow Connect, Fivetran, etc., where a connector exists.

For any of them: land **raw** into bronze (with request/file metadata), then parse and conform in silver.

#### Deeper version
- **The key problem is joining** sensors to business data: a BMS point "B2_L3_VAV12_ZnT" must map to Planon space "SE-ALM-B2-03-012". This **point-to-space mapping** is reference data with an owner, versioned (SCD2 — sensors move), and often half-manual. Bad mapping = wrong KPIs for every room.
- **API engineering**: pagination (offset vs cursor), incremental filters (\`modified since\`), retries with **exponential backoff + jitter** on 429/5xx, timeouts, idempotent re-runs, secrets in a **Key Vault / Databricks secret scope** (never in notebooks/Git), and schema drift handling (custom fields).
- **Files**: validate before loading (expected columns, row counts, checksums or a "done" marker file), handle encodings and decimal commas, archive processed files, and make reprocessing a file idempotent (Auto Loader tracks processed files).
- **On-prem sources**: ADF self-hosted integration runtime or a gateway in the building network; network security (private endpoints, firewall allow-lists).
- **Master data quality**: area values in m² vs ft², duplicate spaces, spaces without buildings — run checks and report them back to the IWMS owners (fix at source, not only in the lakehouse).
- Planon specifically exposes web-service/REST style APIs and export options; exact endpoints, auth and licensing depend on the version and contract — check with the Planon administrators rather than assuming.`,
      why: `Energy per m², occupancy per desk, maintenance cost per asset — every meaningful building KPI needs the IWMS denominator (area, capacity, asset type). The JD explicitly mentions connecting business systems like Planon to the data platform. Your MERN API experience transfers directly here.`,
      analogy: `Sensor data without IWMS data is like a pile of receipts without knowing which shop each came from. The IWMS is the shop directory; the point-to-space mapping is writing the shop name on each receipt.`,
      code: [
        {
          title: 'Robust paginated, incremental API pull with retries (runnable with a fake API)',
          lang: 'python',
          code: `import json, random, time

class TransientError(Exception):
    pass

# --- Fake IWMS API so the example runs offline. Real code would use requests/httpx. ---
SPACES = [{"id": f"SP-{i:03d}", "area_m2": 10 + i, "modified": f"2026-03-0{1 + i % 3}"}
          for i in range(7)]
calls = {"n": 0}
def fake_get(path, params):
    calls["n"] += 1
    if calls["n"] == 2:
        raise TransientError("HTTP 429 Too Many Requests")   # simulate rate limit once
    rows = [s for s in SPACES if s["modified"] > params["modifiedAfter"]]
    start = int(params.get("cursor") or 0)
    page = rows[start:start + params["pageSize"]]
    nxt = start + len(page)
    return {"items": page, "nextCursor": str(nxt) if nxt < len(rows) else None}

def get_with_retry(path, params, max_attempts=5, base_delay=0.01):
    for attempt in range(1, max_attempts + 1):
        try:
            return fake_get(path, params)
        except TransientError as e:
            if attempt == max_attempts:
                raise
            delay = base_delay * 2 ** (attempt - 1) * (1 + random.random())  # backoff + jitter
            print(f"  retry {attempt} after {e}; sleeping {delay:.3f}s")
            time.sleep(delay)

def pull_spaces(modified_after, page_size=3):
    cursor, out = None, []
    while True:
        params = {"modifiedAfter": modified_after, "pageSize": page_size, "cursor": cursor}
        resp = get_with_retry("/spaces", params)
        out.extend(resp["items"])
        cursor = resp["nextCursor"]
        if not cursor:
            return out

rows = pull_spaces("2026-03-01")
print("pulled", len(rows), "changed spaces:", [r["id"] for r in rows])
# Land raw in bronze with metadata, e.g. one JSON line per record:
print(json.dumps({"_source": "planon:/spaces", "_pulled_at": "2026-03-04T02:00Z", **rows[0]}))`,
        },
        {
          title: 'Conform: map BMS points to IWMS spaces and compute energy per m²',
          lang: 'sql',
          code: `-- Reference data: which BMS point/meter belongs to which Planon space/building (SCD2)
-- silver.point_space_map(point_id, space_id, valid_from, valid_to)

SELECT b.building_id,
       b.building_name,
       SUM(e.kwh)                                   AS kwh,
       MAX(b.gross_area_m2)                         AS area_m2,
       SUM(e.kwh) / MAX(b.gross_area_m2)            AS kwh_per_m2
FROM silver.energy_interval e
JOIN silver.point_space_map m
  ON m.point_id = e.point_id
 AND e.ts >= m.valid_from AND e.ts < m.valid_to      -- mapping valid at reading time
JOIN silver.spaces s     ON s.space_id = m.space_id
JOIN silver.buildings b  ON b.building_id = s.building_id
WHERE e.ts >= '2026-02-01' AND e.ts < '2026-03-01'
GROUP BY b.building_id, b.building_name;`,
        },
      ],
      output: `The fake-API demo prints something like:

\`\`\`text
  retry 1 after HTTP 429 Too Many Requests; sleeping 0.015s
pulled 4 changed spaces: ['SP-001', 'SP-002', 'SP-004', 'SP-005']
{"_source": "planon:/spaces", "_pulled_at": "2026-03-04T02:00Z", "id": "SP-001", "area_m2": 11, "modified": "2026-03-02"}
\`\`\`

(The sleep time varies because of jitter.) The loader follows the cursor until there are no more pages, retries the rate-limited call with exponential backoff, and only asks for records modified after the given date — an incremental pull. The SQL then uses the time-valid point-to-space mapping to attribute energy to buildings and divides by the IWMS floor area.`,
      questions: [
        { q: 'How would you ingest data from an IWMS like Planon?', a: 'Use its API (or scheduled exports/connector) with incremental filters, pagination, retries and secrets from a vault; land raw responses in bronze with metadata; parse, validate and MERGE into silver dimension tables (spaces, buildings, assets) with SCD2 where history matters.' },
        { q: 'How do you handle API rate limits?', a: 'Respect Retry-After headers, use exponential backoff with jitter on 429/5xx, limit concurrency, use incremental queries to request less, and schedule heavy pulls off-peak.' },
        { q: 'How do you connect sensor data to rooms and buildings?', a: 'Maintain a point-to-space mapping as governed reference data (ideally with semantic tags like Brick), versioned over time, and join readings to it on point ID and validity period; monitor unmapped points as a quality metric.' },
        { q: 'API vs file export — which do you prefer?', a: 'API for freshness and incremental pulls; files when the system is on-prem, the API is limited, or bulk loads are needed. Files need validation, completion markers and idempotent processing.' },
      ],
      spoken: `"Business systems like Planon give the context sensors lack — buildings, floors, spaces with areas and capacities, assets and work orders. I'd pull them incrementally through the API with pagination, backoff on rate limits and secrets in Key Vault or a Databricks secret scope, or via scheduled exports or a managed connector if that's what's available. Everything lands raw in bronze, then becomes conformed dimension tables in silver. The hardest part is the mapping between BMS points and IWMS spaces — that's reference data with an owner and history, and unmapped points are a quality metric I'd track."`,
      mistakes: [
        'Hard-coding API keys in notebooks or Git — use a secret store.',
        'Full-pulling the whole IWMS every 15 minutes and getting throttled or blocked by the vendor.',
        'Fixing master-data errors only in the lakehouse — report them back so the IWMS (the source of truth) gets fixed.',
        'Follow-up trap: "HR headcount per floor — any concerns?" Yes: personal data. Pull only aggregated counts if possible, check the lawful basis with the privacy team, restrict access.',
      ],
      takeaway: 'Business systems supply the denominators and context; pull them incrementally and robustly, land raw, and treat the point-to-space mapping as first-class governed data.',
    },
    // ───────────────────────────── ADVANCED ─────────────────────────────
    {
      id: 'data-contracts',
      title: 'Data Contracts',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'A data contract is an agreed, versioned, machine-checkable spec between a data producer and its consumers: schema, semantics, quality, freshness, ownership and change rules.',
      what: `A **data contract** is like an API contract (OpenAPI spec) but for a dataset. The **producer** (e.g. the IoT gateway team, or the Planon integration) promises the **consumers** (analytics, ML, dashboards):
- **Schema** — fields, types, required/optional.
- **Semantics** — what each field means and its **unit** (\`value\` is kWh, interval energy, not cumulative).
- **Quality rules** — ranges, uniqueness, completeness.
- **Service levels** — freshness ("within 15 minutes"), availability.
- **Ownership** — who to contact, on-call.
- **Change policy** — how breaking changes are announced and versioned.

Contracts are written in a file (YAML/JSON) kept in Git, and **checked automatically** in CI and in the pipeline.

#### Deeper version
- Why: most pipeline breakages come from **upstream changes nobody announced**. A contract moves responsibility left: the producer can't deploy a breaking change without the check failing or a new version being created.
- Standards/tools: the **Open Data Contract Standard (ODCS)** from the Bitol project (Linux Foundation), the **Data Contract Specification** and its \`datacontract\` CLI; enforcement can use schema registries (Avro/Protobuf compatibility rules for Kafka topics), Delta constraints/expectations, dbt model contracts.
- **Enforce at the boundary**: validate on ingestion (bronze → silver) and quarantine violations; validate producer output in their CI before deploy where possible.
- **Versioning**: additive changes = minor version; breaking changes = new major version published side-by-side, with a deprecation period.
- Contracts link to the **catalog** (Unity Catalog comments/tags) and to **data products** — the "data mesh" idea that domain teams own and publish data as products.
- Don't over-engineer: start with contracts for the few datasets many consumers depend on (sensor readings, space master data).`,
      why: `In a multi-site IoT platform, dozens of integrators and vendors produce data. One firmware update that changes units or field names can corrupt KPIs across hundreds of buildings. Contracts make expectations explicit and testable, and turn "why did the dashboard break?" into a failed check with a clear owner.`,
      analogy: `A data contract is the delivery spec between a supplier and an IKEA warehouse: pallet size, labelling, what's in each box, delivery window. If a supplier changes the pallet size without notice, the warehouse rejects the delivery at the dock instead of discovering the problem on the shop floor.`,
      code: [
        {
          title: 'A contract for sensor readings (ODCS-inspired YAML, simplified)',
          lang: 'yaml',
          code: `apiVersion: v3.0.0            # ODCS version this file follows (simplified example)
kind: DataContract
id: building-sensor-readings
name: Building sensor readings
version: 1.2.0
status: active
domain: real-estate-iot
team: iot-ingestion            # producer / owner
contact: iot-ingestion-oncall@example.com
description: >
  One row per sensor reading from building gateways, event time in UTC.
schema:
  - name: readings
    physicalName: buildings.silver.readings
    properties:
      - { name: device_id, logicalType: string,    required: true }
      - { name: metric,    logicalType: string,    required: true,
          description: "Brick-aligned point class, e.g. zone_air_temp" }
      - { name: value,     logicalType: number,    required: true,
          description: "Instantaneous value in the unit given by 'unit'" }
      - { name: unit,      logicalType: string,    required: true,
          description: "One of: degC, pct_rh, ppm, kWh, kW" }
      - { name: ts,        logicalType: timestamp, required: true,
          description: "Event time, UTC" }
quality:
  - rule: unique(device_id, metric, ts)
  - rule: "metric = 'zone_air_temp' implies value between -30 and 60"
slaProperties:
  - { property: latency,   value: 15, unit: minutes }
  - { property: retention, value: 2,  unit: years }
changePolicy: "Breaking changes require a new major version and 60 days notice."`,
        },
        {
          title: 'Checking records against a contract (plain Python)',
          lang: 'python',
          code: `CONTRACT = {
    "required": {"device_id": str, "metric": str, "value": float, "unit": str, "ts": str},
    "allowed_units": {"degC", "pct_rh", "ppm", "kWh", "kW"},
    "ranges": {"zone_air_temp": (-30, 60)},
}

def violations(rec):
    errs = []
    for field, typ in CONTRACT["required"].items():
        if field not in rec or rec[field] is None:
            errs.append(f"missing {field}")
        elif not isinstance(rec[field], typ):
            errs.append(f"{field} should be {typ.__name__}")
    if rec.get("unit") not in CONTRACT["allowed_units"]:
        errs.append(f"unit {rec.get('unit')!r} not allowed")
    lo_hi = CONTRACT["ranges"].get(rec.get("metric"))
    if lo_hi and isinstance(rec.get("value"), float) and not lo_hi[0] <= rec["value"] <= lo_hi[1]:
        errs.append(f"value {rec['value']} outside {lo_hi}")
    return errs

batch = [
    {"device_id": "T-1", "metric": "zone_air_temp", "value": 21.4, "unit": "degC", "ts": "2026-03-01T10:00Z"},
    {"device_id": "T-2", "metric": "zone_air_temp", "value": 70.5, "unit": "degF", "ts": "2026-03-01T10:00Z"},
    {"device_id": "T-3", "metric": "zone_co2", "value": "650", "unit": "ppm", "ts": "2026-03-01T10:00Z"},
]
for rec in batch:
    errs = violations(rec)
    print(rec["device_id"], "OK" if not errs else "QUARANTINE: " + "; ".join(errs))`,
        },
      ],
      output: `The Python check prints:

\`\`\`text
T-1 OK
T-2 QUARANTINE: unit 'degF' not allowed; value 70.5 outside (-30, 60)
T-3 QUARANTINE: value should be float
\`\`\`

The vendor that started sending Fahrenheit and the one sending numbers as strings are caught at the boundary and quarantined, instead of silently corrupting comfort KPIs. In a real platform the YAML contract lives in Git; CI validates the producer's sample output against it, and the ingestion pipeline enforces the same rules (e.g. as Lakeflow expectations).`,
      questions: [
        { q: 'What is a data contract?', a: 'A versioned, machine-readable agreement between a data producer and consumers covering schema, semantics, quality rules, SLAs, ownership and change policy, enforced automatically in CI and pipelines.' },
        { q: 'How is it different from a schema?', a: 'A schema covers structure only. A contract adds meaning (units, definitions), quality expectations, freshness/availability SLAs, ownership and how changes are versioned and communicated.' },
        { q: 'Where do you enforce data contracts?', a: 'In the producer\'s CI before deployment (shift-left), at ingestion into the platform with quarantine of violations, and via schema registries for streaming topics.' },
      ],
      spoken: `"A data contract is the API spec for a dataset. The producer — say the IoT ingestion team — commits to a schema, the meaning and units of each field, quality rules, freshness and an owner, plus a change policy: breaking changes mean a new major version and notice. It lives in Git, in a format like the Open Data Contract Standard, and is checked automatically — in the producer's CI and again at ingestion, where violations go to quarantine. For a multi-vendor building platform, that's what stops a firmware update from quietly switching units and breaking every dashboard."`,
      mistakes: [
        'Writing contracts as wiki pages nobody checks — they must be machine-validated.',
        'Covering only schema, not semantics; the unit change is the bug that hurts.',
        'Introducing contracts for every table on day one — start with high-impact, widely consumed datasets.',
        'Follow-up trap: "Who owns the contract?" The producer owns it, but consumers must agree to changes — it is a shared agreement with a clear owner.',
      ],
      takeaway: 'Data contracts make producer promises (schema, meaning, quality, SLAs, ownership) explicit, versioned and automatically enforced.',
    },
    {
      id: 'data-governance-catalog-lineage',
      title: 'Data Governance: Catalog, Metadata, Lineage, Ownership, Classification',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Governance means knowing what data you have, who owns it, what it means, where it came from, how sensitive it is, and who may use it — enforced through a catalog like Unity Catalog.',
      what: `**Data governance** = the rules and tools that make data **findable, understandable, trustworthy, secure and compliant**. Its building blocks:

- **Data catalog** — a searchable inventory of all datasets with **metadata**. On Databricks this is **Unity Catalog (UC)**: a three-level namespace \`catalog.schema.table\` (e.g. \`buildings.silver.readings\`) for tables, views, volumes (files), functions and ML models.
- **Metadata** — "data about data": technical (schema, size, last updated), business (description, KPI definition, owner) and operational (freshness, quality score, usage).
- **Lineage** — where data came from and where it goes: \`bronze.gateway_raw → silver.readings → gold.energy_hourly → Power BI report\`. UC captures table- and column-level lineage automatically for queries it runs.
- **Ownership / stewardship** — every dataset has an owner (accountable) and steward (maintains definitions and quality).
- **Classification** — tagging data by sensitivity: public, internal, confidential, **PII** (personally identifiable information), special categories.
- **Access control** — who can read/write what: grants on catalogs/schemas/tables, plus fine-grained **row filters** and **column masks**.
- **Auditing** — logs of who accessed what.

#### Deeper version
- **UC privileges** are inherited down the hierarchy: \`USE CATALOG\` + \`USE SCHEMA\` + \`SELECT\` are all needed to read a table. Grant to **groups**, not individuals (groups synced from Entra ID/your identity provider).
- **Fine-grained security**: row filters (a site manager sees only their country's buildings) and column masks (mask badge IDs unless in a privileged group) are SQL UDFs attached to tables. **Attribute-based access control (ABAC)** with governed tags is newer in UC — check current docs for availability.
- **Tags**: \`ALTER TABLE ... SET TAGS ('classification' = 'pii')\`, also on columns; used for discovery and policies.
- **System tables** (\`system.access.audit\`, \`system.access.table_lineage\`, \`system.access.column_lineage\`, \`system.billing.usage\`) let you query audit logs, lineage and cost with SQL.
- **External locations / storage credentials** govern access to cloud storage paths; **managed tables** let UC manage storage, enable predictive optimisation and simplify deletes.
- **Delta Sharing** shares tables securely with other organisations/platforms without copying.
- Governance is also **organisational**: data owners per domain (energy, workplace, maintenance), a glossary of KPI definitions, data classification policy, review of access requests. Tools are only the enforcement.
- Beyond Databricks: Microsoft Purview, Google Dataplex, Collibra, Alation, open-source DataHub/OpenMetadata.`,
      why: `The platform mixes harmless sensor data with sensitive data (badge swipes, desk bookings, work orders with names, HR headcount). Without governance, either everything is locked down (nobody can use data) or everything is open (GDPR breach). Lineage also answers the auditor's and the engineer's favourite question: "where did this number come from, and what breaks if I change this table?"`,
      analogy: `A catalog with lineage is a museum's collection system: every object has a label (metadata), a curator (owner), a provenance record (lineage — where it came from and who handled it), a classification (fragile, valuable), and rules for who may touch it (access control).`,
      code: [
        {
          title: 'Unity Catalog: structure, grants, tags, row filter, column mask, lineage',
          lang: 'sql',
          code: `-- Structure: catalog per domain/environment, schema per layer
CREATE CATALOG IF NOT EXISTS buildings;
CREATE SCHEMA  IF NOT EXISTS buildings.gold COMMENT 'Business-ready building KPIs';

-- Ownership and documentation
ALTER TABLE buildings.gold.energy_daily OWNER TO \`energy-data-owners\`;
COMMENT ON TABLE buildings.gold.energy_daily IS
  'Daily kWh per building from main meters. Grain: building x local date. Owner: Energy domain.';

-- Grants to GROUPS (least privilege)
GRANT USE CATALOG ON CATALOG buildings            TO \`analysts\`;
GRANT USE SCHEMA, SELECT ON SCHEMA buildings.gold TO \`analysts\`;

-- Classification tags (table and column level)
ALTER TABLE buildings.silver.badge_events SET TAGS ('classification' = 'confidential', 'contains_pii' = 'true');
ALTER TABLE buildings.silver.badge_events ALTER COLUMN badge_id SET TAGS ('pii' = 'pseudonymous_id');

-- Column mask: only privacy-approved group sees the raw badge id
CREATE OR REPLACE FUNCTION buildings.security.mask_badge(badge_id STRING)
  RETURN CASE WHEN is_account_group_member('privacy-approved') THEN badge_id ELSE '***' END;
ALTER TABLE buildings.silver.badge_events ALTER COLUMN badge_id SET MASK buildings.security.mask_badge;

-- Row filter: country managers only see their own country's sites
CREATE OR REPLACE FUNCTION buildings.security.country_filter(country STRING)
  RETURN is_account_group_member('global-analysts')
      OR is_account_group_member(concat('country-', lower(country)));
ALTER TABLE buildings.gold.energy_daily SET ROW FILTER buildings.security.country_filter ON (country);

-- Lineage: what reads from silver.readings? (system tables must be enabled)
SELECT DISTINCT target_table_full_name, entity_type
FROM system.access.table_lineage
WHERE source_table_full_name = 'buildings.silver.readings'
  AND event_date >= current_date() - INTERVAL 30 DAYS;`,
        },
      ],
      output: `Analysts can browse and query \`buildings.gold\` but not silver or bronze. Querying \`badge_events\` returns \`***\` for badge IDs unless you are in \`privacy-approved\`. A Swedish country manager querying \`energy_daily\` automatically sees only rows where \`country = 'SE'\` (assuming a group \`country-se\`). The lineage query lists every table, job or notebook that read from \`silver.readings\` in the last 30 days — exactly what you need before changing or deleting it. Tags make PII discoverable via search and policy.`,
      questions: [
        { q: 'What is Unity Catalog?', a: 'Databricks\' unified governance layer: a three-level namespace (catalog.schema.object) for tables, views, volumes, functions and models, with centralised access control, row filters/column masks, tags, auditing, lineage and discovery across workspaces.' },
        { q: 'What is data lineage and why does it matter?', a: 'The record of where data comes from and how it flows and transforms to downstream tables and reports. It enables impact analysis before changes, root-cause analysis of wrong numbers, trust, and compliance (e.g. finding all copies of personal data).' },
        { q: 'How would you restrict data by site or country?', a: 'Row filters (or views/ABAC policies) that check group membership against the row\'s country/site; grants to groups, not users; column masks for sensitive fields.' },
        { q: 'What metadata would you require for a gold table?', a: 'Description, grain, owner, refresh schedule/freshness SLA, column descriptions with units, classification tags, quality checks, and lineage (automatic).' },
      ],
      spoken: `"Governance means we know what data we have, what it means, who owns it, how sensitive it is, where it came from and who can use it. On Databricks that's Unity Catalog: catalog.schema.table namespaces, grants to groups with least privilege, tags to classify PII, row filters so a country manager only sees their sites, column masks for things like badge IDs, and automatic lineage and audit logs in system tables. But tools are only enforcement — each domain like energy or workplace needs data owners and agreed KPI definitions, otherwise the catalog is just a well-organised mess."`,
      mistakes: [
        'Granting permissions to individual users — unmanageable; use groups from the identity provider.',
        'Treating governance as a tool purchase without assigning owners and stewards.',
        'Forgetting that a view or extract copies sensitive data beyond the original controls; lineage helps find them.',
        'Follow-up trap: "Is a column mask enough for GDPR?" No — it controls access, but you still need lawful basis, minimisation, retention and erasure processes.',
      ],
      takeaway: 'Governance = catalog + metadata + lineage + ownership + classification + access control; Unity Catalog enforces it, people and definitions make it real.',
    },
    {
      id: 'gdpr-for-engineers',
      title: 'GDPR Essentials for Data Engineers',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Personal data needs a lawful basis, minimisation, purpose limitation, retention limits and security — and in a lakehouse, erasure must reach bronze, time travel and every copy.',
      what: `**GDPR** (General Data Protection Regulation) is the EU law on **personal data** = any information about an **identified or identifiable** person. In buildings this includes: badge swipes, Wi-Fi device connections, desk/room bookings with names, work orders with the requester's name, camera images, and even **occupancy sensor data** if it can be linked to one person (a single-person office!).

What engineers must know:
- **Lawful basis** — every processing needs one of six bases (consent, contract, legal obligation, vital interests, public task, **legitimate interests**). Workplace analytics usually relies on legitimate interests, decided with legal/privacy — not by engineers alone. Employee consent is rarely valid because of the power imbalance.
- **Purpose limitation** — data collected for building security can't simply be reused for performance monitoring.
- **Data minimisation** — collect only what you need. Occupancy KPIs need **counts**, not identities.
- **Storage limitation / retention** — keep personal data only as long as needed; automate deletion.
- **Rights of individuals** — access, rectification, **erasure** ("right to be forgotten"), objection, portability.
- **Security** — access control, encryption, logging; report breaches (within 72 hours to the authority).
- **Privacy by design and default**, and a **DPIA** (Data Protection Impact Assessment) for high-risk processing like workplace monitoring.

**Pseudonymisation vs anonymisation:**
- **Pseudonymised** data = identifiers replaced (e.g. badge ID → keyed hash), but re-identification is possible with extra information (the key or mapping). **It is still personal data** under GDPR — but it reduces risk.
- **Anonymised** data = individuals can no longer be identified by any reasonably likely means. **Not personal data** any more → GDPR no longer applies. Aggregated counts per floor per hour (with minimum group sizes) can be anonymous; a hashed badge ID is not.

#### Deeper version
- **Erasure in a lakehouse** is harder than in MongoDB:
  1. Find every location (lineage + PII tags): bronze raw files, silver, gold, feature tables, exports, ML training sets.
  2. \`DELETE\` (or MERGE) the rows in each Delta table.
  3. Old Parquet files still exist for **time travel** → run \`VACUUM\` after the retention window so files are physically removed; with **deletion vectors** run \`REORG TABLE ... APPLY (PURGE)\` first so rows are rewritten out of files. Delta Change Data Feed files also contain the data until cleaned up.
  4. Raw files in landing/bronze volumes must be rewritten or deleted too; streaming checkpoints and logs may hold samples.
  5. Record that the erasure was done (without storing the personal data again).
- **Design to make erasure cheap**: keep identities in **one small mapping table** (badge_id ↔ pseudonym) and pseudonymise everything else. Deleting the mapping row (crypto-shredding with per-person keys is the stronger version) makes the remaining data unlinkable. Note: if the pseudonym can still be re-linked from other data, it is still personal data.
- **Pseudonymise with a keyed hash (HMAC) and a secret key** in a vault — a plain SHA-256 of a badge number can be reversed by hashing all possible badge numbers.
- **k-anonymity / minimum group size**: don't publish occupancy for groups smaller than, e.g., 5 people.
- **Retention automation**: scheduled DELETE + VACUUM jobs per table based on a \`retention_days\` tag.
- **Data residency and transfers**: personal data leaving the EU/EEA needs legal safeguards — matters when choosing cloud regions and when Indian teams access EU data (access from outside the EU can count as a transfer). Raise it, don't decide it alone.
- India's **DPDP Act 2023** is a separate law with similar ideas — mention if asked about Indian data.`,
      why: `IKEA operates mainly in Europe, the platform handles occupancy and workplace data about co-workers, and the JD lists GDPR explicitly. Engineers implement minimisation, pseudonymisation, retention and erasure — and a lakehouse with time travel and raw layers needs deliberate design to make "delete this person" actually true.`,
      analogy: `Pseudonymisation is replacing names in a diary with code names while keeping the codebook in a safe — anyone with the codebook can still find out who is who. Anonymisation is turning the diary into "12 people visited on Tuesday" — there is no codebook to steal.`,
      code: [
        {
          title: 'Pseudonymise with a keyed hash; anonymise by aggregation (plain Python)',
          lang: 'python',
          code: `import hmac, hashlib
from collections import Counter

SECRET_KEY = b"load-me-from-key-vault"   # never hard-code in real code

def pseudonymise(badge_id: str) -> str:
    # Keyed hash: stable (same input -> same output) but not reversible without the key.
    return hmac.new(SECRET_KEY, badge_id.encode(), hashlib.sha256).hexdigest()[:16]

swipes = [("B-10442", "SE-ALM", "F3", "08:55"), ("B-20981", "SE-ALM", "F3", "09:02"),
          ("B-10442", "SE-ALM", "F3", "13:10"), ("B-33310", "SE-ALM", "F4", "09:15")]

# Pseudonymised event table: STILL personal data (re-identifiable with the key/mapping)
pseudo = [(pseudonymise(b), site, floor, t) for b, site, floor, t in swipes]
print(pseudo[0])

# Anonymised aggregate: unique people per floor, suppress small groups (k = 2 here)
K = 2
people_per_floor = Counter()
for floor in {f for _, _, f, _ in swipes}:
    people_per_floor[floor] = len({b for b, _, f, _ in swipes if f == floor})
for floor, n in sorted(people_per_floor.items()):
    print(floor, n if n >= K else f"<{K} (suppressed)")

# Why plain hashing is NOT enough: badge numbers are guessable, so brute force works
target = hashlib.sha256(b"B-10442").hexdigest()
found = next(f"B-{i:05d}" for i in range(100000) if hashlib.sha256(f"B-{i:05d}".encode()).hexdigest() == target)
print("unsalted hash reversed by brute force:", found)`,
        },
        {
          title: 'Right to erasure in a Delta lakehouse (Databricks SQL)',
          lang: 'sql',
          code: `-- 0) Find where the person's data lives: PII tags + lineage (see governance topic)
-- 1) Delete from every table that holds the pseudonym / identifier
DELETE FROM buildings.silver.badge_events   WHERE person_pseudo_id = 'a1b2c3d4e5f60718';
DELETE FROM buildings.silver.desk_bookings  WHERE person_pseudo_id = 'a1b2c3d4e5f60718';
DELETE FROM buildings.security.person_map   WHERE person_pseudo_id = 'a1b2c3d4e5f60718'; -- breaks the link

-- 2) If deletion vectors are enabled, rewrite files so deleted rows are physically gone
REORG TABLE buildings.silver.badge_events APPLY (PURGE);

-- 3) Remove old file versions still reachable by time travel (after the retention window)
VACUUM buildings.silver.badge_events;        -- default retention 7 days
VACUUM buildings.silver.desk_bookings;

-- 4) Bronze raw files (JSON/CSV in volumes) must be rewritten or deleted as well,
--    and exports/feature tables found via lineage handled the same way.

-- 5) Automate retention for everything else, e.g. keep badge events 90 days
DELETE FROM buildings.silver.badge_events WHERE event_ts < current_timestamp() - INTERVAL 90 DAYS;`,
        },
      ],
      output: `The Python demo prints a 16-character pseudonym (stable for the same badge), then \`F3 2\` and \`F4 <2 (suppressed)\` — floor 4 had only one person, so publishing "1" would identify them. Finally it shows that an **unsalted** SHA-256 of a badge number is reversed in a fraction of a second (\`B-10442\`) by trying all 100,000 possible numbers — that's why pseudonymisation uses a secret key. The SQL shows that \`DELETE\` alone is not erasure in Delta: rows remain in old files until \`REORG ... PURGE\` (for deletion vectors) and \`VACUUM\` remove them, and bronze/raw copies need handling too.`,
      questions: [
        { q: 'Is pseudonymised data still personal data under GDPR?', a: 'Yes. If re-identification is possible with additional information (a key or mapping table), it remains personal data. It reduces risk and is encouraged, but GDPR still applies. Only truly anonymised data falls outside GDPR.' },
        { q: 'How do you implement the right to erasure in a Delta lakehouse?', a: 'Locate all copies via PII tags and lineage, DELETE the rows in every table (bronze included), purge deletion vectors with REORG, VACUUM to remove old files from time travel, handle raw files, exports and derived datasets, and log completion. Design with a central identity-mapping table so deleting one row unlinks the rest.' },
        { q: 'What is data minimisation in a smart-building context?', a: 'Collect and keep only what the purpose needs: e.g. occupancy counts per space rather than who sat where; drop names from work orders before analytics; aggregate early and suppress small groups.' },
        { q: 'Who decides the lawful basis?', a: 'The controller, typically legal/privacy (DPO) with the business owner. Engineers must know it exists, ask for it, and implement the technical measures (minimisation, retention, access, pseudonymisation).' },
      ],
      spoken: `"As an engineer I need the core GDPR principles in the design: a lawful basis decided with the privacy team, purpose limitation, minimisation — for occupancy we want counts, not identities — retention limits automated as delete jobs, and security. I distinguish pseudonymisation, like an HMAC of the badge ID with a key in Key Vault, which is still personal data, from anonymisation, like aggregated counts with small groups suppressed, which isn't. In a lakehouse, erasure isn't just a DELETE: I find every copy via tags and lineage, delete including bronze, purge deletion vectors, VACUUM away time-travel files, and ideally keep identities in one mapping table so one delete unlinks everything."`,
      mistakes: [
        'Calling a plain hash "anonymised". Hashes of guessable IDs are reversible, and even keyed hashes are only pseudonymised.',
        'Running DELETE and forgetting time travel, bronze raw files, CDF files, exports and ML training sets.',
        'Collecting badge-level data "in case it\'s useful later" — violates minimisation and purpose limitation.',
        'Follow-up trap: "Is room occupancy from a PIR sensor personal data?" Usually not when aggregated over shared spaces, but it can be for single-person offices or when combined with bookings — assess context, apply minimum group sizes.',
      ],
      takeaway: 'Design for privacy: minimise and aggregate early, pseudonymise with keys, automate retention, and make erasure reach every copy — including time travel and raw files.',
    },
    {
      id: 'semantic-layer-kpis',
      title: 'Semantic Layer and Building KPIs',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'A semantic layer defines business metrics (like kWh/m² or utilisation) once, centrally, so every dashboard and tool computes them the same way.',
      what: `A **KPI** (Key Performance Indicator) is a number the business steers by. For a real-estate portfolio:
- **Energy Use Intensity (EUI)** — kWh per m² per year (gross floor area). Compare buildings of different sizes.
- **Energy cost / CO₂e emissions** — kWh × tariff / × emission factor (for ESG/sustainability reporting; emission factors vary by country and year).
- **Occupancy rate / space utilisation** — how much space is actually used: occupied time ÷ available time, or peak people ÷ capacity, within opening hours.
- **Comfort compliance** — % of occupied hours with temperature/CO₂ inside the target band.
- **Maintenance KPIs** — MTTR (mean time to repair), MTBF (mean time between failures), % planned vs reactive work orders, SLA compliance.
- **Data KPIs** — % of meters reporting, data freshness.

A **semantic layer** is a layer between tables and tools where metrics are **defined once** (formula, filters, grain, dimensions you can slice by) and then reused by Power BI, Looker, notebooks, APIs. Without it, "utilisation" is computed five different ways in five dashboards.

#### Deeper version
- Implementations: **Power BI semantic models** (formerly "datasets", measures written in DAX), **Looker LookML**, **dbt Semantic Layer (MetricFlow)**, **Cube**, and on Databricks **Unity Catalog metric views** (YAML-defined metrics queryable with SQL; relatively new — check current status/docs).
- **Ratio metrics must be computed as ratio-of-sums** at query time: utilisation = SUM(occupied_minutes) / SUM(available_minutes), not AVG of per-room utilisation.
- Define the **denominator precisely**: gross vs net floor area, opening hours from the site calendar (local time zone, holidays), capacity from the IWMS.
- **Normalisation** for fair comparison: weather-normalise energy using **degree days** (heating/cooling degree days) — a cold winter shouldn't look like a bad building.
- Version metric definitions in Git, document them in the catalog, and give each an owner. Expose the same definitions through an API/GraphQL for the React front-end so the app and Power BI agree.
- Power BI connection modes: **Import** (fast, copies data, scheduled refresh), **DirectQuery** (live queries on Databricks SQL), and **Direct Lake** in Microsoft Fabric (reads Delta/Parquet in OneLake). Pre-aggregate gold tables to the grain the reports need.`,
      why: `The business outcome of the whole platform is a set of trusted numbers: which stores waste energy, which offices are under-used, where maintenance is reactive. If two dashboards disagree, trust collapses and people return to Excel. A semantic layer plus well-defined KPIs is how you avoid that.`,
      analogy: `A semantic layer is the official recipe book in a restaurant chain. Every kitchen (dashboard) cooks "meatballs" (utilisation) from the same recipe, so they taste the same in Bengaluru and in Älmhult.`,
      code: [
        {
          title: 'KPI definitions as SQL on gold tables (ratio of sums, local hours)',
          lang: 'sql',
          code: `-- Space utilisation during opening hours, per building per week
CREATE OR REPLACE VIEW gold.kpi_space_utilisation_weekly AS
SELECT s.building_id,
       date_trunc('WEEK', o.local_date)                         AS week,
       SUM(o.occupied_minutes)                                   AS occupied_minutes,
       SUM(o.available_minutes)                                  AS available_minutes,
       SUM(o.occupied_minutes) / NULLIF(SUM(o.available_minutes), 0) AS utilisation  -- ratio of sums
FROM gold.fact_space_occupancy_15min o
JOIN gold.dim_space s ON s.space_sk = o.space_sk
WHERE o.is_opening_hours                                         -- from the site calendar, local time
GROUP BY s.building_id, date_trunc('WEEK', o.local_date);

-- Energy Use Intensity (kWh/m2, rolling 12 months) and comfort compliance
CREATE OR REPLACE VIEW gold.kpi_building_scorecard AS
SELECT b.building_id, b.building_name,
       SUM(e.kwh) / MAX(b.gross_area_m2)                          AS eui_kwh_per_m2_12m,
       AVG(CASE WHEN c.temp_c BETWEEN 20 AND 24 AND c.co2_ppm_max <= 1000
                THEN 1.0 ELSE 0.0 END)                            AS comfort_compliance
FROM gold.dim_building b
JOIN gold.energy_daily e
  ON e.building_id = b.building_id AND e.date >= add_months(current_date(), -12)
LEFT JOIN gold.room_comfort_hourly_occupied c
  ON c.building_id = b.building_id AND c.date = e.date
GROUP BY b.building_id, b.building_name;
-- NOTE: the second join multiplies energy rows by comfort rows -> see output for why this is WRONG.`,
        },
        {
          title: 'Why ratio-of-sums matters (plain Python)',
          lang: 'python',
          code: `rooms = [  # (room, occupied_minutes, available_minutes) for one week
    ("Big hall",    1500, 3000),   # 50% used, large share of capacity-time
    ("Focus room",    90,  100),   # 90% used, but tiny
]
avg_of_ratios = sum(o / a for _, o, a in rooms) / len(rooms)
ratio_of_sums = sum(o for _, o, _ in rooms) / sum(a for _, _, a in rooms)
print(f"average of ratios: {avg_of_ratios:.1%}")
print(f"ratio of sums    : {ratio_of_sums:.1%}")`,
        },
      ],
      output: `The Python demo prints \`average of ratios: 70.0%\` vs \`ratio of sums: 51.6%\`. The tiny focus room inflates the naive average; the ratio of sums weights each room by its available time and is the correct portfolio figure. The first SQL view computes utilisation correctly as a ratio of sums within local opening hours. The second view is deliberately a **trap** worth spotting in an interview: joining daily energy to hourly comfort rows on the same date **fans out** the energy rows (each day's kWh is repeated 24 times), inflating EUI. The fix is to aggregate each fact to the building grain in separate CTEs **before** joining — the "fan trap". In a semantic layer, these rules (ratio of sums, aggregate-then-join) are encoded once so dashboard authors can't get them wrong.`,
      questions: [
        { q: 'What is a semantic layer?', a: 'A layer that defines business metrics and dimensions once — formulas, filters, grain, relationships — and serves them consistently to BI tools, notebooks and APIs (e.g. Power BI semantic models, dbt Semantic Layer, Looker, UC metric views).' },
        { q: 'What KPIs would you build for building energy and occupancy?', a: 'Energy use intensity (kWh/m²/year), weather-normalised consumption (degree days), energy cost and CO₂e, peak demand, space utilisation and occupancy rate within opening hours, comfort compliance, and data completeness.' },
        { q: 'Why not average percentages across rooms or buildings?', a: 'Each ratio has a different denominator, so averaging gives small items too much weight. Compute ratios as SUM(numerator)/SUM(denominator) at the level you report.' },
        { q: 'What is the fan trap?', a: 'Joining two facts of different grain (daily energy and hourly comfort) through a shared dimension multiplies rows and inflates sums. Aggregate each fact to a common grain before joining.' },
      ],
      spoken: `"The platform's output is trusted KPIs — energy use intensity in kWh per square metre, weather-normalised with degree days, CO2 for ESG reporting, space utilisation within opening hours, comfort compliance and maintenance KPIs like MTTR. A semantic layer defines each once — formula, grain, filters — so Power BI, notebooks and the React app all agree; that could be a Power BI semantic model, dbt's semantic layer or Unity Catalog metric views. The classic bugs I guard against are averaging ratios instead of ratio-of-sums, wrong denominators like gross versus net area, and fan-out joins between facts of different grain."`,
      mistakes: [
        'Computing KPIs separately in each dashboard — they will disagree within a month.',
        'Averaging percentages across rooms/buildings instead of ratio of sums.',
        'Joining facts of different grain directly (fan trap) and double counting energy.',
        'Follow-up trap: "Why might a building\'s EUI improve while nothing changed?" Mild weather, changed floor area in the IWMS, or a meter offline — which is why you normalise, version reference data and track data completeness.',
      ],
      takeaway: 'Define each KPI once with an exact formula, grain and denominator; compute ratios as ratio-of-sums and never join facts of different grain directly.',
    },
    {
      id: 'cost-performance',
      title: 'Cost and Performance Thinking for Data Platforms',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Most cost comes from compute: read less data, shuffle less, size clusters to the job, use the cheapest latency, pre-aggregate for dashboards, and measure with system tables.',
      what: `In the cloud you pay for **storage** (cheap), **compute** (expensive — clusters, SQL warehouses), and **data transfer/egress** (sometimes surprising). Good data engineers think about cost as a design input, not an afterthought.

Big levers:
- **Read less**: columnar formats, partition/cluster pruning, select only needed columns, filter early.
- **Do less**: incremental processing instead of full recomputes; pre-aggregated gold tables for dashboards instead of scanning raw readings on every click.
- **Right latency**: \`availableNow\` scheduled runs instead of 24/7 streaming where minutes of delay are OK.
- **Right compute**: job clusters (or serverless) for pipelines instead of always-on all-purpose clusters; auto-termination; autoscaling; spot/preemptible workers for fault-tolerant batch; SQL warehouses with auto-stop for BI.
- **Retention tiers**: raw 1-minute data for months, aggregates for years; cheaper storage tiers for old raw files.
- **Measure**: tag jobs/clusters by team and project; query billing data.

#### Deeper version
**Spark performance basics** (what interviewers probe):
- A **shuffle** moves data between machines (needed for joins, groupBy, windows). It is usually the most expensive part. Reduce data before shuffling.
- **Broadcast join**: when one side is small (e.g. a 50 MB device dimension), send it to every executor so the big readings table isn't shuffled (\`broadcast(dim)\`). Spark does it automatically below \`spark.sql.autoBroadcastJoinThreshold\`.
- **Data skew**: one key with far more rows (one chatty gateway) makes one task run for hours. **AQE** (Adaptive Query Execution, on by default in Spark 3.x) can split skewed partitions and coalesce small ones; otherwise **salt** the key.
- **Caching** helps only when the same DataFrame is reused several times; otherwise it wastes memory.
- **Avoid Python UDFs** where built-in functions exist (they move data between the JVM and Python); use pandas UDFs (Arrow-based) if you must.
- **Photon** (Databricks' vectorised C++ engine) speeds up SQL/DataFrame work; it costs more DBUs per hour, so measure end-to-end cost.
- Read the **Spark UI / query profile**: look at stages with big shuffle read/write, spill to disk, skewed task durations, and files pruned vs read.
- **Small files** and **unclustered tables** quietly multiply costs (see partitioning topic). Predictive optimization can run OPTIMIZE/VACUUM for UC managed tables.
- **FinOps**: unit costs (cost per building per month, cost per million readings) make discussions concrete. Budgets and alerts per workspace/tag.
- Know the tradeoff with **time-series databases**: for "last 24 h per device" queries at high concurrency, a TSDB or a small serving table can be cheaper than hitting a big Spark warehouse.`,
      why: `A multi-site IoT platform grows every month: more buildings, more points, more history. Design choices (streaming vs batch, raw vs aggregated dashboards, cluster types) easily make a 10× cost difference. Lead roles are expected to estimate and defend costs.`,
      analogy: `Running a data platform is like running delivery trucks. You save money by not driving empty (read less), loading trucks fully (bigger files, batching), not running engines while parked (auto-termination), using one big truck for long routes and vans for short ones (right-sized compute), and checking the fuel bills per route (cost tagging).`,
      code: [
        {
          title: 'Common Spark optimisations (PySpark)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

readings = spark.read.table("buildings.silver.readings")      # billions of rows
devices  = spark.read.table("buildings.silver.devices")       # ~50k rows: small

# 1) Filter and project EARLY so less data is read and shuffled
recent = (readings
          .where((F.col("ts") >= "2026-03-01") & (F.col("metric") == "energy_kwh"))
          .select("device_id", "ts", "value"))

# 2) Broadcast the small dimension: no shuffle of the big table
enriched = recent.join(F.broadcast(devices.select("device_id", "building_id")), "device_id")

# 3) Aggregate before any further join / write
hourly = (enriched.groupBy("building_id", F.date_trunc("hour", "ts").alias("hour"))
                  .agg(F.sum("value").alias("kwh")))

# 4) Built-in functions instead of Python UDFs
#    BAD:  udf(lambda v: v / 1000)   GOOD: F.col("value") / 1000

# 5) Adaptive Query Execution (default on in Spark 3.x) handles skew and small partitions
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

hourly.explain(mode="formatted")   # look for BroadcastHashJoin and pushed filters
hourly.write.mode("overwrite").saveAsTable("buildings.gold.energy_hourly")`,
        },
        {
          title: 'Where is the money going? (Databricks system tables)',
          lang: 'sql',
          code: `-- DBUs per job over the last 30 days (system tables must be enabled)
SELECT usage_metadata.job_id,
       sku_name,
       SUM(usage_quantity) AS dbus
FROM system.billing.usage
WHERE usage_date >= current_date() - INTERVAL 30 DAYS
  AND usage_metadata.job_id IS NOT NULL
GROUP BY usage_metadata.job_id, sku_name
ORDER BY dbus DESC
LIMIT 20;
-- Join with system.billing.list_prices for an approximate cost, and use custom tags
-- (custom_tags['project'] = 'building-energy') to report cost per project or per site.`,
        },
      ],
      output: `The PySpark plan should show a **BroadcastHashJoin** (no shuffle of readings), filters pushed into the scan (only March energy rows read), and one shuffle for the hourly aggregation. The billing query lists the 20 jobs that consumed the most DBUs (Databricks Units — the billing unit for compute) in the last month — usually a handful of jobs dominate, and that's where optimisation effort pays off. Column names in system tables can change between releases; check the current schema.`,
      questions: [
        { q: 'How would you reduce the cost of a Databricks pipeline?', a: 'Measure first (system.billing, query profiles). Then: incremental instead of full recompute, scheduled availableNow instead of 24/7 streaming, job/serverless compute with auto-termination, right-sized/autoscaling clusters, spot workers for batch, pruning-friendly layout (clustering, compaction), pre-aggregated gold tables for BI, and retention tiers.' },
        { q: 'What is a shuffle and why is it expensive?', a: 'Redistributing data across executors by key (for joins, aggregations, windows). It involves serialisation, disk and network I/O, and is often the slowest stage. Reduce data before shuffles and use broadcast joins for small tables.' },
        { q: 'How do you handle data skew?', a: 'Detect it in the Spark UI (one task much longer). Enable AQE skew join handling, salt hot keys, pre-aggregate, or process the hot key separately.' },
        { q: 'When is a broadcast join appropriate?', a: 'When one side is small enough to fit in each executor\'s memory (tens to a few hundred MB), like device or building dimensions joined to readings.' },
      ],
      spoken: `"I treat cost as a design input. The biggest lever is compute, so I read less — columnar, clustered tables, filters and column selection early — and do less — incremental processing and pre-aggregated gold tables so dashboards don't scan raw readings. I choose the cheapest acceptable latency, like availableNow runs instead of always-on streams, use job or serverless compute with auto-termination, and spot workers for batch. In Spark I watch shuffles, broadcast small dimensions, avoid Python UDFs and let AQE handle skew. And I measure: tag everything and use the billing system tables to find the few jobs that dominate cost."`,
      mistakes: [
        'Optimising without measuring — usually 10% of jobs cause 80% of the bill.',
        'Power BI DirectQuery dashboards scanning raw sensor tables on every visual — pre-aggregate.',
        'Leaving interactive clusters running overnight, or 24/7 streams for data viewed once a day.',
        'Follow-up trap: "Is Photon always cheaper?" No — it costs more per hour; it is cheaper only if the speed-up outweighs the higher rate. Benchmark the real workload.',
      ],
      takeaway: 'Read less, do less, pick the cheapest latency, right-size compute, avoid unnecessary shuffles — and measure cost per job and per building.',
    },
  ],
  rapidFire: [
    // __RAPID__
  ],
  rapidFire: [
    // __RAPID__
  ],
};
