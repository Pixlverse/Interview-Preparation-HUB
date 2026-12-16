// IKEA / Ingka "System Engineer (Cloud, Data & IoT)" — the start-here stack.
// Reads the job ad line by line, explains the business domain, the end-to-end platform,
// system design for smart buildings, leading multi-site projects and behavioural answers.

export default {
  id: 'ikea-role',
  title: 'IKEA Role: Start Here',
  icon: '🪑',
  section: 'ikea',
  description: 'Start here for the IKEA / Ingka System Engineer (Cloud, Data & IoT) interview: what every line of the job ad means, the real-estate and smart-building business, the whole platform end to end, worked system designs, leading multi-site projects, behavioural answers and a 2-week study plan.',
  definitionTitle: 'What is this role?',
  definition: `The role builds the **cloud, data and IoT foundation for IKEA's buildings** (stores, warehouses, offices). Buildings already have systems that produce data: a **BMS** (Building Management System — the computer that runs heating, cooling and ventilation), **energy meters**, **occupancy sensors** (how many people are in a space) and **environmental sensors** (temperature, CO2, humidity). The business also has an **IWMS** (Integrated Workplace Management System — here **Planon**) that knows about spaces, assets, leases and maintenance work orders.

Your job is to connect all of it into **one data platform** (a **lakehouse** on Databricks + Delta Lake), keep the data clean and governed, and expose it through **APIs, dashboards and ML** so the business can save energy, plan maintenance and use space better. You also lead the technical workstream when this rolls out across many sites.

Think of it as: **IoT engineer + data engineer + backend engineer + tech lead**, for buildings.

**One-line answer:** "It's a hands-on engineering role that connects building systems and IoT sensors into a governed Databricks lakehouse on the cloud, and turns that data into APIs, dashboards and ML for energy, occupancy and maintenance across IKEA's real-estate portfolio."`,
  topics: [
    {
      id: 'jd-line-by-line',
      title: 'Reading the Job Ad Line by Line',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Every buzzword in the job ad, translated into one plain paragraph, so nothing in the interview surprises you.',
      what: `A job ad is a **list of interview topics in disguise**. Each line is something they may ask about. Below, every buzzword is explained in plain words.

**About the work area**
- **Cloud, data and IoT foundation** — the shared base everything else is built on: cloud accounts and networks, a central data platform, and the pipes that bring device data in. "Foundation" means you build reusable platform pieces, not one-off dashboards.
- **Real estate portfolio** — all the buildings the company owns or rents: stores, distribution centres, offices, shopping centres.
- **Smart building systems** — buildings with computers and sensors that control and measure heating, lights, ventilation and energy.
- **IoT (Internet of Things) devices** — small devices with sensors and a network connection that send readings (e.g. "temperature 22.4 °C at 10:01").
- **Business systems** — normal enterprise software: the IWMS (Planon), finance, HR, lease systems.
- **Group Real Estate** — the part of Ingka that manages buildings and property.
- **Foundational transformation in IWMS** — they are rebuilding or modernising how the workplace management system and its data work. You are early in that journey.

**What you will do**
- **Cloud architecture on GCP, Azure or AWS** — designing accounts, networks, compute, storage and security. They name all three; be strong in one and know the equivalents.
- **Data lake / lakehouse (Databricks, Delta Lake)** — a **data lake** is cheap file storage holding all raw data; a **lakehouse** adds database features (tables, transactions, SQL) on top. **Databricks** is the product that runs Spark and SQL on it; **Delta Lake** is the table format.
- **Ingestion, modelling, governance** — bringing data in; shaping it into clean tables; controlling who can see what and tracking where data came from.
- **Batch and streaming pipelines** — **batch** = process a chunk on a schedule (every night); **streaming** = process continuously as events arrive (within seconds).
- **Python / PySpark / SQL** — PySpark is Python code that runs on Spark, a distributed engine that splits data across many machines.
- **Time-series sensor data** — readings that each have a timestamp; you mostly query by device and time range.
- **BMS data** — data from the Building Management System: setpoints, valve positions, fan status, alarms.
- **MQTT** — a tiny publish/subscribe protocol for devices. **BACnet** — the standard protocol inside building automation. **OPC UA** — an industrial protocol for machines with rich data models. **Modbus** — an old, very simple protocol for meters and controllers.
- **IoT gateway** — a small computer in the building that speaks the local protocols (BACnet/Modbus) and forwards data to the cloud. **Edge computing** — doing some processing on that gateway, near the devices.
- **Digital twin** — a live digital model of a building (spaces, equipment, how they connect) fed with real data.
- **APIs, microservices, web front-ends** — your MERN home ground: REST/GraphQL services and React UIs that show building data, including pushing data into Planon.
- **Lead the technical workstream on large multi-site projects** — you are the technical lead for rollouts across many buildings: design, estimate, build, roll out, hand over to an operations team.
- **CI/CD, infrastructure as code, monitoring, automated testing** — pipelines that test and deploy automatically (GitHub Actions, Azure DevOps, GitLab), cloud resources defined in code (Terraform), dashboards and alerts on system health.
- **Security, reliability, cost efficiency** — least-privilege access, no leaked secrets, systems that stay up, and cloud bills that do not explode.
- **Dashboards, KPIs, advanced analytics/ML** — KPI = Key Performance Indicator (e.g. kWh per m²). ML use cases named: **energy optimisation**, **predictive maintenance** (fix before it breaks), **space utilisation** (how well space is used).

**Wish list and must-haves**
- **Unity Catalog** — Databricks' governance layer: one place for permissions, lineage and the list of all tables.
- **Kafka / Pub/Sub** — event streaming systems: durable logs that many producers write to and many consumers read from.
- **Data quality** — checks that data is complete, on time, in range and not duplicated.
- **IAM** — Identity and Access Management: who can do what. **Network security** — private networks, firewalls, private endpoints. **Secrets management** — passwords and keys stored in a vault, never in code. **GDPR** — EU privacy law; occupancy data can be personal data.
- **Nice to have**: real estate / facility management experience, **CAFM** (Computer-Aided Facility Management) such as Planon, **BIM** (Building Information Modelling — 3D models of buildings with data), **MLflow**, **ESG** (Environmental, Social, Governance) reporting, **Power BI / Looker / Tableau**, **agentic AI** (LLMs that call tools to complete tasks).

#### Deeper version
Read the ad as a weighting. The **must-haves** are: hands-on delivery of large projects, cloud architecture, back-end-focused full stack, intermediate Python, **hands-on Databricks**, data engineering (lakehouse, ETL/ELT, streaming, time series), IoT/smart-building ingestion, and DevOps. The **nice-to-haves** (Planon, BIM, MLflow, ESG, BI tools) are where you can show curiosity without needing deep experience.

The team section mentions the **Digital Area – Group Functions** (Finance, People & Culture, Real Estate and more) and a vision of "trustworthy data to business leaders". So expect questions about **data quality, governance and explaining data to non-technical leaders**, not just about code.`,
      why: `Interviewers build their question list from the ad. If you can explain every term in one or two sentences and connect it to the others, you sound like someone who already understands the job. It also tells you where to spend your study time: Databricks, Python, pipelines and IoT ingestion are must-haves; ESG and BIM are bonus points.`,
      analogy: `The job ad is like a restaurant menu written in French. Before you order, you translate each dish. You do not need to cook every dish perfectly yet, but you must know what each one is, which ones are the house specials (must-haves), and which are optional desserts (nice-to-haves).`,
      code: [
        {
          title: 'The JD as a checklist you can score yourself against',
          lang: 'text',
          code: `MUST-HAVE                         MY LEVEL (0-3)   STACK TO STUDY
--------------------------------  ---------------  ------------------
Python (intermediate)             [fill in]        python
Databricks / Delta / UC hands-on  [fill in]        databricks, spark
Batch + streaming pipelines       [fill in]        data-engineering, streaming
IoT + building protocols          [fill in]        iot
Cloud architecture (GCP/Azure/AWS)[fill in]        cloud-architecture
APIs / services / React           [fill in]        (my MERN experience)
CI/CD, Docker, K8s, Terraform     [fill in]        devops-iac
Large multi-site delivery         [fill in]        ikea-role

NICE-TO-HAVE
Planon / IWMS / CAFM              [fill in]        ikea-role
MLflow, energy & PdM ML           [fill in]        analytics-ml
ESG reporting, Power BI           [fill in]        analytics-ml
BIM / digital twin                [fill in]        iot

Rule: anything at 0 or 1 in the MUST list gets study time first.`,
        },
      ],
      output: `The checklist turns a long ad into a study plan. You score yourself honestly from 0 (never heard of it) to 3 (I have done it in production). Every must-have at 0–1 gets priority. The right column tells you which stack in this section covers it, so your preparation maps one-to-one to what the interviewer will test.`,
      questions: [
        {
          q: 'In your own words, what is this role about?',
          a: 'Connecting building systems and IoT sensors into one governed cloud data platform, and turning that data into APIs, dashboards and ML for energy, occupancy and maintenance — and leading that rollout across many sites.',
        },
        {
          q: 'What is the difference between BMS and IWMS?',
          a: 'A BMS controls and monitors building equipment in real time (HVAC, lighting, alarms). An IWMS like Planon manages the business side: spaces, assets, leases, maintenance work orders and costs. The platform joins both.',
        },
        {
          q: 'Which of the protocols in the ad would you expect where?',
          a: 'BACnet inside building automation (BMS controllers), Modbus on energy meters and older equipment, OPC UA on industrial machines, and MQTT from gateways or IoT devices to the cloud.',
        },
        {
          q: 'Why do you think they ask for both Databricks and back-end development?',
          a: 'Because the data is only useful when it reaches people and systems. Databricks builds the clean tables; APIs and front-ends expose them to users and to Planon.',
        },
      ],
      spoken: `"The way I read the ad, the role has three layers. At the bottom, getting data out of buildings: BMS, meters and sensors over BACnet, Modbus or MQTT, through gateways into the cloud. In the middle, a governed Databricks lakehouse with batch and streaming pipelines that clean and model that time-series data together with Planon data. At the top, APIs, dashboards and ML for energy, maintenance and space utilisation. Around all of it is DevOps, security and leading the rollout across many sites. My strongest layer today is the top one — APIs and front-ends — and I've been deliberately building up the other two."`,
      mistakes: [
        'Trying to sound expert in every line. Interviewers prefer honest "I know the concept, here is how I would learn it" over bluffing.',
        'Ignoring the team section. "Trustworthy data to business leaders" is a hint that data quality and communication matter as much as code.',
        'Mixing up BMS (real-time equipment control) and IWMS (business management of space, assets and work orders).',
        'Follow-up trap: "Which cloud would you pick?" Do not invent what IKEA uses. Say the patterns are the same, name the equivalents, and say you would follow the existing platform choice.',
      ],
      takeaway: 'Translate every line of the ad into one plain sentence — that list is your interview syllabus.',
    },
    {
      id: 'ikea-ingka-real-estate',
      title: 'The Business: IKEA, Ingka Group and Group Real Estate',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Who you would work for, what "Group Real Estate" does, and why buildings data matters to a retailer.',
      what: `**IKEA is not one company.** Publicly, the IKEA business is split into separate groups:
- **Inter IKEA Group** — owns the IKEA brand and concept, and runs range development, supply and the franchise system. It is the **franchisor**.
- **Ingka Group** — the **largest IKEA franchisee**. It runs most IKEA stores worldwide (IKEA Retail), and also has **Ingka Investments** and **Ingka Centres** (shopping centres/meeting places). This job ad mentions "Ingka's global organisation", so the role sits in Ingka.

**Group Real Estate** is the function that looks after the buildings: buying, leasing, building, running and improving stores, distribution and fulfilment centres, offices and centres. For a retailer with hundreds of large sites, buildings are one of the biggest costs (energy, maintenance, rent) and one of the biggest sources of emissions.

**Group Function Digital Area** (from the ad) is the tech organisation that builds digital capabilities for group functions like Finance, People & Culture, Procurement and Real Estate.

#### Deeper version
This topic covers only what the role needs (who you work for and why buildings data matters). IKEA's history, culture and values are covered in the **About IKEA** stack (\`ikea-company\`).

Facts to phrase carefully (public, but numbers change every year): Ingka Group operates IKEA stores in many markets (well over 30 countries) with hundreds of stores; IKEA has public climate ambitions (the IKEA brand talks about becoming "climate positive" and reducing value-chain emissions; Ingka publishes annual and climate/sustainability reports). In an interview say "as I understand from public reports" and do not quote exact numbers unless you have just checked them.

Why this matters for the role:
- **Many sites, many vendors**: stores were built at different times with different BMS vendors and meters. Integration and standardisation are the hard parts.
- **Energy and emissions**: building energy (heating, cooling, lighting) is a large part of operational (scope 1 and 2) emissions, so energy data feeds sustainability reporting.
- **Business decisions**: which store to retrofit first, which leases to renew, how much office space is really needed.`,
      why: `Interviewers like candidates who understand **why** the data platform exists. Saying "a retailer with hundreds of large buildings needs to cut energy cost and emissions and plan maintenance, and today that data is scattered across vendors" shows business sense, which the ad lists under personal competencies.`,
      analogy: `Inter IKEA is like the owner of a recipe book and brand; Ingka is the biggest restaurant chain that cooks those recipes under licence. Group Real Estate is the team that looks after all the restaurant buildings — the kitchens, the heating, the leases — and wants to know which kitchen wastes the most gas.`,
      code: [
        {
          title: 'Mental map of the organisation (public view, simplified)',
          lang: 'text',
          code: `IKEA brand
├── Inter IKEA Group        -> franchisor: brand, concept, range, supply
└── Franchisees
    └── Ingka Group         -> largest franchisee (this role)
        ├── IKEA Retail     -> runs most IKEA stores
        ├── Ingka Investments
        ├── Ingka Centres   -> shopping centres / meeting places
        └── Group Functions -> Finance, People & Culture, Real Estate, ...
            └── Group Real Estate
                 buildings: stores, distribution/fulfilment centres, offices
                 data: energy, occupancy, maintenance, leases, space (IWMS = Planon)

Digital Area - Group Functions -> builds the tech for the group functions`,
        },
      ],
      output: `The map shows where the role sits: a digital team serving Group Real Estate inside Ingka. The data you will handle comes from many building types and many countries, which explains why the ad stresses multi-site projects, standardisation and governance.`,
      questions: [
        {
          q: 'What do you know about Ingka Group?',
          a: 'Publicly, it is the largest IKEA franchisee, running most IKEA stores through IKEA Retail, with Ingka Investments and Ingka Centres alongside. Inter IKEA owns the brand. I would phrase specifics carefully and refer to their annual report.',
        },
        {
          q: 'Why would a retailer invest in a building data platform?',
          a: 'Buildings drive a big share of operating cost and emissions. With data you can cut energy waste, move from reactive to predictive maintenance, right-size space, and report sustainability numbers with evidence.',
        },
        {
          q: 'What makes real estate data hard in a company like this?',
          a: 'Many sites built over decades, different BMS vendors and protocols, different countries and regulations, inconsistent naming, and business data in separate systems like Planon.',
        },
      ],
      spoken: `"As I understand it from public information, Ingka Group is the largest IKEA franchisee and runs most of the IKEA stores, while Inter IKEA owns the brand. Group Real Estate looks after the buildings — stores, distribution centres and offices. For a retailer at that scale, buildings are a major cost and a major part of operational emissions, and the data is spread across many vendors and countries. So a common, governed data platform that connects BMS, meters, sensors and Planon is how you get from opinions to evidence about energy, maintenance and space."`,
      mistakes: [
        'Saying "IKEA" when you mean Ingka. Using the right name shows you did your homework.',
        'Quoting exact store counts, countries or targets from memory. They change; say "from public reports" or leave numbers out.',
        'Claiming to know internal systems or vendors beyond what the ad says. Only Planon is named.',
        'Follow-up trap: "Why do you want to work here?" Connect it to the impact of this role (real buildings, real energy savings, a platform built from the foundation); for IKEA\'s history, values and a full "Why IKEA?" answer, see the About IKEA stack (ikea-company).',
      ],
      takeaway: 'Ingka runs most IKEA stores; Group Real Estate runs the buildings; your platform turns their scattered building data into decisions.',
    },
    {
      id: 'iwms-planon-cafm',
      title: 'IWMS, CAFM and Planon',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'IWMS/CAFM is the business system for spaces, assets, leases and work orders; Planon is the product named in the ad.',
      what: `**IWMS (Integrated Workplace Management System)** is enterprise software that manages everything about a company's buildings from a **business** point of view:
- **Real estate & leases** — which buildings we own or rent, contracts, rent, dates.
- **Space management** — floors, rooms, desks, areas in m², who uses which space.
- **Assets** — equipment like air-handling units, chillers, lifts, with locations and maintenance history.
- **Maintenance** — **work orders** (tickets for a technician), **planned preventive maintenance (PPM)** schedules, service contracts.
- **Projects and capital planning** — renovations, budgets.

**CAFM (Computer-Aided Facility Management)** is an older, narrower term for the facility-management part (space, assets, maintenance). People often use IWMS and CAFM loosely.

**Planon** is a well-known IWMS/CAFM product (from the Netherlands). The ad says the role sits "at the heart of a foundational transformation in IWMS" and that APIs should expose building data to "the IWMS / Planon".

#### Deeper version
Where IWMS meets IoT:
- **Master data**: Planon usually holds the **official list of sites, buildings, floors, spaces and assets**. Your platform should reuse those IDs instead of inventing new ones, so a sensor can be linked to "space 3.14 in building X" and "asset AHU-02".
- **Condition-based maintenance**: instead of servicing a fan every 6 months (PPM), sensor data or an ML model raises an alert, and your integration **creates a work order in Planon** automatically.
- **Space data**: occupancy sensor data plus Planon's space list gives utilisation per room or zone.

Integration patterns (general, check the actual Planon version and APIs used at IKEA): IWMS products typically offer **REST APIs**, file/batch exports and connectors. Your design must handle **idempotency** (do not create the same work order twice), **rate limits**, **retries** and **mapping** between your IDs and the IWMS's IDs. Do not claim specific Planon API details unless you have used them; say "I would start by reviewing the available Planon APIs and data model with the IWMS team."`,
      why: `The ad mentions Planon twice. Knowing what an IWMS is, what data it holds, and how IoT data flows into and out of it shows you understand the business side of the platform — not just pipes and tables.`,
      analogy: `The IWMS is the building's **office paperwork**: the floor plans, the list of machines, the lease contracts and the repair tickets. The BMS and sensors are the building's **nervous system**: they feel temperature and move valves right now. Your platform connects the nervous system to the paperwork, so a "fever" in a fan automatically becomes a repair ticket.`,
      code: [
        {
          title: 'Typical IWMS entities and how sensor data links to them',
          lang: 'text',
          code: `IWMS (Planon) master data              IoT / BMS data (your platform)
-------------------------------        -------------------------------
Site      (store Bengaluru, id S-042)  site_id      = S-042
Building  (B-042-01)                   building_id  = B-042-01
Floor     (F-1)                        floor_id     = F-1
Space     (3.14 "Co-worker canteen")   space_id     = SP-3.14   <- occupancy sensor
Asset     (AHU-02 air handling unit)   asset_id     = AHU-02    <- BMS points: supply_temp,
                                                                   fan_speed, filter_dp
Work order (WO-77812: "Replace filter") <- created by your platform when
                                          filter_dp is high for 3 days`,
        },
        {
          title: 'Creating a work order idempotently (illustrative REST call, not a real Planon API)',
          lang: 'javascript',
          code: `// Node 18+ (global fetch). Endpoint and fields are illustrative only.
async function raiseWorkOrder(alert) {
  // Same alert -> same key, so retries never create duplicates
  const idempotencyKey = \`\${alert.assetId}:\${alert.rule}:\${alert.windowStart}\`;

  const res = await fetch('https://iwms.example.internal/api/work-orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
      Authorization: \`Bearer \${process.env.IWMS_TOKEN}\`, // from a secret store
    },
    body: JSON.stringify({
      assetId: alert.assetId,
      spaceId: alert.spaceId,
      priority: alert.severity === 'high' ? 'P2' : 'P3',
      description: alert.message,
    }),
  });
  if (!res.ok) throw new Error(\`IWMS error \${res.status}\`); // caller retries with backoff
  return res.json();
}`,
        },
      ],
      output: `The first block shows the most important design idea: **reuse IWMS IDs as the shared language**. Every sensor and BMS point is mapped to a site, space and asset ID that Planon already knows.

The second block shows an outbound integration: when an alert fires, the platform calls the IWMS API to create a work order. The idempotency key is built from the asset, rule and time window, so if the call is retried after a timeout, the IWMS (or your own integration table) can detect the duplicate. The endpoint is illustrative, not the real Planon API.`,
      questions: [
        {
          q: 'What is an IWMS?',
          a: 'Integrated Workplace Management System: enterprise software for real estate, leases, space, assets, maintenance work orders and projects. Planon is one such product.',
        },
        {
          q: 'How would sensor data and Planon work together?',
          a: 'Planon is the master for sites, spaces and assets; sensors are mapped to those IDs. Analytics on sensor data feed back into Planon, e.g. auto-created work orders or utilisation figures per space.',
        },
        {
          q: 'What is the difference between preventive and condition-based maintenance?',
          a: 'Preventive is calendar-based (service every 6 months). Condition-based uses real measurements (vibration, pressure drop) to service only when needed. Predictive goes further and forecasts failure.',
        },
        {
          q: 'What risks do you see when integrating with an IWMS?',
          a: 'Duplicate work orders, mismatched IDs, rate limits, schema changes between versions, and flooding technicians with noisy alerts. Use idempotency keys, ID mapping tables, retries with backoff, and alert thresholds agreed with facility managers.',
        },
      ],
      spoken: `"An IWMS like Planon is the business system for buildings: sites, spaces, assets, leases and maintenance work orders. The BMS and IoT sensors are the real-time side. In this platform I'd treat Planon as the master data for locations and assets, map every sensor to those IDs, and then flow insights back — for example, when a filter's pressure drop stays high for days, create a work order in Planon automatically. The integration needs idempotency so retries don't create duplicate tickets, plus ID mapping, retries and agreed thresholds so technicians trust the alerts."`,
      mistakes: [
        'Inventing your own building and asset IDs instead of reusing the IWMS master data. You end up with two truths.',
        'Creating work orders for every alert. Technicians stop trusting the system; add debounce, thresholds and severity.',
        'Claiming detailed Planon API knowledge you do not have. Say how you would learn it.',
        'Follow-up trap: "Who owns the asset list, the BMS or the IWMS?" Usually the IWMS is the business master; the BMS has point names that must be mapped to IWMS assets.',
      ],
      takeaway: 'IWMS = the business truth about spaces and assets; your platform links sensor data to it and pushes insights back as work orders and KPIs.',
    },
    {
      id: 'facility-management-many-sites',
      title: 'Facility Management and a Many-Site Retail Estate',
      level: 'basic',
      priority: 'good',
      frequency: 'common',
      summary: 'What facility managers do all day, what HVAC and BMS are, and why hundreds of different buildings make data hard.',
      what: `**Facility management (FM)** is keeping buildings safe, comfortable and working. A **facility manager** handles maintenance, energy, cleaning, security and contractors.

Key words:
- **HVAC** — Heating, Ventilation and Air Conditioning. The biggest energy user in most large buildings.
- **AHU** — Air Handling Unit: a big box with fans, filters and coils that moves and conditions air.
- **Chiller / boiler / heat pump** — produce cold or hot water for the HVAC.
- **BMS / BAS** — Building Management (or Automation) System: controllers plus a supervisor PC that read sensors and control equipment by rules and schedules.
- **Point** — one value in a BMS, e.g. "AHU-02 supply air temperature" or "AHU-02 fan on/off". A store can have thousands of points.
- **Setpoint** — the target value, e.g. "keep the zone at 21 °C".
- **Hard FM vs soft FM** — hard = physical building systems (HVAC, electrical, lifts); soft = services (cleaning, security, catering).
- **Reactive, preventive, predictive maintenance** — fix after it breaks; service on a calendar; service when data says failure is coming.

**Many-site retail estate** means hundreds of large buildings, in many countries, built over decades.

#### Deeper version
Why many sites are hard for a data platform:
- **Heterogeneity**: different BMS vendors, protocol versions and **point naming** ("AHU2_SAT", "SupplyAirTemp_02", "ZN-T"). You need a **semantic model** — a standard vocabulary. Public open standards exist for this: **Brick Schema** and **Project Haystack** (tagging/ontology for building points). Mention them as options, not as "what IKEA uses".
- **Connectivity**: store networks are segmented; OT (operational technology) networks are often isolated from IT for security. Gateways must be approved, patched and monitored remotely.
- **Local regulation**: energy reporting rules and privacy law differ per country.
- **Operations at scale**: you cannot send an engineer to every store. You need remote provisioning, configuration as code, and good monitoring ("which sites stopped sending data?").
- **Rollout waves**: a pilot site, then a wave of 10, then 50 — with a repeatable onboarding playbook.`,
      why: `Every design answer in this interview gets better if it respects how buildings really work: equipment and points, setpoints and schedules, technicians and contractors, and the mess of many different vendors. It also shows the "retail environment with many sites" nice-to-have even if you have not worked in FM.`,
      analogy: `Running 400 stores' buildings is like running 400 old houses, each with a different brand of boiler, thermostat and fuse box, and each labelled in a different language. Before you can compare them, you need one common labelling scheme and a reliable way to read every meter remotely.`,
      code: [
        {
          title: 'Same idea, three vendors: why a semantic mapping is needed',
          lang: 'python',
          code: `# Raw BMS point names from three stores (made-up but realistic)
raw_points = [
    {"site": "S-001", "point": "AHU2_SAT"},
    {"site": "S-017", "point": "AHU-02.SupplyAirTemp"},
    {"site": "S-230", "point": "ZONE3/AHU02/SA-T"},
]

# A mapping table (kept in the platform, reviewed per site at onboarding)
mapping = {
    ("S-001", "AHU2_SAT"): ("AHU-02", "supply_air_temp", "degC"),
    ("S-017", "AHU-02.SupplyAirTemp"): ("AHU-02", "supply_air_temp", "degC"),
    ("S-230", "ZONE3/AHU02/SA-T"): ("AHU-02", "supply_air_temp", "degC"),
}

for p in raw_points:
    asset, metric, unit = mapping[(p["site"], p["point"])]
    print(f'{p["site"]}: {p["point"]:<22} -> {asset} {metric} [{unit}]')`,
        },
      ],
      output: `\`\`\`text
S-001: AHU2_SAT               -> AHU-02 supply_air_temp [degC]
S-017: AHU-02.SupplyAirTemp   -> AHU-02 supply_air_temp [degC]
S-230: ZONE3/AHU02/SA-T       -> AHU-02 supply_air_temp [degC]
\`\`\`

Three vendor-specific names become one standard metric. After this mapping step, one query ("average supply air temperature for all AHUs") works across every store. In real life the mapping is created during site onboarding, partly automated by name patterns and confirmed by a person.`,
      questions: [
        {
          q: 'What is a BMS point?',
          a: 'One named value in the building management system — a sensor reading (temperature), a status (fan on/off) or a command/setpoint. Points are the raw material of building data.',
        },
        {
          q: 'Why is HVAC the focus of most energy projects?',
          a: 'It is usually the largest energy consumer in a large building, and it runs on schedules and setpoints that can be optimised without new hardware.',
        },
        {
          q: 'How do you compare data across hundreds of buildings from different vendors?',
          a: 'Normalise to a standard model: map every vendor point to a standard asset, metric and unit (optionally using Brick or Haystack ideas), store the mapping as data, and validate it at onboarding.',
        },
      ],
      spoken: `"Facility management is about keeping buildings safe, comfortable and running, and HVAC is usually the biggest energy user. The BMS controls it through thousands of points — temperatures, statuses and setpoints. The hard part at a many-site retailer is that every store can have a different vendor and naming, so before any analytics I'd build a semantic layer: map each raw point to a standard asset, metric and unit, store that mapping as data, and make it part of a repeatable site onboarding process."`,
      mistakes: [
        'Assuming every store has the same BMS and point names. Plan for heterogeneity from day one.',
        'Hard-coding point names in pipeline code. Keep the mapping in a table so onboarding a site is data entry, not a code change.',
        'Ignoring units (°C vs °F, kW vs W, cumulative kWh vs interval kWh). Normalise and record units explicitly.',
        'Follow-up trap: "What is Brick Schema?" An open ontology that describes building equipment, points and their relationships, so applications can query buildings in a standard way.',
      ],
      takeaway: 'Buildings are thousands of vendor-named points; a standard semantic mapping is what makes many sites comparable.',
    },
    {
      id: 'energy-esg-basics',
      title: 'Energy, ESG and Sustainability Reporting: Why the Data Matters',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Energy data drives cost savings and carbon reporting; reporting needs data you can trace and trust.',
      what: `**Energy** in buildings is mostly electricity (lights, HVAC fans, chillers, refrigeration) and heat (gas boilers, district heating). It is measured by **meters**:
- **kW (kilowatt)** = power, how fast energy is used **right now**.
- **kWh (kilowatt-hour)** = energy, how much was used **over time**. 1 kW for 1 hour = 1 kWh.
- **Main meter** = the whole site. **Sub-meters** = parts of it (HVAC, lighting, a tenant).

**ESG** = Environmental, Social and Governance — how companies report their impact beyond money. For buildings, the "E" is mostly **energy and greenhouse-gas emissions**.

**Emissions** are counted as **CO2e** (CO2-equivalent) and split into **scopes** (from the GHG Protocol, the common accounting standard):
- **Scope 1** — direct: fuel you burn on site (gas boilers, diesel generators), refrigerant leaks.
- **Scope 2** — purchased electricity, heat and cooling.
- **Scope 3** — everything else in the value chain (products, transport, customers travelling to stores…).

Building energy data mainly feeds **scope 1 and 2**.

#### Deeper version
- **Emission factors** turn kWh into kg CO2e. Scope 2 has two methods: **location-based** (grid average factor) and **market-based** (uses contracts like renewable energy certificates/PPAs). Reports often show both.
- **Regulation**: in the EU the **CSRD** (Corporate Sustainability Reporting Directive) requires large companies to report sustainability data with assurance (an auditor checks it). Its scope and timelines have been changed by later EU simplification proposals, so say "CSRD and related EU rules" and do not quote dates from memory.
- **What reporting needs from your platform**: completeness (every site, every month), **lineage** (where each number came from), **versioned emission factors**, handling of **estimates** for missing meter data (and flagging them), and **reproducibility** (re-running last year's report gives the same number). Unity Catalog lineage, Delta time travel and data quality checks directly support this.
- **IKEA context (public, phrase cautiously)**: IKEA and Ingka publish climate ambitions and annual sustainability reporting, including renewable energy investments. Do not quote targets unless you just read them.`,
      why: `Energy is both a **cost** and an **emissions** problem. A platform that measures energy accurately per site and per system lets the business find waste, prove savings from projects, and report emissions with evidence that an auditor can trace. This links your engineering work directly to a board-level topic.`,
      analogy: `kW is the speed of a car; kWh is the distance travelled. The electricity bill charges for distance (kWh), but the grid also cares about your top speed (peak kW). ESG reporting is like a logbook an inspector checks: every distance entry must show which odometer it came from.`,
      code: [
        {
          title: 'From kWh to CO2e for one site (plain Python, factors are illustrative)',
          lang: 'python',
          code: `# Monthly energy for one store (made-up numbers)
electricity_kwh = 420_000      # from the main electricity meter
gas_kwh = 150_000              # from the gas meter (scope 1)

# Illustrative emission factors in kg CO2e per kWh.
# Real factors come from official sources per country and year, and are versioned.
GRID_FACTOR_LOCATION = 0.35    # grid average (location-based scope 2)
GAS_FACTOR = 0.18              # natural gas combustion (scope 1)
RENEWABLE_SHARE = 0.80         # share covered by renewable contracts (market-based)

scope1_t = gas_kwh * GAS_FACTOR / 1000
scope2_location_t = electricity_kwh * GRID_FACTOR_LOCATION / 1000
scope2_market_t = electricity_kwh * (1 - RENEWABLE_SHARE) * GRID_FACTOR_LOCATION / 1000

print(f"Scope 1:                 {scope1_t:6.1f} t CO2e")
print(f"Scope 2 (location-based):{scope2_location_t:6.1f} t CO2e")
print(f"Scope 2 (market-based):  {scope2_market_t:6.1f} t CO2e  (simplified)")`,
        },
      ],
      output: `\`\`\`text
Scope 1:                   27.0 t CO2e
Scope 2 (location-based): 147.0 t CO2e
Scope 2 (market-based):    29.4 t CO2e  (simplified)
\`\`\`

Gas burned on site is scope 1; electricity is scope 2. The same electricity gives very different scope 2 numbers depending on the method. The market-based line is simplified: real market-based accounting uses contract-specific and residual-mix factors. The engineering lesson: **factors are data**, they must be stored with a version and validity period, and every report must record which version it used.`,
      questions: [
        {
          q: 'What is the difference between kW and kWh?',
          a: 'kW is power (rate right now); kWh is energy over time. Bills charge mostly kWh; peak kW affects demand charges and grid capacity.',
        },
        {
          q: 'Explain scope 1, 2 and 3.',
          a: 'Scope 1: direct emissions from your own fuel burning and refrigerants. Scope 2: purchased electricity, heat and cooling. Scope 3: all other value-chain emissions. Building meters feed mainly scope 1 and 2.',
        },
        {
          q: 'What does ESG reporting need from a data platform?',
          a: 'Complete and timely data per site, lineage back to meters, versioned emission factors, flagged estimates for gaps, reproducible results and access controls — so auditors can trust the numbers.',
        },
        {
          q: 'How would you handle a meter that was offline for a week?',
          a: 'Detect the gap with a freshness/completeness check, estimate (e.g. from same weekday history or the main meter minus other sub-meters), flag the rows as estimated, and report the share of estimated data.',
        },
      ],
      spoken: `"Energy data matters twice: it's a cost, and it's the basis for scope 1 and 2 emissions. Meters give kWh; emission factors turn that into CO2e, and scope 2 can be reported location-based or market-based. For reporting, the platform has to be trustworthy: every site and month complete, gaps estimated and flagged, emission factors stored as versioned data, and lineage from the report number back to the meter. In the EU, CSRD-type rules push towards audited sustainability data, so I'd treat that pipeline with the same rigour as financial data."`,
      mistakes: [
        'Mixing kW and kWh, or summing cumulative meter readings as if they were interval consumption.',
        'Hard-coding emission factors in code. They change by country and year; store them as versioned reference data.',
        'Silently filling gaps. Estimates must be flagged and counted.',
        'Follow-up trap: "Is scope 3 relevant for buildings?" Yes for things like construction materials and tenant energy, but the meter data you ingest mostly serves scope 1 and 2.',
      ],
      takeaway: 'Energy data is money and carbon; for reporting it must be complete, traceable and reproducible.',
    },
    {
      id: 'occupancy-utilisation-why',
      title: 'Why Occupancy and Space Utilisation Matter',
      level: 'basic',
      priority: 'good',
      frequency: 'common',
      summary: 'Knowing how many people use which space lets you save energy, right-size offices and plan cleaning — but it is privacy-sensitive.',
      what: `**Occupancy** = how many people are in a space (a count) or whether anyone is there (yes/no).
**Space utilisation** = how much of the available space or time is actually used.

Common measures:
- **Occupancy rate** = share of time a space is occupied at all (a meeting room is "in use" 40 % of working hours).
- **Utilisation** = how full it is when used (a 10-seat room used by 2 people = 20 %).
- **Peak occupancy** = the highest count in a period (for safety and capacity).

Where the data comes from: **PIR motion sensors** (yes/no presence), **people counters** at entrances (in/out counts), **desk sensors**, **Wi-Fi/badge data** (more privacy risk), **CO2** as an indirect signal, and **camera-based counters** that only output counts.

#### Deeper version
Why the business cares:
- **Energy**: heat, cool, ventilate and light only occupied zones (demand-controlled ventilation, schedules that follow real use).
- **Real estate decisions**: offices with 30 % average utilisation may need less space — huge cost savings on leases.
- **Operations**: clean rooms that were used; staff stores based on footfall patterns.
- **Comfort and safety**: CO2 high in crowded rooms; capacity limits.

**Privacy (GDPR)**: occupancy data can become **personal data** if it can identify a person (a single-desk sensor, badge or Wi-Fi MAC data). Good practice: collect **counts not identities**, aggregate early (at the gateway), set minimum group sizes for reporting, limit retention, document a **DPIA** (Data Protection Impact Assessment) and involve works councils where required. In many EU countries employee monitoring is strictly regulated.`,
      why: `Space and energy are two of the largest building costs. Occupancy data is the link between them: it tells you when to run HVAC and how much space you really need. In interviews, showing that you think about privacy at the same time is a strong signal.`,
      analogy: `A cinema knows how many seats were sold per showing. If the 10 a.m. show is always 5 % full, they cut it or use a smaller room. Occupancy data gives buildings the same "tickets sold" view — but you count tickets, not faces.`,
      code: [
        {
          title: 'Occupancy rate vs utilisation for one meeting room (plain Python)',
          lang: 'python',
          code: `# Hourly people counts for a 10-seat room over one 8-hour day
capacity = 10
counts = [0, 4, 6, 0, 0, 2, 8, 0]

hours_used = sum(1 for c in counts if c > 0)
occupancy_rate = hours_used / len(counts)                  # how often used
used_counts = [c for c in counts if c > 0]
utilisation_when_used = sum(used_counts) / (len(used_counts) * capacity)
peak = max(counts)

print(f"Occupancy rate:        {occupancy_rate:.0%}")
print(f"Utilisation when used: {utilisation_when_used:.0%}")
print(f"Peak occupancy:        {peak}/{capacity}")`,
        },
      ],
      output: `\`\`\`text
Occupancy rate:        50%
Utilisation when used: 50%
Peak occupancy:        8/10
\`\`\`

The room is in use half the day, and when used it is only half full (20 people-hours used out of 40 seat-hours available). That suggests smaller rooms would fit demand better. Both numbers are needed: "occupancy rate" alone would hide the fact that big rooms are used by small groups.`,
      questions: [
        {
          q: 'What is the difference between occupancy rate and utilisation?',
          a: 'Occupancy rate: how often a space is used at all. Utilisation: how full it is (count vs capacity), often measured only when used or over the whole period.',
        },
        {
          q: 'How can occupancy data save energy?',
          a: 'By driving HVAC and lighting from real presence: setback when zones are empty, demand-controlled ventilation by CO2 or counts, and schedules matching actual use.',
        },
        {
          q: 'Is occupancy data personal data?',
          a: 'It can be. Aggregated counts per zone are usually low-risk; desk-level, badge or Wi-Fi device data can identify people. Minimise, aggregate early, limit retention and do a DPIA.',
        },
      ],
      spoken: `"Occupancy tells you how many people use a space and when; utilisation compares that to capacity. That matters for energy — you only heat, cool and ventilate occupied zones — and for real estate, because low utilisation means you may need less space. I'd also be careful with privacy: I'd prefer anonymous counts over anything that identifies people, aggregate at the edge, keep retention short and involve the privacy team early, because under GDPR occupancy data can become personal data."`,
      mistakes: [
        'Reporting only average occupancy. Peaks, time-of-day profiles and utilisation vs capacity tell the real story.',
        'Collecting identifying data (MAC addresses, badge IDs) when counts would do.',
        'Treating CO2 as an exact people count. It is a lagging, indirect signal affected by ventilation.',
        'Follow-up trap: "What if the sensor is offline — is the room empty?" No. Distinguish "zero" from "no data" in the data model.',
      ],
      takeaway: 'Occupancy links energy and space decisions; measure counts not identities.',
    },
    {
      id: 'platform-end-to-end',
      title: 'The Whole Platform End to End (Explain the Architecture)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Sensor → gateway → MQTT/IoT hub → Kafka/Event Hubs → Databricks bronze/silver/gold → APIs → React/Power BI → Planon work orders.',
      what: `This is **the** question: "Walk me through how a reading from a sensor in a store ends up on a dashboard or as a maintenance ticket." Learn this flow by heart and draw it.

**1. Devices and building systems (the "things")**
Sensors (temperature, CO2, occupancy), energy meters, and the **BMS** controllers that run HVAC. They speak local protocols: **BACnet** (BMS), **Modbus** (meters), sometimes **OPC UA**, or **MQTT** for modern IoT sensors.

**2. Edge / IoT gateway (in the building)**
A small computer on the building network. It **polls** BACnet/Modbus points (asks "what is your value?" every minute), or receives MQTT messages, **normalises** them (adds site/device IDs, timestamps in UTC, units), **buffers** data when the internet is down (store and forward), and **sends** it to the cloud over an encrypted outbound connection. It may run small edge logic (filtering, aggregation, local alarms).

**3. Cloud ingestion (the front door)**
A managed IoT service or MQTT broker that authenticates each device (certificates), e.g. **Azure IoT Hub**, **AWS IoT Core**, or an MQTT broker on GCP (Google retired its Cloud IoT Core service in 2023, so on GCP you run or buy a broker). From there messages go to an **event stream**: **Kafka**, **Azure Event Hubs** (Kafka-compatible) or **Google Pub/Sub**. The stream is a durable buffer: many consumers can read it, and it absorbs bursts.

**4. Lakehouse on Databricks (medallion architecture)**
- **Bronze** — raw events exactly as received, appended to Delta tables (by Structured Streaming or Auto Loader). Never edited; it is your replay source.
- **Silver** — cleaned and conformed: parsed JSON, deduplicated, units fixed, bad values flagged, joined to the **device registry** and **IWMS master data** (site, space, asset IDs from Planon).
- **Gold** — business-ready aggregates: 15-minute and daily energy per site, occupancy per space per hour, KPIs, ML features and predictions.
- **Unity Catalog** governs all of it: permissions, lineage, audit.
- Batch data (Planon exports/APIs, weather, tariffs, emission factors) is ingested into the same layers.

**5. Analytics and ML**
Jobs train and score models (energy forecasts, anomaly detection, predictive maintenance) tracked with **MLflow**; results land in gold tables.

**6. Serving**
- **APIs** (REST/GraphQL, e.g. Node or Python services) read gold tables via a **Databricks SQL warehouse** or a fast serving store (Postgres/cache) for low-latency app queries.
- **React web app** for facility managers; **Power BI** dashboards for management, connected to Databricks SQL.
- **Alerts and integrations**: an alerting service turns anomalies into notifications and **creates work orders in Planon** via its API.

**7. Around everything**
Terraform for infrastructure, CI/CD for code and pipelines, monitoring (pipeline lag, device freshness, data quality), security (private networking, secrets in Key Vault/Secrets Manager, least privilege) and cost controls.

#### Deeper version
Design decisions you should be able to defend:
- **Why a stream between IoT hub and Databricks?** Decoupling: multiple consumers (lakehouse, real-time alerting), replay, back-pressure handling, and you can change downstream without touching devices.
- **Latency tiers**: alarms need seconds (stream processing or even edge logic); dashboards need minutes; reports need daily batch. Do not make everything real-time — it costs more.
- **Exactly-once vs at-least-once**: devices and MQTT (QoS 1) can send duplicates; dedupe in silver using (device_id, metric, ts) and Delta \`MERGE\` or streaming \`dropDuplicatesWithinWatermark\` (Spark 3.5+).
- **Late and out-of-order data**: gateways buffer for hours during outages; use event time and watermarks, and make gold aggregates **recomputable** for late windows.
- **Serving latency**: Databricks SQL is great for BI and analytical APIs; for sub-100 ms app lookups (latest reading per device), cache in Redis or sync gold into Postgres. (Databricks also offers newer managed Postgres/"Lakebase" options — check current availability.)
- **Naming changes**: Delta Live Tables is now called **Lakeflow Declarative Pipelines**, and Databricks Workflows/Jobs are under **Lakeflow Jobs**. Use whichever name the interviewer uses.`,
      why: `Every other question (scale, security, data quality, cost, ML) hangs on this picture. If you can draw it in 2 minutes and then zoom into any box, you demonstrate exactly the "cloud architecture + data engineering + full-stack" mix the ad asks for. As a MERN developer, the serving layer (APIs, React) is your strength; this walkthrough shows you understand the layers below it too.`,
      analogy: `Think of a postal system. Sensors write letters. The building gateway is the local post office: it collects letters from every house, stamps them with an address and date, and keeps them safe if the truck is late. The IoT hub is the airport security gate that checks each sender. Kafka is the giant sorting conveyor that never loses a letter and lets many departments read copies. Bronze is the archive of every letter as received; silver is letters opened, translated and filed under the right building; gold is the monthly summary for the boss. APIs and dashboards are the reception desk where people ask questions, and Planon is the repair department that gets a ticket when a letter says "the fan is broken".`,
      code: [
        {
          title: 'The architecture as a diagram you can draw on a whiteboard',
          lang: 'text',
          code: `STORE / BUILDING                         CLOUD
-------------------------------          ---------------------------------------------------------------
[Temp/CO2/occupancy sensors]--MQTT--+
[Energy meters]------------Modbus---+--> [IoT gateway / edge]  --TLS, outbound-->  [IoT Hub / MQTT broker]
[BMS controllers]----------BACnet---+     poll, normalise,                           auth per device (certs)
                                          buffer, send                                     |
                                                                                           v
                                                                 [Kafka / Event Hubs / Pub/Sub]  (raw topic)
                                                                      |                 |
                                                     real-time alert consumer     Databricks Structured Streaming
                                                                      |                 v
                                                                      |      BRONZE  raw events (Delta, append-only)
                                                                      |                 v
   [Planon (IWMS)] --batch/API--> master data: sites, spaces, assets ---> SILVER  clean, dedup, units, joined to registry
   [Weather, tariffs, emission factors] --batch------------------------->    v
                                                                         GOLD   15-min/daily KPIs, features, predictions
                                                                      |         |  (Unity Catalog: permissions + lineage)
                                                                      |         +--> MLflow models (forecast, anomaly, PdM)
                                                                      v         v
                                  [Alert service] --create work order--> [Planon]
                                                                         [Databricks SQL warehouse]
                                                                           |            |
                                                                   [Power BI]   [API (Node/Python)] --> [React app]

CROSS-CUTTING: Terraform | CI/CD | monitoring (lag, freshness, DQ) | Key Vault/secrets | private networking | cost`,
        },
        {
          title: 'One reading, as it looks at each stage',
          lang: 'json',
          code: `{
  "1_sensor_bacnet": "device 1201, object analog-input:3, present-value 22.43",

  "2_gateway_message": {
    "gateway_id": "gw-S042-01", "site_id": "S-042", "device_id": "1201",
    "point": "AI3", "value": 22.43, "unit": "degC",
    "ts": "2026-12-16T09:01:00Z", "seq": 884213
  },

  "3_bronze_row": { "payload": "<raw JSON string>", "ingest_ts": "2026-12-16T09:01:02Z",
                    "source": "eventhub:raw-telemetry", "partition": 7, "offset": 99120331 },

  "4_silver_row": { "site_id": "S-042", "building_id": "B-042-01", "space_id": "SP-3.14",
                    "asset_id": "AHU-02", "metric": "zone_temp", "value": 22.43,
                    "unit": "degC", "ts": "2026-12-16T09:01:00Z", "quality": "ok" },

  "5_gold_row": { "site_id": "S-042", "space_id": "SP-3.14", "hour": "2026-12-16T09:00:00Z",
                  "avg_temp": 22.1, "minutes_out_of_comfort": 0, "occupancy_avg": 14 }
}`,
        },
      ],
      output: `The diagram is your 2-minute answer. Read it left to right: local protocols in the building, a gateway that normalises and buffers, a secure cloud front door, a durable stream, the bronze → silver → gold lakehouse governed by Unity Catalog, then three ways out — BI, APIs + React, and alerts that create Planon work orders.

The JSON shows the **same reading** changing shape: a raw BACnet value, a normalised gateway message with IDs and UTC time, a bronze row that keeps the raw payload plus where it came from (offset, for replay), a silver row that is clean and linked to Planon's space and asset IDs, and a gold row that is an hourly business KPI.`,
      questions: [
        {
          q: 'Walk me through the architecture from sensor to dashboard.',
          a: 'Sensors/BMS → gateway (poll BACnet/Modbus, normalise, buffer) → IoT hub with device auth → Kafka/Event Hubs → Databricks streaming into bronze (raw), silver (clean, deduped, joined to Planon master data), gold (KPIs) → Databricks SQL → Power BI and APIs/React; alerts → Planon work orders.',
        },
        {
          q: 'Why not write directly from the gateway into Databricks?',
          a: 'A stream decouples producers and consumers, absorbs bursts, allows replay, and lets other consumers (real-time alerts) read the same data. The IoT hub also handles device identity and security at scale.',
        },
        {
          q: 'What lives in bronze, silver and gold?',
          a: 'Bronze: raw, append-only, replayable. Silver: cleaned, typed, deduplicated, conformed and enriched with master data. Gold: aggregated, business-ready tables and features for BI, APIs and ML.',
        },
        {
          q: 'Where would you put real-time alerting?',
          a: 'Close to the stream: a streaming job or small consumer on the event stream for seconds-level alerts, or even at the edge for safety-critical ones. Not on a daily batch gold table.',
        },
        {
          q: 'What happens if a store loses internet for 6 hours?',
          a: 'The gateway buffers and forwards later; data arrives late but with original timestamps. Streaming uses event time and watermarks, dedupe handles retries, and gold windows for that period are recomputed.',
        },
      ],
      spoken: `"In the building, sensors, meters and the BMS speak BACnet, Modbus or MQTT. A gateway on site polls them, adds IDs and UTC timestamps, buffers if the connection drops, and sends securely to a cloud IoT hub that authenticates each device. From there events land in a stream like Kafka or Event Hubs. Databricks Structured Streaming writes them raw into a bronze Delta table, then cleans, deduplicates and joins them to Planon's site, space and asset master data in silver, and builds KPIs and ML features in gold, all governed by Unity Catalog. Power BI and our APIs read gold through a SQL warehouse, a React app sits on the APIs, and anomalies create work orders in Planon. Terraform, CI/CD, monitoring and security wrap the whole thing."`,
      mistakes: [
        'Drawing only the cloud part. Interviewers for this role want to hear about gateways, protocols, buffering and device identity too.',
        'Making everything real-time. Separate seconds (alarms), minutes (dashboards) and daily (reports) latency needs.',
        'Forgetting master data. Without Planon IDs, sensor data cannot answer business questions per space or asset.',
        'Saying "exactly-once end to end" without explaining how. Devices resend; you need idempotent writes and dedupe keys.',
        'Follow-up trap: "What would you change on GCP?" IoT Core is retired, so use an MQTT broker (managed or self-run) into Pub/Sub; Databricks runs on GCP as well.',
      ],
      takeaway: 'Sensor → gateway → IoT hub → stream → bronze/silver/gold → SQL/APIs/BI → Planon: draw it, then zoom into any box.',
    },
    {
      id: 'mern-bridge',
      title: 'Bridging a MERN Background to This Role (Honestly)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'What transfers from MERN, how to talk about gaps without bluffing, and a 30/60/90-day learning plan.',
      what: `You will be asked, directly or indirectly: "Your background is MERN. Why are you a fit for a data and IoT role?" A strong answer has three parts: **what transfers**, **what is new and how you are closing it**, and **why you want it**.

**What genuinely transfers**
- **APIs and services**: REST/GraphQL design, auth, pagination, validation, error handling — the ad's back-end/full-stack line is your home ground.
- **React**: web front-ends for building data.
- **Node.js event-driven thinking**: async I/O, queues, webhooks, retries, idempotency — the same ideas as event streaming.
- **Databases**: MongoDB document modelling and PostgreSQL SQL (joins, indexes, window functions) transfer to Spark SQL and Delta tables.
- **Cloud basics (AWS)**: IAM, S3, compute, networking concepts map to Azure/GCP equivalents.
- **Docker**: containers for gateways, APIs and jobs.
- **Production habits**: logging, monitoring, debugging incidents, CI/CD.

**What is new**
Spark/PySpark at scale, Databricks and Delta Lake, Unity Catalog, streaming semantics (watermarks, exactly-once), building protocols (BACnet/Modbus/OPC UA), Terraform at platform scale, MLflow.

**How to say it**
Be specific and honest: "I haven't run Databricks in production yet. I've [fill in your own example: e.g. completed the Databricks Data Engineer Associate learning path / built a personal lakehouse project ingesting simulated sensor data with Auto Loader and Delta]." Never claim production experience you do not have.

#### Deeper version
**Mapping table you can say out loud**
- MongoDB collection of events → Delta table in bronze (append-only).
- Mongo aggregation pipeline → Spark DataFrame transformations / SQL \`GROUP BY\`.
- Node worker consuming a queue → Structured Streaming query reading Kafka.
- Express API with Postgres → API over Databricks SQL / gold tables.
- Docker Compose dev setup → Terraform + CI/CD for the real platform.

**30/60/90-day plan (for the "how would you ramp up" question)**
- **Days 1–30 — learn the landscape**: get access, read architecture docs, run the existing pipelines locally/in dev, onboard one test device end to end, pair with the data and IWMS teams, ship one small fix. Learn Unity Catalog structure and the CI/CD flow.
- **Days 31–60 — own a slice**: own one pipeline or API (e.g. occupancy gold tables + an API endpoint), add data quality checks and monitoring, document a runbook, contribute to a site onboarding.
- **Days 61–90 — lead**: lead the technical design for a small multi-site piece (e.g. next rollout wave), propose one improvement (cost, reliability, a reusable onboarding template), present to stakeholders.`,
      why: `Interviewers do not expect a MERN developer to know everything about Databricks or BACnet. They want to see self-awareness, learning speed and evidence of transfer. A bluff gets exposed in one follow-up question; an honest, specific plan builds trust.`,
      analogy: `A good car mechanic moving to trucks does not pretend to know trucks. They say: "Engines, brakes and diagnostics are the same principles; the scale and the air brakes are new, and here is how I am learning them." Interviewers believe that.`,
      code: [
        {
          title: 'Answer template: "Why should we hire a MERN developer for this?"',
          lang: 'text',
          code: `1. TRANSFER (20 sec)
   "For [fill in: number] years I have built production APIs and React apps on Node,
    MongoDB/PostgreSQL and AWS. In [fill in your own example: project], I designed
    [fill in: e.g. an event-driven flow with queues, retries and idempotency]."

2. BRIDGE (20 sec)
   "That maps directly to the serving and integration side of this role: APIs over
    gold tables, React dashboards and the Planon integration. Event-driven thinking
    carries over to Kafka and streaming."

3. GAP + PLAN (20 sec)
   "Databricks and building protocols are newer for me. I have [fill in: course,
    certification, personal project]. In my first 90 days I would [one sentence]."

4. MOTIVATION (10 sec)
   "I want to work closer to data and physical systems, and cutting real energy use
    across hundreds of buildings is the kind of impact I'm looking for."`,
        },
        {
          title: 'The same aggregation in Mongo and in PySpark (shows the transfer)',
          lang: 'python',
          code: `# MongoDB (what you know):
# db.readings.aggregate([
#   { $match: { metric: "energy_kwh" } },
#   { $group: { _id: "$site_id", total: { $sum: "$value" } } }
# ])

# PySpark (what the role uses) - same idea, runs distributed
from pyspark.sql import functions as F

totals = (
    spark.table("main.silver.readings")          # Unity Catalog: catalog.schema.table
    .filter(F.col("metric") == "energy_kwh")
    .groupBy("site_id")
    .agg(F.sum("value").alias("total_kwh"))
)
totals.show()`,
        },
      ],
      output: `The template forces a 70-second answer with evidence, a bridge to the job, an honest gap and a plan. Fill the slots with your own real examples — never invent projects.

The code shows that a Mongo aggregation (\`$match\` + \`$group\`) is the same idea as a PySpark \`filter\` + \`groupBy().agg()\`. The difference is scale and execution: Spark splits the table across many machines and runs the steps lazily as one optimised plan. (The PySpark snippet needs a Databricks/Spark session with a \`spark\` object and that table.)`,
      questions: [
        {
          q: 'You have mainly worked with MERN. Why this role?',
          a: 'Use the template: transferable strengths (APIs, React, event-driven, SQL, AWS, Docker), how they map to the serving/integration layer, the honest gap (Databricks, protocols) with what you have done to close it, and motivation.',
        },
        {
          q: 'What would you do in your first 90 days?',
          a: '30: learn the platform, run pipelines, onboard a test device, ship a small fix. 60: own a pipeline or API slice with tests, DQ and a runbook. 90: lead the technical design of a small rollout piece and propose one improvement.',
        },
        {
          q: 'Have you used Databricks?',
          a: 'Answer truthfully. If only through courses or a personal project, say exactly that, then show depth by explaining Delta, medallion layers and Unity Catalog clearly.',
        },
      ],
      spoken: `"My background is full-stack, mostly Node, React, MongoDB and Postgres on AWS. A lot of it transfers directly: designing APIs, event-driven flows with retries and idempotency, SQL, containers and running things in production. That covers the serving and integration side of this platform — APIs over the lakehouse, React dashboards and the Planon integration. Databricks and building protocols are newer for me, and I've been closing that gap deliberately with hands-on practice. In my first months I'd want to own a real slice end to end, like an occupancy pipeline plus its API, and then lead a rollout piece."`,
      mistakes: [
        'Apologising for your background. Lead with strengths, then the gap.',
        'Bluffing production Databricks or BACnet experience. One follow-up exposes it and destroys trust.',
        'Being vague: "I learn fast." Give evidence: a course, a project, a time you learned a new stack quickly [fill in your own example].',
        'Follow-up trap: "What is the hardest part of this role for you?" Name a real one (e.g. Spark performance tuning at scale) and your plan for it.',
      ],
      takeaway: 'Lead with what transfers, name the gap honestly, show a concrete plan — never bluff.',
    },
    {
      id: 'two-week-study-plan',
      title: 'A 2-Week Study Plan Across This Section',
      level: 'basic',
      priority: 'must',
      frequency: 'occasional',
      summary: 'Day-by-day plan through ikea-role, ikea-company, python, data-engineering, spark, databricks, streaming, iot, cloud-architecture, devops-iac and analytics-ml.',
      what: `This plan assumes about **3–4 focused hours a day** and starts from zero beyond MERN. Each day: read the topics, say the 30-second "spoken" answers out loud, do the rapid-fire, then try 1–2 problems from that stack.

**Week 1 — foundations**
- **Day 1 — ikea-role, then ikea-company, then python**: read the JD topic, the business topics and \`platform-end-to-end\` here; then skim the **About IKEA** stack (\`ikea-company\`: history, organisation, values and values-based behavioural questions). Start the \`python\` stack (syntax, data structures, functions).
- **Day 2 — python**: comprehensions, error handling, typing, working with JSON/dates, virtual environments. Write small scripts.
- **Day 3 — data-engineering**: ETL vs ELT, batch vs streaming, data modelling (facts/dimensions), data quality, file formats (Parquet), partitioning.
- **Day 4 — spark**: DataFrames, lazy evaluation, transformations vs actions, joins, groupBy, window functions, shuffles, partitions.
- **Day 5 — databricks**: workspace, clusters/serverless, notebooks, Delta Lake (ACID, time travel, MERGE), medallion, Auto Loader, Lakeflow Jobs and Declarative Pipelines (formerly DLT), Unity Catalog.
- **Day 6 — streaming**: Kafka/Event Hubs/Pub/Sub basics, Structured Streaming, event time, watermarks, checkpoints, exactly-once, late data.
- **Day 7 — review + mock**: draw the end-to-end architecture from memory; record yourself explaining it in 3 minutes; redo rapid-fire you missed.

**Week 2 — domain, platform, leadership**
- **Day 8 — iot**: MQTT (topics, QoS, retained messages), BACnet, Modbus, OPC UA, gateways, edge, device provisioning, digital twins.
- **Day 9 — cloud-architecture**: networking (VNets/VPCs, private endpoints), IAM, storage, compute options, Azure/AWS/GCP equivalents, security and cost.
- **Day 10 — devops-iac**: Git flows, CI/CD for data (Databricks Asset Bundles), Docker, Kubernetes basics, Terraform, monitoring and testing data pipelines.
- **Day 11 — analytics-ml**: building KPIs, gold layer for BI, Power BI basics, forecasting, anomaly detection, predictive maintenance, MLflow, LLM/agentic ideas.
- **Day 12 — ikea-role system design**: the method + the four worked designs. Do two designs on paper against a timer (35 min each).
- **Day 13 — ikea-role leadership + behavioural**: multi-site projects, estimation, handover, stakeholders, STAR templates filled with **your own** stories, questions to ask. Revisit \`ikea-company\` for values-based questions and "Why IKEA?".
- **Day 14 — full mock**: one system design, one coding (Python/PySpark/SQL), one behavioural round. Rest in the evening.

#### Deeper version
If you have less time, the **minimum viable path** is: \`platform-end-to-end\` → a quick pass of \`ikea-company\` → databricks (Delta, medallion, Unity Catalog) → spark basics → python basics → streaming basics → one worked design → \`mern-bridge\` → STAR templates. Those cover the must-haves.

If you have more time, build a tiny **portfolio project**: a Python script simulating 10 sensors publishing to a local MQTT broker (e.g. Mosquitto in Docker), a consumer writing to files, and a Databricks Free Edition / Community-style workspace (check what Databricks currently offers for free) loading those files with Auto Loader into bronze/silver/gold, plus a small Express + React page reading gold. Being able to say "I built a mini version of this" is very persuasive.`,
      why: `The section has ten stacks; without a plan you will over-study the comfortable parts (APIs) and under-study the must-haves (Databricks, Python, pipelines). A day-by-day plan also builds the habit of speaking answers out loud, which is what the interview actually tests.`,
      analogy: `It is like training for a 10 km run when you can already run 3 km. You don't run 10 km on day one; you add distance in a planned way, with a rest-and-review day, and you practise on the real course (mock interviews) before race day.`,
      code: [
        {
          title: 'Daily routine checklist',
          lang: 'text',
          code: `[ ] 60-90 min  read today's stack topics (what + deeper version)
[ ] 20 min     say 5 "spoken" answers out loud, record one
[ ] 15 min     rapid-fire for today's stack (cover the answer, then check)
[ ] 45-60 min  1-2 problems from today's stack, written by hand first
[ ] 15 min     add 3 lines to my "my stories" file (STAR examples I can reuse)
[ ] 5 min      write down 1 thing I still don't understand -> tomorrow's first task`,
        },
      ],
      output: `The routine mixes reading, speaking, recall and problem solving every day. The "my stories" file grows into the material for behavioural questions, and the "still don't understand" line makes sure gaps are closed the next morning instead of piling up.`,
      questions: [
        {
          q: 'How have you prepared for this role?',
          a: 'Describe the plan honestly: studied Databricks, Spark, streaming and building protocols in a structured way, practised system designs for energy and occupancy, and [fill in: any hands-on project or course you actually completed].',
        },
        {
          q: 'What would you learn first if you joined tomorrow?',
          a: 'The existing platform: how data flows today, the Unity Catalog layout, CI/CD and the site onboarding process — then the specific BMS vendors and Planon data model.',
        },
        {
          q: 'Which certification would you pursue?',
          a: 'The ad mentions Databricks Data Engineer Professional and cloud architect certifications. A realistic path is the Databricks Data Engineer Associate first, then Professional.',
        },
      ],
      spoken: `"I prepared in a structured way over two weeks. First the foundations — Python, Spark and Databricks with Delta Lake and Unity Catalog, and streaming concepts like watermarks and checkpoints. Then the domain — MQTT, BACnet and Modbus, gateways, and building KPIs like energy intensity and utilisation. Then I practised full system designs, like an energy monitoring platform for hundreds of sites, out loud and against a timer. Alongside that I've been building a small end-to-end project so I'm not only talking theory."`,
      mistakes: [
        'Spending most of the time on APIs and React because they feel comfortable. Those are your strengths already.',
        'Only reading. Saying answers out loud and drawing the architecture from memory is what makes it stick.',
        'Skipping behavioural preparation. Leadership and stakeholder questions are explicitly in the ad.',
        'Follow-up trap: "What did you build to learn?" Only mention projects you really built.',
      ],
      takeaway: 'Foundations in week 1, domain and leadership in week 2, speak every answer out loud.',
    },
    {
      id: 'questions-to-ask',
      title: 'Questions to Ask the Interviewer',
      level: 'basic',
      priority: 'good',
      frequency: 'very common',
      summary: 'Smart questions about the platform, the team, the rollout and success criteria — they show you think like the role.',
      what: `At the end you will hear "Do you have any questions for us?" Good questions show you understand the role and help you decide if you want it. Ask 3–4, pick by interviewer type.

**About the platform (to a tech lead / architect)**
- "Where is the platform today — how many sites are connected, and what does the current data flow look like?"
- "Which cloud and which Databricks setup are you on, and how is Unity Catalog organised — per domain, per environment?"
- "How do you connect to BMS systems today — your own gateways, a vendor platform, or a mix?"
- "What is the biggest technical pain right now: ingestion reliability, data quality, cost, or onboarding speed?"

**About the IWMS transformation**
- "What does the 'foundational transformation in IWMS' mean in practice — a new Planon setup, a migration, or integrating data around it?"
- "Who owns the master data for sites, spaces and assets?"

**About delivery and the team (to a manager)**
- "What would success look like for this role after 6 and 12 months?"
- "How is the team structured — data engineers, IoT, platform, product owners? Who would I work with most?"
- "How are rollout waves planned across countries, and who operates the platform after handover?"
- "The team section mentions HR Tech — how does this role relate to that team and to Real Estate?" (The ad mentions both; asking politely shows careful reading.)

**About ways of working and growth**
- "What does a typical week look like?"
- "How do you support learning — for example Databricks or cloud certifications mentioned in the ad?"
- "Where do you see agentic AI being useful for real estate in the next year?"

#### Deeper version
Avoid questions answered in the ad or on the website, and avoid salary/benefits in technical rounds (save them for HR). Use their answers: if they say "onboarding sites is slow", connect it back: "That's interesting — in my design answer I suggested a template-driven onboarding; is that the direction you're heading?" That turns a question into one more chance to show fit.`,
      why: `Questions show curiosity, preparation and seniority. Asking about success criteria, ownership and current pain points sounds like someone who will lead a workstream. It also reveals red flags (no clear owner for master data, no operations team for handover) that matter for your decision.`,
      analogy: `Asking questions at the end is like test-driving a car after the salesperson has inspected your driving licence. It is your turn to check the brakes and ask about the service history.`,
      code: [
        {
          title: 'Pick-list by interviewer',
          lang: 'text',
          code: `TECH LEAD / ARCHITECT    -> current data flow, BMS connectivity, Unity Catalog layout,
                            biggest technical pain, how they test pipelines
ENGINEERING MANAGER      -> 6/12-month success, team structure, rollout planning,
                            who operates after handover, how decisions are made
BUSINESS / REAL ESTATE   -> which KPIs leaders care about most, how data is used today,
                            what a "trustworthy" dashboard means to them
HR                       -> learning support, certifications, hybrid policy, next steps`,
        },
      ],
      output: `Choose questions for the person in front of you. Technical people enjoy explaining their architecture; managers care about outcomes and team; business people care about decisions and KPIs. One good follow-up on their answer is worth more than five prepared questions read from a list.`,
      questions: [
        {
          q: 'Do you have any questions for us?',
          a: 'Always yes. For example: "What would success look like in this role after 12 months?" and "What is the biggest pain in the current platform — ingestion, data quality, cost or onboarding speed?"',
        },
        {
          q: 'What should you avoid asking?',
          a: 'Things clearly answered in the ad, salary in a technical round, and questions that suggest you did not read about Ingka or the role.',
        },
        {
          q: 'How many questions should you ask?',
          a: 'Two to four good ones, depending on time. Quality and follow-up matter more than count.',
        },
      ],
      spoken: `"Yes, a few. First, where is the platform today — how many sites are connected and what's the biggest pain: ingestion reliability, data quality, cost or onboarding speed? Second, what does the IWMS transformation mean in practice for this team — a new Planon setup, or building the data foundation around it? And third, what would success look like for this role after twelve months?"`,
      mistakes: [
        'Saying "No, I think you covered everything." It sounds uninterested.',
        'Asking questions whose answers are in the job ad.',
        'Asking only about benefits or remote work in a technical round.',
        'Not listening to the answer. Use it to connect back to something you said earlier.',
      ],
      takeaway: 'Ask about the platform today, success criteria and ownership — then connect their answer to your strengths.',
    },
    {
      id: 'building-data-model',
      title: 'The Core Data Model for Building Data',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Site → building → floor → space → asset → point, plus a long narrow readings table — the backbone of every design answer.',
      what: `Almost every design question needs the same data model. Two kinds of data:

**1. Reference (master) data — slowly changing, small**
- **site** (a store, DC or office) → **building** → **floor** → **space** (room/zone).
- **asset** (an AHU, chiller, meter) located in a space.
- **device** (a physical sensor or gateway) and **point** (one measurable value, e.g. AHU-02 supply temperature).
- A **point mapping** from raw vendor names to standard \`metric\` + \`unit\`.

**2. Time-series (fact) data — huge, append-mostly**
- **readings**: \`site_id, device_id, point_id, metric, value, unit, ts, ingest_ts, quality\`.
- **events/alarms**: \`asset_id, alarm_code, severity, start_ts, end_ts\`.
- **work orders** from the IWMS: \`wo_id, asset_id, type, created_ts, closed_ts, cost\`.

The readings table is **long and narrow** ("one row per value") rather than wide ("one column per sensor"), because new sensors appear all the time.

#### Deeper version
- **Keys**: use IWMS IDs for sites/spaces/assets where possible; generate stable IDs for devices and points; never key on vendor names.
- **SCD Type 2** (Slowly Changing Dimension) for mappings: a sensor moves from room A to room B on 1 March → keep both rows with \`valid_from\`/\`valid_to\`, so historic readings still map to room A.
- **Time**: store \`ts\` in **UTC** plus the site's **time zone** in the site table; compute local-time KPIs (opening hours) in gold.
- **Partitioning/clustering** in Delta: cluster readings by \`site_id\` and date (liquid clustering is the current Databricks recommendation for new tables; classic \`PARTITIONED BY (date)\` + Z-ORDER is the older approach).
- **Cumulative vs interval**: energy meters often report a cumulative counter; silver converts it to interval consumption (difference between readings), handling resets and rollovers.
- **Quality flags**: \`ok\`, \`suspect\`, \`estimated\`, \`missing\` — never silently drop or fill.
- **Gold** is a **star schema**: facts (energy_15min, occupancy_hourly) with dimensions (site, space, asset, date) for BI.
- Open standards like **Brick Schema** and **Project Haystack** describe equipment–point relationships; worth mentioning as inspiration for the semantic layer.`,
      why: `A wrong data model makes everything later painful: dashboards cannot join to Planon, moved sensors corrupt history, and adding a new sensor needs a schema change. Getting this right is what "data modelling" in the ad means for this domain.`,
      analogy: `The reference data is the **address book** (who lives where); readings are the **letters** (millions, each stamped with sender and time). You keep the address book small and correct, and you never rewrite letters — you just file them by sender and date.`,
      code: [
        {
          title: 'Unity Catalog tables for the core model (Databricks SQL)',
          lang: 'sql',
          code: `-- Reference data (silver), names follow catalog.schema.table
CREATE TABLE IF NOT EXISTS re_prod.silver.space (
  space_id     STRING NOT NULL,   -- IWMS (Planon) ID
  floor_id     STRING,
  building_id  STRING NOT NULL,
  site_id      STRING NOT NULL,
  name         STRING,
  area_m2      DOUBLE,
  capacity     INT
);

CREATE TABLE IF NOT EXISTS re_prod.silver.point_mapping (
  site_id      STRING NOT NULL,
  raw_point    STRING NOT NULL,   -- vendor name, e.g. 'AHU2_SAT'
  point_id     STRING NOT NULL,   -- stable platform ID
  asset_id     STRING,
  space_id     STRING,
  metric       STRING NOT NULL,   -- standard name, e.g. 'supply_air_temp'
  unit         STRING NOT NULL,
  valid_from   TIMESTAMP NOT NULL,
  valid_to     TIMESTAMP          -- NULL = current (SCD type 2)
);

-- Time-series facts (silver): long and narrow
CREATE TABLE IF NOT EXISTS re_prod.silver.readings (
  site_id    STRING    NOT NULL,
  point_id   STRING    NOT NULL,
  metric     STRING    NOT NULL,
  value      DOUBLE,
  unit       STRING,
  ts         TIMESTAMP NOT NULL,  -- event time, UTC
  ingest_ts  TIMESTAMP NOT NULL,
  quality    STRING    NOT NULL   -- ok | suspect | estimated
)
CLUSTER BY (site_id, ts);         -- liquid clustering`,
        },
        {
          title: 'Point-in-time join: map each reading to the space it was in at that time',
          lang: 'sql',
          code: `SELECT r.ts, r.value, m.space_id, s.name AS space_name
FROM re_prod.silver.readings r
JOIN re_prod.silver.point_mapping m
  ON  r.site_id  = m.site_id
  AND r.point_id = m.point_id
  AND r.ts >= m.valid_from
  AND (m.valid_to IS NULL OR r.ts < m.valid_to)
JOIN re_prod.silver.space s ON s.space_id = m.space_id
WHERE r.metric = 'zone_temp'
  AND r.ts >= current_timestamp() - INTERVAL 1 DAY;`,
        },
      ],
      output: `The first block creates the backbone: spaces keyed by Planon IDs, a point mapping with \`valid_from/valid_to\` (SCD type 2), and a long narrow readings table clustered by site and time so queries for "one site, last week" read few files.

The second block shows why SCD2 matters: each reading joins to the mapping row that was valid **at the reading's time**. If a sensor moved rooms last month, old readings still count for the old room.`,
      questions: [
        {
          q: 'Long/narrow or wide table for sensor readings?',
          a: 'Long and narrow (one row per point per timestamp) in silver: new sensors need no schema change and it compresses well. Pivot to wide in gold for specific ML features or reports.',
        },
        {
          q: 'A sensor is moved to another room. What happens to history?',
          a: 'Keep the mapping as SCD type 2 with validity dates and do point-in-time joins, so old readings stay with the old room and new readings go to the new one.',
        },
        {
          q: 'How do you handle cumulative energy counters?',
          a: 'Convert to interval consumption by taking the difference from the previous reading per meter (window LAG), and handle counter resets/rollovers and negative deltas as quality issues.',
        },
        {
          q: 'How would you partition the readings table?',
          a: 'For new Delta tables on Databricks, liquid clustering on (site_id, ts) or similar. Older style: partition by date and Z-ORDER by site/point. Avoid partitioning by high-cardinality columns like device_id.',
        },
      ],
      spoken: `"I separate reference data from time series. Reference data is site, building, floor, space and asset, keyed by the IWMS IDs, plus a point mapping that turns vendor point names into standard metrics and units. That mapping is SCD type 2 so moved sensors don't rewrite history. The readings themselves are a long, narrow table in UTC with quality flags, clustered by site and time. Gold is a star schema for BI. With that backbone, every new site is mapping data, not code changes."`,
      mistakes: [
        'One column per sensor (wide table) — every new sensor becomes a schema change.',
        'Storing local time without the time zone. Daylight-saving changes create duplicate or missing hours.',
        'Overwriting the mapping when a sensor moves, so all history jumps to the new room.',
        'Follow-up trap: "Why not store readings in MongoDB?" You can for small apps, but at billions of rows for analytics, columnar Delta/Parquet with a distributed engine is far cheaper and faster to scan.',
      ],
      takeaway: 'Small, versioned reference data keyed by IWMS IDs + one long narrow UTC readings table = a model that scales to every site.',
    },
    {
      id: 'system-design-method',
      title: 'System Design Interviews for This Domain: The Method',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A repeatable 8-step approach: requirements, scale estimate, data model, ingestion, storage, processing, serving, then security, cost and monitoring.',
      what: `System design rounds are open questions like "Design an energy monitoring platform for 400 stores." There is no single right answer; they judge **how you think**. Use the same steps every time.

1. **Clarify requirements (3–5 min)** — who are the users (facility managers, energy team, execs, Planon)? What questions must they answer? Latency (real-time alert vs daily report)? How many sites/devices? Data retention? Existing systems?
2. **Estimate scale (2–3 min)** — sites × devices × readings per minute → events/second, bytes/day, rows/year.
3. **Data model (3 min)** — reference data + time-series facts (see the data model topic).
4. **Ingestion (5 min)** — protocols, gateway, IoT hub, stream, bronze.
5. **Storage and processing (5 min)** — Delta medallion, streaming vs batch, dedupe, late data, aggregates.
6. **Serving (5 min)** — BI, APIs, apps, alerts, Planon integration.
7. **Non-functionals (5 min)** — security, governance/GDPR, reliability, monitoring, cost, CI/CD.
8. **Trade-offs and rollout (3 min)** — what you would do first (pilot), what you would postpone, risks.

Say each step out loud, draw as you go, and **check in** with the interviewer ("Shall I go deeper on ingestion or on serving?").

#### Deeper version
**Back-of-envelope scale template** (memorise the method, not numbers):
- Sites S = 400; points per site P = 500 (realistic range: hundreds to several thousand per large building).
- Sample interval: 1 reading per point per minute → S × P = 200,000 readings/min ≈ **3,300 events/s** average.
- Per day: 200,000 × 1,440 ≈ **288 million rows/day** ≈ 105 billion rows/year.
- Size: ~200 bytes JSON per event raw → ~58 GB/day raw; in Delta/Parquet with compression often 10× smaller → a few GB/day in silver.
- Peak: gateways reconnecting after an outage can send hours of backlog at once — design for **5–10× average**.

What this tells you: 3,300 events/s is **moderate** for Kafka/Event Hubs (a few partitions/throughput units); the challenge is **number of devices and data volume over years**, not raw throughput. So focus on clustering, compaction, retention tiers and aggregates.

**Non-functional checklist**: availability target, RPO/RTO (how much data you can lose / how fast to recover), multi-region or not, data residency (EU data in EU), encryption, least privilege, PII, cost per site per month, observability (freshness per site, pipeline lag, DQ failure rate).`,
      why: `Without a method you jump straight into tools ("I'd use Kafka!") and miss requirements, scale or security. The method guarantees you cover what the interviewer has on their scoring sheet, and it lets you manage time in a 45–60 minute round.`,
      analogy: `It is like an architect designing a house: first ask who lives there and what they need, then measure the plot, then sketch rooms, then plumbing and wiring, and only at the end choose the brand of taps. Starting with taps (tools) is the classic mistake.`,
      code: [
        {
          title: 'Scale estimate you can do on the whiteboard (plain Python to check the maths)',
          lang: 'python',
          code: `sites = 400
points_per_site = 500
readings_per_point_per_min = 1
bytes_per_event_raw = 200
compression = 10          # Parquet/Delta vs raw JSON, rough

per_min = sites * points_per_site * readings_per_point_per_min
per_sec = per_min / 60
per_day = per_min * 60 * 24
raw_gb_day = per_day * bytes_per_event_raw / 1e9
delta_gb_day = raw_gb_day / compression

print(f"events/s (avg):      {per_sec:,.0f}")
print(f"events/s (peak x10): {per_sec * 10:,.0f}")
print(f"rows/day:            {per_day:,.0f}")
print(f"rows/year:           {per_day * 365 / 1e9:,.1f} billion")
print(f"raw GB/day:          {raw_gb_day:,.1f}")
print(f"Delta GB/day (est):  {delta_gb_day:,.1f}")
print(f"Delta TB/year (est): {delta_gb_day * 365 / 1000:,.1f}")`,
        },
        {
          title: 'Requirement questions to ask first',
          lang: 'text',
          code: `USERS      Who uses it? Facility managers, energy team, execs, other systems (Planon)?
QUESTIONS  Which 3 questions must it answer on day one?
LATENCY    Seconds (alarms)? Minutes (live dashboard)? Daily (reports)?
SCALE      How many sites now / in 2 years? Points per site? Sampling rate?
SOURCES    Which BMS vendors / meters / sensors? Existing gateways? Planon APIs?
HISTORY    How many years to keep raw? Aggregates?
CONSTRAINTS Cloud already chosen? Data residency? Budget? Team size?
PRIVACY    Any personal data (occupancy, badges)?`,
        },
      ],
      output: `\`\`\`text
events/s (avg):      3,333
events/s (peak x10): 33,333
rows/day:            288,000,000
rows/year:           105.1 billion
raw GB/day:          57.6
Delta GB/day (est):  5.8
Delta TB/year (est): 2.1
\`\`\`

About 3,300 events per second on average is comfortable for a managed stream. The bigger story is **105 billion rows a year**: you need good clustering, compaction, retention rules (e.g. raw for 2 years, 15-minute aggregates forever) and pre-aggregated gold tables so dashboards never scan raw data.`,
      questions: [
        {
          q: 'How do you start a system design question?',
          a: 'Clarify users, key questions, latency and scale before drawing anything. Then estimate scale, sketch the data model and walk through ingestion → storage/processing → serving → non-functionals.',
        },
        {
          q: 'Estimate the data volume for 400 sites.',
          a: 'State assumptions (500 points/site, 1/min): ~3,300 events/s, ~290M rows/day, ~105B rows/year, tens of GB/day raw, a few GB/day compressed in Delta. Then say what that implies.',
        },
        {
          q: 'What non-functional requirements matter most here?',
          a: 'Reliability of ingestion (buffering, replay), data quality and freshness per site, security of OT networks and devices, governance/GDPR, and cost at billions of rows.',
        },
        {
          q: 'How do you manage time in a 45-minute design round?',
          a: 'About 5 minutes requirements, 3 scale, 25 architecture by layer, 7 non-functionals and trade-offs, 5 for questions. Check in with the interviewer about where to go deeper.',
        },
      ],
      spoken: `"I always start by clarifying: who the users are, which questions the system must answer, the latency each needs, and the scale. Then I do a quick estimate — for 400 sites with 500 points each at one reading per minute, that's around 3,300 events a second and about 100 billion rows a year, so throughput is moderate but storage layout and aggregation matter. Then I sketch the data model, and walk layer by layer: ingestion, lakehouse processing, serving. I finish with security, governance, monitoring, cost and how I'd roll it out with a pilot."`,
      mistakes: [
        'Naming tools before understanding requirements.',
        'Skipping the scale estimate, or doing it without stating assumptions.',
        'Designing everything for real-time when most users need 15-minute or daily data.',
        'Forgetting operations: how do you know site 213 stopped sending data?',
        'Follow-up trap: "What if points per site is 5,000, not 500?" Ten times more: ~33,000 events/s average. Still fine for Kafka/Event Hubs with more partitions; storage and cost become the main concern, so consider edge aggregation or report-by-exception (send only on change).',
      ],
      takeaway: 'Requirements → scale → model → ingest → store/process → serve → non-functionals → rollout, out loud, every time.',
    },
    {
      id: 'explaining-tech-to-business',
      title: 'Explaining Technology to Business Stakeholders',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Start with the decision they care about, use one analogy, give numbers with uncertainty, and avoid jargon.',
      what: `The ad lists "clear communicator who can explain complex technology to business stakeholders". Business stakeholders are facility managers, energy managers, real-estate leaders and finance. They care about **outcomes**: cost, risk, time, compliance, comfort — not about Kafka.

A simple formula:
1. **Start with their goal**: "You want to cut energy cost in the 50 biggest stores."
2. **Say what the technology does in one sentence** with an everyday comparison.
3. **Say what it means for them**: what decision gets easier, by when, and what it costs.
4. **Be honest about uncertainty and trade-offs**: "We expect 5–10 %, we will know after the 3-month pilot."
5. **Ask for the decision or input you need.**

#### Deeper version
Worked examples:
- **Lakehouse** → "Today energy data sits in 30 different vendor systems, like receipts in 30 shoeboxes. The lakehouse is one well-organised filing cabinet with a librarian, so anyone with permission can answer 'which store wastes most energy at night?' in minutes instead of weeks."
- **Streaming vs batch** → "Live alerts are like a smoke alarm — instant. Monthly reports are like the annual health check. Making everything instant costs more, so we only do it where minutes matter."
- **Data quality** → "If 10 % of meters are silent, the report would make some stores look 10 % better than they are. We flag those gaps so you don't decide on wrong numbers."
- **ML for predictive maintenance** → "It's like a doctor noticing early symptoms. It won't be right every time; we'll tune it so technicians get few false alarms, and we'll measure how many breakdowns we avoided."
- **Technical debt** → "We built the pilot quickly. Before 200 more stores, we need two sprints to make onboarding repeatable, otherwise each store will take a week instead of a day."

Techniques: **one number per slide**, show a real dashboard rather than an architecture diagram, use their vocabulary (stores, technicians, kWh, euros), prepare a one-page summary, and confirm understanding by asking "what would you do with this?"`,
      why: `Platforms only get funded and used if business leaders understand the value. Many technical projects fail not on technology but on unclear expectations. Clear communication also prevents scope creep and wrong decisions made on misunderstood numbers.`,
      analogy: `A good doctor does not explain enzyme chemistry to a patient. They say: "Your cholesterol is high, which raises heart risk. These tablets lower it by about a third. Let's test again in three months." Goal, action, expected result, how we will check.`,
      code: [
        {
          title: 'One-page update template for a business stakeholder',
          lang: 'text',
          code: `SUBJECT: Energy monitoring - pilot result and next decision

GOAL       Reduce out-of-hours energy use in large stores.
WHAT WE DID Connected 5 pilot stores' main meters and HVAC data (8 weeks).
RESULT     Found HVAC running 3-4 h after closing in 3 stores.
           Fixing schedules saves an estimated [X] kWh / [Y] EUR per year
           (estimate; we will confirm with 3 months of measurements).
RISK       Data from 1 store was incomplete for 2 weeks (gateway issue, fixed).
NEXT       Roll out to 40 stores in Q[n]. Needs: site IT access + 1 FM contact per store.
DECISION   Approve wave 1 (40 stores) by [date].`,
        },
      ],
      output: `The template puts the goal and the result first, gives numbers with honest uncertainty, mentions one risk plainly, and ends with exactly what you need from the reader. No tool names appear, yet it is technically accurate. The bracketed values are filled from real results.`,
      questions: [
        {
          q: 'How would you explain a data lakehouse to a facility manager?',
          a: 'It is one organised place where all building data lands — meters, sensors, Planon — cleaned and labelled the same way, so you can compare stores and get answers in minutes instead of collecting spreadsheets.',
        },
        {
          q: 'Tell me about a time you explained something technical to a non-technical person.',
          a: 'Use STAR with your own example [fill in your own example]: the situation, what they needed to decide, how you simplified (analogy, demo, one number), and the outcome.',
        },
        {
          q: 'A stakeholder wants real-time everything. What do you say?',
          a: 'Ask what decision needs real-time. Explain the cost difference with a simple comparison, offer real-time for alarms and 15-minute data for dashboards, and show the saving.',
        },
      ],
      spoken: `"I start from the stakeholder's goal, not the technology. If an energy manager wants to cut out-of-hours waste, I'll say the platform is like one organised filing cabinet for all stores' energy data, so we can spot stores where HVAC runs after closing. Then I give the expected benefit with honest uncertainty and what I need from them. I prefer showing a real dashboard over an architecture slide, and I check understanding by asking what they'd do with the result."`,
      mistakes: [
        'Leading with tools ("We use Kafka and Delta") instead of outcomes.',
        'Giving precise numbers without uncertainty, then losing trust when reality differs.',
        'Hiding bad news (delays, data gaps). Say it early with a plan.',
        'Follow-up trap: "How do you know they understood?" Ask them to restate the decision or what they will do next; watch whether questions are about outcomes.',
      ],
      takeaway: 'Goal first, one analogy, honest numbers, a clear ask — no jargon.',
    },
    {
      id: 'long-term-vs-pragmatic',
      title: 'Balancing Long-Term Design with Pragmatic Delivery',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Ship a thin, useful slice early on a foundation that will not need rewriting: decide what must be right now and what can wait.',
      what: `The ad lists "balancing long-term design with pragmatic delivery". It means: deliver value soon, but do not build something that has to be thrown away at site 50.

A practical rule: separate decisions into **one-way doors** and **two-way doors**.
- **One-way doors** (expensive to change later) — get them right early: **IDs and the core data model**, **security model** (identity, network), **where raw data lands** (bronze is immutable and replayable), **naming and Unity Catalog structure**, the **device identity** approach.
- **Two-way doors** (cheap to change) — be pragmatic: dashboard design, which aggregates exist, which ML model, schedule frequency, even which API framework.

Pragmatic tactics:
- **Thin vertical slice**: one site, one meter, all the way to one dashboard tile — proves the whole chain.
- **Manual first, automate on the third time**: onboard the first 3 sites by hand with a checklist, then automate what you learned.
- **Keep raw data**: if bronze has everything, you can rebuild silver/gold later with a better design.
- **Time-boxed spikes** for unknowns (e.g. 3 days to test a BACnet gateway).

#### Deeper version
How to argue it in an interview:
- **Make technical debt visible**: a short decision record (ADR — Architecture Decision Record) that says what you chose, why, and when you will revisit.
- **Use fitness functions**: automated checks that protect long-term properties (every table has an owner and description in Unity Catalog; CI fails if a pipeline lacks DQ checks).
- **Platform vs project tension**: a project wants its store live by Friday; the platform wants reusable onboarding. Agree a rule: projects may take shortcuts in their own gold tables, but not in bronze, identity or security.
- **Cost of delay**: quantify both sides — "Hand-coding mappings saves 2 weeks now, costs 1 day per site later × 300 sites."`,
      why: `Pure perfectionism means nothing ships and stakeholders lose faith. Pure speed means every new site breaks something. Interviewers want to hear that you know which decisions deserve care and how you make shortcuts safe and visible.`,
      analogy: `Building a new town: you must get the roads, water pipes and plot numbers right first, because digging them up later is very expensive. But the first shop can be a simple shed and the park can wait. Nobody waits for the perfect park before letting people move in.`,
      code: [
        {
          title: 'A lightweight decision record (ADR)',
          lang: 'text',
          code: `ADR-007: Point mapping kept in a Delta table, edited via CSV upload for now

STATUS     Accepted (revisit after 25 sites)
CONTEXT    Each site has vendor-specific BMS point names. We need mappings for
           5 pilot sites in 3 weeks. A mapping UI would take ~6 weeks.
DECISION   Mappings live in re_prod.silver.point_mapping (SCD2). Engineers upload
           a reviewed CSV through a CI job that validates and MERGEs it.
LONG-TERM  The table and IDs are the long-term contract (one-way door).
SHORTCUT   CSV + CI instead of a UI (two-way door).
REVISIT    When onboarding > 2 sites/week, build a mapping UI with auto-suggest.
RISK       Typos in CSV -> CI validates metric/unit against an allow-list.`,
        },
      ],
      output: `The ADR shows the balance in one page: the **table and IDs** (hard to change) are designed properly now, while the **editing tool** is a quick CSV + CI path. The trigger to revisit is explicit and measurable, so the shortcut does not become permanent by accident.`,
      questions: [
        {
          q: 'Tell me about a time you balanced quality and speed.',
          a: 'STAR with your own example [fill in your own example]: what deadline, what you protected (data model, security), what you simplified, how you made the debt visible, and the outcome.',
        },
        {
          q: 'What would you never compromise on in this platform?',
          a: 'Security and identity, keeping raw data replayable, stable IDs aligned with the IWMS, and data quality flags on reported numbers.',
        },
        {
          q: 'How do you stop shortcuts from becoming permanent?',
          a: 'Write them down (ADR or backlog item) with a trigger to revisit, put them on the roadmap, and protect key properties with automated checks.',
        },
      ],
      spoken: `"I split decisions into ones that are expensive to reverse and ones that aren't. The data model and IDs, security and identity, and keeping raw data replayable in bronze — I take time to get those right. Dashboards, aggregates, even the first ML model — I keep pragmatic and iterate. So for a pilot I'd ship a thin slice end to end quickly, maybe onboard the first sites by hand with a checklist, but write down the shortcuts with a clear trigger to revisit, like 'build the mapping UI once we onboard more than two sites a week'."`,
      mistakes: [
        'Saying "I always do it properly" — sounds slow and unrealistic.',
        'Saying "I just ship" — sounds like future outages.',
        'Taking shortcuts in security or IDs, which are the hardest to fix later.',
        'Follow-up trap: "Your manager wants it Friday, you think it needs 3 weeks. What do you do?" Offer a smaller scope that is safe by Friday, explain what is postponed and the risk, and let them choose.',
      ],
      takeaway: 'Be strict on one-way doors (IDs, security, raw data), pragmatic on two-way doors, and write shortcuts down.',
    },
    {
      id: 'leading-multi-site-projects',
      title: 'Leading Large Multi-Site Projects',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Solution design → estimate → pilot → waves → handover, with stakeholders, risks and a repeatable site playbook.',
      what: `The ad: "Lead the technical workstream on large, multi-site projects — from solution design and estimation through build, rollout and handover to operations."

**Technical workstream lead** = you own the technical plan and decisions, coordinate engineers and vendors, and report to the project manager / product owner. You are not necessarily everyone's line manager.

The lifecycle:
1. **Discovery** — understand goals, sites, existing systems (BMS vendors, network, Planon data), constraints. Visit or video-walk 2–3 typical sites.
2. **Solution design** — architecture, data model, security, and a **site onboarding playbook**. Review with architects, security and operations early.
3. **Estimation** — platform work (one-off) + per-site work (repeated). See the estimation topic.
4. **Pilot** — 1–3 representative sites (different vendors, sizes, countries). Measure everything: time to onboard, data completeness, issues.
5. **Rollout in waves** — e.g. 10 → 40 → 100 → rest. Improve the playbook after each wave. Automate repeated steps.
6. **Handover to operations** — runbooks, monitoring, SLAs, training, support model.
7. **Hypercare** — a few weeks of extra support after go-live per wave.

#### Deeper version
**Stakeholder map** for this domain: Real Estate leadership (sponsor), energy/sustainability team, facility managers and store technical staff, local IT/network and security, BMS vendors and integrators, Planon/IWMS team, data platform team, operations/service desk, privacy/legal, works councils (occupancy).

**RAID log** — Risks, Assumptions, Issues, Dependencies — kept weekly. Typical risks:
- Site network access and firewall changes take weeks → start requests early, standard network design.
- BMS vendor cooperation (points lists, credentials, licences) → contract clauses, early outreach.
- Hardware lead times for gateways → order for the next wave in advance.
- Data quality worse than expected → DQ dashboard per site from the pilot.
- Privacy approval for occupancy → DPIA in discovery, not at go-live.

**Governance**: weekly technical sync, wave go/no-go criteria (e.g. ≥ 98 % of points reporting for 7 days, dashboards validated by the site FM), a decision log, and a clear RACI (who is Responsible, Accountable, Consulted, Informed).

**Metrics to run the rollout**: sites live, days per site onboarding, % data completeness, open issues per site, cost per site.`,
      why: `Building the platform once is the easy part. Rolling it out to hundreds of buildings, each with local quirks, many parties and limited site access, is where projects fail. The interviewer wants evidence you can plan, de-risk and coordinate — and that you think in repeatable playbooks, not heroics.`,
      analogy: `Opening a restaurant chain: you perfect the first restaurant (pilot), write the operations manual (playbook), open a few more in one city (wave 1), fix what the manual missed, then open many at once — and each new restaurant gets trained staff (handover) before the opening team leaves.`,
      code: [
        {
          title: 'Phased rollout plan with go/no-go gates',
          lang: 'text',
          code: `PHASE        SITES   DURATION   EXIT CRITERIA (go/no-go)
-----------  ------  ---------  ------------------------------------------------
Discovery    3 visits 3 wks     Sources known, risks logged, DPIA started
Pilot        3       8 wks      >=98% points reporting 7 days; FM validated dashboard;
                                onboarding time measured; runbook v1
Wave 1       15      6 wks      <=3 days/site; DQ dashboard green; ops team shadowing
Wave 2       60      10 wks     <=1 day/site; ops team runs support, we are 2nd line
Wave 3+      rest    rolling    Fully BAU (business as usual); platform team on improvements

Each wave: plan -> pre-checks (network, gateway, points list) -> install -> map points
           -> validate data -> FM sign-off -> hypercare 2 wks -> retrospective`,
        },
        {
          title: 'RAID log (excerpt)',
          lang: 'text',
          code: `ID  TYPE        DESCRIPTION                                 OWNER        STATUS
R1  Risk        Firewall changes take 4-6 weeks per country  Network lead Mitigating: request at wave planning
R2  Risk        BMS vendor won't share points list            Vendor mgr   Open: escalate via contract
A1  Assumption  Each site has a free switch port for gateway  Site IT      To verify in pre-checks
I1  Issue       Site S-017 meter reports cumulative kWh       Data eng     Fixed in silver (delta calc)
D1  Dependency  Planon space IDs for all wave-1 sites         IWMS team    Due before wave 1 start`,
        },
      ],
      output: `The rollout plan shows **gates**: you do not start the next wave until exit criteria are met, and the target onboarding time drops as you automate (3 days → 1 day). Operations take over gradually (shadowing → first line → business as usual).

The RAID log makes risks visible with owners. Notice most risks are **organisational** (network changes, vendors, master data) — that is typical for building IoT.`,
      questions: [
        {
          q: 'How would you roll out the platform to 400 sites?',
          a: 'Discovery, a pilot on 1–3 diverse sites, then waves of increasing size with go/no-go criteria, a playbook improved after each wave, automation of repeated steps, and a gradual handover to operations.',
        },
        {
          q: 'How do you choose pilot sites?',
          a: 'Representative and diverse: different BMS vendors, sizes, building types and countries, plus at least one engaged facility manager. Avoid picking only the easiest site.',
        },
        {
          q: 'What typically delays building IoT rollouts?',
          a: 'Network/firewall approvals, vendor cooperation for BMS access, hardware lead times, poor master data, and privacy approvals. Start them early and track them in a RAID log.',
        },
        {
          q: 'What is your role as technical workstream lead?',
          a: 'Own the technical design and decisions, estimates, technical risks and quality; coordinate engineers, vendors and site IT; report status and escalate early to the project manager and sponsor.',
        },
      ],
      spoken: `"I'd run it as a pilot plus waves. Discovery first, including visiting a few typical sites. Then a pilot on two or three deliberately different sites — different BMS vendors and sizes — where I measure onboarding time and data completeness and write the playbook. Then waves of growing size, each with clear go/no-go criteria, like 98 percent of points reporting for a week and the facility manager signing off the dashboard. I keep a RAID log, because the real risks are usually firewall changes, vendor access and master data, and I bring operations in early so handover is gradual rather than a big bang."`,
      mistakes: [
        'Big-bang rollout to all sites at once.',
        'Choosing only easy pilot sites, then discovering the hard vendors in wave 2.',
        'Treating handover as a document sent on the last day.',
        'Ignoring non-technical dependencies (network, vendors, privacy).',
        'Follow-up trap: "Wave 1 is behind schedule. What do you do?" Find the bottleneck with data (which step takes longest), fix or parallelise it, re-plan honestly, and communicate the impact early.',
      ],
      takeaway: 'Pilot diverse sites, roll out in gated waves with a playbook that gets faster each wave, and hand over gradually.',
    },
    {
      id: 'estimation-techniques',
      title: 'Estimation Techniques for Platform and Rollout Work',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Split one-off platform work from per-site work, estimate in ranges, add risk buffers and re-estimate after the pilot.',
      what: `"Estimation" in the ad means: how long and how much will it cost to build and roll out?

Useful techniques:
- **Work breakdown**: split into small tasks (1–5 days each) you can actually imagine doing.
- **Three-point estimate**: for each task give **optimistic (O)**, **most likely (M)**, **pessimistic (P)**. A common formula (PERT): **E = (O + 4M + P) / 6**.
- **Analogy / reference class**: "Last time a similar integration took 3 weeks" — use real past data when you have it.
- **T-shirt sizes / story points** for early, rough planning with the team.
- **Per-unit estimates** for repeated work: per site, per vendor type, per integration.

For this role the key split is:
- **Platform (one-off)**: landing zone, ingestion, bronze/silver/gold pipelines, Unity Catalog setup, CI/CD, monitoring, APIs, dashboards.
- **Per-site (repeated × N)**: pre-checks, gateway install, network, point mapping, validation, sign-off.

#### Deeper version
- **Learning curve**: the first sites take much longer; model it (e.g. pilot 10 days/site, wave 1 3 days, wave 2 1 day). Re-estimate after the pilot with real data — this is the most valuable estimation step.
- **Parallelism**: per-site work can run in parallel only up to the number of people, site-access slots and vendor capacity. Calendar time ≠ effort.
- **Buffers**: add explicit contingency for known risks (e.g. +20 % for unknown BMS vendors), not hidden padding.
- **Communicate as ranges with confidence**: "8–12 weeks, 80 % confident; the main uncertainty is vendor access."
- **Cone of uncertainty**: early estimates can be off by 2–4×; they narrow as discovery and pilot finish.
- **Cost estimates** too: cloud cost per site per month (stream throughput, storage, compute for jobs, SQL warehouse) — estimate with the scale calculation and the cloud pricing calculator.`,
      why: `Leaders need dates and budgets to approve rollouts. Bad estimates destroy trust; padded estimates kill projects. Showing a structured method (breakdown, ranges, per-site model, re-estimate after pilot) signals seniority.`,
      analogy: `Estimating a house painting job: you measure one room carefully (pilot), multiply by rooms, add time for the tricky staircase, and you tell the owner "two to three weeks, depending on how many cracks we find" — not "exactly 11 days".`,
      code: [
        {
          title: 'Three-point estimate and per-site model (plain Python)',
          lang: 'python',
          code: `def pert(o, m, p):
    """PERT expected value: (O + 4M + P) / 6."""
    return (o + 4 * m + p) / 6

platform_tasks = {               # days: (optimistic, most likely, pessimistic)
    "landing zone + networking (Terraform)": (8, 12, 20),
    "ingestion: IoT hub -> stream -> bronze": (6, 10, 18),
    "silver/gold pipelines + DQ checks":     (10, 15, 25),
    "Unity Catalog + access model":          (3, 5, 8),
    "API + React dashboard":                 (8, 12, 18),
    "CI/CD + monitoring":                    (5, 8, 12),
}
platform_days = sum(pert(*v) for v in platform_tasks.values())

# Per-site effort drops as the playbook matures (days per site)
waves = [("pilot", 3, 8), ("wave 1", 15, 3), ("wave 2", 60, 1.5), ("wave 3", 322, 1)]
site_days = sum(n * d for _, n, d in waves)

print(f"Platform effort: {platform_days:.0f} person-days")
for name, n, d in waves:
    print(f"  {name:<7} {n:>3} sites x {d} d = {n * d:.0f} d")
print(f"Site effort:     {site_days:.0f} person-days (400 sites)")
print(f"Total + 20% contingency: {(platform_days + site_days) * 1.2:.0f} person-days")`,
        },
      ],
      output: `\`\`\`text
Platform effort: 65 person-days
  pilot     3 sites x 8 d = 24 d
  wave 1   15 sites x 3 d = 45 d
  wave 2   60 sites x 1.5 d = 90 d
  wave 3  322 sites x 1 d = 322 d
Site effort:     481 person-days (400 sites)
Total + 20% contingency: 655 person-days
\`\`\`

The surprise for most people: **per-site work dominates** (481 vs 65 days). That is why investing in onboarding automation pays off — cutting wave 3 from 1 day to half a day saves about 160 person-days. All numbers here are illustrative; real ones come from the pilot.`,
      questions: [
        {
          q: 'How do you estimate a multi-site rollout?',
          a: 'Split one-off platform work from per-site work, estimate platform tasks with three-point estimates, model per-site effort with a learning curve, add explicit contingency, and re-estimate after the pilot with real data.',
        },
        {
          q: 'Your estimate was wrong. What do you do?',
          a: 'Tell stakeholders early, explain the cause with data, give a new range and options (cut scope, add people, move date), and update the estimation model for next time.',
        },
        {
          q: 'How do you give an estimate when there are many unknowns?',
          a: 'Give a wide range with the main uncertainty named, propose a time-boxed discovery or spike to narrow it, and commit firmly only after that.',
        },
      ],
      spoken: `"I separate one-off platform work from repeated per-site work. For the platform I break tasks into small pieces and use three-point estimates. For sites I model a learning curve — the pilot sites take much longer than wave three — and that usually shows per-site effort dominates, which justifies investing in onboarding automation. I always give ranges with the main uncertainty named, add explicit contingency for known risks, and re-estimate after the pilot with real numbers."`,
      mistakes: [
        'Giving one exact number early. Give a range and a confidence level.',
        'Multiplying the pilot effort by 400 — ignores the learning curve and automation.',
        'Confusing effort (person-days) with calendar time.',
        'Follow-up trap: "Can you do it faster with more people?" Only for parallel per-site work, and only if site access and vendors scale too; adding people late to platform work often slows it down.',
      ],
      takeaway: 'Platform once + per-site × N with a learning curve, in ranges, re-estimated after the pilot.',
    },
    {
      id: 'handover-to-operations',
      title: 'Handover to Operations: Runbooks, SLOs and Support',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'A system is not done until someone else can run it: monitoring, alerts, runbooks, SLOs, support levels and training.',
      what: `**Handover** = moving a system from the project team (who built it) to the **operations** team (who run it every day). The ad lists it explicitly.

What operations need:
- **Monitoring and alerts** — dashboards showing: which sites are sending data (freshness), pipeline lag, failed jobs, data quality failures, API errors, cost.
- **Runbooks** — step-by-step guides: "Site S-017 stopped sending data — what to check, in order."
- **SLOs (Service Level Objectives)** — measurable targets, e.g. "99 % of sites have data less than 30 minutes old during opening hours."
- **Support model** — who is **L1** (first line: service desk, basic checks), **L2** (operations engineers: restart, reprocess), **L3** (platform engineers: bugs and changes). How tickets flow, on-call hours.
- **Documentation** — architecture overview, data catalogue (in Unity Catalog), how to onboard a site, how to deploy.
- **Training and shadowing** — ops engineers shadow the project team, then the project team shadows ops.

#### Deeper version
- **SLIs (indicators)** are what you measure (freshness, completeness, job success rate); **SLOs** are targets for them; **SLAs** are contractual promises (usually looser than SLOs).
- **Error budgets**: if freshness SLO is 99 %, you have a 1 % "budget" for problems — spend it on releases, stop risky changes when it runs out.
- **Operational acceptance criteria** before handover: alerts tested, runbooks executed by an ops person, backup/restore and reprocessing tested, access granted, known issues list, cost dashboard.
- **Alert hygiene**: alert on symptoms users feel (stale data, failed dashboard refresh), not on every log line; every alert links to a runbook.
- **Reprocessing**: ops must know how to replay bronze for a site and date range safely (idempotent MERGE into silver/gold).`,
      why: `Large projects often "finish" and then fail in operation because nobody else knows how they work. Showing you design for operations — observability, runbooks, gradual handover — tells the interviewer the platform will survive after go-live.`,
      analogy: `Handing over a car to a new owner: you give the keys, but also the manual, the service schedule, the warning-light meanings and a test drive together. A car with no manual and an unknown warning light is not "done".`,
      code: [
        {
          title: 'Runbook: "Site stopped sending data"',
          lang: 'text',
          code: `ALERT     freshness_site > 30 min during opening hours (SLO: 99% of sites fresh)
SEVERITY  P3 for 1 site, P2 for > 10 sites (likely platform issue)

1. Is it one site or many?  -> dashboard "Site freshness".
   Many sites -> check IoT hub / stream health and the ingestion job first (step 5).
2. Gateway online?          -> IoT hub device twin / last heartbeat for gw-<site>.
   Offline -> contact site IT (template email in /runbooks/templates), check power/network.
3. Gateway online, no data? -> gateway logs: BMS connection errors? credentials expired?
4. Data in stream but not silver? -> check DQ quarantine table for that site.
5. Ingestion job failing?   -> job run page; restart from checkpoint; do NOT delete checkpoint.
6. After fix: data arrives late -> verify gold windows were recomputed for the gap.
7. Close ticket with root cause tag: NETWORK | GATEWAY | BMS | PLATFORM | DATA.`,
        },
        {
          title: 'Freshness check that feeds the alert (Databricks SQL)',
          lang: 'sql',
          code: `SELECT s.site_id,
       s.name,
       max(r.ingest_ts)                                         AS last_data,
       timestampdiff(MINUTE, max(r.ingest_ts), current_timestamp()) AS minutes_stale
FROM re_prod.silver.site s
LEFT JOIN re_prod.silver.readings r
  ON r.site_id = s.site_id
 AND r.ts >= current_timestamp() - INTERVAL 1 DAY
WHERE s.is_live = true
GROUP BY s.site_id, s.name
HAVING last_data IS NULL OR minutes_stale > 30
ORDER BY minutes_stale DESC NULLS FIRST;`,
        },
      ],
      output: `The runbook gives an ops engineer an ordered path from symptom to cause, with severity rules (one site vs many) and a root-cause tag so you can later see whether most problems are network, gateway or platform. The SQL lists live sites whose newest data is older than 30 minutes (or that sent nothing in the last day) — scheduled every few minutes, it drives the freshness alert. In production you would read freshness from a small per-site "last seen" table rather than scanning readings.`,
      questions: [
        {
          q: 'What do you hand over to operations?',
          a: 'Monitoring dashboards and tested alerts, runbooks for common failures, SLOs, a support model (L1/L2/L3), documentation, access, known-issues list, and training through shadowing.',
        },
        {
          q: 'What is the difference between SLI, SLO and SLA?',
          a: 'SLI is the measured indicator (e.g. data freshness). SLO is the internal target (99 % fresh within 30 min). SLA is the external commitment, usually looser, with consequences.',
        },
        {
          q: 'What would you monitor for this platform?',
          a: 'Per-site freshness and completeness, gateway heartbeats, stream lag, job failures and durations, DQ failure rates, API latency/errors, dashboard refresh status, and cloud cost.',
        },
      ],
      spoken: `"For me a system isn't done until operations can run it without me. Before handover I make sure there's monitoring on what users feel — site data freshness, pipeline lag, data quality, API errors — with alerts that each link to a runbook. We agree SLOs, like 99 percent of sites fresh within 30 minutes, and an L1, L2, L3 support model. Then I do a gradual handover: ops shadows us in one wave, we shadow them in the next, and we only sign off when an ops engineer has run the runbooks themselves."`,
      mistakes: [
        'Handover as one meeting and a document on the last day.',
        'Alerts without runbooks, or alerts on everything (alert fatigue).',
        'No tested reprocessing procedure — ops will be afraid to touch anything.',
        'Follow-up trap: "Who is on call for a broken gateway in a store at night?" Agree it in the support model; usually gateway issues outside opening hours are next-business-day unless safety-critical.',
      ],
      takeaway: 'Done = someone else can run it: monitoring, runbooks, SLOs, support model, practised handover.',
    },
    {
      id: 'star-behavioural-templates',
      title: 'STAR Behavioural Answers for the Listed Competencies',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'STAR templates for each competency in the ad, with [fill in your own example] slots — never invent stories.',
      what: `**STAR** = **Situation** (context, 1–2 sentences), **Task** (your responsibility), **Action** (what **you** did — most of the answer), **Result** (outcome, with numbers if possible, plus what you learned).

Keep each answer to about **90 seconds–2 minutes**. Use "I", not "we", for actions. Prepare **6–8 real stories** that can be reused across questions.

This topic covers only the **personal competencies listed in the job ad**. For IKEA values-based questions (and "Why IKEA?"), use the **About IKEA** stack (\`ikea-company\`).

Competencies from the ad, and the question they turn into:
1. **Passion to write code and build solutions** → "Tell me about something you built that you are proud of."
2. **Balancing long-term design with pragmatic delivery** → "Tell me about a time you had to cut scope or take a shortcut."
3. **Explaining complex technology to business stakeholders** → "Tell me about explaining something technical to a non-technical person."
4. **Curious, forward-looking, explores new tech and AI** → "Tell me about a time you learned a new technology quickly" / "How have you used AI?"
5. **Delivered large projects end to end** → "Tell me about the biggest project you led."
6. **Handling failure / incidents** (implied by operations and reliability) → "Tell me about a production incident."
7. **Working with many stakeholders / conflict** → "Tell me about a disagreement with a colleague or stakeholder."

#### Deeper version
Tips that separate good from great:
- **Result with numbers**: "reduced API latency from 800 ms to 120 ms", "onboarding time from 2 weeks to 3 days". If you do not have exact numbers, say "roughly" honestly.
- **Reflection**: end with one sentence of learning — "Next time I'd involve ops earlier."
- **Bridge to the role**: one sentence linking to this job — "That's the same pattern I'd use for site onboarding."
- **Failure stories are good**: choose a real mistake, own it, show the fix and the learning.
- **Do not invent**. Interviewers dig: "What was the table called? Who disagreed? What exactly did you change?" Invented stories collapse.`,
      why: `The ad lists personal competencies explicitly, so expect a behavioural round or behavioural questions inside technical rounds. Structured answers sound confident and cover what interviewers score: your actions, judgement and results.`,
      analogy: `A STAR answer is like a short film: a scene-setting shot (Situation), the mission (Task), the action scenes (Action — most of the film), and the ending (Result). Nobody wants a film that is 80 % scene-setting.`,
      code: [
        {
          title: 'Template 1 — Balancing long-term design with delivery',
          lang: 'text',
          code: `S  "In [fill in your own example: project/company], we had [deadline/pressure]."
T  "I was responsible for [your part: e.g. the API and data model]."
A  "I separated what had to be right now from what could wait. I [fill in: e.g. kept
    the database schema and auth properly designed] but [fill in: e.g. replaced an
    admin UI with a CSV import]. I wrote the shortcut down with [ticket/ADR] and
    agreed with [person] to revisit it after [trigger]."
R  "We shipped on [date]; [fill in result with a number]. When we revisited, the
    change took [time] because the core design held."
L  "Here I'd apply the same rule to IDs, security and raw data versus dashboards."`,
        },
        {
          title: 'Template 2 — Explaining tech to a business stakeholder',
          lang: 'text',
          code: `S  "[fill in your own example: a manager/client] wanted [goal] and asked why
    [technical thing: e.g. a feature] would take [time]."
T  "I needed them to understand the trade-off and make a decision."
A  "I dropped the jargon and used [fill in: analogy]. I showed [demo/one number]
    instead of a diagram, gave two options with cost and risk, and asked them to
    choose."
R  "They chose [option]; [fill in result]. They later reused my one-pager for [x]."
L  "I learned to start from their decision, not my architecture."`,
        },
        {
          title: 'Template 3 — Learning new tech fast / curiosity and AI',
          lang: 'text',
          code: `S  "[fill in your own example] needed [new technology] that nobody on the team knew."
T  "I volunteered to [learn it / build the first version]."
A  "I time-boxed [n] days: read the docs, built a tiny prototype, listed risks,
    and [fill in: paired with someone / asked the vendor]. I shared a short demo
    and a 'what I learned' doc with the team."
R  "We [fill in result]. I became the go-to person for [x]."
L  "It's how I'm approaching Databricks and building protocols now: [fill in
    what you have actually done]."`,
        },
        {
          title: 'Template 4 — Production incident / failure',
          lang: 'text',
          code: `S  "[fill in your own example: system] failed [how] at [time], affecting [users]."
T  "I was [on call / owner of the service]."
A  "First I limited the impact [fill in: rollback/feature flag]. Then I found the
    root cause [fill in] using [logs/metrics]. I fixed it, wrote a blameless
    post-mortem, and added [test/alert/runbook] so it can't silently recur."
R  "Service restored in [time]; no repeat in [period]."
L  "I now design alerts on user-facing symptoms, like data freshness per site."`,
        },
        {
          title: 'Template 5 — Disagreement with a stakeholder or colleague',
          lang: 'text',
          code: `S  "[fill in your own example: colleague/stakeholder] wanted [approach A];
    I believed [approach B] because [reason]."
T  "We needed a decision by [date] without damaging the relationship."
A  "I first made sure I understood their reasons by [asking/restating]. We agreed
    on criteria [cost, risk, time], I [fill in: built a quick spike / gathered
    data], and we compared both options against those criteria."
R  "We chose [option] - [fill in whether it was mine or theirs]; [result]."
L  "Agreeing on criteria first turns opinions into a shared decision."`,
        },
      ],
      output: `Each template is a skeleton. Replace every **[fill in …]** slot with a **real** event from your own work — names of systems, actual numbers, what you personally did. Practise each one out loud until it takes under two minutes. The last line ("L") bridges the story to this role, which is what makes a generic story feel tailored.`,
      questions: [
        {
          q: 'Tell me about the largest project you delivered end to end.',
          a: 'Use STAR with your own example [fill in your own example]: scope and scale, your exact role, how you planned, the hardest problem, the measurable result, and what you would do differently.',
        },
        {
          q: 'Tell me about a time you failed.',
          a: 'Pick a real, moderate failure you caused or owned [fill in your own example], explain the impact honestly, what you did to fix it, and the lasting change you made.',
        },
        {
          q: 'How do you stay up to date with new technology?',
          a: 'Name concrete habits [fill in your own habits: docs, courses, side projects, communities] and one recent example of applying something new, ideally AI-related.',
        },
        {
          q: 'Tell me about a disagreement with a colleague.',
          a: 'Show you listened, agreed on decision criteria, used data or a spike, and kept the relationship — whichever option won.',
        },
      ],
      spoken: `"Let me give you a concrete example using a real situation from [fill in your own example]. The situation was [one sentence]. I was responsible for [your part]. What I did was [two or three specific actions]. The result was [a number or clear outcome], and what I took from it is [one learning] — which is how I'd approach a similar situation here."`,
      mistakes: [
        'Inventing or exaggerating stories. Follow-up questions expose them quickly.',
        'Spending 80 % of the time on the situation. The action is what is scored.',
        'Saying "we" for everything — the interviewer cannot tell what you did.',
        'No result or no learning at the end.',
        'Follow-up trap: "What would you do differently?" Always have an honest answer ready for each story.',
      ],
      takeaway: 'Six to eight real stories in STAR form, mostly Action, ending with a number and a bridge to this role.',
    },
    {
      id: 'design-energy-monitoring',
      title: 'Worked Design: Energy Monitoring Platform for 400+ Sites',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Full worked answer: meters and BMS → gateway → stream → Delta medallion → 15-min KPIs → Power BI, API and alerts.',
      what: `**The question:** "Design a platform that collects energy data from 400+ stores and shows consumption, waste and savings."

**1. Requirements (ask, then state assumptions)**
- Users: energy managers (compare sites), facility managers (their store, today), execs (monthly trend, CO2e), ESG reporting.
- Questions: consumption per site/system per 15 min and per day; **out-of-hours waste**; **peak demand**; energy intensity (kWh/m²); savings from projects; CO2e.
- Latency: dashboards ≤ 15 min old; alerts (e.g. HVAC on at night) within 15–30 min; reports daily/monthly.
- Retention: raw 2+ years, aggregates indefinitely (reporting needs history).

**2. Scale** — main meter + ~20 sub-meters per site, plus ~300 HVAC points; 1-minute data → ~400 × 320 ≈ 128k readings/min ≈ 2,100 events/s; ~185M rows/day. Moderate throughput, big history.

**3. Data model** — reference: site (area_m2, timezone, opening hours), meter (main/sub, system served, unit, cumulative or interval), point mapping (SCD2); facts: readings (long/narrow); gold: \`energy_15min\`, \`energy_daily\`, \`site_kpi_monthly\`, \`emission_factor\` (versioned).

**4. Ingestion** — meters over **Modbus**, BMS over **BACnet**, read by a **gateway** per site (poll 1 min, buffer 7 days, send over TLS/MQTT to the **IoT hub**). Some sites may have a utility/AMR data feed (files/API) instead → batch ingestion with Auto Loader. IoT hub routes to **Kafka/Event Hubs** topic \`raw-telemetry\` (partitioned by device ID).

**5. Processing (Databricks)**
- **Bronze**: Structured Streaming from the stream → \`bronze.telemetry\` (raw JSON + offsets), checkpointed.
- **Silver**: parse, apply point mapping, normalise units (W→kW, Wh→kWh), convert **cumulative counters to interval kWh** (difference per meter, handle resets), dedupe on (point_id, ts), flag outliers (negative, impossible spikes), quarantine unmapped points.
- **Gold**: 15-min and daily aggregates per site/meter/system; **out-of-hours kWh** using site opening hours in local time; **baseload** (e.g. minimum night load); **peak kW**; kWh/m²; CO2e with versioned factors; **data completeness %** per site/day.
- Late data: a daily batch job recomputes the last N days of gold (MERGE) so late-arriving buffered data is included.

**6. Serving** — Power BI on a Databricks SQL warehouse over gold (Import mode for monthly exec reports, DirectQuery or frequent refresh for 15-min views); an API (Node/Python) for the store app (cache "today" per site in Redis); alert job writes to an alerts table and notifies/creates Planon work orders for persistent waste.

**7. Non-functionals** — Unity Catalog per env (\`re_dev/re_test/re_prod\`), row-level access per country/site; private networking; gateway certs; Terraform + CI/CD (Databricks Asset Bundles); monitoring: site freshness, completeness, stream lag, job failures; cost: auto-stop SQL warehouses, job clusters/serverless, retention + OPTIMIZE, pre-aggregates so BI never scans raw.

**8. Rollout** — pilot 3 sites (different meter vendors), validate against **utility bills** (monthly kWh within ±2–3 %), then waves.

#### Deeper version
Trade-offs to mention:
- **1-minute vs 15-minute data**: 15-minute is standard for billing/interval data; keep 1-minute for HVAC diagnostics only where needed (cost).
- **Edge aggregation** reduces volume but loses detail; keep raw for meters (small) and aggregate noisy high-frequency points.
- **Stream all the way vs micro-batch**: gold aggregates are fine with \`availableNow\` triggered jobs every 15 minutes — cheaper than always-on clusters.
- **Validation against bills** builds trust with finance and ESG teams.
- **Weather normalisation** (degree days) is needed to compare winters fairly — handled in the analytics-ml stack.`,
      why: `This is the most likely design question for the role, because energy is named first among the platform's purposes. A complete, structured answer covers nearly every must-have in the ad: IoT ingestion, streaming, Databricks, data modelling, data quality, serving, security and rollout.`,
      analogy: `It is like a national weather service: thousands of stations (meters) report every minute, regional relays (gateways) forward them, a central office (lakehouse) checks and files the readings, and the public sees simple forecasts and warnings (dashboards and alerts) — while the archive keeps every raw reading for scientists (auditors).`,
      code: [
        {
          title: 'Bronze: stream raw telemetry from Kafka / Event Hubs into Delta (PySpark)',
          lang: 'python',
          code: `# Runs on Databricks. For Azure Event Hubs, use its Kafka endpoint and add SASL options
# (kafka.security.protocol, kafka.sasl.mechanism, kafka.sasl.jaas.config) from a secret scope.
from pyspark.sql import functions as F

raw = (
    spark.readStream.format("kafka")
    .option("kafka.bootstrap.servers", dbutils.secrets.get("re-ingest", "kafka-bootstrap"))
    .option("subscribe", "raw-telemetry")
    .option("startingOffsets", "earliest")
    .load()
)

bronze = raw.select(
    F.col("value").cast("string").alias("payload"),
    F.col("topic"), F.col("partition"), F.col("offset"),
    F.col("timestamp").alias("kafka_ts"),
    F.current_timestamp().alias("ingest_ts"),
)

(bronze.writeStream
    .option("checkpointLocation", "/Volumes/re_prod/bronze/checkpoints/telemetry")
    .trigger(processingTime="1 minute")
    .toTable("re_prod.bronze.telemetry"))`,
        },
        {
          title: 'Silver: cumulative meter counter -> interval kWh (Databricks SQL)',
          lang: 'sql',
          code: `-- Meters that report a running total (like a car odometer) become per-interval kWh.
CREATE OR REPLACE TEMP VIEW meter_intervals AS
SELECT
  site_id, point_id, ts,
  value - LAG(value) OVER (PARTITION BY point_id ORDER BY ts) AS kwh,
  value
FROM re_prod.silver.readings
WHERE metric = 'energy_cumulative_kwh'
  AND ts >= current_date() - INTERVAL 3 DAYS;

SELECT site_id, point_id, ts,
       CASE WHEN kwh < 0 THEN NULL ELSE kwh END            AS kwh,      -- meter reset
       CASE WHEN kwh < 0 THEN 'suspect' ELSE 'ok' END       AS quality
FROM meter_intervals
WHERE kwh IS NOT NULL;`,
        },
        {
          title: 'Gold: daily KPIs per site, including out-of-hours waste (Databricks SQL)',
          lang: 'sql',
          code: `-- energy_15min has one row per site per 15-minute slot (UTC), main meter only.
SELECT
  e.site_id,
  to_date(from_utc_timestamp(e.slot_start, s.timezone))            AS local_date,
  sum(e.kwh)                                                       AS total_kwh,
  sum(CASE WHEN hour(from_utc_timestamp(e.slot_start, s.timezone))
                NOT BETWEEN s.open_hour AND s.close_hour - 1
           THEN e.kwh END)                                          AS out_of_hours_kwh,
  max(e.kwh) * 4                                                   AS peak_kw,      -- kWh in 15 min x 4
  sum(e.kwh) / max(s.area_m2)                                      AS kwh_per_m2,
  count(*) / 96.0                                                  AS completeness  -- 96 slots/day
FROM re_prod.gold.energy_15min e
JOIN re_prod.silver.site s ON s.site_id = e.site_id
GROUP BY e.site_id, to_date(from_utc_timestamp(e.slot_start, s.timezone));`,
        },
      ],
      output: `The bronze job continuously copies every message with its Kafka partition and offset (so you can trace and replay) into a Delta table; the checkpoint lets it restart exactly where it stopped.

The silver query turns an odometer-style counter into consumption per interval with \`LAG\`, and marks negative jumps (meter resets) as suspect instead of silently using them.

The gold query produces the numbers energy managers ask for: daily kWh, **out-of-hours kWh** (computed in the site's local time zone), **peak kW** (a 15-minute kWh value × 4), **kWh/m²** and **completeness** (share of the 96 expected 15-minute slots that have data). Daylight-saving days have 92 or 100 slots — a real implementation uses the expected slot count per local day.`,
      questions: [
        {
          q: 'How do you make sure the energy numbers are right?',
          a: 'Unit normalisation, cumulative-to-interval conversion with reset handling, dedupe, completeness per site/day, flags for estimated data, and reconciliation against monthly utility bills during the pilot.',
        },
        {
          q: 'How do you detect energy waste?',
          a: 'Out-of-hours consumption against opening hours, baseload trends, comparison with similar sites (kWh/m²), weather-normalised comparison with last year, and anomaly detection on 15-minute profiles.',
        },
        {
          q: 'Does this need streaming?',
          a: 'Ingestion into bronze benefits from streaming (continuous, replayable). Gold can be micro-batch every 15 minutes with availableNow triggers, which is cheaper. Only alerts need near-real-time.',
        },
        {
          q: 'How do you handle a site whose data arrives 6 hours late?',
          a: 'Event-time processing in silver, and a scheduled recompute of the last few days of gold with MERGE so the late data updates the aggregates; completeness metrics show the gap until then.',
        },
      ],
      spoken: `"I'd start with users and questions: energy managers comparing sites, facility managers looking at today, and ESG reporting needing monthly CO2e. At 400 sites with a few hundred points each at one-minute resolution that's about two thousand events a second and a couple of hundred million rows a day. Gateways read meters over Modbus and HVAC over BACnet, buffer locally and send to an IoT hub, then into Kafka or Event Hubs. Databricks streams raw into bronze, silver normalises units, converts cumulative counters to interval kWh and dedupes, and gold has 15-minute and daily KPIs: out-of-hours waste, peak demand, kWh per square metre, completeness and CO2e. Power BI and an API sit on gold, alerts can raise Planon work orders, and I'd pilot on three different sites and reconcile against utility bills before scaling."`,
      mistakes: [
        'Summing cumulative counter values as if they were consumption.',
        'Computing out-of-hours waste in UTC instead of local time.',
        'Letting Power BI query raw readings — slow and expensive.',
        'No completeness metric, so a silent meter makes a site look efficient.',
        'Follow-up trap: "How would you show savings from an LED retrofit?" Compare actual consumption to a baseline model (adjusted for weather and opening hours) built from before the retrofit — measurement and verification (M&V).',
      ],
      takeaway: 'Meters → gateway → stream → bronze/silver/gold with interval kWh, local-time KPIs and completeness → BI/API/alerts, validated against bills.',
    },
    {
      id: 'design-predictive-maintenance-hvac',
      title: 'Worked Design: Predictive Maintenance for HVAC',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Start with rules, collect labels from Planon work orders, build features from BMS data, score daily, raise work orders — and measure.',
      what: `**The question:** "Design a system that predicts HVAC failures across our stores so we fix them before they break."

**1. Requirements**
- Which equipment? Start with the most costly/critical: **AHUs, chillers, refrigeration** (food areas).
- What counts as "failure"? Breakdown work orders, comfort complaints, alarms. Agree definitions with facility management.
- Output: a ranked list of at-risk assets per site, and automatic **work orders in Planon** above a threshold.
- Lead time needed: technicians need ~1–2 weeks to plan → predict "failure within 14 days".
- Success: fewer reactive work orders, fewer comfort hours lost, technicians trust the alerts (precision).

**2. Maturity path (very important to say)**
1. **Rules/thresholds** (week 1 value): filter pressure drop high for 3 days; supply temperature can't reach setpoint; short-cycling compressor.
2. **Anomaly detection** (no labels needed): unusual behaviour vs the asset's own history.
3. **Supervised ML** (needs labels): probability of failure within N days, or **RUL** (remaining useful life).

**3. Data**
- **Signals** from the BMS: supply/return temperatures, setpoints, fan speed/current, valve positions, filter pressure drop, run hours, alarms.
- **Labels** from **Planon work orders**: breakdown type, asset ID, dates. Often messy free text → needs cleaning/classification.
- **Context**: asset age, model, last service date (Planon), weather.

**4. Pipeline**
- Silver readings per asset → **daily features** per asset in gold (rolling means, deviations from setpoint, trends, run hours, alarm counts) → **label table** ("failure in next 14 days?") built from work orders → training job with **MLflow** tracking → model in **Unity Catalog model registry** with alias \`champion\` → **daily batch scoring** job → \`gold.asset_risk\` table → API/dashboard + alert service → Planon work order.

**5. Evaluation** — time-based split (train on older months, test on recent). Metrics: **precision** (of alerts raised, how many were real) and **recall** (of failures, how many we caught), at the top-K per site. Business metric: avoided breakdowns, technician time.

**6. Operations** — monitor feature drift and alert volume; feedback loop: technicians mark work orders "confirmed fault / no fault found" → new labels; retrain monthly or on drift.

#### Deeper version
- **Class imbalance**: failures are rare (e.g. < 1 % of asset-days). Use class weights, precision-recall curves, and judge by precision at top-K rather than accuracy.
- **Label leakage**: do not use features from after the prediction date (e.g. "technician visited" flags).
- **Per-asset-type models** often beat one global model; cold start for new assets: use rules + fleet-level model.
- **Alarm vs prediction**: a BMS alarm says "something is wrong now"; a prediction says "likely to go wrong soon". Do not flood technicians — cap alerts per site/week and require persistence.
- **Batch is enough**: failures develop over days, so daily scoring is fine and cheap; reserve streaming for safety alarms.`,
      why: `Predictive maintenance is named in the ad and is a classic ML use case for buildings. The interviewer mainly checks if you understand the **data problem** (labels from work orders, rare events, leakage) and the **operational loop** (work orders, trust, feedback), not deep ML theory.`,
      analogy: `It is like a car that warns "brake pads at 15 %, book a service in the next two weeks" instead of waiting for the grinding noise. First you use simple rules (pad thickness), later you learn patterns from thousands of cars that actually failed.`,
      code: [
        {
          title: 'Label table: did the asset fail within the next 14 days? (Databricks SQL)',
          lang: 'sql',
          code: `-- One row per asset per day. label = 1 if a breakdown work order was opened
-- in the 14 days AFTER that day (never use information from after feature_date as a feature).
CREATE OR REPLACE TABLE re_prod.gold.ahu_labels AS
SELECT
  f.asset_id,
  f.feature_date,
  CASE WHEN EXISTS (
         SELECT 1 FROM re_prod.silver.work_orders w
         WHERE w.asset_id = f.asset_id
           AND w.wo_type = 'BREAKDOWN'
           AND w.created_date >  f.feature_date
           AND w.created_date <= date_add(f.feature_date, 14)
       ) THEN 1 ELSE 0 END AS label
FROM re_prod.gold.ahu_daily_features f;`,
        },
        {
          title: 'Daily batch scoring with a Unity Catalog registered model (PySpark + MLflow)',
          lang: 'python',
          code: `import mlflow
from pyspark.sql import functions as F

mlflow.set_registry_uri("databricks-uc")          # models live in Unity Catalog
model_uri = "models:/re_prod.ml.ahu_failure_14d@champion"

predict = mlflow.pyfunc.spark_udf(spark, model_uri, result_type="double")

features = spark.table("re_prod.gold.ahu_daily_features").filter(
    F.col("feature_date") == F.current_date() - F.expr("INTERVAL 1 DAY")
)
feature_cols = ["filter_dp_mean_7d", "supply_temp_dev_mean_3d", "fan_current_trend_7d",
                "run_hours_7d", "alarm_count_7d", "age_years"]

scored = features.withColumn("risk", predict(*[F.col(c) for c in feature_cols]))

(scored.select("asset_id", "site_id", "feature_date", "risk")
    .write.mode("append").saveAsTable("re_prod.gold.asset_risk"))`,
        },
      ],
      output: `The label query creates the "answer key" for training: for each asset and day, 1 if a breakdown work order appeared in the **next** 14 days. The strict "after feature_date" condition prevents leakage.

The scoring job loads whichever model version currently has the \`champion\` alias in the Unity Catalog registry, scores yesterday's features for every AHU, and appends risk scores to \`gold.asset_risk\`. An alert job then picks assets above the agreed threshold (and not already alerted) and creates Planon work orders. Promoting a new model is just moving the alias — no code change.`,
      questions: [
        {
          q: 'How would you start predictive maintenance with no labelled data?',
          a: 'Start with rules from FM experts and anomaly detection on each asset\'s own history, deliver value, and meanwhile build labels from Planon work orders plus technician feedback.',
        },
        {
          q: 'Which metric would you use?',
          a: 'Precision and recall (or precision at top-K per site), not accuracy, because failures are rare. Agree with FM what false-alarm rate technicians accept.',
        },
        {
          q: 'Real-time or batch scoring?',
          a: 'Batch daily is enough — failures develop over days and planning needs lead time. Safety alarms stay in the BMS or a streaming rule.',
        },
        {
          q: 'How do you get technicians to trust it?',
          a: 'Explain each alert (top contributing signals), keep alert volume low and precise, close the loop with their feedback, and show results (breakdowns avoided).',
        },
      ],
      spoken: `"I'd start with the equipment that hurts most when it fails — AHUs, chillers, refrigeration — and agree with facility management what 'failure' means. I wouldn't jump to ML: first rules like a high filter pressure drop for three days, then anomaly detection, while building labels from Planon breakdown work orders. Features are daily per asset from BMS data: deviation from setpoint, fan current trends, run hours, alarm counts. I'd train with a time-based split, track in MLflow, register in Unity Catalog, score daily in batch, and create work orders above a threshold. Success is measured in precision technicians accept and breakdowns avoided, with their feedback feeding retraining."`,
      mistakes: [
        'Starting with deep learning before having labels or rules.',
        'Random train/test split on time series — leaks the future into training.',
        'Measuring accuracy on a 1 % failure rate (99 % accuracy by predicting "never fails").',
        'Flooding technicians with low-confidence alerts.',
        'Follow-up trap: "Work order text is messy — how do you get labels?" Use work order type codes where reliable, keyword rules or an LLM classifier for free text, and validate a sample with FM experts.',
      ],
      takeaway: 'Rules → anomalies → ML; labels from work orders, time-based evaluation, daily scoring, work orders out, feedback in.',
    },
    {
      id: 'design-occupancy-analytics',
      title: 'Worked Design: Occupancy and Space Utilisation Analytics',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Privacy-first counting at the edge, space-linked hourly facts, utilisation KPIs, and feeds to HVAC control and real-estate decisions.',
      what: `**The question:** "Design a system to measure how our offices and store co-worker areas are used, to support space decisions and save energy."

**1. Requirements**
- Users: real-estate planners (monthly utilisation per building/floor/room type), workplace managers (weekly patterns), BMS/energy team (near-real-time occupied/unoccupied per zone).
- Questions: occupancy rate and utilisation per space; peak vs average; which room types are under-used; when are floors empty.
- Privacy: **no individual tracking**; counts only; comply with GDPR and local works-council agreements.

**2. Sensors and edge**
- People counters at entrances (in/out), PIR or radar presence per room/desk, CO2 as a secondary signal. Camera-based counters only if they process on device and output counts.
- **Edge aggregation**: gateways send counts per space per 5 minutes; no images, no device IDs of people.

**3. Data model**
- Reference: \`space\` from Planon (space_id, type, capacity, area_m2, floor, building) — Planon is the master.
- Facts: \`occupancy_5min\` (space_id, slot_start, count, presence, quality).
- Gold: \`space_utilisation_hourly\`, \`space_utilisation_daily\` (occupancy rate, avg/peak count, utilisation vs capacity, within working hours in local time).

**4. Processing**
- Streaming to silver for near-real-time "zone occupied" signal (to BMS/energy logic).
- Batch to gold hourly/daily. Handle sensor drift for in/out counters (counts that never return to zero at night → reset at a known empty time).
- Distinguish **zero** from **no data**.

**5. Serving**
- Power BI for planners (by building, floor, room type, weekday/hour heatmaps).
- API for a workplace app ("which meeting rooms are free now?") — current state cached.
- Feeds back to Planon (utilisation per space) and to energy optimisation (schedules).

**6. Governance** — DPIA, minimum aggregation thresholds (e.g. do not show desk-level data to managers, or show only floor-level), retention (5-min data 90 days, hourly aggregates long-term), access via Unity Catalog row filters, documented purpose.

#### Deeper version
- **In/out counter drift**: small counting errors accumulate during the day, so counts may be negative or never return to zero. Clamp at 0 and reset nightly; calibrate with manual counts during the pilot.
- **Sensor fusion**: presence (yes/no) per room + entrance counts per floor + CO2 → more robust estimates; do not over-engineer at first.
- **Working hours and holidays**: utilisation should be computed over the hours the building is meant to be used, per local calendar.
- **Decision support**: report percentiles (e.g. 80th percentile peak) for space planning, not just averages, because you size space for busy days.
- **Privacy by design** is the differentiator in interviews: say it early, not when asked.`,
      why: `Space utilisation is named in the ad and is where privacy questions arise. The design shows that you can link IoT data to IWMS space data, choose the right aggregation and latency per user, and handle personal-data risks properly.`,
      analogy: `Like a library tracking how many seats are used each hour to decide how many reading rooms to keep open — the librarian counts heads at each table but never writes down who sat there.`,
      code: [
        {
          title: 'Edge aggregation: turn raw in/out events into 5-minute counts (plain Python)',
          lang: 'python',
          code: `from collections import defaultdict
from datetime import datetime, timezone

# Raw events from an entrance counter (no identities, just direction)
events = [
    ("SP-3.14", "2026-12-16T09:01:10", +1),
    ("SP-3.14", "2026-12-16T09:02:40", +1),
    ("SP-3.14", "2026-12-16T09:03:05", +1),
    ("SP-3.14", "2026-12-16T09:06:30", -1),
    ("SP-3.14", "2026-12-16T09:11:00", -1),
]

def slot(ts: str) -> str:
    t = datetime.fromisoformat(ts).replace(tzinfo=timezone.utc)
    return t.replace(minute=t.minute - t.minute % 5, second=0).strftime("%H:%M")

occupancy = defaultdict(int)
per_slot = {}
for space, ts, delta in sorted(events, key=lambda e: e[1]):
    occupancy[space] = max(0, occupancy[space] + delta)   # clamp: never below zero
    per_slot[(space, slot(ts))] = occupancy[space]        # count at end of slot

for (space, s), count in per_slot.items():
    print(space, s, "count =", count)`,
        },
        {
          title: 'Gold: daily utilisation per space (Databricks SQL)',
          lang: 'sql',
          code: `SELECT
  o.space_id,
  sp.space_type,
  to_date(from_utc_timestamp(o.slot_start, si.timezone))           AS local_date,
  avg(CASE WHEN o.count > 0 THEN 1.0 ELSE 0.0 END)                 AS occupancy_rate,
  avg(o.count) / max(sp.capacity)                                  AS avg_utilisation,
  percentile_approx(o.count, 0.8) / max(sp.capacity)               AS p80_utilisation,
  max(o.count)                                                     AS peak_count,
  count(*) / 108.0                                                 AS completeness  -- 9 h x 12 slots
FROM re_prod.silver.occupancy_5min o
JOIN re_prod.silver.space sp ON sp.space_id = o.space_id
JOIN re_prod.silver.site  si ON si.site_id  = sp.site_id
WHERE hour(from_utc_timestamp(o.slot_start, si.timezone)) BETWEEN 8 AND 16   -- working hours
  AND o.quality = 'ok'
GROUP BY o.space_id, sp.space_type, to_date(from_utc_timestamp(o.slot_start, si.timezone));`,
        },
      ],
      output: `The edge script prints:

\`\`\`text
SP-3.14 09:00 count = 3
SP-3.14 09:05 count = 2
SP-3.14 09:10 count = 1
\`\`\`

Raw in/out events become a count per space per 5-minute slot, clamped so drift can never go negative. Only these counts leave the building — no identities.

The gold query computes, per space and local day during working hours: occupancy rate (share of slots with anyone present), average and 80th-percentile utilisation against capacity, peak count and completeness. Room types with low p80 utilisation are candidates for conversion or consolidation.`,
      questions: [
        {
          q: 'How do you protect privacy in occupancy analytics?',
          a: 'Count, don\'t identify: aggregate at the edge, no images or device IDs, minimum aggregation levels in reports, short retention for granular data, row-level access, a DPIA and works-council involvement.',
        },
        {
          q: 'Why use the 80th percentile instead of average utilisation?',
          a: 'Space must handle busy days. Averages hide peaks; p80 or p90 shows the level you need to plan for without sizing for the single busiest day.',
        },
        {
          q: 'How does occupancy data help energy?',
          a: 'Real presence drives HVAC and lighting: setback in empty zones, ventilation by occupancy/CO2, and schedules matched to actual usage patterns.',
        },
      ],
      spoken: `"I'd design privacy-first: sensors and gateways only produce counts per space every five minutes — no images, no identities. Spaces come from Planon, so every count is linked to a space with a type and capacity. A stream gives the BMS a near-real-time occupied signal for energy, and batch gold tables give planners occupancy rate, average and 80th-percentile utilisation per room type in local working hours. Power BI serves planners, an API serves a 'free rooms now' app, and utilisation goes back to Planon. Retention is short for detailed data, and access is controlled by row filters, with a DPIA done up front."`,
      mistakes: [
        'Collecting identifiable data (Wi-Fi MACs, badge IDs) when counts are enough.',
        'Treating missing data as zero occupancy.',
        'Ignoring counter drift — counts that never return to zero overnight.',
        'Follow-up trap: "Managers want desk-level data per person." Push back: purpose limitation under GDPR; offer aggregated floor or team-zone data and involve privacy/legal.',
      ],
      takeaway: 'Counts at the edge, spaces from Planon, p80 utilisation in local working hours, privacy designed in from the start.',
    },
    {
      id: 'design-onboard-building-in-a-day',
      title: 'Worked Design: Onboarding a New Building in a Day',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Make onboarding configuration, not code: pre-provisioned gateways, site config as code, auto-suggested point mapping and automatic validation.',
      what: `**The question:** "Today connecting a new store takes weeks. How would you get it down to one day?"

The key insight: **most of the weeks are waiting** (network approvals, vendor access, mapping points by hand). So: move waiting work **before** install day, and turn the rest into **configuration plus automation**.

**Before the day (pre-work, days to weeks earlier)**
- **Site record** created from Planon master data (site, buildings, floors, spaces, assets) via the integration.
- **Network**: a standard gateway network profile (outbound-only TLS to known endpoints) pre-approved by security, so each site needs only a standard change.
- **Gateway pre-provisioned**: device identity (certificate) created by an automated pipeline, gateway image built with the standard software, configuration pulled from the cloud on first boot (**zero-touch provisioning**).
- **Points list** requested from the BMS vendor (or discovered remotely if access exists).
- **Site config as code**: a YAML file in Git (site ID, time zone, opening hours, BMS IP ranges, meters) → CI validates it → Terraform/pipeline creates per-site resources if any.

**On the day**
1. Technician installs and powers the gateway; it connects, fetches its config, starts **BACnet discovery** (Who-Is / I-Am) and Modbus polling.
2. Discovered points flow to bronze; an **auto-mapping job** suggests a standard metric/unit/asset for each raw point (name patterns, units, BACnet object types, past mappings from similar vendors).
3. An engineer reviews low-confidence suggestions in a simple UI/CSV, approves → mapping table updated (SCD2).
4. **Automated validation**: data completeness, plausible ranges, meter totals vs sub-meters, sample check with the facility manager.
5. Site flagged **live**; dashboards appear automatically because gold is generic for all sites.

**After the day** — hypercare: 2 weeks of extra monitoring; mapping refined.

#### Deeper version
- **Everything templated**: dashboards and APIs are site-agnostic (filter by site_id), so no per-site development.
- **Mapping as ML/heuristics**: rules first (regex on names, units), then a classifier trained on approved mappings across sites; vendor-specific rule packs. Track **% auto-mapped** as a KPI.
- **Idempotent provisioning**: re-running onboarding for a site must not duplicate anything.
- **Definition of done** for a site: ≥ 98 % of expected points reporting for 24 h, main meter matches sub-meter total within tolerance, FM sign-off.
- **Metrics**: lead time per site, effort per site, % points auto-mapped, defects found in hypercare.`,
      why: `With hundreds of sites, onboarding speed decides whether the rollout finishes this year or in five. This question tests platform thinking: automation, configuration as code, standardisation, and understanding real-world blockers like networks and vendors.`,
      analogy: `Like setting up a new employee: the slow way is to order a laptop on their first day. The fast way: laptop pre-configured and shipped, accounts created, desk ready — on day one they just log in. Building onboarding works the same way.`,
      code: [
        {
          title: 'Site config as code (YAML in Git, validated in CI)',
          lang: 'yaml',
          code: `site_id: S-042
name: "Store Bengaluru Example"
timezone: Asia/Kolkata
opening_hours: { open: 10, close: 22 }
iwms_site_ref: S-042            # Planon site ID (master data)
gateway:
  id: gw-S042-01
  provisioning: zero-touch      # cert created by pipeline, config pulled on first boot
bms:
  protocol: bacnet-ip
  networks: ["10.42.10.0/24"]
  discovery: true
meters:
  - id: MAIN-EL
    protocol: modbus-tcp
    host: 10.42.20.15
    register_profile: vendorX-3phase   # reusable vendor template
    reports: cumulative_kwh
privacy:
  occupancy: counts_only`,
        },
        {
          title: 'Auto-suggest point mappings from raw names (plain Python)',
          lang: 'python',
          code: `import re

RULES = [  # (regex on raw point name, standard metric, unit)
    (r"(SA|SUP(PLY)?)[ _.-]?(AIR)?[ _.-]?T(EMP)?", "supply_air_temp", "degC"),
    (r"(RA|RET(URN)?)[ _.-]?(AIR)?[ _.-]?T(EMP)?", "return_air_temp", "degC"),
    (r"FILT(ER)?[ _.-]?(DP|DIFF)", "filter_dp", "Pa"),
    (r"(ZN|ZONE)\\d*[ _.-]?T(EMP)?", "zone_temp", "degC"),
    (r"CO2", "co2", "ppm"),
]
AHU = re.compile(r"AHU[ _.-]?0*(\\d+)", re.I)

def suggest(raw: str):
    name = raw.upper()
    asset = AHU.search(name)
    asset_id = f"AHU-{int(asset.group(1)):02d}" if asset else None
    for pattern, metric, unit in RULES:
        if re.search(pattern, name):
            return asset_id, metric, unit, "high" if asset_id else "medium"
    return asset_id, None, None, "low"     # needs a human

for raw in ["AHU2_SAT", "AHU-02.SupplyAirTemp", "AHU_3 FILT_DP", "Zone4-Temp", "XYZ_99"]:
    print(f"{raw:<22} -> {suggest(raw)}")`,
        },
      ],
      output: `The YAML is the single description of a site. CI validates it (time zone exists, IDs match Planon, IP ranges are private, vendor profile known), and the pipeline provisions the gateway identity and config from it — no hand-made settings.

The mapping script prints:

\`\`\`text
AHU2_SAT               -> ('AHU-02', 'supply_air_temp', 'degC', 'high')
AHU-02.SupplyAirTemp   -> ('AHU-02', 'supply_air_temp', 'degC', 'high')
AHU_3 FILT_DP          -> ('AHU-03', 'filter_dp', 'Pa', 'high')
Zone4-Temp             -> (None, 'zone_temp', 'degC', 'medium')
XYZ_99                 -> (None, None, None, 'low')
\`\`\`

High-confidence suggestions can be auto-approved; medium and low go to a person. Over time, approved mappings become training data and the share of auto-mapped points rises.`,
      questions: [
        {
          q: 'Where does onboarding time usually go?',
          a: 'Waiting: network/firewall approvals, BMS vendor access and points lists, hardware shipping, and manual point mapping. Move waiting before install day and automate mapping and validation.',
        },
        {
          q: 'What is zero-touch provisioning?',
          a: 'The gateway gets its identity and configuration automatically on first connection (from a pre-registered certificate and cloud config), so the technician only installs and powers it on.',
        },
        {
          q: 'How do you know a site is correctly onboarded?',
          a: 'Automated checks: expected points reporting, plausible ranges, sub-meters summing to the main meter within tolerance, then a quick facility manager sign-off on the dashboard.',
        },
      ],
      spoken: `"Most of the weeks are waiting, not working. So I'd move waiting before install day: a pre-approved standard network profile, the site record created from Planon, a gateway pre-provisioned with its certificate and pulling config on first boot, and a site YAML in Git validated by CI. On the day, the gateway discovers BACnet and Modbus points, an auto-mapping job suggests standard metrics from names and units, an engineer approves only the uncertain ones, and automated checks validate completeness and meter totals. Dashboards are generic per site, so they appear automatically. Then two weeks of hypercare."`,
      mistakes: [
        'Building per-site dashboards or pipelines — every site becomes a project.',
        'Manual gateway setup with hand-typed credentials.',
        'No objective definition of done for a site.',
        'Follow-up trap: "The BMS vendor won\'t give you access." Escalate through contracts early (pre-work), use read-only BACnet discovery where allowed, and keep a vendor rule pack once one site is solved.',
      ],
      takeaway: 'Onboarding in a day = waiting moved earlier + site config as code + zero-touch gateways + auto-mapping + automated validation.',
    },
    {
      id: 'security-governance-by-design',
      title: 'Security, Governance and GDPR in the Platform Design',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Device identity, segmented OT networks, private cloud networking, secrets in vaults, Unity Catalog permissions, row filters and GDPR controls.',
      what: `Security questions come up in every design round. Cover these layers:

**1. Devices and buildings (OT = operational technology)**
- Each gateway has its own **identity** (X.509 certificate), never a shared password.
- **Network segmentation**: BMS/OT networks separated from store IT and guest Wi-Fi; the gateway reads OT and sends **outbound only** over TLS to known cloud endpoints — no inbound ports opened.
- **Read-only** access to BMS where possible; any write (setpoint changes) is a separate, controlled path.
- Patch and monitor gateways remotely; revoke a device's certificate if compromised.

**2. Cloud**
- **IAM / least privilege**: humans via the company identity provider (e.g. Entra ID), groups not individuals; services via managed identities/service principals.
- **Private networking**: storage and Databricks workspaces behind private endpoints; no public storage.
- **Secrets** in Key Vault / Secrets Manager / Secret Manager, accessed via Databricks secret scopes — never in notebooks or Git.
- **Encryption** at rest and in transit (default in managed services; customer-managed keys if policy requires).

**3. Data governance (Unity Catalog)**
- Catalogs per environment, schemas per layer/domain, **owners** for every table.
- **GRANT** to groups; **row filters** (e.g. country managers see only their sites) and **column masks** (hide sensitive columns).
- **Lineage** and **audit logs** — who accessed what, where numbers came from.
- Data classification tags (e.g. \`pii\`, \`confidential\`).

**4. GDPR**
- Occupancy/badge/desk data may be personal data. **Lawful basis**, **purpose limitation**, **data minimisation**, **retention limits**, **DPIA**, data subject rights (deletion), **data residency** (keep EU personal data in the EU).

#### Deeper version
- **Delta deletes and GDPR**: \`DELETE\` in Delta only removes data from the current version; old files stay until \`VACUUM\` after the retention period. A right-to-erasure process must include VACUUM (and consider deletion vectors and time travel retention).
- **Supply chain**: signed container images for gateways, dependency scanning in CI.
- **Write paths to BMS** (for energy optimisation setpoint changes) are the highest-risk feature: require approvals, limits (e.g. ±1 °C), audit logs and a manual override at the site.
- **Zero trust**: verify every request (device and user), assume the network is hostile.
- **Security reviews early**: involve the security/OT security team in solution design, not at go-live.`,
      why: `The platform connects to physical building systems in hundreds of stores — a compromised gateway could be a path into store networks or even control HVAC. Plus occupancy data can be personal. The ad lists IAM, network security, secrets, data governance and GDPR explicitly, so a structured answer here is essential.`,
      analogy: `Like a bank branch: every employee has their own key card (device identity), the vault is in a separate locked room (OT segmentation), the cash van only drives out to the central depot (outbound-only), the safe codes are in a sealed system not on sticky notes (secrets vault), and cameras record who opened what (audit logs).`,
      code: [
        {
          title: 'Unity Catalog: grants, a row filter per site and a column mask (Databricks SQL)',
          lang: 'sql',
          code: `-- Groups, not individuals
GRANT USE CATALOG ON CATALOG re_prod TO \`re-analysts\`;
GRANT USE SCHEMA, SELECT ON SCHEMA re_prod.gold TO \`re-analysts\`;

-- Row filter: admins see everything; others only the sites they are assigned to
CREATE OR REPLACE FUNCTION re_prod.gov.site_filter(p_site_id STRING)
RETURN is_account_group_member('re-admins')
    OR EXISTS (SELECT 1 FROM re_prod.gov.user_sites u
               WHERE u.user_email = current_user() AND u.site_id = p_site_id);

ALTER TABLE re_prod.gold.energy_daily SET ROW FILTER re_prod.gov.site_filter ON (site_id);

-- Column mask: desk-level IDs only for an approved group
CREATE OR REPLACE FUNCTION re_prod.gov.mask_desk(desk_id STRING)
RETURN CASE WHEN is_account_group_member('workplace-privacy-approved')
            THEN desk_id ELSE NULL END;

ALTER TABLE re_prod.silver.desk_presence ALTER COLUMN desk_id SET MASK re_prod.gov.mask_desk;`,
        },
        {
          title: 'Secrets: never in code (PySpark on Databricks)',
          lang: 'python',
          code: `# BAD: password in the notebook (ends up in Git history and in logs)
# planon_token = "eyJhbGciOi..."

# GOOD: read from a secret scope backed by Key Vault / the workspace secret store
planon_token = dbutils.secrets.get(scope="re-integrations", key="planon-api-token")
# Databricks redacts secret values if you try to print them in notebook output.`,
        },
      ],
      output: `The SQL gives analysts read access to gold through a group, adds a **row filter** so a country energy manager querying \`energy_daily\` sees only rows for their assigned sites (the filter runs automatically on every query, in BI tools too), and masks desk-level IDs for everyone outside an approved group.

The Python shows the rule for secrets: read them at runtime from a secret scope. In the bad version the token would live forever in Git history.`,
      questions: [
        {
          q: 'How do you secure IoT gateways in stores?',
          a: 'Unique certificate per device, outbound-only TLS to known endpoints, OT network segmentation, read-only BMS access by default, remote patching, monitoring and certificate revocation.',
        },
        {
          q: 'How would you restrict data so country teams only see their own sites?',
          a: 'Unity Catalog row filters (a SQL function that checks group membership or a mapping table) on gold tables, so the rule applies in SQL, notebooks and BI alike.',
        },
        {
          q: 'How do you handle a GDPR deletion request in Delta Lake?',
          a: 'DELETE the rows in all affected tables (bronze to gold), then VACUUM after the retention period so old files are removed; document the process and make sure backups/time travel retention fit the policy.',
        },
        {
          q: 'Where do secrets live?',
          a: 'In a vault (Key Vault, Secrets Manager, Secret Manager) exposed to Databricks via secret scopes and to services via managed identities — never in code, notebooks or CI logs.',
        },
      ],
      spoken: `"I think about security in layers. In the building: each gateway has its own certificate, sits on a segmented OT network, reads the BMS read-only and only talks outbound over TLS. In the cloud: least-privilege IAM with groups and managed identities, private endpoints, and secrets in a vault accessed through secret scopes. In the data: Unity Catalog with owners, grants to groups, row filters so country teams only see their sites, column masks for sensitive fields, and lineage and audit logs. And for GDPR, occupancy data is designed as counts, with a DPIA, retention limits, EU residency and a tested deletion process including VACUUM."`,
      mistakes: [
        'Shared credentials across gateways — one leak compromises every store.',
        'Opening inbound ports on store networks for the cloud to pull data.',
        'Granting permissions to individuals instead of groups.',
        'Assuming DELETE in Delta removes data physically — it doesn\'t until VACUUM.',
        'Follow-up trap: "Should the platform be able to change BMS setpoints?" Only through a separate, approved and audited path with limits and site override — reading and writing have very different risk.',
      ],
      takeaway: 'Device identity + segmented outbound-only OT + private cloud + vaulted secrets + Unity Catalog controls + GDPR by design.',
    },
  ],
  rapidFire: [
    { q: 'What does BMS stand for?', a: 'Building Management System — controls and monitors HVAC, lighting and other equipment.' },
    { q: 'What does IWMS stand for?', a: 'Integrated Workplace Management System — business software for real estate, space, assets, leases and maintenance.' },
    { q: 'Which IWMS is named in the job ad?', a: 'Planon.' },
    { q: 'What is CAFM?', a: 'Computer-Aided Facility Management — software for space, assets and maintenance; overlaps with IWMS.' },
    { q: 'Ingka Group vs Inter IKEA?', a: 'Inter IKEA owns the brand and is the franchisor; Ingka is the largest franchisee, running most IKEA stores (public information).' },
    { q: 'What does HVAC stand for?', a: 'Heating, Ventilation and Air Conditioning — usually the largest energy user in a large building.' },
    { q: 'What is an AHU?', a: 'Air Handling Unit — fans, filters and coils that move and condition air.' },
    { q: 'What is a BMS point?', a: 'One named value in a BMS: a reading, a status or a setpoint.' },
    { q: 'What is a setpoint?', a: 'The target value a controller tries to reach, e.g. 21 °C zone temperature.' },
    { q: 'kW vs kWh?', a: 'kW is power (rate now); kWh is energy (power over time).' },
    { q: 'Scope 1 vs scope 2?', a: 'Scope 1: direct emissions from fuel burned on site. Scope 2: purchased electricity, heat and cooling.' },
    { q: 'What is CO2e?', a: 'CO2-equivalent: all greenhouse gases expressed as the amount of CO2 with the same warming effect.' },
    { q: 'Occupancy rate vs utilisation?', a: 'Occupancy rate: how often a space is used at all. Utilisation: how full it is relative to capacity.' },
    { q: 'Which protocol is typical inside BMS?', a: 'BACnet.' },
    { q: 'Which protocol is typical on energy meters?', a: 'Modbus (RTU or TCP).' },
    { q: 'Which protocol do IoT devices typically use to the cloud?', a: 'MQTT, over TLS.' },
    { q: 'What does an IoT gateway do?', a: 'Reads local protocols, normalises and timestamps data, buffers during outages, and sends securely to the cloud.' },
    { q: 'What is store-and-forward?', a: 'The gateway stores data locally while offline and sends it when the connection returns.' },
    { q: 'Why put Kafka/Event Hubs between IoT hub and Databricks?', a: 'Decoupling, buffering bursts, replay, and multiple consumers like real-time alerting.' },
    { q: 'What is in bronze?', a: 'Raw data exactly as received, append-only, replayable.' },
    { q: 'What is in silver?', a: 'Cleaned, typed, deduplicated data joined to master data like Planon spaces and assets.' },
    { q: 'What is in gold?', a: 'Business-ready aggregates, KPIs and ML features for BI, APIs and models.' },
    { q: 'What is Unity Catalog?', a: 'Databricks\' governance layer: permissions, lineage, audit and discovery for tables, volumes, models and functions.' },
    { q: 'What is Delta Live Tables called now?', a: 'Lakeflow Declarative Pipelines (Databricks renamed it in 2025).' },
    { q: 'Why store timestamps in UTC?', a: 'One unambiguous time across countries and daylight-saving changes; convert to local time only for KPIs like opening hours.' },
    { q: 'Long/narrow or wide readings table?', a: 'Long/narrow (one row per value) — new sensors need no schema change.' },
    { q: 'What is SCD Type 2?', a: 'Keeping history of changing reference data with valid_from/valid_to rows instead of overwriting.' },
    { q: 'Rough events/s for 400 sites × 500 points × 1/min?', a: 'About 3,300 events per second on average.' },
    { q: 'First step in a system design interview?', a: 'Clarify users, questions, latency and scale before drawing.' },
    { q: 'Why is Google Cloud IoT Core not an option?', a: 'Google retired it in 2023; use an MQTT broker into Pub/Sub instead.' },
    { q: 'What is a pilot in a rollout?', a: 'A small deployment on a few representative sites to prove the solution and measure effort before scaling.' },
    { q: 'What is a RAID log?', a: 'A list of Risks, Assumptions, Issues and Dependencies with owners and status.' },
    { q: 'What is RACI?', a: 'Responsible, Accountable, Consulted, Informed — who does what in a project.' },
    { q: 'PERT estimate formula?', a: '(Optimistic + 4 × Most likely + Pessimistic) / 6.' },
    { q: 'SLI vs SLO vs SLA?', a: 'Indicator measured; internal target; external commitment.' },
    { q: 'What is a runbook?', a: 'Step-by-step instructions for operating or fixing a system, linked from alerts.' },
    { q: 'What is hypercare?', a: 'A period of extra support and monitoring right after go-live.' },
    { q: 'What is an ADR?', a: 'Architecture Decision Record — a short document of a decision, its context and consequences.' },
    { q: 'One-way vs two-way door decisions?', a: 'One-way: expensive to reverse (IDs, security, data model). Two-way: cheap to change (dashboards, aggregates).' },
    { q: 'What does STAR stand for?', a: 'Situation, Task, Action, Result.' },
    { q: 'Best metric for rare-failure predictive maintenance?', a: 'Precision and recall (or precision at top-K), not accuracy.' },
    { q: 'Why validate energy data against utility bills?', a: 'It proves the pipeline totals are right and builds trust with finance and ESG teams.' },
    { q: 'Is occupancy data personal data?', a: 'It can be, if it identifies people (desk, badge, Wi-Fi). Prefer aggregated counts.' },
    { q: 'What is a DPIA?', a: 'Data Protection Impact Assessment — a GDPR risk assessment for processing that may affect privacy.' },
    { q: 'Does DELETE in Delta remove data physically?', a: 'No — old files remain until VACUUM after the retention period.' },
    { q: 'How should gateways connect to the cloud?', a: 'Outbound-only TLS with a unique certificate per device; no inbound ports.' },
    { q: 'What is zero-touch provisioning?', a: 'Devices get identity and config automatically on first boot, so install is just plug in and power on.' },
    { q: 'What is Brick Schema?', a: 'An open ontology for describing building equipment, points and relationships in a standard way.' },
    { q: 'What is CSRD?', a: 'The EU Corporate Sustainability Reporting Directive — requires audited sustainability reporting for in-scope companies (scope and timelines have been revised).' },
  ],
};
