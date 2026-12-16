// Interview problems for the Apache Spark & PySpark stack.
// See CONTENT_GUIDE.md ("Interview problems") for the format. Code targets Spark 3.5 / Databricks.

export default {
  stackId: 'spark',
  problems: [
    {
      id: 'lazy-eval-output',
      title: 'How many jobs run, and what is printed?',
      difficulty: 'easy',
      type: 'output',
      frequency: 'very common',
      relatedTopic: 'lazy-evaluation',
      question: `What does this print, and which lines actually start a Spark job?

\`\`\`python
import pyspark.sql.functions as F

df = spark.range(1, 6)                                   # ids 1..5
df2 = df.withColumn("sq", F.col("id") * F.col("id"))
df2.filter(F.col("sq") > 100)
print(df2.count())

df3 = df2.filter(F.col("sq") > 5)
print(df3.count())

df3.cache()
print(df3.agg(F.sum("sq")).collect()[0][0])
\`\`\``,
      hints: [
        'Which of these methods are transformations and which are actions?',
        'DataFrames are immutable. What happens to the result of line 3?',
        'Squares of 1..5 are 1, 4, 9, 16, 25.',
      ],
      solution: `**Output:**

\`\`\`text
5
3
50
\`\`\`

**Line by line:**
- \`spark.range\`, \`withColumn\`, \`filter\` are **transformations** — they only build a plan. No job.
- \`df2.filter(F.col("sq") > 100)\` creates a new DataFrame that nobody keeps. It has **no effect** on \`df2\` (immutability) and runs nothing.
- \`df2.count()\` is an **action** → job 1 → \`5\`.
- \`df3.count()\` → job 2 → squares greater than 5 are 9, 16, 25 → \`3\`.
- \`df3.cache()\` is **lazy** — it only marks \`df3\` for caching.
- \`collect()\` → job 3 → computes \`df3\` again (filling the cache) and sums 9 + 16 + 25 = \`50\`.

So **three jobs** (count, count, collect). Without the \`cache()\`, the third job would still recompute from \`range\`; with it, later actions on \`df3\` would reuse the cached rows.`,
      followUps: [
        {
          q: 'If you called df3.count() again after the collect, would it recompute?',
          a: 'No — the collect materialised the cache for all partitions of `df3`, so the next action reads from the cache (visible in the Storage tab).',
        },
        {
          q: 'Is reading a Parquet file an action?',
          a: 'Not formally, but it may start a small job to list files or read footers for the schema. The full scan happens only at an action.',
        },
      ],
    },
    {
      id: 'null-filter-output',
      title: 'Where did my offline devices go? (null semantics)',
      difficulty: 'easy',
      type: 'output',
      frequency: 'common',
      relatedTopic: 'null-handling',
      question: `Predict each printed line.

\`\`\`python
import pyspark.sql.functions as F

df = spark.createDataFrame(
    [("d1", "ok", 21.0), ("d2", None, None), ("d3", "fault", 23.0), ("d4", "ok", None)],
    "device_id string, status string, value double")

print(df.filter(F.col("status") != "fault").count())
print(df.filter(F.col("value") > 20).count() + df.filter(F.col("value") <= 20).count())
print(df.select(F.count("*"), F.count("value"), F.avg("value")).first())
print(df.na.fill({"value": 0.0}).agg(F.avg("value")).first()[0])
\`\`\``,
      hints: [
        'What is `null != "fault"`? True, false, or something else?',
        'Aggregates ignore nulls; `count("*")` does not.',
        'After filling nulls with 0, the average has 4 values in the denominator.',
      ],
      solution: `**Output:**

\`\`\`text
2
2
Row(count(1)=4, count(value)=2, avg(value)=22.0)
11.0
\`\`\`

**Why:**
1. \`status != "fault"\`: d1 → true, d2 → \`null != "fault"\` is **null** (unknown), d3 → false, d4 → true. \`filter\` keeps only true → **2**. Device d2 silently disappeared.
2. \`value > 20\` is true for d1 and d3; \`value <= 20\` is true for nobody; d2 and d4 (null) are in **neither** → 2 + 0 = **2**, not 4.
3. \`count(*)\` counts rows (4); \`count(value)\` counts non-null values (2); \`avg\` ignores nulls → (21 + 23) / 2 = 22.0.
4. Filling nulls with 0 changes the meaning: (21 + 0 + 23 + 0) / 4 = **11.0**. For a temperature, that is a wrong KPI.

**Fixes:**

\`\`\`python
df.filter(~F.col("status").eqNullSafe("fault"))           # keeps d1, d2, d4
df.filter((F.col("status") != "fault") | F.col("status").isNull())   # same
\`\`\``,
      followUps: [
        {
          q: 'How would you fill missing temperatures more sensibly?',
          a: 'Forward-fill per device with `F.last("value", ignorenulls=True)` over a window ordered by time (optionally only within a max gap), or leave them null and report data completeness separately.',
        },
        {
          q: 'Would an inner join on status match the d2 row to a lookup row with status null?',
          a: 'No — null keys never match in an equi-join. Use `eqNullSafe` in the condition if that is really required.',
        },
      ],
    },
    {
      id: 'daily-energy-per-building',
      title: 'Daily energy KPIs per building',
      difficulty: 'easy',
      type: 'coding',
      frequency: 'very common',
      relatedTopic: 'groupby-agg',
      question: `You have a Delta table \`iot.silver.readings\`:

\`\`\`text
site_id | building_id | device_id | metric      | value | ts (UTC timestamp)
STO-01  | B1          | m-1       | kwh_delta   | 1.2   | 2024-03-01 00:15:00
STO-01  | B1          | m-1       | kwh_delta   | 1.4   | 2024-03-01 00:30:00
STO-01  | B1          | p-1       | power_kw    | 5.6   | 2024-03-01 00:30:00
...
\`\`\`

Write PySpark that produces, per site, building and UTC date: total kWh (sum of \`kwh_delta\`), peak power (max of \`power_kw\`), number of distinct reporting devices, and number of readings. Write the result to \`iot.gold.daily_building_energy\`, replacing only the dates you computed (March 2024).`,
      hints: [
        'Use `F.to_date("ts")` for the day and one `groupBy` with several aggregates.',
        'Conditional aggregates: `F.sum(F.when(cond, col))` — `when` without `otherwise` gives null, which `sum` ignores.',
        'For a partial overwrite of a Delta table use the `replaceWhere` option.',
      ],
      solution: `**Idea:** filter the month once, compute everything in a single \`groupBy\` with conditional aggregates, and overwrite only that month in the Delta table.

\`\`\`python
import pyspark.sql.functions as F

readings = spark.table("iot.silver.readings")

daily = (readings
    .filter((F.col("ts") >= "2024-03-01") & (F.col("ts") < "2024-04-01"))
    .withColumn("date", F.to_date("ts"))
    .groupBy("site_id", "building_id", "date")
    .agg(
        F.round(F.sum(F.when(F.col("metric") == "kwh_delta", F.col("value"))), 3).alias("kwh"),
        F.max(F.when(F.col("metric") == "power_kw", F.col("value"))).alias("peak_kw"),
        F.countDistinct("device_id").alias("devices_reporting"),
        F.count("*").alias("n_readings"),
    ))

(daily.write
    .format("delta")
    .mode("overwrite")
    .option("replaceWhere", "date >= '2024-03-01' AND date < '2024-04-01'")
    .saveAsTable("iot.gold.daily_building_energy"))
\`\`\`

**Why it works:** one pass and one shuffle compute all KPIs; Spark does partial aggregation before the shuffle. \`replaceWhere\` atomically replaces only March, so re-running the job is safe (idempotent) and other months stay untouched.

**Edge cases:** buildings with no meter readings get \`kwh = null\` (not 0) — decide if the dashboard should show "no data" or 0. On very large data, use \`approx_count_distinct\` instead of \`countDistinct\`. Dates here are UTC days; for local days see the time-zone problem.`,
      followUps: [
        {
          q: 'How would you also show each building\'s share of the site\'s daily kWh?',
          a: 'Add a window: `F.col("kwh") / F.sum("kwh").over(Window.partitionBy("site_id", "date"))`.',
        },
        {
          q: 'Why filter on ts rather than on to_date(ts)?',
          a: 'A filter on the raw (or partition/clustering) column can be pushed down to the scan; wrapping it in a function can block pushdown and pruning.',
        },
      ],
    },
    {
      id: 'broadcast-enrich-readings',
      title: 'Enrich readings with device metadata and find unregistered devices',
      difficulty: 'easy',
      type: 'coding',
      frequency: 'very common',
      relatedTopic: 'joins',
      question: `\`readings\` has billions of rows (\`device_id, metric, value, ts\`). \`devices\` comes from the IWMS (Planon) export and has ~40,000 rows (\`device_id, building_id, floor, zone, device_type\`).

1. Add \`building_id, floor, zone\` to every reading, **keeping** readings from devices that are not in the IWMS yet.
2. Produce a list of device IDs that send data but are **not registered** in the IWMS, with their reading count.
3. Make sure the big table is not shuffled for the join.`,
      hints: [
        'Which join type keeps all rows of the left side?',
        'Which join type returns left rows that have no match?',
        'Mark the small side with `F.broadcast(...)`.',
      ],
      solution: `**Idea:** broadcast the small device table; a \`left\` join keeps all readings, a \`left_anti\` join finds the unmatched ones.

\`\`\`python
import pyspark.sql.functions as F

dev = F.broadcast(devices.select("device_id", "building_id", "floor", "zone"))

# 1) Enrich, keep unknown devices (their metadata columns are null)
enriched = readings.join(dev, on="device_id", how="left")

# 2) Devices sending data but missing from the IWMS
unregistered = (readings
    .join(dev, on="device_id", how="left_anti")
    .groupBy("device_id")
    .agg(F.count("*").alias("n_readings"),
         F.min("ts").alias("first_seen"),
         F.max("ts").alias("last_seen"))
    .orderBy(F.desc("n_readings")))

enriched.explain()   # BroadcastHashJoin, no Exchange on readings for the join
\`\`\`

**Why it works:** 40k small rows (a few MB) are sent once to every executor; each task joins its own partition of readings locally, so the billions of rows never cross the network for the join. \`on="device_id"\` (a name, not an expression) gives a single \`device_id\` column, avoiding ambiguity.

**Check the grain:** if \`devices\` had two rows for the same \`device_id\` (e.g. history of moves), the join would **duplicate** readings. Deduplicate it first (latest record per device) or join on validity dates.`,
      followUps: [
        {
          q: 'The devices table grows to 2 GB with history. Still broadcast?',
          a: 'No — too big to broadcast safely. Filter it to current records first (likely small again), or let Spark use a sort-merge join; AQE may still broadcast at runtime if the filtered side is small.',
        },
        {
          q: 'Why not use an inner join for step 1?',
          a: 'Readings from devices not yet in the IWMS would disappear, hiding a data-governance problem and under-counting energy.',
        },
      ],
    },
    {
      id: 'collect-driver-oom',
      title: 'Fix the job that crashes the driver',
      difficulty: 'easy',
      type: 'debug',
      frequency: 'very common',
      relatedTopic: 'interview-tricks',
      question: `This job worked in testing but in production fails with \`java.lang.OutOfMemoryError\` on the driver (or "Total size of serialized results ... is bigger than spark.driver.maxResultSize"). Find the problems and rewrite it.

\`\`\`python
rows = spark.table("iot.silver.readings").filter("date = '2024-03-01'").collect()

alerts = []
for r in rows:
    if r.metric == "temp_c" and (r.value < 16 or r.value > 28):
        alerts.append((r.building_id, r.device_id, r.ts, r.value))

print(f"{len(alerts)} alerts")
spark.createDataFrame(alerts, "building_id string, device_id string, ts timestamp, value double") \\
    .write.mode("append").saveAsTable("iot.gold.temp_alerts")
\`\`\``,
      hints: [
        'Where does `collect()` put the data?',
        'The `for` loop runs where — on executors or on the driver?',
        'Can the filter be expressed with DataFrame operations?',
      ],
      solution: `**Problems:**
1. \`collect()\` brings **every reading of the day** (hundreds of millions of rows) into the driver's memory as Python objects → driver OOM or \`maxResultSize\` error.
2. The Python \`for\` loop runs **on the driver only**, single-threaded — the cluster sits idle.
3. \`createDataFrame(alerts)\` sends the data back to the cluster — a pointless round trip.

**Fix:** express the logic as DataFrame transformations so executors do the work in parallel and write directly.

\`\`\`python
import pyspark.sql.functions as F

alerts = (spark.table("iot.silver.readings")
    .filter(F.col("date") == "2024-03-01")
    .filter((F.col("metric") == "temp_c") &
            ((F.col("value") < 16) | (F.col("value") > 28)))
    .select("building_id", "device_id", "ts", "value"))

alerts.write.mode("append").saveAsTable("iot.gold.temp_alerts")

# If you need the number, read it back cheaply from the result, not the raw data
print(spark.table("iot.gold.temp_alerts").filter(F.to_date("ts") == "2024-03-01").count())
\`\`\`

**Why it works:** the filter is pushed down to the Delta scan, every executor filters its own files, and the result is written in parallel. Only one number ever reaches the driver.`,
      followUps: [
        {
          q: 'Should you just raise spark.driver.memory and maxResultSize?',
          a: 'No. That treats the symptom; the data will grow and it will fail again, and the work still runs on one core. Keep data on the executors.',
        },
        {
          q: 'When is collect() acceptable?',
          a: 'For small, bounded results — e.g. after aggregating to a few hundred rows, or `limit(n).collect()` for inspection.',
        },
      ],
    },
    {
      id: 'dedupe-latest-reading',
      title: 'Deduplicate readings, keeping the latest ingested version',
      difficulty: 'medium',
      type: 'coding',
      frequency: 'very common',
      relatedTopic: 'window-functions',
      question: `Gateways retry on network errors, so the bronze table contains duplicates. A reading is identified by \`(device_id, metric, ts)\`. If the same reading arrives several times, the **most recently ingested** version (\`ingested_at\`) is the correct one (gateways may resend corrected values).

\`\`\`text
device_id | metric | ts                  | value | ingested_at
t-1       | temp_c | 2024-03-01 08:00:00 | 21.0  | 2024-03-01 08:00:05
t-1       | temp_c | 2024-03-01 08:00:00 | 21.4  | 2024-03-01 08:03:10
t-1       | temp_c | 2024-03-01 08:15:00 | 21.6  | 2024-03-01 08:15:04
\`\`\`

Write PySpark that returns one row per \`(device_id, metric, ts)\` with the latest version. Explain why \`dropDuplicates\` is not enough.`,
      hints: [
        'You need to choose WHICH duplicate to keep — that needs an ordering.',
        '`row_number()` over a window partitioned by the key and ordered by `ingested_at` descending.',
        'Keep `rn == 1`. What if two copies have the same `ingested_at`? Add a tie-breaker.',
      ],
      solution: `**Idea:** number the copies of each reading from newest to oldest ingestion and keep number 1.

\`\`\`python
from pyspark.sql import Window
import pyspark.sql.functions as F

w = (Window.partitionBy("device_id", "metric", "ts")
           .orderBy(F.col("ingested_at").desc(), F.col("value").desc()))  # tie-breaker -> deterministic

latest = (bronze
    .withColumn("rn", F.row_number().over(w))
    .filter(F.col("rn") == 1)
    .drop("rn"))
\`\`\`

**Result for the sample:**

\`\`\`text
t-1 | temp_c | 2024-03-01 08:00:00 | 21.4 | 2024-03-01 08:03:10
t-1 | temp_c | 2024-03-01 08:15:00 | 21.6 | 2024-03-01 08:15:04
\`\`\`

**Why not dropDuplicates:** \`dropDuplicates(["device_id", "metric", "ts"])\` keeps an **arbitrary** row per key — it could keep 21.0, and the choice may change between runs. \`row_number\` with an explicit order is deterministic.

**Alternative:** \`groupBy(key).agg(F.max_by("value", "ingested_at"))\` — also deterministic and often cheaper (no sort inside partitions), but you need one \`max_by\` per column you keep, or \`max_by(F.struct(...), "ingested_at")\`.

**Cost:** one shuffle by the key. For incremental pipelines, dedup only the new batch and then MERGE into silver, rather than re-deduplicating all history daily.`,
      followUps: [
        {
          q: 'How do you dedup in a streaming query?',
          a: '`withWatermark("ts", "30 minutes").dropDuplicates(["device_id", "metric", "ts"])` to bound state — but that keeps the first copy seen. To keep the latest version, use foreachBatch and MERGE with a condition on `ingested_at`.',
        },
        {
          q: 'row_number vs rank here?',
          a: 'rank gives ties the same number, so two copies with the same ingested_at would both be rank 1 and both survive. row_number always gives exactly one row 1.',
        },
      ],
    },
    {
      id: 'meter-consumption-lag',
      title: 'Turn cumulative meter readings into interval consumption',
      difficulty: 'medium',
      type: 'coding',
      frequency: 'very common',
      relatedTopic: 'window-functions',
      question: `Electricity meters report a **cumulative** counter (total kWh since installation) every 15 minutes. Compute consumption per interval per meter.

Requirements:
- consumption = current reading − previous reading of the same meter;
- if the counter goes **down** (meter replaced or rolled over), mark that interval's consumption as null and flag it \`reset = true\`;
- if the gap since the previous reading is more than 60 minutes, flag \`gap = true\` (the delta covers several intervals);
- ignore the first reading of each meter (no previous value).

\`\`\`text
device_id | ts                  | value
m-7       | 2024-03-01 00:00:00 | 1500.0
m-7       | 2024-03-01 00:15:00 | 1500.8
m-7       | 2024-03-01 00:30:00 | 1501.5
m-7       | 2024-03-01 02:00:00 | 1505.5
m-7       | 2024-03-01 02:15:00 |    0.3
m-7       | 2024-03-01 02:30:00 |    1.0
\`\`\``,
      hints: [
        '`F.lag("value")` and `F.lag("ts")` over a window partitioned by device and ordered by ts.',
        'Gap in minutes: difference of `ts.cast("long")` (seconds) divided by 60.',
        'Filter out rows where the previous value is null at the end.',
      ],
      solution: `**Idea:** look at the previous row of the same meter with \`lag\`, compute the difference, and classify it.

\`\`\`python
from pyspark.sql import Window
import pyspark.sql.functions as F

w = Window.partitionBy("device_id").orderBy("ts")

consumption = (meter_readings
    .withColumn("prev_value", F.lag("value").over(w))
    .withColumn("prev_ts", F.lag("ts").over(w))
    .filter(F.col("prev_value").isNotNull())                       # drop first reading
    .withColumn("raw_delta", F.col("value") - F.col("prev_value"))
    .withColumn("gap_min",
        (F.col("ts").cast("long") - F.col("prev_ts").cast("long")) / 60)
    .withColumn("reset", F.col("raw_delta") < 0)
    .withColumn("gap", F.col("gap_min") > 60)
    .withColumn("kwh", F.when(~F.col("reset"), F.round("raw_delta", 3)))
    .select("device_id", "prev_ts", "ts", "kwh", "gap_min", "reset", "gap"))
\`\`\`

**Result:**

\`\`\`text
device_id | prev_ts  | ts       | kwh  | gap_min | reset | gap
m-7       | 00:00    | 00:15    | 0.8  | 15.0    | false | false
m-7       | 00:15    | 00:30    | 0.7  | 15.0    | false | false
m-7       | 00:30    | 02:00    | 4.0  | 90.0    | false | true
m-7       | 02:00    | 02:15    | null | 15.0    | true  | false
m-7       | 02:15    | 02:30    | 0.7  | 15.0    | false | false
\`\`\`

**Why it works:** the window keeps each meter's readings in time order, \`lag\` gives the previous reading, and the flags make data-quality issues visible instead of producing a fake −1505.2 kWh. \`F.round\` hides floating-point noise like 0.7999999.

**Edge cases:** duplicates at the same ts (dedup first), out-of-order arrival (the window sorts by ts, so it is fine in batch), and the 4.0 kWh over 90 minutes — downstream you might spread it evenly over the six 15-minute slots or leave it as one flagged interval.`,
      followUps: [
        {
          q: 'How would you spread the 4.0 kWh over the missing intervals?',
          a: 'Generate the 15-minute slots between prev_ts and ts with `F.sequence(prev_ts + 15 min, ts, INTERVAL 15 MINUTES)`, explode, and assign kwh / number_of_slots to each, flagged as estimated.',
        },
        {
          q: 'How would you do this incrementally each day without re-reading all history?',
          a: 'Process the new day plus the last reading per meter from the previous day (a small lookup or state table), so the first interval of the day has its previous value.',
        },
      ],
    },
    {
      id: 'rolling-average-spike',
      title: 'Rolling 1-hour average and spike detection on irregular sensors',
      difficulty: 'medium',
      type: 'coding',
      frequency: 'common',
      relatedTopic: 'window-functions',
      question: `Temperature sensors report irregularly (every 1-10 minutes, sometimes with gaps). For each reading compute:

1. \`avg_1h\`: the average of the same sensor's readings in the **previous 60 minutes, excluding the current reading**;
2. \`n_1h\`: how many readings went into that average;
3. \`spike = true\` if \`|value − avg_1h| > 4\` °C **and** at least 3 readings were in the window.

Why is \`rowsBetween(-6, -1)\` the wrong frame here?`,
      hints: [
        'Use a time-based frame: order by the timestamp as epoch seconds and use `rangeBetween`.',
        'Excluding the current row: the frame end is `-1` (one second before), not `0`.',
        'If there are no previous readings, avg is null — make sure spike is not true then.',
      ],
      solution: `**Idea:** order by \`ts\` in seconds and use \`rangeBetween(-3600, -1)\` so the frame is "the previous hour of time", whatever the number of rows.

\`\`\`python
from pyspark.sql import Window
import pyspark.sql.functions as F

w_prev_1h = (Window.partitionBy("device_id")
                   .orderBy(F.col("ts").cast("long"))
                   .rangeBetween(-3600, -1))

flagged = (temps
    .withColumn("avg_1h", F.avg("value").over(w_prev_1h))
    .withColumn("n_1h", F.count("value").over(w_prev_1h))
    .withColumn("spike",
        F.coalesce(
            (F.abs(F.col("value") - F.col("avg_1h")) > 4) & (F.col("n_1h") >= 3),
            F.lit(False))))
\`\`\`

**Why it works:** for each row, Spark includes rows from the same device whose \`ts\` is between 3600 and 1 seconds earlier. With gaps, the window simply contains fewer rows — and \`n_1h\` tells you if there is enough evidence. \`coalesce(..., False)\` turns the null result (no previous data) into \`false\`.

**Why not \`rowsBetween(-6, -1)\`:** it means "the previous 6 rows". If the sensor reported every minute, that is 6 minutes; if it was offline for 5 hours, those 6 rows are from 5 hours ago. A row-count frame only equals a time span for perfectly regular data.

**Cost:** one shuffle by \`device_id\` and a sort per partition. A device with years of data in one partition is fine for batch per day; for history, add \`date\` to the partition key with an overlap or run per day.`,
      followUps: [
        {
          q: 'How would you make the threshold adaptive?',
          a: 'Also compute `F.stddev("value")` over the same window and flag readings beyond `avg ± 3 * stddev` (a rolling z-score), with a minimum stddev to avoid division-like issues on flat signals.',
        },
        {
          q: 'How would you do the same in Structured Streaming?',
          a: 'Non-time-based window functions over rows are not supported on streams. Use `F.window` sliding aggregations with a watermark and join back, or applyInPandasWithState to keep recent readings per device.',
        },
      ],
    },
    {
      id: 'fifteen-minute-intervals-with-gaps',
      title: '15-minute interval energy including missing intervals',
      difficulty: 'medium',
      type: 'coding',
      frequency: 'common',
      relatedTopic: 'time-series-windows',
      question: `Energy managers want a table with **exactly 96 rows per meter per day** (one per 15-minute interval), with the kWh for that interval and a \`missing\` flag when no data arrived. Input: \`kwh_deltas(device_id, ts, kwh)\` where \`ts\` is the end time of each delta (UTC). Build it for 2024-03-01.`,
      hints: [
        '`F.window("ts", "15 minutes")` only produces windows that contain data.',
        'Build a "time spine": every interval start for the day, crossed with every meter.',
        '`F.sequence(start, end, F.expr("INTERVAL 15 MINUTES"))` + `F.explode` generates the timestamps; then left join.',
      ],
      solution: `**Idea:** aggregate the data into 15-minute buckets, generate the complete grid of (meter, interval), and left join the data onto the grid.

\`\`\`python
import pyspark.sql.functions as F

day_start, day_last = "2024-03-01 00:00:00", "2024-03-01 23:45:00"

# 1) Actual data per 15-minute bucket (ts minus 1 second so an end time of 00:15 belongs to 00:00-00:15)
actual = (kwh_deltas
    .filter((F.col("ts") > day_start) & (F.col("ts") <= "2024-03-02 00:00:00"))
    .withColumn("bucket", F.window(F.col("ts") - F.expr("INTERVAL 1 SECOND"), "15 minutes"))
    .groupBy("device_id", F.col("bucket.start").alias("interval_start"))
    .agg(F.sum("kwh").alias("kwh")))

# 2) Time spine: 96 interval starts for every meter
spine = (kwh_deltas.select("device_id").distinct()      # or better: the meter list from metadata
    .withColumn("interval_start", F.explode(F.sequence(
        F.to_timestamp(F.lit(day_start)),
        F.to_timestamp(F.lit(day_last)),
        F.expr("INTERVAL 15 MINUTES")))))

# 3) Left join and flag
intervals = (spine
    .join(actual, ["device_id", "interval_start"], "left")
    .withColumn("missing", F.col("kwh").isNull())
    .orderBy("device_id", "interval_start"))
\`\`\`

**Why it works:** \`sequence\` creates all 96 timestamps (00:00 to 23:45 inclusive), \`explode\` makes one row each, and the left join keeps every slot even without data. Using the meter list from **metadata** (not from the data) also catches meters that sent nothing all day.

**Edge cases:** the interval convention (does a reading at 00:15 belong to 00:00-00:15 or 00:15-00:30?) must be agreed with the business — here \`ts\` is the end of the interval, so we shift by 1 second. For **local** days in a DST zone, the day has 92 or 100 intervals; generate the spine in local time and convert to UTC per building. The final \`orderBy\` is only for display — drop it before writing.`,
      followUps: [
        {
          q: 'Should missing intervals be 0 kWh?',
          a: 'No. Missing is "unknown", not zero. Keep null + missing flag, or estimate (interpolate from the next cumulative reading) and flag as estimated.',
        },
        {
          q: 'How do you compute data completeness per building?',
          a: 'Group the intervals by building and date: `1 - avg(missing.cast("int"))` gives the share of intervals with data.',
        },
      ],
    },
    {
      id: 'parse-iot-json-map',
      title: 'Parse JSON payloads with a dynamic set of metrics',
      difficulty: 'medium',
      type: 'coding',
      frequency: 'common',
      relatedTopic: 'nested-json-iot',
      question: `A multi-sensor (temperature, CO2, occupancy, humidity...) publishes JSON to a landing table \`iot.bronze.raw_messages(body STRING, received_at TIMESTAMP)\`. Different firmware versions send different metric names:

\`\`\`json
{"deviceId":"zs-12","ts":1709280000000,"fw":"2.1","readings":{"temp":21.4,"co2":610,"occ":1}}
{"deviceId":"zs-13","ts":1709280060000,"fw":"2.3","readings":{"temp":22.0,"rh":41.5,"co2":580,"lux":320}}
not-json-at-all
\`\`\`

\`ts\` is epoch **milliseconds**. Produce a long table \`(device_id, ts, metric, value, fw)\` — one row per metric — and route unparsable messages to a quarantine table. Do not use a Python UDF.`,
      hints: [
        'The metric names are dynamic keys → model `readings` as a `MAP<STRING, DOUBLE>`, not a struct.',
        '`F.explode` on a map produces two columns: `key` and `value`.',
        'Epoch ms → timestamp: `F.timestamp_seconds(F.col("ts") / 1000)`.',
      ],
      solution: `**Idea:** parse once with \`from_json\` using a map for the dynamic part, explode the map into rows, and split good/bad on whether parsing succeeded.

\`\`\`python
import pyspark.sql.functions as F

schema = "deviceId STRING, ts LONG, fw STRING, readings MAP<STRING, DOUBLE>"

parsed = (spark.table("iot.bronze.raw_messages")
    .withColumn("m", F.from_json("body", schema)))

is_bad = F.col("m").isNull() | F.col("m.deviceId").isNull() | F.col("m.ts").isNull()

quarantine = parsed.filter(is_bad).select("body", "received_at")

long_df = (parsed.filter(~is_bad)
    .select(
        F.col("m.deviceId").alias("device_id"),
        F.timestamp_seconds(F.col("m.ts") / 1000).alias("ts"),
        F.col("m.fw").alias("fw"),
        F.explode("m.readings").alias("metric", "value"))
    .withColumn("metric", F.lower(F.trim("metric"))))

quarantine.write.mode("append").saveAsTable("iot.bronze.raw_messages_quarantine")
long_df.write.mode("append").saveAsTable("iot.silver.readings_long")
\`\`\`

**Result:**

\`\`\`text
device_id | ts                  | fw  | metric | value
zs-12     | 2024-03-01 08:00:00 | 2.1 | temp   | 21.4
zs-12     | 2024-03-01 08:00:00 | 2.1 | co2    | 610.0
zs-12     | 2024-03-01 08:00:00 | 2.1 | occ    | 1.0
zs-13     | 2024-03-01 08:01:00 | 2.3 | temp   | 22.0
zs-13     | 2024-03-01 08:01:00 | 2.3 | rh     | 41.5
...
\`\`\`
(with the session time zone set to UTC). The \`not-json-at-all\` line goes to quarantine.

**Why it works:** a map accepts any metric name, so new firmware does not require a schema change; integers like 610 are cast to double by the map's value type. Everything runs in the JVM. Checking \`deviceId\`/\`ts\` for null also catches valid JSON with missing mandatory fields.

**Next step:** map firmware metric names to canonical ones (\`temp\` → \`temp_c\`, \`occ\` → \`occupancy\`) with a small broadcast mapping table, so dashboards do not depend on firmware versions.`,
      followUps: [
        {
          q: 'When would you use a struct instead of a map?',
          a: 'When the keys are fixed and known and may have different types per field (e.g. a status string and a numeric value). Structs are typed per field; maps have one value type.',
        },
        {
          q: 'What if a value is sometimes a string like "NaN" or "err"?',
          a: 'With MAP<STRING, DOUBLE> those values become null. Alternatively parse as MAP<STRING, STRING>, keep the raw value, and `try_cast` to double so you can count and report bad values.',
        },
      ],
    },
    {
      id: 'sql-top-n-per-site',
      title: 'Spark SQL: top 3 energy-consuming buildings per site, with share',
      difficulty: 'medium',
      type: 'query',
      frequency: 'very common',
      relatedTopic: 'spark-sql-temp-views',
      question: `Using Spark SQL on \`iot.gold.daily_building_energy(site_id, building_id, date, kwh)\`, return for **March 2024** the top 3 buildings by total kWh **within each site**, with:
- their rank (ties get the same rank),
- their kWh,
- their share of the site's total March kWh (percentage, 1 decimal).

Do not use \`QUALIFY\` (the query must also run on open-source Spark 3.5).`,
      hints: [
        'First aggregate to one row per (site, building) in a CTE.',
        'Window functions: `DENSE_RANK() OVER (PARTITION BY site_id ORDER BY kwh DESC)` and `SUM(kwh) OVER (PARTITION BY site_id)`.',
        'You cannot filter on a window function in the same SELECT\'s WHERE — wrap it in another CTE.',
      ],
      solution: `**Idea:** aggregate, then rank and compute the site total with window functions, then filter in an outer query.

\`\`\`sql
WITH building_month AS (
    SELECT site_id, building_id, SUM(kwh) AS kwh
    FROM iot.gold.daily_building_energy
    WHERE date >= DATE'2024-03-01' AND date < DATE'2024-04-01'
    GROUP BY site_id, building_id
),
ranked AS (
    SELECT site_id,
           building_id,
           kwh,
           DENSE_RANK() OVER (PARTITION BY site_id ORDER BY kwh DESC) AS rnk,
           ROUND(100 * kwh / SUM(kwh) OVER (PARTITION BY site_id), 1) AS pct_of_site
    FROM building_month
)
SELECT site_id, building_id, rnk, ROUND(kwh, 1) AS kwh, pct_of_site
FROM ranked
WHERE rnk <= 3
ORDER BY site_id, rnk, building_id;
\`\`\`

**Why it works:** the CTE reduces daily rows to one per building; window functions run on that small result. \`SUM(kwh) OVER (PARTITION BY site_id)\` (no ORDER BY) is the whole-site total on every row. \`DENSE_RANK\` gives ties the same rank without gaps, so "top 3" can return more than 3 buildings if there are ties — say this explicitly to the interviewer.

**From PySpark:** \`spark.sql(query)\` returns a DataFrame. On Databricks you could replace the outer query with \`QUALIFY rnk <= 3\`.`,
      followUps: [
        {
          q: 'How would you return exactly 3 rows per site even with ties?',
          a: 'Use `ROW_NUMBER()` with a deterministic tie-breaker, e.g. `ORDER BY kwh DESC, building_id`.',
        },
        {
          q: 'Energy per square metre would be fairer. How?',
          a: 'Join building metadata (gross floor area from the IWMS) in building_month and rank by `kwh / area_m2` (energy use intensity, EUI).',
        },
      ],
    },
    {
      id: 'sql-offline-gaps',
      title: 'Spark SQL: find periods when sensors were offline',
      difficulty: 'medium',
      type: 'query',
      frequency: 'common',
      relatedTopic: 'window-functions',
      question: `Occupancy sensors should report at least every 10 minutes. Using Spark SQL on \`readings(device_id, ts, value)\` for 2024-03-01 (UTC):

1. List every gap longer than 30 minutes: \`device_id, offline_from, back_at, gap_minutes\`.
2. Also list devices that are **still** offline: their last reading of the day is before 23:30.`,
      hints: [
        '`LEAD(ts) OVER (PARTITION BY device_id ORDER BY ts)` gives the next reading time.',
        'Spark 3.3+ has `timestampdiff(MINUTE, a, b)`; older code uses `(unix_timestamp(b) - unix_timestamp(a)) / 60`.',
        'A null `LEAD` means "no later reading" — that is the "still offline" case.',
      ],
      solution: `**Idea:** pair each reading with the next one from the same device; a big difference is a gap; a missing next reading near the end of the window means the device never came back.

\`\`\`sql
WITH day AS (
    SELECT device_id, ts
    FROM readings
    WHERE ts >= TIMESTAMP'2024-03-01 00:00:00' AND ts < TIMESTAMP'2024-03-02 00:00:00'
),
paired AS (
    SELECT device_id,
           ts                                                    AS this_ts,
           LEAD(ts) OVER (PARTITION BY device_id ORDER BY ts)    AS next_ts
    FROM day
)
-- 1) gaps between readings
SELECT device_id,
       this_ts                                   AS offline_from,
       next_ts                                   AS back_at,
       timestampdiff(MINUTE, this_ts, next_ts)   AS gap_minutes
FROM paired
WHERE next_ts IS NOT NULL
  AND next_ts > this_ts + INTERVAL 30 MINUTES

UNION ALL

-- 2) still offline at the end of the day
SELECT device_id,
       this_ts                                   AS offline_from,
       CAST(NULL AS TIMESTAMP)                   AS back_at,
       timestampdiff(MINUTE, this_ts, TIMESTAMP'2024-03-02 00:00:00') AS gap_minutes
FROM paired
WHERE next_ts IS NULL
  AND this_ts < TIMESTAMP'2024-03-01 23:30:00'

ORDER BY gap_minutes DESC;
\`\`\`

**Why it works:** \`LEAD\` looks one row ahead within each device ordered by time. The last reading of each device has \`next_ts = NULL\`, which drives part 2.

**Missing piece:** devices that sent **nothing at all** that day do not appear in \`readings\`. Catch them with a \`LEFT ANTI JOIN\` from the device registry (IWMS) to the day's readings. Also note gaps that span midnight: include the last reading of the previous day if you need exact gap start times.`,
      followUps: [
        {
          q: 'How would you turn this into a live alert?',
          a: 'In streaming, keep last-seen per device (foreachBatch MERGE into a device_state table) and run a frequent job that flags devices with `last_seen < now() - 30 minutes`, or use applyInPandasWithState with a timeout.',
        },
        {
          q: 'How would you compute uptime % per device?',
          a: 'Sum the gap minutes beyond the expected interval per device, divide by 1440, and subtract from 100%.',
        },
      ],
    },
    {
      id: 'udf-slow-and-null',
      title: 'Debug: slow job and mysterious nulls from a UDF',
      difficulty: 'medium',
      type: 'debug',
      frequency: 'common',
      relatedTopic: 'udfs-vs-builtins',
      question: `This job is slow, and \`kwh\` is null for every row. Fix both problems.

\`\`\`python
import pyspark.sql.functions as F
from datetime import datetime

@F.udf("int")
def to_kwh(wh):
    return wh / 1000

@F.udf("string")
def shift(ts_str):
    hour = datetime.strptime(ts_str, "%Y-%m-%d %H:%M:%S").hour
    if 6 <= hour < 22:
        return "day"
    return "night"

out = (spark.table("iot.bronze.meter_raw")          # wh DOUBLE, ts_str STRING
       .withColumn("kwh", to_kwh("wh"))
       .withColumn("tariff", shift("ts_str"))
       .filter(F.col("tariff") == "night"))
\`\`\``,
      hints: [
        'What type does `wh / 1000` return in Python, and what type did the UDF declare?',
        'What happens in `shift` when `ts_str` is None?',
        'Every piece of this logic has a built-in function.',
      ],
      solution: `**Bug 1 — nulls:** the UDF declares return type \`"int"\` but returns a Python **float** (\`wh / 1000\`). Spark cannot convert it to the declared type and silently returns **null**. (Also, \`None / 1000\` would raise for null \`wh\`.)

**Bug 2 — crashes waiting to happen:** \`shift(None)\` raises a \`TypeError\` in \`strptime\` and fails the task.

**Bug 3 — slowness:** two Python UDFs mean every row is serialised to a Python worker and back, twice. The filter on \`tariff\` cannot be pushed down, and there is no code generation across the UDFs.

**Fix — built-ins only:**

\`\`\`python
import pyspark.sql.functions as F

ts = F.to_timestamp("ts_str", "yyyy-MM-dd HH:mm:ss")

out = (spark.table("iot.bronze.meter_raw")
    .withColumn("ts", ts)
    .withColumn("kwh", F.col("wh") / 1000)                      # double, null-safe
    .withColumn("tariff",
        F.when(F.hour("ts").between(6, 21), "day")
         .when(F.col("ts").isNotNull(), "night"))                # null ts -> null tariff
    .filter(F.col("tariff") == "night"))
\`\`\`

**Why it works:** \`F.col("wh") / 1000\` returns a double and propagates null naturally. \`to_timestamp\` returns null for unparsable strings instead of crashing. \`F.hour(...).between(6, 21)\` covers 06:00-21:59 (= \`6 <= hour < 22\`). The whole chain is visible to Catalyst and runs in generated JVM code — typically several times faster.

**If a UDF were truly needed:** declare the correct type (\`"double"\`), handle \`None\`, and prefer \`@F.pandas_udf\` for vectorised execution.`,
      followUps: [
        {
          q: 'How would you see the UDF cost in the plan?',
          a: '`explain()` shows a `BatchEvalPython` (or `ArrowEvalPython`) node; in the Spark UI the stage time is dominated by Python evaluation.',
        },
        {
          q: 'The tariff hours depend on the building\'s local time. What changes?',
          a: 'Convert ts to local time first with `F.from_utc_timestamp("ts", tz_col)` using the building\'s IANA time zone, then take the hour.',
        },
      ],
    },
    // @@MORE_PROBLEMS@@
  ],
};
