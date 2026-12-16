// Apache Spark & PySpark — topics ordered basic -> intermediate -> advanced.
// See CONTENT_GUIDE.md for the topic format. Code targets Spark 3.5 (PySpark) and Databricks.

export default {
  id: 'spark',
  title: 'Apache Spark & PySpark',
  icon: '⚡',
  section: 'ikea',
  description: 'Process sensor, meter and BMS data that is too big for one machine. From "why Spark?" to joins, windows, time-series, streaming from Kafka, tuning and testing — all in PySpark.',
  definitionTitle: 'What is Apache Spark?',
  definition: `**Apache Spark** is an open-source engine for processing **big data** on **many machines at once**. You write code that looks like working with one table (filter, group, join), and Spark splits the work into small pieces and runs them in parallel on a **cluster** (a group of computers).

**PySpark** is the Python API for Spark. You write Python; the heavy work runs inside Spark's engine on the JVM (Java Virtual Machine). **Databricks** is a cloud platform built by Spark's creators that runs Spark for you, plus Delta Lake, notebooks, jobs and governance.

For a MERN developer: think of a Spark **DataFrame** as "an array of objects (rows) with a fixed shape, but split across 50 machines". Instead of \`array.filter().map()\` in one Node process, Spark runs \`df.filter().select()\` on every machine at the same time.

**One-line answer:** "Spark is a distributed data-processing engine: I describe transformations on DataFrames in Python or SQL, Spark's optimizer turns them into a plan, and executors on a cluster run that plan in parallel over partitions of the data — for batch and for streaming."`,
  topics: [
    {
      id: 'why-distributed-processing',
      title: 'Why Spark? When One Machine (or pandas) Is Not Enough',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Spark splits huge data across many machines and processes the pieces in parallel; use it when data or compute outgrows one machine.',
      what: `**Distributed processing** means splitting a big job into many small pieces and running them on **many computers at the same time**, then combining the results.

**pandas** (Python's popular table library) works on **one machine**, and the whole table must fit in that machine's **RAM** (memory). That is fine for 2 GB. It is not fine for 3 years of readings from 40,000 sensors across 400 IKEA buildings, which can be several **terabytes**.

**Spark** solves this. You write code that looks like pandas or SQL. Spark:
1. Splits the data into **partitions** (chunks, e.g. 128 MB each).
2. Sends each chunk to a worker machine.
3. Runs your logic on all chunks **in parallel**.
4. Combines the results.

It also **recovers from failure**: if a machine dies, Spark re-computes only the lost chunks.

#### Deeper version
Two things push you to a cluster: **data volume** (does not fit in memory or even on one disk) and **compute time** (one machine would take 10 hours; 50 machines take 12 minutes). Spark scales **horizontally** (add more machines) instead of **vertically** (buy a bigger machine).

Spark came after **Hadoop MapReduce**, which wrote every intermediate step to disk. Spark keeps intermediate data in memory where possible and optimises the whole pipeline as one plan, so it is often 10-100x faster for multi-step jobs.

Honest trade-off: Spark has **overhead** (starting a cluster, scheduling tasks, moving data over the network). For data that fits comfortably on one machine (say, under ~10-20 GB), pandas, **Polars** or **DuckDB** are often faster and simpler. A good engineer says "I use Spark when the data or the team's platform (Databricks) needs it, not for every CSV."`,
      why: `In this role, data comes from BMS (Building Management Systems), energy meters and occupancy sensors in hundreds of buildings, every few seconds, for years. That is billions of rows. You need to clean it, join it with building metadata from Planon (the IWMS), aggregate it into energy and occupancy KPIs, and do it every day (batch) or continuously (streaming). One machine cannot keep up; Spark on Databricks can, and the same code works for 1 GB in a test and 10 TB in production.`,
      analogy: `Counting all the votes in a country. One person counting every ballot would take years (pandas on one laptop). Instead, every polling station counts its own ballots at the same time (executors on partitions), sends a small total to the district office, and the district adds up the totals (the shuffle and the final aggregate). If one station's counter falls ill, only that station recounts (fault tolerance).`,
      code: [
        {
          title: 'Same question in pandas vs PySpark',
          lang: 'python',
          code: `# pandas: one machine, whole file must fit in RAM
import pandas as pd
pdf = pd.read_csv("readings.csv")
daily = pdf.groupby(["building_id", "metric"])["value"].mean()

# PySpark: same idea, runs on a cluster over many files
from pyspark.sql import SparkSession
import pyspark.sql.functions as F

spark = SparkSession.builder.appName("energy").getOrCreate()
df = spark.read.parquet("s3://iot-lake/readings/")      # terabytes, thousands of files
daily = (df.groupBy("building_id", "metric")
           .agg(F.avg("value").alias("avg_value")))
daily.write.mode("overwrite").parquet("s3://iot-lake/gold/daily_avg/")`,
        },
        {
          title: 'Back-of-envelope sizing (plain Python, runnable)',
          lang: 'python',
          code: `sites, sensors_per_site = 400, 100
readings_per_day = 24 * 60 * 60 // 15      # one reading every 15 seconds
bytes_per_row = 60
rows_per_year = sites * sensors_per_site * readings_per_day * 365
print(f"{rows_per_year:,} rows/year")
print(f"~{rows_per_year * bytes_per_row / 1e12:.1f} TB/year uncompressed")`,
        },
      ],
      output: `The pandas and PySpark code ask the same question: average value per building and metric. pandas loads everything into one process. PySpark only builds a plan until \`write\` runs; then each executor reads its own files, computes partial averages, and Spark combines them.

The sizing script prints:

\`\`\`text
84,096,000,000 rows/year
~5.0 TB/year uncompressed
\`\`\`

About 84 billion rows and 5 TB a year for just 400 sites x 100 sensors at one reading every 15 seconds. Keep several years of history and a single machine is clearly not enough.`,
      questions: [
        {
          q: 'When would you NOT use Spark?',
          a: 'When the data fits easily on one machine (a few GB) and there is no platform reason to use it. pandas, Polars or DuckDB will be faster to write and to run, with no cluster overhead.',
        },
        {
          q: 'Why is Spark faster than Hadoop MapReduce?',
          a: 'MapReduce writes intermediate results to disk between every step. Spark keeps data in memory where it can, pipelines many steps into one stage, and optimises the whole query plan before running it.',
        },
        {
          q: 'What does "horizontal scaling" mean for Spark?',
          a: 'Adding more worker machines (executors) instead of a bigger single machine. Spark splits data into partitions so more machines means more partitions processed at the same time.',
        },
        {
          q: 'How does Spark handle a machine failing mid-job?',
          a: 'Every DataFrame knows its lineage (the steps used to build it). If an executor dies, Spark re-runs only the tasks for the lost partitions on another executor.',
        },
      ],
      spoken: `"Spark is for when the data or the computation is too big for one machine. It splits the data into partitions, sends them to executors on a cluster and processes them in parallel, and if a machine dies it recomputes just the lost pieces from lineage. For building and sensor data — thousands of devices reporting every few seconds for years — that's billions of rows, so Spark on Databricks makes sense. But I don't reach for it by default: if the data is a few gigabytes, pandas or DuckDB on one machine is simpler and often faster."`,
      mistakes: [
        'Saying "Spark is always faster than pandas". For small data, Spark\'s scheduling and network overhead makes it slower.',
        'Thinking Spark is a database. It is a compute engine; data lives in files (Parquet, Delta) in cloud storage or in other systems.',
        'Converting a huge Spark DataFrame to pandas with `toPandas()` — that pulls everything into the driver\'s memory and crashes it.',
        'Follow-up trap: "Is Spark only for batch?" No. Structured Streaming uses the same DataFrame API for continuous data such as Kafka sensor streams.',
      ],
      takeaway: 'Spark = split the data, process the pieces in parallel on many machines, recover lost pieces from lineage — use it when one machine is not enough.',
    },
    {
      id: 'spark-architecture',
      title: 'Spark Architecture: Driver, Executors, Cluster Manager',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'The driver plans the work, the cluster manager hands out machines, and executors run tasks on partitions using their cores.',
      what: `A Spark application has three main parts:

- **Driver** — the "boss" process. It runs your Python program (\`main\`), builds the plan, splits it into tasks and tracks progress. On Databricks, the driver is the notebook's machine.
- **Executors** — "worker" processes on other machines. They run the tasks and hold data (cached data, shuffle files). Each executor has some **cores** (CPU slots) and **memory**.
- **Cluster manager** — gives the driver machines/executors. Examples: **YARN** (Hadoop), **Kubernetes**, Spark **Standalone**, or Databricks' own manager.

A **task** is the smallest unit of work: "run this step on **one partition**". One core runs one task at a time. So an app with 10 executors x 4 cores can run **40 tasks at once**.

#### Deeper version
Flow of a job:
1. Your code creates a \`SparkSession\`; the driver asks the cluster manager for executors.
2. You call an **action** (e.g. \`write\`, \`count\`). The driver turns the logical plan into a physical plan, then into a **DAG** of **stages**, each stage into **tasks** (one per partition).
3. The **DAG scheduler** submits stages; the **task scheduler** sends tasks to executors, preferring ones where the data already is (**data locality**).
4. Executors run tasks, write shuffle output to local disk, and report back.

**PySpark detail:** your Python code runs on the driver and talks to the JVM through **Py4J**. DataFrame operations run fully inside the JVM (fast). Python UDFs need Python worker processes on executors and send rows back and forth (slow).

**Deploy modes:** in **client** mode the driver runs where you submitted (e.g. your laptop / an edge node); in **cluster** mode the driver runs inside the cluster. **Local mode** (\`local[*]\`) runs driver and executors in one process — used for tests.

Spark 3.4+ also has **Spark Connect**: a thin client talks to a remote Spark server over gRPC. Databricks serverless and shared clusters use it, which is why low-level APIs like \`sparkContext\` and RDDs are restricted there.`,
      why: `Interviewers ask this to check that you understand **where code runs**. Many real bugs come from not knowing it: calling \`collect()\` pulls all data to the driver and crashes it; a variable updated inside a function on executors does not change on the driver; a Python UDF runs on executors, so its libraries must be installed there too.`,
      analogy: `A restaurant kitchen. The **head chef (driver)** reads the order, plans the dishes and gives instructions. The **restaurant manager (cluster manager)** decides how many cooks are on shift. Each **cook (executor)** has a few **burners (cores)** and cooks one pan (task) per burner. The ingredients are split into portions (partitions). The head chef never cooks — if you make the head chef carry every plate (\`collect()\`), they drop everything.`,
      code: [
        {
          title: 'Sizing a session and seeing the parallelism',
          lang: 'python',
          code: `from pyspark.sql import SparkSession

spark = (SparkSession.builder
         .appName("bms-ingest")
         # On a real cluster these are usually set by the platform (Databricks cluster config)
         .config("spark.executor.instances", "10")
         .config("spark.executor.cores", "4")       # 4 tasks at once per executor
         .config("spark.executor.memory", "16g")
         .getOrCreate())

df = spark.read.parquet("/lake/bronze/readings/")
print(df.rdd.getNumPartitions())          # how many tasks the first stage will have
print(spark.sparkContext.defaultParallelism)  # total cores available (classic clusters)`,
        },
        {
          title: 'Where does this code run?',
          lang: 'python',
          code: `import pyspark.sql.functions as F

threshold = 30.0                           # driver: plain Python variable

hot = (df.filter(F.col("metric") == "temp_c")
         .filter(F.col("value") > threshold))  # executors: run on every partition

n = hot.count()                            # action: executors count, driver gets one number
print(f"{n} hot readings")                 # driver

rows = hot.limit(5).collect()              # driver receives 5 Row objects (small = safe)`,
        },
      ],
      output: `With 10 executors x 4 cores, Spark can run 40 tasks at the same time. If the Parquet folder produces 400 partitions, the first stage has 400 tasks and runs in about 10 "waves" of 40.

In the second example, \`threshold\` lives on the driver and is sent to executors inside the plan. The filters run on executors in parallel. \`count()\` returns one number to the driver. \`limit(5).collect()\` safely brings just 5 rows to the driver.`,
      questions: [
        {
          q: 'What is the role of the driver?',
          a: 'It runs the main program, creates the SparkSession, builds and optimises the plan, splits it into stages and tasks, schedules tasks on executors and collects results of actions.',
        },
        {
          q: 'What is an executor?',
          a: 'A JVM process on a worker node that runs tasks and stores cached and shuffle data. It has a fixed number of cores (parallel task slots) and a fixed amount of memory.',
        },
        {
          q: 'How many tasks can run in parallel?',
          a: 'Number of executors x cores per executor (assuming `spark.task.cpus = 1`). 10 executors with 4 cores = 40 concurrent tasks.',
        },
        {
          q: 'Client mode vs cluster mode?',
          a: 'In client mode the driver runs on the machine that submitted the job; in cluster mode it runs inside the cluster. Cluster mode is used for production jobs so the driver does not depend on your laptop or edge node.',
        },
        {
          q: 'What happens if the driver dies?',
          a: 'The whole application fails — the driver holds the plan and the state. If an executor dies, only its tasks are retried elsewhere.',
        },
      ],
      spoken: `"A Spark app has a driver, executors and a cluster manager. The driver runs my program, turns my DataFrame code into an optimised plan, splits it into stages and tasks, and schedules those tasks. The cluster manager — YARN, Kubernetes or Databricks — gives it executors. Executors are JVM processes on worker nodes; each has some cores and memory, and each core runs one task on one partition at a time. So parallelism is executors times cores. The practical part is knowing where code runs: transformations run on executors, but collect brings data to the driver, which is why collecting a big table crashes the driver."`,
      mistakes: [
        'Confusing a node (a machine) with an executor (a process). One node can host several executors.',
        'Believing the driver processes the data. It only plans and coordinates — unless you `collect()` or `toPandas()`.',
        'Giving executors huge numbers of cores (e.g. 32). Very fat executors often suffer from GC pauses and I/O contention; 4-5 cores per executor is a common starting point.',
        'Follow-up trap: "Does a Python variable you change inside a UDF update on the driver?" No. Each executor gets its own copy; use an accumulator (rarely) or return the data in the DataFrame.',
      ],
      takeaway: 'Driver plans, cluster manager allocates, executors run one task per core per partition — parallelism = executors x cores.',
    },
    {
      id: 'jobs-stages-tasks-dag',
      title: 'Jobs, Stages, Tasks and the DAG',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Each action starts a job; shuffles cut the job into stages; each stage runs one task per partition; the DAG is the graph of these steps.',
      what: `Four words you will see in the **Spark UI** (the web page that shows what Spark is doing):

- **Job** — created by one **action** (\`count\`, \`write\`, \`collect\`, \`show\`). One action = usually one job (sometimes more).
- **Stage** — a part of the job that can run **without moving data between machines**. Every **shuffle** (data moving across the network, e.g. for \`groupBy\` or \`join\`) starts a new stage.
- **Task** — one stage applied to **one partition**. 200 partitions = 200 tasks in that stage.
- **DAG** (Directed Acyclic Graph) — the graph of steps from input to output. "Directed" = arrows go one way; "acyclic" = no loops.

#### Deeper version
Inside a stage, Spark **pipelines** narrow operations: read → filter → withColumn → select all happen row by row in one pass over the partition, without writing anything in between. With **whole-stage code generation**, Spark even compiles that chain into one Java function.

At a stage boundary (a **wide** transformation), the earlier stage writes **shuffle files** to local disk, split by the target partition. The next stage's tasks fetch their piece from every map task. That is why stage boundaries are the expensive points.

If a task fails, Spark retries it (default 4 attempts, \`spark.task.maxFailures\`). If shuffle files are lost (executor died), Spark re-runs the earlier stage's tasks to rebuild them — this is **lineage-based recovery**.

In the Spark UI: the **Jobs** tab lists jobs; click one to see its stages and the DAG visualisation; the **Stages** tab shows task-level metrics (duration, shuffle read/write, spill, GC). The **SQL / DataFrame** tab shows the query plan with row counts per operator — the most useful tab for tuning.`,
      why: `When a job is slow, you debug it stage by stage: which stage is slow, how many tasks it has, and whether one task takes 50x longer than the others (skew). You cannot read the Spark UI without these four words, and interviewers often ask "how many stages will this code create?"`,
      analogy: `Moving house. The **job** is "move everything to the new flat". **Stage 1**: every room packs its own boxes (no need to talk to other rooms). Then the boxes must be **sorted by destination room** (the shuffle). **Stage 2**: each new room unpacks only its boxes. Each person packing one room is a **task**. The plan on the whiteboard showing these steps and arrows is the **DAG**.`,
      code: [
        {
          title: 'Count the jobs and stages',
          lang: 'python',
          code: `import pyspark.sql.functions as F

df = spark.read.parquet("/lake/silver/readings/")    # may trigger a small job to list files

per_building = (df
    .filter(F.col("metric") == "kwh")                 # narrow  (stage 1)
    .withColumn("day", F.to_date("ts"))               # narrow  (stage 1)
    .groupBy("building_id", "day")                    # WIDE -> shuffle -> stage 2
    .agg(F.sum("value").alias("kwh")))

per_building.write.mode("overwrite").parquet("/lake/gold/daily_kwh/")  # action -> job`,
        },
        {
          title: 'See the stages in the plan',
          lang: 'python',
          code: `per_building.explain()
# Look for "Exchange hashpartitioning(building_id, day, 200)"
# Every Exchange = a shuffle = a stage boundary.`,
        },
      ],
      output: `Nothing runs until \`write\`. Then one job starts with (at least) two stages:

- **Stage 1:** one task per input partition; each reads, filters, adds \`day\`, and does a **partial sum** per (building, day), then writes shuffle files.
- **Stage 2:** tasks read the shuffled data so all rows for one (building, day) are together, finish the sum and write the output.

With AQE on (default in Spark 3.2+), the number of stage-2 tasks may be fewer than 200 because Spark merges small shuffle partitions at runtime. \`explain()\` shows one \`Exchange\` — one shuffle.`,
      questions: [
        {
          q: 'What creates a new stage?',
          a: 'A shuffle (a wide dependency), such as `groupBy`, `join` (non-broadcast), `distinct`, `repartition` or `orderBy`. Narrow steps are pipelined in the same stage.',
        },
        {
          q: 'What is the relationship between partitions and tasks?',
          a: 'One task per partition per stage. A stage reading 300 partitions runs 300 tasks.',
        },
        {
          q: 'What triggers a job?',
          a: 'An action: `count`, `collect`, `show`, `take`, `write`, `foreach`, `toPandas`. Some operations like schema inference on read or `orderBy` sampling can also start small jobs.',
        },
        {
          q: 'What is a DAG and why does Spark use one?',
          a: 'A directed acyclic graph of operations. Seeing the whole graph lets Spark pipeline narrow steps, place stage boundaries only at shuffles, and recompute lost partitions from lineage.',
        },
      ],
      spoken: `"An action like write or count starts a job. Spark builds a DAG of the operations and cuts it into stages at every shuffle — every place where data has to move between machines, like a groupBy or a join. Inside a stage, narrow steps like filter and withColumn are pipelined in one pass. Each stage runs one task per partition. When I tune a job, I open the Spark UI, find the slowest stage, and look at its tasks: are there too few, too many, or is one task much slower than the rest, which means skew."`,
      mistakes: [
        'Thinking each transformation is a separate stage. Narrow transformations are fused into one stage.',
        'Thinking `show()` processes the whole dataset. It runs a job that only computes enough partitions to get 20 rows (unless a shuffle forces more work first).',
        'Ignoring "skipped stages" in the UI — those are stages whose shuffle output was reused, not errors.',
        'Follow-up trap: "Why do I see 2 jobs for one `spark.read.csv(..., inferSchema=True)`?" Inferring the schema needs an extra pass over the data, which is its own job.',
      ],
      takeaway: 'Action → job; shuffle → new stage; partition → task; DAG = the whole graph. Debug slow jobs stage by stage.',
    },
    {
      id: 'sparksession',
      title: 'SparkSession: The Entry Point',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'SparkSession is the single object you use to read data, run SQL, create DataFrames and set config.',
      what: `**SparkSession** is the "front door" to Spark. Through it you:
- read data: \`spark.read.parquet(...)\`
- run SQL: \`spark.sql("SELECT ...")\`
- create DataFrames from Python data: \`spark.createDataFrame(...)\`
- set and read configuration: \`spark.conf.set(...)\`
- access the catalog (tables, views): \`spark.catalog\`

You create it with the **builder** pattern and \`getOrCreate()\`. On **Databricks** and in the \`pyspark\` shell, a session named \`spark\` already exists — do not create another.

#### Deeper version
Before Spark 2.0 you juggled \`SparkContext\` (core RDD engine), \`SQLContext\` and \`HiveContext\`. \`SparkSession\` unified them; \`spark.sparkContext\` is still there underneath for RDD work.

\`getOrCreate()\` returns the existing session if there is one, which is why configs passed to the builder after the session exists may be ignored for **static** settings (like executor memory). **Runtime** SQL settings like \`spark.sql.shuffle.partitions\` can be changed any time with \`spark.conf.set\`.

\`spark.newSession()\` gives a session with its own temp views and SQL config but shares the same SparkContext (cluster resources).

For local tests: \`SparkSession.builder.master("local[2]")\` runs Spark inside one process with 2 threads. In a standalone script, call \`spark.stop()\` at the end; on Databricks, never stop the shared session.`,
      why: `Every PySpark program starts here, and interviewers check you know that one app has one SparkSession, which settings can be changed at runtime, and how to build a small local session for unit tests.`,
      analogy: `SparkSession is like the reception desk of an office building. You go there to get a visitor pass (config), ask for a meeting room (read data), or ask a question (SQL). Behind the desk is the whole building (SparkContext and the cluster), but you only talk to reception.`,
      code: [
        {
          title: 'Create (or reuse) a session',
          lang: 'python',
          code: `from pyspark.sql import SparkSession

spark = (SparkSession.builder
         .appName("occupancy-daily")
         .config("spark.sql.session.timeZone", "UTC")   # store/compute in UTC
         .getOrCreate())

spark.conf.set("spark.sql.shuffle.partitions", "64")   # runtime SQL config
print(spark.version)                                    # e.g. 3.5.x`,
        },
        {
          title: 'Small DataFrame for experiments and tests',
          lang: 'python',
          code: `from datetime import datetime

rows = [
    ("STO-01", "B1", "dev-1", "temp_c", 21.5, datetime(2024, 3, 1, 8, 0)),
    ("STO-01", "B1", "dev-2", "co2_ppm", 640.0, datetime(2024, 3, 1, 8, 0)),
]
cols = ["site_id", "building_id", "device_id", "metric", "value", "ts"]
df = spark.createDataFrame(rows, cols)
df.printSchema()
df.show()

spark.sql("SELECT current_timezone()").show()`,
        },
      ],
      output: `The first block returns the existing session if one is running (always true on Databricks) and sets the shuffle partition count to 64 for this session.

\`printSchema()\` shows inferred types: \`site_id: string\`, \`value: double\`, \`ts: timestamp\`. \`show()\` prints the two rows as a text table. \`current_timezone()\` prints \`UTC\` because we set the session time zone.`,
      questions: [
        {
          q: 'SparkSession vs SparkContext?',
          a: 'SparkContext is the older low-level entry point for RDDs and cluster connection. SparkSession (Spark 2.0+) wraps it and adds DataFrames, SQL and the catalog. You get the context with `spark.sparkContext`.',
        },
        {
          q: 'Why does `getOrCreate()` sometimes ignore my config?',
          a: 'If a session already exists, it is returned. Static configs like executor memory are fixed at startup; only runtime SQL configs can change afterwards with `spark.conf.set`.',
        },
        {
          q: 'How do you create a session for unit tests?',
          a: '`SparkSession.builder.master("local[2]").appName("tests").getOrCreate()`, usually in a session-scoped pytest fixture, with low shuffle partitions to keep tests fast.',
        },
      ],
      spoken: `"SparkSession is the single entry point in modern Spark. I use it to read data, run SQL, create DataFrames and change configuration. It wraps the older SparkContext. I always build it with getOrCreate so I reuse the existing session — on Databricks one called spark already exists. Runtime SQL settings like shuffle partitions or the session time zone I set with spark.conf.set; resource settings like executor memory are fixed when the cluster starts. For tests I build a local[2] session once per test run."`,
      mistakes: [
        'Creating a new SparkSession inside a function that runs many times — it is cheap to call `getOrCreate()`, but the intent should be one session per app.',
        'Calling `spark.stop()` in a Databricks notebook — it kills the shared session for everyone attached.',
        'Trying to set `spark.executor.memory` with `spark.conf.set` at runtime. It has no effect; set it in cluster config.',
        'Follow-up trap: "Is `sparkContext` always available?" Not on Spark Connect (Databricks serverless / shared access mode); there you use only the DataFrame and SQL APIs.',
      ],
      takeaway: 'One app, one SparkSession: the door to reading, SQL, DataFrames and runtime config.',
    },
    {
      id: 'rdd-dataframe-dataset',
      title: 'RDD vs DataFrame vs Dataset',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'RDD is the low-level distributed collection; DataFrame adds columns and a schema so Spark can optimise; Dataset adds compile-time types (Scala/Java only).',
      what: `Spark has three ways to hold distributed data:

- **RDD** (Resilient Distributed Dataset) — the original, low-level API. A distributed list of any Python/Java objects. Spark does **not** know what is inside, so it cannot optimise. "Resilient" = can be rebuilt after failure.
- **DataFrame** — a distributed **table** with named, typed **columns** (a **schema**). Like a SQL table or a pandas DataFrame, but split across machines. Because Spark knows the columns, its optimiser (**Catalyst**) can rewrite and speed up your query.
- **Dataset** — a DataFrame with **compile-time types** (e.g. \`Dataset[Reading]\`). Only in **Scala and Java**. In Python there is no Dataset; a DataFrame is all you need.

MERN comparison: an RDD is like an array of arbitrary JS objects that you process with your own functions. A DataFrame is like a MongoDB collection with a strict schema plus a query planner.

#### Deeper version
In Scala, \`DataFrame\` is literally \`Dataset[Row]\`. Typed Dataset lambdas (\`ds.map(r => ...)\`) are opaque to Catalyst, so they lose some optimisation compared to column expressions.

Why DataFrames win in PySpark:
- **Catalyst** optimisations: predicate pushdown, column pruning, join reordering, constant folding.
- **Tungsten**: compact binary row format off the JVM heap, whole-stage code generation.
- **No Python per row**: DataFrame operations run inside the JVM. RDD \`map\` with a Python lambda serialises every row to a Python worker and back — often 5-10x slower.

When RDDs are still used: very unstructured data, custom partitioning, or legacy code. On Databricks shared/serverless compute (Spark Connect), RDD APIs are not available at all, which is another reason to stay with DataFrames.`,
      why: `This is one of the most common opening questions. The real point the interviewer wants: "use DataFrames because Spark can optimise them, and in Python they avoid row-by-row Python execution".`,
      analogy: `An RDD is a warehouse full of sealed boxes with no labels — the workers must open every box to know what is inside. A DataFrame is the same warehouse with labelled shelves ("site", "metric", "value") — the manager can say "only bring the kWh shelf from building B1" without opening anything else. A Dataset is the labelled warehouse plus a rule that every box must pass a type check at the door (Scala/Java only).`,
      code: [
        {
          title: 'Same task three ways in PySpark',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# RDD: Python lambdas run per row in Python workers (slow, not optimised)
rdd = spark.sparkContext.textFile("/raw/readings.csv")
kwh_rdd = (rdd.map(lambda line: line.split(","))
              .filter(lambda p: p[3] == "kwh")
              .map(lambda p: (p[1], float(p[4])))
              .reduceByKey(lambda a, b: a + b))

# DataFrame: declarative, optimised by Catalyst, runs in the JVM
df = spark.read.option("header", True).csv("/raw/readings.csv")
kwh_df = (df.filter(F.col("metric") == "kwh")
            .groupBy("building_id")
            .agg(F.sum(F.col("value").cast("double")).alias("kwh")))

# Spark SQL: same plan as the DataFrame version
df.createOrReplaceTempView("readings")
kwh_sql = spark.sql("""
    SELECT building_id, SUM(CAST(value AS DOUBLE)) AS kwh
    FROM readings WHERE metric = 'kwh' GROUP BY building_id
""")`,
        },
      ],
      output: `All three produce total kWh per building. The RDD version ships each line to Python, splits it by hand and cannot skip unneeded columns. The DataFrame and SQL versions compile to the **same optimised physical plan**: \`kwh_df.explain()\` and \`kwh_sql.explain()\` look identical, with the filter pushed down to the scan and a partial + final aggregation.`,
      questions: [
        {
          q: 'Why prefer DataFrames over RDDs?',
          a: 'DataFrames have a schema, so Catalyst can optimise the query and Tungsten can store data compactly. In PySpark they also avoid running Python per row. RDDs are opaque objects with no optimisation.',
        },
        {
          q: 'Does PySpark have Datasets?',
          a: 'No. Typed Datasets exist only in Scala and Java. In Python you use DataFrames (which in Scala are `Dataset[Row]`).',
        },
        {
          q: 'Is DataFrame code faster than Spark SQL?',
          a: 'No difference. Both go through Catalyst and produce the same physical plan. Pick whichever is clearer.',
        },
        {
          q: 'What does "resilient" mean in RDD?',
          a: 'Each RDD remembers its lineage (how it was built from its parents), so lost partitions can be recomputed after a failure.',
        },
      ],
      spoken: `"An RDD is Spark's low-level distributed collection of objects — Spark can't see inside them, so it can't optimise. A DataFrame is a distributed table with a schema, so the Catalyst optimiser can push filters down, prune columns and pick join strategies, and Tungsten stores rows in a compact binary format. A Dataset adds compile-time types but only exists in Scala and Java. In PySpark I use DataFrames or Spark SQL — they give the same plan — and avoid RDD lambdas because they send every row through Python."`,
      mistakes: [
        'Saying "Datasets are faster than DataFrames". Typed lambdas can actually block optimisations; and PySpark has no Datasets.',
        'Using `df.rdd.map(...)` to add a column. Use `withColumn` with built-in functions — it stays in the JVM.',
        'Thinking Spark SQL is a different engine. It is the same engine and optimiser as the DataFrame API.',
        'Follow-up trap: "When would you still use RDDs?" Rarely: unstructured text needing custom parsing, low-level partition control, or old code. Mention they are unavailable on Spark Connect.',
      ],
      takeaway: 'RDD = opaque objects; DataFrame = schema + optimiser; Dataset = typed DataFrame for Scala/Java. In Python, always DataFrames.',
    },
    {
      id: 'lazy-evaluation',
      title: 'Lazy Evaluation: Transformations vs Actions',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Transformations only build a plan; nothing runs until an action asks for a result.',
      what: `In Spark, operations come in two kinds:

- **Transformations** return a **new DataFrame** and do **nothing yet**. They just add a step to the plan. Examples: \`select\`, \`filter\`, \`withColumn\`, \`groupBy().agg()\`, \`join\`, \`orderBy\`, \`distinct\`.
- **Actions** ask for a **result** (bring data back or write it out), so Spark must actually run the plan. Examples: \`count\`, \`collect\`, \`show\`, \`take\`, \`first\`, \`write...save\`, \`toPandas\`, \`foreach\`.

This is called **lazy evaluation**: Spark waits until you need a result, then runs the whole chain at once.

MERN comparison: it is like building a Mongoose query (\`Model.find().where().sort()\`) — nothing hits the database until you \`await\` it or call \`.exec()\`.

#### Deeper version
Laziness lets Catalyst see the **whole pipeline** before running it, so it can:
- push filters down to the file scan (read less data),
- read only the needed columns from Parquet (column pruning),
- combine several \`withColumn\`/\`select\` into one projection,
- choose the join strategy with full knowledge of the inputs.

Side effects: errors appear **late**. A typo in a column name is caught when the transformation is defined (analysis happens eagerly for DataFrames), but a bad cast or a division issue in data only shows up when an action runs. Also, every action **re-runs the plan from the source** unless you cache — calling \`count()\` then \`write()\` reads the files twice.

\`DataFrame\` objects are **immutable**: \`df.filter(...)\` does not change \`df\`; it returns a new DataFrame. Forgetting to assign the result is a classic bug.`,
      why: `Laziness is why Spark is fast (whole-plan optimisation) and also the source of many surprises: "why did my job read the data three times?" (three actions, no cache), "why did nothing happen?" (no action), and "why is the error on the write line?" (the bad step only ran there).`,
      analogy: `Writing a shopping list versus going to the shop. Adding "milk", "bread", "eggs" to the list (transformations) costs nothing. Only when you go to the shop (action) does work happen — and because you see the whole list first, you can plan the fastest route through the aisles (the optimiser). If you go to the shop three separate times for three items, you walk three times (three actions without cache).`,
      code: [
        {
          title: 'Nothing runs until the action',
          lang: 'python',
          code: `import pyspark.sql.functions as F

df = spark.read.parquet("/lake/silver/readings/")

co2 = (df.filter(F.col("metric") == "co2_ppm")          # transformation
         .withColumn("high", F.col("value") > 1000)      # transformation
         .select("building_id", "ts", "value", "high"))  # transformation
# No data has been read yet (only file listing / schema metadata).

print(co2.count())   # ACTION 1 -> job runs: read, filter, count
co2.show(5)          # ACTION 2 -> runs the plan AGAIN from the files`,
        },
        {
          title: 'Immutability trap',
          lang: 'python',
          code: `df.filter(F.col("value").isNotNull())        # result thrown away!
df.count()                                     # still counts the nulls

clean = df.filter(F.col("value").isNotNull())  # correct: assign the new DataFrame
clean.count()`,
        },
      ],
      output: `Defining \`co2\` is instant. \`count()\` triggers a job that reads only the needed columns, applies the filter and counts. \`show(5)\` triggers another job that reads again (but stops early after 5 rows). If you need several actions on the same data, \`cache()\` it first.

In the second block, the first \`filter\` creates a DataFrame that nobody keeps, so \`df.count()\` still includes nulls. Assigning to \`clean\` fixes it.`,
      questions: [
        {
          q: 'What is lazy evaluation and why does Spark use it?',
          a: 'Transformations only build a logical plan; execution happens when an action is called. It lets Catalyst optimise the full pipeline (pushdown, pruning, join choice) and avoid materialising intermediate results.',
        },
        {
          q: 'Name five actions.',
          a: '`count`, `collect`, `show`, `take`/`first`, `write...save` (also `toPandas`, `foreach`, `foreachPartition`).',
        },
        {
          q: 'Is `groupBy` an action?',
          a: 'No. `groupBy(...).agg(...)` is a transformation (a wide one). It runs only when an action follows.',
        },
        {
          q: 'Why did my job read the source three times?',
          a: 'Three actions on an uncached DataFrame each re-run the full plan. Cache or persist it if it is reused, or restructure to use one action.',
        },
      ],
      spoken: `"Spark is lazy. Transformations like filter, select, join or groupBy only add steps to a logical plan and return a new immutable DataFrame. Nothing runs until an action — count, show, collect or write. The benefit is that the optimiser sees the whole pipeline, so it can push filters into the Parquet scan and read only needed columns. The catch is that each action re-runs the plan from the source, so if I use the same DataFrame for several actions I cache it, and errors in the data often surface only at the action."`,
      mistakes: [
        'Calling `filter`/`withColumn` without assigning the result — DataFrames are immutable.',
        'Using `count()` just to "force" or "check" things in production code; each one is a full job.',
        'Thinking `cache()` is an action. It is lazy too; the data is cached by the next action.',
        'Follow-up trap: "Is reading a file lazy?" Mostly yes, but listing files, reading Parquet footers for schema, or `inferSchema=True` on CSV can start jobs immediately.',
      ],
      takeaway: 'Transformations plan, actions execute — and every action re-runs the plan unless you cache.',
    },
    {
      id: 'reading-writing-data',
      title: 'Reading and Writing Data: CSV, JSON, Parquet, Delta',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Use spark.read / df.write with a format, options and a save mode; prefer columnar Parquet/Delta over CSV/JSON for analytics.',
      what: `Reading: \`spark.read.format(...).option(...).load(path)\` or shortcuts like \`spark.read.parquet(path)\`.
Writing: \`df.write.format(...).mode(...).save(path)\` or \`.saveAsTable(name)\`.

Common formats:
- **CSV** — plain text, one row per line. Easy to produce, slow and untyped. Needs \`header\` and a schema.
- **JSON** — one JSON object per line (**JSON Lines**) by default. Common for IoT payloads.
- **Parquet** — **columnar** binary format (stores each column together), compressed, with types. Spark can read only needed columns and skip row groups using min/max stats. The default for analytics.
- **Delta** — Parquet files **plus a transaction log** (\`_delta_log\`). Adds ACID transactions (all-or-nothing writes), \`MERGE\`/\`UPDATE\`/\`DELETE\`, schema enforcement and time travel. The default table format on Databricks.

**Save modes**: \`append\` (add rows), \`overwrite\` (replace), \`errorifexists\` (default — fail if data exists), \`ignore\` (do nothing if exists).

#### Deeper version
- A Spark "file" output is actually a **folder** with one part-file per partition (\`part-00000-...parquet\`) plus marker files (\`_SUCCESS\`).
- \`partitionBy("site_id", "date")\` on write creates sub-folders \`site_id=STO-01/date=2024-03-01/\`. Queries filtering on those columns skip whole folders (**partition pruning**). Only partition by **low-cardinality** columns, or you get millions of tiny files.
- \`overwrite\` with partitioned data replaces **everything** unless you set \`spark.sql.sources.partitionOverwriteMode=dynamic\` (then only the partitions present in the new data are replaced). For Delta, prefer \`replaceWhere\` or \`MERGE\`.
- Corrupt input handling for CSV/JSON: \`mode\` = \`PERMISSIVE\` (default; bad fields become null, optional \`columnNameOfCorruptRecord\`), \`DROPMALFORMED\`, \`FAILFAST\`. On Databricks, \`badRecordsPath\` can store bad rows.
- Delta outside Databricks needs the \`delta-spark\` package; on Databricks \`format("delta")\` is built in and tables in Unity Catalog are addressed as \`catalog.schema.table\`.
- Plain Parquet writes are **not atomic** on object stores — a failed job can leave partial files. Delta fixes this because readers only see files committed in the log.`,
      why: `Every pipeline starts and ends with I/O, and format choice dominates cost and speed. Sensor data in CSV/JSON is the raw "bronze" layer; converting it to Delta (partitioned by date, compacted) is often the single biggest performance win.`,
      analogy: `CSV is a handwritten notebook: anyone can read it, but to find all temperatures you read every page. Parquet is a filing cabinet with one drawer per column and a label on each folder saying "values 18-24 inside" — you open only the drawer and folders you need. Delta is the same cabinet plus a logbook at the door recording every change, so nobody sees half-filed papers and you can look at yesterday's state.`,
      code: [
        {
          title: 'Read raw CSV/JSON, write Delta partitioned by date',
          lang: 'python',
          code: `import pyspark.sql.functions as F

raw_csv = (spark.read
    .option("header", True)
    .schema("site_id STRING, building_id STRING, device_id STRING, metric STRING, value DOUBLE, ts TIMESTAMP")
    .option("mode", "PERMISSIVE")
    .csv("/landing/bms/2024-03-01/*.csv"))

raw_json = spark.read.json("/landing/iot/2024-03-01/")   # JSON Lines, one object per line

(raw_csv
    .withColumn("date", F.to_date("ts"))
    .write
    .format("delta")
    .mode("append")
    .partitionBy("date")                 # low-cardinality column only
    .saveAsTable("iot.silver.readings")) # Unity Catalog: catalog.schema.table`,
        },
        {
          title: 'Overwrite only the days you recomputed',
          lang: 'python',
          code: `# Plain Parquet: dynamic partition overwrite
spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
daily.write.mode("overwrite").partitionBy("date").parquet("/lake/gold/daily_kwh/")

# Delta: replace a precise slice atomically
(daily.write.format("delta")
    .mode("overwrite")
    .option("replaceWhere", "date >= '2024-03-01' AND date < '2024-03-08'")
    .saveAsTable("iot.gold.daily_kwh"))`,
        },
      ],
      output: `The CSV read uses an explicit schema (fast, no inference job). The write creates a Delta table whose files are laid out as \`date=2024-03-01/part-...parquet\` with a \`_delta_log\` folder; a query with \`WHERE date = '2024-03-01'\` reads only that folder.

In the second block, only the recomputed week is replaced. Without \`dynamic\` mode, plain \`overwrite\` would have deleted every other date in the folder.`,
      questions: [
        {
          q: 'Why is Parquet better than CSV for analytics?',
          a: 'It is columnar and compressed, stores types, and keeps min/max statistics per row group, so Spark reads only needed columns and skips irrelevant blocks. CSV must be fully parsed as text every time.',
        },
        {
          q: 'What does Delta add on top of Parquet?',
          a: 'A transaction log giving ACID commits, MERGE/UPDATE/DELETE, schema enforcement and evolution, time travel and safe concurrent reads during writes.',
        },
        {
          q: 'What does `partitionBy` do on write, and what is the risk?',
          a: 'It creates one folder per value so reads can skip folders. Partitioning by a high-cardinality column (device_id, timestamp) creates huge numbers of tiny files and slow listing.',
        },
        {
          q: 'What are the save modes?',
          a: '`append`, `overwrite`, `errorifexists` (default) and `ignore`.',
        },
      ],
      spoken: `"I read with spark.read and a format, ideally with an explicit schema, and write with df.write, a mode and usually format delta. Raw sensor files arrive as CSV or JSON Lines, but for anything analytical I convert to Parquet-based Delta: columnar, compressed, typed, with statistics for data skipping, and Delta adds ACID commits, MERGE and time travel. I partition on write only by low-cardinality columns like date, and for reprocessing I use replaceWhere or dynamic partition overwrite so I don't wipe the whole table."`,
      mistakes: [
        'Partitioning by `device_id` or by timestamp — creates millions of tiny folders/files.',
        'Using `mode("overwrite")` on a partitioned Parquet path and deleting all history by accident.',
        'Reading JSON that is a single big array or pretty-printed across lines without `multiLine=True` — you get `_corrupt_record`.',
        'Follow-up trap: "Is the output one file?" No, one file per partition. Use `coalesce(1)` only for small exports — it forces one task to write everything.',
      ],
      takeaway: 'Raw comes in as CSV/JSON; store it as partitioned Delta (Parquet + log) and overwrite surgically.',
    },
    {
      id: 'schemas-structtype',
      title: 'Schemas: inferSchema vs Explicit StructType',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Define schemas explicitly with StructType or DDL strings: faster reads, correct types, and early detection of bad data.',
      what: `A **schema** is the list of column **names and types** of a DataFrame (like a Mongoose schema, but enforced by Spark).

Two ways to get one when reading CSV/JSON:
- **inferSchema** — Spark scans the data and guesses types. Easy, but slow (an extra pass over the data) and sometimes wrong (an ID "00123" becomes the integer 123; a column that is empty in the sample becomes string).
- **Explicit schema** — you declare it with \`StructType\` / \`StructField\` or a **DDL string** like \`"device_id STRING, value DOUBLE, ts TIMESTAMP"\`. Fast, predictable, and documents the contract.

Common types: \`StringType\`, \`IntegerType\`, \`LongType\`, \`DoubleType\`, \`DecimalType(p, s)\`, \`BooleanType\`, \`DateType\`, \`TimestampType\`, \`ArrayType\`, \`MapType\`, \`StructType\` (nested object).

#### Deeper version
- Parquet and Delta store the schema in the files, so no inference is needed.
- With an explicit schema and \`PERMISSIVE\` mode, values that do not match the type become **null** — they do not fail. Add a \`_corrupt_record\` column to the schema (or use \`badRecordsPath\` on Databricks) to capture bad rows, and count nulls after the read.
- \`nullable=True\` in StructField is a hint, not a guarantee for file sources; Spark generally treats file-read columns as nullable.
- **Schema evolution**: when IoT devices add a new field, Delta can accept it with \`mergeSchema=true\` (or \`spark.databricks.delta.schema.autoMerge.enabled\` for MERGE). Without it, Delta **rejects** writes with unexpected columns (**schema enforcement**). Auto Loader on Databricks can track and evolve schemas for you (\`cloudFiles.schemaLocation\`).
- For JSON payloads inside a column, you also need a schema for \`from_json\` (see the JSON topic). \`schema_of_json\` can derive one from a sample string.`,
      why: `Sensor data is messy: firmware updates add fields, some devices send "NaN" strings, IDs have leading zeros. An explicit schema makes the pipeline fast and stable and turns silent type drift into visible nulls or errors you can alert on.`,
      analogy: `inferSchema is like guessing a form's fields by reading the first hundred filled-in forms — slow, and you might guess "phone number" is a number and lose the leading zero. An explicit schema is a printed form with labelled boxes: everyone fills the same boxes, and a wrong entry stands out immediately.`,
      code: [
        {
          title: 'StructType and DDL string — two ways to say the same thing',
          lang: 'python',
          code: `from pyspark.sql.types import (StructType, StructField, StringType,
                               DoubleType, TimestampType)

reading_schema = StructType([
    StructField("site_id", StringType(), False),
    StructField("building_id", StringType(), False),
    StructField("device_id", StringType(), False),   # string keeps leading zeros
    StructField("metric", StringType(), True),
    StructField("value", DoubleType(), True),
    StructField("ts", TimestampType(), True),
    StructField("_corrupt_record", StringType(), True),  # captures unparsable lines
])

ddl = "site_id STRING, building_id STRING, device_id STRING, metric STRING, value DOUBLE, ts TIMESTAMP"

df = (spark.read
      .option("header", True)
      .option("columnNameOfCorruptRecord", "_corrupt_record")
      .schema(reading_schema)
      .csv("/landing/bms/"))`,
        },
        {
          title: 'Quarantine bad rows instead of losing them',
          lang: 'python',
          code: `import pyspark.sql.functions as F

df = df.cache()   # required before filtering only on _corrupt_record (Spark restriction)

bad = df.filter(F.col("_corrupt_record").isNotNull())
good = df.filter(F.col("_corrupt_record").isNull()).drop("_corrupt_record")

bad.write.mode("append").format("delta").saveAsTable("iot.bronze.readings_quarantine")
print(good.schema.simpleString())`,
        },
      ],
      output: `With an explicit schema, Spark does not scan the data to guess types. A line like \`STO-01,B1,0042,temp_c,abc,2024-03-01 08:00:00\` keeps \`device_id = "0042"\` and puts the raw line into \`_corrupt_record\` (the value \`abc\` is not a double). Good rows flow on; bad rows go to a quarantine table you can inspect and alert on.

\`simpleString()\` prints \`struct<site_id:string,building_id:string,device_id:string,metric:string,value:double,ts:timestamp>\`.`,
      questions: [
        {
          q: 'Why avoid inferSchema in production?',
          a: 'It needs an extra pass over the data, can guess wrong (leading zeros lost, empty columns typed as string), and can change between runs when data changes, breaking downstream code.',
        },
        {
          q: 'What happens when a value does not match the explicit schema?',
          a: 'In PERMISSIVE mode the field becomes null and, if configured, the raw record goes to the corrupt-record column. In FAILFAST mode the read fails. DROPMALFORMED drops the row.',
        },
        {
          q: 'What is schema enforcement vs schema evolution in Delta?',
          a: 'Enforcement rejects writes whose schema does not match the table. Evolution (`mergeSchema`) lets you deliberately add new columns, e.g. when devices start sending a new field.',
        },
      ],
      spoken: `"For CSV and JSON I always pass an explicit schema, either a StructType or a DDL string. inferSchema costs an extra pass and guesses wrong — device IDs with leading zeros become integers, and types can change from day to day. With an explicit schema and permissive mode, bad values become nulls and I capture the raw line in a corrupt-record column, then write those to a quarantine table and alert. For Delta targets I rely on schema enforcement and turn on mergeSchema only when I intend to evolve the schema."`,
      mistakes: [
        'Typing IDs as integers — leading zeros and alphanumeric IDs break.',
        'Using `FloatType` for meter readings where precision matters; use `DoubleType` or `DecimalType` for billing.',
        'Leaving `mergeSchema` on everywhere — a typo in a producer silently adds a new column forever.',
        'Follow-up trap: "Why does filtering only on `_corrupt_record` throw an error?" Since Spark 2.3, queries that reference only the internal corrupt-record column are disallowed on raw CSV/JSON; cache the DataFrame (or select other columns too) first.',
      ],
      takeaway: 'Declare schemas explicitly, capture bad rows, and evolve schemas on purpose — never by accident.',
    },
    {
      id: 'column-operations',
      title: 'Column Operations: select, withColumn, filter, when, cast',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Shape DataFrames with select/withColumn/filter, build logic with when/otherwise, fix types with cast — always with built-in functions from pyspark.sql.functions.',
      what: `The everyday DataFrame toolkit (import functions as \`F\`: \`import pyspark.sql.functions as F\`):

- \`select("a", "b")\` — pick columns (like a projection in MongoDB). Can also compute new ones: \`select(F.col("value") * 1000)\`.
- \`withColumn("new", expr)\` — add or replace **one** column. \`withColumns({...})\` (Spark 3.3+) adds several at once.
- \`withColumnRenamed("old", "new")\`, \`drop("col")\`.
- \`filter(cond)\` / \`where(cond)\` — keep rows where the condition is true (same function, two names).
- \`F.when(cond, value).when(...).otherwise(default)\` — like \`if / else if / else\` (or SQL \`CASE WHEN\`).
- \`F.col("x").cast("double")\` — change type.
- \`F.lit(5)\` — a constant value as a column.

Conditions use **\`&\` (and), \`|\` (or), \`~\` (not)** — not Python's \`and\`/\`or\` — and each condition needs **parentheses**: \`(F.col("a") > 1) & (F.col("b") == "x")\`.

#### Deeper version
- Every expression is a **Column** object (an unevaluated formula), not a value. \`F.col("value") > 30\` builds an expression tree that Catalyst later compiles.
- Calling \`withColumn\` in a **loop** (e.g. 200 times) creates a very deep plan; analysis gets slow and can even overflow. Build a list of expressions and use one \`select\` or \`withColumns\` instead.
- \`F.expr("value * 1.8 + 32")\` and \`selectExpr("...")\` let you write SQL snippets inside DataFrame code.
- \`cast\` of a bad string returns **null** (with ANSI mode off — the default in open-source Spark 3.5). With \`spark.sql.ansi.enabled=true\` (default in Spark 4.0 and on some Databricks SQL warehouses) it raises an error instead. Use \`try_cast\` / \`F.expr("try_cast(x AS DOUBLE)")\` when you want null without errors regardless of mode.
- \`F.col\` vs \`df["col"]\` vs \`df.col\`: all work; \`F.col\` is safest (no clash with DataFrame methods, works before the DataFrame variable exists). After a join with duplicate names, use \`df_alias["col"]\` to disambiguate.`,
      why: `This is 80% of real pipeline code: unit conversion (Wh to kWh, Fahrenheit to Celsius), classifying readings (comfort band, alarm level), filtering bad sensors, normalising types. Interviewers watch for correct \`&\`/\`|\` use, \`when\` chains, and avoiding Python UDFs for things built-ins can do.`,
      analogy: `A spreadsheet. \`select\` hides or shows columns, \`withColumn\` adds a formula column, \`filter\` is the filter dropdown, \`when/otherwise\` is an IF formula, \`cast\` is "format cells as number". The difference: this spreadsheet has billions of rows across many machines, so you write the formula once and Spark applies it everywhere.`,
      code: [
        {
          title: 'Clean and classify readings',
          lang: 'python',
          code: `import pyspark.sql.functions as F

clean = (df
    .withColumn("value", F.col("value").cast("double"))
    .filter(F.col("value").isNotNull() & (F.col("metric").isin("temp_c", "co2_ppm", "kwh")))
    .withColumn("comfort",
        F.when((F.col("metric") == "temp_c") & (F.col("value") < 19), "cold")
         .when((F.col("metric") == "temp_c") & (F.col("value") > 25), "warm")
         .when(F.col("metric") == "temp_c", "ok")
         .otherwise(F.lit(None)))
    .withColumns({
        "date": F.to_date("ts"),
        "value_rounded": F.round("value", 1),
    })
    .select("site_id", "building_id", "device_id", "metric",
            "value", "value_rounded", "comfort", "ts", "date"))`,
        },
        {
          title: 'Avoid withColumn in a loop',
          lang: 'python',
          code: `import pyspark.sql.functions as F

wh_cols = ["hvac_wh", "lighting_wh", "plug_wh"]

# Slow to plan for many columns: one plan node per call
# for c in wh_cols:
#     df = df.withColumn(c.replace("_wh", "_kwh"), F.col(c) / 1000)

# One projection instead
df = df.select("*", *[(F.col(c) / 1000).alias(c.replace("_wh", "_kwh")) for c in wh_cols])`,
        },
      ],
      output: `In the first block every row gets \`value\` as a double, rows with null values or unknown metrics are removed, and temperature rows get a \`comfort\` label of \`cold\`, \`warm\` or \`ok\` (other metrics get null). \`date\` and \`value_rounded\` are added in one step, and \`select\` fixes the final column order.

The second block adds \`hvac_kwh\`, \`lighting_kwh\` and \`plug_kwh\` in a single projection — same result as the loop, but a much smaller plan.`,
      questions: [
        {
          q: 'Why do you get an error using `and` between two conditions?',
          a: 'Python\'s `and` tries to turn a Column into a boolean, which is not possible. Use `&`, `|`, `~` and wrap each condition in parentheses because of Python operator precedence.',
        },
        {
          q: 'select vs withColumn?',
          a: '`withColumn` adds or replaces one column and keeps the rest. `select` returns exactly the columns you list. Many `withColumn` calls in a loop bloat the plan; one `select` is better.',
        },
        {
          q: 'filter vs where?',
          a: 'They are aliases — identical behaviour.',
        },
        {
          q: 'What does `cast` do with a value that cannot be converted?',
          a: 'With ANSI mode off (open-source Spark 3.5 default) it returns null. With ANSI mode on it throws. `try_cast` always returns null on failure.',
        },
      ],
      spoken: `"Most transformation code is select, withColumn, filter, when-otherwise and cast, all using built-in functions from pyspark.sql.functions. I combine conditions with ampersand and pipe, with parentheses around each, because Python's and/or don't work on Columns. For if-else logic I chain F.when, and for types I cast — knowing a failed cast gives null unless ANSI mode is on. If I need many derived columns, I build a list of expressions and do one select instead of a withColumn loop, because each withColumn adds a plan node."`,
      mistakes: [
        'Writing `F.col("a") > 1 & F.col("b") < 2` without parentheses — `&` binds tighter than `>` in Python, so you get a confusing error.',
        'Forgetting `.otherwise(...)` — rows that match no `when` get null, which may be what you want, or a silent bug.',
        'Using `F.lit` for a column name: `F.lit("value")` is the string "value", not the column.',
        'Follow-up trap: "Does a failed cast raise an error?" Depends on ANSI mode; in OSS Spark 3.5 the default is off (null), in Spark 4.0 the default is on. Mention `try_cast`.',
      ],
      takeaway: 'select / withColumn / filter / when / cast with built-in functions, `&` `|` `~` with parentheses, and one select instead of withColumn loops.',
    },
    {
      id: 'null-handling',
      title: 'Handling Nulls (and NaN)',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Null means "unknown": comparisons with it are never true, so filters silently drop nulls; handle them with isNull, coalesce, na.fill/na.drop and eqNullSafe.',
      what: `**null** in Spark means "no value / unknown" (like \`null\` in JS or \`NULL\` in SQL). Sensors produce lots of them: a device was offline, a field was missing, a cast failed.

Key rules (same as SQL **three-valued logic**: true / false / unknown):
- Any comparison with null gives **null**, not true or false: \`null > 5\` → null, \`null == null\` → null.
- \`filter\` keeps only rows where the condition is **true**, so rows with null are **dropped silently**.
- Aggregates like \`sum\`, \`avg\`, \`max\` **ignore** nulls. \`count("col")\` counts non-null values; \`count("*")\` counts all rows.

Tools:
- \`F.col("x").isNull()\` / \`isNotNull()\`
- \`F.coalesce(a, b, c)\` — first non-null value.
- \`df.na.fill({"value": 0.0})\` / \`df.fillna(...)\` — replace nulls.
- \`df.na.drop(subset=["value"])\` / \`dropna\` — remove rows with nulls.
- \`F.col("a").eqNullSafe(F.col("b"))\` (SQL \`<=>\`) — treats null == null as true.

#### Deeper version
- **NaN** (Not a Number, a floating-point value) is **not** null. Spark treats NaN specially: \`NaN = NaN\` is true, NaN sorts as larger than any number, and in aggregations NaN is a value (\`avg\` returns NaN if any input is NaN). Use \`F.isnan("value")\` and \`F.nanvl(col, replacement)\`. \`na.fill\` and \`na.drop\` treat NaN like null for numeric columns.
- **Joins:** null keys never match in an equi-join. Two rows with \`building_id = null\` will **not** join. Use \`eqNullSafe\` in the condition if nulls should match (rare), or clean keys first.
- **Filling sensor gaps** is a modelling choice: 0 is wrong for temperature; forward-fill (last known value) uses \`F.last("value", ignorenulls=True)\` over a window; interpolation needs more logic. Always ask "what does null mean for this metric?"
- \`F.col("status") != "fault"\` drops rows where status is null — usually unintended. Write \`(F.col("status") != "fault") | F.col("status").isNull()\` or use \`~F.col("status").eqNullSafe("fault")\`.`,
      why: `Null bugs are silent: no error, just wrong numbers. A KPI like "average occupancy" can be wrong because nulls were filled with 0, or a dashboard can miss offline devices because a \`!=\` filter dropped them. Interviewers love the "why did my count change?" question.`,
      analogy: `Null is a blank box on a form. If someone asks "is the age in this blank box over 18?", the honest answer is "unknown" — not yes, not no. A filter that only keeps "yes" answers quietly throws away every blank form. Filling every blank with 0 is like writing "age 0" on forms you could not read: now your average age is wrong.`,
      code: [
        {
          title: 'Null behaviour you must know',
          lang: 'python',
          code: `import pyspark.sql.functions as F

df = spark.createDataFrame(
    [("d1", "ok", 21.0), ("d2", None, 22.0), ("d3", "fault", None), ("d4", "ok", float("nan"))],
    "device_id STRING, status STRING, value DOUBLE")

df.filter(F.col("status") != "fault").show()        # d1, d4 only -> d2 (null) dropped!
df.filter(~F.col("status").eqNullSafe("fault")).show()  # d1, d2, d4

df.select(F.count("*"), F.count("value"), F.avg("value")).show()
# count(1)=4, count(value)=3 (NaN counts, null does not), avg = NaN

df.select("device_id",
          F.coalesce("status", F.lit("unknown")).alias("status"),
          F.when(F.isnan("value"), None).otherwise(F.col("value")).alias("value")).show()`,
        },
        {
          title: 'Forward-fill the last known reading per device',
          lang: 'python',
          code: `from pyspark.sql import Window
import pyspark.sql.functions as F

w = (Window.partitionBy("device_id").orderBy("ts")
           .rowsBetween(Window.unboundedPreceding, Window.currentRow))

filled = readings.withColumn("value_ffill", F.last("value", ignorenulls=True).over(w))`,
        },
      ],
      output: `- \`status != "fault"\` keeps d1 and d4. d2 disappears because \`null != "fault"\` is null, not true.
- \`eqNullSafe\` keeps d1, d2, d4.
- \`count(*)\` = 4, \`count(value)\` = 3 (the null is skipped; NaN is a real double so it is counted), and \`avg\` is **NaN** because one input is NaN.
- The last select turns null status into \`unknown\` and NaN values into null.

Forward-fill gives each row the most recent non-null value for that device up to that row.`,
      questions: [
        {
          q: 'Why did `filter(col != "x")` drop more rows than expected?',
          a: 'Rows where the column is null give null for the comparison, and filter keeps only true. Add `| col.isNull()` or use `eqNullSafe`.',
        },
        {
          q: 'count(*) vs count(col)?',
          a: '`count(*)` counts all rows; `count(col)` counts rows where col is not null.',
        },
        {
          q: 'Do null keys match in a join?',
          a: 'No. In an equi-join `null = null` is not true. Use `eqNullSafe` (`<=>`) if they should match.',
        },
        {
          q: 'Null vs NaN?',
          a: 'Null means missing. NaN is a float value meaning "not a number" (e.g. 0.0/0.0). Use `isNull` for null and `isnan` for NaN; aggregations skip null but propagate NaN.',
        },
      ],
      spoken: `"Spark follows SQL null logic: comparisons with null are unknown, and filter keeps only true rows, so a not-equals filter silently drops nulls. Aggregates skip nulls, and count of a column counts non-nulls. I check nulls with isNull, use coalesce for defaults, na.fill or na.drop with an explicit subset, and eqNullSafe when null should equal null. NaN is different from null — it's a float value and it poisons averages, so I convert it with isnan. And for sensors I never blindly fill with zero; I decide per metric, for example forward-fill with last ignoring nulls over a window."`,
      mistakes: [
        'Filling missing temperature or occupancy with 0 — it drags averages down and triggers false alarms.',
        'Using `== None` in PySpark — it does not work as a null check. Use `.isNull()`.',
        'Assuming NaN and null are the same — `avg` with one NaN returns NaN.',
        'Follow-up trap: "Why do my join results have fewer rows after the left side gained some null keys?" They do not lose left rows in a left join, but in an inner join null-key rows never match and disappear.',
      ],
      takeaway: 'Null is "unknown": it fails every comparison, so handle it explicitly — and never confuse it with NaN or 0.',
    },
    {
      id: 'groupby-agg',
      title: 'groupBy and Aggregations',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'groupBy(keys).agg(F.sum, F.avg, F.count, ...) computes per-group totals; Spark does partial aggregation before the shuffle.',
      what: `\`groupBy\` collects rows with the same key values into groups, and \`agg\` computes one result row per group — like SQL \`GROUP BY\` or a MongoDB \`$group\` stage.

\`\`\`python
df.groupBy("building_id", "metric").agg(
    F.avg("value").alias("avg_value"),
    F.max("value").alias("max_value"),
    F.count("*").alias("n_readings"))
\`\`\`

Useful aggregate functions: \`sum\`, \`avg\`/\`mean\`, \`min\`, \`max\`, \`count\`, \`countDistinct\`, \`approx_count_distinct\`, \`first\`/\`last\`, \`collect_list\`/\`collect_set\`, \`percentile_approx\`, \`stddev\`, \`max_by\`/\`min_by\` (value at the max/min of another column), and \`F.sum(F.when(cond, 1).otherwise(0))\` for conditional counts.

Without \`groupBy\`, \`df.agg(...)\` aggregates the whole DataFrame to one row.

#### Deeper version
- \`groupBy\` is a **wide** transformation: rows with the same key must end up on the same executor, so Spark shuffles. But first each task does a **partial aggregation** (like a MapReduce "combiner"): it computes local sums/counts per key, so only one small row per key per partition goes over the network. You see this in \`explain()\` as \`HashAggregate (partial)\` → \`Exchange\` → \`HashAggregate (final)\`.
- \`countDistinct\` is expensive (needs all distinct values). On big data use \`approx_count_distinct\` (HyperLogLog, ~2-5% error by default).
- \`collect_list\` on a huge group (one device with 10M readings) builds a giant array in one task's memory — a common OOM cause.
- \`first\`/\`last\` without ordering are **non-deterministic** — the "first" row depends on partition order. Use \`max_by(value, ts)\` for "value at the latest timestamp".
- \`pivot("metric", ["temp_c", "co2_ppm"])\` turns metric rows into columns; always pass the value list, otherwise Spark runs an extra job to find distinct values.
- \`rollup\` and \`cube\` produce subtotals (site, building, total) in one pass.`,
      why: `Every KPI is an aggregation: kWh per building per day, peak CO2 per floor, occupancy percentage per hour, number of devices reporting. Knowing partial aggregation explains why \`groupBy\` is cheaper than people fear, and knowing \`collect_list\` / \`countDistinct\` costs explains why some are not.`,
      analogy: `Counting energy use in a chain of stores. Each store first adds up its own receipts (partial aggregation), then sends just one number per category to head office (the shuffle), where the totals are combined (final aggregation). Nobody ships every receipt to head office.`,
      code: [
        {
          title: 'Daily KPIs per building',
          lang: 'python',
          code: `import pyspark.sql.functions as F

daily = (readings
    .withColumn("date", F.to_date("ts"))
    .groupBy("site_id", "building_id", "date")
    .agg(
        F.sum(F.when(F.col("metric") == "kwh", F.col("value"))).alias("kwh"),
        F.max(F.when(F.col("metric") == "co2_ppm", F.col("value"))).alias("peak_co2"),
        F.sum(F.when((F.col("metric") == "co2_ppm") & (F.col("value") > 1000), 1)
               .otherwise(0)).alias("co2_alarm_readings"),
        F.approx_count_distinct("device_id").alias("devices_reporting"),
        F.max_by("value", "ts").alias("last_value_any_metric"),
    ))`,
        },
        {
          title: 'Pivot metrics into columns',
          lang: 'python',
          code: `hourly_wide = (readings
    .withColumn("hour", F.date_trunc("hour", "ts"))
    .groupBy("building_id", "hour")
    .pivot("metric", ["temp_c", "co2_ppm", "kwh"])   # explicit list = no extra job
    .agg(F.avg("value")))
# columns: building_id, hour, temp_c, co2_ppm, kwh`,
        },
      ],
      output: `\`daily\` has one row per (site, building, date) with total kWh, peak CO2, the number of CO2 readings above 1000 ppm, an approximate count of reporting devices, and the value of the most recent reading. Note \`F.when\` without \`otherwise\` returns null for other metrics, and \`sum\`/\`max\` ignore those nulls — a neat trick for conditional aggregates.

\`hourly_wide\` has one row per building-hour with a column per metric.`,
      questions: [
        {
          q: 'Does groupBy shuffle all the data?',
          a: 'It shuffles, but Spark first does partial (map-side) aggregation in each task, so only one partial result per key per partition crosses the network for algebraic functions like sum, count, avg.',
        },
        {
          q: 'countDistinct vs approx_count_distinct?',
          a: '`countDistinct` is exact but must track every distinct value (expensive). `approx_count_distinct` uses HyperLogLog with a small, configurable error and much less memory.',
        },
        {
          q: 'How do you get the value at the latest timestamp per group?',
          a: '`F.max_by("value", "ts")` (Spark 3.3+ in PySpark), or `row_number` over a window ordered by ts desc and keep row 1. Not `first()` without ordering.',
        },
        {
          q: 'How do you count rows matching a condition inside agg?',
          a: '`F.sum(F.when(cond, 1).otherwise(0))` or `F.count(F.when(cond, True))` (count skips nulls).',
        },
      ],
      spoken: `"groupBy with agg is how I build KPIs — kWh per building per day, peak CO2, devices reporting. It's a wide transformation, but Spark does partial aggregation in each task before the shuffle, so only small partial results move. I use conditional aggregates with F.when inside sum or max to compute several metrics in one pass, approx_count_distinct instead of exact distinct counts on big data, and max_by for 'value at the latest timestamp' rather than first, which is non-deterministic. I'm careful with collect_list on large groups because it can blow up one task's memory."`,
      mistakes: [
        'Using `first()` and expecting the earliest row — without an ordered window it is arbitrary.',
        'Running `groupBy` then a separate job per metric instead of conditional aggregates in one `agg`.',
        '`pivot` without the explicit list of values — Spark runs an extra job, and a new metric suddenly adds a column.',
        'Follow-up trap: "Why is `avg` of my hourly averages not the daily average?" Averages of averages are wrong when hours have different numbers of readings; aggregate sum and count, then divide.',
      ],
      takeaway: 'groupBy + agg builds KPIs; partial aggregation keeps shuffles small; prefer max_by, approx counts and conditional aggregates.',
    },
    {
      id: 'narrow-wide-shuffle',
      title: 'Narrow vs Wide Transformations and the Shuffle',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Narrow transformations work inside one partition; wide ones need data from many partitions, causing a shuffle — the most expensive thing Spark does.',
      what: `- **Narrow transformation** — each output partition needs data from **only one** input partition. No data moves between machines. Examples: \`filter\`, \`select\`, \`withColumn\`, \`map\`, \`union\`, \`coalesce\` (to fewer partitions).
- **Wide transformation** — an output partition needs data from **many** input partitions. Spark must **shuffle**: move rows across the network so that rows with the same key end up together. Examples: \`groupBy\`, \`join\` (unless broadcast), \`distinct\`, \`orderBy\`/\`sort\`, \`repartition\`, window functions with \`partitionBy\`.

A **shuffle** = every task writes its output split by key to local disk, then the next stage's tasks fetch their pieces from all those files over the network.

#### Deeper version
Why shuffles are expensive:
1. **Disk I/O** — map tasks write shuffle files; reduce tasks read them.
2. **Network I/O** — data crosses machines (N map tasks x M reduce tasks fetches).
3. **Serialisation** — rows are encoded and decoded.
4. **Memory pressure** — sorting/aggregating large partitions can **spill** to disk.
5. **Skew** — one hot key makes one partition (and one task) huge.

The number of output partitions for a DataFrame shuffle is \`spark.sql.shuffle.partitions\` (default **200**). With **AQE** (Adaptive Query Execution, on by default since Spark 3.2) Spark can coalesce those into fewer, right-sized partitions at runtime.

Ways to shuffle less:
- **Filter and select early** (Catalyst usually pushes these down, but not across UDFs).
- **Broadcast** small tables in joins (no shuffle of the big side).
- Use \`reduceByKey\`-style aggregates (DataFrame \`groupBy().agg()\` already does partial aggregation) rather than \`groupByKey\` / \`collect_list\` patterns.
- Pre-partition / bucket data that is joined repeatedly on the same key.
- Avoid unnecessary \`orderBy\` and \`distinct\`.

Also note \`union\` is narrow and does **not** deduplicate (unlike SQL \`UNION\`); \`unionByName\` matches columns by name.`,
      why: `"What is a shuffle and how do you reduce it?" is probably the single most common Spark performance question. Most slow jobs are slow because of a shuffle that is too big, too skewed, or has the wrong number of partitions.`,
      analogy: `A post office. Narrow work is each clerk stamping the letters already on their desk. Wide work is sorting all letters by destination city: every clerk must put letters into bins for every city, and trucks carry the bins across the country (the shuffle). Stamping is cheap; sorting and trucking is where time and money go.`,
      code: [
        {
          title: 'Spot the shuffles',
          lang: 'python',
          code: `import pyspark.sql.functions as F

result = (readings                                      # stage 1 ↓ (narrow, pipelined)
    .filter(F.col("metric") == "kwh")
    .withColumn("date", F.to_date("ts"))
    .groupBy("building_id", "date")                      # SHUFFLE 1
    .agg(F.sum("value").alias("kwh"))
    .join(buildings, "building_id")                      # SHUFFLE 2 (unless broadcast)
    .orderBy(F.desc("kwh")))                             # SHUFFLE 3 (range partitioning)

result.explain()   # count the "Exchange" operators`,
        },
        {
          title: 'Tune shuffle partitions',
          lang: 'python',
          code: `# Default is 200; tiny for TB jobs, too many for MB jobs.
spark.conf.set("spark.sql.shuffle.partitions", "800")

# With AQE (default on in 3.2+) Spark merges small shuffle partitions automatically
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.coalescePartitions.enabled", "true")
spark.conf.set("spark.sql.adaptive.advisoryPartitionSizeInBytes", "128m")`,
        },
      ],
      output: `\`explain()\` shows three \`Exchange\` nodes: \`hashpartitioning(building_id, date)\` for the aggregation, one for the join (or a \`BroadcastExchange\` if \`buildings\` is small, which avoids shuffling \`readings\` again), and \`rangepartitioning(kwh DESC)\` for the sort. The filter and withColumn run inside the first stage with no data movement.

The config block raises the shuffle partition count for a big job and lets AQE merge partitions toward ~128 MB each.`,
      questions: [
        {
          q: 'What is a shuffle?',
          a: 'Redistributing data across partitions (and machines) so that rows with the same key are together. Map tasks write partitioned files to local disk; reduce tasks fetch them over the network.',
        },
        {
          q: 'Give examples of narrow and wide transformations.',
          a: 'Narrow: filter, select, withColumn, union, coalesce. Wide: groupBy, join (non-broadcast), distinct, orderBy, repartition, window with partitionBy.',
        },
        {
          q: 'What is `spark.sql.shuffle.partitions`?',
          a: 'The number of partitions after a DataFrame shuffle, default 200. Too few gives huge, spilling tasks; too many gives tiny tasks and overhead. AQE can coalesce them at runtime.',
        },
        {
          q: 'How do you reduce shuffles?',
          a: 'Filter and project early, broadcast small join tables, avoid needless distinct/orderBy, aggregate before joining, and reuse partitioning (bucketing) for repeated joins on the same key.',
        },
      ],
      spoken: `"Narrow transformations like filter and withColumn work within a single partition, so Spark pipelines them with no data movement. Wide ones like groupBy, join, distinct and orderBy need rows with the same key together, so Spark shuffles: tasks write partitioned files to disk and the next stage fetches them over the network. That's disk, network and serialisation, and it's where skew and spill happen, so it's usually the most expensive part of a job. I reduce it by filtering early, broadcasting small tables, aggregating before joins, and tuning shuffle partitions or letting AQE coalesce them."`,
      mistakes: [
        'Leaving `shuffle.partitions = 200` for a 5 TB job (each task handles ~25 GB and spills) or for a 50 MB job (200 tiny tasks).',
        'Thinking `union` removes duplicates like SQL UNION — it does not; add `distinct()` (which shuffles) only if needed.',
        'Calling `repartition` "just in case" before a write — it adds a full shuffle.',
        'Follow-up trap: "Is a window function wide?" Yes, `Window.partitionBy(...)` needs all rows of a key together, so it shuffles (and sorts).',
      ],
      takeaway: 'Narrow = stays in the partition; wide = shuffle across the network. Fewer, smaller, well-balanced shuffles = faster jobs.',
    },
    {
      id: 'partitions-repartition-coalesce',
      title: 'Partitions: repartition vs coalesce, partitionBy on Write',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Partitions are the chunks Spark processes in parallel; repartition reshuffles to any count, coalesce cheaply merges to fewer, partitionBy controls folder layout on disk.',
      what: `A **partition** is one chunk of a DataFrame that one task processes. More partitions = more parallelism, but each has overhead. A healthy size is roughly **100-200 MB** per partition.

Three different things share the word "partition":
1. **In-memory partitions** (\`df.rdd.getNumPartitions()\`) — how the work is split into tasks.
2. **Shuffle partitions** (\`spark.sql.shuffle.partitions\`) — how many partitions after a shuffle.
3. **On-disk partitions** (\`df.write.partitionBy("date")\`) — folders in storage, used to skip data when reading.

Changing in-memory partitions:
- \`repartition(n)\` or \`repartition(n, "col")\` — **full shuffle**; can increase or decrease; gives evenly sized partitions (or groups rows by column).
- \`coalesce(n)\` — **no shuffle**; only **decreases**; merges neighbouring partitions. Fast, but partitions can be uneven, and it can reduce the parallelism of the **whole stage** before it.

#### Deeper version
- When reading files, Spark sizes input partitions by \`spark.sql.files.maxPartitionBytes\` (default 128 MB), packing small files together (\`openCostInBytes\` 4 MB).
- \`coalesce(1)\` before a write collapses the **entire upstream stage** into 1 task (because coalesce is narrow and pipelines backwards). If you need one file from heavy computation, \`repartition(1)\` keeps the upstream work parallel and only the final write is single-task.
- \`repartition("site_id")\` hash-partitions by key into \`shuffle.partitions\` partitions — useful before \`write.partitionBy("site_id")\` so each task writes one folder instead of every task writing a small file into every folder.
- \`repartitionByRange("ts")\` gives sorted ranges — good for range-filtered reads.
- **Bucketing** (\`bucketBy\`) persists hash partitioning in a table so later joins on that key can skip the shuffle — works for Hive-style tables, not for Delta. On Delta/Databricks use **liquid clustering** (\`CLUSTER BY\`, newer, recommended for new tables) or **Z-ORDER** (with \`OPTIMIZE\`) for data skipping instead.
- Rule of thumb for parallelism: at least 2-4x as many partitions as total cores so no core sits idle.`,
      why: `Partition count controls parallelism, task size, memory pressure and the number of output files. Interviewers almost always ask "repartition vs coalesce?" and then "what happens with coalesce(1)?". Getting write layout wrong is the main cause of the small-files problem in IoT lakes.`,
      analogy: `Slicing a huge pizza for a party. \`repartition(8)\` is cutting a fresh pizza into 8 equal slices — fair, but you have to re-cut everything. \`coalesce(4)\` is putting neighbouring slices together on 4 plates — quick, but some plates may be fuller. \`partitionBy\` on write is putting each type of pizza in a different labelled box so guests only open the box they want.`,
      code: [
        {
          title: 'Inspect and change partitions',
          lang: 'python',
          code: `print(readings.rdd.getNumPartitions())      # e.g. 1200 from the file scan

few = readings.coalesce(50)                 # no shuffle, merges neighbours
even = readings.repartition(400)            # full shuffle, even sizes
by_site = readings.repartition("site_id")   # hash by key, spark.sql.shuffle.partitions parts`,
        },
        {
          title: 'Write one folder per day without exploding file counts',
          lang: 'python',
          code: `import pyspark.sql.functions as F

(readings
    .withColumn("date", F.to_date("ts"))
    .repartition("date")                  # all rows of a date go to one task
    .write.format("delta")
    .mode("append")
    .partitionBy("date")                  # folder per date on disk
    .saveAsTable("iot.silver.readings"))

# Small export for a report: one CSV file, keep upstream parallel
(report_df.repartition(1)
    .write.mode("overwrite").option("header", True).csv("/exports/monthly_energy/"))`,
        },
      ],
      output: `\`coalesce(50)\` turns 1200 input partitions into 50 without a shuffle. \`repartition(400)\` shuffles into 400 equal partitions. \`repartition("site_id")\` groups rows by site.

In the write, without \`repartition("date")\`, each of the 1200 tasks might write a file into every date folder (up to 1200 files per day). With it, each date is written by one task (one or a few files per folder). Caution: if one date is huge, that one task becomes slow — use \`repartition("date", F.col("site_id"))\` or a salt to spread it, or let Delta's optimized writes / OPTIMIZE handle compaction.

The report export produces exactly one \`part-00000-...csv\` inside the folder.`,
      questions: [
        {
          q: 'repartition vs coalesce?',
          a: '`repartition` does a full shuffle, can increase or decrease, and balances sizes. `coalesce` avoids a shuffle, can only decrease, and may create uneven partitions and reduce upstream parallelism.',
        },
        {
          q: 'What is the danger of `coalesce(1)`?',
          a: 'Because coalesce is narrow, the whole preceding stage may run as a single task on one core. Use `repartition(1)` if the upstream work is heavy, and only for small outputs.',
        },
        {
          q: 'partitionBy vs repartition?',
          a: '`repartition` changes in-memory partitions (tasks). `write.partitionBy` changes folder layout on disk for partition pruning when reading. They are often combined.',
        },
        {
          q: 'How big should a partition be?',
          a: 'Roughly 100-200 MB in memory, and at least 2-4 partitions per core so all cores stay busy.',
        },
      ],
      spoken: `"A partition is the unit of parallelism — one task per partition. repartition does a full shuffle and gives even partitions, up or down, or groups by a key; coalesce only reduces the count by merging neighbours with no shuffle, so it's cheap but can be uneven, and coalesce(1) can collapse the whole upstream stage into one task. partitionBy on write is different: it's the folder layout on disk, which lets reads skip folders. For sensor data I partition the table by date, and before writing I often repartition by the same column so each folder gets a few big files instead of hundreds of small ones."`,
      mistakes: [
        'Using `coalesce(1)` on a big, expensive pipeline to get one file — the whole job runs on one core.',
        'Writing with `partitionBy("device_id")` — tens of thousands of folders, each with tiny files.',
        'Calling `repartition(n)` before a `groupBy` on the same key — the groupBy shuffles again anyway.',
        'Follow-up trap: "Can coalesce increase partitions?" No; `coalesce(1000)` on 50 partitions stays at 50 (for DataFrames). Use `repartition`.',
      ],
      takeaway: 'repartition = shuffle to balance; coalesce = cheap merge down; partitionBy = folders on disk. Aim for ~128 MB partitions.',
    },
    {
      id: 'joins',
      title: 'Joins: Types and Strategies (Broadcast, Sort-Merge, Shuffle Hash)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Pick the right join type (inner, left, semi, anti...) and let Spark use a broadcast join when one side is small — it avoids shuffling the big side.',
      what: `A **join** combines two DataFrames on matching keys, like SQL joins or MongoDB \`$lookup\`.

**Join types** (\`df.join(other, on, how)\`):
- \`inner\` — only matching rows.
- \`left\` / \`right\` — all rows from one side, nulls where no match.
- \`full\` (\`outer\`) — all rows from both sides.
- \`left_semi\` — rows of the left that **have** a match (like \`WHERE EXISTS\`); only left columns.
- \`left_anti\` — rows of the left with **no** match (like \`WHERE NOT EXISTS\`). Great for "devices that sent no data".
- \`cross\` — every combination (dangerous).

**How Spark executes joins** (join strategies):
- **Broadcast hash join** — the small table is copied to **every executor**; each task joins its partition of the big table locally. **No shuffle of the big table.** Used automatically when one side is under \`spark.sql.autoBroadcastJoinThreshold\` (default **10 MB**), or when you add \`F.broadcast(small_df)\`.
- **Sort-merge join** — the default for two big tables: shuffle both by key, sort, then merge. Robust, but two shuffles and sorts.
- **Shuffle hash join** — shuffle both, build a hash table of the smaller side per partition. No sort; used when one side is moderately small.
- **Broadcast nested loop / cartesian** — for non-equi joins (e.g. \`ts BETWEEN start AND end\`) — can be very slow.

#### Deeper version
- Hints: \`df.hint("broadcast")\`, \`"merge"\`, \`"shuffle_hash"\`, \`"shuffle_replicate_nl"\`; SQL: \`/*+ BROADCAST(b) */\`.
- Broadcasting is limited by driver and executor memory: the small side is collected to the driver first, then sent out. The hard cap is 8 GB, but anything over a few hundred MB is risky. Broadcasting the wrong side (the big one) causes driver OOM.
- **AQE** can switch a sort-merge join to a broadcast join at runtime when it sees, after a filter, that one side is actually small — and it can split skewed partitions in sort-merge joins.
- Join on columns using a **list of names** (\`on=["building_id"]\`) to get one key column in the output. Joining with an expression (\`a.building_id == b.building_id\`) keeps both columns, and later \`select("building_id")\` fails as **ambiguous**.
- **Data skew** in joins (one building or one "unknown" device id with millions of rows) makes one task run forever — see the skew topic for salting and AQE skew join.
- **Range / interval joins** (match a reading to the tariff period it falls in, or the occupancy booking it overlaps) are non-equi. Add an equi-key (\`building_id\`) and if possible a time bucket key so Spark can still hash-join, then filter on the range.
- Duplicates on both sides multiply rows: 3 matching rows x 4 matching rows = 12 output rows. Always know the **grain** (what one row means) of each side before joining.`,
      why: `Pipelines enrich sensor readings with device and building metadata from Planon (the IWMS), tariffs, weather and calendars. The metadata tables are small, the readings are huge — the classic broadcast join case. Interviewers ask about join types, broadcast joins and how you'd speed up a slow join.`,
      analogy: `Matching wedding guests to tables. Broadcast join: give every usher a photocopy of the small seating chart so each can seat their queue of guests immediately. Sort-merge join: sort both the guest list and the chart alphabetically and walk down both together — fine when both lists are huge, but sorting takes time. Left anti join: "which invited guests did not show up?"`,
      code: [
        {
          title: 'Enrich readings with device metadata (broadcast)',
          lang: 'python',
          code: `import pyspark.sql.functions as F

devices = spark.table("iot.silver.devices")     # ~50k rows: device_id, building_id, floor, zone, device_type
readings = spark.table("iot.silver.readings")   # billions of rows

enriched = readings.join(
    F.broadcast(devices.select("device_id", "floor", "zone", "device_type")),
    on="device_id",          # string / list -> single key column in the output
    how="left")

enriched.explain()   # expect BroadcastHashJoin + BroadcastExchange, no Exchange on readings`,
        },
        {
          title: 'Semi and anti joins: who reported, who is silent?',
          lang: 'python',
          code: `today = readings.filter(F.col("ts") >= F.date_trunc("day", F.current_timestamp()))

reporting = devices.join(today.select("device_id").distinct(), "device_id", "left_semi")
silent    = devices.join(today.select("device_id"), "device_id", "left_anti")

silent.select("device_id", "building_id", "device_type").show()`,
        },
        {
          title: 'Ambiguous column trap and fix',
          lang: 'python',
          code: `r = readings.alias("r")
d = devices.alias("d")

joined = r.join(d, F.col("r.device_id") == F.col("d.device_id"), "inner")
# joined.select("device_id")   -> AnalysisException: ambiguous reference
fixed = joined.select("r.device_id", "r.value", "d.zone")`,
        },
      ],
      output: `The first plan shows \`BroadcastHashJoin\`: the 50k-row devices table is sent once to each executor and the billions of readings never shuffle for this join. A left join keeps readings from unknown devices (with null floor/zone) so you can spot unregistered sensors.

\`reporting\` lists devices that sent at least one reading today; \`silent\` lists devices with none — the basis for an "offline devices" alert.

The last block shows why aliases matter when joining on expressions.`,
      questions: [
        {
          q: 'What is a broadcast join and when does Spark use it?',
          a: 'The smaller table is copied to every executor so the big table can be joined locally without a shuffle. Spark does it automatically if a side is below `autoBroadcastJoinThreshold` (10 MB default), when you use `F.broadcast()`, or when AQE detects a small side at runtime.',
        },
        {
          q: 'What is the default join strategy for two large tables?',
          a: 'Sort-merge join: both sides are shuffled by the join key, sorted, and merged.',
        },
        {
          q: 'left_semi vs inner join?',
          a: 'left_semi returns only left-side columns and each left row at most once, if a match exists. An inner join returns columns from both sides and duplicates left rows for each match.',
        },
        {
          q: 'Why did my join return more rows than the left table?',
          a: 'The right side has several rows per key (it is not unique at that grain), so each left row matched multiple right rows. Deduplicate or aggregate the right side first.',
        },
        {
          q: 'What is the risk of broadcasting?',
          a: 'The table is collected to the driver and copied to every executor; if it is too big (or you broadcast the wrong side) you get driver or executor OOM and slow broadcasts.',
        },
      ],
      spoken: `"For join types, I mostly use inner and left, plus left_semi and left_anti, which are great for things like 'devices that sent nothing today'. For performance, the key question is the strategy. Joining billions of readings to a small device or building table from Planon, I broadcast the small side, so the big table isn't shuffled at all; Spark does this automatically under 10 MB, and AQE can switch at runtime. Two big tables use a sort-merge join, which shuffles and sorts both. I also check the grain of each side so the join doesn't multiply rows, and I join on column names to avoid ambiguous columns."`,
      mistakes: [
        'Joining a fact table to a dimension that is not unique per key — silently duplicates readings and inflates kWh.',
        'Raising `autoBroadcastJoinThreshold` to several GB "to make joins faster" — leads to driver OOM.',
        'Using an `inner` join with metadata and losing all readings from devices not yet registered in the IWMS.',
        'Follow-up trap: "How would you join readings to tariff periods (start/end timestamps)?" Equi-join on site and a day key, then filter `ts >= start AND ts < end`; avoid a pure range join that becomes a nested loop.',
      ],
      takeaway: 'Know your join type and grain; broadcast the small side; big-big joins sort-merge — watch for duplicates and skew.',
    },
    {
      id: 'window-functions',
      title: 'Window Functions: lag/lead, Rolling Averages, row_number Dedup',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Window functions compute a value per row using related rows (same device, ordered by time) without collapsing rows — perfect for deltas, rolling averages and dedup.',
      what: `A **window function** looks at a "window" of related rows for **each row** and returns one value per row. Unlike \`groupBy\`, it does **not** collapse rows.

You define the window with \`Window\`:
- \`partitionBy("device_id")\` — which rows belong together (like groups).
- \`orderBy("ts")\` — the order inside the group.
- optional **frame**: \`rowsBetween(-5, 0)\` (last 6 rows) or \`rangeBetween(-3600, 0)\` (values within the last hour of the ordering value).

Common functions:
- \`row_number()\`, \`rank()\`, \`dense_rank()\` — numbering within a group.
- \`lag(col, 1)\` / \`lead(col, 1)\` — value from the previous / next row.
- \`sum\`, \`avg\`, \`min\`, \`max\` over a frame — running totals and rolling averages.
- \`first\`, \`last(col, ignorenulls=True)\` — e.g. forward-fill.

#### Deeper version
- **Default frame gotcha:** with \`orderBy\` and no explicit frame, the frame is \`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\` — a **running** aggregate, and rows with the same ts are treated as peers. Without \`orderBy\`, it is the whole partition. Always state the frame for rolling metrics.
- **rows vs range:** \`rowsBetween(-5, 0)\` = last 6 rows regardless of time gaps (wrong if a sensor misses readings). \`rangeBetween(-3600, 0)\` over \`F.col("ts").cast("long")\` (epoch seconds) = all readings in the last hour of time — correct for irregular sensor data.
- **Cost:** a window with \`partitionBy\` shuffles by that key and **sorts** each partition. A window **without** \`partitionBy\` moves all data to **one partition** (Spark warns: "No Partition Defined for Window operation!") — a classic performance killer.
- A very large single partition (one chatty device with years of data) can spill; add a date to the partition key when the logic allows it.
- **Dedup with row_number** is preferred over \`dropDuplicates\` when you need to choose **which** duplicate to keep (e.g. latest ingestion).
- Meter readings are often **cumulative counters** (total kWh since install). Consumption = \`value - lag(value)\`. Handle **meter resets/rollovers** (delta < 0) and gaps.`,
      why: `Time-series sensor work is mostly window functions: consumption from cumulative meters, rate-of-change alarms, rolling averages to smooth noise, detecting stuck sensors (same value for N readings), and keeping the latest version of each reading. It is also one of the most common live-coding tasks in data interviews.`,
      analogy: `Reading a patient's chart. For each temperature entry, the nurse looks at the previous entry (lag) to see if it went up, and at the last few hours of entries (rolling average) to see the trend — but keeps every entry on the chart. groupBy would replace the whole chart with one summary line.`,
      code: [
        {
          title: 'Consumption from a cumulative meter with lag',
          lang: 'python',
          code: `from pyspark.sql import Window
import pyspark.sql.functions as F

w = Window.partitionBy("device_id").orderBy("ts")

consumption = (meter_readings                          # value = cumulative kWh counter
    .withColumn("prev_value", F.lag("value").over(w))
    .withColumn("prev_ts", F.lag("ts").over(w))
    .withColumn("delta_kwh", F.col("value") - F.col("prev_value"))
    .withColumn("delta_kwh",
        F.when(F.col("delta_kwh") < 0, None)           # meter reset/replacement -> mark unknown
         .otherwise(F.col("delta_kwh")))
    .withColumn("gap_min",
        (F.col("ts").cast("long") - F.col("prev_ts").cast("long")) / 60))`,
        },
        {
          title: 'Rolling 1-hour average (time-based) and dedup',
          lang: 'python',
          code: `from pyspark.sql import Window
import pyspark.sql.functions as F

w_1h = (Window.partitionBy("device_id")
              .orderBy(F.col("ts").cast("long"))      # epoch seconds
              .rangeBetween(-3600, 0))                 # last hour, inclusive

smoothed = temps.withColumn("temp_avg_1h", F.avg("value").over(w_1h))

# Keep the latest-ingested copy of each (device_id, ts)
w_dedup = Window.partitionBy("device_id", "ts").orderBy(F.col("ingested_at").desc())
deduped = (raw.withColumn("rn", F.row_number().over(w_dedup))
              .filter(F.col("rn") == 1)
              .drop("rn"))`,
        },
      ],
      output: `For a meter sending 100.0, 100.4, 101.0, 3.2 (meter replaced), 3.9, \`delta_kwh\` is null, 0.4, 0.6, null, 0.7 — the first row has no previous row, and the negative jump is marked unknown instead of producing -97.8 kWh. \`gap_min\` lets you flag missing data.

\`temp_avg_1h\` is the average of every reading from the same device in the 60 minutes up to and including that row, even if readings are irregular. \`deduped\` keeps exactly one row per (device, ts): the most recently ingested.`,
      questions: [
        {
          q: 'groupBy vs window function?',
          a: 'groupBy returns one row per group; a window function returns a value for every row using its group. Use windows when you need per-row context like previous value, rank or rolling average.',
        },
        {
          q: 'rowsBetween vs rangeBetween?',
          a: '`rowsBetween` counts physical rows; `rangeBetween` uses the value of the orderBy column (e.g. seconds). For irregular sensor data, a time range is correct; a row count is not.',
        },
        {
          q: 'row_number vs rank vs dense_rank?',
          a: 'For ties: row_number gives 1,2,3 (unique); rank gives 1,1,3 (gaps); dense_rank gives 1,1,2 (no gaps).',
        },
        {
          q: 'What happens with a window that has no partitionBy?',
          a: 'All rows go to a single partition and one task — very slow or OOM on big data. Spark logs a warning.',
        },
        {
          q: 'How do you dedup keeping the latest version?',
          a: '`row_number()` over a window partitioned by the business key and ordered by a version or ingestion timestamp descending, then keep `rn == 1`.',
        },
      ],
      spoken: `"Window functions compute a value for each row using related rows, without collapsing them. I define the window with partitionBy device and orderBy timestamp. For cumulative energy meters I use lag to compute the delta and treat negative deltas as meter resets. For rolling averages on sensors I use rangeBetween over the timestamp cast to seconds, because sensors are irregular and a row-based frame would be wrong when readings are missing. For deduplication I use row_number ordered by ingestion time and keep the first. I always set partitionBy — a window without it pulls everything into one task."`,
      mistakes: [
        'Relying on the default frame and getting a running total when you wanted a whole-partition total (or vice versa).',
        'Using `rowsBetween(-3, 0)` as "last hour" for sensors with irregular intervals.',
        'Forgetting that `lag` returns null on the first row and computing a null delta for every device\'s first reading without handling it.',
        'Follow-up trap: "How would you detect a stuck sensor?" Compare the value with lag; mark a change flag; use a running sum of change flags to form groups and count consecutive identical readings per group (the gaps-and-islands pattern).',
      ],
      takeaway: 'Window = per-row calculation over a partitioned, ordered set; use rangeBetween on time for sensors and row_number for dedup.',
    },
    {
      id: 'time-series-windows',
      title: 'Time-Series in Spark: to_timestamp, Time Zones, Tumbling and Sliding window()',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Parse timestamps correctly, keep them in UTC, and bucket readings into fixed time windows with F.window (tumbling or sliding) or date_trunc.',
      what: `Sensor data is **time-series** data: values over time. Three skills matter.

**1. Parsing time.** Devices send time as strings or epoch numbers.
- \`F.to_timestamp("ts_str", "yyyy-MM-dd HH:mm:ss")\` — string → timestamp (pattern letters are Java-style: \`yyyy\` year, \`MM\` month, \`dd\` day, \`HH\` 24-hour, \`mm\` minute, \`ss\` second, \`XXX\` zone offset).
- \`F.timestamp_seconds("epoch")\` or \`F.from_unixtime\` for epoch seconds; divide milliseconds by 1000 first. ISO strings with \`Z\` or \`+01:00\` parse with the default \`to_timestamp\`.

**2. Time zones.** A Spark \`TimestampType\` is an **instant** stored internally in UTC microseconds; it is **displayed** in the session time zone (\`spark.sql.session.timeZone\`). Best practice: store and compute in **UTC**; convert to the **building's local time** only for local reports ("energy on Monday in Malmö").
- \`F.from_utc_timestamp(ts, "Europe/Stockholm")\` — shift a UTC instant to the local wall-clock time.
- \`F.to_utc_timestamp(ts, tz)\` — the reverse.

**3. Bucketing time.**
- **Tumbling window** — fixed, non-overlapping buckets (00:00-00:15, 00:15-00:30). \`F.window("ts", "15 minutes")\`.
- **Sliding window** — fixed length that moves by a smaller step, so windows overlap. \`F.window("ts", "1 hour", "15 minutes")\` = a 1-hour window every 15 minutes (each reading lands in 4 windows).
- \`F.date_trunc("hour", "ts")\` — simple tumbling bucket for whole units.
- \`F.session_window("ts", "30 minutes")\` — groups events separated by gaps (e.g. occupancy sessions).

#### Deeper version
- \`F.window\` returns a **struct** with \`start\` and \`end\`; select \`window.start\`. Windows are aligned to the epoch (UTC) by default; a 1-day window starts at 00:00 **UTC**, not local midnight. For local days, convert to local time first and use \`to_date\`, or pass a \`startTime\` offset (it does not handle DST changes).
- **Daylight saving time (DST):** a local day can have 23 or 25 hours. Computing "daily kWh" in local time is correct only if you convert per building with its IANA zone (e.g. \`Europe/Stockholm\`) stored in building metadata, not a fixed offset.
- **Spark 3.4+** has \`TIMESTAMP_NTZ\` (no time zone, wall-clock) alongside the default \`TIMESTAMP\` (\`TIMESTAMP_LTZ\`). BMS systems often send local wall-clock times without an offset — parse them as local for that building, then convert to UTC explicitly with \`to_utc_timestamp(ts, building_tz)\`.
- Spark 3.0 switched to the **Proleptic Gregorian calendar** and a stricter datetime parser; some old patterns fail. \`spark.sql.legacy.timeParserPolicy=LEGACY\` restores old behaviour (a migration crutch, not a fix).
- **Gaps:** \`F.window\` only produces windows that have data. To show "no data" intervals, generate a full time spine (\`F.sequence(start, end, F.expr("INTERVAL 15 MINUTES"))\` + \`explode\`) and left join.`,
      why: `Every IoT KPI is time-bucketed: 15-minute energy intervals (common for meters and utility billing), hourly occupancy, daily totals per building in local time. Time-zone and DST mistakes are the most common silent bugs in multi-country building portfolios like IKEA's.`,
      analogy: `Tumbling windows are pages in a diary — each day has its own page and nothing overlaps. Sliding windows are a moving magnifying glass of one hour that you shift 15 minutes at a time — each event is seen several times. Time zones: store every diary entry in "London-at-sea time" (UTC), and translate to Stockholm or Bengaluru time only when someone local reads it.`,
      code: [
        {
          title: 'Parse, normalise to UTC, and bucket into 15-minute windows',
          lang: 'python',
          code: `import pyspark.sql.functions as F

spark.conf.set("spark.sql.session.timeZone", "UTC")

parsed = (raw
    # ISO string with offset, e.g. "2024-03-31T01:59:30+01:00"
    .withColumn("ts", F.to_timestamp("ts_str"))
    # epoch milliseconds from another device family
    .withColumn("ts", F.coalesce("ts", F.timestamp_seconds(F.col("epoch_ms") / 1000))))

kwh_15m = (parsed
    .filter(F.col("metric") == "kwh_delta")
    .groupBy("building_id", F.window("ts", "15 minutes"))
    .agg(F.sum("value").alias("kwh"))
    .select("building_id",
            F.col("window.start").alias("interval_start"),
            F.col("window.end").alias("interval_end"),
            "kwh"))`,
        },
        {
          title: 'Sliding window and local-day totals per building time zone',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# 1-hour average CO2, recomputed every 15 minutes (overlapping windows)
co2_sliding = (parsed.filter(F.col("metric") == "co2_ppm")
    .groupBy("building_id", F.window("ts", "1 hour", "15 minutes"))
    .agg(F.avg("value").alias("avg_co2")))

# Daily kWh in each building's local calendar day (handles DST via IANA zone names)
local_daily = (kwh_15m
    .join(F.broadcast(buildings.select("building_id", "tz")), "building_id")   # tz e.g. "Europe/Stockholm"
    .withColumn("local_ts", F.from_utc_timestamp("interval_start", F.col("tz")))
    .groupBy("building_id", F.to_date("local_ts").alias("local_date"))
    .agg(F.sum("kwh").alias("kwh")))`,
        },
      ],
      output: `\`parsed.ts\` is a proper timestamp in UTC whichever format the device used. \`kwh_15m\` has one row per building per 15-minute slot that had data, with start and end of each slot.

\`co2_sliding\` has overlapping 1-hour windows starting every 15 minutes, so each reading contributes to four windows. \`local_daily\` groups by the building's own calendar day: on the DST change day in Stockholm that day has 23 hours of intervals, which is correct.`,
      questions: [
        {
          q: 'Tumbling vs sliding window?',
          a: 'Tumbling windows are fixed-size and non-overlapping, so each event belongs to exactly one. Sliding windows have a size and a smaller slide, so they overlap and an event belongs to several.',
        },
        {
          q: 'How does Spark store timestamps?',
          a: '`TimestampType` is an instant stored as microseconds since the epoch in UTC; it is displayed and parsed using `spark.sql.session.timeZone`. Spark 3.4+ also has `TIMESTAMP_NTZ` for wall-clock times without a zone.',
        },
        {
          q: 'How do you compute daily totals in each building\'s local time?',
          a: 'Keep data in UTC, join the building\'s IANA time zone, convert with `from_utc_timestamp(ts, tz)`, then group by `to_date` of the local timestamp. This handles DST correctly.',
        },
        {
          q: 'How do you show intervals with no data?',
          a: 'Generate a complete time spine with `sequence` + `explode` per building and left join the aggregated data onto it.',
        },
      ],
      spoken: `"For sensor time-series I first parse timestamps properly — to_timestamp with a pattern or ISO offset, timestamp_seconds for epochs — and keep everything in UTC by setting the session time zone. For bucketing I use F.window: tumbling windows like 15 minutes for energy intervals, sliding windows like a one-hour average every 15 minutes for CO2. For daily KPIs per building, I convert from UTC to the building's IANA time zone before taking the date, because a 1-day window is aligned to UTC midnight and DST days have 23 or 25 hours. And if a dashboard must show gaps, I build a time spine and left join."`,
      mistakes: [
        'Using a fixed offset like `+01:00` instead of an IANA zone — wrong half the year because of DST.',
        'Grouping by `F.window("ts", "1 day")` and calling it the local day — it is the UTC day.',
        'Parsing `"MM"` vs `"mm"` wrong: `MM` is month, `mm` is minute; `HH` is 24-hour, `hh` is 12-hour.',
        'Follow-up trap: "A BMS sends local time with no offset; what do you do?" Parse it as wall-clock time, then `to_utc_timestamp(ts, building_tz)`; beware the ambiguous hour when clocks go back.',
      ],
      takeaway: 'Parse carefully, store UTC, bucket with F.window, convert to each building\'s IANA zone only for local reporting.',
    },
    {
      id: 'nested-json-iot',
      title: 'Nested Data: JSON Payloads, structs, arrays, from_json and explode',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Parse IoT JSON strings with from_json and a schema, reach into structs with dot paths, and turn arrays into rows with explode.',
      what: `IoT gateways usually send **JSON** messages, often nested: a device header plus an **array** of measurements. Spark has three complex types:

- **struct** — a nested object (like a JS object with fixed keys). Access with \`F.col("payload.device.id")\`.
- **array** — a list (like a JS array). \`explode\` turns each element into its own row.
- **map** — key/value pairs with dynamic keys (like a JS object used as a dictionary). Access with \`F.col("m")["co2"]\`.

Key functions:
- \`F.from_json(col, schema)\` — parse a JSON **string column** into a struct (e.g. the Kafka \`value\`).
- \`F.to_json(col)\` — the reverse.
- \`F.explode(arr)\` — one row per element; rows with empty/null arrays **disappear**. \`F.explode_outer\` keeps them with null.
- \`F.posexplode\` — also gives the element's position.
- \`F.get_json_object(col, "$.a.b")\` — pull one field by JSON path without a full schema (slower, returns string).
- \`F.schema_of_json(sample)\` — derive a schema from one example string.
- \`select("payload.*")\` — flatten a struct into top-level columns.

#### Deeper version
- \`from_json\` with a bad or mismatched string returns **null** (PERMISSIVE). Count those nulls and keep the raw string in bronze so you can re-parse later.
- Higher-order functions avoid exploding when you only need to transform or filter inside an array: \`F.transform(arr, lambda x: x * 1000)\`, \`F.filter(arr, lambda m: m["name"] == "co2")\`, \`F.aggregate\`, \`F.exists\`. These run in the JVM — no Python per element.
- \`explode\` multiplies rows; doing it before a filter can blow up data volume. Filter early, or filter inside the array with \`F.filter\` first.
- Schema drift: new firmware adds fields. With an explicit \`from_json\` schema, unknown fields are simply ignored (safe). Spark 4.0 adds a \`VARIANT\` type for semi-structured JSON (Databricks also supports it) — mention as newer, not Spark 3.5.
- Maps are good when keys are dynamic (BACnet point names, Modbus register names), structs when keys are known.`,
      why: `Most IoT ingestion code is "parse the message, flatten it, one row per measurement". Doing it with \`from_json\` + \`explode\` instead of Python \`json.loads\` in a UDF is both the fast and the expected answer.`,
      analogy: `A delivery box (the JSON message) has a label on the outside (device id, timestamp) and a bag of items inside (the measurements array). \`from_json\` opens the box and reads the label properly. \`explode\` takes each item out of the bag and puts it on its own shelf with a copy of the label, so every item knows where it came from.`,
      code: [
        {
          title: 'Parse a gateway message and get one row per measurement',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# Example raw message (string column "body"):
# {"gw":"gw-17","site":"STO-01","ts":"2024-03-01T08:00:00Z",
#  "points":[{"dev":"ahu-3","name":"supply_temp_c","v":18.4},
#            {"dev":"ahu-3","name":"fan_speed_pct","v":62}]}

msg_schema = """
  gw STRING, site STRING, ts STRING,
  points ARRAY<STRUCT<dev: STRING, name: STRING, v: DOUBLE>>
"""

parsed = raw.withColumn("msg", F.from_json("body", msg_schema))

bad = parsed.filter(F.col("msg").isNull())          # unparsable messages -> quarantine

readings = (parsed.filter(F.col("msg").isNotNull())
    .select(
        F.col("msg.gw").alias("gateway_id"),
        F.col("msg.site").alias("site_id"),
        F.to_timestamp("msg.ts").alias("ts"),
        F.explode("msg.points").alias("p"))
    .select("gateway_id", "site_id", "ts",
            F.col("p.dev").alias("device_id"),
            F.col("p.name").alias("metric"),
            F.col("p.v").alias("value")))`,
        },
        {
          title: 'Work inside arrays without exploding',
          lang: 'python',
          code: `import pyspark.sql.functions as F

with_flags = parsed.select(
    "msg.gw",
    F.filter("msg.points", lambda p: p["name"].startswith("supply_temp")).alias("temps"),
    F.exists("msg.points", lambda p: p["v"].isNull()).alias("has_missing"),
    F.size("msg.points").alias("n_points"))`,
        },
      ],
      output: `The sample message becomes two rows:

\`\`\`text
gateway_id | site_id | ts                  | device_id | metric         | value
gw-17      | STO-01  | 2024-03-01 08:00:00 | ahu-3     | supply_temp_c  | 18.4
gw-17      | STO-01  | 2024-03-01 08:00:00 | ahu-3     | fan_speed_pct  | 62.0
\`\`\`

Messages that are not valid JSON (or do not fit the schema) give \`msg = null\` and go to \`bad\`. The second block keeps one row per message but filters the array in place, checks if any value is missing, and counts points — all without Python.`,
      questions: [
        {
          q: 'How do you parse a JSON string column?',
          a: '`F.from_json(col, schema)` with an explicit StructType or DDL schema, then select nested fields with dot notation or `struct.*`.',
        },
        {
          q: 'explode vs explode_outer?',
          a: '`explode` drops rows whose array is null or empty; `explode_outer` keeps them with a null element.',
        },
        {
          q: 'struct vs map?',
          a: 'A struct has fixed, typed fields known in the schema. A map has dynamic keys with one value type — useful when point names vary by device.',
        },
        {
          q: 'Why not parse JSON in a Python UDF with json.loads?',
          a: 'It sends every row to a Python worker and back, losing Catalyst optimisation. `from_json` runs in the JVM and is much faster.',
        },
      ],
      spoken: `"IoT messages are usually nested JSON — a header and an array of points. I parse the string with from_json and an explicit schema, pull header fields with dot paths, and explode the points array to get one row per measurement. Rows where from_json returns null go to a quarantine table. If I just need to filter or transform inside the array, I use higher-order functions like filter, transform and exists, which stay in the JVM. I use maps when point names are dynamic, and explode_outer when empty arrays must still show up."`,
      mistakes: [
        'Using `explode` and silently losing messages with an empty points array.',
        'Relying on `get_json_object` for many fields — it re-parses the string for each call; parse once with `from_json`.',
        'Using `schema_of_json` on one sample in production — the next message may have extra or missing fields; maintain the schema explicitly.',
        'Follow-up trap: "What does from_json do with fields not in the schema?" Ignores them. Fields in the schema but missing in the JSON become null.',
      ],
      takeaway: 'from_json with an explicit schema, dot paths for structs, explode for arrays, higher-order functions to avoid exploding.',
    },
    {
      id: 'udfs-vs-builtins',
      title: 'UDFs vs pandas UDFs vs Built-in Functions',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Built-in functions run inside the JVM and are optimised; Python UDFs move every row to Python and back; pandas UDFs use Arrow batches and are the fast fallback.',
      what: `A **UDF** (User-Defined Function) lets you run your own Python function on a column.

Three options, from fastest to slowest:
1. **Built-in functions** (\`pyspark.sql.functions\`: \`when\`, \`regexp_extract\`, \`date_trunc\`, \`from_json\`, \`transform\`...) — run inside the JVM, visible to the Catalyst optimiser, code-generated. **Always try these first.**
2. **pandas UDF** (vectorised UDF, \`@F.pandas_udf\`) — Spark sends data to Python in **batches** using **Apache Arrow** (a fast columnar memory format), and your function processes a whole **pandas Series** at once with vectorised numpy/pandas code. Often 10-100x faster than plain UDFs.
3. **Plain Python UDF** (\`@F.udf\`) — Spark serialises **every row** (pickle), sends it to a Python worker process, calls your function once per row, and sends the result back. Slow, and a **black box** to the optimiser.

#### Deeper version
Why UDFs hurt beyond raw speed:
- Catalyst cannot see inside, so it cannot push filters through them, reorder them, or prune columns used inside them.
- No whole-stage code generation across the UDF.
- Extra Python worker memory per executor (\`spark.executor.memoryOverhead\` / \`spark.executor.pyspark.memory\`), a common source of container kills.
- Nulls: your Python function receives \`None\` and must handle it.
- Declared return type must match; a mismatch silently gives null.

**Spark 3.5** added **Arrow-optimised Python UDFs** (\`@F.udf(returnType, useArrow=True)\` or \`spark.sql.execution.pythonUDF.arrow.enabled=true\`), which speed up plain UDF serialisation — still row-by-row in Python, but cheaper transfer.

Other pandas-based APIs:
- \`groupBy(...).applyInPandas(func, schema)\` — run a pandas function per group (e.g. fit a small model or resample per device). Each group must fit in one executor's memory.
- \`mapInPandas\` — process batches of a partition as pandas DataFrames.

Good UDF use cases: calling a Python library with no Spark equivalent (a psychrometric/dew-point library, an ML model's \`predict\`, a protocol decoder). Bad use cases: string cleaning, if/else, date math, JSON parsing — all have built-ins.`,
      why: `"Why is my PySpark job slow?" — very often a Python UDF doing what a built-in could. Interviewers want to hear the order of preference (built-in > pandas UDF > Python UDF) and the reason (JVM execution, optimiser visibility, serialisation cost).`,
      analogy: `A factory line run by robots (the JVM). A built-in function is a robot step — fast and part of the line. A Python UDF is shipping each product one by one to a craftsman in another building and waiting for it to come back. A pandas UDF ships a full pallet at once to the craftsman, who works on the whole pallet with power tools — much better, but still a trip.`,
      code: [
        {
          title: 'The same logic three ways',
          lang: 'python',
          code: `import pyspark.sql.functions as F
import pandas as pd

# 1) Python UDF: slow, row by row
@F.udf("string")
def comfort_udf(temp):
    if temp is None:
        return None
    return "cold" if temp < 19 else ("warm" if temp > 25 else "ok")

# 2) Built-in: fast, optimisable  <- prefer this
comfort_builtin = (F.when(F.col("value") < 19, "cold")
                    .when(F.col("value") > 25, "warm")
                    .when(F.col("value").isNotNull(), "ok"))

df1 = temps.withColumn("comfort", comfort_udf("value"))
df2 = temps.withColumn("comfort", comfort_builtin)`,
        },
        {
          title: 'pandas UDF for real math with no built-in (dew point)',
          lang: 'python',
          code: `import numpy as np
import pandas as pd
import pyspark.sql.functions as F

@F.pandas_udf("double")
def dew_point_c(temp_c: pd.Series, rh_pct: pd.Series) -> pd.Series:
    # Magnus formula, vectorised over a whole Arrow batch
    a, b = 17.62, 243.12
    gamma = np.log(rh_pct / 100.0) + (a * temp_c) / (b + temp_c)
    return (b * gamma) / (a - gamma)

zone_climate = zone_climate.withColumn("dew_point_c", dew_point_c("temp_c", "rh_pct"))`,
        },
        {
          title: 'Per-device pandas logic with applyInPandas',
          lang: 'python',
          code: `import pandas as pd

def resample_15min(pdf: pd.DataFrame) -> pd.DataFrame:
    pdf = pdf.set_index("ts").sort_index()
    out = pdf["value"].resample("15min").mean().interpolate(limit=2).reset_index()
    out["device_id"] = pdf["device_id"].iloc[0]
    return out[["device_id", "ts", "value"]]

resampled = (temps.select("device_id", "ts", "value")
    .groupBy("device_id")
    .applyInPandas(resample_15min, schema="device_id string, ts timestamp, value double"))`,
        },
      ],
      output: `\`df1\` and \`df2\` give the same \`comfort\` column, but \`df2\` stays in the JVM and in \`explain()\` appears inside the generated code; \`df1\` shows a \`BatchEvalPython\` node and typically runs several times slower.

The pandas UDF computes dew point for a whole batch of rows (thousands at a time) with numpy. \`applyInPandas\` resamples each device's series to 15 minutes and fills up to two missing slots by interpolation — logic that is awkward in pure Spark — as long as one device's data fits in memory.`,
      questions: [
        {
          q: 'Why are Python UDFs slow?',
          a: 'Each row is serialised from the JVM to a Python worker and back, the function runs per row in the Python interpreter, and the optimiser cannot see inside the UDF to push filters or generate code.',
        },
        {
          q: 'What is a pandas UDF and why is it faster?',
          a: 'A vectorised UDF that receives pandas Series in batches transferred with Apache Arrow, so serialisation is columnar and the function can use vectorised numpy/pandas operations.',
        },
        {
          q: 'When is a UDF justified?',
          a: 'When no built-in can express the logic: a Python library call (ML model, domain formula library, protocol decoding). Even then prefer a pandas UDF.',
        },
        {
          q: 'What is applyInPandas?',
          a: 'A grouped-map operation: Spark shuffles by the group key and passes each group as a pandas DataFrame to your function, which returns a pandas DataFrame matching a declared schema.',
        },
      ],
      spoken: `"My order of preference is built-in functions, then pandas UDFs, then plain Python UDFs. Built-ins run in the JVM, get whole-stage code generation and are visible to Catalyst. A plain Python UDF ships every row to a Python worker and back and is a black box to the optimiser. A pandas UDF transfers Arrow batches and lets me use vectorised numpy, so it's much faster. I use them only when there's no built-in — for example a dew-point formula or a model's predict — and applyInPandas for per-device logic like resampling, as long as each group fits in memory."`,
      mistakes: [
        'Writing UDFs for string trimming, regex, dates or JSON — built-ins exist for all of these.',
        'Forgetting that the UDF receives `None` for nulls and crashing on `None < 19`.',
        'Declaring the wrong return type (e.g. "int" but returning floats) and getting silent nulls.',
        'Follow-up trap: "Your applyInPandas job OOMs on one executor — why?" One group (a chatty device or a huge site) is too big for memory; split by device and day, or redesign with built-ins.',
      ],
      takeaway: 'Built-ins first, pandas UDF if you must, plain Python UDF last — every UDF is a black box the optimiser cannot help with.',
    },
    {
      id: 'spark-sql-temp-views',
      title: 'Spark SQL and Temp Views',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Register DataFrames as temp views and query them with SQL; SQL and the DataFrame API compile to the same optimised plan.',
      what: `**Spark SQL** lets you query DataFrames and tables with normal SQL. You can mix it freely with Python.

- \`df.createOrReplaceTempView("readings")\` — gives a DataFrame a name for SQL, visible only in **this SparkSession**. It is **not** saved data; it is just a named query plan.
- \`df.createOrReplaceGlobalTempView("x")\` — visible to all sessions of the same app, via \`global_temp.x\`.
- \`spark.sql("SELECT ...")\` — returns a DataFrame.
- **Tables** (\`saveAsTable\`, \`CREATE TABLE\`) are persistent: stored files plus metadata in a **catalog** (Hive metastore, or **Unity Catalog** on Databricks with names like \`catalog.schema.table\`).

Spark SQL supports standard SQL plus extras: \`QUALIFY\` (Databricks SQL; not in open-source Spark 3.5), window functions, \`LATERAL VIEW explode\`, \`PIVOT\`, higher-order functions, \`MERGE INTO\` (with Delta), \`CTE\`s (\`WITH\`).

#### Deeper version
- SQL and DataFrame code go through the **same** parser → analyser → Catalyst → physical plan. Performance is identical; choose by readability. Analysts and BI tools (Power BI, Looker) speak SQL, so shared logic often lives as SQL views.
- **Parameterised queries** (Spark 3.4+): \`spark.sql("SELECT * FROM readings WHERE site_id = :site", args={"site": "STO-01"})\`. Avoid f-string interpolation of user input — it is SQL injection, just like in Node.
- Temp views are re-evaluated every time they are queried (unless the DataFrame is cached). \`CACHE TABLE x\` caches a view or table.
- A **persistent view** (\`CREATE VIEW\`) is stored in the catalog and can only reference persistent tables, not temp views.
- \`spark.table("iot.silver.readings")\` and \`spark.sql("SELECT * FROM iot.silver.readings")\` are equivalent.`,
      why: `Many Databricks teams write transformations in SQL (including declarative pipelines), and interviews often include a "write this in Spark SQL" question. Mixing SQL for set logic and Python for orchestration is the normal Databricks workflow.`,
      analogy: `A temp view is a sticky note with a name on a pile of papers on your desk: you can say "the readings pile" in conversation, but the sticky note leaves with you when your session ends, and nobody else sees it. A table is a labelled folder in the shared office cabinet.`,
      code: [
        {
          title: 'Mix Python and SQL',
          lang: 'python',
          code: `readings.createOrReplaceTempView("readings")
spark.table("iot.silver.buildings").createOrReplaceTempView("buildings")

peak = spark.sql("""
    WITH hourly AS (
        SELECT building_id,
               date_trunc('hour', ts) AS hour,
               AVG(value)             AS avg_occupancy
        FROM readings
        WHERE metric = 'occupancy_pct'
        GROUP BY building_id, date_trunc('hour', ts)
    ),
    ranked AS (
        SELECT h.*, b.site_id,
               ROW_NUMBER() OVER (PARTITION BY h.building_id ORDER BY avg_occupancy DESC) AS rn
        FROM hourly h JOIN buildings b USING (building_id)
    )
    SELECT site_id, building_id, hour, avg_occupancy
    FROM ranked WHERE rn = 1
""")

peak.filter("site_id = 'STO-01'").show()   # back in the DataFrame API`,
        },
        {
          title: 'Parameterised query (no string concatenation)',
          lang: 'python',
          code: `site = "STO-01"
df = spark.sql(
    "SELECT * FROM readings WHERE site_id = :site AND ts >= :since",
    args={"site": site, "since": "2024-03-01"})`,
        },
      ],
      output: `\`peak\` is a DataFrame with one row per building: the hour with the highest average occupancy and its value, plus the site. Then we continue in Python with \`filter\`. The second block safely binds parameters (Spark 3.4+), so a malicious \`site\` string cannot change the query.`,
      questions: [
        {
          q: 'Is Spark SQL slower or faster than the DataFrame API?',
          a: 'Neither. Both are compiled by Catalyst into the same physical plan.',
        },
        {
          q: 'Temp view vs global temp view vs table?',
          a: 'A temp view lives in one SparkSession; a global temp view is shared across sessions of the same application under `global_temp`; a table is persisted in storage and registered in a catalog.',
        },
        {
          q: 'Does creating a temp view store data?',
          a: 'No. It only names a logical plan; each query re-runs it unless the data is cached.',
        },
      ],
      spoken: `"Spark SQL and the DataFrame API are two front-ends to the same engine — they produce the same optimised plan. I register DataFrames with createOrReplaceTempView, which is session-scoped and stores nothing, and query them with spark.sql, which returns a DataFrame I can keep transforming in Python. Persistent tables live in the catalog — Unity Catalog on Databricks. I use SQL where it's clearer, like CTEs and window queries, and I pass parameters with the args argument rather than string formatting to avoid injection."`,
      mistakes: [
        'Expecting a temp view to survive a cluster restart or be visible from another notebook session.',
        'Building SQL with f-strings from user or API input — SQL injection.',
        'Using Databricks-only syntax like `QUALIFY` in code meant to run on open-source Spark 3.5.',
        'Follow-up trap: "Can a permanent view reference a temp view?" No — persistent views can only reference persistent objects.',
      ],
      takeaway: 'Temp views name a plan for SQL in one session; SQL and DataFrames are the same engine — pick whichever reads better.',
    },
    {
      id: 'caching-persist',
      title: 'Caching and Persist',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'cache()/persist() keep a computed DataFrame in executor memory/disk so later actions reuse it — useful only when reused, and you must unpersist.',
      what: `By default, each action re-computes the DataFrame from the source (see lazy evaluation). **Caching** stores the computed result on the executors so the **next** actions reuse it.

- \`df.cache()\` — keep it using the default storage level (memory, spilling to disk).
- \`df.persist(StorageLevel.X)\` — choose where: \`MEMORY_ONLY\`, \`MEMORY_AND_DISK\`, \`DISK_ONLY\`, with \`_2\` variants that keep two copies.
- \`df.unpersist()\` — free it.

Caching is **lazy**: it happens on the first action after \`cache()\`.

Use it when:
- the same DataFrame feeds **several actions** (e.g. write three different aggregates from one cleaned dataset),
- iterative algorithms (ML loops),
- an expensive step (a big join) is reused.

Do **not** cache everything: memory used for cache is memory not available for shuffles and joins.

#### Deeper version
- For DataFrames, the default level is memory-and-disk (shown as \`MEMORY_AND_DISK\` or \`MEMORY_AND_DISK_DESER\` depending on the version); for RDDs, \`cache()\` is \`MEMORY_ONLY\`. Cached DataFrames are stored in Spark's compressed **columnar** in-memory format.
- If a partition does not fit and the level is MEMORY_ONLY, it is recomputed when needed; with MEMORY_AND_DISK it spills to local disk.
- The **Storage** tab of the Spark UI shows what is cached and what fraction is in memory.
- Partial caching trap: \`df.cache(); df.show()\` caches only the partitions \`show\` touched. Use \`df.count()\` (or a write) to materialise fully if you need it.
- \`checkpoint()\` (and \`localCheckpoint()\`) writes the data and **truncates lineage** — useful for very long iterative plans; caching keeps the lineage.
- On Databricks, the **disk cache** (formerly "Delta cache") automatically caches remote Parquet/Delta file data on worker local SSDs — often better than manual \`cache()\` for repeated reads of tables. Serverless compute restricts the cache APIs; check current docs.
- Often, writing an intermediate Delta table is better than a cache: it survives failures and can be reused by other jobs.`,
      why: `Caching wrongly is common in notebooks: everything is cached "for speed", memory fills, shuffles spill and the job gets slower. Interviewers ask "when would you cache?" to see if you understand lazy evaluation and memory trade-offs.`,
      analogy: `Cooking for a week. If three recipes all need chopped onions, chop them once and keep them in the fridge (cache) instead of chopping three times. But do not fill the fridge with everything you might maybe use — there is no room left for the things you actually need, and you have to throw them out (unpersist) when done.`,
      code: [
        {
          title: 'Cache a cleaned dataset reused by several outputs',
          lang: 'python',
          code: `from pyspark import StorageLevel
import pyspark.sql.functions as F

clean = (spark.table("iot.bronze.readings")
    .filter(F.col("value").isNotNull())
    .dropDuplicates(["device_id", "metric", "ts"])
    .join(F.broadcast(spark.table("iot.silver.devices")), "device_id"))

clean.persist(StorageLevel.MEMORY_AND_DISK)
clean.count()                       # materialise the cache once

clean.groupBy("building_id").agg(F.sum("value")).write.mode("overwrite").saveAsTable("iot.gold.kwh_by_building")
clean.groupBy("zone").agg(F.avg("value")).write.mode("overwrite").saveAsTable("iot.gold.avg_by_zone")
clean.filter(F.col("value") > 1000).write.mode("append").saveAsTable("iot.gold.alarms")

clean.unpersist()                   # free executor memory`,
        },
      ],
      output: `Without caching, the three writes would read bronze, dedup and join **three times**. With \`persist\` + \`count()\`, the cleaned data is computed once, held in executor memory (spilling to disk if needed), and the three writes read from the cache. The Storage tab shows \`clean\` with its size and fraction cached. \`unpersist()\` frees the memory for later stages.`,
      questions: [
        {
          q: 'cache vs persist?',
          a: '`cache()` is `persist()` with the default storage level. `persist()` lets you choose (memory only, memory and disk, disk only, replicated).',
        },
        {
          q: 'When should you not cache?',
          a: 'When the DataFrame is used only once, when it is huge relative to cluster memory, or when the source is already fast to read (e.g. Databricks disk cache on Delta). Unnecessary caching steals memory from shuffles.',
        },
        {
          q: 'Is cache an action?',
          a: 'No, it is lazy. Data is cached by the next action, and only the partitions that action computes.',
        },
        {
          q: 'cache vs checkpoint?',
          a: 'Cache keeps lineage and can be evicted; checkpoint writes data to reliable storage and cuts the lineage, useful for very long plans or iterative jobs.',
        },
      ],
      spoken: `"Because Spark is lazy, every action recomputes from the source, so if one expensive DataFrame feeds several actions I persist it, materialise it with one action, and unpersist when done. For DataFrames the default is memory and disk. I don't cache by reflex, because cache memory competes with execution memory for shuffles and joins, and on Databricks the disk cache already speeds up repeated Delta reads. If the intermediate result matters beyond this job, I write it as a Delta table instead — that survives failures and others can reuse it."`,
      mistakes: [
        'Caching a DataFrame and using it once — pure overhead.',
        'Never calling `unpersist()` in long notebooks and wondering why later jobs spill.',
        'Caching before a filter instead of after — caching far more data than needed.',
        'Follow-up trap: "I cached and then called show(); why is the next count still slow?" `show` only materialised a few partitions; the rest were computed (and cached) during the count.',
      ],
      takeaway: 'Cache only what is reused, materialise it once, and unpersist — memory for cache is memory taken from execution.',
    },
    {
      id: 'testing-pyspark',
      title: 'Testing PySpark Code (pytest, Local SparkSession, DataFrame Asserts)',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Write transformations as pure functions DataFrame-in/DataFrame-out, test them with pytest and a local SparkSession, and compare results with assertDataFrameEqual or chispa.',
      what: `Testing Spark code is like testing an Express handler: isolate the logic, feed it small known input, check the output.

1. **Structure code as functions**: \`def add_comfort_band(df: DataFrame) -> DataFrame\`. No reading or writing inside — I/O stays at the edges (like keeping DB calls out of pure business logic).
2. **One local SparkSession for the test run**: a **pytest fixture** with \`scope="session"\` builds \`SparkSession.builder.master("local[2]")\`. Starting Spark takes seconds, so do it once.
3. **Small input DataFrames** built with \`spark.createDataFrame(rows, schema)\`, covering edge cases: nulls, duplicates, meter resets, DST days, late data.
4. **Compare DataFrames**:
   - \`pyspark.testing.assertDataFrameEqual(actual, expected)\` — built in since **Spark 3.5**; ignores row order by default, supports float tolerance (\`rtol\`/\`atol\`).
   - \`pyspark.testing.assertSchemaEqual\`.
   - **chispa** (popular third-party library): \`assert_df_equality(a, b, ignore_row_order=True)\`, \`assert_approx_df_equality\`.

#### Deeper version
- Test speed: set \`spark.sql.shuffle.partitions\` to 1-2 in tests (200 tiny tasks per shuffle makes tests slow), disable the UI (\`spark.ui.enabled=false\`).
- Test **behaviour, not Spark**: dedup keeps the latest, consumption handles resets, time zone conversion gives the right local day.
- Integration tests: run the pipeline end-to-end on a small sample against a temp folder (\`tmp_path\` fixture) with Delta, check row counts and data-quality rules.
- On Databricks, run unit tests with **Databricks Connect** from your IDE or in CI (GitHub Actions / Azure DevOps) with a local Spark; package code as a wheel and deploy with **Databricks Asset Bundles** (\`databricks bundle\`). Keep notebooks thin and logic in importable modules.
- Data-quality checks in production (expectations in Lakeflow Declarative Pipelines — formerly Delta Live Tables — or libraries like Great Expectations/DQX) complement unit tests; they test the **data**, not the code.`,
      why: `The JD explicitly asks for automated testing and CI/CD. Interviewers check whether your PySpark code is testable (functions, not one 500-line notebook) and whether you know the tooling.`,
      analogy: `A chef testing a new sauce does not cook for 500 guests to see if it tastes right. They make one spoonful with measured ingredients (small DataFrame), taste it against the expected flavour (assert equality), and only then scale it up for the restaurant (the cluster).`,
      code: [
        {
          title: 'Transformation module (src/energy/transforms.py)',
          lang: 'python',
          code: `from pyspark.sql import DataFrame, Window
import pyspark.sql.functions as F

def consumption_from_counter(df: DataFrame) -> DataFrame:
    """Cumulative meter -> per-interval consumption. Negative jumps (resets) become null."""
    w = Window.partitionBy("device_id").orderBy("ts")
    delta = F.col("value") - F.lag("value").over(w)
    return (df.withColumn("kwh", F.when(delta >= 0, delta))
              .filter(F.col("kwh").isNotNull())
              .select("device_id", "ts", "kwh"))`,
        },
        {
          title: 'pytest with a session fixture (tests/test_transforms.py)',
          lang: 'python',
          code: `from datetime import datetime
import pytest
from pyspark.sql import SparkSession
from pyspark.testing import assertDataFrameEqual   # Spark 3.5+
from energy.transforms import consumption_from_counter

@pytest.fixture(scope="session")
def spark():
    s = (SparkSession.builder.master("local[2]").appName("tests")
         .config("spark.sql.shuffle.partitions", "2")
         .config("spark.ui.enabled", "false")
         .config("spark.sql.session.timeZone", "UTC")
         .getOrCreate())
    yield s
    s.stop()

def test_handles_meter_reset(spark):
    t = lambda m: datetime(2024, 3, 1, 8, m)
    src = spark.createDataFrame(
        [("m1", t(0), 100.0), ("m1", t(15), 100.4), ("m1", t(30), 3.0), ("m1", t(45), 3.5)],
        "device_id string, ts timestamp, value double")

    expected = spark.createDataFrame(
        [("m1", t(15), 0.4), ("m1", t(45), 0.5)],
        "device_id string, ts timestamp, kwh double")

    assertDataFrameEqual(consumption_from_counter(src), expected, atol=1e-9)`,
        },
      ],
      output: `The test builds four meter readings including a reset (100.4 → 3.0). The function returns two rows: 0.4 kWh at 08:15 and 0.5 kWh at 08:45. The first row (no previous value) and the reset row are dropped. \`assertDataFrameEqual\` compares schema and rows (order-insensitive by default) with a float tolerance, because 100.4 - 100.0 is not exactly 0.4 in floating point. Run with \`pytest -q\`; the Spark session starts once for all tests.`,
      questions: [
        {
          q: 'How do you unit test PySpark code?',
          a: 'Keep transformations as pure DataFrame-to-DataFrame functions, create a local SparkSession once with a session-scoped pytest fixture, build small input DataFrames with edge cases, and compare with `assertDataFrameEqual` or chispa.',
        },
        {
          q: 'Why set shuffle partitions low in tests?',
          a: 'The default 200 creates 200 tiny tasks per shuffle, making each test slow. 1-2 partitions is plenty for tiny data.',
        },
        {
          q: 'How do you compare floats in DataFrame tests?',
          a: 'Use a tolerance: `assertDataFrameEqual(..., rtol=..., atol=...)` or chispa\'s `assert_approx_df_equality(..., precision)`.',
        },
      ],
      spoken: `"I keep transformations as pure functions that take and return DataFrames, with I/O at the edges. In pytest I create one local SparkSession per test session with local[2], two shuffle partitions and the UI off. Each test builds a tiny DataFrame with edge cases — nulls, duplicates, meter resets, DST days — runs the function and compares with assertDataFrameEqual, which is built into PySpark since 3.5, or chispa, with a tolerance for floats. Those run in CI on every pull request, and I complement them with data-quality checks in the pipeline itself."`,
      mistakes: [
        'Creating a new SparkSession in every test — the suite takes minutes instead of seconds.',
        'Comparing `df.collect()` lists directly — row order is not guaranteed and floats are inexact.',
        'Testing only the happy path; sensor pipelines break on nulls, duplicates, late and out-of-order data.',
        'Follow-up trap: "How do you test code that reads from Kafka or writes Delta?" Inject the DataFrame into the transform function; test I/O separately with a small integration test using temp paths or a rate/memory source.',
      ],
      takeaway: 'Pure DataFrame functions + one local SparkSession fixture + assertDataFrameEqual/chispa = fast, reliable PySpark tests.',
    },
    {
      id: 'interview-tricks',
      title: 'Classic Gotchas: count vs collect, collect() Danger, orderBy Cost, and More',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Quick-fire traps interviewers love: collect and toPandas pull everything to the driver, orderBy is a global sort, count is an action, and distinct/dropDuplicates differ.',
      what: `Short, common traps:

- **count vs collect**: \`count()\` returns **one number** to the driver (cheap to return). \`collect()\` returns **every row** to the driver as Python objects — with big data the driver runs out of memory (OOM) and the job dies.
- **Safer peeking**: \`show(20)\`, \`take(n)\`, \`limit(n).collect()\`, \`first()\`. For big results, **write** to storage instead of collecting.
- **toPandas()**: same danger as \`collect()\` — the whole DataFrame goes to the driver. Fine after aggregating to a few thousand rows (Arrow makes it faster with \`spark.sql.execution.arrow.pyspark.enabled=true\`).
- **orderBy / sort** is a **global sort**: Spark samples the data to find ranges, then shuffles everything. Expensive. If you only need order **within** each group, use \`sortWithinPartitions\` or a window. If you need "top N", use \`orderBy().limit(N)\` — Spark optimises this into a **TakeOrderedAndProject** (each partition keeps its top N), which is cheap.
- **distinct vs dropDuplicates**: \`distinct()\` compares all columns; \`dropDuplicates(["device_id", "ts"])\` compares only listed columns and keeps an arbitrary one of the duplicates.
- **isEmpty**: use \`df.isEmpty()\` (Spark 3.3+) or \`len(df.take(1)) == 0\`, not \`df.count() == 0\` (counts everything).
- **Python loops over rows**: \`for row in df.collect(): ...\` is the "Node developer" anti-pattern; express the logic as DataFrame operations.

#### Deeper version
- **Driver result size** is capped by \`spark.driver.maxResultSize\` (default 1g); collecting more fails with "Total size of serialized results ... is bigger than maxResultSize" — that is a safety net, not a setting to raise blindly.
- \`df.rdd.isEmpty()\` / \`count()\` on a deep plan still executes the plan; \`limit(1)\` style checks short-circuit.
- \`monotonically_increasing_id()\` is unique but **not consecutive**; use \`row_number\` over a window if you need 1..N (but a global window is single-partition — expensive).
- \`union\` matches columns by **position**, not name — use \`unionByName\` (with \`allowMissingColumns=True\` for evolving schemas).
- Non-determinism: \`dropDuplicates\`, \`first()\`, \`limit\` without ordering may return different rows each run; tests that depend on them are flaky.
- \`F.rand()\` in a plan that is recomputed (no cache) can give different values in different actions.
- Accumulators updated inside transformations can double-count when tasks are retried; only rely on them inside actions (like \`foreach\`).`,
      why: `These are favourite "spot the problem" questions in data interviews, and every one of them has caused a real outage — usually a driver OOM from \`collect()\` or \`toPandas()\` on a full table.`,
      analogy: `\`count()\` is asking every branch office "how many invoices do you have?" and getting one number per office. \`collect()\` is asking them to post every invoice to your desk. \`orderBy\` is asking all offices to merge their filing cabinets into one alphabetical order across the whole country. \`orderBy().limit(10)\` is asking each office for its own top 10 and picking the best 10 from those.`,
      code: [
        {
          title: 'Bad vs good patterns',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# BAD: pulls billions of rows into the driver
# rows = readings.collect()
# alarms = [r for r in rows if r.metric == "co2_ppm" and r.value > 1000]

# GOOD: compute on executors, write the result
(readings.filter((F.col("metric") == "co2_ppm") & (F.col("value") > 1000))
    .write.mode("append").saveAsTable("iot.gold.co2_alarms"))

# BAD: count everything just to know if anything exists
# if new_batch.count() == 0: return
# GOOD
if new_batch.isEmpty():
    print("nothing to do")

# Top 10 buildings by kWh: cheap (TakeOrderedAndProject), no full sort
top10 = daily_kwh.orderBy(F.desc("kwh")).limit(10).toPandas()   # tiny -> pandas is fine`,
        },
      ],
      output: `The "good" alarm code never moves the raw data to the driver; executors filter and write in parallel. \`isEmpty()\` stops after finding one row. The top-10 query keeps 10 rows per partition and merges them, then \`toPandas()\` brings just 10 rows to the driver — safe.`,
      questions: [
        {
          q: 'What is the difference between count() and collect()?',
          a: 'Both are actions. `count()` returns a single number; `collect()` returns all rows to the driver and can cause driver OOM on large data.',
        },
        {
          q: 'Why is orderBy expensive?',
          a: 'It is a global sort: Spark samples to compute range boundaries, then shuffles all data into ordered ranges and sorts each partition. Use it only when global order is required, or combine with limit for top-N.',
        },
        {
          q: 'distinct vs dropDuplicates?',
          a: '`distinct()` dedups on all columns. `dropDuplicates(subset)` dedups on the given columns and keeps one arbitrary row per key.',
        },
        {
          q: 'How do you check if a DataFrame is empty?',
          a: '`df.isEmpty()` (Spark 3.3+) or `len(df.take(1)) == 0`; avoid `count() == 0` on large data.',
        },
      ],
      spoken: `"The classic traps: collect and toPandas pull everything to the driver, so on big data they OOM — I use show, take or limit for peeking and write results to storage instead. count is fine because it returns one number, but it's still a full job, so I don't use it to check emptiness — isEmpty or take(1) short-circuits. orderBy is a global sort with a full shuffle; for top-N, orderBy plus limit is optimised, and within groups I use a window. And distinct compares all columns while dropDuplicates takes a subset but keeps an arbitrary row."`,
      mistakes: [
        'Raising `spark.driver.maxResultSize` and driver memory so `collect()` "works" — fixes the symptom, not the design.',
        'Sorting the whole dataset before writing "to keep it tidy" — files on disk do not need a global order.',
        'Using `union` with DataFrames whose columns are in a different order — values land in the wrong columns.',
        'Follow-up trap: "dropDuplicates kept the wrong (older) reading — why?" It keeps an arbitrary row. Use `row_number` ordered by ingestion time to choose.',
      ],
      takeaway: 'Keep data on the executors: no collect/toPandas on big data, avoid global sorts and needless counts, and pick the duplicate you keep explicitly.',
    },
    {
      id: 'catalyst-tungsten',
      title: 'Catalyst Optimizer and Tungsten Engine',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Catalyst rewrites your query into an efficient plan (pushdown, pruning, join choice); Tungsten executes it fast with compact memory and generated code.',
      what: `Two parts of Spark make DataFrame code fast:

**Catalyst** is the **query optimiser** — the "brain". It takes your DataFrame/SQL code and improves it before running it, in phases:
1. **Parse** → an **unresolved logical plan** (what you asked, names not checked yet).
2. **Analyse** → check tables and columns against the **catalog** (this is where "column not found" errors come from) → **resolved logical plan**.
3. **Logical optimisation** — rule-based rewrites: **predicate pushdown** (filter as early as possible, even inside the Parquet reader), **column pruning** (read only needed columns), **constant folding** (\`1000 * 60\` computed once), combining filters and projections, simplifying expressions.
4. **Physical planning** — choose **how** to run each step (broadcast vs sort-merge join, hash vs sort aggregate), using statistics and cost where available.
5. **Code generation** → executable code.

**Tungsten** is the **execution engine** — the "muscles":
- Stores rows in a compact **binary format** (UnsafeRow), often **off the JVM heap**, avoiding Java object overhead and garbage-collection pauses.
- **Whole-stage code generation**: fuses a chain of operators (scan → filter → project → partial aggregate) into **one Java function** with tight loops, instead of calling each operator per row.
- Cache-friendly algorithms for sorting and hashing.

#### Deeper version
- **Cost-Based Optimisation (CBO)**: with \`ANALYZE TABLE ... COMPUTE STATISTICS [FOR COLUMNS ...]\` and \`spark.sql.cbo.enabled=true\`, Spark can reorder joins and estimate sizes. Off by default in open-source Spark; AQE (runtime statistics) covers many of the same cases.
- **Dynamic Partition Pruning (DPP)** (Spark 3.0+): in a join between a partitioned fact table and a filtered dimension (e.g. buildings in Sweden), Spark uses the dimension's keys at runtime to skip fact partitions.
- **What blocks Catalyst**: Python UDFs (opaque), RDD operations, and some casts or functions that prevent pushdown to the source. Filters on \`F.to_date(ts) == "2024-03-01"\` may not prune a table partitioned by \`date\` unless you filter the partition column itself.
- In \`explain()\` output, operators prefixed with \`*(n)\` are inside whole-stage codegen stage n.
- On Databricks, **Photon** is a native (C++) vectorised engine that replaces parts of Tungsten execution for supported operators — same plans and APIs, faster execution, different pricing.`,
      why: `This is why "use DataFrames, not RDDs or UDFs" is the right answer, and why code that looks inefficient (filter after join) often runs fine — Catalyst moved the filter. Senior interviews ask you to name optimisations and explain what breaks them.`,
      analogy: `Catalyst is a GPS: you say "go to the airport via the shop", and it reorders stops, picks the motorway, and skips roads you do not need. Tungsten is the car's engine tuning: same route, but the car is lighter (compact memory) and shifts gears perfectly (generated code). A Python UDF is a stop the GPS cannot see inside — it has to drive there exactly as told.`,
      code: [
        {
          title: 'See Catalyst push the filter and prune columns',
          lang: 'python',
          code: `import pyspark.sql.functions as F

q = (spark.read.parquet("/lake/silver/readings/")      # partitioned by date
       .join(spark.table("iot.silver.devices"), "device_id")
       .filter(F.col("date") == "2024-03-01")            # written AFTER the join
       .filter(F.col("metric") == "kwh")
       .select("building_id", "value"))

q.explain(mode="extended")
# Optimized Logical Plan: the filters are moved below the join, next to the scan.
# Physical plan FileScan shows:
#   PartitionFilters: [isnotnull(date), (date = 2024-03-01)]
#   PushedFilters: [IsNotNull(metric), EqualTo(metric,kwh), ...]
#   ReadSchema: struct<device_id:string,metric:string,value:double>`,
        },
        {
          title: 'A UDF blocks pushdown',
          lang: 'python',
          code: `import pyspark.sql.functions as F

is_kwh = F.udf(lambda m: m == "kwh", "boolean")

slow = spark.read.parquet("/lake/silver/readings/").filter(is_kwh("metric"))
fast = spark.read.parquet("/lake/silver/readings/").filter(F.col("metric") == "kwh")
# slow.explain(): no PushedFilters for metric, plus a BatchEvalPython node
# fast.explain(): PushedFilters: [EqualTo(metric,kwh)] -> Parquet skips row groups`,
        },
      ],
      output: `Even though the filter is written after the join, the optimised plan applies it at the scan: only the \`date=2024-03-01\` folder is read (partition pruning), row groups without \`kwh\` can be skipped using Parquet statistics (pushed filters), and only three columns are read (column pruning).

With the UDF, Spark must read every row of \`metric\`, ship it to Python and evaluate the lambda — no pushdown, no skipping.`,
      questions: [
        {
          q: 'What does the Catalyst optimizer do?',
          a: 'It turns DataFrame/SQL code into an optimised plan: analysis against the catalog, rule-based logical optimisations (predicate pushdown, column pruning, constant folding), physical planning (join and aggregate strategies), then code generation.',
        },
        {
          q: 'What is Tungsten?',
          a: 'Spark\'s execution layer: compact binary row format with off-heap memory management, cache-aware algorithms, and whole-stage code generation that fuses operators into one generated function.',
        },
        {
          q: 'What is predicate pushdown?',
          a: 'Moving filters as close to the data source as possible, ideally into the reader, so Spark reads less data (Parquet row-group skipping, JDBC WHERE clauses, partition pruning).',
        },
        {
          q: 'What prevents Catalyst from optimising?',
          a: 'Python UDFs and RDD code (opaque logic), filters on expressions of partition columns instead of the columns themselves, and missing statistics for cost-based decisions.',
        },
      ],
      spoken: `"Catalyst is Spark's query optimiser. It parses my code, resolves it against the catalog, applies rule-based optimisations like predicate pushdown, column pruning and constant folding, and then picks physical strategies such as broadcast versus sort-merge join. Tungsten is the execution side: compact binary rows, off-heap memory and whole-stage code generation that compiles a chain of operators into one function. The practical lesson is to write DataFrame or SQL code so the optimiser can see it — a Python UDF in a filter blocks pushdown, and filtering on the partition column directly lets Spark skip whole folders."`,
      mistakes: [
        'Thinking you must manually order filters before joins — Catalyst usually does it, unless a UDF or non-deterministic expression blocks it.',
        'Filtering with `F.to_date("ts") == ...` and expecting partition pruning on a `date` partition column — filter on `date` itself.',
        'Claiming CBO is on by default in open-source Spark — it is not; AQE is.',
        'Follow-up trap: "What is Photon?" Databricks\' native vectorised C++ engine that executes supported Spark plans faster; your code does not change.',
      ],
      takeaway: 'Catalyst decides what to do (smarter plan), Tungsten decides how to do it fast — write code the optimiser can see.',
    },
    {
      id: 'explain-plans',
      title: 'Reading explain() Plans',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'explain() shows the physical plan: read it bottom-up and look for scans, pushed filters, Exchanges (shuffles), join types and Python nodes.',
      what: `\`df.explain()\` prints how Spark will run your query. Modes:
- \`explain()\` — physical plan only.
- \`explain(mode="extended")\` (or \`explain(True)\`) — parsed, analysed, optimised logical plans + physical plan.
- \`explain(mode="formatted")\` — a short outline plus details per node. Easiest to read.
- \`"cost"\` (with statistics) and \`"codegen"\` (the generated code).

**Read the physical plan from the bottom up** — the bottom is where data is read; the top is the final result.

Key nodes to recognise:
- \`FileScan parquet/delta\` — reading. Check \`PartitionFilters\`, \`PushedFilters\`, \`ReadSchema\` (columns read).
- \`Filter\`, \`Project\` (select) — narrow work.
- \`Exchange hashpartitioning(...)\` — a **shuffle**. \`Exchange rangepartitioning\` — shuffle for a sort. \`Exchange SinglePartition\` — everything to one task (danger).
- \`BroadcastExchange\` + \`BroadcastHashJoin\` — broadcast join.
- \`SortMergeJoin\` (with \`Sort\` on both sides) / \`ShuffledHashJoin\` / \`BroadcastNestedLoopJoin\` (slow, non-equi).
- \`HashAggregate\` (partial + final), \`SortAggregate\` (slower, used for some types).
- \`Window\`, \`Sort\`, \`TakeOrderedAndProject\` (top-N).
- \`BatchEvalPython\` / \`ArrowEvalPython\` — Python UDF / pandas UDF.
- \`*(2)\` prefix — inside whole-stage codegen stage 2.
- \`AdaptiveSparkPlan isFinalPlan=false\` — AQE is on; the final plan is decided at runtime.

#### Deeper version
- Before execution, an AQE plan is only the **initial** plan. After the query runs, the **Spark UI SQL tab** shows the final plan (\`isFinalPlan=true\`) with real metrics: rows output per operator, data size, spill, time. Use the UI plan for diagnosis; use \`explain()\` to check intent before running.
- Things to look for when tuning:
  1. Is the scan reading only the partitions and columns needed?
  2. How many \`Exchange\` nodes? Can one be removed (broadcast, aggregate earlier, avoid repartition)?
  3. Which join strategy was picked, and was the expected side broadcast?
  4. Any \`SinglePartition\` exchange (window without partitionBy, global sort with limit removed)?
  5. Any Python eval nodes that a built-in could replace?
  6. In the UI: rows in vs rows out of joins (explosions), and skew in task metrics.
- \`ReusedExchange\` means Spark reused a shuffle output (e.g. same subquery twice) — good.`,
      why: `"How would you debug a slow Spark job?" — the expected answer includes reading the plan and the Spark UI. Being able to point at an \`Exchange\` or a \`SortMergeJoin\` that should be a broadcast is what separates hands-on engineers from tutorial readers.`,
      analogy: `explain() is the recipe card the kitchen will follow, written from "take ingredients out of the fridge" (bottom) to "serve" (top). An \`Exchange\` line is "carry everything to another kitchen". You read the card before cooking to spot a silly step, and after cooking you read the timing sheet (Spark UI) to see which step actually took longest.`,
      code: [
        {
          title: 'Formatted plan for a join + aggregate',
          lang: 'python',
          code: `import pyspark.sql.functions as F

q = (spark.table("iot.silver.readings")
       .filter((F.col("date") >= "2024-03-01") & (F.col("metric") == "kwh"))
       .join(F.broadcast(spark.table("iot.silver.buildings")), "building_id")
       .groupBy("country").agg(F.sum("value").alias("kwh")))

q.explain(mode="formatted")`,
        },
        {
          title: 'Typical (simplified) output, read bottom-up',
          lang: 'text',
          code: `== Physical Plan ==
AdaptiveSparkPlan (10)
+- HashAggregate (9)                 final sum per country
   +- Exchange (8)                   hashpartitioning(country, 200)   <- shuffle
      +- HashAggregate (7)           partial sum per country
         +- Project (6)
            +- BroadcastHashJoin Inner BuildRight (5)
               :- Project (2)
               :  +- Filter (1)
               :     +- Scan parquet iot.silver.readings
               :          PartitionFilters: [(date >= 2024-03-01)]
               :          PushedFilters: [EqualTo(metric,kwh)]
               :          ReadSchema: struct<building_id:string,metric:string,value:double>
               +- BroadcastExchange (4)
                  +- Filter (3)
                     +- Scan parquet iot.silver.buildings`,
        },
      ],
      output: `Reading bottom-up: readings are scanned with partition pruning on \`date\` and the metric filter pushed into Parquet, reading only three columns. Buildings are scanned and broadcast. The join is a \`BroadcastHashJoin\` with the buildings on the build (right) side — no shuffle of readings. Partial sums per country happen before the only \`Exchange\`, then final sums after it. One shuffle in total — a good plan.`,
      questions: [
        {
          q: 'How do you read a Spark physical plan?',
          a: 'Bottom-up: start at the scans, then follow filters, projections, exchanges (shuffles), joins and aggregates to the top. Each Exchange is a stage boundary.',
        },
        {
          q: 'What does Exchange mean in a plan?',
          a: 'A shuffle — data is redistributed across partitions, e.g. hashpartitioning for groupBy/join or rangepartitioning for sort.',
        },
        {
          q: 'What do PushedFilters and PartitionFilters mean?',
          a: 'PartitionFilters prune whole partition folders; PushedFilters are passed into the file reader so it can skip row groups using statistics.',
        },
        {
          q: 'Why might explain() not show the plan that actually ran?',
          a: 'With AQE, explain shows the initial plan; AQE can change join strategies and partition counts at runtime. The Spark UI SQL tab shows the final plan.',
        },
      ],
      spoken: `"I use explain with mode formatted and read it bottom-up. First I check the scan: are partition filters and pushed filters there, and is the read schema only the columns I need? Then I count the Exchange nodes, because each is a shuffle, and I check join strategies — if a small dimension isn't a BroadcastHashJoin, that's a quick win. I look for SinglePartition exchanges and Python eval nodes. Because AQE changes the plan at runtime, I confirm in the Spark UI SQL tab, where I also see rows and spill per operator."`,
      mistakes: [
        'Reading the plan top-down and getting confused — data flows from the bottom.',
        'Trusting the pre-execution AQE plan as final.',
        'Ignoring `ReadSchema` — a `select("*")` early on reads every column of a wide table.',
        'Follow-up trap: "What is BuildRight / BuildLeft?" The side used to build the hash table (the broadcast or smaller side).',
      ],
      takeaway: 'Read plans bottom-up; check scans for pruning, count Exchanges, verify join strategies, and confirm in the Spark UI.',
    },
    {
      id: 'adaptive-query-execution',
      title: 'Adaptive Query Execution (AQE)',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'AQE re-optimises the plan at runtime using real shuffle statistics: it merges small partitions, switches to broadcast joins and splits skewed partitions.',
      what: `Normally the plan is fixed **before** running, based on estimates. **Adaptive Query Execution (AQE)** lets Spark **change the plan during execution**, after each shuffle stage finishes and it knows the **real** sizes.

It is **on by default since Spark 3.2** (\`spark.sql.adaptive.enabled=true\`) and on Databricks.

Three main features:
1. **Coalescing shuffle partitions** — after a shuffle, many of the 200 partitions may be tiny. AQE merges neighbours into ~\`advisoryPartitionSizeInBytes\` (default 64 MB) each. Fewer, healthier tasks.
2. **Switching join strategy** — if one side of a planned sort-merge join turns out small after filtering, AQE switches to a **broadcast hash join** (or a shuffled hash join to skip sorts).
3. **Skew join optimisation** — if one shuffle partition is much bigger than the others, AQE **splits** it into several tasks (and replicates the matching side), so one giant task does not hold up the stage.

#### Deeper version
Main settings (Spark 3.5 defaults):
- \`spark.sql.adaptive.coalescePartitions.enabled\` = true
- \`spark.sql.adaptive.advisoryPartitionSizeInBytes\` = 64 MB
- \`spark.sql.adaptive.autoBroadcastJoinThreshold\` — runtime broadcast threshold (defaults to the normal \`autoBroadcastJoinThreshold\`, 10 MB).
- \`spark.sql.adaptive.skewJoin.enabled\` = true; a partition is skewed if it is larger than \`skewedPartitionFactor\` (5) x the median **and** larger than \`skewedPartitionThresholdInBytes\` (256 MB).
- \`spark.sql.adaptive.localShuffleReader.enabled\` = true — after switching to broadcast, read shuffle files locally to avoid network.

Limits:
- AQE works at **shuffle boundaries**; it cannot fix the first scan stage or a skewed **aggregation** (skew handling applies to sort-merge joins; for groupBy skew use two-stage salted aggregation).
- It needs at least one shuffle in the query to do anything.
- Skew splitting has limits for some join types (for example it cannot split the preserved side of a full outer join).
- AQE is not applied to Structured Streaming query plans, so streaming jobs need their shuffle partitions sized manually (and that number is fixed by the checkpoint once state exists).

With AQE, a sensible pattern is to set \`spark.sql.shuffle.partitions\` relatively **high** (e.g. a few thousand for big jobs) and let AQE coalesce down — or use \`spark.sql.adaptive.coalescePartitions.initialPartitionNum\`. Databricks also offers "auto" optimised shuffle partitions.`,
      why: `AQE removed a lot of manual tuning — the default 200 shuffle partitions, forgotten broadcast hints, and simple skew. Interviewers check that you know it exists, what it does, and where it stops helping (scan stage, aggregation skew, wrong data layout).`,
      analogy: `Planning a road trip with a map (static plan) versus using live traffic (AQE). After each leg of the journey (each shuffle stage), the navigator looks at real traffic and re-routes: merges small detours, takes the motorway when a road turns out empty, and sends extra cars down a lane that is jammed.`,
      code: [
        {
          title: 'AQE settings (mostly defaults in Spark 3.5)',
          lang: 'python',
          code: `conf = {
    "spark.sql.adaptive.enabled": "true",
    "spark.sql.adaptive.coalescePartitions.enabled": "true",
    "spark.sql.adaptive.advisoryPartitionSizeInBytes": "128m",   # bigger target for big jobs
    "spark.sql.adaptive.skewJoin.enabled": "true",
    "spark.sql.adaptive.skewJoin.skewedPartitionFactor": "5",
    "spark.sql.adaptive.skewJoin.skewedPartitionThresholdInBytes": "256m",
    "spark.sql.shuffle.partitions": "2000",   # start high, let AQE coalesce
}
for k, v in conf.items():
    spark.conf.set(k, v)`,
        },
        {
          title: 'Watch AQE switch a join at runtime',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# Planned as sort-merge (devices table is "big" by estimate),
# but after the filter only a few hundred devices remain.
hvac = spark.table("iot.silver.devices").filter(F.col("device_type") == "AHU")
q = spark.table("iot.silver.readings").join(hvac, "device_id")

q.write.mode("overwrite").saveAsTable("iot.gold.ahu_readings")
# Spark UI -> SQL tab -> final plan: BroadcastHashJoin
# plus "AQEShuffleRead coalesced" / "skewed" annotations where applied`,
        },
      ],
      output: `With these settings, a shuffle first produces up to 2000 partitions, and AQE merges them into ~128 MB tasks based on actual sizes. In the second example the initial plan says SortMergeJoin, but after the devices stage runs Spark sees the filtered side is tiny and the final plan in the UI shows a BroadcastHashJoin. If one building's partition were 10x the median and above 256 MB, the UI would show it split into several tasks.`,
      questions: [
        {
          q: 'What is AQE?',
          a: 'Adaptive Query Execution re-optimises the physical plan at runtime using statistics from completed shuffle stages. It is on by default since Spark 3.2.',
        },
        {
          q: 'What are the three main AQE optimisations?',
          a: 'Coalescing small shuffle partitions, converting sort-merge joins to broadcast (or shuffled hash) joins, and splitting skewed partitions in sort-merge joins.',
        },
        {
          q: 'Does AQE fix all skew?',
          a: 'No. It handles skewed partitions in sort-merge joins. Skew in aggregations, in the scan stage or in window functions needs other fixes such as salting or better partitioning.',
        },
        {
          q: 'With AQE on, does spark.sql.shuffle.partitions still matter?',
          a: 'Yes — it is the starting (maximum) number AQE coalesces from. Set it high enough for the largest shuffle; AQE can only merge, not split, partitions (except for skew joins).',
        },
      ],
      spoken: `"AQE re-optimises the plan while the query runs, using real statistics after each shuffle. It's on by default since Spark 3.2. It does three things: coalesces many small shuffle partitions into right-sized ones, switches a sort-merge join to a broadcast join when one side turns out to be small, and splits skewed partitions in sort-merge joins. It's not magic: it can't fix the scan stage, skew in aggregations or a bad file layout, so I still set a reasonable starting shuffle partition count, salt skewed aggregations, and check the final plan in the Spark UI."`,
      mistakes: [
        'Setting a very low `shuffle.partitions` with AQE on — AQE can coalesce down but cannot split up (except for skew joins).',
        'Expecting AQE to fix a skewed `groupBy` — it does not; use two-stage aggregation with a salt.',
        'Reading `explain()` before execution and concluding AQE did nothing.',
        'Follow-up trap: "Why didn\'t AQE broadcast my 30 MB table?" The runtime threshold defaults to 10 MB; raise `spark.sql.adaptive.autoBroadcastJoinThreshold` carefully or add a broadcast hint.',
      ],
      takeaway: 'AQE adapts the plan at shuffle boundaries — coalesce, switch to broadcast, split skewed joins — but it cannot fix everything.',
    },
    {
      id: 'data-skew-salting',
      title: 'Data Skew and Salting',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Skew is when a few keys hold most of the data, so one task does most of the work; fix it with AQE, broadcasting, filtering hot keys or salting.',
      what: `**Data skew** means the data is not spread evenly across keys. After a shuffle, all rows with the same key go to the **same partition** — so if one key has 40% of the rows, one task processes 40% of the data while the other 199 finish quickly and wait.

Symptoms in the Spark UI:
- A stage stuck at "199/200 tasks complete".
- In task metrics, **max** duration or shuffle-read size is 10-100x the **median**.
- That one task **spills** to disk or fails with OOM.

Skew in IoT data is very common:
- One flagship store or a data-centre building has far more sensors.
- A gateway sends \`device_id = null\` or \`"unknown"\` for all unmapped points — every null key lands in one partition.
- A misbehaving device floods messages.

#### Deeper version
Fixes, in the order to try them:
1. **Find the hot keys**: \`df.groupBy("building_id").count().orderBy(F.desc("count")).show()\`.
2. **Filter junk keys**: drop or separately handle null/"unknown" keys before the join (null keys never match in an inner join anyway).
3. **Broadcast** the smaller side if possible — no shuffle means no skewed partition.
4. **AQE skew join** (on by default) splits skewed sort-merge join partitions automatically.
5. **Salting** for joins: add a random number (0..N-1) to the key on the **big, skewed** side, and **replicate** the other side N times (one copy per salt value). Join on (key, salt). The hot key is now spread across N partitions.
6. **Two-stage (salted) aggregation** for \`groupBy\` skew: aggregate by (key, salt) first, then by key. Works for sums, counts, min, max; for averages carry sum and count.
7. **Isolate hot keys**: process the few hot keys with a broadcast join and the rest normally, then \`union\`.

Salting trade-offs: replicating the small side N times increases its size; choose N (e.g. 8-32) based on how skewed the key is, and salt only the hot keys if the other side is large.

Skew also hurts **window functions** (\`partitionBy("device_id")\` with one huge device) and **writes** (\`repartition("date")\` with one huge day) — add a second key to spread work when the logic allows.`,
      why: `"How do you handle data skew?" is a top-5 Spark interview question. Interviewers want the symptoms, how you confirm it, and more than one fix (AQE, broadcast, salting), with the trade-offs.`,
      analogy: `Supermarket checkouts where one customer has 40 trolleys. Everyone else is done in minutes; that one lane takes hours (the straggler task). Salting is splitting the 40 trolleys across 8 lanes — but each lane needs its own copy of the customer's loyalty card (the replicated small side) to scan them.`,
      code: [
        {
          title: 'Confirm skew',
          lang: 'python',
          code: `import pyspark.sql.functions as F

(readings.groupBy("building_id").count()
    .orderBy(F.desc("count"))
    .show(10))
# B-DC-01 (data centre)  1,900,000,000
# B-STO-01                   42,000,000
# ...`,
        },
        {
          title: 'Salted join: spread the hot key over N partitions',
          lang: 'python',
          code: `import pyspark.sql.functions as F

N = 16

# Big, skewed side: random salt per row
readings_salted = readings.withColumn("salt", (F.rand(seed=7) * N).cast("int"))

# Other side: one copy per salt value
salts = spark.range(N).select(F.col("id").cast("int").alias("salt"))
hourly_tariff_salted = hourly_tariff.crossJoin(salts)    # building_id, hour, price, salt

priced = (readings_salted
    .withColumn("hour", F.date_trunc("hour", "ts"))
    .join(hourly_tariff_salted, ["building_id", "hour", "salt"])
    .drop("salt"))`,
        },
        {
          title: 'Two-stage salted aggregation',
          lang: 'python',
          code: `import pyspark.sql.functions as F

N = 16
partial = (readings
    .withColumn("salt", (F.rand(seed=7) * N).cast("int"))
    .groupBy("building_id", "metric", "salt")
    .agg(F.sum("value").alias("s"), F.count("value").alias("c")))

final = (partial.groupBy("building_id", "metric")
    .agg((F.sum("s") / F.sum("c")).alias("avg_value"),
         F.sum("c").alias("n")))`,
        },
      ],
      output: `The first query shows the data-centre building has ~45x more rows than the next — a clear hot key.

In the salted join, the data-centre rows are spread randomly across 16 salt values, so they land in 16 different partitions; each tariff row is copied 16 times so every salted reading still finds its price. Result: no single huge task.

In the two-stage aggregation, step 1 produces up to 16 partial sums/counts per key spread across tasks; step 2 combines them. The average is computed from sums and counts, so it is exact.`,
      questions: [
        {
          q: 'What is data skew and how do you detect it?',
          a: 'Uneven distribution of rows across keys, so some partitions are much larger. Detect it in the Spark UI (max task time or shuffle read far above the median, one straggler task, spill) and by counting rows per key.',
        },
        {
          q: 'Explain salting.',
          a: 'Add a random salt (0..N-1) to the skewed side\'s key and replicate the other side N times with each salt value, then join on key + salt. The hot key is spread across N partitions.',
        },
        {
          q: 'How does AQE help with skew?',
          a: 'With `skewJoin.enabled`, AQE detects partitions much larger than the median in sort-merge joins and splits them into smaller tasks, replicating the matching data from the other side.',
        },
        {
          q: 'How do you fix skew in a groupBy?',
          a: 'Map-side partial aggregation already helps for sum/count; for remaining skew, do a two-stage aggregation: aggregate by (key, salt), then by key.',
        },
      ],
      spoken: `"Skew means a few keys hold most of the data, so after a shuffle one task does most of the work — in the Spark UI you see one straggler task with a shuffle read far above the median, often spilling. In building data that's typically a huge site, a flood from one device, or null 'unknown' device IDs. I first count rows per key to confirm. Then: drop or separate junk keys, broadcast the small side if I can, rely on AQE's skew join splitting, and if that's not enough, salt — random salt on the big side, replicate the small side N times, join on key and salt. For skewed aggregations, a two-stage salted aggregation."`,
      mistakes: [
        'Salting the small side and replicating the big one — backwards; you replicate the small side.',
        'Salting everything with a huge N when only one key is hot — replicates the other side unnecessarily.',
        'Computing an average in stage 1 and averaging the averages in stage 2 — wrong; carry sum and count.',
        'Follow-up trap: "Why do null keys cause skew?" All nulls hash to the same partition. Filter them out or replace them with a random value if they must be kept in an outer join.',
      ],
      takeaway: 'Skew = one hot key, one slow task. Confirm it, drop junk keys, broadcast, let AQE split, then salt.',
    },
    {
      id: 'spill-oom-memory',
      title: 'Memory, Spill and OOM Errors',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Executors split memory between execution and storage; when a task needs more it spills to disk (slow) or fails with OOM — fix the cause: big partitions, skew, collect, wide rows.',
      what: `Each executor has a fixed amount of memory. Inside it, Spark's **unified memory** is shared by:
- **Execution memory** — for shuffles, joins, sorts, aggregations (work in progress).
- **Storage memory** — for cached data and broadcast variables.

They can borrow from each other. When a task needs more execution memory than is available, Spark **spills**: it writes part of the data to local disk and reads it back later. Spill is **not an error**, but it is slow (disk I/O + serialisation).

If memory still runs out, you get an **OOM** (Out Of Memory) error and the task (or executor, or driver) fails.

Where problems show up:
- **Driver OOM** — \`collect()\`, \`toPandas()\`, broadcasting a big table, huge query plans.
- **Executor OOM** — one partition is too big (skew, too few shuffle partitions), \`collect_list\` on huge groups, \`explode\` creating massive rows, very wide rows.
- **Container killed** ("exceeding memory limits", exit code 137 on Kubernetes) — memory **outside** the JVM heap (Python workers for UDFs, Arrow buffers, off-heap) exceeded the **memory overhead**.

#### Deeper version
Memory layout per executor (simplified):
- \`spark.executor.memory\` = JVM heap. Of it, ~300 MB is reserved, and \`spark.memory.fraction\` (0.6) of the rest is unified execution + storage memory; \`spark.memory.storageFraction\` (0.5) is the part of that protected for cache.
- \`spark.executor.memoryOverhead\` = off-heap extra for the container (default max(384 MB, 10% of executor memory)). PySpark Python workers live here (or in \`spark.executor.pyspark.memory\` if set).
- Each running task gets roughly (execution memory / concurrent tasks). **More cores per executor = less memory per task.**

Diagnosis in the Spark UI (Stages tab): columns **Spill (Memory)** and **Spill (Disk)**, GC time, max vs median shuffle read. Executors tab: failed tasks, lost executors.

Fixes by cause:
- Partitions too big → more shuffle partitions / smaller \`advisoryPartitionSizeInBytes\` / \`maxPartitionBytes\`.
- Skew → see skew topic.
- Driver OOM → stop collecting; write results; check broadcast sizes.
- Python container kills → raise \`memoryOverhead\`, reduce Arrow batch size (\`spark.sql.execution.arrow.maxRecordsPerBatch\`), replace UDFs with built-ins.
- Too many cores per executor → fewer cores (4-5) per executor, more executors.
- GC pressure → fewer giant objects, avoid caching deserialised data you do not need.

Raising memory is valid, but only after you understand the cause — otherwise you pay for bigger machines forever.`,
      why: `"My job fails with OOM / runs slowly with spill — what do you do?" is a standard senior question. The good answer starts with "which process ran out (driver, executor, container) and why", not "add memory".`,
      analogy: `A desk (execution memory) where you sort papers. If the pile is bigger than the desk, you put some on the floor and come back to them (spill) — slower but it works. If the pile is so huge it doesn't fit on the floor either, the office collapses (OOM). Giving everyone a bigger desk is expensive; splitting the pile into smaller piles usually works better.`,
      code: [
        {
          title: 'Typical fixes as config (Databricks cluster or spark-submit)',
          lang: 'ini',
          code: `# More, smaller shuffle partitions so each task fits in memory
spark.sql.shuffle.partitions = 2000
spark.sql.adaptive.advisoryPartitionSizeInBytes = 64m

# Smaller input splits for huge files
spark.sql.files.maxPartitionBytes = 64m

# Executors: moderate cores, enough heap and overhead (PySpark/Arrow)
spark.executor.cores = 4
spark.executor.memory = 16g
spark.executor.memoryOverhead = 3g

# Keep the driver safe
spark.driver.maxResultSize = 1g`,
        },
        {
          title: 'Code fixes beat memory increases',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# OOM: giant array per device across years
# bad = readings.groupBy("device_id").agg(F.collect_list("value"))

# Better: aggregate what you actually need, at a bounded grain
daily_stats = (readings
    .groupBy("device_id", F.to_date("ts").alias("date"))
    .agg(F.avg("value").alias("avg"),
         F.percentile_approx("value", 0.95).alias("p95"),
         F.count("*").alias("n")))

# Driver OOM: toPandas on the full table
# pdf = readings.toPandas()
# Better: aggregate first, then bring the small result
pdf = daily_stats.filter(F.col("date") == "2024-03-01").toPandas()`,
        },
      ],
      output: `The config spreads shuffle data over more, smaller tasks (less spill per task), keeps input splits smaller, and gives PySpark workers enough overhead memory. The code example replaces an unbounded \`collect_list\` per device (years of readings in one array, in one task) with bounded daily statistics, and only converts a small, aggregated slice to pandas.`,
      questions: [
        {
          q: 'What is spill?',
          a: 'When execution memory is not enough for a shuffle, sort, join or aggregation, Spark writes intermediate data to local disk and merges it later. It avoids failure but slows the task.',
        },
        {
          q: 'Driver OOM vs executor OOM — typical causes?',
          a: 'Driver: collect/toPandas, large broadcasts, huge plans. Executor: oversized or skewed partitions, collect_list/explode on big groups, too many cores sharing memory.',
        },
        {
          q: 'What is memoryOverhead and why does PySpark need more?',
          a: 'Extra container memory outside the JVM heap. Python worker processes and Arrow buffers for UDFs live there, so PySpark jobs with UDFs often need more overhead to avoid container kills.',
        },
        {
          q: 'How does Spark divide executor memory?',
          a: 'After ~300 MB reserved, `spark.memory.fraction` (0.6) is unified memory shared by execution and storage, with `storageFraction` (0.5) protected for cached data; the rest is user memory for objects and metadata.',
        },
      ],
      spoken: `"Executor memory is split into execution memory for shuffles, joins and sorts, and storage memory for cache, and they borrow from each other. When a task needs more, Spark spills to disk — slow but not fatal; if that's not enough you get an OOM. My first question is which process failed: driver OOM is usually collect, toPandas or a big broadcast; executor OOM is usually a skewed or oversized partition, or a collect_list on a huge group; a container kill in PySpark often means Python workers exceeded memory overhead. I fix the cause — more partitions, handle skew, stop collecting, built-ins instead of UDFs — and only then size memory."`,
      mistakes: [
        'Doubling executor memory as the first fix — it hides skew and costs money every run.',
        'Giving executors 16+ cores — each task gets less memory and GC gets worse.',
        'Ignoring spill metrics because the job "succeeded" — spill is often the main reason it is slow.',
        'Follow-up trap: "The job fails with exit code 137 on Kubernetes — what is that?" The container was killed for exceeding its memory limit (often off-heap/Python), not a JVM heap OOM; raise memoryOverhead or reduce Python memory use.',
      ],
      takeaway: 'Spill = slow, OOM = fatal; find which process and which partition, fix the cause, then size memory.',
    },
    {
      id: 'small-files-problem',
      title: 'The Small Files Problem',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Millions of tiny files make listing, opening and planning slow; fix by writing fewer, bigger files and compacting (Delta OPTIMIZE, optimized writes, auto compaction).',
      what: `Spark and cloud storage work best with files of roughly **128 MB to 1 GB**. When a table is made of **millions of tiny files** (a few KB each):
- **Listing** the files in object storage (S3, ADLS, GCS) is slow.
- **Opening** each file has a fixed cost (network round trip, reading the Parquet footer).
- Each file may become its own task → huge scheduling overhead.
- Compression and column statistics work poorly on tiny files.

A query on 2 GB of data in 200,000 files can be slower than on 200 GB in 200 files.

How IoT pipelines create small files:
- **Streaming** writes every micro-batch (e.g. every 10 seconds) as new files per partition.
- Devices or gateways dropping **one file per message** into a landing zone.
- **Over-partitioning** on write (\`partitionBy("device_id")\` or by hour with low volume).
- Many tasks each writing a little into many partition folders.

#### Deeper version
Prevent:
- Write with fewer, bigger tasks: \`repartition\` by the partition column before \`partitionBy\`; set \`maxRecordsPerFile\` to cap file size rather than raising file counts.
- Partition only by low-cardinality columns (date, maybe site) — Databricks guidance: don't partition tables under ~1 TB at all, use clustering instead.
- Longer streaming trigger intervals (e.g. 1 minute instead of 5 seconds) when latency allows.

Fix (Delta Lake):
- \`OPTIMIZE table\` — **bin-packing compaction**: rewrites small files into larger ones (target ~1 GB by default on Databricks). Old files stay for time travel until \`VACUUM\` removes them (default retention 7 days).
- \`OPTIMIZE table ZORDER BY (device_id)\` — also co-locates related data for better data skipping (older technique).
- **Liquid clustering** (\`CLUSTER BY\`) — newer replacement for partitioning + Z-ORDER on Databricks/Delta; incremental, and keys can change later.
- Databricks table properties: \`delta.autoOptimize.optimizeWrite\` (shuffle before write to produce bigger files) and \`delta.autoOptimize.autoCompact\` (small compaction after writes). **Predictive optimization** can run OPTIMIZE/VACUUM automatically for Unity Catalog managed tables.

For landing zones with many small files, **Auto Loader** (\`cloudFiles\`) ingests them incrementally into Delta without re-listing everything, which removes the problem downstream.`,
      why: `Streaming IoT ingestion is the number-one source of small files. Knowing how to prevent and compact them (and that Delta makes compaction safe for concurrent readers) is expected from a lakehouse engineer.`,
      analogy: `A library where every page of every book is filed as a separate booklet. Finding and opening a million booklets takes far longer than reading a few hundred bound books with the same pages. OPTIMIZE is binding the booklets back into books — while readers can still use the old booklets until the new books are on the shelf.`,
      code: [
        {
          title: 'Find and fix small files in a Delta table',
          lang: 'sql',
          code: `-- How many files, how big? (Delta)
DESCRIBE DETAIL iot.silver.readings;          -- numFiles, sizeInBytes

-- Compact; optionally co-locate by a common filter column
OPTIMIZE iot.silver.readings WHERE date >= '2024-03-01';
OPTIMIZE iot.silver.readings ZORDER BY (device_id);

-- Newer approach on Databricks: liquid clustering instead of partitions + Z-ORDER
ALTER TABLE iot.silver.readings_v2 CLUSTER BY (building_id, ts);
OPTIMIZE iot.silver.readings_v2;

-- Prevent at write time (Databricks Delta table properties)
ALTER TABLE iot.silver.readings SET TBLPROPERTIES (
  'delta.autoOptimize.optimizeWrite' = 'true',
  'delta.autoOptimize.autoCompact'   = 'true'
);

-- Remove files no longer referenced (respect retention for time travel / readers)
VACUUM iot.silver.readings RETAIN 168 HOURS;`,
        },
        {
          title: 'Write fewer, bigger files from PySpark',
          lang: 'python',
          code: `import pyspark.sql.functions as F

(batch_df
    .withColumn("date", F.to_date("ts"))
    .repartition("date")                     # one task per date folder
    .write.format("delta")
    .option("maxRecordsPerFile", 5_000_000)  # cap the size of each file
    .mode("append")
    .partitionBy("date")
    .saveAsTable("iot.silver.readings"))`,
        },
      ],
      output: `\`DESCRIBE DETAIL\` might show \`numFiles = 1,850,000\` for 900 GB (avg ~0.5 MB). After \`OPTIMIZE\`, the same data sits in roughly 1,000 files of ~1 GB, and queries plan and scan much faster. The old small files remain (for time travel) until \`VACUUM\` deletes those older than 7 days.

The PySpark write produces a few large files per date instead of one small file per task per date.`,
      questions: [
        {
          q: 'Why are small files a problem?',
          a: 'Listing and opening each file has fixed overhead, each can become a task, and compression/statistics are poor. Query planning and scanning slow down dramatically.',
        },
        {
          q: 'How do you fix small files in Delta?',
          a: 'Run `OPTIMIZE` to compact (optionally with ZORDER or liquid clustering), enable optimized writes and auto compaction, then `VACUUM` old files after the retention period.',
        },
        {
          q: 'What causes small files in streaming?',
          a: 'Each micro-batch writes new files for every partition it touches. Short triggers and fine partitioning multiply them.',
        },
        {
          q: 'Is OPTIMIZE safe while others read the table?',
          a: 'Yes. Delta commits the compaction as a new version; readers keep seeing a consistent snapshot. Only VACUUM permanently deletes old files, so do not vacuum below the longest-running reader or time-travel need.',
        },
      ],
      spoken: `"Spark works best with files of a few hundred MB to a gigabyte. Streaming IoT ingestion naturally creates thousands of tiny files per hour, and then listing, opening and scheduling dominate the query time. I prevent it by partitioning only by date or not at all, repartitioning before writes, using longer triggers where latency allows, and enabling optimized writes and auto compaction on Databricks. Then I compact with OPTIMIZE — with liquid clustering on newer tables or Z-ORDER on older ones — and VACUUM old files after the retention period. Delta makes compaction safe because it's just a new commit."`,
      mistakes: [
        'Partitioning by hour or device on a table that gets a few MB per hour.',
        'Running `VACUUM ... RETAIN 0 HOURS` — breaks time travel and can break running readers/streams.',
        'Fixing small files with `coalesce(1)` in a streaming job — kills parallelism.',
        'Follow-up trap: "Z-ORDER vs liquid clustering?" Z-ORDER rewrites data on each OPTIMIZE and works with partitions; liquid clustering is incremental, replaces partitioning, and lets you change keys — Databricks recommends it for new tables.',
      ],
      takeaway: 'Fewer, bigger files: write smart, compact with OPTIMIZE, cluster for skipping, VACUUM carefully.',
    },
    {
      id: 'structured-streaming-basics',
      title: 'Structured Streaming: Sources, Triggers, Output Modes, Checkpoints',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Structured Streaming treats a stream as an ever-growing table processed in micro-batches, with a checkpoint that remembers progress so restarts continue exactly where they stopped.',
      what: `**Structured Streaming** is Spark's streaming engine. The big idea: a stream is an **unbounded table** that keeps getting new rows. You write the **same DataFrame code** as for batch; Spark runs it **incrementally**, processing only the new data each time.

By default it works in **micro-batches**: every trigger, Spark checks the source for new data, processes it as a small batch job, writes the result, and records its progress.

Building blocks:
- **Source** — where data comes from: **Kafka** (or Azure Event Hubs via its Kafka endpoint), files in cloud storage (on Databricks: **Auto Loader**, \`format("cloudFiles")\`), Delta tables, and the \`rate\` source for tests.
- **Sink** — where results go: **Delta** tables (most common), Kafka, files, \`foreachBatch\` (custom code), \`console\`/\`memory\` (debugging).
- **Trigger** — when to run a micro-batch:
  - default: start the next batch as soon as the previous finishes;
  - \`processingTime="1 minute"\`: fixed interval;
  - \`availableNow=True\` (Spark 3.3+): process everything available now (in several batches) and **stop** — great for scheduled "incremental batch" jobs; replaces the deprecated \`once=True\`;
  - \`continuous\`: experimental low-latency mode with many limitations (rarely used).
- **Output mode** — what is written each batch:
  - \`append\` — only new rows that will never change (default);
  - \`update\` — only rows that changed since the last batch (for aggregations);
  - \`complete\` — the whole result table every time (small aggregations only).
- **Checkpoint location** — a folder where Spark stores which offsets were processed, which batches committed, and the **state** of aggregations. **Required** for production; it is what makes restarts safe.

#### Deeper version
- Kafka source gives columns \`key\`, \`value\` (binary), \`topic\`, \`partition\`, \`offset\`, \`timestamp\`. Cast \`value\` to string and parse with \`from_json\`.
- Rate limits: \`maxOffsetsPerTrigger\` (Kafka), \`maxFilesPerTrigger\` / \`cloudFiles.maxBytesPerTrigger\` (files) keep each micro-batch a predictable size.
- \`startingOffsets\` (\`earliest\`/\`latest\`) only applies to the **first** run; afterwards the checkpoint decides.
- **Do not change** the checkpoint path, and be careful changing the query (adding stateful operators, changing aggregation keys) — some changes are incompatible with existing checkpoint state.
- Monitor with \`query.lastProgress\` / \`query.status\`, the Streaming tab in the Spark UI, or a \`StreamingQueryListener\`: watch input rate vs processing rate and batch duration. If processing rate < input rate, lag grows.
- **Exactly-once**: replayable source (Kafka offsets) + checkpointed progress + **idempotent sink** (Delta, file sink) = each record affects the output once, even after failures. The Kafka **sink** is at-least-once.
- On Databricks, **Lakeflow Declarative Pipelines** (formerly Delta Live Tables / DLT) wrap streaming tables with managed checkpoints and data-quality expectations.`,
      why: `The role mentions streaming pipelines for sensor and BMS data via Kafka/Pub/Sub. You must explain micro-batches, triggers, output modes and checkpoints, and choose between always-on streaming and scheduled \`availableNow\` runs based on latency and cost.`,
      analogy: `A conveyor belt at a sorting centre. Every minute (trigger) a worker takes everything that arrived on the belt (new offsets), sorts it (your query), and puts it into bins (the sink). A clipboard (checkpoint) records "I have processed up to parcel #48,213". If the worker goes home sick, the replacement reads the clipboard and continues from #48,214 — no parcel is skipped or sorted twice.`,
      code: [
        {
          title: 'Kafka → parse → Delta bronze/silver (append)',
          lang: 'python',
          code: `import pyspark.sql.functions as F

schema = "device_id STRING, building_id STRING, metric STRING, value DOUBLE, ts TIMESTAMP"

raw = (spark.readStream.format("kafka")
    .option("kafka.bootstrap.servers", "broker-1:9092,broker-2:9092")
    .option("subscribe", "bms.readings")
    .option("startingOffsets", "earliest")       # first run only
    .option("maxOffsetsPerTrigger", 500000)      # cap batch size
    .load())

readings = (raw
    .select(F.col("value").cast("string").alias("json"),
            F.col("timestamp").alias("kafka_ts"))
    .withColumn("r", F.from_json("json", schema))
    .select("r.*", "kafka_ts", F.current_timestamp().alias("ingested_at")))

query = (readings.writeStream
    .format("delta")
    .outputMode("append")
    .option("checkpointLocation", "/chk/silver_readings")   # one per query, never shared
    .trigger(processingTime="1 minute")
    .toTable("iot.silver.readings_stream"))`,
        },
        {
          title: 'Same pipeline as a scheduled incremental job',
          lang: 'python',
          code: `# Run from a Databricks Job every 15 minutes: process what's new, then stop.
(readings.writeStream
    .format("delta")
    .option("checkpointLocation", "/chk/silver_readings")
    .trigger(availableNow=True)
    .toTable("iot.silver.readings_stream")
    .awaitTermination())

print(query.lastProgress)   # for a running query: inputRowsPerSecond, processedRowsPerSecond, batchDuration`,
        },
      ],
      output: `The first query reads new Kafka messages every minute (at most 500k per batch), parses the JSON into typed columns and appends them to a Delta table. The checkpoint records the Kafka offsets of each committed batch, so after a crash or redeploy it resumes exactly after the last committed batch.

The second version uses the **same checkpoint and code** but runs as a job: it processes everything that arrived since the last run and stops — cheaper than an always-on cluster when 15-minute latency is fine.`,
      questions: [
        {
          q: 'What is a micro-batch?',
          a: 'Structured Streaming\'s default execution model: at each trigger, Spark takes the new data from the source, runs it as a small batch job and commits the result and offsets.',
        },
        {
          q: 'Explain the three output modes.',
          a: 'Append writes only new final rows; update writes rows changed in this batch; complete rewrites the whole result table each batch. Append with aggregations requires a watermark.',
        },
        {
          q: 'What is stored in the checkpoint?',
          a: 'Source offsets per batch, commit logs, metadata, and the state store for stateful operators. It lets the query restart exactly where it stopped.',
        },
        {
          q: 'availableNow vs processingTime trigger?',
          a: '`processingTime` runs batches continuously at an interval on a running cluster. `availableNow` processes all currently available data and stops — ideal for scheduled incremental jobs.',
        },
        {
          q: 'How does Structured Streaming achieve exactly-once?',
          a: 'Replayable sources with tracked offsets, write-ahead logs and checkpointed state, and idempotent or transactional sinks such as Delta. Together, reprocessing after failure does not duplicate output.',
        },
      ],
      spoken: `"Structured Streaming treats a stream as an unbounded table and runs my normal DataFrame code incrementally in micro-batches. A typical sensor pipeline reads Kafka, casts value to string, parses with from_json and appends to a Delta table. The trigger controls cadence — a processing-time interval for an always-on stream, or availableNow to process what's new and stop as a scheduled job. The output mode is append, update or complete. The checkpoint stores offsets and state, and with a replayable source and Delta as an idempotent sink, I get exactly-once results across restarts."`,
      mistakes: [
        'Sharing one checkpoint folder between two queries, or deleting it to "fix" an error — duplicates or lost progress.',
        'Expecting `startingOffsets` to apply on restart — the checkpoint wins after the first run.',
        'Using `complete` mode on a large aggregation — the whole table is rewritten every batch.',
        'Follow-up trap: "Is Spark streaming real-time?" Micro-batches usually give seconds of latency. For millisecond-level actions (e.g. a safety shutoff), use edge logic or a dedicated stream processor; Spark is for analytics and near-real-time pipelines.',
      ],
      takeaway: 'Stream = unbounded table in micro-batches; source + trigger + output mode + checkpoint + idempotent sink = reliable exactly-once pipelines.',
    },
    {
      id: 'watermarks-stateful-streaming',
      title: 'Event Time, Watermarks and Stateful Streaming',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Aggregate streams by the time the reading happened (event time); a watermark tells Spark how late data can be, so it can finalise windows and drop old state.',
      what: `Two different clocks:
- **Event time** — when the sensor took the reading (\`ts\` in the message).
- **Processing time** — when Spark processed it.

They differ because devices buffer data when the network drops, gateways batch messages, and Kafka can lag. A 10:00 reading may arrive at 10:25. For correct KPIs you aggregate by **event time**.

A **stateful** operation (windowed aggregation, deduplication, stream-stream join) must **remember** data across micro-batches — this memory is the **state**, stored on executors and saved in the checkpoint.

A **watermark** solves "how long do I keep state?":
\`\`\`python
df.withWatermark("ts", "10 minutes")
\`\`\`
means "I accept data up to 10 minutes late". Spark tracks the **maximum event time seen**; the watermark = max event time - 10 minutes. Windows ending before the watermark are **final**: in \`append\` mode they are written once, then their state is **dropped**. Data older than the watermark may be dropped as **too late**.

#### Deeper version
- **Guarantee direction**: data later than the threshold is *not guaranteed* to be dropped (it may still be counted if its state still exists), but data within the threshold is guaranteed to be processed.
- **Append vs update with watermarks**: in \`append\`, a 15-minute window is emitted only after the watermark passes its end (adds latency = window + delay). In \`update\`, partial results are emitted each batch and refined — lower latency, but the sink must handle updates (Delta MERGE via foreachBatch).
- **Without a watermark**, aggregation state grows forever → memory pressure and slow checkpoints.
- **Deduplication**: \`dropDuplicates(["device_id", "ts"])\` with a watermark (include the event-time column) bounds state. Spark 3.5 added \`dropDuplicatesWithinWatermark\` for dedup on keys where duplicates may have different timestamps.
- **Stream-stream joins** need watermarks on both sides plus a time-range condition so Spark can drop old buffered rows. **Stream-static joins** (stream of readings + Delta table of devices) need no watermark; the static side is re-read each batch for Delta.
- **Multiple watermarks**: Spark uses the minimum across inputs by default (safe).
- **State store**: default stores state in executor memory (with checkpointed files). For large state (millions of devices), use the **RocksDB** state store provider (\`spark.sql.streaming.stateStore.providerClass\` = RocksDB provider; built into Spark and on Databricks).
- **Custom state** per key in Python: \`applyInPandasWithState\` (Spark 3.4+) — e.g. track each device's last status to emit "device went offline" events with timeouts. Spark 4.0 adds the newer \`transformWithState\` / \`transformWithStateInPandas\` API.`,
      why: `Sensor data is always late and out of order. Interviewers ask "how do you handle late data in a stream?" and expect event time, watermarks, the trade-off between lateness and latency/state size, and what happens to data later than the watermark.`,
      analogy: `A teacher collecting homework for the 9 o'clock deadline. She waits until 9:10 (the watermark: 10 minutes of grace) before marking the class's work as final and handing out grades (emitting the window). Homework arriving at 9:30 is too late — the grades are already out and the pile has been cleared from her desk (state dropped). A longer grace period catches more late work but delays grades and keeps a bigger pile on the desk.`,
      code: [
        {
          title: '15-minute energy per building with 10 minutes of lateness',
          lang: 'python',
          code: `import pyspark.sql.functions as F

kwh_15m = (readings                                   # streaming DataFrame from Kafka
    .filter(F.col("metric") == "kwh_delta")
    .withWatermark("ts", "10 minutes")                # event-time column + allowed lateness
    .groupBy("building_id", F.window("ts", "15 minutes"))
    .agg(F.sum("value").alias("kwh"), F.count("*").alias("n_readings"))
    .select("building_id", F.col("window.start").alias("interval_start"), "kwh", "n_readings"))

(kwh_15m.writeStream
    .format("delta")
    .outputMode("append")                              # each window written once, when final
    .option("checkpointLocation", "/chk/gold_kwh_15m")
    .trigger(processingTime="1 minute")
    .toTable("iot.gold.kwh_15m"))`,
        },
        {
          title: 'Streaming dedup with bounded state',
          lang: 'python',
          code: `deduped = (readings
    .withWatermark("ts", "30 minutes")
    .dropDuplicates(["device_id", "metric", "ts"]))   # includes event-time column -> state is cleaned

# Spark 3.5+: duplicates identified by a message id, timestamps may differ slightly
deduped_by_id = (raw_msgs
    .withWatermark("ts", "30 minutes")
    .dropDuplicatesWithinWatermark(["message_id"]))`,
        },
      ],
      output: `Suppose readings arrive with event times up to 10:31. The watermark is 10:21, so the 10:00-10:15 window is final and is written once to \`iot.gold.kwh_15m\`; its state is removed. The 10:15-10:30 window stays open until the watermark passes 10:30 (i.e. once data with event time ≥ 10:40 arrives). A reading stamped 10:05 that arrives after that is late beyond the threshold and is ignored for the finalised window.

The dedup queries remember keys for 30 minutes of event time, then forget them, so state stays bounded.`,
      questions: [
        {
          q: 'Event time vs processing time?',
          a: 'Event time is when the reading happened (in the data); processing time is when Spark handled it. KPIs should use event time because data arrives late and out of order.',
        },
        {
          q: 'What is a watermark?',
          a: 'A moving threshold = max event time seen minus the allowed delay. It tells Spark when a window can be finalised and its state dropped, and which data is too late.',
        },
        {
          q: 'What happens to data that arrives after the watermark?',
          a: 'It may be dropped for stateful operations (the window is already finalised). It is not strictly guaranteed to be dropped, but you must not rely on it being counted. Route very late data to a separate batch correction if it matters.',
        },
        {
          q: 'Why is a watermark needed for append mode aggregations?',
          a: 'Append writes a row only once, when it is final. Without a watermark Spark never knows a window is final, so it could never emit it (and state would grow forever).',
        },
        {
          q: 'What is RocksDB state store for?',
          a: 'Keeping large streaming state on local disk via RocksDB instead of the JVM heap, reducing GC pressure and OOM risk for millions of keys.',
        },
      ],
      spoken: `"For sensor streams I aggregate on event time — the timestamp in the reading — because devices buffer and data arrives late and out of order. Windowed aggregations and dedup are stateful, so I add a watermark, for example ten minutes on ts: Spark tracks the max event time, subtracts ten minutes, finalises windows before that point and drops their state. In append mode each window is written once when final; in update mode I get early partial results and merge them. The trade-off is lateness tolerance versus latency and state size. For very large state I use the RocksDB state store, and data later than the watermark I handle with a periodic batch correction."`,
      mistakes: [
        'Putting the watermark on processing time (`current_timestamp()`) — then "late" data is never detected properly.',
        'Applying `withWatermark` after the aggregation — it must be on the event-time column before the stateful operation.',
        'Using `dropDuplicates(["device_id"])` on a stream without a watermark — state grows forever.',
        'Follow-up trap: "Your 15-minute KPI arrives 25 minutes late in the dashboard; why?" Append mode waits for window end + watermark delay + trigger; use update mode with a MERGE sink if you need early results.',
      ],
      takeaway: 'Aggregate on event time, bound state with a watermark, and choose lateness vs latency on purpose.',
    },
    {
      id: 'foreachbatch-merge-exactly-once',
      title: 'foreachBatch, MERGE Upserts and Exactly-Once Writes',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'foreachBatch gives you each micro-batch as a normal DataFrame so you can MERGE into Delta or write to several sinks; make it idempotent because a batch can be replayed.',
      what: `\`foreachBatch\` lets you run **any batch code** on each micro-batch: \`writeStream.foreachBatch(my_function)\`. Spark calls \`my_function(batch_df, batch_id)\` once per micro-batch.

Why you need it:
- **Upserts**: streaming sinks only append. To keep a "latest state per device" table (last reading, last-seen time, status), you **MERGE** each batch into a Delta table — update existing rows, insert new ones.
- Writing one stream to **several sinks** (Delta + an alert topic).
- Using batch-only APIs (JDBC writes, Delta \`MERGE\`, custom APIs).

**MERGE** (Delta) is an "upsert": match source rows to target rows on a key; \`WHEN MATCHED THEN UPDATE\`, \`WHEN NOT MATCHED THEN INSERT\` (and optionally \`DELETE\`).

**Exactly-once** here means: even if a batch is processed twice (after a crash between writing and committing the checkpoint), the final table is the same as if it ran once. \`foreachBatch\` itself is **at-least-once**, so your function must be **idempotent** (running it twice = same result).

#### Deeper version
How to make foreachBatch idempotent:
- **MERGE with a deterministic condition** — e.g. update only if \`s.ts > t.ts\`. Re-running the same batch changes nothing the second time.
- **Dedup inside the batch first** — MERGE fails if several source rows match the same target row ("multiple source rows matched"); keep one row per key with \`row_number\`.
- **Plain appends**: use Delta's idempotent write options \`txnAppId\` (a stable id for this query) and \`txnVersion\` (the \`batch_id\`); Delta skips a write whose (appId, version) it has already committed.
- Do not rely on side effects that cannot be undone (sending emails/alerts) without your own dedup key.

Performance:
- MERGE rewrites the files that contain matched rows. Add **partition or clustering filters** to the merge condition (e.g. \`t.date = s.date\`) to touch fewer files, and keep the target clustered by the key. Databricks **deletion vectors** reduce rewrite cost.
- Use \`batch_df.sparkSession\` (not a global \`spark\`) inside the function — required with Spark Connect.
- \`cache\`/\`persist\` the batch if you write it to multiple sinks, then \`unpersist\`.

Also note: **CDC** sources (Debezium, Planon change exports) map naturally to MERGE with \`whenMatchedDelete\` for delete events. Databricks offers \`APPLY CHANGES\` / \`AUTO CDC\` in Lakeflow Declarative Pipelines for this — check current naming in the docs.`,
      why: `"Latest state per device" and "upsert changes from the IWMS" are everyday requirements. Interviewers ask how you do upserts from a stream and how you avoid duplicates after failures — the answer is foreachBatch + idempotent MERGE.`,
      analogy: `A warehouse stock sheet. Every hour a courier brings a bundle of delivery notes (micro-batch). You update the stock sheet: if an item is already listed, overwrite its count if this note is newer; if not, add a new line (MERGE). If the courier accidentally brings the same bundle twice, applying it again changes nothing because you only overwrite with newer notes (idempotent).`,
      code: [
        {
          title: 'Keep a latest-state table per device',
          lang: 'python',
          code: `from delta.tables import DeltaTable
from pyspark.sql import Window
import pyspark.sql.functions as F

def upsert_device_state(batch_df, batch_id):
    spark = batch_df.sparkSession

    # 1) one row per device in this batch: the newest reading
    w = Window.partitionBy("device_id").orderBy(F.col("ts").desc())
    latest = (batch_df
        .withColumn("rn", F.row_number().over(w))
        .filter("rn = 1")
        .select("device_id", "building_id", "metric", "value",
                F.col("ts").alias("last_seen")))

    # 2) idempotent upsert: only move forward in time
    target = DeltaTable.forName(spark, "iot.silver.device_state")
    (target.alias("t")
        .merge(latest.alias("s"), "t.device_id = s.device_id")
        .whenMatchedUpdateAll(condition="s.last_seen > t.last_seen")
        .whenNotMatchedInsertAll()
        .execute())

(readings.writeStream
    .foreachBatch(upsert_device_state)
    .option("checkpointLocation", "/chk/device_state")
    .trigger(processingTime="30 seconds")
    .start())`,
        },
        {
          title: 'Idempotent append to two sinks',
          lang: 'python',
          code: `import pyspark.sql.functions as F

APP_ID = "bms-alarms-v1"   # stable per query

def write_alarms(batch_df, batch_id):
    batch_df.persist()
    alarms = batch_df.filter((F.col("metric") == "co2_ppm") & (F.col("value") > 1500))

    (alarms.write.format("delta").mode("append")
        .option("txnAppId", APP_ID)
        .option("txnVersion", batch_id)      # Delta skips if this batch was already written
        .saveAsTable("iot.gold.co2_alarms"))

    (alarms.selectExpr("device_id AS key", "to_json(struct(*)) AS value")
        .write.format("kafka")
        .option("kafka.bootstrap.servers", "broker-1:9092")
        .option("topic", "bms.alarms")
        .save())                             # Kafka: at-least-once -> consumers dedup by key+ts
    batch_df.unpersist()

readings.writeStream.foreachBatch(write_alarms).option("checkpointLocation", "/chk/alarms").start()`,
        },
      ],
      output: `\`device_state\` always holds one row per device with its most recent reading. If batch 812 is replayed after a failure, the MERGE finds \`s.last_seen\` equal to \`t.last_seen\`, the condition is false, and nothing changes — idempotent. New devices are inserted automatically.

In the second example the Delta alarm table is protected by \`txnAppId\` + \`txnVersion\`: a replayed batch is skipped. The Kafka write may duplicate on replay, so downstream consumers deduplicate by key and timestamp.`,
      questions: [
        {
          q: 'Why use foreachBatch?',
          a: 'To run batch-only operations on each micro-batch — Delta MERGE upserts, JDBC writes, writing to multiple sinks — while keeping streaming checkpoints and triggers.',
        },
        {
          q: 'Is foreachBatch exactly-once?',
          a: 'By itself it is at-least-once: a batch can be re-run after a failure with the same batch_id. You make it effectively exactly-once by making the function idempotent (conditional MERGE, Delta txnAppId/txnVersion).',
        },
        {
          q: 'Why might MERGE fail with "multiple source rows matched"?',
          a: 'The source batch has several rows for the same key. Deduplicate inside the batch first (e.g. row_number by key ordered by time).',
        },
        {
          q: 'How do you make MERGE faster on a big table?',
          a: 'Add partition/clustering predicates to the condition so fewer files are scanned and rewritten, cluster the target on the merge key, keep batches reasonably sized, and use deletion vectors where available.',
        },
      ],
      spoken: `"Streaming sinks only append, so for upserts I use foreachBatch: Spark gives me each micro-batch as a normal DataFrame and the batch id. For a latest-state-per-device table I dedup the batch with row_number, then MERGE into Delta — update when matched and the source is newer, insert when not matched. foreachBatch is at-least-once, because a batch can be replayed after a crash, so I make it idempotent: the 'only if newer' condition does that for MERGE, and for appends I use Delta's txnAppId and txnVersion with the batch id. That gives effectively exactly-once results."`,
      mistakes: [
        'Not deduplicating the batch before MERGE — fails with multiple matches, or the result depends on order.',
        'Using the global `spark` variable inside the function instead of `batch_df.sparkSession` (breaks on Spark Connect / serverless).',
        'Unconditional `whenMatchedUpdateAll()` — a replayed or late batch can overwrite newer state with older data.',
        'Follow-up trap: "Could you use update output mode to Delta instead?" The Delta streaming sink supports append and complete, not update; for upsert semantics use foreachBatch + MERGE.',
      ],
      takeaway: 'foreachBatch + deduped, conditional MERGE = streaming upserts that stay correct when batches replay.',
    },
    {
      id: 'performance-tuning-checklist',
      title: 'Spark Performance Tuning Checklist',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'A step-by-step approach: measure in the Spark UI, then fix data layout, shuffles, joins, skew, partitions, UDFs and memory — in that order.',
      what: `When someone says "this Spark job is slow", follow a method instead of guessing.

**1. Measure first (Spark UI).**
- Jobs/Stages: which stage takes the most time?
- Task metrics: max vs median duration (skew?), shuffle read/write size, **spill**, GC time.
- SQL tab: the final plan with rows per operator — where do rows explode or where is the scan reading too much?

**2. Read less data.**
- Filter early on **partition/clustering columns**; select only needed columns.
- Store as **Delta/Parquet**, not CSV/JSON. Compact small files; use liquid clustering or Z-ORDER for common filters.

**3. Shuffle less.**
- **Broadcast** small dimensions. Aggregate **before** joining. Avoid needless \`distinct\`, \`orderBy\`, \`repartition\`.

**4. Balance the work.**
- Right-size partitions (~128 MB); set \`shuffle.partitions\` sensibly and keep **AQE** on.
- Fix **skew** (AQE skew join, salting, isolate hot keys, drop null keys).

**5. Stay in the JVM.**
- Replace Python UDFs with built-ins; otherwise pandas UDFs.
- No \`collect()\` / \`toPandas()\` on big data.

**6. Reuse wisely.**
- Cache only DataFrames used multiple times; unpersist. Or write intermediate Delta tables.

**7. Right-size the cluster.**
- Executors with 4-5 cores; enough memory and overhead; **autoscaling** for variable loads; **Photon** on Databricks for SQL-heavy work; spot instances for workers in batch jobs.

#### Deeper version
- **Change one thing at a time** and compare on the same data; record before/after (duration, cost, shuffle bytes).
- Check **cost**, not only speed: a job that is 10% faster on twice the nodes may be worse. Scheduled \`availableNow\` streams can replace always-on clusters.
- Join order and filters can matter when Catalyst lacks stats — \`ANALYZE TABLE\` helps CBO/AQE decisions.
- Look for **repeated computation**: several actions on an uncached DataFrame, or the same expensive subquery in several outputs.
- **Driver bottlenecks**: Python loops calling Spark per building/site (400 small jobs) — rewrite as one job over all sites (group by site) to use the cluster's parallelism.
- **Wide transformations in streaming**: keep state bounded (watermarks), use RocksDB for big state, size triggers so batch duration < trigger interval.
- **Write side**: \`partitionBy\` cardinality, file sizes, \`optimizeWrite\`. MERGE performance: prune the target with partition/clustering predicates.
- Know a few key configs by name: \`spark.sql.shuffle.partitions\`, \`spark.sql.adaptive.enabled\`, \`spark.sql.autoBroadcastJoinThreshold\`, \`spark.sql.files.maxPartitionBytes\`, \`spark.executor.memory\`/\`memoryOverhead\`/\`cores\`.`,
      why: `Nearly every senior data engineering interview has a "slow job" scenario. A structured answer (measure → read less → shuffle less → balance → stay in JVM → reuse → right-size) shows experience far better than a list of random configs.`,
      analogy: `A doctor does not prescribe medicine before examining the patient. First the check-up (Spark UI), then the diagnosis (which stage, which symptom: skew, spill, too much I/O), then the treatment that fits — and one treatment at a time so you know which one worked.`,
      code: [
        {
          title: 'Before: typical slow notebook code',
          lang: 'python',
          code: `import pyspark.sql.functions as F

# Slow: CSV, inferSchema, Python UDF, join before filter, a loop of small jobs, collect
df = spark.read.option("header", True).option("inferSchema", True).csv("/raw/readings/")
to_kwh = F.udf(lambda wh: wh / 1000 if wh is not None else None, "double")
df = df.join(spark.table("iot.silver.devices"), "device_id").withColumn("kwh", to_kwh("wh"))

results = []
for site in [r.site_id for r in df.select("site_id").distinct().collect()]:
    results.append(df.filter(F.col("site_id") == site).agg(F.sum("kwh")).collect()[0][0])`,
        },
        {
          title: 'After: same result, cluster-friendly',
          lang: 'python',
          code: `import pyspark.sql.functions as F

readings = spark.table("iot.silver.readings")            # Delta, typed, compacted
devices = spark.table("iot.silver.devices").select("device_id", "site_id")

site_kwh = (readings
    .filter(F.col("date") >= "2024-03-01")               # partition/cluster pruning
    .select("device_id", (F.col("wh") / 1000).alias("kwh"))  # built-in, not UDF
    .join(F.broadcast(devices), "device_id")             # no shuffle of readings
    .groupBy("site_id").agg(F.sum("kwh").alias("kwh")))  # one job for all sites

site_kwh.write.mode("overwrite").saveAsTable("iot.gold.site_kwh")`,
        },
      ],
      output: `The "before" code infers a schema (extra pass over CSV), runs a Python UDF per row, shuffles the full readings for the join, then launches one job **per site** from the driver (hundreds of sequential jobs) and collects results one by one.

The "after" code reads a typed Delta table with pruning, uses a built-in division, broadcasts the device table, and computes all sites in a single parallel job written to a table. Typically this goes from hours to minutes.`,
      questions: [
        {
          q: 'A Spark job got slow. What do you check first?',
          a: 'The Spark UI: the slowest stage, its task distribution (max vs median for skew), shuffle sizes, spill and GC, and the SQL plan for scans without pruning, missing broadcasts or exploding joins.',
        },
        {
          q: 'Name five common optimisations.',
          a: 'Columnar formats with partition/cluster pruning, broadcast joins, fixing skew (AQE/salting), right-sized shuffle partitions with AQE, replacing Python UDFs with built-ins — plus caching reused data and compacting small files.',
        },
        {
          q: 'Why is a Python loop over sites calling Spark slow?',
          a: 'Each iteration is a separate small job launched sequentially from the driver, so the cluster is mostly idle. Express it as one groupBy over all sites so Spark parallelises it.',
        },
      ],
      spoken: `"I start by measuring in the Spark UI: which stage is slow, whether one task is much slower than the median, how much it shuffles and spills, and what the SQL plan actually did. Then I work through a checklist: read less with Delta, pruning and compaction; shuffle less with broadcast joins and aggregating early; balance the work with right-sized partitions, AQE and skew fixes; stay in the JVM by replacing Python UDFs and avoiding collect; cache only what's reused; and finally right-size the cluster, including Photon or autoscaling. I change one thing at a time and track both runtime and cost."`,
      mistakes: [
        'Starting with configuration tweaks before looking at the plan and the UI.',
        'Adding more nodes to fix skew — the one hot task still runs on one core.',
        'Tuning on a tiny sample — skew and spill only appear at real volume.',
        'Follow-up trap: "What is the single most impactful change usually?" Data layout and reading less (Delta, pruning, compaction, no small files), followed by eliminating unnecessary shuffles.',
      ],
      takeaway: 'Measure, then: read less, shuffle less, balance partitions, stay in the JVM, cache wisely, right-size the cluster.',
    },
  ],
  rapidFire: [
    { q: 'What is Apache Spark?', a: 'A distributed engine that processes large data in parallel across a cluster, for batch and streaming.' },
    { q: 'What is PySpark?', a: 'The Python API for Spark; the heavy work still runs in the JVM.' },
    { q: 'When is pandas better than Spark?', a: 'When the data fits comfortably on one machine; no cluster overhead.' },
    { q: 'What does the driver do?', a: 'Runs your program, builds and optimises the plan, schedules tasks, gathers action results.' },
    { q: 'What is an executor?', a: 'A JVM process on a worker that runs tasks and holds cache/shuffle data.' },
    { q: 'How many tasks run at once?', a: 'Executors x cores per executor.' },
    { q: 'What creates a job?', a: 'An action such as count, collect, show or write.' },
    { q: 'What creates a new stage?', a: 'A shuffle (wide transformation).' },
    { q: 'One task processes what?', a: 'One partition for one stage.' },
    { q: 'What is the DAG?', a: 'The directed acyclic graph of operations Spark builds and splits into stages.' },
    { q: 'Entry point in modern Spark?', a: 'SparkSession (`spark`).' },
    { q: 'RDD vs DataFrame in one line?', a: 'RDD is opaque objects; DataFrame has a schema so Catalyst can optimise it.' },
    { q: 'Does PySpark have Datasets?', a: 'No — Datasets are Scala/Java only.' },
    { q: 'Is Spark SQL faster than the DataFrame API?', a: 'No, both compile to the same plan.' },
    { q: 'What is lazy evaluation?', a: 'Transformations build a plan; nothing runs until an action.' },
    { q: 'Is cache() an action?', a: 'No, it is lazy; the next action fills the cache.' },
    { q: 'Name three narrow transformations.', a: 'filter, select, withColumn (also union, coalesce).' },
    { q: 'Name three wide transformations.', a: 'groupBy, join (non-broadcast), orderBy (also distinct, repartition).' },
    { q: 'Default spark.sql.shuffle.partitions?', a: '200.' },
    { q: 'repartition vs coalesce?', a: 'repartition shuffles to any count; coalesce merges down without a shuffle.' },
    { q: 'Danger of coalesce(1)?', a: 'The whole upstream stage may run in one task.' },
    { q: 'What does write.partitionBy do?', a: 'Creates one folder per value for partition pruning on read.' },
    { q: 'Good partition size?', a: 'Roughly 100-200 MB.' },
    { q: 'Default input split size?', a: '`spark.sql.files.maxPartitionBytes` = 128 MB.' },
    { q: 'Why Parquet over CSV?', a: 'Columnar, compressed, typed, with stats for skipping.' },
    { q: 'What does Delta add to Parquet?', a: 'A transaction log: ACID, MERGE, time travel, schema enforcement.' },
    { q: 'Default save mode?', a: '`errorifexists`.' },
    { q: 'Why avoid inferSchema?', a: 'Extra pass over data and unstable, sometimes wrong types.' },
    { q: 'What happens to bad values with an explicit schema in PERMISSIVE mode?', a: 'They become null; the raw line can go to `_corrupt_record`.' },
    { q: 'Why `&` instead of `and` in filters?', a: 'Python `and` cannot combine Column expressions; use `&`, `|`, `~` with parentheses.' },
    { q: 'Does `col != "x"` keep nulls?', a: 'No — null comparisons are unknown, so those rows are dropped.' },
    { q: 'count(*) vs count(col)?', a: 'count(*) counts rows; count(col) counts non-null values.' },
    { q: 'Null-safe equality?', a: '`eqNullSafe` or SQL `<=>`.' },
    { q: 'Value at the latest timestamp per group?', a: '`F.max_by("value", "ts")`.' },
    { q: 'Exact vs approximate distinct count?', a: '`countDistinct` exact and costly; `approx_count_distinct` uses HyperLogLog.' },
    { q: 'Default broadcast join threshold?', a: '10 MB (`spark.sql.autoBroadcastJoinThreshold`).' },
    { q: 'Default strategy for two big tables?', a: 'Sort-merge join.' },
    { q: 'Which join finds devices with no readings?', a: '`left_anti`.' },
    { q: 'Do null keys match in joins?', a: 'No, unless you use eqNullSafe.' },
    { q: 'rowsBetween vs rangeBetween?', a: 'Rows counts physical rows; range uses the order value (e.g. seconds) — use range for irregular sensors.' },
    { q: 'Dedup keeping the latest row?', a: 'row_number over (key) ordered by time desc, keep rn = 1.' },
    { q: 'Window without partitionBy?', a: 'All data goes to one partition — very slow.' },
    { q: 'Tumbling vs sliding window?', a: 'Tumbling: fixed, non-overlapping; sliding: fixed size moving by a smaller step, overlapping.' },
    { q: 'How are Spark timestamps stored?', a: 'As UTC instants; displayed in `spark.sql.session.timeZone`.' },
    { q: 'Local daily totals across countries?', a: 'Convert UTC to each building\'s IANA zone with from_utc_timestamp, then to_date.' },
    { q: 'Parse a JSON string column?', a: '`F.from_json(col, schema)`.' },
    { q: 'explode vs explode_outer?', a: 'explode drops null/empty arrays; explode_outer keeps them.' },
    { q: 'Why are Python UDFs slow?', a: 'Row-by-row serialisation to Python and no Catalyst optimisation.' },
    { q: 'Faster alternative to a Python UDF?', a: 'A built-in function; otherwise a pandas UDF (Arrow batches).' },
    { q: 'Temp view scope?', a: 'One SparkSession; it stores no data.' },
    { q: 'Default DataFrame cache level?', a: 'Memory and disk.' },
    { q: 'cache vs checkpoint?', a: 'Cache keeps lineage and can be evicted; checkpoint writes data and cuts lineage.' },
    { q: 'Built-in DataFrame assert in Spark 3.5?', a: '`pyspark.testing.assertDataFrameEqual`.' },
    { q: 'count vs collect?', a: 'count returns one number; collect returns all rows to the driver.' },
    { q: 'Cheap top-N?', a: '`orderBy(...).limit(n)` → TakeOrderedAndProject, no full sort.' },
    { q: 'Check if a DataFrame is empty?', a: '`df.isEmpty()` — not `count() == 0`.' },
    { q: 'What does Catalyst do?', a: 'Optimises the logical plan (pushdown, pruning) and picks physical strategies.' },
    { q: 'What does Tungsten do?', a: 'Compact binary memory, off-heap management, whole-stage code generation.' },
    { q: 'Exchange in a plan means?', a: 'A shuffle.' },
    { q: 'Is AQE on by default?', a: 'Yes, since Spark 3.2.' },
    { q: 'Three AQE features?', a: 'Coalesce shuffle partitions, switch to broadcast join, split skewed join partitions.' },
    { q: 'Symptom of skew?', a: 'One straggler task with far larger shuffle read than the median.' },
    { q: 'What is salting?', a: 'Adding a random suffix to a hot key and replicating the other side so the key spreads across partitions.' },
    { q: 'What is spill?', a: 'Writing intermediate data to disk when execution memory is not enough.' },
    { q: 'Exit code 137 on Kubernetes?', a: 'Container killed for exceeding memory — often off-heap/Python overhead.' },
    { q: 'Fix small files in Delta?', a: '`OPTIMIZE` (plus optimized writes / auto compaction), then `VACUUM`.' },
    { q: 'Newer alternative to partitioning + Z-ORDER?', a: 'Liquid clustering (`CLUSTER BY`).' },
    { q: 'Three streaming output modes?', a: 'append, update, complete.' },
    { q: 'Trigger to process what is available and stop?', a: '`trigger(availableNow=True)`.' },
    { q: 'What is in a streaming checkpoint?', a: 'Offsets, commit log and state.' },
    { q: 'What is a watermark?', a: 'Max event time seen minus allowed lateness; finalises windows and bounds state.' },
    { q: 'Upserts from a stream?', a: 'foreachBatch + Delta MERGE.' },
    { q: 'Is foreachBatch exactly-once?', a: 'At-least-once; make it idempotent (conditional MERGE, txnAppId/txnVersion).' },
    { q: 'Large streaming state store?', a: 'RocksDB state store provider.' },
  ],
};
