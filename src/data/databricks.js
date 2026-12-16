// Databricks, Delta Lake & Unity Catalog — topics ordered basic -> intermediate -> advanced.
// See CONTENT_GUIDE.md for the topic format.

export default {
  id: 'databricks',
  title: 'Databricks, Delta Lake & Unity Catalog',
  icon: '🧱',
  section: 'ikea',
  description: 'Hands-on Databricks from zero: workspace and compute, Delta Lake internals, ingestion with Auto Loader, Lakeflow pipelines and jobs, Unity Catalog governance, CI/CD with Asset Bundles, cost and performance — all with smart-building sensor examples.',
  definitionTitle: 'What is Databricks?',
  definition: `**Databricks** is a cloud platform for working with big data and AI. Under the hood it runs **Apache Spark** — an engine that splits a big data job across many computers (a **cluster**) so it finishes fast. Databricks manages those clusters for you on **AWS, Azure or GCP**, and adds notebooks, job scheduling, SQL dashboards, machine learning tools and security on top.

Your data stays in your own cloud storage (S3, ADLS, GCS) as files in the **Delta Lake** format: Parquet files plus a **transaction log** that gives you database features like ACID transactions, updates, deletes and "time travel". **Unity Catalog** is the governance layer: one place to name tables (\`catalog.schema.table\`), grant permissions, mask columns, and see lineage. Together this is called a **lakehouse**: cheap files like a data lake, reliable tables like a data warehouse.

For a MERN developer: think of Databricks as "MongoDB Atlas, but for analytics on terabytes" — a managed service where you write Python or SQL, and it runs it on a fleet of machines over files in your own bucket.

**One-line answer:** "Databricks is a managed lakehouse platform on AWS, Azure and GCP: it runs Spark and SQL on data stored as Delta Lake tables in your own cloud storage, with Unity Catalog for governance and Lakeflow for ingestion, pipelines and jobs."`,
  topics: [
    {
      id: 'what-is-databricks',
      title: 'What Databricks Is (and Where It Fits)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A managed Spark + lakehouse platform on AWS/Azure/GCP: you bring the data (in your bucket), Databricks brings the compute, notebooks, jobs, SQL and governance.',
      what: `**Databricks** is a company and a cloud product. The product is a website (the **workspace**) where you write Python, SQL or Scala in **notebooks**, and Databricks runs that code on **clusters** — groups of cloud virtual machines that it starts, scales and stops for you.

Key words:
- **Apache Spark**: an open-source engine that processes data in parallel on many machines. Databricks was founded by the people who created Spark.
- **Cluster / compute**: the machines that run your code. One **driver** (the boss) plus many **workers** (the helpers).
- **Delta Lake**: the table format Databricks uses. Data is stored as Parquet files in *your* cloud storage, plus a log that makes it behave like a database table.
- **Unity Catalog**: the security and naming layer — who can read which table.
- **Lakehouse**: the idea of putting warehouse-quality tables directly on cheap lake storage.

It runs on **AWS, Azure (as "Azure Databricks", a first-party Azure service) and GCP**. The same notebooks and SQL work on all three.

#### Deeper version
Databricks calls itself the **Data Intelligence Platform**. The main product areas (names as of 2025–2026; Databricks renames things often, so check current docs):
- **Lakeflow**: ingestion (**Lakeflow Connect** managed connectors, Auto Loader), **Lakeflow Declarative Pipelines** (formerly *Delta Live Tables / DLT*) and **Lakeflow Jobs** (formerly *Workflows*).
- **Databricks SQL**: SQL warehouses, the SQL editor, AI/BI dashboards, alerts, Genie (natural-language questions over tables).
- **Mosaic AI / MLflow**: experiment tracking, model registry in Unity Catalog, model serving, vector search, agents.
- **Unity Catalog**: governance, lineage, audit, Delta Sharing.
- **Serverless compute**: Databricks-managed compute that starts in seconds, for notebooks, jobs, pipelines and SQL.

Billing is in **DBUs (Databricks Units)** — a unit of processing per hour, priced differently per product (jobs compute is cheaper than interactive compute). With classic compute you *also* pay your cloud provider for the VMs; with serverless the VM cost is included in the DBU price.

For the IKEA role, Databricks is the **heart of the data platform**: sensor, BMS and Planon data land in cloud storage, Databricks ingests them into Delta tables (bronze → silver → gold), and dashboards / ML models read the gold tables.`,
      why: `Before Databricks, teams ran their own Hadoop/Spark clusters: weeks of setup, constant tuning, and data stuck in formats without transactions. Databricks solves:
- **No cluster babysitting**: start a cluster in a click, autoscale, auto-terminate.
- **One platform** for data engineering, SQL analytics, BI and ML on the *same* tables — no copying data into a separate warehouse.
- **Reliable tables on cheap storage** through Delta Lake (ACID, updates, deletes, schema checks).
- **Central governance** with Unity Catalog — important for GDPR and multi-team access.
- **Multi-cloud**: IKEA can run on Azure or GCP with the same skills.`,
      analogy: `Think of a **commercial kitchen you rent by the hour**. You bring your own ingredients and keep them in your own fridge (your cloud storage). The kitchen gives you ovens that switch on when you need them (clusters), recipe books (notebooks), a timer system that cooks things every night (jobs), and a manager who decides which chef may open which fridge (Unity Catalog). You only pay while the ovens are on.`,
      code: [
        {
          title: 'First notebook cell: read sensor files, look at them, save as a table',
          lang: 'python',
          code: `# In a Databricks notebook, "spark" (the SparkSession) already exists.
# Read raw JSON sensor readings from a Unity Catalog volume.
df = spark.read.json("/Volumes/iot/raw/landing/readings/2026-12-01/")

df.printSchema()          # see the columns Spark inferred
display(df.limit(10))     # display() is a Databricks helper: a nice table + charts

# Save as a managed Delta table with a three-level name: catalog.schema.table
(df.write
   .mode("append")
   .saveAsTable("iot.bronze.readings_raw"))`,
        },
        {
          title: 'The same thing in SQL',
          lang: 'sql',
          code: `-- %sql cell, or the SQL editor on a SQL warehouse
CREATE TABLE IF NOT EXISTS iot.bronze.readings_raw AS
SELECT * FROM read_files(
  '/Volumes/iot/raw/landing/readings/2026-12-01/',
  format => 'json'
);

SELECT building_id, metric, avg(value) AS avg_value
FROM iot.bronze.readings_raw
GROUP BY building_id, metric;`,
        },
      ],
      output: `The Python cell reads every JSON file in that folder into a **DataFrame** (a table spread over the cluster). \`printSchema()\` prints the column names and types, e.g. \`site_id: string, device_id: string, metric: string, value: double, ts: string\`. \`display()\` shows the first 10 rows as an interactive grid.

\`saveAsTable\` writes Parquet files plus a \`_delta_log\` folder into storage managed by Unity Catalog, and registers the table \`iot.bronze.readings_raw\`. From now on anyone with \`SELECT\` permission can query it from SQL, Python, a dashboard or Power BI.`,
      questions: [
        {
          q: 'What is Databricks in one sentence?',
          a: 'A managed data and AI platform on AWS, Azure and GCP that runs Spark and SQL on Delta Lake tables in your own cloud storage, with Unity Catalog for governance.',
        },
        {
          q: 'How is Databricks different from plain Apache Spark?',
          a: 'Spark is the open-source engine. Databricks adds managed clusters and serverless compute, the Photon engine, Delta Lake features, notebooks, job orchestration, SQL warehouses, Unity Catalog governance, and MLflow — so you do not run the infrastructure yourself.',
        },
        {
          q: 'How does Databricks billing work?',
          a: 'You pay in DBUs (Databricks Units) per hour of compute, at different rates per product (jobs, all-purpose, SQL, serverless). On classic compute you also pay the cloud provider for VMs; serverless includes the VM cost.',
        },
        {
          q: 'Where is the data stored?',
          a: 'In your own cloud object storage (S3, ADLS Gen2, GCS) as Delta/Parquet files. Databricks manages metadata and compute; with Unity Catalog managed tables it chooses the path inside storage you configured.',
        },
      ],
      spoken: `"Databricks is a managed lakehouse platform that runs on AWS, Azure and GCP. The data stays in our own cloud storage as Delta Lake tables — Parquet files plus a transaction log — and Databricks provides the compute: Spark clusters, serverless compute and SQL warehouses. On top of that it has notebooks, Lakeflow for ingestion, declarative pipelines and job orchestration, Databricks SQL for dashboards, MLflow for models, and Unity Catalog for permissions, lineage and audit. For a building-data platform, it's where raw sensor and BMS data become clean, governed tables that dashboards and ML models use."`,
      mistakes: [
        'Saying "Databricks is a database". It is a platform; the storage is files in your bucket and the engines are Spark, Photon and SQL warehouses.',
        'Forgetting the two cost lines on classic compute: DBUs to Databricks **and** VM cost to the cloud provider.',
        'Using old names without knowing the new ones: Delta Live Tables is now **Lakeflow Declarative Pipelines**, Workflows is now **Lakeflow Jobs**, Repos is now **Git folders**. Interviewers like candidates who know both.',
        'Follow-up trap: "Is Databricks only for big data?" No — it is also used for SQL BI, ML and small daily jobs; serverless makes small workloads cheap enough.',
      ],
      takeaway: 'Databricks = managed Spark + Delta Lake + Unity Catalog + jobs/SQL/ML tooling, running on your cloud, over data in your bucket.',
      tags: ['lakehouse', 'spark', 'dbu', 'platform'],
    },
    {
      id: 'lakehouse-architecture',
      title: 'Data Lake vs Data Warehouse vs Lakehouse',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A lakehouse stores data as open files on cheap object storage (like a lake) but adds transactions, schemas and governance (like a warehouse).',
      what: `Three ways to store data for analytics:

- **Data warehouse** (e.g. Snowflake, BigQuery, Synapse): a database built for analytics. Clean tables, fast SQL, strong rules — but storage is proprietary and usually costlier, and it is awkward for raw files, images or ML.
- **Data lake** (e.g. files in S3/ADLS/GCS): just dump any file (JSON, CSV, Parquet) in a bucket. Very cheap and flexible, but there are **no transactions** — a half-written job leaves broken data, you cannot easily update or delete one row, and nobody enforces a schema. Lakes often became "data swamps".
- **Lakehouse**: keep data in the lake as **open files (Parquet)**, but add a **table format** (Delta Lake, Apache Iceberg, Apache Hudi) that gives ACID transactions, schema enforcement, updates/deletes and time travel, plus a **catalog** for governance. One copy of the data serves BI, data engineering and ML.

#### Deeper version
A lakehouse separates **storage** (object storage, pennies per GB) from **compute** (Spark clusters, SQL warehouses that start and stop). Many engines can read the same tables because the format is open.

What makes files behave like tables:
- A **transaction log / metadata layer** records which files belong to which table version → atomic commits, snapshot isolation, time travel.
- **Statistics** (min/max per column per file) let engines skip files → warehouse-like speed.
- **Catalog** (Unity Catalog) gives names, permissions, lineage.

Trade-offs to mention honestly: a well-tuned warehouse may still be simpler for pure SQL BI; a lakehouse needs file-layout care (small files, clustering) and good governance. Many companies use both — but the lakehouse avoids keeping two copies of the same data.

For buildings: raw MQTT/BACnet readings (huge, semi-structured, append-heavy), Planon work orders (relational, updated), and ML features all live in one place.`,
      why: `Companies used to copy data from the lake into a warehouse for BI — two copies, two security models, delays and extra cost. The lakehouse keeps one copy on cheap storage with warehouse guarantees, which matters when you have billions of time-series sensor rows that you also want for ML.`,
      analogy: `A **data lake** is a big storeroom where everyone throws boxes — cheap, but you can't find anything and boxes get crushed. A **warehouse** is a shop with labelled shelves and a strict manager — tidy, but expensive and only for certain products. A **lakehouse** is the big storeroom plus a shelf system and an inventory ledger: same cheap space, but every box is labelled, logged and access-controlled.`,
      code: [
        {
          title: 'Plain Parquet in a lake vs a Delta table',
          lang: 'python',
          code: `# Data lake style: just files. No transactions, no UPDATE, no history.
df.write.mode("overwrite").parquet("s3://ikea-iot-lake/readings_parquet/")
# If this job dies halfway, readers see a mix of old and new files.

# Lakehouse style: the same Parquet files + a _delta_log transaction log.
df.write.mode("overwrite").saveAsTable("iot.silver.readings")
# Readers see the old version until the new one commits atomically.

spark.sql("""
  UPDATE iot.silver.readings
  SET value = NULL
  WHERE device_id = 'TEMP-0042' AND value > 200   -- faulty sensor spike
""")  # works on Delta; impossible on plain Parquet without rewriting by hand`,
        },
      ],
      output: `The Parquet write produces only data files. If it fails halfway, the folder is left half-old, half-new. The Delta write produces the same kind of Parquet files plus a JSON commit in \`_delta_log/\`; readers only see the new data after that commit file appears. The \`UPDATE\` rewrites (or marks with deletion vectors) only the affected files and records a new table version, so you can still query the old version with time travel.`,
      questions: [
        {
          q: 'What is a lakehouse?',
          a: 'An architecture that stores data as open files on cheap object storage but adds a transactional table format and a catalog, giving warehouse features (ACID, schemas, SQL performance, governance) on lake storage.',
        },
        {
          q: 'What problems did data lakes have?',
          a: 'No ACID transactions (partial writes, inconsistent reads), no easy row-level updates/deletes, no schema enforcement, small-file and performance issues, and weak governance — the "data swamp".',
        },
        {
          q: 'Name open table formats.',
          a: 'Delta Lake (Databricks-originated, Linux Foundation), Apache Iceberg (Netflix-originated, widely adopted), and Apache Hudi (Uber-originated).',
        },
        {
          q: 'Would you still use a warehouse?',
          a: 'Sometimes — if an organisation is already standardised on one for BI. But with a lakehouse, Databricks SQL warehouses can serve BI directly from Delta tables without a second copy.',
        },
      ],
      spoken: `"A data warehouse gives clean, fast SQL tables but on proprietary, more expensive storage. A data lake is cheap object storage where you dump any file, but it has no transactions, no updates and no schema rules. A lakehouse combines them: data stays as open Parquet files in the lake, and a table format like Delta Lake adds a transaction log for ACID, schema enforcement, updates, deletes and time travel, while a catalog like Unity Catalog adds permissions and lineage. So one copy of our sensor data can serve BI, engineering and machine learning."`,
      mistakes: [
        'Saying a lakehouse "has no schema". It has schema enforcement on tables; only the raw landing zone is schema-light.',
        'Thinking Delta is a separate storage system. It is Parquet files plus a log in the same bucket.',
        'Follow-up trap: "Is a lakehouse always faster than a warehouse?" No. Performance depends on file layout, clustering, statistics and the engine (Photon). Say it can match warehouse performance when tuned.',
      ],
      takeaway: 'Lakehouse = lake storage + table format (transaction log) + catalog → one governed copy of data for BI, engineering and ML.',
      tags: ['data lake', 'warehouse', 'architecture'],
    },
    {
      id: 'control-plane-compute-plane',
      title: 'Control Plane vs Compute Plane (Architecture)',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'The control plane (Databricks-run) hosts the UI, notebooks, jobs and metadata; the compute plane is where clusters actually process your data.',
      what: `A Databricks deployment has two halves:

- **Control plane**: runs in **Databricks' own cloud account**. It hosts the web app (workspace UI), notebook source, the job scheduler, the cluster manager, the REST API, and Unity Catalog's metadata service. It decides *what* to run.
- **Compute plane** (older docs say **data plane**): where your data is actually processed. Two kinds:
  - **Classic compute plane**: clusters run as VMs **inside your own cloud account** and your own network (VPC on AWS/GCP, VNet on Azure).
  - **Serverless compute plane**: compute runs **in Databricks' account**, in the same region, isolated per customer. Starts in seconds; you don't manage VMs.

Your **data** lives in **your** cloud storage either way.

#### Deeper version
Security points interviewers like:
- **Secure cluster connectivity (no public IP)**: classic cluster nodes have no public IPs; they open an outbound connection to the control plane relay.
- **VNet injection / customer-managed VPC**: deploy clusters into your own subnets so you control routes, firewalls, NSGs.
- **Private Link / Private Service Connect**: private connectivity between users → control plane and compute → control plane, no public internet.
- **IP access lists**, **customer-managed keys** (encrypt notebooks and managed storage with your own KMS / Key Vault key).
- For serverless, outbound access is controlled with **network connectivity configurations (NCC)** and serverless egress controls (check current docs — this area changes quickly).

Account vs workspace: an **account** (accounts console) holds identities, Unity Catalog metastores and many **workspaces** (e.g. dev / test / prod, or one per region). A Unity Catalog **metastore** is per region and attached to workspaces.`,
      why: `This split lets Databricks run and upgrade the management software for you while your raw data and (with classic compute) your machines stay in your account and network. Security teams ask about it to decide where data flows, which network rules are needed, and what touches the public internet.`,
      analogy: `An **air traffic control tower** (control plane) tells planes when to take off and where to go, but the planes, passengers and cargo (compute and data) are on your runway. With serverless, you instead hire a charter airline: their planes, but your cargo, in a sealed compartment.`,
      code: [
        {
          title: 'Talking to the control plane: REST API / CLI',
          lang: 'bash',
          code: `# The CLI and REST API talk to the control plane (workspace URL).
databricks auth login --host https://adb-1234567890123456.7.azuredatabricks.net

# Ask the cluster manager to list clusters (VMs live in your account if classic)
databricks clusters list

# Jobs are stored and scheduled by the control plane
databricks jobs list --output json`,
        },
        {
          title: 'Where things live (summary)',
          lang: 'text',
          code: `CONTROL PLANE (Databricks account)      COMPUTE PLANE
- Web UI, REST API                      Classic: VMs in YOUR VPC/VNet
- Notebook source, job definitions      Serverless: VMs in Databricks account,
- Cluster manager, job scheduler                    isolated per workspace
- Unity Catalog metadata (names, grants)
                                        YOUR CLOUD STORAGE
                                        - Delta tables, volumes, raw files
                                        - Workspace/DBFS root bucket`,
        },
      ],
      output: `\`databricks auth login\` opens a browser OAuth flow and saves a profile. \`clusters list\` returns the clusters the control plane knows about; for classic clusters the actual EC2/VM instances appear in *your* cloud console tagged with the cluster id. Jobs listed are stored in the control plane, but when they run, Spark executors in the compute plane read and write files directly in your storage.`,
      questions: [
        {
          q: 'What is the control plane in Databricks?',
          a: 'The Databricks-managed backend: web app, REST APIs, notebook storage, job scheduler, cluster manager and Unity Catalog metadata. It orchestrates but does not process your data on classic compute.',
        },
        {
          q: 'What is the difference between classic and serverless compute plane?',
          a: 'Classic compute runs VMs in your own cloud account and network; serverless compute runs in Databricks\' account, starts in seconds, and is fully managed. Data stays in your storage in both cases.',
        },
        {
          q: 'How do you keep traffic private?',
          a: 'Secure cluster connectivity (no public IPs), VNet injection / customer-managed VPC, Private Link (Azure/AWS) or Private Service Connect (GCP), IP access lists, and for serverless, network connectivity configurations and egress controls.',
        },
      ],
      spoken: `"Databricks has a control plane and a compute plane. The control plane runs in Databricks' account and hosts the UI, APIs, notebooks, the job scheduler, the cluster manager and Unity Catalog metadata. The compute plane is where data is processed. With classic compute, clusters are VMs in our own cloud account and VNet; with serverless, they run in Databricks' account but isolated for us. Either way, the data sits in our own storage. For security I'd use secure cluster connectivity, VNet injection and Private Link."`,
      mistakes: [
        'Saying "all our data goes to Databricks\' servers". On classic compute data is processed in your account; only metadata, notebooks and results shown in the UI touch the control plane.',
        'Using only the old term "data plane" — current docs say **compute plane**. Mention both.',
        'Follow-up trap: "Is serverless less secure?" Not inherently: it is isolated per workspace and audited, but network egress and private connectivity are configured differently, so check it meets your policy.',
      ],
      takeaway: 'Control plane = brain (UI, jobs, metadata, in Databricks\' account); compute plane = muscle (classic in your VNet, or serverless); data = your storage.',
      tags: ['architecture', 'security', 'networking', 'serverless'],
    },
    {
      id: 'workspace-notebooks-git-folders',
      title: 'Workspace, Notebooks, Magic Commands & Git Folders',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Notebooks mix Python/SQL/Markdown cells; magic commands (%sql, %run, %pip) switch modes; Git folders (formerly Repos) connect notebooks to GitHub/Azure DevOps/GitLab.',
      what: `The **workspace** is the Databricks website for one environment. Its left sidebar has: Workspace (files and folders), Catalog (Unity Catalog explorer), Jobs & Pipelines, Compute, SQL Editor, Dashboards, and more.

A **notebook** is like a Jupyter notebook: a page of **cells**. Each cell has code you run on attached compute. A notebook has a **default language** (Python, SQL, Scala or R), and **magic commands** at the top of a cell change what it does:
- \`%python\`, \`%sql\`, \`%scala\`, \`%r\` — run that cell in another language.
- \`%md\` — Markdown documentation.
- \`%sh\` — shell command on the **driver** node only.
- \`%fs\` — shortcut for \`dbutils.fs\` (e.g. \`%fs ls /Volumes/...\`).
- \`%run ./other_notebook\` — run another notebook *inline*, so its functions and variables become available.
- \`%pip install package\` — install a Python library for this notebook session.

**Git folders** (formerly called **Repos**) clone a Git repository into the workspace, so you can branch, commit, pull and push from the UI to GitHub, Azure DevOps, GitLab or Bitbucket.

#### Deeper version
- \`%run\` vs \`dbutils.notebook.run()\`: \`%run\` shares the same Spark session and variables (like an import). \`dbutils.notebook.run(path, timeout, params)\` starts the child notebook as a separate run, passes parameters as widgets, and gets back only a string via \`dbutils.notebook.exit(value)\`.
- Notebooks are stored in Git as **source files** (\`.py\` with \`# Databricks notebook source\` and \`# COMMAND ----------\` separators, or \`.ipynb\`). Good practice: put reusable logic in plain \`.py\` modules inside the Git folder and **import** them (workspace files support Python imports), keep notebooks thin, and unit-test the modules with pytest.
- In a Python cell, \`spark.sql("...")\` returns a DataFrame; in a \`%sql\` cell the result is also available to Python as \`_sqldf\`.
- \`display(df)\` renders tables and charts; \`displayHTML\` renders HTML.
- Notebook **revision history**, comments, and real-time co-editing exist, but Git is the source of truth for production code.
- **Databricks Connect** and the VS Code extension let you develop locally (in your IDE) while running on a remote cluster.`,
      why: `Notebooks are the fastest way to explore new sensor data and prototype transformations. Git folders bring normal software practice (branches, pull requests, CI) so notebooks don't become untracked scripts that only one person understands.`,
      analogy: `A notebook is a **lab notebook** where each page section (cell) can be written in a different language, with notes in between. \`%run\` is like stapling another lab notebook's pages into yours. A Git folder is a **photocopier linked to the central archive**: you work on your copy, then file the changes back.`,
      code: [
        {
          title: 'A notebook in Git (source format) with magic commands',
          lang: 'python',
          code: `# Databricks notebook source
# MAGIC %md
# MAGIC ## Daily energy check for one site

# COMMAND ----------

# MAGIC %pip install pyyaml==6.0.2

# COMMAND ----------

# MAGIC %run ./common/helpers

# COMMAND ----------

# helpers notebook defined to_kwh(); %run made it available here
site = "SE-ALM-001"
df = spark.table("iot.silver.energy_readings").where(f"site_id = '{site}'")
display(df.groupBy("building_id").sum("kwh"))

# COMMAND ----------

# MAGIC %sql
# MAGIC SELECT count(*) FROM iot.silver.energy_readings WHERE value IS NULL`,
        },
        {
          title: 'Prefer importing modules from the Git folder',
          lang: 'python',
          code: `# Git folder layout:
#   /Workspace/Users/me@ikea.com/building-data/
#       src/building_data/transforms.py   (plain Python, unit-tested)
#       notebooks/silver_energy.py        (thin notebook)

import sys, os
sys.path.append(os.path.abspath("../src"))   # not needed when packaged as a wheel

from building_data.transforms import clean_readings

silver = clean_readings(spark.table("iot.bronze.readings_raw"))`,
        },
      ],
      output: `When the notebook runs top to bottom: the Markdown cell renders as a heading; \`%pip\` installs PyYAML and restarts the Python process (so put \`%pip\` cells **first**); \`%run\` executes the helpers notebook in the same session so its functions exist; the Python cell shows a per-building kWh table; the \`%sql\` cell returns a single count. The second example shows the cleaner pattern: logic in a tested Python module, notebook only wires things together.`,
      questions: [
        {
          q: 'What is the difference between %run and dbutils.notebook.run?',
          a: '`%run` executes another notebook inline in the same context, so its variables and functions become available. `dbutils.notebook.run` starts a separate ephemeral run with parameters and a timeout and returns only the string passed to `dbutils.notebook.exit`.',
        },
        {
          q: 'What are Git folders?',
          a: 'The current name for Databricks Repos: a Git-backed folder in the workspace that supports clone, branch, commit, pull and push to GitHub, Azure DevOps, GitLab or Bitbucket.',
        },
        {
          q: 'Where does %sh run?',
          a: 'Only on the driver node of the cluster, not on the workers. Don\'t use it to process distributed data.',
        },
        {
          q: 'How do you install a Python library for a notebook?',
          a: '`%pip install` at the top of the notebook (notebook-scoped), or as a cluster/job library, or in the environment of serverless compute / the job definition. For production pin versions.',
        },
      ],
      spoken: `"A Databricks notebook is a set of cells attached to compute; each cell can switch language with magic commands like %sql or %md, %pip installs notebook-scoped libraries, and %run runs another notebook inline so I can reuse its functions. For orchestration with parameters I'd use dbutils.notebook.run or, better, separate job tasks. I keep code in Git folders — previously called Repos — and put real logic in Python modules that I unit test, so notebooks stay thin and pull requests are reviewable."`,
      mistakes: [
        'Putting `%pip install` in the middle of a notebook — it restarts Python and you lose variables. Put it first.',
        'Building production pipelines as long chains of `%run` notebooks with hidden global variables. Use modules and job tasks instead.',
        'Using `%sh` to process big files — it runs only on the driver.',
        'Follow-up trap: "Repos and Git folders — same thing?" Yes, Repos was renamed to Git folders; the API is still called "repos" in places.',
      ],
      takeaway: 'Notebooks for exploration, magic commands to switch modes, Git folders for version control, and plain Python modules for logic you test.',
      tags: ['notebooks', 'magic commands', 'repos', 'git'],
    },
    {
      id: 'dbutils-secrets-widgets',
      title: 'dbutils: fs, secrets, widgets, notebook & task values',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'dbutils is the Databricks helper library: files (fs), secret scopes (secrets), notebook parameters (widgets), notebook chaining and job task values.',
      what: `\`dbutils\` (Databricks Utilities) is an object available in every notebook. Main parts:

- **\`dbutils.fs\`**: work with files — \`ls\`, \`cp\`, \`mv\`, \`rm\`, \`mkdirs\`, \`head\`, \`put\`. Paths can be cloud URLs (\`abfss://\`, \`s3://\`, \`gs://\`), Unity Catalog **volumes** (\`/Volumes/...\`) or legacy DBFS.
- **\`dbutils.secrets\`**: read secrets (passwords, API keys) from a **secret scope** without printing them. \`dbutils.secrets.get(scope, key)\`. Values are shown as \`[REDACTED]\` if printed.
- **\`dbutils.widgets\`**: notebook **parameters** — text boxes and dropdowns at the top of the notebook. Jobs pass values into them.
- **\`dbutils.notebook\`**: \`run()\` another notebook, \`exit(value)\` to return a value.
- **\`dbutils.jobs.taskValues\`**: pass small values between tasks in a job.

A **secret scope** is a named, access-controlled collection of secrets. Two kinds: **Databricks-backed** (stored encrypted by Databricks) and **Azure Key Vault-backed** (reads secrets directly from your Key Vault). On AWS/GCP you use Databricks-backed scopes, or read from the cloud secret manager with a service credential.

#### Deeper version
- Create scopes and secrets with the **Databricks CLI**: \`databricks secrets create-scope building-apis\`, \`databricks secrets put-secret building-apis planon-client-secret\`. Grant read with secret ACLs (\`databricks secrets put-acl building-apis data-engineers READ\`).
- Redaction is a safety net, not a security boundary: someone who can run code and read the secret can still leak it (e.g. by transforming it). So control **who can READ the scope**.
- In cluster/job **Spark config or env vars** you can reference a secret as \`{{secrets/scope/key}}\`.
- Better long-term: avoid long-lived secrets. Use **Unity Catalog storage credentials** (managed identity / IAM role) for storage, **service principals with OAuth (M2M)** for automation, and Unity Catalog **service credentials** for calling cloud services (check current docs for availability).
- Widgets: \`text\`, \`dropdown\`, \`combobox\`, \`multiselect\`. In SQL you can use named parameter markers like \`:site_id\` (newer) — older code uses \`\${site_id}\` widget substitution, which is deprecated.
- Task values: \`dbutils.jobs.taskValues.set(key="rows_loaded", value=1234)\` in one task, \`get(taskKey="ingest", key="rows_loaded", default=0)\` in a later task.
- Mounts (\`dbutils.fs.mount\`) are **legacy**; with Unity Catalog use external locations and volumes instead.`,
      why: `Pipelines need parameters (which site, which date), credentials (Planon API key, MQTT broker password) and file operations. \`dbutils\` gives one safe, consistent way to do all three without hard-coding secrets into notebooks that end up in Git.`,
      analogy: `\`dbutils\` is the **utility belt** of a building technician: a screwdriver for files (fs), a locked key box for passwords (secrets) — you can use the key but the box never shows it to onlookers — and a set of dials on the front of the machine (widgets) that the scheduler can turn before each run.`,
      code: [
        {
          title: 'Widgets + secrets + files in one ingest notebook',
          lang: 'python',
          code: `# Parameters (a job passes these as base parameters / job parameters)
dbutils.widgets.text("site_id", "SE-ALM-001", "Site")
dbutils.widgets.dropdown("env", "dev", ["dev", "test", "prod"], "Environment")
site_id = dbutils.widgets.get("site_id")
env = dbutils.widgets.get("env")

# Secret from a scope (never hard-code it)
client_secret = dbutils.secrets.get(scope="building-apis", key="planon-client-secret")
print(client_secret)   # prints [REDACTED]

# Files in a Unity Catalog volume
landing = f"/Volumes/iot_{env}/raw/landing/planon/{site_id}/"
for f in dbutils.fs.ls(landing)[:5]:
    print(f.name, f.size)

# Tell later job tasks how much we loaded
rows = spark.read.json(landing).count()
dbutils.jobs.taskValues.set(key="rows_loaded", value=rows)`,
        },
        {
          title: 'Create a secret scope with the CLI',
          lang: 'bash',
          code: `databricks secrets create-scope building-apis
databricks secrets put-secret building-apis planon-client-secret   # prompts for the value
databricks secrets put-acl building-apis data-engineers READ
databricks secrets list-secrets building-apis   # lists keys, never values`,
        },
      ],
      output: `Two widgets appear at the top of the notebook; a job can override them. \`print(client_secret)\` shows \`[REDACTED]\`, but the variable holds the real value and can be used in an HTTP call. \`dbutils.fs.ls\` prints the first five file names with their sizes. The count is stored as a task value so a downstream task (for example a data-quality check) can read it with \`dbutils.jobs.taskValues.get(taskKey="ingest", key="rows_loaded")\`.`,
      questions: [
        {
          q: 'How do you store and use credentials in Databricks?',
          a: 'Put them in a secret scope (Databricks-backed or Azure Key Vault-backed), restrict READ via ACLs, and read with `dbutils.secrets.get` or `{{secrets/scope/key}}` in config. Prefer identity-based access (managed identity, IAM roles, service principals) over static secrets when possible.',
        },
        {
          q: 'How do you pass parameters to a notebook?',
          a: 'With widgets (`dbutils.widgets.text/get`), which jobs fill from job or task parameters; or as arguments to `dbutils.notebook.run`.',
        },
        {
          q: 'Is secret redaction secure?',
          a: 'It only hides the literal value in output. Anyone who can read the secret in code could still leak it, so access control on the scope is the real protection.',
        },
        {
          q: 'How do tasks in a job share data?',
          a: 'Small values via `dbutils.jobs.taskValues`; real data via tables. Never pass datasets through task values.',
        },
      ],
      spoken: `"dbutils is the Databricks utility library. I use dbutils.fs to list and move files in volumes or cloud storage, dbutils.widgets to parameterise notebooks so a job can pass site or date, and dbutils.secrets to read credentials from a secret scope — on Azure that can be backed by Key Vault — so nothing is hard-coded. Secrets are redacted in output, but the real control is who can read the scope. Between job tasks I pass small values with task values, and for storage access I prefer Unity Catalog credentials over secrets."`,
      mistakes: [
        'Hard-coding API keys or storage keys in notebooks — they end up in Git and revision history.',
        'Believing `[REDACTED]` makes secrets safe from users who can run code.',
        'Still using `dbutils.fs.mount` with storage keys in a Unity Catalog workspace — mounts bypass UC governance; use external locations and volumes.',
        'Follow-up trap: "Where does `dbutils.fs.ls` run?" On the driver; it lists metadata only. Reading the data with Spark is what spreads work across workers.',
      ],
      takeaway: 'dbutils = files, secrets, widgets and task values; secrets live in scopes with ACLs, and identity-based access beats static secrets.',
      tags: ['dbutils', 'secrets', 'widgets', 'key vault', 'parameters'],
    },
    {
      id: 'compute-clusters-warehouses',
      title: 'Compute: All-Purpose vs Job Clusters, Serverless, SQL Warehouses, Photon',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Use all-purpose clusters for interactive work, job compute (or serverless) for scheduled pipelines, SQL warehouses for SQL/BI; tune with autoscaling, auto-termination, policies and Photon.',
      what: `**Compute** = the machines that run your code. The main types:

- **All-purpose (interactive) cluster**: you create it, attach notebooks, many people can share it. Stays up until it auto-terminates. **Most expensive DBU rate.**
- **Jobs compute (job cluster)**: created automatically when a job run starts and destroyed when it ends. **Cheaper DBU rate**, isolated per run. Use for all scheduled production work.
- **Serverless compute**: Databricks runs the machines for you; starts in seconds, no sizing. Available for notebooks, jobs and Lakeflow Declarative Pipelines.
- **SQL warehouse**: compute only for SQL (SQL editor, dashboards, Power BI, JDBC). Types: **serverless** (recommended), **pro**, **classic**.

Key settings:
- **Databricks Runtime (DBR)**: the software version (Spark + libraries), e.g. "16.4 LTS". **LTS** = long-term support; use it for production. **ML runtime** adds ML libraries.
- **Autoscaling**: min and max workers; Databricks adds/removes workers with load.
- **Auto-termination**: shut down after N idle minutes.
- **Photon**: Databricks' native (C++) vectorised query engine; speeds up SQL/DataFrame work, costs more DBUs per hour but often less in total.
- **Cluster policies**: admin rules that limit what users can create (max size, allowed node types, required tags, forced auto-termination).

#### Deeper version
- **Access modes** (Unity Catalog): **Standard** (formerly *Shared*) — multi-user, with user isolation; **Dedicated** (formerly *Single user*) — one user or group, needed for some workloads (e.g. some ML/RDD APIs). "No isolation shared" is legacy and not UC-governed. The renames happened in 2025 — check the current UI wording.
- **Driver vs workers**: the driver plans the job and collects results; workers (executors) do the parallel work. A \`collect()\` of a huge DataFrame crashes the driver.
- **Instance pools**: keep idle VMs warm so clusters start faster.
- **Spot / preemptible instances** for workers (with on-demand fallback) cut costs for fault-tolerant batch jobs; keep the driver on-demand.
- Autoscaling is less useful for **streaming** on classic compute; Lakeflow Declarative Pipelines have **enhanced autoscaling** designed for streaming.
- Serverless jobs have a performance vs cost-optimised mode (check current docs). Serverless uses environment versions instead of you picking DBR.
- For **SQL warehouses**: size (2X-Small … 4X-Large) controls per-query power; **scaling (min/max clusters)** controls concurrency; serverless warehouses add Intelligent Workload Management.`,
      why: `Compute is where nearly all the money goes. Choosing job compute instead of an all-purpose cluster for nightly pipelines, enabling auto-termination, and using policies can halve a bill. Interviewers want to know you won't run production on someone's interactive cluster.`,
      analogy: `An **all-purpose cluster** is an office meeting room you book for the day — handy, but you pay even while people chat. A **job cluster** is a taxi: it appears for the trip and leaves. **Serverless** is a ride-hailing app: it arrives in seconds and you never see the garage. A **SQL warehouse** is a dedicated espresso machine — only does one thing (SQL), but does it very well for many people at once.`,
      code: [
        {
          title: 'Job with its own job cluster (Jobs API / bundle JSON shape)',
          lang: 'json',
          code: `{
  "name": "silver-energy-nightly",
  "job_clusters": [
    {
      "job_cluster_key": "etl",
      "new_cluster": {
        "spark_version": "16.4.x-scala2.12",
        "node_type_id": "Standard_D8ds_v5",
        "autoscale": { "min_workers": 2, "max_workers": 8 },
        "runtime_engine": "PHOTON",
        "data_security_mode": "SINGLE_USER",
        "policy_id": "ETL-POLICY-ID",
        "custom_tags": { "cost_center": "real-estate-data", "env": "prod" }
      }
    }
  ],
  "tasks": [
    {
      "task_key": "build_silver",
      "job_cluster_key": "etl",
      "notebook_task": { "notebook_path": "/Workspace/building-data/notebooks/silver_energy" }
    }
  ]
}`,
        },
        {
          title: 'A cluster policy that forces good habits',
          lang: 'json',
          code: `{
  "autotermination_minutes": { "type": "range", "maxValue": 60, "defaultValue": 30 },
  "autoscale.max_workers": { "type": "range", "maxValue": 10 },
  "node_type_id": { "type": "allowlist", "values": ["Standard_D4ds_v5", "Standard_D8ds_v5"] },
  "custom_tags.cost_center": { "type": "fixed", "value": "real-estate-data" },
  "spark_version": { "type": "regex", "pattern": "1[5-9]\\\\.[0-9]+\\\\.x-scala.*" }
}`,
        },
      ],
      output: `When the job runs, Databricks creates a fresh Photon-enabled job cluster with 2 workers, scales up to 8 if the work needs it, runs the notebook and then deletes the cluster — billed at the cheaper jobs rate. The policy means users creating clusters can't pick huge nodes, must auto-terminate within 60 minutes and every cluster gets a \`cost_center\` tag so finance can see spend in billing data. (\`data_security_mode: SINGLE_USER\` is the API value behind the "Dedicated" access mode.)`,
      questions: [
        {
          q: 'All-purpose cluster vs job cluster?',
          a: 'All-purpose clusters are long-lived and shared for interactive work at a higher DBU rate. Job clusters are created per job run and terminated after, at a lower rate, and give isolation. Production jobs should use job compute or serverless.',
        },
        {
          q: 'What is Photon?',
          a: 'Databricks\' vectorised query engine written in C++, compatible with Spark APIs. It accelerates SQL and DataFrame operations (scans, joins, aggregations, Delta writes). It has a higher DBU rate but often lowers total cost by finishing faster.',
        },
        {
          q: 'What is a SQL warehouse?',
          a: 'Compute dedicated to SQL workloads — the SQL editor, dashboards, BI tools via JDBC/ODBC. Serverless warehouses start in seconds and scale clusters for concurrency.',
        },
        {
          q: 'What are cluster policies for?',
          a: 'Governance and cost control: limit node types and sizes, force auto-termination and tags, fix runtime versions, and restrict who can create which compute.',
        },
        {
          q: 'When would you choose serverless?',
          a: 'For fast start-up, spiky or small workloads, SQL/BI, and when you don\'t want to manage VMs. Classic compute is still useful for special networking, custom images/libraries, GPU or very steady big workloads — but check current serverless feature limits.',
        },
      ],
      spoken: `"I pick compute by workload. For exploration I use an all-purpose cluster or serverless notebooks with auto-termination. For scheduled pipelines I use job compute or serverless jobs, because job compute has a lower DBU rate and each run is isolated. SQL and dashboards go to a serverless SQL warehouse. I use LTS runtimes, autoscaling for batch, Photon for heavy SQL and joins, and cluster policies so every cluster has limits, auto-termination and cost tags."`,
      mistakes: [
        'Running scheduled production jobs on an all-purpose cluster — higher cost and one user\'s experiment can break the job.',
        'Forgetting auto-termination on interactive clusters — they burn DBUs all weekend.',
        'Calling `collect()` or `toPandas()` on millions of rows and blaming the cluster when the driver runs out of memory.',
        'Follow-up trap: "Does adding workers always speed things up?" No — skew, too few partitions, or driver-bound code won\'t scale. Look at the Spark UI first.',
      ],
      takeaway: 'Interactive = all-purpose/serverless notebooks, production = job compute/serverless jobs, BI = SQL warehouse; control cost with autoscale, auto-termination, policies.',
      tags: ['clusters', 'serverless', 'photon', 'sql warehouse', 'policies', 'dbr'],
    },
    {
      id: 'storage-dbfs-volumes',
      title: 'Storage: DBFS vs Cloud Storage vs Unity Catalog Volumes',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Tables live in cloud object storage; non-table files belong in Unity Catalog volumes (/Volumes/...); DBFS root and mounts are legacy.',
      what: `Where do files live in Databricks?

- **Cloud object storage**: S3 (AWS), ADLS Gen2 (Azure, \`abfss://container@account.dfs.core.windows.net/path\`), GCS (\`gs://bucket/path\`). Everything ends up here.
- **DBFS (Databricks File System)**: an older layer that made cloud storage look like a file system with paths like \`dbfs:/FileStore/...\` and \`/mnt/...\` (mounts). The **DBFS root** is a bucket created with the workspace. Today it is **legacy**: data there is not governed by Unity Catalog, and Databricks recommends not storing production data there.
- **Unity Catalog volumes**: the modern way to store **non-tabular files** (raw JSON/CSV from sensors, PDFs of floor plans, BIM/IFC files, images, ML artifacts). Path format: \`/Volumes/<catalog>/<schema>/<volume>/<path>\`. Access is controlled with grants like \`READ VOLUME\` and \`WRITE VOLUME\`.
  - **Managed volume**: Unity Catalog decides the storage location.
  - **External volume**: points at an existing folder in an **external location** (e.g. the landing bucket where IoT Hub writes).
- **Workspace files**: code and small config files in \`/Workspace/...\` (Git folders, notebooks). Not for data.

#### Deeper version
- **Tables** (Delta) are for structured data you query with SQL. **Volumes** are for files you read with file APIs or \`read_files\` / Auto Loader. A raw landing zone is usually an external volume; bronze/silver/gold are tables.
- Volumes work with Spark (\`spark.read.json("/Volumes/...")\`), with plain Python (\`open("/Volumes/...")\`, pandas), with \`dbutils.fs\` and the Files REST API / CLI (\`databricks fs cp\`).
- Mounts (\`/mnt/...\`) hide which credential was used and give everyone on the workspace the same access — the opposite of fine-grained governance. Migration path: mounts → external locations + external volumes/tables.
- The ADLS path scheme is \`abfss://\` (TLS). S3 is \`s3://\` (old \`s3a://\` still seen). Never put storage account keys in notebooks; Unity Catalog uses **storage credentials** (managed identity / IAM role) behind **external locations**.`,
      why: `Smart-building projects have lots of files that are not tables: raw gateway dumps, CSV exports from BMS vendors, Planon exports, IFC/BIM models. Volumes let you govern them with the same permissions, audit and lineage as tables, instead of an ungoverned mount everyone can read.`,
      analogy: `Cloud storage is the **building's basement**. DBFS mounts were **unlabelled doors** into the basement that anyone in the office could open. Volumes are **labelled, locked storage cages** in the same basement, each with a sign-in sheet (audit) and a key list (grants).`,
      code: [
        {
          title: 'Create and use volumes',
          lang: 'sql',
          code: `-- Managed volume: UC picks the storage path
CREATE VOLUME IF NOT EXISTS iot.raw.manual_uploads;

-- External volume over the landing folder IoT Hub / Event Hubs Capture writes to
CREATE EXTERNAL VOLUME IF NOT EXISTS iot.raw.landing
LOCATION 'abfss://landing@ikeaiotlake.dfs.core.windows.net/bms/';

GRANT READ VOLUME ON VOLUME iot.raw.landing TO \`data-engineers\`;

-- Query files directly
SELECT * FROM read_files('/Volumes/iot/raw/landing/2026/12/01/', format => 'json') LIMIT 10;`,
        },
        {
          title: 'Read a volume file with Spark and with plain Python',
          lang: 'python',
          code: `# Spark (distributed)
df = spark.read.option("header", True).csv("/Volumes/iot/raw/manual_uploads/bms_export_2026-12.csv")

# Plain Python on the driver (small files only) - volumes look like local paths
import json
with open("/Volumes/iot/raw/manual_uploads/site_config.json") as f:
    sites = json.load(f)
print(len(sites), "sites configured")`,
        },
      ],
      output: `The SQL creates one managed and one external volume and grants read access to the engineers group. \`read_files\` lists and parses JSON files in that day's folder. The Python example reads a CSV with Spark across the cluster, and a small JSON config file with ordinary \`open()\` — volumes are FUSE-mounted so normal file APIs work.`,
      questions: [
        {
          q: 'What is a Unity Catalog volume?',
          a: 'A governed container for non-tabular files under a schema, accessed via `/Volumes/catalog/schema/volume/...`. It can be managed (UC chooses the location) or external (on an external location). Access uses READ VOLUME / WRITE VOLUME grants.',
        },
        {
          q: 'Why are DBFS mounts discouraged?',
          a: 'They are workspace-wide, use one credential for everyone, and are not governed or audited by Unity Catalog. External locations plus volumes/tables give per-group permissions, lineage and audit.',
        },
        {
          q: 'Volume vs table — when to use which?',
          a: 'Tables for structured data you query and govern at row/column level. Volumes for files: raw landing data, documents, images, models, libraries.',
        },
      ],
      spoken: `"All data physically sits in cloud object storage — ADLS, S3 or GCS. Older workspaces used DBFS and mounts to expose that storage as paths, but that's legacy and not governed by Unity Catalog. Today I use tables for structured data and Unity Catalog volumes for files, with paths like /Volumes/catalog/schema/volume. For a landing zone written by IoT Hub I'd create an external volume on an external location, so the raw files get the same grants and audit as the tables."`,
      mistakes: [
        'Storing production data in the DBFS root — it is tied to the workspace and not governed.',
        'Using volumes for data you query constantly as a table — convert it to a Delta table.',
        'Follow-up trap: "Can a volume and a table share the same path?" No — Unity Catalog prevents overlapping paths between external tables and external volumes.',
      ],
      takeaway: 'Files → volumes, structured data → Delta tables, both on governed cloud storage; DBFS root and mounts are legacy.',
      tags: ['dbfs', 'volumes', 'adls', 's3', 'mounts'],
    },
    {
      id: 'pyspark-on-databricks',
      title: 'PySpark DataFrames on Databricks (the Basics You Need)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A DataFrame is a table split across many machines; transformations are lazy, actions run the job; prefer built-in functions over Python loops and UDFs.',
      what: `**PySpark** is the Python API for Spark. The main object is the **DataFrame**: a table with named columns, like an array of objects in JavaScript — but **split into partitions** across many worker machines.

Two kinds of operations:
- **Transformations** (\`select\`, \`where\`/\`filter\`, \`withColumn\`, \`groupBy\`, \`join\`): describe *what* to do. They are **lazy** — nothing runs yet.
- **Actions** (\`count\`, \`show\`, \`display\`, \`write\`, \`collect\`): actually run the job.

Spark builds a plan from all your transformations, optimises it (the **Catalyst optimizer**), and only executes when an action asks for a result.

Columns are expressions: \`F.col("value") * 1000\`, \`F.to_timestamp("ts")\`, \`F.when(...)\`. Import them with \`from pyspark.sql import functions as F\`.

#### Deeper version
- **Narrow vs wide transformations**: \`filter\`, \`withColumn\` work inside each partition (narrow). \`groupBy\`, \`join\`, \`distinct\`, \`orderBy\` need a **shuffle** — moving data between machines over the network (wide). Shuffles are the main cost.
- **Partitions**: the unit of parallelism; one task per partition. Too few → idle cores; too many tiny ones → overhead.
- **Explain plans**: \`df.explain()\` shows the physical plan (look for \`BroadcastHashJoin\`, \`SortMergeJoin\`, \`Exchange\` = shuffle, \`PushedFilters\`).
- **Window functions** (\`Window.partitionBy("device_id").orderBy("ts")\`) for lag/lead, dedupe with \`row_number\`, running totals — essential for meter data.
- **UDFs**: Python UDFs are slow (data moves between the JVM and Python). Prefer built-in functions; if you must, use **pandas UDFs** (vectorised with Arrow).
- **Spark Connect**: on serverless and standard access mode, your notebook talks to Spark through Spark Connect — some low-level APIs (RDDs, \`sparkContext\`) are not available. Stick to DataFrame APIs.
- \`spark.table("cat.sch.tbl")\` and \`spark.sql("...")\` return DataFrames — Python and SQL are interchangeable.`,
      why: `Sensor data is too big for one machine: 500 buildings × 2,000 points × one reading per minute is ~1.4 billion rows a day. PySpark lets you write familiar, Pandas-like code that runs in parallel across a cluster, and Databricks is built around it.`,
      analogy: `A DataFrame is a **huge spreadsheet torn into pages and handed to many clerks**. Writing transformations is like writing instructions on a whiteboard ("keep only temperature rows, convert to Celsius, total per building"). Nobody starts until the manager asks for the answer (an action). The manager first rewrites the instructions in the most efficient order (Catalyst). A \`groupBy\` means clerks must swap pages with each other (shuffle) — the slowest part.`,
      code: [
        {
          title: 'Clean and aggregate sensor readings',
          lang: 'python',
          code: `from pyspark.sql import functions as F
from pyspark.sql.window import Window

raw = spark.table("iot.bronze.readings_raw")   # lazy: nothing read yet

clean = (raw
    .withColumn("ts", F.to_timestamp("ts"))                       # string -> timestamp
    .withColumn("value", F.col("value").cast("double"))
    .where(F.col("value").isNotNull())
    .where(~((F.col("metric") == "temp_c") & ~F.col("value").between(-40, 80)))  # drop impossible temps
)

# Keep only the latest reading per device + timestamp (duplicates from MQTT QoS 1 retries)
w = Window.partitionBy("device_id", "metric", "ts").orderBy(F.col("ingested_at").desc())
dedup = clean.withColumn("rn", F.row_number().over(w)).where("rn = 1").drop("rn")

hourly = (dedup
    .groupBy("building_id", "metric", F.date_trunc("hour", "ts").alias("hour"))
    .agg(F.avg("value").alias("avg_value"), F.count("*").alias("n_readings")))

hourly.explain()                  # look at the plan (still no data processed)
display(hourly.orderBy("hour"))   # ACTION: now the job runs`,
        },
      ],
      output: `Every line before \`display\` only builds a plan. \`explain()\` prints it — you would see a \`Filter\` pushed down into the scan, an \`Exchange\` (shuffle) for the window and another for the \`groupBy\`. \`display\` triggers the job: Spark reads the files, casts and filters in parallel, removes duplicate readings keeping the most recently ingested one, and returns one row per building, metric and hour with the average and number of readings.`,
      questions: [
        {
          q: 'What is lazy evaluation in Spark?',
          a: 'Transformations only build a logical plan; Spark executes when an action (count, write, display, collect) is called. This lets the optimizer combine steps, push filters down and prune columns.',
        },
        {
          q: 'What is a shuffle and why is it expensive?',
          a: 'Redistributing rows across machines by key, needed for groupBy, join, distinct, orderBy. It costs disk I/O, network and serialization, and is where skew and spills happen.',
        },
        {
          q: 'Why avoid Python UDFs?',
          a: 'Each row is serialized from the JVM to a Python worker and back, and the optimizer can\'t see inside the function. Built-in functions run in the JVM/Photon; pandas UDFs batch data with Arrow and are much faster than row UDFs.',
        },
        {
          q: 'Difference between collect() and display()?',
          a: '`collect()` brings all rows to the driver as Python objects — dangerous on big data. `display()` shows a limited sample in the notebook UI.',
        },
      ],
      spoken: `"A PySpark DataFrame is a distributed table: rows are split into partitions across workers. Transformations like select, filter, withColumn, join and groupBy are lazy — they build a plan — and actions like count, write or display trigger execution after the Catalyst optimizer has optimised the plan. Joins and aggregations cause shuffles, which are the expensive part. I use built-in functions and window functions — for example row_number to dedupe sensor readings — and avoid Python UDFs and collect on large data."`,
      mistakes: [
        'Looping over rows with `for row in df.collect()` like a JavaScript array — it pulls everything to the driver and loses parallelism.',
        'Calling `count()` or `display()` after every step "to check" — each action re-runs the whole plan unless cached.',
        'Writing a Python UDF for something like unit conversion that is just `F.col("value") / 1000`.',
        'Follow-up trap: "Is `df.cache()` always good?" No — it costs memory and is only worth it if the DataFrame is reused several times in the same job. On serverless, caching APIs are limited.',
      ],
      takeaway: 'DataFrames are distributed and lazy; shuffles are the cost; use built-in and window functions, not row loops or Python UDFs.',
      tags: ['pyspark', 'dataframe', 'lazy evaluation', 'shuffle', 'window functions'],
    },
    {
      id: 'delta-lake-why',
      title: 'Delta Lake: What It Adds on Top of Parquet',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Delta Lake = Parquet data files + a _delta_log transaction log, giving ACID transactions, schema enforcement, UPDATE/DELETE/MERGE, time travel and file-skipping stats.',
      what: `**Parquet** is a column-based file format: fast to scan and well-compressed. But a folder of Parquet files is just files — no transactions, no updates, no history.

**Delta Lake** is an open-source **table format** that adds a **transaction log** (the \`_delta_log/\` folder) next to the Parquet files. The log records exactly which files make up each **version** of the table. That one idea gives you:

- **ACID transactions**: a write is all-or-nothing; readers never see half a write.
- **Schema enforcement**: writes with wrong columns or types are rejected.
- **Schema evolution**: add new columns on purpose (\`mergeSchema\`).
- **UPDATE, DELETE, MERGE** on files that are otherwise immutable.
- **Time travel**: query an older version; **RESTORE** to roll back.
- **Data skipping**: per-file min/max statistics so queries skip files that can't match.
- **Streaming + batch** on the same table.

Delta is the **default table format** on Databricks: \`CREATE TABLE\` makes a Delta table unless you say otherwise.

#### Deeper version
- **ACID** = Atomicity (all or nothing), Consistency (rules like schema hold), Isolation (concurrent jobs don't see each other's partial work), Durability (committed = saved). Delta gets isolation through **snapshot isolation for reads** and **optimistic concurrency** for writes.
- Files are **immutable**: an UPDATE rewrites affected files into new files and the log marks the old ones as removed (or, with **deletion vectors**, marks deleted rows without rewriting). Old files stay until **VACUUM**.
- Delta has **protocol versions / table features** (e.g. deletion vectors, column mapping, liquid clustering, type widening). Enabling a feature can stop older readers from reading the table — check reader compatibility before enabling features on shared tables.
- Open source: Delta Lake is a Linux Foundation project; Spark, Trino, Flink, DuckDB, Polars and others can read it. Databricks has extra proprietary optimisations (Photon, predictive optimization).
- Ecosystem alternatives: Apache Iceberg and Apache Hudi solve the same problems. Databricks' **UniForm** can expose Delta tables to Iceberg readers.`,
      why: `IoT pipelines constantly append, correct and re-process data: late readings arrive, a faulty sensor's values must be nulled, a GDPR request needs rows deleted, a bad deploy must be rolled back. With plain Parquet you'd rewrite folders by hand and readers would see broken data in between. Delta makes those operations safe, single statements.`,
      analogy: `Parquet files are **pages in a ring binder** with no table of contents — anyone can add or rip out pages and readers might catch it mid-change. Delta adds a **numbered ledger at the front**: "Version 12: pages 1–40 plus 41–43; page 7 removed." Readers follow the latest finished ledger entry, so they always see a complete, consistent binder, and you can flip back to any older entry.`,
      code: [
        {
          title: 'Delta operations that plain Parquet cannot do',
          lang: 'sql',
          code: `CREATE TABLE iot.silver.readings (
  site_id STRING, building_id STRING, device_id STRING,
  metric STRING, value DOUBLE, ts TIMESTAMP
);  -- Delta by default on Databricks

INSERT INTO iot.silver.readings VALUES
  ('SE-ALM-001', 'B1', 'TEMP-0042', 'temp_c', 21.4, '2026-12-01 08:00:00'),
  ('SE-ALM-001', 'B1', 'TEMP-0042', 'temp_c', 999.0, '2026-12-01 08:01:00');

-- Fix a faulty spike in place (ACID)
UPDATE iot.silver.readings SET value = NULL WHERE value > 200 AND metric = 'temp_c';

-- Every change is a version
DESCRIBE HISTORY iot.silver.readings;

-- Read the table as it was before the UPDATE
SELECT * FROM iot.silver.readings VERSION AS OF 1;`,
        },
      ],
      output: `\`DESCRIBE HISTORY\` shows three versions: 0 = CREATE TABLE, 1 = WRITE (the INSERT), 2 = UPDATE, with timestamp, user and operation metrics. The current table has the 999.0 reading set to NULL, while \`VERSION AS OF 1\` still shows 999.0 because the old Parquet file is still referenced by version 1 in the log.`,
      questions: [
        {
          q: 'What is Delta Lake?',
          a: 'An open table format: Parquet data files plus a JSON/Parquet transaction log in `_delta_log`, which provides ACID transactions, schema enforcement and evolution, DML (UPDATE/DELETE/MERGE), time travel and data-skipping statistics.',
        },
        {
          q: 'Delta vs Parquet?',
          a: 'Parquet is a file format. Delta is a table format built on Parquet files with a transaction log. Same data files; Delta adds the log and therefore transactions, history and DML.',
        },
        {
          q: 'How does an UPDATE work if Parquet files are immutable?',
          a: 'Delta finds the files containing matching rows, writes new files with updated rows (copy-on-write), and commits a log entry that removes the old files and adds the new ones. With deletion vectors it can mark rows as deleted and write only the changed rows.',
        },
        {
          q: 'Is Delta Lake proprietary?',
          a: 'No — it is open source under the Linux Foundation, readable by many engines. Some optimisations (Photon, predictive optimization) are Databricks-specific.',
        },
      ],
      spoken: `"Parquet is a great columnar file format, but a folder of Parquet files has no transactions, no updates and no history. Delta Lake adds a transaction log next to the files — the _delta_log folder — that records which files belong to each version. That gives ACID writes, schema enforcement, UPDATE, DELETE and MERGE, time travel, and per-file statistics for skipping data. For sensor data it means late or bad readings can be fixed safely and readers never see a half-written batch."`,
      mistakes: [
        'Saying Delta "stores data in JSON". Data is Parquet; only the log commits are JSON (plus Parquet checkpoints).',
        'Deleting files directly from storage — the log still points to them and the table breaks. Always change data via Delta operations.',
        'Follow-up trap: "Does UPDATE free storage?" No. Old files remain for time travel until VACUUM removes them after the retention period.',
      ],
      takeaway: 'Delta Lake turns a folder of Parquet files into a real table by adding a transaction log.',
      tags: ['delta lake', 'parquet', 'acid', 'table format'],
    },
    {
      id: 'delta-transaction-log',
      title: 'Delta Transaction Log, ACID & Optimistic Concurrency',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Each commit is a numbered JSON file in _delta_log listing added/removed files; writers use optimistic concurrency and retry or fail on real conflicts.',
      what: `Inside every Delta table folder there is a \`_delta_log/\` folder:

\`\`\`text
readings/
  part-00000-....snappy.parquet
  part-00001-....snappy.parquet
  _delta_log/
    00000000000000000000.json   <- version 0
    00000000000000000001.json   <- version 1
    00000000000000000010.checkpoint.parquet
    _last_checkpoint
\`\`\`

Each JSON commit file contains **actions**: \`add\` (a new data file, with its stats), \`remove\` (a file no longer part of the table), \`metaData\` (schema, partition columns, properties), \`protocol\` (required reader/writer features), and \`commitInfo\` (who, when, what operation).

To read the table, the engine replays the log (starting from the latest **checkpoint**, a Parquet summary of all earlier commits) to get the list of current files. That list is the table.

#### Deeper version
**Atomic commit**: a writer first writes its Parquet files (invisible because no commit references them), then tries to create the next commit file, e.g. \`...0005.json\`, using a **put-if-absent** (mutual exclusion) operation. Exactly one writer can create version 5.

**Optimistic concurrency control**: writers don't lock the table. Each one:
1. Reads the latest version (snapshot) and records what it read.
2. Writes new data files.
3. Tries to commit version N+1. If another writer already committed N+1, it checks whether that commit **conflicts** with what it read/changed. If not (e.g. two blind appends), it retries as N+2 automatically. If yes, it fails with an exception like \`ConcurrentAppendException\`, \`ConcurrentDeleteReadException\`, \`ConcurrentDeleteDeleteException\` or \`MetadataChangedException\`.

**Isolation levels**: \`WriteSerializable\` (default; allows some reorderings for higher throughput) and \`Serializable\` (strictest). Readers get **snapshot isolation**: a query sees one version from start to end.

**Reducing conflicts**: make MERGE/UPDATE conditions specific (include the partition/cluster key, e.g. \`t.event_date = s.event_date\`), avoid running two jobs that rewrite the same data, and on Databricks **row-level concurrency** (with deletion vectors and liquid clustering) reduces conflicts further — check docs for which operations qualify.

Checkpoints are written periodically (classically every 10 commits); log files older than \`delta.logRetentionDuration\` (default 30 days) are cleaned up at checkpoint time, which limits how far back time travel can go.`,
      why: `Understanding the log explains everything else: why time travel works, why VACUUM matters, why deleting files manually breaks tables, why two MERGE jobs can collide, and why small frequent commits create log overhead. It's a favourite "how does it actually work?" interview question.`,
      analogy: `A **bank ledger with numbered pages**. To make a change you prepare your paperwork (data files) at your desk, then try to write on the next blank page. If someone else just wrote there, you read their entry: if it doesn't touch the same accounts, you write on the following page; if it does, you must start again. Readers always read up to the last completed page.`,
      code: [
        {
          title: 'Peek at the log of a table',
          lang: 'python',
          code: `# Find the table's storage location
loc = spark.sql("DESCRIBE DETAIL iot.silver.readings").select("location").first()[0]

# The commit files (works if you have READ FILES on the location; else use DESCRIBE HISTORY)
display(dbutils.fs.ls(loc + "/_delta_log/"))

# Read one commit as JSON: one line per action
commit = spark.read.json(loc + "/_delta_log/00000000000000000002.json")
display(commit.select("commitInfo.operation", "add.path", "remove.path"))`,
        },
        {
          title: 'Two writers, one conflict',
          lang: 'text',
          code: `Version 7 is current.

Job A (MERGE late readings for site SE-ALM-001, ts on 2026-12-01)
Job B (DELETE device TEMP-0042, all dates)

A reads v7, rewrites file f12 -> f20.     B reads v7, rewrites f12 -> f21.
B commits first -> version 8.
A tries version 8 -> taken. A checks v8: B removed f12, which A also read and removed.
=> A fails with ConcurrentDeleteReadException (or similar). Retry A from v8.

If B had only APPENDED new files that A's condition could not match,
A would silently commit as version 9.`,
        },
      ],
      output: `\`dbutils.fs.ls\` shows numbered \`.json\` commits, a checkpoint Parquet file and \`_last_checkpoint\`. Reading commit 2 shows one \`commitInfo\` row with operation \`UPDATE\`, some \`remove\` rows (old files) and \`add\` rows (rewritten files). The text example shows that conflicts are detected at commit time, and only real overlaps fail.`,
      questions: [
        {
          q: 'What is in the _delta_log?',
          a: 'Ordered commit files (JSON) with add/remove file actions, metadata (schema, properties), protocol and commitInfo, plus periodic Parquet checkpoints that summarise the state so readers don\'t replay every commit.',
        },
        {
          q: 'How does Delta handle concurrent writes?',
          a: 'Optimistic concurrency: writers write files, then try to atomically create the next commit. On a race, Delta checks whether the winning commit conflicts with what the loser read or changed; non-conflicting writes retry automatically, conflicting ones throw a concurrent modification exception.',
        },
        {
          q: 'How would you fix frequent ConcurrentAppendException in MERGE jobs?',
          a: 'Make the MERGE condition explicitly scope to the partitions/clusters it touches, avoid overlapping jobs on the same data (serialize them in one job), use row-level concurrency features where available, and add retries.',
        },
        {
          q: 'What isolation does a reader get?',
          a: 'Snapshot isolation: the query reads a single table version for its whole duration, even if writers commit new versions meanwhile.',
        },
      ],
      spoken: `"Every Delta table has a _delta_log folder of numbered JSON commits, plus Parquet checkpoints. Each commit lists files added and removed, schema changes and commit info, and replaying the log gives the current set of files. Writes are atomic because a writer writes its Parquet files first and then creates the next commit file with put-if-absent semantics. Concurrency is optimistic: if two writers race, the loser checks for logical conflicts — blind appends just retry, but overlapping updates or deletes fail with a concurrent modification exception, so I scope MERGE conditions tightly and avoid overlapping jobs."`,
      mistakes: [
        'Thinking Delta uses table locks. It uses optimistic concurrency with conflict detection.',
        'Manually deleting Parquet files or `_delta_log` entries to "clean up" — this corrupts the table.',
        'Follow-up trap: "Can two streams append to the same Delta table?" Yes — blind appends don\'t conflict. Two jobs updating the same rows can.',
      ],
      takeaway: 'The _delta_log is the table: atomic numbered commits plus optimistic concurrency give ACID on object storage.',
      tags: ['transaction log', 'acid', 'concurrency', 'isolation'],
    },
    {
      id: 'unity-catalog-hierarchy',
      title: 'Unity Catalog: Metastore → Catalog → Schema → Objects',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Unity Catalog is the central governance layer: a three-level namespace (catalog.schema.object) for tables, views, volumes, functions and models, with grants, lineage and audit across workspaces.',
      what: `**Unity Catalog (UC)** is Databricks' **governance** layer — one place to name data, control who can access it, and see how it's used.

The hierarchy:
- **Metastore**: the top container, **one per cloud region**, owned by your Databricks account and attached to workspaces.
- **Catalog**: first level of names. Often per environment or domain: \`iot_dev\`, \`iot_prod\`, \`real_estate\`.
- **Schema** (also called **database**): second level, e.g. \`bronze\`, \`silver\`, \`gold\`, or \`energy\`, \`occupancy\`.
- **Objects** inside a schema: **tables**, **views** (incl. materialized views), **volumes** (files), **functions** (SQL/Python UDFs), **models** (MLflow).

So every table has a **three-level name**: \`catalog.schema.table\`, e.g. \`iot_prod.silver.energy_readings\`.

Outside the hierarchy, UC also governs **storage credentials**, **external locations**, **connections** (for federation to other databases), **shares/recipients** (Delta Sharing) and service credentials.

#### Deeper version
- Before UC, each workspace had its own **Hive metastore** — separate tables and permissions per workspace. UC is **account-level**, so the same table and the same grants are visible in every workspace attached to the metastore. The old metastore appears as the \`hive_metastore\` catalog during migration.
- **Workspace-catalog binding** can restrict a catalog to specific workspaces (e.g. \`iot_prod\` only visible in the prod workspace).
- **Default catalog**: per workspace; \`USE CATALOG\` / \`USE SCHEMA\` set the current one so two-part names work.
- **Managed storage locations** can be set at metastore, catalog or schema level — managed tables in \`iot_prod\` can live in the prod storage account.
- **Lakehouse Federation**: register foreign catalogs (PostgreSQL, SQL Server, Snowflake, BigQuery...) through a **connection**, and query them read-only with UC governance — handy for Planon's SQL database if direct access is allowed.
- Built-in features: **lineage** (table and column), **audit logs** (system tables), **tags** and comments for discovery, **data classification**, **row filters / column masks**, **attribute-based access control (ABAC)** policies (newer — check current docs).
- Catalog design patterns for this job: environment catalogs (\`iot_dev\`, \`iot_test\`, \`iot_prod\`) with medallion schemas, or domain catalogs (\`energy\`, \`occupancy\`, \`maintenance\`) — choose one and keep it consistent.`,
      why: `IKEA has many teams, countries and data types (energy, occupancy, employee badge data). Without a central catalog, each workspace has different copies and permissions, nobody knows who accessed what, and GDPR audits are painful. UC gives one set of names, one permission model, lineage and audit for every workspace and compute type.`,
      analogy: `Unity Catalog is the **IKEA warehouse addressing system**: region warehouse (metastore) → aisle (catalog) → section (schema) → bin (table/volume). Every item has a full address, and a security desk (grants) decides who may enter each aisle, with CCTV (audit) and a record of where every product came from (lineage).`,
      code: [
        {
          title: 'Build the namespace for the building data platform',
          lang: 'sql',
          code: `CREATE CATALOG IF NOT EXISTS iot_prod
  MANAGED LOCATION 'abfss://managed@ikeaiotprod.dfs.core.windows.net/iot_prod'
  COMMENT 'Smart-building data platform - production';

CREATE SCHEMA IF NOT EXISTS iot_prod.bronze;
CREATE SCHEMA IF NOT EXISTS iot_prod.silver;
CREATE SCHEMA IF NOT EXISTS iot_prod.gold;

CREATE TABLE IF NOT EXISTS iot_prod.silver.energy_readings (
  site_id STRING, building_id STRING, meter_id STRING,
  kwh DOUBLE, ts TIMESTAMP
) COMMENT 'Cleaned 15-minute energy meter readings';

-- Three-level name works from any attached workspace
SELECT count(*) FROM iot_prod.silver.energy_readings;

-- Or set defaults and use short names
USE CATALOG iot_prod;
USE SCHEMA silver;
SELECT max(ts) FROM energy_readings;

SHOW CATALOGS;
SHOW SCHEMAS IN iot_prod;
SHOW TABLES IN iot_prod.silver;`,
        },
      ],
      output: `This creates a production catalog with its own managed storage location, three medallion schemas and one table. Queries can use the full \`iot_prod.silver.energy_readings\` name or the short name after \`USE\`. \`SHOW\` commands list what exists — but each user only sees objects they have at least \`BROWSE\` or usage rights on.`,
      questions: [
        {
          q: 'What is Unity Catalog?',
          a: 'Databricks\' account-level governance layer: a three-level namespace (catalog.schema.object) for tables, views, volumes, functions and models, with centralized permissions, lineage, audit, and data sharing across all workspaces in a region.',
        },
        {
          q: 'Explain the three-level namespace.',
          a: '`catalog.schema.table`. The metastore (one per region) contains catalogs; catalogs contain schemas; schemas contain tables, views, volumes, functions and models.',
        },
        {
          q: 'How is UC different from the Hive metastore?',
          a: 'The Hive metastore is per workspace with limited, workspace-local table ACLs. UC is account-level, shared across workspaces, adds fine-grained privileges, row filters/column masks, lineage, audit, volumes, external locations and Delta Sharing.',
        },
        {
          q: 'How would you organise catalogs?',
          a: 'Commonly one catalog per environment (dev/test/prod) with schemas per layer or domain, bound to the matching workspaces; or domain catalogs if teams own data products. The key is consistency and clear ownership.',
        },
      ],
      spoken: `"Unity Catalog is the governance layer for Databricks. At the top is a metastore, one per region, attached to workspaces. Inside it are catalogs, then schemas, then objects — tables, views, volumes, functions and models — so every object has a three-level name like iot_prod.silver.energy_readings. Because it's account-level, the same names and grants work in every workspace, and it adds lineage, audit logs, row filters and column masks. For this platform I'd use environment catalogs bound to their workspaces, with bronze, silver and gold schemas."`,
      mistakes: [
        'Creating one metastore per workspace — it\'s one per region per account.',
        'Forgetting that `USE CATALOG` privilege is needed on the catalog *and* `USE SCHEMA` on the schema before `SELECT` on a table works.',
        'Follow-up trap: "Can you join a UC table with a hive_metastore table?" Yes, during migration, in UC-enabled compute — but plan to migrate (e.g. with SYNC or UCX tooling).',
      ],
      takeaway: 'Unity Catalog = one account-level catalog.schema.object namespace with grants, lineage and audit for every workspace.',
      tags: ['unity catalog', 'governance', 'namespace', 'metastore'],
    },
    {
      id: 'managed-vs-external-tables',
      title: 'Managed vs External Tables (and Views)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Managed tables: Unity Catalog owns the storage and DROP deletes data. External tables: you give a LOCATION, DROP removes only metadata.',
      what: `Two ways a table relates to its files:

- **Managed table**: Unity Catalog decides where files go (inside the managed location of the metastore/catalog/schema) and **owns their lifecycle**. \`DROP TABLE\` deletes the data (after a short recovery window — \`UNDROP\` can bring it back for a limited time, check docs for the current period). Databricks can optimise them automatically (**predictive optimization**).
- **External table**: you specify \`LOCATION 'abfss://...'\` on an **external location**. UC manages permissions, but \`DROP TABLE\` removes only the definition — **files stay**. Other tools can write those files directly.

**Views**: a saved query, no data of its own. **Materialized views** store the precomputed result and refresh. **Temporary views** live only in your session.

#### Deeper version
- Databricks recommends **managed tables by default**: better performance features (predictive optimization, automatic liquid clustering, faster metadata), simpler governance, and no path collisions.
- Use **external** when: other non-Databricks systems must read/write the same path, data must stay in a specific pre-existing location, or during migration from Hive mounts.
- External tables in UC can be Delta, Parquet, CSV, JSON, etc. (non-Delta ones lose Delta features). Managed tables are Delta (and, more recently, managed **Iceberg** tables are supported — check current docs).
- \`DESCRIBE EXTENDED t\` or \`DESCRIBE DETAIL t\` show \`Type: MANAGED/EXTERNAL\` and the location.
- Converting: \`CREATE TABLE ... AS SELECT\` / \`DEEP CLONE\` into a managed table, or the newer \`ALTER TABLE ... SET MANAGED\` (check availability).
- **CLONE**: \`SHALLOW CLONE\` copies metadata and points at the source files (cheap test copies); \`DEEP CLONE\` copies the data too (backups, moving between catalogs).`,
      why: `Picking the wrong type causes real incidents: someone drops a "temporary" managed table and loses the only copy of historical meter data, or an external table's files keep costing money after it was "deleted". The choice also decides which optimisation features you get.`,
      analogy: `A **managed table** is a hotel room: the hotel owns the room; when you check out, they clear it. An **external table** is a storage unit you rent yourself: the hotel concierge keeps a key and a list of who may enter, but if you cancel with the concierge, your boxes stay in the unit.`,
      code: [
        {
          title: 'Managed vs external in SQL',
          lang: 'sql',
          code: `-- Managed: no LOCATION
CREATE TABLE iot_prod.silver.occupancy (
  building_id STRING, zone_id STRING, people INT, ts TIMESTAMP
) CLUSTER BY (building_id, ts);

-- External: data at a path in an external location (e.g. written by another system)
CREATE TABLE iot_prod.bronze.bms_export
USING DELTA
LOCATION 'abfss://bms@ikeaiotprod.dfs.core.windows.net/exports/delta/';

DESCRIBE EXTENDED iot_prod.bronze.bms_export;   -- Type: EXTERNAL, Location: abfss://...

DROP TABLE iot_prod.silver.occupancy;     -- data scheduled for deletion
UNDROP TABLE iot_prod.silver.occupancy;   -- recover within the retention window

DROP TABLE iot_prod.bronze.bms_export;    -- metadata gone, files still in the bucket

-- Cheap test copy for a dev experiment
CREATE TABLE iot_dev.silver.readings_test SHALLOW CLONE iot_prod.silver.readings;`,
        },
      ],
      output: `The managed occupancy table gets files under the catalog's managed location. The external table registers existing Delta files. After the drops: the managed table's data is marked for deletion but \`UNDROP\` restores it within the window; the external table's files remain untouched in ADLS. The shallow clone creates a dev table instantly by referencing prod files (writes to the clone create new files, prod is not changed).`,
      questions: [
        {
          q: 'Managed vs external table?',
          a: 'Managed: UC chooses storage and owns the lifecycle — DROP deletes data, and you get predictive optimization. External: you supply a LOCATION on an external location — DROP removes only metadata and files remain.',
        },
        {
          q: 'Which should be the default?',
          a: 'Managed, per Databricks recommendations, unless other systems must access the files directly or data must stay in a specific existing path.',
        },
        {
          q: 'Shallow vs deep clone?',
          a: 'Shallow clone copies only metadata and references source files — fast, cheap, good for tests, but depends on source files (VACUUM on source can break it). Deep clone copies data and metadata — independent copy for backup or migration.',
        },
      ],
      spoken: `"A managed table is one where Unity Catalog chooses the storage location and owns the data lifecycle, so dropping it deletes the data, though UNDROP gives a short recovery window. An external table points to a LOCATION I give inside an external location, so dropping it only removes the metadata. I default to managed tables because they get predictive optimization and simpler governance, and use external tables when another system must write the files directly, like a vendor export, or during migration."`,
      mistakes: [
        'Dropping a managed table assuming the files will stay.',
        'Pointing two external tables (or a table and a volume) at overlapping paths — UC blocks it, and it would be confusing anyway.',
        'Follow-up trap: "Does a shallow clone survive VACUUM on the source?" Not safely — if the source vacuums files the clone references, the clone breaks. Use deep clone for anything long-lived.',
      ],
      takeaway: 'Managed by default (UC owns files and optimises them); external only when files must live at a path other systems control.',
      tags: ['managed table', 'external table', 'clone', 'views'],
    },
    {
      id: 'schema-enforcement-evolution',
      title: 'Schema Enforcement, Schema Evolution & Constraints',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Delta rejects writes that do not match the table schema (enforcement); you opt in to adding columns with mergeSchema (evolution); CHECK and NOT NULL constraints guard values.',
      what: `**Schema** = the list of columns and their types.

- **Schema enforcement** (also "schema on write"): Delta checks every write. If the incoming data has an **extra column**, a **different type** that can't be safely cast, or a missing \`NOT NULL\` column, the write **fails** with an error like "A schema mismatch detected when writing to the Delta table". Nothing is written.
- **Schema evolution**: you deliberately allow the schema to change. The common case is **adding new columns**: use \`.option("mergeSchema", "true")\` on a write, or \`MERGE WITH SCHEMA EVOLUTION\` for merges. New columns are added at the end; old rows get \`NULL\`.
- **Overwrite schema**: \`mode("overwrite")\` + \`.option("overwriteSchema", "true")\` replaces the schema completely (e.g. changing a type). Rewrites the table.

#### Deeper version
- **Constraints**: \`NOT NULL\` and \`CHECK\` constraints are enforced on every write: \`ALTER TABLE t ADD CONSTRAINT valid_temp CHECK (metric <> 'temp_c' OR value BETWEEN -50 AND 100)\`. A violating batch fails entirely. (Primary/foreign keys exist in UC but are **informational only**, not enforced.)
- **Column mapping** (\`'delta.columnMapping.mode' = 'name'\`) lets you \`RENAME COLUMN\` and \`DROP COLUMN\` without rewriting files. It upgrades the table protocol.
- **Type widening** (newer table feature, \`'delta.enableTypeWidening' = 'true'\`) allows safe changes like INT → BIGINT or FLOAT → DOUBLE without a rewrite — check your runtime supports it.
- Session-level auto merge: \`spark.databricks.delta.schema.autoMerge.enabled = true\` turns on evolution for all writes in the session — convenient but risky.
- **Auto Loader** has its own schema evolution modes (\`addNewColumns\`, \`rescue\`, \`failOnNewColumns\`, \`none\`) and a \`_rescued_data\` column for values that don't fit.
- Generated columns: \`event_date DATE GENERATED ALWAYS AS (CAST(ts AS DATE))\`.
- Good pattern for IoT: **bronze is permissive** (store raw JSON/strings, rescue unknown fields), **silver is strict** (explicit schema, constraints, evolution only via reviewed code changes).`,
      why: `Sensor vendors change payloads without warning: a firmware update adds \`battery_pct\`, or sends \`value\` as a string. Without enforcement, bad types silently corrupt silver tables and dashboards. Without controlled evolution, every new field breaks the pipeline. You need both: strict by default, flexible on purpose.`,
      analogy: `Schema enforcement is a **bouncer with a guest list**: if your name or ID doesn't match, you don't get in. Schema evolution is the host **adding a new name to the list on purpose** before letting someone in. \`overwriteSchema\` is throwing away the list and writing a new one.`,
      code: [
        {
          title: 'Enforcement failure, then deliberate evolution',
          lang: 'python',
          code: `from pyspark.sql import Row
from datetime import datetime

# Table schema: site_id, building_id, device_id, metric, value, ts
new = spark.createDataFrame([
    Row(site_id="SE-ALM-001", building_id="B1", device_id="CO2-0007",
        metric="co2_ppm", value=612.0, ts=datetime(2026, 12, 1, 8, 0),
        battery_pct=87)                      # <- new field from a firmware update
])

try:
    new.write.mode("append").saveAsTable("iot_prod.silver.readings")
except Exception as e:
    print("Rejected:", type(e).__name__)     # AnalysisException: schema mismatch

# Reviewed decision: accept the new column
(new.write
    .mode("append")
    .option("mergeSchema", "true")
    .saveAsTable("iot_prod.silver.readings"))`,
        },
        {
          title: 'Constraints, column mapping, merge with evolution',
          lang: 'sql',
          code: `ALTER TABLE iot_prod.silver.readings ALTER COLUMN device_id SET NOT NULL;
ALTER TABLE iot_prod.silver.readings
  ADD CONSTRAINT plausible_temp CHECK (metric <> 'temp_c' OR value BETWEEN -50 AND 100);

-- Allow renames/drops without rewriting files
ALTER TABLE iot_prod.silver.readings SET TBLPROPERTIES ('delta.columnMapping.mode' = 'name');
ALTER TABLE iot_prod.silver.readings RENAME COLUMN battery_pct TO battery_percent;

-- MERGE that may bring new columns from the source
MERGE WITH SCHEMA EVOLUTION INTO iot_prod.silver.devices AS t
USING iot_prod.bronze.device_updates AS s
ON t.device_id = s.device_id
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;`,
        },
      ],
      output: `The first append prints \`Rejected: AnalysisException\` and writes nothing. With \`mergeSchema\`, the table gains a \`battery_pct\` column at the end; all earlier rows show \`NULL\` for it. After the constraints are added, any later write with a NULL \`device_id\` or a temperature of 999 fails the whole batch. Column mapping lets the rename happen instantly as a metadata change. The MERGE adds any new source columns to \`devices\` before updating/inserting.`,
      questions: [
        {
          q: 'What is schema enforcement in Delta?',
          a: 'Delta validates writes against the table schema and rejects mismatches (extra columns, incompatible types, NOT NULL/CHECK violations), so bad data never lands silently.',
        },
        {
          q: 'How do you add a new column coming from source data?',
          a: 'Write with `.option("mergeSchema","true")`, use `MERGE WITH SCHEMA EVOLUTION`, or run `ALTER TABLE ... ADD COLUMNS` first. For Auto Loader use `cloudFiles.schemaEvolutionMode = addNewColumns`.',
        },
        {
          q: 'mergeSchema vs overwriteSchema?',
          a: '`mergeSchema` adds new columns (and some safe type upcasts) to the existing schema on append/overwrite. `overwriteSchema` with overwrite mode replaces the schema entirely, e.g. to change a column type, rewriting the table.',
        },
        {
          q: 'Are primary keys enforced in Unity Catalog?',
          a: 'No — PRIMARY KEY and FOREIGN KEY constraints are informational (used by tools and the optimizer). NOT NULL and CHECK are enforced. Deduplicate with MERGE or window functions.',
        },
      ],
      spoken: `"Delta enforces the table schema on write, so if a sensor payload suddenly has an extra column or a string where we expect a double, the write fails instead of silently corrupting the table. When a change is intended — say a firmware update adds battery percentage — I allow it with mergeSchema or MERGE WITH SCHEMA EVOLUTION. I add NOT NULL and CHECK constraints for plausibility rules, and use column mapping for renames. My pattern is permissive bronze with rescued data, strict silver with explicit schemas."`,
      mistakes: [
        'Turning on session-wide `autoMerge` everywhere — a typo in a column name becomes a permanent new column.',
        'Using `overwriteSchema` on a big production table to "fix" a type without realising it rewrites everything and breaks downstream readers.',
        'Expecting PRIMARY KEY constraints to stop duplicates.',
        'Follow-up trap: "What happens to old rows when a column is added?" They return NULL for it; no files are rewritten.',
      ],
      takeaway: 'Strict by default (enforcement + constraints), flexible on purpose (mergeSchema / schema evolution / column mapping).',
      tags: ['schema', 'mergeSchema', 'constraints', 'column mapping', 'type widening'],
    },
    {
      id: 'time-travel-restore',
      title: 'Time Travel, DESCRIBE HISTORY & RESTORE',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Query any retained version with VERSION AS OF / TIMESTAMP AS OF, inspect changes with DESCRIBE HISTORY, and roll back with RESTORE — limited by log and file retention.',
      what: `Because the Delta log keeps every version, you can **read the table as it was**:

- \`SELECT * FROM t VERSION AS OF 12\` or \`t@v12\`
- \`SELECT * FROM t TIMESTAMP AS OF '2026-12-01 06:00:00'\`
- In Python: \`spark.read.option("versionAsOf", 12).table("t")\`

\`DESCRIBE HISTORY t\` lists versions with timestamp, user, operation (WRITE, MERGE, UPDATE, DELETE, OPTIMIZE...), parameters and metrics (rows inserted/updated/deleted).

\`RESTORE TABLE t TO VERSION AS OF 12\` rolls the table back. It doesn't erase history — it creates a **new version** whose content equals version 12.

#### Deeper version
Two retention settings limit how far back you can go:
- \`delta.logRetentionDuration\` (default **30 days**): how long log entries are kept.
- \`delta.deletedFileRetentionDuration\` (default **7 days**): how long removed data files are protected from **VACUUM**. After VACUUM deletes them, older versions that need those files can't be read.

So by default, time travel is only **reliable for about 7 days** if you VACUUM regularly. Increasing retention costs storage.

Uses:
- **Debugging**: compare today vs yesterday (\`EXCEPT\` between versions).
- **Rollback** after a bad deploy.
- **Reproducible ML**: train on a fixed version.
- **Audit** of who changed what (with UC audit logs).

Not a backup: if the storage account or table is deleted, versions go with it. For disaster recovery use **DEEP CLONE** to another region/account or storage-level replication. RESTORE also can't bring back data files already vacuumed.`,
      why: `A bad deploy at 02:00 doubles every energy reading; dashboards and invoices are wrong by 07:00. With time travel you find the bad version in DESCRIBE HISTORY, RESTORE in seconds, fix the code and re-run — no backup restore ticket.`,
      analogy: `It's **Google Docs version history** for a table: see who changed what, read an old version, and click "restore this version" (which itself becomes a new entry in history). But the old drafts are shredded after the retention period.`,
      code: [
        {
          title: 'Find and undo a bad pipeline run',
          lang: 'sql',
          code: `DESCRIBE HISTORY iot_prod.gold.daily_energy LIMIT 5;
-- version | timestamp           | operation | userName          | operationMetrics
-- 42      | 2026-12-02 02:05:11 | MERGE     | sp-energy-pipeline| numTargetRowsUpdated: 18400
-- 41      | 2026-12-01 02:04:55 | MERGE     | sp-energy-pipeline| numTargetRowsUpdated: 512

-- Compare totals before and after
SELECT 'v41' AS v, sum(kwh) FROM iot_prod.gold.daily_energy VERSION AS OF 41
UNION ALL
SELECT 'v42', sum(kwh) FROM iot_prod.gold.daily_energy VERSION AS OF 42;

-- Which rows changed?
SELECT * FROM iot_prod.gold.daily_energy VERSION AS OF 42
EXCEPT
SELECT * FROM iot_prod.gold.daily_energy VERSION AS OF 41;

-- Roll back (creates version 43 = content of 41)
RESTORE TABLE iot_prod.gold.daily_energy TO VERSION AS OF 41;`,
        },
        {
          title: 'Retention settings',
          lang: 'sql',
          code: `ALTER TABLE iot_prod.gold.daily_energy SET TBLPROPERTIES (
  'delta.logRetentionDuration' = 'interval 30 days',
  'delta.deletedFileRetentionDuration' = 'interval 14 days'   -- keep 2 weeks of time travel
);`,
        },
      ],
      output: `History shows version 42 updated 18,400 rows instead of the usual ~500 — suspicious. The sums show v42 is roughly double v41, and the EXCEPT lists the changed rows. \`RESTORE\` creates version 43 with exactly v41's files; the restore output reports how many files were removed and re-added. The second block keeps deleted files for 14 days so you can time travel two weeks back even with weekly VACUUM.`,
      questions: [
        {
          q: 'How does time travel work?',
          a: 'Each Delta version is a list of data files in the transaction log. Reading an old version replays the log up to that version and reads those files, as long as they haven\'t been vacuumed and the log entries are retained.',
        },
        {
          q: 'How far back can you time travel?',
          a: 'Limited by `delta.logRetentionDuration` (default 30 days) and VACUUM with `delta.deletedFileRetentionDuration` (default 7 days). In practice about 7 days unless you raise retention.',
        },
        {
          q: 'Does RESTORE delete history?',
          a: 'No. It adds a new version whose state equals the target version. You can even restore "forward" again.',
        },
        {
          q: 'Is time travel a backup?',
          a: 'No — it lives in the same storage and is limited by retention. Use deep clones to another location/region or storage replication for DR.',
        },
      ],
      spoken: `"Delta keeps every version in the transaction log, so I can query VERSION AS OF or TIMESTAMP AS OF, and DESCRIBE HISTORY shows who ran which operation with row metrics. If a bad run corrupts a gold table, I find the last good version, compare with EXCEPT, and RESTORE — which creates a new version, so nothing is lost. The limit is retention: logs default to 30 days and VACUUM removes old files after 7 days, so time travel isn't a backup; for DR I'd use deep clones to another region."`,
      mistakes: [
        'Believing you can time travel 30 days back by default — VACUUM after 7 days removes the files.',
        'Running `VACUUM ... RETAIN 0 HOURS` to save storage and destroying all rollback ability (and breaking running readers).',
        'Follow-up trap: "After a GDPR delete, is the person\'s data gone?" Not until older versions are vacuumed — time travel still shows it.',
      ],
      takeaway: 'Time travel and RESTORE are a fast undo button, bounded by retention and VACUUM — not a backup.',
      tags: ['time travel', 'restore', 'history', 'retention'],
    },
    {
      id: 'merge-upsert-scd2',
      title: 'MERGE INTO: Upserts, Deduplication and SCD Type 2',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'MERGE matches source rows to target rows on a key and updates, inserts or deletes in one atomic operation; it powers upserts, late-data fixes, CDC and SCD Type 2 history.',
      what: `**Upsert** = "update if it exists, insert if it doesn't" (like MongoDB's \`updateOne(..., { upsert: true })\`, but for millions of rows at once).

\`MERGE INTO target USING source ON <match condition>\` then:
- \`WHEN MATCHED [AND cond] THEN UPDATE SET ...\` / \`DELETE\`
- \`WHEN NOT MATCHED [AND cond] THEN INSERT ...\` (row in source, not in target)
- \`WHEN NOT MATCHED BY SOURCE [AND cond] THEN DELETE / UPDATE\` (row in target, not in source)

\`UPDATE SET *\` and \`INSERT *\` copy all columns by name.

**SCD Type 2** (Slowly Changing Dimension type 2): keep **history** of an attribute instead of overwriting. E.g. a sensor moves from building B1 to B2: close the old row (\`end_ts\`, \`is_current = false\`) and insert a new current row. Then a reading at any time can be joined to *where the device was then*.

#### Deeper version
- **Duplicate source keys** fail: if two source rows match the same target row, MERGE raises an error ("multiple source rows matched..."). Deduplicate the source first (e.g. \`row_number()\` by key ordered by latest timestamp).
- **Performance**: MERGE reads the target files that might match. Add filters on clustering/partition columns to the \`ON\` clause (e.g. \`AND t.event_date >= '2026-11-25'\`) so Delta prunes files. Liquid clustering on the key helps. Deletion vectors make it cheaper. Photon speeds it up.
- **Idempotency**: a MERGE keyed on a natural key (device_id + metric + ts) can be re-run safely — important when a job is retried.
- **Streaming upserts**: use \`foreachBatch\` in Structured Streaming and run a MERGE per micro-batch.
- **SCD2 in pure SQL** uses the "staged updates" trick: union the changed rows twice — once with a NULL merge key (forces INSERT of the new version) and once with the real key (to close the old version).
- In **Lakeflow Declarative Pipelines**, \`AUTO CDC\` (formerly \`APPLY CHANGES INTO\`) does SCD1/SCD2 and out-of-order handling for you — check current syntax.
- Metrics in \`DESCRIBE HISTORY\`: \`numTargetRowsInserted/Updated/Deleted\`, \`numSourceRows\` — great for sanity checks.`,
      why: `Building data is full of upserts: the device registry from Planon changes, late meter readings must replace estimated ones, and asset locations change over time (SCD2) so historical energy per floor stays correct. MERGE does it atomically and idempotently in one statement.`,
      analogy: `MERGE is a **school register update**: take today's list (source), match each child to the register (target) by ID. Known children: update their details. New children: add a line. Children who left (not in source): cross them out. SCD2 is keeping the old line struck through with a "left on" date instead of erasing it, then writing a new line.`,
      code: [
        {
          title: 'Upsert late/corrected readings (idempotent)',
          lang: 'sql',
          code: `MERGE INTO iot_prod.silver.readings AS t
USING (
  -- dedupe the batch: keep the latest-ingested row per natural key
  SELECT * FROM (
    SELECT *, row_number() OVER (
      PARTITION BY device_id, metric, ts ORDER BY ingested_at DESC) AS rn
    FROM iot_prod.bronze.readings_batch
  ) WHERE rn = 1
) AS s
ON  t.device_id = s.device_id
AND t.metric = s.metric
AND t.ts = s.ts
AND t.ts >= current_date() - INTERVAL 7 DAYS        -- prune: late data is at most 7 days old
WHEN MATCHED AND s.value <> t.value THEN
  UPDATE SET t.value = s.value, t.quality = s.quality, t.ingested_at = s.ingested_at
WHEN NOT MATCHED THEN
  INSERT (site_id, building_id, device_id, metric, value, quality, ts, ingested_at)
  VALUES (s.site_id, s.building_id, s.device_id, s.metric, s.value, s.quality, s.ts, s.ingested_at);`,
        },
        {
          title: 'SCD Type 2: track which building/floor a device is in',
          lang: 'sql',
          code: `-- dim_device: device_id, building_id, floor, start_ts, end_ts, is_current
-- device_updates: device_id, building_id, floor, effective_ts  (one row per device)

MERGE INTO iot_prod.silver.dim_device AS t
USING (
  -- 1) rows keyed normally: used to CLOSE the current version
  SELECT u.device_id AS merge_key, u.* FROM iot_prod.bronze.device_updates u
  UNION ALL
  -- 2) changed devices again with NULL key: never match -> INSERT new version
  SELECT NULL AS merge_key, u.*
  FROM iot_prod.bronze.device_updates u
  JOIN iot_prod.silver.dim_device d
    ON d.device_id = u.device_id AND d.is_current
  WHERE NOT (d.building_id <=> u.building_id AND d.floor <=> u.floor)
) AS s
ON t.device_id = s.merge_key
WHEN MATCHED AND t.is_current
             AND NOT (t.building_id <=> s.building_id AND t.floor <=> s.floor) THEN
  UPDATE SET is_current = false, end_ts = s.effective_ts
WHEN NOT MATCHED THEN
  INSERT (device_id, building_id, floor, start_ts, end_ts, is_current)
  VALUES (s.device_id, s.building_id, s.floor, s.effective_ts, NULL, true);`,
        },
      ],
      output: `**Upsert:** a reading already present with the same value is left alone (no rewrite); a changed value is updated; a new reading is inserted. Re-running the same batch changes nothing — idempotent.

**SCD2:** say \`CO2-0007\` moves from B1/floor 2 to B2/floor 0 on 2026-12-05. The keyed copy matches the current row and closes it (\`end_ts = 2026-12-05\`, \`is_current = false\`). The NULL-key copy can't match anything, so it inserts a new current row (B2, floor 0, \`start_ts = 2026-12-05\`). A brand-new device matches nothing in part 1 and is inserted once; part 2 doesn't include it because it has no current row yet. Unchanged devices match but fail the "changed" condition, so nothing happens.`,
      questions: [
        {
          q: 'What does MERGE INTO do?',
          a: 'It joins a source to a target on a condition and, in one atomic transaction, updates/deletes matched rows, inserts unmatched source rows, and optionally deletes/updates target rows not in the source.',
        },
        {
          q: 'What error do you get with duplicate keys in the source?',
          a: 'A MERGE error saying multiple source rows matched the same target row. Deduplicate the source (row_number over the key, keep latest) before merging.',
        },
        {
          q: 'How do you make MERGE faster?',
          a: 'Prune the target with extra conditions on clustering/partition columns, cluster the target on the join key (liquid clustering), keep files compacted, enable deletion vectors and Photon, and only update when values actually changed.',
        },
        {
          q: 'How do you implement SCD Type 2 on Delta?',
          a: 'MERGE with a staged source: changed rows appear once with the real key (to close the current row by setting end date/is_current=false) and once with a NULL key (to insert the new current version). Or use AUTO CDC ... STORED AS SCD TYPE 2 in Lakeflow Declarative Pipelines.',
        },
      ],
      spoken: `"MERGE INTO is Delta's upsert: I match a source to the target on a key, update matched rows, insert new ones, and can delete target rows missing from the source, all in one atomic commit. For sensor data I first dedupe the batch with row_number so there's one row per device, metric and timestamp, and add a date filter in the ON clause so Delta prunes files. That makes reruns idempotent. For history like which building a device was in, I do SCD Type 2 with the staged-union trick, or AUTO CDC in Lakeflow Declarative Pipelines."`,
      mistakes: [
        'Not deduplicating the source and hitting the "multiple source rows matched" error in production.',
        'MERGE with only `ON t.id = s.id` on a 5 TB table — it scans everything. Add pruning predicates.',
        'Using `UPDATE SET *` when the source has fewer/different columns — it fails or nulls columns unexpectedly.',
        'Follow-up trap: "Is MERGE idempotent?" Only if the logic is: keyed matching and deterministic updates. Appending with INSERT INTO is not.',
      ],
      takeaway: 'MERGE = atomic upsert; dedupe the source, prune the target, and use the staged-union trick (or AUTO CDC) for SCD2.',
      tags: ['merge', 'upsert', 'scd2', 'cdc', 'idempotency'],
    },
    {
      id: 'delete-update-gdpr',
      title: 'DELETE, UPDATE and GDPR Erasure on Delta',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'DELETE/UPDATE create new versions; to truly erase personal data you must also purge deletion vectors (REORG) and VACUUM old files, and handle copies like CDF, clones and downstream tables.',
      what: `\`DELETE FROM t WHERE ...\` and \`UPDATE t SET ... WHERE ...\` work like in PostgreSQL. Delta rewrites the affected files (or marks rows with **deletion vectors**) and commits a new version.

**GDPR** (the EU's General Data Protection Regulation) gives people the **right to erasure** ("right to be forgotten"). In buildings, personal data can appear in badge-access logs, desk-booking data, Wi-Fi-based occupancy, Planon service requests (names, emails), or camera-derived counts.

The trap: after \`DELETE\`, the data is **still in older versions** (time travel) and in **old Parquet files** until VACUUM. So true erasure is a process:
1. \`DELETE\` the rows (in every table that holds them).
2. If deletion vectors are on: \`REORG TABLE t APPLY (PURGE)\` to rewrite files so the rows are physically gone.
3. \`VACUUM t\` after the retention period to delete the old files.
4. Handle other copies: change data feed files, clones, exports, downstream gold tables, ML training sets.

#### Deeper version
- **Design to make erasure easy**:
  - **Minimise**: most building analytics don't need identities — aggregate occupancy to zone level, drop MAC addresses at ingestion.
  - **Pseudonymise**: replace a person ID with a random token; keep the token↔person mapping in one small, locked table. Erasure = delete the mapping row ("crypto-shredding" style) and the rest becomes anonymous.
  - Keep personal data in a few well-known tables, tagged (UC tags like \`pii = true\`), with column masks.
- Cluster personal tables by the subject key (e.g. \`person_id\`) so deletes touch few files.
- Set \`delta.deletedFileRetentionDuration\` to fit your legal deadline (GDPR typically "without undue delay", usually one month) — e.g. erasure job weekly + 7-day retention + VACUUM.
- Log erasure requests in an audit table (request id, subject token, tables processed, timestamp) — not the personal data itself.
- **Streaming** readers of a table where rows get deleted need \`skipChangeCommits\` (or read the change feed), otherwise the stream fails on non-append commits.`,
      why: `IKEA operates in the EU; GDPR fines are large and Ingka takes privacy seriously. Interviewers check whether you know DELETE alone is not erasure in a versioned lakehouse.`,
      analogy: `Deleting a row in Delta is like **crossing out a line in a notebook**: it's hidden from today's page, but the old photocopies (versions) still show it. For erasure you must also **shred the photocopies** (REORG PURGE + VACUUM) and recall copies you gave to others (downstream tables, clones).`,
      code: [
        {
          title: 'Erasure job for one data subject',
          lang: 'sql',
          code: `-- 1) Delete from every table holding the subject (driven by a PII registry table)
DELETE FROM iot_prod.silver.desk_bookings WHERE person_token = 'tok_8f2c91';
DELETE FROM iot_prod.silver.badge_events  WHERE person_token = 'tok_8f2c91';
DELETE FROM iot_prod.restricted.person_map WHERE person_token = 'tok_8f2c91';  -- crypto-shredding key

-- 2) Physically rewrite files if deletion vectors are enabled
REORG TABLE iot_prod.silver.desk_bookings APPLY (PURGE);
REORG TABLE iot_prod.silver.badge_events  APPLY (PURGE);

-- 3) Remove old files once they are outside the retention window (default 7 days)
VACUUM iot_prod.silver.desk_bookings;
VACUUM iot_prod.silver.badge_events;

-- 4) Record the request (no personal data)
INSERT INTO iot_prod.audit.erasure_log VALUES ('REQ-2026-1187', 'tok_8f2c91', current_timestamp(), 'done');`,
        },
        {
          title: 'Pseudonymise at ingestion (Python)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

badge = spark.table("iot_prod.bronze.badge_events_raw")
person_map = spark.table("iot_prod.restricted.person_map")   # employee_id -> person_token

silver = (badge
    .join(person_map, "employee_id", "left")
    .drop("employee_id", "employee_name", "email")             # identities never reach silver
    .withColumn("event_date", F.to_date("ts")))

silver.write.mode("append").saveAsTable("iot_prod.silver.badge_events")`,
        },
      ],
      output: `After step 1 the rows disappear from current queries, but \`VERSION AS OF\` an earlier version still shows them. Step 2 rewrites the affected files without those rows, so no live file contains them. Step 3 deletes files that were removed more than 7 days ago — after that, old versions referencing them can't be read and the data is physically gone. Because silver only ever stored tokens, deleting the mapping row alone already makes any leftovers anonymous.`,
      questions: [
        {
          q: 'Does DELETE in Delta remove data physically?',
          a: 'No. It creates a new version without the rows; the old files (or rows hidden via deletion vectors) remain for time travel until REORG ... APPLY (PURGE) and VACUUM remove them after the retention period.',
        },
        {
          q: 'How would you implement GDPR right-to-erasure in a lakehouse?',
          a: 'Minimise and pseudonymise personal data, keep a registry of tables with PII, run a scheduled erasure job that deletes by subject key across those tables, purges deletion vectors, vacuums within the legal deadline, handles CDF/clones/downstream copies, and logs each request.',
        },
        {
          q: 'What happens to a stream reading a table where you ran DELETE?',
          a: 'A Delta streaming source expects appends; a delete/update commit makes it fail unless you set `skipChangeCommits` (ignore those commits) or consume the change data feed instead.',
        },
      ],
      spoken: `"DELETE and UPDATE in Delta just create new table versions, so for GDPR erasure DELETE alone isn't enough — the data is still in old versions. My process is: delete by subject key in every table from a PII registry, run REORG APPLY PURGE if deletion vectors are on, then VACUUM once files are outside retention, and also handle change data feed, clones and downstream copies. Better still, I'd design for it: drop identities at ingestion and use pseudonymous tokens with one locked mapping table, so deleting the mapping anonymises everything."`,
      mistakes: [
        'Saying "I run DELETE and the person is erased" — ignores time travel and old files.',
        'Setting retention to 0 hours to erase instantly — it breaks concurrent readers and streams; plan the timeline instead.',
        'Forgetting copies: CDF, shallow/deep clones, exported CSVs, ML feature tables.',
        'Follow-up trap: "Is sensor data personal data?" Usually not, but occupancy at desk level linked to a booking or a badge can be. Aggregate early.',
      ],
      takeaway: 'Erasure = DELETE + REORG PURGE + VACUUM + every copy; design with minimisation and pseudonymisation so it is easy.',
      tags: ['gdpr', 'delete', 'privacy', 'pii', 'vacuum', 'deletion vectors'],
    },
    {
      id: 'optimize-zorder-liquid-clustering',
      title: 'File Layout: OPTIMIZE, Z-ORDER, Liquid Clustering & Partitioning',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'OPTIMIZE compacts small files; Z-ORDER and liquid clustering co-locate related rows so queries skip files; liquid clustering is the modern default, partitioning only for very large tables.',
      what: `Queries are fast when Spark can **skip** files. Delta stores **min/max statistics** per column per file. If a query asks for \`building_id = 'B7'\` and a file's min/max for building_id is \`A1..A9\`, that file is skipped. This only works if similar rows are **stored together**.

Tools:
- **OPTIMIZE**: compacts many **small files** into fewer large ones (target ~1 GB). Streaming and frequent appends create thousands of tiny files; too many small files = slow reads.
- **Z-ORDER** (\`OPTIMIZE t ZORDER BY (device_id)\`): the older technique to sort data across files by one or more columns so stats are tight. It's **not incremental** — it rewrites data each time.
- **Liquid clustering** (\`CLUSTER BY (cols)\`): the newer, recommended approach. You declare clustering keys on the table; \`OPTIMIZE\` clusters data **incrementally** (only new/unclustered data), and you can **change keys** later without rewriting the table. \`CLUSTER BY AUTO\` lets Databricks pick keys from your query patterns (needs predictive optimization; check availability).
- **Partitioning** (\`PARTITIONED BY (event_date)\`): splits data into folders by column value. Old-school; good only for **very large** tables with a low-cardinality column.

#### Deeper version
**Guidance (Databricks docs):**
- Use **liquid clustering** for new tables. It can't be combined with partitioning or ZORDER on the same table.
- Choose up to **4** clustering keys — the columns you filter/join on most (e.g. \`building_id, ts\`, or \`device_id, ts\`). High cardinality is fine for clustering.
- **Don't partition tables under ~1 TB**; if you partition, each partition should hold at least ~1 GB. Never partition by a high-cardinality column like \`device_id\` or by timestamp — you get millions of tiny folders.
- **Predictive optimization** (UC managed tables) runs OPTIMIZE, VACUUM and ANALYZE automatically when worthwhile — often enabled by default on newer accounts; check your account.
- **Optimized writes** and **auto compaction** (\`delta.autoOptimize.optimizeWrite\`, \`delta.autoOptimize.autoCompact\`) reduce small files at write time.
- Stats are collected on the first **32 columns** by default (\`delta.dataSkippingNumIndexedCols\`) — put filter columns early or set \`delta.dataSkippingStatsColumns\`.
- Check the effect: \`DESCRIBE DETAIL t\` (numFiles, sizeInBytes), query profile "files pruned", \`EXPLAIN\`.
- For time-series sensor tables a typical choice: \`CLUSTER BY (building_id, ts)\` for dashboards by site, or \`(device_id, ts)\` for per-device analytics.`,
      why: `A sensor table with a year of minute data is billions of rows. A dashboard asking "energy for building B7 last week" should read a few files, not the whole table. File layout is the #1 lever for Delta query speed and cost.`,
      analogy: `Files are **boxes in a warehouse** with a label showing the range of items inside. Small-file problem: 100,000 shoeboxes instead of 100 pallets — finding anything is slow (OPTIMIZE packs them into pallets). Clustering puts all items for building B7 in neighbouring pallets so the labels let you skip the rest. Partitioning builds **separate rooms** per value — great for a few big categories, terrible if you build a room per item.`,
      code: [
        {
          title: 'Liquid clustering for a sensor table',
          lang: 'sql',
          code: `CREATE TABLE iot_prod.silver.readings (
  site_id STRING, building_id STRING, device_id STRING,
  metric STRING, value DOUBLE, ts TIMESTAMP
) CLUSTER BY (building_id, ts);

-- Incrementally cluster new data (scheduled job, or let predictive optimization do it)
OPTIMIZE iot_prod.silver.readings;

-- Query patterns changed? Change keys without a rewrite; new data uses the new keys
ALTER TABLE iot_prod.silver.readings CLUSTER BY (device_id, ts);
OPTIMIZE iot_prod.silver.readings FULL;   -- optional: recluster everything now

-- Or let Databricks choose (UC managed tables + predictive optimization)
ALTER TABLE iot_prod.silver.readings CLUSTER BY AUTO;

DESCRIBE DETAIL iot_prod.silver.readings;  -- numFiles, sizeInBytes, clusteringColumns`,
        },
        {
          title: 'Older style you will meet in existing code',
          lang: 'sql',
          code: `-- Partitioned by date + Z-ORDER inside each partition
CREATE TABLE legacy.readings (...)
PARTITIONED BY (event_date);

OPTIMIZE legacy.readings
WHERE event_date >= current_date() - INTERVAL 1 DAY   -- only recent partitions
ZORDER BY (device_id);`,
        },
      ],
      output: `After \`OPTIMIZE\`, \`DESCRIBE DETAIL\` shows far fewer, larger files. A query like \`WHERE building_id = 'B7' AND ts >= '2026-12-01'\` now prunes most files — the query profile might show "files read: 12 of 3,400". Changing clustering keys is a metadata change; \`OPTIMIZE FULL\` rewrites existing data with the new keys if you need the benefit immediately. The legacy example compacts and Z-orders only yesterday's partition to keep the job cheap.`,
      questions: [
        {
          q: 'What does OPTIMIZE do?',
          a: 'Rewrites many small files into fewer, larger files (bin-packing, ~1 GB target), and when clustering/ZORDER is set, co-locates rows by those keys. It commits a new version; old files stay until VACUUM.',
        },
        {
          q: 'Z-ORDER vs liquid clustering?',
          a: 'Z-ORDER is a one-off multi-column sort applied during OPTIMIZE that rewrites data and isn\'t incremental; keys aren\'t stored on the table. Liquid clustering declares keys on the table, clusters incrementally, allows changing keys without rewrites, handles high-cardinality columns, and is the recommended default for new tables.',
        },
        {
          q: 'When should you partition a Delta table?',
          a: 'Rarely: only for very large tables (roughly > 1 TB) with a low-cardinality column used in almost every filter or for lifecycle management, with partitions of at least ~1 GB. Otherwise use liquid clustering.',
        },
        {
          q: 'What causes the small-file problem and how do you fix it?',
          a: 'Frequent small appends (streaming micro-batches, many parallel writers), over-partitioning. Fix with optimized writes/auto compaction, scheduled OPTIMIZE or predictive optimization, fewer partitions, and larger trigger intervals.',
        },
      ],
      spoken: `"Delta queries are fast when files can be skipped using min/max stats, which needs well-sized, well-clustered files. OPTIMIZE compacts small files — a common issue with streaming sensor data. For layout I use liquid clustering on new tables, for example CLUSTER BY building_id and ts, because it's incremental and keys can change without rewriting. Z-ORDER is the older approach you see in existing code. I only partition tables over about a terabyte on a low-cardinality column, and for managed tables I let predictive optimization run OPTIMIZE and VACUUM."`,
      mistakes: [
        'Partitioning by `device_id` or by timestamp — millions of tiny partitions, terrible performance.',
        'Running OPTIMIZE ZORDER on the full table every hour — expensive full rewrites.',
        'Trying to combine liquid clustering with PARTITIONED BY or ZORDER on one table — not allowed.',
        'Follow-up trap: "Does OPTIMIZE free storage?" No — it adds new files; the old ones are removed only by VACUUM later.',
      ],
      takeaway: 'Compact small files and cluster on your filter columns — liquid clustering by default, partitioning only for huge tables.',
      tags: ['optimize', 'z-order', 'liquid clustering', 'partitioning', 'small files', 'data skipping'],
    },
    {
      id: 'vacuum-deletion-vectors',
      title: 'VACUUM, Retention and Deletion Vectors',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'VACUUM deletes data files no longer referenced by recent versions (default older than 7 days); deletion vectors mark deleted rows instead of rewriting files, making DELETE/UPDATE/MERGE cheaper.',
      what: `**VACUUM**: every UPDATE, DELETE, MERGE and OPTIMIZE leaves old files behind (for time travel). They cost storage forever unless removed. \`VACUUM t\` deletes data files that:
- are **not referenced** by the current version, **and**
- were removed **longer ago than the retention threshold** (default **7 days**, from \`delta.deletedFileRetentionDuration\`).

VACUUM does **not** touch \`_delta_log\` — log cleanup happens automatically at checkpoints.

**Deletion vectors (DVs)**: normally deleting one row means rewriting the whole Parquet file (copy-on-write). With DVs, Delta writes a small side file that says "rows 17 and 42 in file X are deleted" (merge-on-read). Reads skip those rows. Later, OPTIMIZE or REORG rewrites the files and drops them for real.

#### Deeper version
- \`VACUUM t DRY RUN\` lists files it would delete. \`VACUUM t RETAIN 240 HOURS\` uses a custom threshold.
- Going **below 7 days** requires disabling a safety check (\`spark.databricks.delta.retentionDurationCheck.enabled = false\`). Danger: long-running queries or **streams** still reading older versions will fail, and time travel is lost.
- Newer runtimes have \`VACUUM ... LITE\` that uses the log instead of listing all files (faster) — check docs.
- **Predictive optimization** runs VACUUM automatically on UC managed tables.
- **Deletion vectors**: enabled via \`'delta.enableDeletionVectors' = true\`; on Databricks they're enabled by default for new tables in recent runtimes/workspace settings (check your workspace). They speed up DELETE, UPDATE and MERGE a lot and enable **row-level concurrency**. Older/third-party readers must support the DV table feature.
- For GDPR: \`REORG TABLE t APPLY (PURGE)\` rewrites files with DVs so deleted rows physically disappear, then VACUUM removes the old files.
- Storage cost tip: check \`DESCRIBE DETAIL\` size vs actual bucket size — a big gap often means VACUUM never runs.`,
      why: `Without VACUUM, a busy MERGE table can store 10–50× its live size in old files — a real cloud bill problem. Without DVs, a small daily correction of a few readings rewrites gigabytes. Both are standard maintenance questions.`,
      analogy: `VACUUM is **taking out the recycling** — but only bags older than a week, in case someone needs to dig something back out. Deletion vectors are **sticky notes saying "ignore line 17"** instead of retyping the whole page; at some point you retype the page cleanly (OPTIMIZE/REORG).`,
      code: [
        {
          title: 'Weekly maintenance',
          lang: 'sql',
          code: `-- See what would be deleted
VACUUM iot_prod.silver.readings DRY RUN;

-- Delete unreferenced files older than the default 7 days
VACUUM iot_prod.silver.readings;

-- Keep 30 days of time travel for a critical gold table
ALTER TABLE iot_prod.gold.monthly_energy_report
SET TBLPROPERTIES ('delta.deletedFileRetentionDuration' = 'interval 30 days');
VACUUM iot_prod.gold.monthly_energy_report;   -- respects the 30-day setting

-- Deletion vectors
ALTER TABLE iot_prod.silver.readings SET TBLPROPERTIES ('delta.enableDeletionVectors' = true);
DELETE FROM iot_prod.silver.readings WHERE device_id = 'TEMP-0042' AND ts < '2026-11-01';
-- -> writes small DV files, no full file rewrites

REORG TABLE iot_prod.silver.readings APPLY (PURGE);  -- materialise the deletes when needed`,
        },
      ],
      output: `\`DRY RUN\` prints the list of file paths that are unreferenced and older than 7 days. The real VACUUM deletes them and reports how many — storage drops, and time travel older than 7 days stops working. The gold table keeps 30 days. With DVs on, the DELETE finishes quickly by writing deletion-vector files; \`DESCRIBE HISTORY\` shows \`numDeletionVectorsAdded\`. REORG later rewrites affected files to remove the rows physically.`,
      questions: [
        {
          q: 'What does VACUUM do?',
          a: 'Deletes data files not referenced by the table\'s current state and removed longer ago than the retention threshold (default 7 days). It reduces storage but limits time travel. It does not delete log files.',
        },
        {
          q: 'Why is vacuuming with 0 hours retention dangerous?',
          a: 'Concurrent readers, long queries and streaming jobs may still need those files and will fail; time travel and RESTORE to earlier versions are lost. Databricks blocks it unless you disable the safety check.',
        },
        {
          q: 'What are deletion vectors?',
          a: 'A Delta feature that records deleted/updated row positions in small side files instead of rewriting whole Parquet files (merge-on-read). It makes DELETE/UPDATE/MERGE much faster; files are rewritten later by OPTIMIZE or REORG PURGE.',
        },
      ],
      spoken: `"VACUUM removes data files that are no longer referenced by the table and are older than the retention period — seven days by default — so it saves storage at the cost of time travel range. I never go below seven days because running streams and queries may still need those files. Deletion vectors avoid rewriting whole files on DELETE, UPDATE or MERGE by recording deleted row positions; the rows are physically removed later by OPTIMIZE or REORG PURGE, which matters for GDPR. On managed tables I let predictive optimization schedule VACUUM."`,
      mistakes: [
        'Never running VACUUM on high-churn tables — storage grows silently.',
        'Thinking VACUUM compacts files — that\'s OPTIMIZE. VACUUM only deletes.',
        'Enabling deletion vectors on a table read by an external engine that doesn\'t support them.',
        'Follow-up trap: "Does VACUUM delete the transaction log?" No — log entries expire by `logRetentionDuration` at checkpoint time.',
      ],
      takeaway: 'OPTIMIZE packs, VACUUM deletes old files after retention, deletion vectors make row changes cheap.',
      tags: ['vacuum', 'retention', 'deletion vectors', 'maintenance', 'reorg'],
    },
    {
      id: 'change-data-feed',
      title: 'Change Data Feed (CDF)',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'With CDF enabled, Delta records row-level inserts, updates (before/after) and deletes per version, so downstream tables can process only what changed.',
      what: `Normally a Delta table only tells you its current state (and old versions). **Change Data Feed (CDF)** additionally records **which rows changed** in each version:

- \`_change_type\`: \`insert\`, \`update_preimage\` (the row before), \`update_postimage\` (the row after), \`delete\`
- \`_commit_version\` and \`_commit_timestamp\`

You turn it on per table: \`ALTER TABLE t SET TBLPROPERTIES (delta.enableChangeDataFeed = true)\`. Then read changes with the SQL function \`table_changes('t', startVersion [, endVersion])\` or in Spark with \`.option("readChangeFeed", "true")\`.

**CDC** (Change Data Capture) is the general idea of capturing changes from a source system; CDF is Delta's built-in CDC output.

#### Deeper version
- Only changes **after** enabling CDF are recorded. Insert-only appends are read from data files directly; updates/deletes write extra files under \`_change_data/\`, which VACUUM cleans with the normal retention.
- Typical uses:
  - **Incremental silver → gold**: recompute only affected buildings/days instead of the whole gold table.
  - **Propagate deletes** (GDPR) to downstream tables.
  - **Feed external systems**: push changed device records to Planon or a digital-twin service.
  - **Audit**: what exactly changed in a correction run.
- Streaming: \`spark.readStream.option("readChangeFeed", "true").option("startingVersion", N).table(...)\` processes changes as they arrive.
- Schema changes (e.g. column mapping drop/rename) can block CDF reads across that version range — check the docs if you rename columns on CDF tables.
- Lakeflow Declarative Pipelines' \`AUTO CDC\` consumes CDC streams (e.g. from Debezium or CDF) and applies them as SCD1/SCD2.`,
      why: `Recomputing a gold "daily energy per building" table from all of silver every hour wastes compute. With CDF you see which (building, day) rows changed — e.g. late meter readings for 3 buildings — and rebuild only those. It also makes deletes and corrections flow downstream reliably.`,
      analogy: `Without CDF you only get **today's photo** of the room and must compare it to yesterday's photo yourself. With CDF you get the **CCTV log**: "10:02 chair moved from A to B, 10:05 lamp removed". Downstream teams replay only the log.`,
      code: [
        {
          title: 'Enable and query the change feed',
          lang: 'sql',
          code: `ALTER TABLE iot_prod.silver.readings SET TBLPROPERTIES (delta.enableChangeDataFeed = true);

-- later: what changed since version 120?
SELECT device_id, metric, ts, value, _change_type, _commit_version
FROM table_changes('iot_prod.silver.readings', 120)
WHERE _change_type IN ('insert', 'update_postimage', 'delete')
ORDER BY _commit_version;`,
        },
        {
          title: 'Rebuild only affected gold rows (Python)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

last_processed = 120   # stored in a small control table in a real job

changes = (spark.read
    .option("readChangeFeed", "true")
    .option("startingVersion", last_processed + 1)
    .table("iot_prod.silver.readings")
    .where("_change_type != 'update_preimage'"))

affected = (changes
    .select("building_id", F.to_date("ts").alias("day"))
    .distinct())

# Recompute gold only for affected (building, day) pairs
recomputed = (spark.table("iot_prod.silver.readings")
    .withColumn("day", F.to_date("ts"))
    .join(affected, ["building_id", "day"])
    .where("metric = 'energy_kwh'")
    .groupBy("building_id", "day")
    .agg(F.sum("value").alias("kwh")))

recomputed.createOrReplaceTempView("recomputed")
spark.sql("""
  MERGE INTO iot_prod.gold.daily_energy t
  USING recomputed s
  ON t.building_id = s.building_id AND t.day = s.day
  WHEN MATCHED THEN UPDATE SET t.kwh = s.kwh
  WHEN NOT MATCHED THEN INSERT (building_id, day, kwh) VALUES (s.building_id, s.day, s.kwh)
""")`,
        },
      ],
      output: `The SQL returns one row per changed reading with its change type and version — e.g. 3 inserts (late readings) and 2 update_postimage rows (corrections). The Python job turns those into a small set of affected (building, day) pairs, recomputes only those totals from silver, and merges them into gold. A job touching 3 buildings reads a few files instead of the whole year.`,
      questions: [
        {
          q: 'What is Delta Change Data Feed?',
          a: 'A table feature that records row-level changes per version (insert, update pre/post image, delete) with commit version and timestamp, readable via table_changes() or readChangeFeed in batch or streaming.',
        },
        {
          q: 'CDF vs time travel?',
          a: 'Time travel gives a full snapshot at a version; you\'d have to diff snapshots yourself. CDF directly gives the changed rows between versions, much cheaper for incremental processing.',
        },
        {
          q: 'Does CDF capture changes made before it was enabled?',
          a: 'No — only commits after enabling it. Backfill by processing the full table once, then switch to the feed.',
        },
      ],
      spoken: `"Change data feed is a Delta table property that records row-level changes for every version — inserts, deletes, and updates with both the before and after image, plus commit version and timestamp. I read it with table_changes or readChangeFeed, in batch or streaming. I use it to update gold tables incrementally — find the buildings and days that changed and recompute only those — and to propagate corrections and GDPR deletes downstream instead of rebuilding everything."`,
      mistakes: [
        'Forgetting to filter out `update_preimage` rows and double-counting updates.',
        'Expecting history from before CDF was enabled.',
        'Follow-up trap: "Does CDF cost storage?" Some — updates/deletes write extra change files, cleaned up by VACUUM with the table retention.',
      ],
      takeaway: 'CDF is Delta\'s built-in CDC: read only what changed and propagate it downstream.',
      tags: ['cdf', 'cdc', 'incremental', 'table_changes'],
    },
    {
      id: 'copy-into-auto-loader',
      title: 'Ingestion: COPY INTO, Auto Loader (cloudFiles) & read_files',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Both load new files from cloud storage exactly once; COPY INTO is simple SQL for modest volumes, Auto Loader is a streaming source with schema inference/evolution for millions of files.',
      what: `Sensor gateways, IoT Hub, BMS exports and Planon dumps drop **files** into a landing folder. You need to load **only new files**, **each exactly once**, even if the job reruns.

- **COPY INTO** (SQL): \`COPY INTO table FROM 'path' FILEFORMAT = JSON\`. It remembers which files it has already loaded, so rerunning is **idempotent**. Simple; good for thousands of files, scheduled batch loads.
- **Auto Loader**: a Structured Streaming source called \`cloudFiles\`. It discovers new files incrementally, tracks them in a **checkpoint**, infers and **evolves the schema**, and scales to **millions of files**. Run it continuously or as a scheduled "process what's new and stop" job (\`trigger(availableNow=True)\`).
- **read_files()**: a SQL table-valued function to query files ad hoc; combined with \`STREAM\` in a streaming table it uses Auto Loader underneath.

#### Deeper version
**Auto Loader options you should know:**
- \`cloudFiles.format\`: json, csv, parquet, avro, text, binaryFile...
- \`cloudFiles.schemaLocation\`: where the inferred schema is stored and versioned (required for inference).
- \`cloudFiles.inferColumnTypes\`: by default JSON/CSV columns are inferred as **strings** (safe); set true to infer types.
- \`cloudFiles.schemaHints\`: force types for known columns, e.g. \`"value DOUBLE, ts TIMESTAMP"\`.
- \`cloudFiles.schemaEvolutionMode\`: \`addNewColumns\` (default when no schema given — the stream **stops** with an error when a new column appears, and on **restart** continues with the new schema, so the job needs retries), \`rescue\` (never change schema; put unexpected data in \`_rescued_data\`), \`failOnNewColumns\`, \`none\`.
- \`_rescued_data\` column: holds fields that didn't match the schema (wrong type, unexpected) as JSON — nothing is silently lost.
- **File discovery**: **directory listing** (default, simple) or **file notification** mode (uses cloud queues/events — Event Grid / SQS / Pub/Sub — for huge directories). Newer "file events" on external locations simplify notifications (check current docs).
- \`_metadata.file_path\`, \`_metadata.file_modification_time\`: add lineage columns.
- **Checkpoint** = the stream's memory of processed files and progress. One checkpoint per stream; never share or delete casually.

**COPY INTO vs Auto Loader:** Databricks recommends Auto Loader for most incremental file ingestion (and inside Lakeflow Declarative Pipelines). COPY INTO is fine for simple, SQL-only, smaller loads.

For non-file sources: **Lakeflow Connect** offers managed connectors (SQL Server, Salesforce, SharePoint, etc.; check current list), and Kafka/Event Hubs are read with Structured Streaming.`,
      why: `IoT landing zones receive thousands of small JSON files per hour. Listing and re-reading everything each run is slow and creates duplicates. Auto Loader and COPY INTO give exactly-once, incremental loading, and schema evolution handles vendors adding fields.`,
      analogy: `The landing folder is a **mailbox**. COPY INTO is a clerk who checks the mailbox on a schedule and ticks each letter in a logbook so they never process it twice. Auto Loader is a **mailroom with a conveyor belt and a scanner**: it sees every new letter, remembers what it processed (checkpoint), and when a letter has an unexpected new field, it updates the form template (schema evolution) or files the odd bit in a "rescued" tray.`,
      code: [
        {
          title: 'Auto Loader: raw sensor JSON -> bronze Delta (scheduled, exactly-once)',
          lang: 'python',
          code: `from pyspark.sql import functions as F

base = "/Volumes/iot_prod/bronze/checkpoints/readings"

(spark.readStream
    .format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", f"{base}/_schema")
    .option("cloudFiles.inferColumnTypes", "true")
    .option("cloudFiles.schemaHints", "value DOUBLE, ts TIMESTAMP")
    .option("cloudFiles.schemaEvolutionMode", "addNewColumns")
    .load("/Volumes/iot_prod/raw/landing/readings/")
    .withColumn("_ingested_at", F.current_timestamp())
    .withColumn("_source_file", F.col("_metadata.file_path"))
 .writeStream
    .option("checkpointLocation", f"{base}/_checkpoint")
    .option("mergeSchema", "true")
    .trigger(availableNow=True)          # process all new files, then stop
    .toTable("iot_prod.bronze.readings_raw"))`,
        },
        {
          title: 'COPY INTO for daily Planon CSV exports',
          lang: 'sql',
          code: `CREATE TABLE IF NOT EXISTS iot_prod.bronze.planon_workorders;  -- schemaless placeholder

COPY INTO iot_prod.bronze.planon_workorders
FROM '/Volumes/iot_prod/raw/landing/planon/workorders/'
FILEFORMAT = CSV
FORMAT_OPTIONS ('header' = 'true', 'inferSchema' = 'true')
COPY_OPTIONS ('mergeSchema' = 'true');

-- Rerun: files already loaded are skipped (idempotent)

-- Ad hoc look at files without loading
SELECT * FROM read_files('/Volumes/iot_prod/raw/landing/planon/workorders/', format => 'csv', header => true)
LIMIT 20;`,
        },
      ],
      output: `The Auto Loader job lists the landing folder, reads only files it hasn't seen (according to the checkpoint), writes them to the bronze table with ingestion time and source file columns, then stops (\`availableNow\`). Scheduled every 15 minutes it behaves like an incremental batch job. If a file brings a new field \`battery_pct\`, the stream fails once with an "unknown field" error, the schema in \`_schema\` is updated, and the retried run continues with the new column. The COPY INTO statement loads each CSV once; the result shows \`num_affected_rows\` and \`num_inserted_rows\`; rerunning inserts 0 rows.`,
      questions: [
        {
          q: 'Auto Loader vs COPY INTO?',
          a: 'Both load new files incrementally and exactly once. COPY INTO is a simple, idempotent SQL command good for thousands of files. Auto Loader is a streaming source that scales to millions of files, supports file notification mode, schema inference/evolution and rescued data, and runs continuously or with availableNow. Databricks recommends Auto Loader for most cases.',
        },
        {
          q: 'How does Auto Loader know which files are processed?',
          a: 'It stores discovered/processed files in the stream\'s checkpoint (a RocksDB-based key-value store), so restarts resume exactly where they left off.',
        },
        {
          q: 'What happens when a new column appears in Auto Loader?',
          a: 'With the default addNewColumns mode, the stream fails with an UnknownFieldException after updating the stored schema; on restart it includes the new column. Use job retries. With rescue mode the schema never changes and unexpected data goes to `_rescued_data`.',
        },
        {
          q: 'What is the _rescued_data column?',
          a: 'A column Auto Loader adds that captures data not matching the schema (type mismatches, unexpected fields, case differences) as JSON, so nothing is silently dropped.',
        },
      ],
      spoken: `"For file ingestion I use Auto Loader — the cloudFiles streaming source. It discovers only new files, tracks them in a checkpoint for exactly-once loading, infers the schema into a schema location, and evolves it when vendors add fields, with anything that doesn't fit going into the rescued data column. I usually run it with trigger availableNow on a schedule, so it's incremental batch, writing to a bronze Delta table with source file and ingest time. COPY INTO is the simpler SQL option for smaller batch loads; it's idempotent too."`,
      mistakes: [
        'Reusing one checkpoint for two streams, or deleting it — the stream reprocesses everything (duplicates) or breaks.',
        'Not adding retries to Auto Loader jobs with addNewColumns — the first new column stops the pipeline.',
        'Reading landing files with plain `spark.read.json(folder)` every run — reprocesses old files and creates duplicates.',
        'Follow-up trap: "Is Auto Loader only for streaming?" No — with `availableNow` it is incremental batch; same code, cheaper job compute.',
      ],
      takeaway: 'Auto Loader (cloudFiles + checkpoint + schema evolution) is the default way to ingest files incrementally; COPY INTO is the simple SQL alternative.',
      tags: ['auto loader', 'cloudFiles', 'copy into', 'ingestion', 'schema inference', 'read_files'],
    },
    {
      id: 'structured-streaming-delta',
      title: 'Structured Streaming on Databricks (Kafka/Event Hubs → Delta)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Streams are unbounded DataFrames processed in micro-batches with checkpoints for exactly-once into Delta; watermarks bound late data; foreachBatch enables MERGE per batch.',
      what: `**Structured Streaming** is Spark's streaming engine. You write the same DataFrame code as batch, but with \`readStream\` / \`writeStream\`. Spark treats the stream as a table that keeps growing and processes new rows in **micro-batches** (small batches every few seconds/minutes).

Key pieces:
- **Source**: Kafka, Azure Event Hubs (via its Kafka endpoint), Google Pub/Sub, Kinesis, Auto Loader files, or a Delta table.
- **Sink**: usually a **Delta table** (\`toTable\`).
- **Checkpoint**: a folder storing offsets (how far we've read) and state. With a Delta sink this gives **exactly-once** results even after failures.
- **Trigger**: how often to run — default as fast as possible, \`processingTime="1 minute"\`, or \`availableNow=True\` (process everything available then stop).
- **Output mode**: \`append\` (only new rows), \`update\`, \`complete\`.

#### Deeper version
- **Event time vs processing time**: sensors send a timestamp (event time); data can arrive late (gateway offline). Use **watermarks**: \`withWatermark("ts", "15 minutes")\` tells Spark how long to wait for late data before finalising a window and dropping its state.
- **Windows**: \`groupBy(F.window("ts", "5 minutes"), "building_id")\` — tumbling; add a slide for sliding windows.
- **Stateful ops** (aggregations, dedupe with \`dropDuplicatesWithinWatermark\`, stream-stream joins) keep **state**; on Databricks use the **RocksDB state store** for large state.
- **foreachBatch**: run arbitrary batch code per micro-batch — e.g. MERGE into Delta for upserts, or write to two tables. Make it idempotent (MERGE, or \`txnAppId\`/\`txnVersion\` options).
- **Delta as source**: a stream reading a Delta table expects appends; use \`skipChangeCommits\` if upstream deletes/updates, or read the change feed.
- **Monitoring**: \`query.lastProgress\` (input rows/sec, batch duration), the Streaming tab in the Spark UI, and streaming metrics in job runs. Watch for batch duration > trigger interval (falling behind).
- **Continuous vs scheduled**: a 24/7 stream costs a running cluster; for "fresh within 15 min" dashboards, \`availableNow\` every 15 minutes on job compute is often far cheaper. Databricks has also introduced a low-latency **real-time mode** for streaming — check current docs if you need sub-second latency.
- Kafka/Event Hubs credentials come from **secrets**, never hard-coded.`,
      why: `Building alarms (a freezer warming up, CO₂ too high in a meeting room) and live occupancy dashboards need data within seconds to minutes. Structured Streaming lets you reuse the same transformations as batch with fault-tolerant, exactly-once writes to Delta.`,
      analogy: `A stream is a **conveyor belt of parcels**. Every minute a worker takes everything that arrived (micro-batch), processes it, and writes in a logbook "processed up to parcel 18,432" (checkpoint). If they faint, the next worker continues from the logbook. The **watermark** is a sign: "parcels more than 15 minutes late go to the returns desk" — otherwise you'd wait forever for stragglers.`,
      code: [
        {
          title: 'Event Hubs (Kafka endpoint) → 5-minute building averages in Delta',
          lang: 'python',
          code: `from pyspark.sql import functions as F, types as T

conn = dbutils.secrets.get("iot-streaming", "eventhubs-connection-string")
jaas = ('kafkashaded.org.apache.kafka.common.security.plain.PlainLoginModule required '
        f'username="$ConnectionString" password="{conn}";')

schema = T.StructType([
    T.StructField("site_id", T.StringType()), T.StructField("building_id", T.StringType()),
    T.StructField("device_id", T.StringType()), T.StructField("metric", T.StringType()),
    T.StructField("value", T.DoubleType()), T.StructField("ts", T.TimestampType()),
])

raw = (spark.readStream.format("kafka")
    .option("kafka.bootstrap.servers", "ikea-iot-ns.servicebus.windows.net:9093")
    .option("subscribe", "building-telemetry")
    .option("kafka.security.protocol", "SASL_SSL")
    .option("kafka.sasl.mechanism", "PLAIN")
    .option("kafka.sasl.jaas.config", jaas)
    .option("startingOffsets", "latest")
    .load())

readings = (raw
    .select(F.from_json(F.col("value").cast("string"), schema).alias("r"))
    .select("r.*")
    .where("metric = 'co2_ppm'"))

agg = (readings
    .withWatermark("ts", "15 minutes")
    .groupBy(F.window("ts", "5 minutes"), "building_id")
    .agg(F.avg("value").alias("avg_co2"), F.max("value").alias("max_co2")))

(agg.writeStream
    .outputMode("append")      # emit each window once, after the watermark passes
    .option("checkpointLocation", "/Volumes/iot_prod/silver/checkpoints/co2_5min")
    .trigger(processingTime="1 minute")
    .toTable("iot_prod.silver.co2_5min"))`,
        },
        {
          title: 'foreachBatch: idempotent upsert per micro-batch',
          lang: 'python',
          code: `from delta.tables import DeltaTable

def upsert_readings(batch_df, batch_id):
    latest = batch_df.dropDuplicates(["device_id", "metric", "ts"])
    target = DeltaTable.forName(batch_df.sparkSession, "iot_prod.silver.readings")
    (target.alias("t")
        .merge(latest.alias("s"),
               "t.device_id = s.device_id AND t.metric = s.metric AND t.ts = s.ts")
        .whenMatchedUpdateAll()
        .whenNotMatchedInsertAll()
        .execute())

(spark.readStream.table("iot_prod.bronze.readings_raw")
    .writeStream
    .foreachBatch(upsert_readings)
    .option("checkpointLocation", "/Volumes/iot_prod/silver/checkpoints/readings_upsert")
    .trigger(availableNow=True)
    .start())`,
        },
      ],
      output: `Every minute the first stream reads new Event Hubs messages, parses JSON, keeps CO₂ readings and updates 5-minute windows per building. In append mode a window's row is written **once**, after the watermark (latest event time − 15 min) passes the window end — so the table lags ~15–20 minutes but never changes rows. Readings more than 15 minutes late are dropped from aggregation. The checkpoint stores Kafka offsets and window state so a restart neither loses nor double-counts data.

The second stream processes all new bronze rows and MERGEs them into silver per micro-batch; duplicates (MQTT QoS 1 redelivery) are removed, and a rerun of the same batch is harmless because MERGE is keyed.`,
      questions: [
        {
          q: 'How does Structured Streaming guarantee exactly-once into Delta?',
          a: 'Replayable sources (Kafka offsets, file lists) + offsets and state saved in the checkpoint + an idempotent, transactional sink (Delta commits each micro-batch atomically and records the batch id). On restart it resumes from the checkpoint without duplicates.',
        },
        {
          q: 'What is a watermark?',
          a: 'A threshold on event time — max event time seen minus a delay — after which Spark considers older data too late: windows are finalised, late rows are dropped, and state is cleaned. It bounds memory and enables append output for aggregations.',
        },
        {
          q: 'What is foreachBatch used for?',
          a: 'Running batch logic on each micro-batch — MERGE upserts into Delta, writing to multiple sinks, or calling APIs. You must make it idempotent because a batch can be retried.',
        },
        {
          q: 'trigger(availableNow=True) vs continuous streaming?',
          a: 'availableNow processes all data available at start (in multiple batches) and stops — good for scheduled incremental jobs on cheap job compute. A processingTime trigger runs forever for low latency but keeps compute running.',
        },
      ],
      spoken: `"Structured Streaming treats a stream as an unbounded table processed in micro-batches, with the same DataFrame API as batch. I read from Event Hubs or Kafka, parse the JSON with an explicit schema, use event time with a watermark so late sensor data is handled but state stays bounded, and write to Delta with a checkpoint, which gives exactly-once. For upserts I use foreachBatch with a MERGE. If dashboards only need 15-minute freshness, I run the same code with availableNow on a schedule — much cheaper than a 24/7 cluster."`,
      mistakes: [
        'No watermark on a streaming aggregation — state grows forever until the job runs out of memory.',
        'Changing the query (e.g. the groupBy keys) and reusing the old checkpoint — incompatible state; start a new checkpoint and backfill.',
        'Non-idempotent foreachBatch (plain append) — retries create duplicates.',
        'Follow-up trap: "Why is my append-mode aggregation output empty?" Windows are only emitted after the watermark passes them; with little data flowing, event time doesn\'t advance.',
      ],
      takeaway: 'Streaming = incremental DataFrames + checkpoint + Delta sink; watermarks for late data, foreachBatch for MERGE, availableNow for cheap near-real-time.',
      tags: ['structured streaming', 'kafka', 'event hubs', 'watermark', 'foreachBatch', 'checkpoint'],
    },
    {
      id: 'lakeflow-declarative-pipelines',
      title: 'Lakeflow Declarative Pipelines (formerly Delta Live Tables)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Declare streaming tables and materialized views in SQL or Python; the platform works out dependencies, runs them incrementally, enforces data-quality expectations and manages infrastructure.',
      what: `**Lakeflow Declarative Pipelines** is Databricks' framework for building ETL pipelines **declaratively**: you write *what* each table should contain, and Databricks figures out *how* — order of steps, incremental processing, retries, checkpoints, compute.

It was called **Delta Live Tables (DLT)** until mid-2025, when Databricks renamed it (and contributed the core as **Spark Declarative Pipelines** to open-source Apache Spark). Old code (\`import dlt\`, \`CREATE LIVE TABLE\`) still runs; docs and UI use the new names.

Building blocks:
- **Streaming table**: a Delta table fed incrementally from a stream (Auto Loader files, Kafka, another streaming table). Each source row processed once. Ideal for bronze/silver of sensor data.
- **Materialized view (MV)**: a table defined by a query whose result is precomputed and **refreshed** (incrementally when possible). Ideal for gold aggregates.
- **Views**: intermediate, not stored.
- **Expectations**: data-quality rules on rows: \`EXPECT (value IS NOT NULL)\`, with an action on violation: keep and record (default "warn"), **DROP ROW**, or **FAIL UPDATE**.
- **Flows** and **AUTO CDC** (formerly \`APPLY CHANGES INTO\`): apply a change stream as SCD Type 1 or 2.

#### Deeper version
- **Pipeline settings**: target catalog/schema, serverless or classic compute, **triggered** (run then stop — schedule it with a job) vs **continuous**, **development** mode (reuse cluster, no retries) vs **production** mode (retries, new cluster).
- **Event log**: every update records lineage, expectation pass/fail counts, flow progress and errors — queryable as a table, great for data-quality dashboards.
- **Python API**: historically \`import dlt\` with \`@dlt.table\`, \`@dlt.expect_or_drop\`. Newer docs show \`from pyspark import pipelines as dp\` with \`@dp.table\` / \`@dp.materialized_view\` — check current docs for which your runtime uses.
- Pipeline source code is now edited in a multi-file editor ("pipeline assets") rather than one notebook — UI details change often.
- **Trade-offs**: less control than hand-written Structured Streaming (e.g. custom foreachBatch sinks are limited, though "sinks" to Kafka/external Delta exist), costs a pipeline DBU rate (edition: Core/Pro/Advanced for classic; serverless differs). Expectations require the Advanced edition on classic compute.
- Full refresh: recompute a table from scratch — dangerous for streaming tables whose source data has been deleted (e.g. Kafka retention). Use \`pipelines.reset.allowed = false\` on such tables.`,
      why: `Hand-written pipelines need you to manage checkpoints, ordering, retries, schema evolution, data-quality checks and cluster config for every table. For a medallion platform with dozens of sensor tables, declarative pipelines cut that boilerplate and give built-in lineage and data-quality metrics — exactly what a data platform team needs to scale across many sites.`,
      analogy: `Classic Spark jobs are **cooking by following each step yourself**. Declarative pipelines are **ordering from a menu**: you say "I want a silver table that is bronze minus bad readings, and a gold table of daily kWh", and the kitchen decides order, timing and reheating. Expectations are the **quality inspector** at the pass who rejects plates with missing ingredients and keeps a tally.`,
      code: [
        {
          title: 'SQL pipeline: bronze → silver (with expectations) → gold',
          lang: 'sql',
          code: `-- Bronze: incremental file ingestion (Auto Loader under the hood)
CREATE OR REFRESH STREAMING TABLE readings_bronze
COMMENT 'Raw sensor JSON from IoT landing zone'
AS SELECT *, _metadata.file_path AS source_file, current_timestamp() AS ingested_at
FROM STREAM read_files('/Volumes/iot_prod/raw/landing/readings/', format => 'json');

-- Silver: typed, validated
CREATE OR REFRESH STREAMING TABLE readings_silver (
  CONSTRAINT has_device   EXPECT (device_id IS NOT NULL) ON VIOLATION DROP ROW,
  CONSTRAINT valid_ts     EXPECT (ts IS NOT NULL AND ts <= current_timestamp()) ON VIOLATION DROP ROW,
  CONSTRAINT plausible_temp EXPECT (metric <> 'temp_c' OR value BETWEEN -40 AND 80)   -- warn only
)
CLUSTER BY (building_id, ts)
AS SELECT site_id, building_id, device_id, metric,
          CAST(value AS DOUBLE) AS value, CAST(ts AS TIMESTAMP) AS ts
FROM STREAM(readings_bronze);

-- Gold: materialized view, refreshed incrementally when possible
CREATE OR REFRESH MATERIALIZED VIEW daily_energy_gold AS
SELECT building_id, date_trunc('DAY', ts) AS day, sum(value) AS kwh
FROM readings_silver
WHERE metric = 'energy_kwh'
GROUP BY building_id, date_trunc('DAY', ts);`,
        },
        {
          title: 'Same idea in Python + SCD2 with AUTO CDC',
          lang: 'python',
          code: `import dlt                      # newer docs: from pyspark import pipelines as dp
from pyspark.sql import functions as F

@dlt.table(comment="Raw device registry changes exported from Planon")
def device_changes_bronze():
    return (spark.readStream.format("cloudFiles")
            .option("cloudFiles.format", "json")
            .load("/Volumes/iot_prod/raw/landing/planon/devices/"))

@dlt.table
@dlt.expect_or_drop("has_device", "device_id IS NOT NULL")
@dlt.expect_or_fail("known_operation", "op IN ('UPSERT', 'DELETE')")
def device_changes_silver():
    return dlt.read_stream("device_changes_bronze").withColumn("updated_at", F.to_timestamp("updated_at"))

# SCD Type 2 history of devices (API formerly dlt.apply_changes; newer name: create_auto_cdc_flow)
dlt.create_streaming_table("dim_device")
dlt.apply_changes(
    target="dim_device",
    source="device_changes_silver",
    keys=["device_id"],
    sequence_by=F.col("updated_at"),        # handles out-of-order changes
    apply_as_deletes=F.expr("op = 'DELETE'"),
    except_column_list=["op"],
    stored_as_scd_type=2,
)`,
        },
      ],
      output: `When the pipeline updates, Databricks builds a graph: \`readings_bronze → readings_silver → daily_energy_gold\`, runs them in order, and only processes new files and new rows. Rows without \`device_id\` or with future timestamps are dropped; implausible temperatures are kept but counted. The pipeline UI shows the graph with row counts and expectation pass/fail percentages; the event log stores the same metrics. In the Python example, \`dim_device\` keeps full history with \`__START_AT\`/\`__END_AT\` columns, correctly ordering out-of-order Planon changes by \`updated_at\`; a FAIL expectation stops the update if an unknown operation appears.`,
      questions: [
        {
          q: 'What is Lakeflow Declarative Pipelines / DLT?',
          a: 'A declarative ETL framework: you define streaming tables, materialized views and expectations in SQL or Python; Databricks resolves dependencies, processes incrementally, manages checkpoints, retries, compute and records lineage and data-quality metrics in an event log. It was renamed from Delta Live Tables in 2025.',
        },
        {
          q: 'Streaming table vs materialized view?',
          a: 'A streaming table processes each input row once from an append-only/streaming source — good for ingestion and per-row transforms. A materialized view stores the result of a query and is refreshed to reflect the current source state (incrementally when possible) — good for aggregations and joins that must reflect updates.',
        },
        {
          q: 'What are expectations and their actions?',
          a: 'Declarative data-quality constraints on rows. Actions: warn (default — keep row, record metric), DROP ROW (discard invalid rows), FAIL UPDATE (stop the pipeline). Results appear in the pipeline UI and event log.',
        },
        {
          q: 'How do you do SCD2 in a declarative pipeline?',
          a: 'AUTO CDC (previously APPLY CHANGES INTO / dlt.apply_changes) with keys, a sequence column and STORED AS SCD TYPE 2; it handles out-of-order events and deletes.',
        },
      ],
      spoken: `"Lakeflow Declarative Pipelines — the new name for Delta Live Tables since 2025 — let me declare tables instead of writing orchestration code. I use streaming tables for incremental ingestion with Auto Loader into bronze and silver, and materialized views for gold aggregates. Expectations enforce quality: drop rows without a device ID, fail on impossible values, or just record warnings — all visible in the event log. For device history from Planon I'd use AUTO CDC as SCD type 2. Databricks handles dependency order, checkpoints, retries and compute; I schedule it from a Lakeflow job."`,
      mistakes: [
        'Saying DLT and Lakeflow Declarative Pipelines are different products — it\'s a rename (plus new features).',
        'Using a materialized view for raw ingestion of append-only data — use a streaming table.',
        'Running a full refresh on a streaming table whose source (e.g. Kafka with 7-day retention) no longer has old data — history is lost.',
        'Follow-up trap: "Can you run arbitrary Python actions (like calling an API) inside the pipeline?" Pipelines expect functions that return DataFrames; side effects belong in a job task.',
      ],
      takeaway: 'Declare streaming tables + materialized views + expectations; Databricks handles ordering, incrementality and quality metrics.',
      tags: ['dlt', 'delta live tables', 'lakeflow', 'expectations', 'materialized view', 'streaming table', 'auto cdc'],
    },
    {
      id: 'lakeflow-jobs',
      title: 'Lakeflow Jobs (formerly Workflows): Tasks, Triggers, Retries',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A job is a DAG of tasks (notebooks, Python, SQL, pipelines, dbt...) with dependencies, triggers (schedule, file arrival, table update, continuous), parameters, retries, alerts and job compute.',
      what: `**Lakeflow Jobs** (called **Databricks Workflows / Jobs** before 2025) is Databricks' built-in **orchestrator** — like a cron + Airflow inside Databricks.

A **job** has:
- **Tasks**: units of work. Types include notebook, Python script, Python wheel, SQL (query/file/dashboard refresh), **pipeline** (run a Declarative Pipeline), dbt, JAR, **Run Job** (call another job), **If/else condition**, **For each** (loop over a list).
- **Dependencies**: \`depends_on\` builds a **DAG** (directed acyclic graph — tasks with arrows, no loops). Independent tasks run in parallel.
- **Run if** conditions: run a task only if all upstream succeeded (default), or if any failed (e.g. a cleanup/alert task), etc.
- **Triggers**: **scheduled** (cron, with timezone), **file arrival** (new files in a location), **table update** (when source tables change), **continuous** (restart forever), or manual/API.
- **Parameters**: job-level parameters passed to tasks, with dynamic values like \`{{job.start_time.iso_date}}\`.
- **Compute**: job clusters (shared between tasks via \`job_cluster_key\`), serverless, or a SQL warehouse for SQL tasks.
- **Reliability**: retries with delay, timeouts, max concurrent runs, duration warnings, email/Slack/Teams/webhook notifications, **repair run** (rerun only failed tasks).

#### Deeper version
- **Cost**: tasks on **job compute** or **serverless jobs** are billed at the jobs rate, much cheaper than running on an **all-purpose** cluster. Sharing one job cluster across tasks avoids repeated start-up.
- **Task values** pass small results between tasks (\`dbutils.jobs.taskValues\`).
- **Run as**: run jobs as a **service principal**, not a person, so they don't break when someone leaves and permissions are least-privilege.
- **Idempotency**: retries mean tasks can run twice — use MERGE / overwrite by partition / Auto Loader checkpoints.
- **Backfills**: parameterise by date and run for a range (newer UI has backfill support — check docs), or a For each task over dates.
- **Monitoring**: job run UI (Gantt view of tasks), **system.lakeflow** system tables for run history and costs (check current table names), alerts on failure and on duration thresholds.
- **External orchestrators**: Airflow (\`DatabricksSubmitRunOperator\`, \`DatabricksRunNowOperator\`), Azure Data Factory, can trigger Databricks jobs if the company already uses them.
- Define jobs **as code** with Databricks Asset Bundles (YAML) rather than clicking in the UI.`,
      why: `A building-data platform has many dependent steps every night: ingest BMS and meter files, run the silver pipeline, refresh gold, run data-quality checks, refresh dashboards, retrain a model weekly. Jobs give dependency ordering, retries, alerts and cheap compute in one place.`,
      analogy: `A job is a **construction schedule (Gantt chart)**: foundations before walls, electricians and plumbers in parallel, inspection only after both. Triggers are the start signal (every night at 02:00, or when materials arrive). Retries are "if the concrete truck is late, try again in 10 minutes". Repair run is redoing only the failed trade, not the whole building.`,
      code: [
        {
          title: 'Nightly building-energy job (bundle YAML)',
          lang: 'yaml',
          code: `resources:
  jobs:
    nightly_energy:
      name: nightly-energy-\${bundle.target}
      run_as:
        service_principal_name: "8c1f2b9e-1234-4d5e-9abc-0123456789ab"
      schedule:
        quartz_cron_expression: "0 0 2 * * ?"       # 02:00 every day
        timezone_id: "Europe/Stockholm"
      parameters:
        - name: run_date
          default: "{{job.start_time.iso_date}}"
      email_notifications:
        on_failure: ["building-data-oncall@example.com"]
      max_concurrent_runs: 1
      job_clusters:
        - job_cluster_key: etl
          new_cluster:
            spark_version: 16.4.x-scala2.12
            node_type_id: Standard_D8ds_v5
            autoscale: { min_workers: 2, max_workers: 8 }
      tasks:
        - task_key: ingest_bms
          job_cluster_key: etl
          notebook_task: { notebook_path: ../notebooks/ingest_bms.py }
          max_retries: 2
          min_retry_interval_millis: 300000
        - task_key: ingest_meters
          job_cluster_key: etl
          notebook_task: { notebook_path: ../notebooks/ingest_meters.py }
          max_retries: 2
        - task_key: silver_pipeline
          depends_on: [{ task_key: ingest_bms }, { task_key: ingest_meters }]
          pipeline_task: { pipeline_id: \${resources.pipelines.silver.id} }
        - task_key: dq_checks
          depends_on: [{ task_key: silver_pipeline }]
          job_cluster_key: etl
          notebook_task: { notebook_path: ../notebooks/dq_checks.py }
          timeout_seconds: 1800
        - task_key: notify_failure
          depends_on: [{ task_key: dq_checks }]
          run_if: AT_LEAST_ONE_FAILED
          notebook_task: { notebook_path: ../notebooks/post_teams_alert.py }
          job_cluster_key: etl`,
        },
      ],
      output: `At 02:00 Stockholm time a job cluster starts. \`ingest_bms\` and \`ingest_meters\` run **in parallel** (no dependency between them), each retried up to twice with 5-minute gaps. When both succeed, the silver declarative pipeline runs, then data-quality checks with a 30-minute timeout. \`notify_failure\` only runs if an upstream task failed. The run executes as a service principal, \`run_date\` defaults to the run's date, and only one run can be active at a time. If \`dq_checks\` fails, you fix the data and click **Repair run** — only the failed tasks rerun.`,
      questions: [
        {
          q: 'How do you orchestrate dependent tasks in Databricks?',
          a: 'With a Lakeflow Job: a DAG of tasks with depends_on, run_if conditions, parameters, retries, timeouts, notifications and triggers (schedule, file arrival, table update, continuous), running on job or serverless compute.',
        },
        {
          q: 'Why use job clusters instead of an all-purpose cluster for jobs?',
          a: 'Lower DBU rate, isolation per run (no interference from interactive users or library conflicts), and the cluster shuts down automatically after the run.',
        },
        {
          q: 'What is a repair run?',
          a: 'Rerunning only the failed (and dependent) tasks of a job run, reusing the successful ones, instead of rerunning the entire job.',
        },
        {
          q: 'Who should a production job run as?',
          a: 'A service principal with least-privilege grants, so it doesn\'t depend on a person\'s account or broad permissions.',
        },
      ],
      spoken: `"I orchestrate with Lakeflow Jobs — formerly Workflows. A job is a DAG of tasks: notebooks, Python, SQL, declarative pipelines, dbt, even if/else and for-each tasks. I set dependencies so independent ingestions run in parallel, add retries and timeouts, run_if tasks for alerts, and notifications to the on-call channel. Triggers can be a cron schedule, file arrival or table updates. Jobs run on job compute or serverless, never an all-purpose cluster, and as a service principal. I define them in Asset Bundles so they're versioned and deployed through CI."`,
      mistakes: [
        'Scheduling jobs on an all-purpose cluster to "save start-up time" — costs more and mixes interactive and production work.',
        'Running jobs as a named employee — the job breaks when they leave or lose access.',
        'Adding retries to non-idempotent tasks (plain INSERT appends) — duplicates on retry.',
        'Follow-up trap: "Airflow or Databricks Jobs?" If everything is in Databricks, Jobs is simpler and cheaper; Airflow/ADF make sense when orchestrating many non-Databricks systems — and they can trigger Databricks jobs.',
      ],
      takeaway: 'Lakeflow Jobs = Databricks-native DAG orchestration with triggers, retries, alerts and cheap job/serverless compute — defined as code.',
      tags: ['jobs', 'workflows', 'orchestration', 'dag', 'triggers', 'retries'],
    },
    {
      id: 'uc-privileges-identities',
      title: 'Unity Catalog Privileges, Groups & Service Principals',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Grant privileges (USE CATALOG, USE SCHEMA, SELECT, MODIFY, CREATE...) to account-level groups and service principals; privileges inherit downward; owners and MANAGE control grants.',
      what: `Unity Catalog uses **SQL GRANT/REVOKE** on **securable objects** (catalog, schema, table, view, volume, function, model, external location, storage credential...).

To read a table, a user needs **all three**:
1. \`USE CATALOG\` on the catalog
2. \`USE SCHEMA\` on the schema
3. \`SELECT\` on the table (or on the schema/catalog, which inherits down)

Common privileges: \`SELECT\`, \`MODIFY\` (insert/update/delete), \`CREATE TABLE\`, \`CREATE SCHEMA\`, \`READ VOLUME\`, \`WRITE VOLUME\`, \`EXECUTE\` (functions, models), \`BROWSE\` (see metadata without reading data), \`MANAGE\` (manage grants), \`ALL PRIVILEGES\`.

**Identities** (managed at **account** level):
- **Users** (people, usually synced from Microsoft Entra ID / Okta via SCIM).
- **Groups** — always grant to groups, not individuals.
- **Service principals** — non-human identities for jobs, CI/CD and apps (like a "robot user"). They authenticate with **OAuth machine-to-machine** (client id + secret) or Entra ID on Azure.

#### Deeper version
- **Inheritance**: granting \`SELECT\` on a schema applies to **all current and future** tables in it. Great for "analysts can read all gold tables".
- **Ownership**: every object has an owner (user, group or SP) who can grant on it. Make owners **groups**, not people (\`ALTER TABLE ... OWNER TO\` a group; names with hyphens are wrapped in backticks in SQL).
- **Admin roles**: account admins, metastore admins (optional), workspace admins — keep few.
- **Least privilege design** for this platform:
  - \`iot-ingest-sp\` (service principal): \`MODIFY\` + \`SELECT\` on bronze/silver, \`READ VOLUME\` on landing.
  - \`iot-engineers\`: all on dev catalog, \`SELECT\` on prod.
  - \`energy-analysts\`: \`SELECT\` on \`iot_prod.gold\` only.
  - \`facility-managers\` (BI via SQL warehouse): \`SELECT\` on specific gold views, with row filters by country.
- **Workspace-catalog binding** keeps prod catalogs invisible in dev workspaces.
- **Dynamic views** or **row filters/column masks** for finer control. **ABAC** (tag-based policies) is newer — check docs.
- Check access: \`SHOW GRANTS ON TABLE t\`, \`SHOW GRANTS <principal> ON SCHEMA s\`, Catalog Explorer "Permissions" tab; audit in \`system.access.audit\`.
- Compute must be UC-enabled (standard/dedicated access mode, serverless, SQL warehouse) for UC permissions to apply.`,
      why: `Building data mixes sensitive (badge, booking, contracts) and open (temperature) data, and many teams (engineers, analysts, facility managers in 30+ countries, vendors). Clean, group-based, inherited grants are how you keep access safe, auditable and manageable as the platform grows — and how you pass a security review.`,
      analogy: `Grants are a **key-card system** for a building: you need the outer door card (USE CATALOG), the floor card (USE SCHEMA) and the room card (SELECT). Cards are given to **departments** (groups), not to individuals one by one. Robots doing night deliveries (service principals) get their own limited cards.`,
      code: [
        {
          title: 'Least-privilege grants for the building platform',
          lang: 'sql',
          code: `-- Analysts: read all gold tables, now and in the future
GRANT USE CATALOG ON CATALOG iot_prod TO \`energy-analysts\`;
GRANT USE SCHEMA  ON SCHEMA  iot_prod.gold TO \`energy-analysts\`;
GRANT SELECT      ON SCHEMA  iot_prod.gold TO \`energy-analysts\`;

-- Ingestion service principal: write bronze/silver, read landing files
GRANT USE CATALOG ON CATALOG iot_prod TO \`iot-ingest-sp\`;
GRANT USE SCHEMA, CREATE TABLE, MODIFY, SELECT ON SCHEMA iot_prod.bronze TO \`iot-ingest-sp\`;
GRANT USE SCHEMA, CREATE TABLE, MODIFY, SELECT ON SCHEMA iot_prod.silver TO \`iot-ingest-sp\`;
GRANT READ VOLUME ON VOLUME iot_prod.raw.landing TO \`iot-ingest-sp\`;

-- Group ownership instead of a person
ALTER SCHEMA iot_prod.silver OWNER TO \`iot-data-platform\`;

-- Discoverability without data access
GRANT BROWSE ON CATALOG iot_prod TO \`account users\`;

-- Check and revoke
SHOW GRANTS ON SCHEMA iot_prod.gold;
REVOKE SELECT ON SCHEMA iot_prod.gold FROM \`contractor-vendor-x\`;`,
        },
      ],
      output: `Energy analysts can query every gold table (including ones created later) but not bronze or silver. The ingestion service principal can create and write tables in bronze and silver and read files from the landing volume, nothing else. Silver is owned by a group, so ownership survives staff changes. Everyone can see that tables exist (BROWSE) and request access, but can't read data. \`SHOW GRANTS\` lists principal, privilege and object for audits.`,
      questions: [
        {
          q: 'What privileges are needed to query a table in Unity Catalog?',
          a: 'USE CATALOG on its catalog, USE SCHEMA on its schema, and SELECT on the table (directly or inherited from the schema/catalog).',
        },
        {
          q: 'How does privilege inheritance work?',
          a: 'Privileges granted on a catalog or schema apply to all current and future child objects. So SELECT on a schema covers every table in it.',
        },
        {
          q: 'What is a service principal and why use one?',
          a: 'A non-human identity for automation (jobs, CI/CD, apps). It authenticates with OAuth M2M or a cloud identity, gets least-privilege grants, and doesn\'t depend on an employee\'s account.',
        },
        {
          q: 'How do you manage users at scale?',
          a: 'Sync users and groups from the identity provider (Entra ID/Okta) via SCIM or automatic identity management at the account level, and grant only to groups.',
        },
      ],
      spoken: `"Unity Catalog permissions are SQL grants on securables. To read a table you need USE CATALOG, USE SCHEMA and SELECT, and grants inherit downward, so SELECT on a gold schema covers future tables too. I always grant to account-level groups synced from Entra ID, make groups the owners, and run pipelines as service principals with least privilege — for example the ingest principal can modify bronze and silver and read the landing volume, while analysts only read gold. I check access with SHOW GRANTS and audit it in system tables."`,
      mistakes: [
        'Granting SELECT on a table but forgetting USE CATALOG / USE SCHEMA — users get "permission denied" and it looks like a bug.',
        'Granting to individual users — impossible to audit and maintain.',
        'Leaving a person as owner of production schemas.',
        'Follow-up trap: "Does a workspace admin automatically see all data?" Not in Unity Catalog — data access needs grants; admins can, however, grant themselves rights on objects they own/manage, which is why admin roles must be few and audited.',
      ],
      takeaway: 'USE CATALOG + USE SCHEMA + SELECT, granted to groups and service principals, inherited downward, owned by groups.',
      tags: ['grants', 'privileges', 'service principal', 'groups', 'scim', 'least privilege'],
    },
    {
      id: 'row-filters-column-masks',
      title: 'Row Filters, Column Masks & Dynamic Views',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Attach a SQL function to a table so each user only sees their rows (row filter) or a masked value for sensitive columns (column mask), enforced everywhere the table is queried.',
      what: `Table-level grants are all-or-nothing. Often you need finer control:
- **Row filter**: a facility manager in Sweden should only see Swedish buildings.
- **Column mask**: only HR sees a requester's email in Planon service requests; others see \`***\`.

In Unity Catalog you write a **SQL user-defined function** (UDF) that returns:
- for a **row filter**: \`TRUE\` (show the row) or \`FALSE\` (hide it),
- for a **column mask**: the value to show (real or masked),

and attach it with \`ALTER TABLE ... SET ROW FILTER\` or \`ALTER COLUMN ... SET MASK\`. The rule is applied **automatically** for every query from every tool (SQL, Python, Power BI, Delta Sharing to Databricks recipients — check limits).

Helpers inside the function: \`current_user()\`, \`is_account_group_member('group')\`.

#### Deeper version
- **Dynamic views** are the older way: create a view with \`CASE WHEN is_account_group_member(...)\` and \`WHERE\` clauses, and grant the view instead of the table. Still useful, but users can bypass if they also have SELECT on the base table; filters/masks protect the table itself.
- **Mapping tables**: for many countries/sites, look up allowed values in a small table (\`user_group → country\`) inside the filter function instead of hard-coding — keep it small and indexed by clustering, since it runs for every query.
- **Performance**: filters run on every query; keep them simple and deterministic. Avoid Python UDFs as filters.
- **Limitations** (check docs): some operations (e.g. certain clones, time travel on filtered tables, some streaming reads) have restrictions; compute must be UC-enabled (dedicated access mode may need serverless filtering).
- **ABAC (attribute-based access control)**: newer UC feature — tag columns/tables (e.g. \`pii=email\`) and define policies once at catalog level that apply masks/filters to everything with that tag. Scales better than per-table setup; check availability.
- Combine with **tags** and **data classification** to find PII columns automatically.`,
      why: `One gold table of building KPIs can serve 30+ countries if each user only sees their own rows — instead of 30 copies. Masking personal data (emails, badge IDs) supports GDPR "data minimisation" while still letting analysts count requests.`,
      analogy: `A row filter is a **hotel key card** that only opens floors you're booked on — the building is the same for everyone, but each card sees different doors. A column mask is a **frosted glass window**: you can see someone's there, but not who.`,
      code: [
        {
          title: 'Country row filter + email mask',
          lang: 'sql',
          code: `CREATE SCHEMA IF NOT EXISTS iot_prod.gov;

-- Row filter: admins see all; country groups see their country
CREATE OR REPLACE FUNCTION iot_prod.gov.country_filter(country STRING)
RETURNS BOOLEAN
RETURN is_account_group_member('platform-admins')
    OR (country = 'SE' AND is_account_group_member('fm-sweden'))
    OR (country = 'DE' AND is_account_group_member('fm-germany'))
    OR (country = 'IN' AND is_account_group_member('fm-india'));

ALTER TABLE iot_prod.gold.building_kpis
  SET ROW FILTER iot_prod.gov.country_filter ON (country);

-- Column mask: only workplace HR sees requester emails
CREATE OR REPLACE FUNCTION iot_prod.gov.mask_email(email STRING)
RETURNS STRING
RETURN CASE WHEN is_account_group_member('workplace-hr') THEN email
            ELSE concat('***@', split_part(email, '@', 2)) END;

ALTER TABLE iot_prod.silver.service_requests
  ALTER COLUMN requester_email SET MASK iot_prod.gov.mask_email;

-- Remove later if needed
-- ALTER TABLE iot_prod.gold.building_kpis DROP ROW FILTER;
-- ALTER TABLE iot_prod.silver.service_requests ALTER COLUMN requester_email DROP MASK;`,
        },
        {
          title: 'Older pattern: dynamic view',
          lang: 'sql',
          code: `CREATE OR REPLACE VIEW iot_prod.gold.service_requests_v AS
SELECT request_id, building_id, category, created_at,
       CASE WHEN is_account_group_member('workplace-hr') THEN requester_email
            ELSE NULL END AS requester_email
FROM iot_prod.silver.service_requests
WHERE is_account_group_member('platform-admins')
   OR (country = 'SE' AND is_account_group_member('fm-sweden'));`,
        },
      ],
      output: `A member of \`fm-sweden\` running \`SELECT * FROM iot_prod.gold.building_kpis\` gets only rows where \`country = 'SE'\`; a German facility manager gets only DE rows; an admin gets everything — same table, same query. Non-HR users querying service requests see \`***@ikea.com\` instead of the full email, but can still count requests per building. The dynamic view gives similar results but only protects users who query the view, not the base table.`,
      questions: [
        {
          q: 'How do you implement row-level security in Databricks?',
          a: 'Create a SQL UDF returning a boolean (using current_user() / is_account_group_member() or a mapping table) and attach it with ALTER TABLE ... SET ROW FILTER fn ON (column). It applies to every query on the table. Older alternative: dynamic views.',
        },
        {
          q: 'How do you mask PII columns?',
          a: 'A column mask: a SQL UDF that returns the real or masked value based on group membership, attached with ALTER TABLE ... ALTER COLUMN ... SET MASK fn.',
        },
        {
          q: 'Row filter vs dynamic view?',
          a: 'Row filters/masks are attached to the table itself, so they apply for all access paths. Dynamic views only protect access through the view, and you must ensure users lack direct SELECT on the base table.',
        },
      ],
      spoken: `"For fine-grained access I use Unity Catalog row filters and column masks. A row filter is a SQL function returning true or false — for example, admins see everything and the Sweden facility-manager group only sees Swedish buildings — attached with ALTER TABLE SET ROW FILTER. A column mask returns the real or masked value, like hiding requester emails from everyone but HR. They apply to every query from every tool, unlike dynamic views which only protect the view. For scale I'd use a mapping table or tag-based ABAC policies."`,
      mistakes: [
        'Hard-coding user emails in filter functions — use groups.',
        'Securing a dynamic view but leaving SELECT on the base table to the same users.',
        'Writing heavy filter logic (big joins, Python UDFs) that slows every query.',
        'Follow-up trap: "Does a column mask stop someone filtering on the real value (WHERE email = ...)?" The mask is applied before user predicates, so they filter on masked values — but think about inference attacks via aggregates on small groups.',
      ],
      takeaway: 'Row filters and column masks are SQL functions attached to the table — one table, different views per group, enforced everywhere.',
      tags: ['row-level security', 'column mask', 'dynamic view', 'abac', 'pii'],
    },
    {
      id: 'external-locations-credentials',
      title: 'Storage Credentials & External Locations',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'A storage credential wraps a cloud identity (managed identity / IAM role / GCP service account); an external location = credential + storage path; grants on it control who can read/write files or create external tables there.',
      what: `How does Unity Catalog get permission to read your bucket — without anyone pasting storage keys into notebooks?

- **Storage credential**: a UC object that wraps a **cloud identity** allowed to access storage:
  - Azure: a **managed identity** via an **Access Connector for Azure Databricks** (given "Storage Blob Data Contributor" on the storage account).
  - AWS: an **IAM role** that UC can assume (trust policy with an external ID).
  - GCP: a **Google service account** created by Databricks, granted on the bucket.
- **External location**: a storage credential **+ a path** (e.g. \`abfss://landing@ikeaiotprod.dfs.core.windows.net/\`). It's the governed "doorway" to that path.
- You then **grant** on the external location: \`READ FILES\`, \`WRITE FILES\`, \`CREATE EXTERNAL TABLE\`, \`CREATE EXTERNAL VOLUME\`, \`CREATE MANAGED STORAGE\`.

Users never see the identity or keys; UC hands out short-lived, scoped tokens to compute when a permitted query runs.

#### Deeper version
- Storage credentials are usually created by admins via Catalog Explorer, the CLI/API or **Terraform** (not plain SQL). External locations can be created in SQL.
- Keep **few, broad external locations** at container/bucket level, and govern finer access with tables and volumes inside them.
- **Managed storage locations** for catalogs/schemas also point at paths covered by an external location.
- External locations can't overlap in conflicting ways; UC validates paths.
- **Service credentials** (newer): the same idea for calling other cloud services (e.g. Key Vault, Event Hubs) from code — check current docs.
- **Connections** (for Lakehouse Federation) hold credentials for external databases (e.g. Planon's SQL Server) — again governed, not in notebooks.
- Network: storage firewalls must allow Databricks compute (VNet service endpoints/private endpoints for classic; serverless NCC private endpoints for serverless).
- Replaces the legacy pattern of mounts + service principal secrets in Spark config.`,
      why: `Leaked storage keys are a classic cloud security incident. Storage credentials remove secrets entirely (identity-based access), and external locations let you audit and limit exactly who can touch the landing zone where IoT Hub writes building telemetry.`,
      analogy: `The storage credential is the **master key held by building security** (nobody else ever touches it). The external location is a **specific door** that key opens. Grants are the **list at the security desk** of who may go through that door — security opens it for you and logs the visit.`,
      code: [
        {
          title: 'Create the credential (Terraform, Azure) and location (SQL)',
          lang: 'text',
          code: `# Terraform (HCL) - Azure access connector + UC storage credential
resource "azurerm_databricks_access_connector" "uc" {
  name                = "ac-iot-prod"
  resource_group_name = "rg-iot-prod"
  location            = "westeurope"
  identity { type = "SystemAssigned" }
}

resource "azurerm_role_assignment" "uc_blob" {
  scope                = azurerm_storage_account.lake.id
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = azurerm_databricks_access_connector.uc.identity[0].principal_id
}

resource "databricks_storage_credential" "iot_prod" {
  name = "iot_prod_mi"
  azure_managed_identity {
    access_connector_id = azurerm_databricks_access_connector.uc.id
  }
  comment = "Managed identity for the IoT prod lake"
}`,
        },
        {
          title: 'External location + grants',
          lang: 'sql',
          code: `CREATE EXTERNAL LOCATION IF NOT EXISTS iot_landing
URL 'abfss://landing@ikeaiotprod.dfs.core.windows.net/'
WITH (STORAGE CREDENTIAL iot_prod_mi)
COMMENT 'IoT Hub / Event Hubs Capture landing zone';

GRANT READ FILES ON EXTERNAL LOCATION iot_landing TO \`iot-ingest-sp\`;
GRANT CREATE EXTERNAL VOLUME ON EXTERNAL LOCATION iot_landing TO \`iot-data-platform\`;

-- Validate access from SQL
LIST 'abfss://landing@ikeaiotprod.dfs.core.windows.net/bms/' LIMIT 10;`,
        },
      ],
      output: `Terraform creates an Azure access connector with a managed identity, gives it blob access on the lake storage account, and registers it in Unity Catalog as \`iot_prod_mi\`. The SQL creates an external location on the landing container, lets the ingestion service principal read files there and the platform group create external volumes. \`LIST\` works only for principals with READ FILES — others get a permission error even though the identity itself has access.`,
      questions: [
        {
          q: 'What is a storage credential vs an external location?',
          a: 'A storage credential is a UC object wrapping a cloud identity (managed identity, IAM role, GCP service account) that can access storage. An external location combines a credential with a specific path and is what you grant READ FILES / WRITE FILES / CREATE EXTERNAL TABLE on.',
        },
        {
          q: 'Why are external locations better than mounts?',
          a: 'No secrets in Spark config, per-group grants instead of workspace-wide access, audit logs and lineage, and consistent behavior across workspaces.',
        },
        {
          q: 'How does Databricks access ADLS without keys?',
          a: 'Through an Access Connector\'s managed identity granted a storage RBAC role; UC uses it to vend short-lived credentials to compute for authorized operations.',
        },
      ],
      spoken: `"A storage credential in Unity Catalog wraps a cloud identity — on Azure a managed identity through an access connector, on AWS an IAM role — so there are no storage keys anywhere. An external location pairs that credential with a path, like our landing container, and I grant READ FILES or CREATE EXTERNAL VOLUME on it to specific groups or service principals. That replaces the old mounts with secrets, and every access is audited. I create credentials with Terraform and keep a few broad locations, governing finer access through tables and volumes."`,
      mistakes: [
        'Creating one external location per small folder — hard to manage; use broader locations and govern with volumes/tables.',
        'Granting the access connector Owner rights on the whole subscription instead of a data role on the storage account.',
        'Follow-up trap: "If the managed identity can read the bucket, can every Databricks user?" No — UC only uses it for principals granted on the external location or the objects inside it.',
      ],
      takeaway: 'Storage credential = identity, external location = identity + path, grants = who may use it; no keys in code.',
      tags: ['external location', 'storage credential', 'managed identity', 'iam role', 'access connector'],
    },
    {
      id: 'databricks-sql-dashboards',
      title: 'Databricks SQL, Dashboards, Alerts & Serving Data to Apps',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'SQL warehouses power the SQL editor, AI/BI dashboards, alerts, Genie and BI tools (Power BI via JDBC/ODBC); apps can query gold tables via the SQL drivers or Statement Execution API.',
      what: `**Databricks SQL (DBSQL)** is the analytics side of Databricks:
- **SQL warehouse**: compute for SQL (serverless recommended).
- **SQL editor**: write queries, see results and charts, save queries.
- **AI/BI dashboards** (previously "Lakeview dashboards"; the older "legacy dashboards" are retired): build charts and KPI tiles from datasets, add filters, schedule refresh and email subscriptions, share with users.
- **Alerts**: run a query on a schedule and notify (email/Teams/Slack/webhook) when a condition is true — e.g. "any building's CO₂ > 1200 ppm in the last hour".
- **Genie**: ask questions in natural language over curated tables ("Which 5 stores used most energy per m² last month?").
- **Query history & query profile**: see each query's time, rows, files read/pruned.

External tools connect with **JDBC/ODBC**: Power BI, Tableau, Looker. Power BI is a likely choice at IKEA; Databricks has a native Power BI connector and a "Publish to Power BI" option.

#### Deeper version
- For **web apps** (the JD mentions React front-ends and APIs over building data): a backend (Node/Python) can query gold tables through the **Databricks SQL driver** (Node: \`@databricks/sql\`; Python: \`databricks-sql-connector\`) or the **SQL Statement Execution REST API**, authenticated as a **service principal**. For low-latency, high-QPS lookups, serve from an operational store instead (e.g. **Lakebase**, Databricks' managed Postgres, or sync to your own Postgres/Cosmos DB/Redis — check current product status), because warehouses aren't built for thousands of tiny queries per second.
- **Databricks Apps** can host a small Streamlit/Dash/Node app inside the workspace with built-in auth (check current support).
- Performance: warehouse **size** = power per query; **min/max clusters** = concurrency. Results cache, Photon, liquid clustering and materialized views (\`CREATE MATERIALIZED VIEW\`) keep dashboards fast.
- **Parameterised queries** (\`:building_id\`) avoid SQL injection.
- Governance: dashboards run as the viewer or with embedded credentials of the publisher — row filters apply accordingly; check sharing settings.
- **Metric views** (newer) define KPIs like "energy intensity kWh/m²" once in UC for consistent use in dashboards and Genie — check availability.`,
      why: `The business value of the platform is insights: energy dashboards for store managers, occupancy reports for workplace teams, ESG reporting. DBSQL serves those directly from gold Delta tables without copying data into another warehouse, and a MERN-style app can read the same governed tables.`,
      analogy: `Gold tables are the **finished goods in the warehouse**. The SQL warehouse is the **shop counter**: dashboards are shop-window displays, alerts are the alarm that rings when stock is low, Genie is a shop assistant you can just ask, and Power BI is a partner shop picking up goods through the back door (JDBC).`,
      code: [
        {
          title: 'Alert query: rooms with poor air quality',
          lang: 'sql',
          code: `-- Saved query used by an alert (trigger when rows > 0), scheduled every 15 min
SELECT building_id, zone_id, max(value) AS max_co2_ppm
FROM iot_prod.silver.readings
WHERE metric = 'co2_ppm'
  AND ts >= current_timestamp() - INTERVAL 1 HOUR
GROUP BY building_id, zone_id
HAVING max(value) > 1200
ORDER BY max_co2_ppm DESC;

-- Fast dashboard source: precomputed and refreshed
CREATE OR REPLACE MATERIALIZED VIEW iot_prod.gold.energy_intensity_monthly
SCHEDULE EVERY 1 DAY AS
SELECT e.building_id, b.country, date_trunc('MONTH', e.day) AS month,
       sum(e.kwh) / max(b.floor_area_m2) AS kwh_per_m2
FROM iot_prod.gold.daily_energy e
JOIN iot_prod.gold.dim_building b USING (building_id)
GROUP BY e.building_id, b.country, date_trunc('MONTH', e.day);`,
        },
        {
          title: 'Node.js API endpoint reading a gold table',
          lang: 'javascript',
          code: `// npm i @databricks/sql express   (auth as a service principal token / OAuth)
import express from 'express';
import { DBSQLClient } from '@databricks/sql';

const client = new DBSQLClient();
await client.connect({
  host: process.env.DATABRICKS_HOST,            // adb-xxxx.azuredatabricks.net
  path: process.env.DATABRICKS_WAREHOUSE_PATH,  // /sql/1.0/warehouses/abc123
  token: process.env.DATABRICKS_TOKEN,
});

const app = express();
app.get('/api/buildings/:id/energy', async (req, res) => {
  const session = await client.openSession();
  try {
    const op = await session.executeStatement(
      'SELECT day, kwh FROM iot_prod.gold.daily_energy WHERE building_id = :id ORDER BY day DESC LIMIT 30',
      { namedParameters: { id: req.params.id } }   // parameterised: no SQL injection
    );
    res.json(await op.fetchAll());
    await op.close();
  } finally {
    await session.close();
  }
});
app.listen(3000);`,
        },
      ],
      output: `The alert query returns zones whose CO₂ exceeded 1200 ppm in the last hour; an alert configured as "row count > 0" emails the facility team every time it fires. The materialized view precomputes monthly energy intensity per building so a Power BI or AI/BI dashboard reads a tiny table instead of scanning daily data. The Express endpoint returns the last 30 days of kWh for a building as JSON, querying the governed gold table through a SQL warehouse with a parameterised statement (check the driver docs for the exact parameter API of your version).`,
      questions: [
        {
          q: 'What is a SQL warehouse and how do you size it?',
          a: 'SQL-only compute for DBSQL and BI tools. Size (T-shirt) sets per-query power; min/max clusters set concurrency scaling. Serverless is recommended for fast start and auto-stop.',
        },
        {
          q: 'How would Power BI connect to Databricks?',
          a: 'Via the Databricks connector (JDBC/ODBC under the hood) to a SQL warehouse, using import or DirectQuery, authenticated with Entra ID / OAuth; UC permissions and row filters apply.',
        },
        {
          q: 'How would a web app read lakehouse data?',
          a: 'For moderate traffic, query gold tables through the SQL driver or Statement Execution API as a service principal. For high-QPS low-latency lookups, sync gold data to an operational database (e.g. Lakebase/Postgres) or a cache and serve from there.',
        },
      ],
      spoken: `"Databricks SQL gives SQL warehouses — I'd use serverless — plus the SQL editor, AI/BI dashboards, alerts and Genie for natural-language questions. For building energy dashboards I'd precompute gold materialized views, set alerts for things like CO₂ thresholds, and connect Power BI through the Databricks connector so Unity Catalog permissions still apply. For a React front-end, a Node API can query gold tables through the Databricks SQL driver with parameterised queries as a service principal, and for high-traffic lookups I'd sync to an operational database."`,
      mistakes: [
        'Pointing a high-traffic public API straight at a SQL warehouse for per-request queries — latency and cost suffer; cache or sync to an OLTP store.',
        'Building dashboards on raw silver tables with billions of rows instead of gold aggregates/materialized views.',
        'String-concatenating user input into SQL in an API — use named parameters.',
        'Follow-up trap: "Classic vs serverless warehouse?" Serverless starts in seconds and includes compute cost in DBUs; classic runs in your account and starts slower. Pro/classic may be needed only for special networking.',
      ],
      takeaway: 'DBSQL turns gold tables into dashboards, alerts, Genie answers and BI/app data — fast with serverless warehouses and materialized views.',
      tags: ['databricks sql', 'dashboards', 'alerts', 'power bi', 'genie', 'jdbc', 'api'],
    },
    {
      id: 'delta-sharing',
      title: 'Delta Sharing (Sharing Data Without Copying)',
      level: 'intermediate',
      priority: 'good',
      frequency: 'occasional',
      summary: 'An open protocol to share live Delta tables (and views, volumes, models) with other Databricks accounts or any client (pandas, Power BI, Spark) without copying data or giving storage access.',
      what: `**Delta Sharing** lets you share tables with someone **outside your account** — a partner, another IKEA business unit, an ESG auditor — **without making copies** or giving them your storage keys.

Objects:
- **Share**: a named collection of tables/views/volumes/models you want to share.
- **Recipient**: who receives it.
- **Provider**: the sharer (you, from the recipient's point of view).

Two modes:
- **Databricks-to-Databricks (D2D)**: the recipient uses Databricks with Unity Catalog; they mount the share as a read-only **catalog**. Supports tables, views, volumes, models, notebooks, change data feed, streaming.
- **Open sharing**: the recipient uses any client (Python \`delta-sharing\` library/pandas, Spark, Power BI, Tableau...). They get a credential file (bearer token, or OIDC federation in newer versions) and read via the open REST protocol.

#### Deeper version
- The data isn't copied: the sharing server checks permissions and hands the client **short-lived pre-signed URLs** to the actual Parquet files. Recipients always see the **latest version** (or a pinned version / history if shared).
- Share **subsets**: partition filters (\`PARTITION (country = 'SE')\`) or share **views** (D2D) to limit rows/columns; aliases hide internal names.
- Audit: every access is logged in \`system.access.audit\`.
- Egress costs: cross-region/cross-cloud reads incur data transfer charges — consider replicating near the recipient for heavy use.
- Related: **Databricks Marketplace** (publish data products via Delta Sharing) and **Clean Rooms** (joint analysis without either side seeing raw data).
- Inside the same metastore you don't need Delta Sharing — just grants. Across regions/metastores within one company, D2D sharing is the standard approach.`,
      why: `Building data has many consumers: landlords, energy providers, ESG reporting partners, other Ingka units on separate Databricks accounts. Exporting CSVs over SFTP creates stale copies and security risks. Delta Sharing gives live, governed, audited read access.`,
      analogy: `Instead of photocopying your reports and mailing them (exports), you give the partner a **visitor badge to a read-only viewing room**: they always see the latest version, can't change anything, and the badge can be revoked any time — and every visit is logged.`,
      code: [
        {
          title: 'Provider side: share Swedish energy data with an ESG partner',
          lang: 'sql',
          code: `CREATE SHARE IF NOT EXISTS esg_energy_share COMMENT 'Monthly energy for ESG reporting';

ALTER SHARE esg_energy_share
  ADD TABLE iot_prod.gold.monthly_energy
  AS esg.monthly_energy;                       -- alias hides internal naming

-- Open sharing recipient (non-Databricks): gives an activation link to download credentials
CREATE RECIPIENT IF NOT EXISTS esg_partner_ab COMMENT 'External ESG auditor';

-- Databricks-to-Databricks recipient would use their metastore sharing identifier:
-- CREATE RECIPIENT ingka_centres USING ID 'azure:westeurope:<their-metastore-uuid>';

GRANT SELECT ON SHARE esg_energy_share TO RECIPIENT esg_partner_ab;

SHOW GRANTS ON SHARE esg_energy_share;`,
        },
        {
          title: 'Recipient side (open sharing, plain Python)',
          lang: 'python',
          code: `# pip install delta-sharing
import delta_sharing

profile = "/path/to/config.share"        # credential file from the activation link
client = delta_sharing.SharingClient(profile)
print(client.list_all_tables())

df = delta_sharing.load_as_pandas(f"{profile}#esg_energy_share.esg.monthly_energy")
print(df.groupby("country")["kwh"].sum())`,
        },
      ],
      output: `The provider creates a share with one gold table exposed as \`esg.monthly_energy\`, creates a recipient and grants it SELECT. The recipient downloads a \`config.share\` credential file once, lists available tables and loads the data straight into pandas — reading Parquet files via short-lived URLs, without access to the storage account. Revoking the grant or the recipient stops access immediately.`,
      questions: [
        {
          q: 'What is Delta Sharing?',
          a: 'An open protocol for secure, live data sharing: providers create shares of tables/views/volumes/models and grant them to recipients, who read the data without copies via pre-signed URLs — in Databricks (D2D) or any client (open sharing).',
        },
        {
          q: 'D2D vs open sharing?',
          a: 'D2D: recipient has Databricks + UC, mounts the share as a catalog, richer object support and identity-based auth. Open: any tool using a bearer token/OIDC credential via the open REST protocol.',
        },
        {
          q: 'How do you share only part of a table?',
          a: 'Share a view (D2D), use partition filters when adding the table, or create a dedicated gold table/view with only the allowed rows and columns.',
        },
      ],
      spoken: `"Delta Sharing is an open protocol for sharing live data without copying it. I create a share, add tables or views, create a recipient and grant SELECT on the share. Another Databricks account mounts it as a read-only catalog; a non-Databricks partner gets a credential file and reads with pandas, Spark or Power BI. Under the hood the server gives short-lived URLs to the Parquet files, so they never get storage keys, access is audited and revocable. I'd use it for ESG partners or other Ingka units instead of CSV exports."`,
      mistakes: [
        'Using Delta Sharing between teams in the same metastore — plain grants are simpler.',
        'Sharing a whole silver table with personal data instead of a purpose-built gold view.',
        'Follow-up trap: "Who pays for compute?" The recipient — they read with their own compute. The provider pays storage and possibly egress.',
      ],
      takeaway: 'Delta Sharing = live, read-only, audited data sharing across organisations and tools, with no copies and no storage keys.',
      tags: ['delta sharing', 'data sharing', 'recipients', 'marketplace', 'clean rooms'],
    },
    {
      id: 'lineage-audit-monitoring',
      title: 'Lineage, Audit Logs, System Tables & Monitoring Jobs',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Unity Catalog captures table/column lineage and audit events automatically; system tables (billing, access, lakeflow, query, compute) let you monitor cost, failures and usage with SQL.',
      what: `Running a platform means answering: **where did this number come from?** (lineage), **who accessed what?** (audit), **what failed last night and what did it cost?** (monitoring).

- **Lineage**: Unity Catalog automatically records which tables/columns were read to produce which tables, by which notebook/job/pipeline/dashboard — shown as a graph in Catalog Explorer and queryable in system tables.
- **Audit logs**: every UC action (read table, grant, create, share access) and workspace event, with user, time, IP.
- **System tables**: read-only tables in the \`system\` catalog that Databricks fills for you, e.g.:
  - \`system.billing.usage\`, \`system.billing.list_prices\` — DBU usage and prices.
  - \`system.access.audit\`, \`system.access.table_lineage\`, \`system.access.column_lineage\`.
  - \`system.lakeflow.*\` — jobs, job runs, task runs (names/preview status — check docs).
  - \`system.compute.*\` — clusters, node types, utilisation; \`system.query.history\` — SQL warehouse queries.

**Monitoring jobs**: job run UI (Gantt of tasks), failure/duration notifications, streaming progress, pipeline event logs, and system-table dashboards.

#### Deeper version
- Enable system schemas per metastore (account admin), and grant \`SELECT\` on them to the platform team only — they contain sensitive usage data.
- Lineage is captured for UC-enabled compute and most operations; some paths (e.g. external engines writing files directly) aren't tracked.
- **Data quality monitoring** (formerly *Lakehouse Monitoring*): attach a monitor to a table to track profile metrics, drift, freshness and anomalies over time, with generated dashboards — check current naming and features.
- **Declarative pipeline event log**: query expectation pass/fail rates per table per update.
- **Streaming**: \`StreamingQueryListener\` or \`query.lastProgress\` metrics (input rate, processing rate, batch duration, state size) — push to a monitoring table or Azure Monitor/Datadog.
- **Alerting stack**: job notifications for failures; SQL alerts on system tables for SLA (freshness: "max(ts) in silver older than 30 min"), cost anomalies, and failure counts; integrate with Teams/PagerDuty via webhooks.
- **Freshness/SLA checks** are a must for IoT: a gateway can silently stop sending — monitor "devices with no reading in 1 hour".`,
      why: `Facility managers will ask "why did energy jump in store 123?" — lineage tells you which pipeline and source fed the number. Security and GDPR require proof of who accessed personal data. Finance asks what the platform costs per site or team. On-call needs to know quickly what failed. System tables answer all of these with plain SQL.`,
      analogy: `Lineage is the **supply-chain label** on a product: which factory and raw materials it came from. Audit logs are the **CCTV and visitor book**. System tables are the **building management dashboard** of the data platform itself — energy (DBUs) used, doors opened, machines running.`,
      code: [
        {
          title: 'Cost per job and failed runs from system tables',
          lang: 'sql',
          code: `-- Estimated cost per job over the last 30 days
SELECT u.usage_metadata.job_id AS job_id,
       round(sum(u.usage_quantity * p.pricing.default), 2) AS est_list_cost
FROM system.billing.usage u
JOIN system.billing.list_prices p
  ON u.sku_name = p.sku_name
 AND u.usage_start_time >= p.price_start_time
 AND (p.price_end_time IS NULL OR u.usage_start_time < p.price_end_time)
WHERE u.usage_date >= current_date() - INTERVAL 30 DAYS
  AND u.usage_metadata.job_id IS NOT NULL
GROUP BY 1
ORDER BY est_list_cost DESC
LIMIT 20;

-- Failed job runs in the last 24 hours (table is in system.lakeflow; check column names in your release)
SELECT job_id, run_id, result_state, period_start_time, period_end_time
FROM system.lakeflow.job_run_timeline
WHERE result_state = 'FAILED'
  AND period_start_time >= current_timestamp() - INTERVAL 24 HOURS;`,
        },
        {
          title: 'Lineage, audit and data freshness',
          lang: 'sql',
          code: `-- What feeds the daily energy gold table?
SELECT DISTINCT source_table_full_name, entity_type, entity_id
FROM system.access.table_lineage
WHERE target_table_full_name = 'iot_prod.gold.daily_energy'
  AND event_date >= current_date() - INTERVAL 7 DAYS;

-- Who read the badge events table this week?
SELECT event_time, user_identity.email, action_name
FROM system.access.audit
WHERE service_name = 'unityCatalog'
  AND request_params.full_name_arg = 'iot_prod.silver.badge_events'
  AND event_date >= current_date() - INTERVAL 7 DAYS;

-- Freshness alert: devices silent for more than an hour
SELECT building_id, device_id, max(ts) AS last_seen
FROM iot_prod.silver.readings
WHERE ts >= current_timestamp() - INTERVAL 1 DAY
GROUP BY building_id, device_id
HAVING max(ts) < current_timestamp() - INTERVAL 1 HOUR;`,
        },
      ],
      output: `The first query ranks jobs by estimated list-price cost — often a single forgotten streaming job or an over-sized cluster tops the list. The second lists failed runs for the on-call dashboard. The lineage query shows which silver tables and which job/pipeline (entity) produced the gold table. The audit query lists every user who accessed badge data — evidence for a GDPR or security review. The freshness query, saved as a SQL alert, notifies the team when sensors stop reporting.`,
      questions: [
        {
          q: 'How do you find out where a gold table\'s data comes from?',
          a: 'Unity Catalog lineage: the Lineage tab in Catalog Explorer, or `system.access.table_lineage` / `column_lineage`, which record source tables, target tables and the job/notebook/pipeline that ran.',
        },
        {
          q: 'How do you monitor Databricks costs?',
          a: '`system.billing.usage` joined to `list_prices`, grouped by job, cluster, warehouse, tags or user; plus budgets and cost dashboards. Enforce tags with cluster policies so cost can be attributed.',
        },
        {
          q: 'How do you monitor production pipelines?',
          a: 'Job failure and duration notifications, retries, pipeline event logs for data-quality metrics, streaming progress metrics, SQL alerts on freshness and row counts, system tables for run history, and data quality monitors for drift.',
        },
      ],
      spoken: `"Unity Catalog records lineage automatically, at table and column level, so I can see exactly which pipeline and source tables produced a gold KPI. Audit events go to system.access.audit, which I use for security and GDPR evidence. For operations I use system tables: billing usage joined to list prices for cost per job or tag, lakeflow tables for failed runs, query history for slow dashboards. On top I set job notifications, pipeline expectation metrics, and SQL alerts on data freshness — like devices with no reading in an hour."`,
      mistakes: [
        'Monitoring only job success — a job can succeed while a gateway sent no data. Add freshness and volume checks.',
        'Giving everyone access to system tables — they reveal usage patterns and user emails.',
        'Not tagging compute, then being unable to split cost per project or site.',
        'Follow-up trap: "Are system tables real-time?" No — there is latency (minutes to hours depending on the table); don\'t use them for second-level alerting.',
      ],
      takeaway: 'Lineage + audit + system tables give you provenance, compliance evidence, cost and reliability monitoring — all with SQL.',
      tags: ['lineage', 'audit', 'system tables', 'monitoring', 'billing', 'observability'],
    },
    {
      id: 'asset-bundles-cicd',
      title: 'CI/CD: Databricks Asset Bundles, CLI & Terraform',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Define jobs, pipelines and their code in a databricks.yml bundle with per-environment targets; validate and deploy with the Databricks CLI from GitHub Actions/Azure DevOps; use Terraform for workspaces and Unity Catalog infrastructure.',
      what: `**CI/CD** = Continuous Integration (test every change automatically) and Continuous Delivery/Deployment (ship tested changes to environments automatically).

On Databricks you deploy two kinds of things:
1. **Platform infrastructure**: workspaces, networking, Unity Catalog metastore, catalogs, storage credentials, groups, cluster policies → usually **Terraform** (the \`databricks/databricks\` provider plus azurerm/aws/google providers).
2. **Data products**: notebooks, Python packages, jobs, pipelines, dashboards → **Databricks Asset Bundles (DABs)**.

A **bundle** is a project folder with a \`databricks.yml\` file that describes:
- \`bundle\`: name.
- \`resources\`: jobs, pipelines, dashboards, models, schemas, volumes... (YAML, same shape as the REST API).
- \`variables\`: e.g. catalog name.
- \`targets\`: environments (dev, test, prod) with their workspace URL, variable values, permissions and run-as identity.

The **Databricks CLI** works with bundles: \`databricks bundle validate\`, \`deploy -t prod\`, \`run -t dev <job>\`, \`destroy\`.

#### Deeper version
- **Target modes**: \`mode: development\` prefixes resource names with \`[dev yourname]\`, pauses schedules, and deploys to your user folder — every developer gets an isolated copy. \`mode: production\` enforces checks (e.g. run-as, no personal paths).
- **CI pipeline** (GitHub Actions / Azure DevOps / GitLab):
  1. On pull request: lint, **unit tests** with pytest (logic in Python modules, local Spark or Databricks Connect), \`bundle validate\`, deploy to a **dev/test** target and run integration tests on small sample data.
  2. On merge to main: deploy to **staging/test**, run end-to-end job, then (with approval) deploy to **prod**.
- **Auth in CI**: a **service principal** with **OAuth M2M** (\`DATABRICKS_CLIENT_ID\` / \`DATABRICKS_CLIENT_SECRET\`) or workload identity federation (OIDC from GitHub/Azure DevOps — no stored secret; check current support). Never personal access tokens of a human.
- **Build artifacts**: package shared code as a **Python wheel** built by the bundle (\`artifacts\`) and attach it to tasks.
- Bundles keep deployment state in the workspace; \`databricks bundle deploy\` is incremental. Historically the bundle engine used Terraform under the hood; a direct deployment engine has been introduced — implementation details may change, check docs (also check for any product renaming).
- Data/schema changes (ALTER TABLE, new columns) need their own migration step — a job task that runs idempotent DDL, versioned in Git.
- Promote **code**, not data: prod jobs read prod catalogs via the \`catalog\` variable.`,
      why: `Without CI/CD, people edit production notebooks in the UI, jobs differ between environments and nobody knows what's deployed. The JD explicitly asks for CI/CD (GitHub Actions, Azure DevOps, GitLab), Terraform and automated testing. Bundles make Databricks resources reviewable, testable and repeatable like any microservice deployment you've done with Docker.`,
      analogy: `A bundle is like a **docker-compose.yml for Databricks**: one file declaring all the services (jobs, pipelines) and their config, with overrides per environment. Terraform is the **building's foundation and wiring** (workspaces, networks, security), laid once and changed rarely; bundles are the **furniture and fittings** you move in and change often.`,
      code: [
        {
          title: 'databricks.yml with dev and prod targets',
          lang: 'yaml',
          code: `bundle:
  name: building-data

include:
  - resources/*.yml          # jobs and pipelines defined in separate files

variables:
  catalog:
    description: Unity Catalog catalog to write to
    default: iot_dev

artifacts:
  building_data_whl:
    type: whl
    path: .

targets:
  dev:
    mode: development
    default: true
    workspace:
      host: https://adb-1111111111111111.1.azuredatabricks.net

  prod:
    mode: production
    workspace:
      host: https://adb-2222222222222222.2.azuredatabricks.net
      root_path: /Workspace/Shared/.bundle/\${bundle.name}/\${bundle.target}
    variables:
      catalog: iot_prod
    run_as:
      service_principal_name: "8c1f2b9e-1234-4d5e-9abc-0123456789ab"
    permissions:
      - group_name: iot-data-platform
        level: CAN_MANAGE`,
        },
        {
          title: 'GitHub Actions: test on PR, deploy on main',
          lang: 'yaml',
          code: `name: building-data-ci
on:
  pull_request:
  push:
    branches: [main]

jobs:
  test-and-deploy:
    runs-on: ubuntu-latest
    env:
      DATABRICKS_HOST: \${{ vars.DATABRICKS_HOST }}
      DATABRICKS_CLIENT_ID: \${{ secrets.DATABRICKS_CLIENT_ID }}
      DATABRICKS_CLIENT_SECRET: \${{ secrets.DATABRICKS_CLIENT_SECRET }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install -r requirements-dev.txt && pytest -q tests/
      - uses: databricks/setup-cli@main
      - run: databricks bundle validate -t prod
      - if: github.event_name == 'push'
        run: databricks bundle deploy -t prod`,
        },
        {
          title: 'Everyday CLI commands',
          lang: 'bash',
          code: `databricks bundle init                 # start from a template (e.g. default-python)
databricks bundle validate             # check YAML and references
databricks bundle deploy -t dev        # deploy your personal dev copy
databricks bundle run -t dev nightly_energy   # run a job from the bundle
databricks bundle destroy -t dev       # clean up dev resources`,
        },
      ],
      output: `In dev, \`bundle deploy\` uploads code and creates resources named like \`[dev adarsh] nightly-energy-dev\` with schedules paused, writing to \`iot_dev\`. In CI, each pull request runs pytest and validates the prod config; a merge to main deploys to the prod workspace under a shared root path, writing to \`iot_prod\`, running as the service principal, with the platform group allowed to manage the jobs. The service principal authenticates with OAuth client credentials stored as GitHub secrets.`,
      questions: [
        {
          q: 'What are Databricks Asset Bundles?',
          a: 'An infrastructure-as-code format and CLI workflow: a databricks.yml describing resources (jobs, pipelines, dashboards...), code artifacts, variables and per-environment targets, deployed with `databricks bundle deploy`.',
        },
        {
          q: 'Terraform or bundles?',
          a: 'Both: Terraform for platform infrastructure (workspaces, networking, metastore, catalogs, credentials, groups, policies); bundles for data-team code and the jobs/pipelines that run it, because they are closer to the code and support dev-mode per-user deploys.',
        },
        {
          q: 'How do you authenticate CI/CD to Databricks?',
          a: 'With a service principal using OAuth machine-to-machine credentials (client ID/secret in the CI secret store) or OIDC workload identity federation — never a human\'s personal access token.',
        },
        {
          q: 'How do you test Databricks code?',
          a: 'Put logic in Python modules and unit-test with pytest on small DataFrames (local Spark or Databricks Connect); run integration tests by deploying the bundle to a test target and running jobs on sample data; add data-quality checks (expectations) in pipelines.',
        },
      ],
      spoken: `"I split it in two. Terraform with the Databricks provider manages platform infrastructure — workspaces, networking, Unity Catalog catalogs, storage credentials, groups and cluster policies. The data code and jobs live in a Databricks Asset Bundle: a databricks.yml with resources, variables like the catalog name, and dev, test and prod targets. In GitHub Actions or Azure DevOps, pull requests run pytest and bundle validate and deploy to dev; merges deploy to test and then prod, authenticated as a service principal with OAuth. Dev mode gives every engineer an isolated copy with paused schedules."`,
      mistakes: [
        'Editing jobs in the prod UI — the next deploy overwrites it, or worse, nobody knows the real config.',
        'Using a personal access token from an employee in CI.',
        'Hard-coding catalog names in notebooks instead of passing them as parameters/variables.',
        'Follow-up trap: "How do you handle table schema changes in CI/CD?" Versioned, idempotent DDL migrations run as a job task before the pipeline, plus schema evolution where safe.',
      ],
      takeaway: 'Terraform builds the platform, Asset Bundles deploy the data code; CI runs tests and deploys per target as a service principal.',
      tags: ['cicd', 'asset bundles', 'dabs', 'databricks cli', 'terraform', 'github actions', 'azure devops'],
    },
    {
      id: 'mlflow-basics',
      title: 'MLflow on Databricks: Tracking, Models in Unity Catalog, Serving',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'MLflow tracks experiments (params, metrics, models); models are registered in Unity Catalog as catalog.schema.model with aliases like @champion; serve via Model Serving endpoints or batch-score with Spark.',
      what: `**MLflow** is an open-source tool (created by Databricks) for the machine-learning lifecycle. On Databricks it's built in.

Main parts:
- **Tracking**: each training attempt is a **run** inside an **experiment**. You log **parameters** (e.g. \`max_depth=6\`), **metrics** (e.g. \`rmse=1.8\`), and **artifacts** (plots, the model file). Compare runs in the UI. \`mlflow.autolog()\` logs most of this automatically for scikit-learn, XGBoost, etc.
- **Models**: a standard packaging format ("flavors": sklearn, xgboost, pyfunc...), with a **signature** (input/output schema).
- **Model Registry in Unity Catalog**: register a model as \`catalog.schema.model_name\` with **versions**. Mark versions with **aliases** like \`@champion\` / \`@challenger\` (aliases replaced the old "Staging/Production" stages). Same grants, lineage and audit as tables.
- **Serving**: **Model Serving** endpoints give a REST API with autoscaling; or **batch inference** over a Delta table with \`mlflow.pyfunc.spark_udf\`.

#### Deeper version
- Use cases for this role: **energy forecasting** (next-day kWh per building for HVAC scheduling), **predictive maintenance** (fault probability for chillers/AHUs from vibration, temperatures, run hours), **space utilisation** (forecast occupancy to consolidate floors), **anomaly detection** on meters.
- **Features**: build features in gold Delta tables (rolling averages, degree-days from weather, occupancy lags). Feature tables in UC + feature lookups avoid training/serving skew.
- **Reproducibility**: log the Delta table **version** used for training (time travel) and the code commit.
- **Promotion**: CI deploys training jobs; evaluation compares challenger vs champion; a job or approver moves the \`@champion\` alias. Serving endpoints and batch jobs load \`models:/catalog.schema.model@champion\`, so promotion needs no code change.
- **MLflow 3** (2025) added better GenAI tracing/evaluation and changed some APIs (e.g. \`log_model(name=...)\` instead of \`artifact_path=\`) — check which version your runtime ships.
- **Monitoring**: inference tables log endpoint requests/responses to Delta; data quality monitors track drift.
- GenAI side (nice-to-have "agentic AI" in the JD): Mosaic AI Agent Framework, vector search, AI functions like \`ai_query()\` in SQL — know they exist.`,
      why: `The JD lists ML for energy optimisation, predictive maintenance and space utilisation, plus MLflow by name. You don't need to be a data scientist, but a platform engineer must know how models are tracked, governed in Unity Catalog, promoted and served — and how pipelines feed them features.`,
      analogy: `MLflow tracking is a **lab notebook** that automatically records every experiment's recipe and result. The Unity Catalog registry is the **product catalogue**: every model version has an article number, and the sticker "\`@champion\`" marks the one on the shop floor. Serving is the **checkout counter** where customers (apps) get predictions.`,
      code: [
        {
          title: 'Train, track, register in UC, set alias, batch-score',
          lang: 'python',
          code: `import mlflow
from mlflow.tracking import MlflowClient
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from pyspark.sql import functions as F

mlflow.set_registry_uri("databricks-uc")            # registry = Unity Catalog
MODEL = "iot_prod.ml.daily_energy_forecast"

pdf = spark.table("iot_prod.gold.energy_features").toPandas()   # small, aggregated feature table
X = pdf[["avg_temp_c", "heating_degree_days", "occupancy_pct", "is_weekend", "kwh_lag_1d", "kwh_lag_7d"]]
y = pdf["kwh"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

with mlflow.start_run(run_name="gbr-v1") as run:
    params = {"n_estimators": 300, "max_depth": 4, "learning_rate": 0.05}
    model = GradientBoostingRegressor(**params).fit(X_train, y_train)
    mae = mean_absolute_error(y_test, model.predict(X_test))
    mlflow.log_params(params)
    mlflow.log_metric("mae_kwh", mae)
    info = mlflow.sklearn.log_model(
        model, name="model",                         # MLflow 2.x: artifact_path="model"
        input_example=X_train.head(5),               # infers the signature (required for UC)
        registered_model_name=MODEL)

client = MlflowClient()
client.set_registered_model_alias(MODEL, "champion", info.registered_model_version)

# Batch scoring tomorrow's features with the current champion
predict = mlflow.pyfunc.spark_udf(spark, f"models:/{MODEL}@champion")
features = spark.table("iot_prod.gold.energy_features_tomorrow")
scored = features.withColumn("predicted_kwh", predict(*[F.col(c) for c in X.columns]))
scored.write.mode("overwrite").saveAsTable("iot_prod.gold.energy_forecast")`,
        },
      ],
      output: `The run appears in the experiment UI with its parameters, the MAE metric and the logged model. The model is registered as a new version of \`iot_prod.ml.daily_energy_forecast\` in Unity Catalog (visible in Catalog Explorer with lineage to the feature table), and that version gets the \`@champion\` alias. The batch job loads whichever version is champion and writes a forecast per building into a gold table that dashboards or HVAC scheduling can use. Retraining later and moving the alias switches production without changing this code.`,
      questions: [
        {
          q: 'What does MLflow track?',
          a: 'Runs within experiments: parameters, metrics, tags, artifacts and models (with signature and environment), plus source code version — so runs are comparable and reproducible.',
        },
        {
          q: 'How are models managed in Unity Catalog?',
          a: 'Registered as catalog.schema.model with numbered versions; aliases (e.g. @champion) point to the version in use. Access is controlled by UC grants (EXECUTE to use), with lineage and audit like tables.',
        },
        {
          q: 'Real-time vs batch inference on Databricks?',
          a: 'Real-time: Model Serving endpoint (REST, autoscaling, low latency) for apps. Batch: spark_udf or ai_query over a Delta table on a schedule — cheaper for daily forecasts across all buildings.',
        },
      ],
      spoken: `"MLflow is built into Databricks. I track each training run with parameters, metrics and the model artifact, and register models in Unity Catalog as catalog.schema.model, so they get versions, permissions and lineage like tables. Instead of the old stages I use aliases like champion and challenger, and production jobs or serving endpoints load the model by alias. For building use cases like next-day energy forecasts, I'd batch-score with a Spark UDF into a gold table; for real-time fault detection I'd use a Model Serving endpoint and monitor inputs for drift."`,
      mistakes: [
        'Training on whatever the table contains today without logging the Delta version — results can\'t be reproduced.',
        'Using the workspace model registry and "Production" stage in new projects — UC registry with aliases is the current approach.',
        'Calling `toPandas()` on billions of raw readings to train — aggregate to features first, or use distributed training.',
        'Follow-up trap: "How do you prevent training/serving skew?" Compute features once in governed feature tables and use the same feature definitions for training and inference.',
      ],
      takeaway: 'MLflow tracks runs, Unity Catalog governs model versions with aliases, and models serve via endpoints or batch Spark UDFs.',
      tags: ['mlflow', 'model registry', 'model serving', 'ml', 'predictive maintenance', 'forecasting'],
    },
    {
      id: 'performance-tuning',
      title: 'Performance Tuning: Spark UI, AQE, Joins, Skew, Photon & Caching',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Find the bottleneck in the Spark UI/query profile, then fix the usual suspects: file layout and pruning, shuffles, skewed keys, bad joins, spills, Python UDFs — with AQE, broadcast joins, liquid clustering and Photon.',
      what: `When a job is slow, don't guess — **look**. The **Spark UI** (for clusters) and **query profile** (for SQL warehouses / serverless) show **jobs → stages → tasks**: how long each took, how much data was read, shuffled and **spilled** (written to disk because memory was full).

The usual suspects:
1. **Reading too much**: no file pruning (bad layout, no clustering), too many small files, reading all columns (\`SELECT *\`).
2. **Shuffles**: big \`groupBy\`/\`join\`/\`distinct\` moving lots of data.
3. **Skew**: one key (e.g. one huge building or a device spamming readings) makes one task 100× slower than others.
4. **Wrong join strategy**: shuffling a big table to join with a tiny dimension table instead of **broadcasting** the small one.
5. **Python UDFs**, \`collect()\`, row loops.
6. **Spill**: partitions too large for memory.

#### Deeper version
- **AQE (Adaptive Query Execution)**, on by default since Spark 3.2: re-optimises at runtime using real statistics — **coalesces** small shuffle partitions, switches **sort-merge join → broadcast join** when one side turns out small, and **splits skewed partitions**.
- **Broadcast join**: copies a small table to every worker; no shuffle of the big side. Automatic below \`spark.sql.autoBroadcastJoinThreshold\` (10 MB default in Spark; Databricks may adapt it), or force with \`F.broadcast(dim)\` / \`/*+ BROADCAST(d) */\`.
- **Shuffle partitions**: \`spark.sql.shuffle.partitions\` defaults to 200; with AQE coalescing and Databricks' auto-optimized shuffle this rarely needs manual tuning, but huge shuffles may need more partitions.
- **Skew fixes**: AQE skew join; filter out junk keys (NULL device_id); **salting** (add a random suffix to the hot key, aggregate in two steps).
- **Data layout**: liquid clustering on filter/join keys, OPTIMIZE, stats on the right columns; check "files pruned" in the profile.
- **Photon**: vectorised C++ engine; big gains for scans, joins, aggregations, MERGE. Python UDFs and RDD code don't benefit.
- **Caching**: the **disk cache** (formerly Delta cache) automatically caches remote Parquet on local SSDs of suitable instance types; \`df.cache()\` only when reused multiple times in one job.
- **Cluster sizing**: memory-optimised nodes for big joins/state, compute-optimised for CPU-heavy parsing; more cores only help if there are enough partitions/tasks.
- **Time-series specifics**: pre-aggregate early (minute → 15-min) before joins; use range filters on \`ts\` so pruning works; avoid exploding wide JSON more than needed.
- **Streaming**: increase trigger interval to make bigger, more efficient batches; RocksDB state store; watch state size.`,
      why: `Slow pipelines miss SLAs ("dashboards must be fresh by 07:00 in every timezone") and cost more DBUs. Interviewers love "a job got slow, what do you do?" — they want a methodical approach and concrete fixes, not "add more nodes".`,
      analogy: `Tuning is like fixing a **slow warehouse checkout**. First watch the queues (Spark UI). If one cashier has a huge line (skew), split that customer's trolley. If staff keep running across the warehouse to swap items (shuffle), give everyone a copy of the small price list (broadcast). If shelves are badly organised (file layout), re-shelve so pickers skip whole aisles (pruning).`,
      code: [
        {
          title: 'Broadcast a small dimension, check the plan, handle skew',
          lang: 'python',
          code: `from pyspark.sql import functions as F

readings = spark.table("iot_prod.silver.readings").where("ts >= '2026-12-01'")   # billions of rows
devices = spark.table("iot_prod.silver.dim_device").where("is_current")          # ~200k rows

# 1) Broadcast the small side: no shuffle of the big table
joined = readings.join(F.broadcast(devices), "device_id")
joined.explain()   # look for BroadcastHashJoin (good) vs SortMergeJoin + Exchange

# 2) AQE settings (defaults on in recent runtimes - shown for clarity)
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

# 3) Manual salting for a skewed aggregation (one gateway floods readings)
SALT = 16
salted = (joined
    .withColumn("salt", (F.rand() * SALT).cast("int"))
    .groupBy("building_id", "metric", "salt")
    .agg(F.sum("value").alias("partial_sum"), F.count("*").alias("partial_n")))
result = (salted.groupBy("building_id", "metric")
    .agg((F.sum("partial_sum") / F.sum("partial_n")).alias("avg_value")))`,
        },
        {
          title: 'SQL side: check pruning and fix layout',
          lang: 'sql',
          code: `-- Is the query pruning files? Check the query profile: "files read" vs "files pruned"
SELECT building_id, avg(value)
FROM iot_prod.silver.readings
WHERE building_id = 'B7' AND ts >= '2026-12-01'
GROUP BY building_id;

-- If not, cluster on the filter columns and compact
ALTER TABLE iot_prod.silver.readings CLUSTER BY (building_id, ts);
OPTIMIZE iot_prod.silver.readings;
ANALYZE TABLE iot_prod.silver.readings COMPUTE STATISTICS FOR ALL COLUMNS;  -- helps the optimizer`,
        },
      ],
      output: `\`explain()\` should show \`BroadcastHashJoin\` with the devices table broadcast — the billions of readings are joined in place without a shuffle. AQE settings are already defaults on modern runtimes. Salting spreads the flooding gateway's rows over 16 tasks, then a cheap second aggregation combines partial sums — no single straggler task. In SQL, after clustering and OPTIMIZE, the query profile for building B7 shows most files pruned, and runtime drops accordingly.`,
      questions: [
        {
          q: 'A Spark job that took 10 minutes now takes 2 hours. How do you debug it?',
          a: 'Compare runs in the Spark UI/query profile: which stage got slower, input size, shuffle size, spill, task time distribution (skew). Check data volume growth, small files, lost pruning (new filter pattern), join strategy changes, and cluster changes. Fix the specific cause (layout, broadcast, skew, partitions) rather than just adding nodes.',
        },
        {
          q: 'What is AQE?',
          a: 'Adaptive Query Execution: Spark re-plans during execution using runtime statistics — coalescing shuffle partitions, converting to broadcast joins, and splitting skewed partitions. On by default in Spark 3.2+.',
        },
        {
          q: 'How do you handle data skew?',
          a: 'Identify it via task duration/size in the Spark UI; enable AQE skew join; filter or separately handle hot/null keys; broadcast the small side; or salt the hot key and aggregate in two phases.',
        },
        {
          q: 'When does a broadcast join help?',
          a: 'When one side is small enough to fit in executor memory (typically up to tens/hundreds of MB): it avoids shuffling the large side. Broadcasting something too big causes driver/executor OOM.',
        },
      ],
      spoken: `"I start in the Spark UI or query profile: which stage is slow, how much is read, shuffled or spilled, and whether one task takes much longer than the rest. Then I fix the actual cause. Too much data read means bad layout — I cluster on filter columns and compact. Big shuffles against small dimension tables become broadcast joins. Skew from one busy gateway I handle with AQE skew join or salting. I replace Python UDFs with built-ins and enable Photon for heavy SQL. Adding nodes is the last step, not the first."`,
      mistakes: [
        'Throwing more workers at a skewed job — the single hot task stays slow.',
        'Forcing broadcast on a table that is actually large — out-of-memory errors.',
        'Caching everything "for speed" — wastes memory and can slow jobs.',
        'Follow-up trap: "What is spill?" When a task\'s data doesn\'t fit in memory, Spark writes intermediate data to disk — visible as "spill (memory/disk)" in the UI; fix with more/smaller partitions or bigger-memory nodes.',
      ],
      takeaway: 'Measure in the Spark UI, then fix layout, shuffles, joins and skew — AQE, broadcast, clustering and Photon do most of the work.',
      tags: ['performance', 'spark ui', 'aqe', 'skew', 'broadcast join', 'photon', 'spill'],
    },
    {
      id: 'cost-optimisation',
      title: 'Cost Optimisation on Databricks',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Pay less by using the right compute (job/serverless, not all-purpose), auto-termination, policies and tags, spot instances, right-sizing, Photon, efficient layouts, sensible streaming triggers and system-table cost monitoring.',
      what: `Databricks cost = **DBUs** (Databricks) + **cloud VMs** (classic compute) + **storage** + **network**. The biggest levers:

1. **Right compute type**: production on **job compute** or **serverless jobs**, never all-purpose clusters. SQL on serverless warehouses that auto-stop.
2. **Auto-termination** on interactive clusters (e.g. 20–30 min).
3. **Cluster policies**: cap sizes, force auto-termination and **cost tags**.
4. **Spot / preemptible instances** for workers of fault-tolerant batch jobs (keep driver on-demand).
5. **Right-size**: watch utilisation; smaller clusters for small jobs; autoscaling for variable load.
6. **Do less work**: incremental processing (Auto Loader, CDF, streaming tables, materialized views) instead of full reloads; prune with clustering; avoid \`SELECT *\`.
7. **Streaming cadence**: \`availableNow\` every 15 min instead of a 24/7 cluster if the SLA allows.
8. **Storage hygiene**: VACUUM, lifecycle rules on raw landing (move to cool/archive tiers), don't keep endless duplicates.
9. **Monitor**: \`system.billing.usage\` dashboards per tag/job/user, budgets and alerts.

#### Deeper version
- **Photon** has a higher DBU rate but often finishes 2–3× faster on SQL-heavy workloads, lowering total cost — measure per job.
- **Serverless**: no idle cost and no VM bill, but a higher DBU rate; great for spiky, short or interactive workloads; for long, steady heavy jobs compare with classic job compute + spot.
- **Pools** reduce start time but idle instances in a pool still cost VM money (not DBUs) — set min idle to 0 unless needed.
- **SQL warehouses**: auto-stop (serverless can go to a few minutes), right size, avoid many tiny always-on warehouses — share one per workload class.
- **Declarative pipelines**: triggered mode vs continuous; choose the edition needed (expectations need Advanced on classic); serverless pipelines.
- **Data transfer**: keep compute and storage in the same region; Delta Sharing across regions incurs egress.
- **Chargeback/showback**: tag by \`project\`, \`site\`, \`team\`, \`env\`; budgets in the account console.
- **Predictive optimization** spends some DBUs on maintenance but usually saves more in query cost.`,
      why: `With hundreds of buildings streaming data, a careless design (24/7 streaming clusters per source, interactive clusters left on, full reloads every hour) can cost many times more than necessary. The JD lists cost as an explicit responsibility; showing concrete levers and how you'd measure them is a strong signal.`,
      analogy: `It's **energy management for your data platform** — the same thing IKEA does for its buildings: switch off lights in empty rooms (auto-termination), use the right-sized equipment (right compute), run heavy machines at off-peak tariffs (spot, scheduled batch), insulate (efficient layout so less work is done), and install smart meters (system tables with tags) so you know where the energy goes.`,
      code: [
        {
          title: 'Cost per team/project from tags (system tables)',
          lang: 'sql',
          code: `SELECT u.custom_tags['project'] AS project,
       u.billing_origin_product      AS product,       -- JOBS, SQL, INTERACTIVE, DLT, ...
       round(sum(u.usage_quantity), 1) AS dbus,
       round(sum(u.usage_quantity * p.pricing.default), 0) AS est_list_cost
FROM system.billing.usage u
JOIN system.billing.list_prices p
  ON u.sku_name = p.sku_name
 AND u.usage_start_time >= p.price_start_time
 AND (p.price_end_time IS NULL OR u.usage_start_time < p.price_end_time)
WHERE u.usage_date >= date_trunc('MONTH', current_date())
GROUP BY 1, 2
ORDER BY est_list_cost DESC;`,
        },
        {
          title: 'Job cluster with spot workers and on-demand driver (Azure)',
          lang: 'json',
          code: `{
  "spark_version": "16.4.x-scala2.12",
  "node_type_id": "Standard_D8ds_v5",
  "autoscale": { "min_workers": 1, "max_workers": 6 },
  "azure_attributes": {
    "first_on_demand": 1,
    "availability": "SPOT_WITH_FALLBACK_AZURE",
    "spot_bid_max_price": -1
  },
  "custom_tags": { "project": "building-energy", "env": "prod" }
}`,
        },
      ],
      output: `The query shows month-to-date estimated list cost per project and product — e.g. you might find \`INTERACTIVE\` spend on the energy project larger than \`JOBS\`, a sign people run production on all-purpose clusters. (\`billing_origin_product\` and tag columns exist in current system tables; check exact names in your release.) The cluster config keeps the first node (the driver) on-demand and uses spot VMs for workers, falling back to on-demand if spot capacity disappears — typically a large VM cost saving for batch jobs.`,
      questions: [
        {
          q: 'How would you reduce Databricks costs?',
          a: 'Move production to job/serverless compute, enforce auto-termination and tags with cluster policies, use spot for batch workers, right-size and autoscale, make pipelines incremental, tune file layout, choose streaming triggers by SLA, vacuum and tier storage, and monitor spend with system tables and budgets.',
        },
        {
          q: 'Is serverless cheaper?',
          a: 'It depends: no idle time and no VM management make it cheaper for short, spiky or interactive work; for long, steady heavy jobs classic job compute with spot can be cheaper. Measure with system.billing.',
        },
        {
          q: 'Does Photon increase cost?',
          a: 'It has a higher DBU rate per hour, but for SQL/DataFrame-heavy workloads it usually finishes much faster, lowering total cost. Benchmark per workload; it won\'t help Python UDF-heavy code.',
        },
      ],
      spoken: `"I treat cost like energy management. First, the right compute: production on job compute or serverless, SQL on auto-stopping serverless warehouses, and cluster policies that force auto-termination, size limits and cost tags. Then do less work: incremental pipelines with Auto Loader and materialized views, good clustering so queries prune, and scheduled availableNow streams instead of 24/7 clusters when the SLA allows. Spot workers for batch, Photon where benchmarks show it's cheaper overall. And I measure everything with system.billing by tag, with budgets and alerts."`,
      mistakes: [
        'One always-on all-purpose cluster used for both development and production jobs.',
        'Continuous streaming for data that is only looked at in a daily report.',
        'No tags — so nobody can say what the energy dashboards actually cost.',
        'Follow-up trap: "Spot for the driver too?" No — losing the driver kills the whole job; keep the driver on-demand.',
      ],
      takeaway: 'Right compute + auto-stop + policies/tags + incremental work + measurement in system tables = most of the savings.',
      tags: ['cost', 'finops', 'dbu', 'spot', 'serverless', 'tags', 'budgets'],
    },
    {
      id: 'delta-vs-iceberg-uniform',
      title: 'Delta vs Apache Iceberg, UniForm and Interoperability',
      level: 'advanced',
      priority: 'good',
      frequency: 'occasional',
      summary: 'Delta and Iceberg are both open table formats with similar features; Databricks UniForm writes Iceberg metadata for Delta tables so Iceberg engines can read them, and Unity Catalog exposes an Iceberg REST catalog.',
      what: `**Apache Iceberg** is another open table format, like Delta: Parquet data files + metadata that provides ACID, schema evolution, time travel and partition evolution. It's widely supported by Snowflake, AWS (Athena, Glue, S3 Tables), Google BigQuery (BigLake), Trino, Flink and others.

Both solve the same problem; the main difference is the **metadata design** and **ecosystem**:
- **Delta**: a sequential transaction log (\`_delta_log\` JSON + checkpoints). Native on Databricks.
- **Iceberg**: a tree of metadata files (metadata JSON → manifest lists → manifests) and relies on a **catalog** (REST, Glue, Hive, Nessie...) to point to the current metadata file.

**UniForm (Universal Format)**: a Databricks/Delta feature — enable it on a Delta table and Delta **also writes Iceberg metadata** for the same Parquet files. Iceberg clients can then read the table (through Unity Catalog's **Iceberg REST catalog** endpoint) with **no data copy**.

#### Deeper version
- Enable with table properties: \`'delta.enableIcebergCompatV2' = 'true'\` and \`'delta.universalFormat.enabledFormats' = 'iceberg'\`. Requirements have included **column mapping** and (historically) no deletion vectors — check current docs, as support keeps expanding.
- UniForm gives **read** access for Iceberg engines; writes still go through Delta.
- Databricks acquired Tabular (founded by Iceberg's creators) in 2024 and has been converging the formats: Unity Catalog now supports **managed Iceberg tables** and federation to external Iceberg catalogs (check current status).
- Hudi is a third format, stronger in record-level upsert/incremental use cases, less common in Databricks shops.
- **Interview stance**: choose the format your main engine supports best (Delta on Databricks), and use UniForm / Iceberg REST to interoperate if another team uses Snowflake, BigQuery or Athena. Avoid copies between formats.`,
      why: `IKEA runs multi-cloud (the JD mentions GCP, Azure and AWS). Another team might query building data from BigQuery or Snowflake. Knowing how Delta interoperates with Iceberg shows you can design an open platform instead of a silo.`,
      analogy: `Delta and Iceberg are like **two library catalogue systems** (Dewey vs Library of Congress) describing the **same books on the same shelves**. UniForm prints **both catalogue cards** for every book, so visitors trained in either system can find them — without buying a second copy of the books.`,
      code: [
        {
          title: 'Make a gold table readable by Iceberg engines',
          lang: 'sql',
          code: `CREATE TABLE iot_prod.gold.monthly_energy_iceberg_ready (
  building_id STRING, country STRING, month DATE, kwh DOUBLE
)
TBLPROPERTIES (
  'delta.columnMapping.mode' = 'name',
  'delta.enableIcebergCompatV2' = 'true',
  'delta.universalFormat.enabledFormats' = 'iceberg'
);

INSERT INTO iot_prod.gold.monthly_energy_iceberg_ready
SELECT building_id, country, month, kwh FROM iot_prod.gold.monthly_energy;

-- Shows UniForm/Iceberg metadata status
DESCRIBE EXTENDED iot_prod.gold.monthly_energy_iceberg_ready;`,
        },
      ],
      output: `The table is a normal Delta table for Databricks users. After each commit, Iceberg metadata is generated asynchronously for the same Parquet files. An external engine configured with Unity Catalog's Iceberg REST catalog endpoint (and a UC credential) sees \`iot_prod.gold.monthly_energy_iceberg_ready\` as an Iceberg table and can query it, with UC permissions applied. \`DESCRIBE EXTENDED\` shows the Iceberg-related properties and conversion status.`,
      questions: [
        {
          q: 'Delta Lake vs Apache Iceberg?',
          a: 'Both are open table formats over Parquet with ACID, schema evolution and time travel. Delta uses a sequential transaction log and is native to Databricks; Iceberg uses a metadata tree plus a catalog and has very broad multi-engine support. Features have largely converged.',
        },
        {
          q: 'What is UniForm?',
          a: 'A Delta feature that additionally generates Iceberg (and historically Hudi) metadata for a Delta table, so Iceberg clients can read it without copying data, typically via Unity Catalog\'s Iceberg REST catalog.',
        },
        {
          q: 'Would you choose Delta or Iceberg for a new platform on Databricks?',
          a: 'Delta (or UC managed tables) for the Databricks-native features and performance, with UniForm or managed Iceberg where other engines must read — the goal is one copy of data accessible to all engines.',
        },
      ],
      spoken: `"Delta and Iceberg are both open table formats over Parquet with ACID, schema evolution and time travel. Delta uses a sequential transaction log and is native to Databricks; Iceberg uses a metadata tree and a catalog and is supported by Snowflake, BigQuery, Athena and Trino. On Databricks I'd use Delta, and if another team needs Iceberg I'd enable UniForm, which writes Iceberg metadata for the same files, and let them read through Unity Catalog's Iceberg REST catalog — one copy, one set of permissions."`,
      mistakes: [
        'Saying Delta is "proprietary" and Iceberg "open" — both are open source.',
        'Copying data into a second Iceberg table for another engine when UniForm or catalog federation would avoid it.',
        'Follow-up trap: "Can Iceberg engines write to a UniForm table?" Generally no — UniForm is for reading; writes go through Delta. Check docs for newer managed Iceberg options.',
      ],
      takeaway: 'Delta and Iceberg are cousins; UniForm and UC\'s Iceberg REST catalog let one copy of data serve both worlds.',
      tags: ['iceberg', 'uniform', 'hudi', 'interoperability', 'table formats'],
    },
    {
      id: 'medallion-iot-end-to-end',
      title: 'Medallion Architecture for Building/IoT Data — End to End on Databricks',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Bronze = raw, append-only, replayable; silver = typed, deduplicated, validated, conformed to an asset model; gold = business KPIs (energy, occupancy, maintenance) — built with Auto Loader/streaming, declarative pipelines, jobs and Unity Catalog.',
      what: `The **medallion architecture** organises a lakehouse into three layers:

- **Bronze (raw)**: data exactly as received, append-only, plus metadata (source file, ingest time). Lets you **replay** if logic changes.
- **Silver (clean)**: parsed, typed, **deduplicated**, validated, units normalised, timestamps in UTC, joined to **reference data** (which device is in which building/floor/zone — the asset model).
- **Gold (business)**: aggregated, use-case tables: hourly energy per building, kWh/m², occupancy utilisation per zone, equipment fault features, ESG monthly reports.

For IKEA's real-estate portfolio the sources are:
- **Sensors / BMS** via **edge gateways** speaking BACnet, Modbus, OPC UA → **MQTT** → cloud IoT hub (**Azure IoT Hub / Event Hubs**, or **GCP Pub/Sub**, AWS IoT Core) → stream or files.
- **Energy meters** (often cumulative counters, 15-min intervals) from utility/AMR systems.
- **Planon (IWMS)**: buildings, floors, spaces, assets, work orders via REST API exports.
- **Reference data**: weather, tariffs, building area (m²), BIM/IFC models.

#### Deeper version
**Design decisions interviewers probe:**
- **Bronze**: Auto Loader from landing files (or Structured Streaming from Event Hubs/Kafka) into Delta with raw payload kept as a string/variant column plus a few parsed keys. Never delete bronze for at least the replay window; liquid cluster by \`(ingest_date)\` or \`(site_id, ts)\`.
- **Silver**:
  - **Dedupe** (MQTT QoS 1 = at-least-once delivery → duplicates) on \`(device_id, metric, ts)\` with MERGE or \`dropDuplicatesWithinWatermark\`.
  - **Late data** (gateways offline for hours): watermarks for streaming aggregates + MERGE-based upserts so late rows still land.
  - **Units & semantics**: °F → °C, Wh → kWh, point naming via **Brick Schema / Project Haystack** tags or a mapping table (BMS point names like \`AHU-01.SAT\` are cryptic).
  - **Cumulative meters → interval consumption** with \`lag()\` and **counter reset/rollover** handling; negative deltas flagged.
  - **Quality flags** instead of silent drops (\`quality = 'suspect'\`), expectations with metrics.
  - **Time zones**: store UTC, keep site timezone in the building dimension for local-day KPIs.
  - **Asset model** as SCD2 (devices move, buildings get renovated).
- **Gold**: materialized views or incremental MERGE (driven by CDF) for hourly/daily KPIs; a narrow **long** table (\`metric, value\`) in silver vs **wide** feature tables in gold.
- **Serving**: DBSQL/Power BI dashboards, REST/GraphQL APIs for a React portal (via SQL warehouse or synced OLTP store), ML features, Delta Sharing for partners.
- **Governance**: catalogs per environment, schemas per layer, row filters by country, masked PII (badge/booking), lineage for KPI provenance.
- **Operations**: Lakeflow Jobs/pipelines deployed by Asset Bundles; freshness alerts per site; cost tags per site/project.
- **Digital twin**: gold tables (space ↔ asset ↔ sensor graph + latest state) can feed a twin platform (e.g. Azure Digital Twins) or a custom graph.`,
      why: `This is the core of the role: "connect smart-building systems, IoT devices and business systems into a scalable data platform". Being able to walk through every layer with real IoT problems (duplicates, late data, cumulative meters, units, asset mapping, GDPR) is likely the main system-design question.`,
      analogy: `Like IKEA's own supply chain: **bronze** is the goods-receiving dock (everything accepted as delivered, logged), **silver** is quality control and putting items on labelled shelves with correct article numbers, **gold** is the showroom — assembled, priced and ready for customers (dashboards, apps, ML).`,
      code: [
        {
          title: 'Silver: cumulative meter counters → 15-minute consumption (PySpark)',
          lang: 'python',
          code: `from pyspark.sql import functions as F
from pyspark.sql.window import Window

meters = (spark.table("iot_prod.bronze.meter_readings_raw")
    .select("site_id", "building_id", "meter_id",
            F.to_timestamp("ts").alias("ts"),                       # already UTC from the gateway
            F.col("register_kwh").cast("double").alias("register_kwh"))
    .where("register_kwh IS NOT NULL")
    .dropDuplicates(["meter_id", "ts"]))                            # at-least-once delivery

w = Window.partitionBy("meter_id").orderBy("ts")

interval = (meters
    .withColumn("prev_kwh", F.lag("register_kwh").over(w))
    .withColumn("raw_delta", F.col("register_kwh") - F.col("prev_kwh"))
    .withColumn("quality",
        F.when(F.col("prev_kwh").isNull(), "first_reading")
         .when(F.col("raw_delta") < 0, "counter_reset")              # meter replaced / rollover
         .when(F.col("raw_delta") > 5000, "suspect_spike")
         .otherwise("ok"))
    .withColumn("kwh", F.when(F.col("quality") == "ok", F.col("raw_delta")))
    .drop("prev_kwh"))

interval.write.mode("overwrite").saveAsTable("iot_prod.silver.meter_interval_kwh")`,
        },
        {
          title: 'Gold: daily energy intensity per building in local time',
          lang: 'sql',
          code: `CREATE OR REPLACE TABLE iot_prod.gold.daily_energy_intensity
CLUSTER BY (country, building_id) AS
SELECT b.country, m.building_id,
       to_date(from_utc_timestamp(m.ts, b.timezone)) AS local_day,
       sum(m.kwh)                                       AS kwh,
       sum(m.kwh) / max(b.floor_area_m2)                AS kwh_per_m2,
       count_if(m.quality <> 'ok') / count(*)           AS bad_reading_ratio
FROM iot_prod.silver.meter_interval_kwh m
JOIN iot_prod.silver.dim_building b
  ON m.building_id = b.building_id AND b.is_current
GROUP BY b.country, m.building_id, to_date(from_utc_timestamp(m.ts, b.timezone));`,
        },
        {
          title: 'The whole flow at a glance',
          lang: 'text',
          code: `[Sensors/BMS] --BACnet/Modbus/OPC UA--> [Edge gateway] --MQTT/TLS--> [IoT Hub / Event Hubs]
                                                                         |
   [Planon REST API] --> landing volume (JSON)         Event Hubs Capture / Kafka endpoint
   [Meter AMR CSV]   --> landing volume (CSV)                             |
                 \\_____ Auto Loader / Structured Streaming ______________/
                                     |
 BRONZE  iot_prod.bronze.*   raw payload + source_file + ingested_at (append-only)
 SILVER  iot_prod.silver.*   typed, deduped, UTC, units, quality flags, dim_device (SCD2)
 GOLD    iot_prod.gold.*     hourly/daily energy, kWh/m2, occupancy %, fault features, ESG
                                     |
   DBSQL + Power BI dashboards | Node/GraphQL API -> React portal | MLflow models | Delta Sharing
 Governance: Unity Catalog grants, row filters per country, PII masks, lineage, audit
 Ops: Lakeflow Jobs + Declarative Pipelines, Asset Bundles CI/CD, freshness alerts, cost tags`,
        },
      ],
      output: `The silver job turns ever-increasing meter registers into per-interval kWh: the first reading per meter has no previous value (\`first_reading\`, kWh NULL); a negative difference means the meter was replaced or rolled over (\`counter_reset\`, excluded rather than counted as negative energy); huge jumps are flagged as suspect. The gold query converts UTC timestamps into each building's local day (so "Monday" in Bengaluru and Stockholm both mean local Monday), sums kWh, divides by floor area for energy intensity, and records how much bad data went into each number — so dashboards can show confidence, not just values. (For production, make the silver step incremental with MERGE/CDF instead of full overwrite.)`,
      questions: [
        {
          q: 'Explain the medallion architecture.',
          a: 'Bronze holds raw, append-only data for replay; silver holds cleaned, typed, deduplicated, conformed data joined to reference models; gold holds business-level aggregates and features for BI, APIs and ML. Each layer is a set of Delta tables with increasing quality guarantees.',
        },
        {
          q: 'How do you handle duplicate and late sensor readings?',
          a: 'Dedupe on a natural key (device, metric, ts) using MERGE or dropDuplicatesWithinWatermark; accept late data with MERGE upserts into silver and watermarks for streaming aggregates; recompute affected gold rows incrementally via CDF or materialized views.',
        },
        {
          q: 'How do you turn cumulative meter readings into consumption?',
          a: 'Use lag() over each meter ordered by time to compute the difference, then handle first readings, negative deltas (meter reset/replacement/rollover) and implausible spikes with quality flags instead of silently summing them.',
        },
        {
          q: 'Why keep bronze if silver is the cleaned version?',
          a: 'To replay and rebuild silver/gold when logic or mappings change (e.g. a BMS point was mapped to the wrong zone), for audits, and because upstream systems (IoT Hub, Kafka) only retain data for days.',
        },
      ],
      spoken: `"I'd build it as a medallion lakehouse in Unity Catalog. Sensors and BMS talk BACnet, Modbus or OPC UA to edge gateways, which publish MQTT to IoT Hub or Event Hubs; Planon and meter exports land as files. Auto Loader and Structured Streaming write bronze Delta tables with the raw payload and ingest metadata, so we can replay. Silver parses and types readings, dedupes at-least-once deliveries, handles late data with MERGE, normalises units and UTC, converts cumulative meters to interval kWh with quality flags, and joins an SCD2 asset model from Planon. Gold has energy per building, kWh per square metre, occupancy and fault features for Power BI, APIs and MLflow models. All of it is governed with grants, row filters per country and lineage, and deployed with Asset Bundles."`,
      mistakes: [
        'Doing all cleaning in bronze — you lose the ability to replay from the original data.',
        'Summing cumulative meter readings instead of differences, or ignoring counter resets.',
        'Storing local times without timezone — daylight-saving changes create duplicate or missing hours.',
        'Follow-up trap: "One table per building or one table for all?" One table for all buildings (clustered by building/ts) with row filters — thousands of tables are unmanageable.',
      ],
      takeaway: 'Bronze for replay, silver for trust (dedupe, late data, units, asset model), gold for decisions — all governed and deployed as code.',
      tags: ['medallion', 'bronze silver gold', 'iot', 'architecture', 'smart buildings', 'meters', 'planon'],
    },
    {
      id: 'certification-tips',
      title: 'Databricks Certifications & Interview Preparation Tips',
      level: 'advanced',
      priority: 'good',
      frequency: 'occasional',
      summary: 'The Data Engineer Associate covers the platform, ingestion, transformations, production pipelines and governance; the Professional goes deeper into streaming, optimisation, testing, security and monitoring — practise hands-on in the Free Edition.',
      what: `Databricks offers role-based certifications. For this job the relevant ones:

- **Databricks Certified Data Engineer Associate**: the platform (workspace, compute, lakehouse), **Delta Lake** basics, **ingestion** (Auto Loader, COPY INTO), **Spark SQL / PySpark** transformations, **Lakeflow Declarative Pipelines** and **Jobs**, **Unity Catalog** governance and data quality.
- **Databricks Certified Data Engineer Professional**: advanced Delta internals and optimisation, streaming (stateful, CDC, SCD), data modelling, testing and CI/CD (Asset Bundles), security (row filters/masks), monitoring and cost, performance tuning.
- Nice extras: **Data Analyst Associate** (Databricks SQL, dashboards), **Machine Learning Associate** (MLflow).

Exams are multiple choice, online-proctored, roughly 45–60 questions in 90–120 minutes, around USD 200 each — **check the current exam guide**: Databricks updates topics and format regularly (the guides were refreshed for the Lakeflow/Unity Catalog era in 2025).

#### Deeper version
**How to prepare (and prepare for the interview at the same time):**
- **Hands-on first**: sign up for **Databricks Free Edition** (free, serverless-only; replaced the old Community Edition in 2025 — check limits) and build a mini version of this platform: upload sample sensor CSV/JSON into a volume, Auto Loader → bronze, MERGE into silver, materialized view gold, a job with two tasks, a dashboard, grants and a row filter.
- Free courses in **Databricks Academy** (Data Engineering with Databricks learning path) match the Associate guide.
- Learn the **renames** — exam questions and interviewers use both: DLT → Lakeflow Declarative Pipelines, Workflows → Lakeflow Jobs, Repos → Git folders, data plane → compute plane, Shared/Single user access mode → Standard/Dedicated.
- Typical exam traps: managed vs external DROP behaviour; VACUUM retention and time travel; MERGE syntax; Auto Loader options (\`schemaLocation\`, \`availableNow\`); expectation actions (warn/drop/fail); privileges needed to query (USE CATALOG + USE SCHEMA + SELECT); streaming table vs materialized view; job vs all-purpose compute.
- In the interview, **tie every answer to buildings**: "for meter data I would…". Have one end-to-end story ready (medallion design), one debugging story (slow/failed job), one governance story (GDPR/row filters), one cost story.
- Be honest about version-specific facts: "In recent runtimes this is on by default — I'd confirm in the docs."`,
      why: `The job says Databricks hands-on is a must. A certification isn't required, but its syllabus is a great checklist, and a hands-on mini-project gives you real stories to tell instead of definitions.`,
      analogy: `The certification guide is the **driving theory book**; the Free Edition mini-project is the **driving lessons**. The interviewer is the examiner who mostly cares whether you can actually drive — and explain why you checked the mirrors.`,
      code: [
        {
          title: 'A one-week hands-on plan in Databricks Free Edition',
          lang: 'text',
          code: `Day 1  Workspace tour, serverless notebook, create catalog/schemas, upload sample
       readings.csv + devices.csv into a volume. PySpark basics, display(), %sql.
Day 2  Delta: CREATE TABLE, INSERT, UPDATE, DESCRIBE HISTORY, time travel, RESTORE,
       schema enforcement error + mergeSchema, OPTIMIZE, CLUSTER BY, VACUUM DRY RUN.
Day 3  Auto Loader (cloudFiles + schemaLocation + availableNow) to bronze;
       MERGE upsert + dedupe into silver; SCD2 dim_device.
Day 4  Lakeflow Declarative Pipeline: streaming tables, expectations, a materialized view.
Day 5  Lakeflow Job: two tasks + pipeline task, parameters, retries, failure email.
Day 6  Unity Catalog: groups, GRANTs, row filter by country, column mask, lineage view,
       query system tables you can access. AI/BI dashboard + an alert.
Day 7  Asset Bundle: databricks bundle init / validate / deploy from your laptop;
       write the medallion story and practise saying it out loud in 2 minutes.`,
        },
        {
          title: 'Quick self-test you should be able to write from memory',
          lang: 'sql',
          code: `-- 1. Upsert
MERGE INTO silver.readings t USING updates s
ON t.device_id = s.device_id AND t.ts = s.ts
WHEN MATCHED THEN UPDATE SET * WHEN NOT MATCHED THEN INSERT *;

-- 2. Time travel + rollback
SELECT * FROM silver.readings VERSION AS OF 3;
RESTORE TABLE silver.readings TO VERSION AS OF 3;

-- 3. Permissions to query a table
GRANT USE CATALOG ON CATALOG iot TO \`analysts\`;
GRANT USE SCHEMA ON SCHEMA iot.gold TO \`analysts\`;
GRANT SELECT ON TABLE iot.gold.daily_energy TO \`analysts\`;

-- 4. Maintenance
OPTIMIZE silver.readings;
VACUUM silver.readings;   -- default 7-day retention`,
        },
      ],
      output: `Following the plan, by day 7 you've touched every topic interviewers ask about — and each step gives you a concrete "I did this" example. The self-test block is the minimum syntax you should be able to write on a whiteboard without looking: MERGE, time travel and RESTORE, the three grants for reading a table, and OPTIMIZE/VACUUM.`,
      questions: [
        {
          q: 'Which Databricks certification fits a data engineer?',
          a: 'Data Engineer Associate first (platform, Delta, ingestion, pipelines, jobs, Unity Catalog), then Data Engineer Professional (advanced streaming, optimisation, testing/CI-CD, security, monitoring).',
        },
        {
          q: 'How did you get hands-on Databricks experience?',
          a: 'Answer honestly with specifics: e.g. "I built a mini building-energy lakehouse in Databricks Free Edition — Auto Loader to bronze, MERGE into silver with dedupe, a declarative pipeline with expectations, a job, grants and a row filter, deployed with an Asset Bundle."',
        },
        {
          q: 'What renamed features should you know?',
          a: 'Delta Live Tables → Lakeflow Declarative Pipelines; Workflows → Lakeflow Jobs; Repos → Git folders; data plane → compute plane; APPLY CHANGES → AUTO CDC; Shared/Single user access modes → Standard/Dedicated; Lakehouse Monitoring → data quality monitoring (check docs).',
        },
      ],
      spoken: `"I've been preparing along the Data Engineer Associate syllabus — the platform and compute, Delta Lake, Auto Loader ingestion, PySpark and SQL transformations, Lakeflow Declarative Pipelines and Jobs, and Unity Catalog governance — and I built a small building-energy lakehouse in Databricks Free Edition to practise it end to end: Auto Loader into bronze, MERGE into silver, a pipeline with expectations, a scheduled job, grants and a row filter, deployed with an Asset Bundle. Next I'm targeting the Professional topics like streaming optimisation and CI/CD."`,
      mistakes: [
        'Claiming production Databricks experience you don\'t have — interviewers probe with "what error did you hit?". A real mini-project beats an exaggerated claim.',
        'Only knowing the old names (DLT, Workflows, Repos) or only the new ones.',
        'Memorising definitions without being able to write MERGE or the three GRANTs from memory.',
        'Follow-up trap: "What surprised you when using Databricks?" Have a real answer, e.g. "Auto Loader stops on a new column by default and needs a retry", or "VACUUM limits time travel".',
      ],
      takeaway: 'Use the certification syllabus as a checklist, build a small building-data lakehouse hands-on, and tell real stories from it.',
      tags: ['certification', 'data engineer associate', 'professional', 'free edition', 'study plan'],
    },
  ],
  rapidFire: [
    // @@RAPID_FIRE@@
  ],
};
