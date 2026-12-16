// Interview problems for the IKEA role "start here" stack:
// architecture walkthroughs, system designs, rollout scenarios and behavioural-as-scenario questions.
// See CONTENT_GUIDE.md ("Interview problems") for the format.

export default {
  stackId: 'ikea-role',
  problems: [
    {
      id: 'reading-to-dashboard-walkthrough',
      title: 'Walk me through a reading from sensor to dashboard',
      difficulty: 'easy',
      type: 'scenario',
      frequency: 'very common',
      relatedTopic: 'platform-end-to-end',
      question: `"A temperature sensor in a meeting room in one of our stores reads 22.4 °C. Walk me through everything that happens until a facility manager sees it on a dashboard — and until a technician gets a work order if the room keeps overheating." You have 3 minutes.`,
      hints: [
        'Go left to right: building → gateway → cloud front door → stream → lakehouse layers → serving.',
        'Mention IDs: how does the reading know which Planon space it belongs to?',
        'Separate the dashboard path (minutes) from the alert path (persistent condition → work order).',
      ],
      solution: `**Idea:** tell the story of one reading through each layer, naming the job of each box and one design decision per box.

\`\`\`text
1. Sensor -> BACnet (via BMS controller) or MQTT
2. Gateway in the store: polls/receives, adds site_id + device_id + UTC ts + unit,
   buffers if offline, sends over TLS with its own certificate
3. IoT hub / MQTT broker: authenticates the device, routes to the event stream
4. Kafka / Event Hubs / Pub/Sub: durable, replayable buffer; several consumers
5. Databricks Structured Streaming -> BRONZE (raw + offsets, append-only)
6. SILVER: parse, dedupe (device, metric, ts), unit checks, range flags,
   point mapping -> space_id SP-3.14 and asset AHU-02 from Planon master data
7. GOLD: hourly comfort KPI per space (avg temp, minutes outside comfort band)
8. Databricks SQL warehouse -> Power BI / API -> React dashboard (minutes old)
9. Alert job: "zone temp > 25 °C for 2 h in opening hours" -> debounce -> create
   work order in Planon via API with an idempotency key -> technician
\`\`\`

**Why it works:** each layer has one responsibility, so failures are isolated (gateway buffers network outages, bronze allows replay, silver fixes quality once for all consumers). Linking to Planon IDs makes the data useful to the business. The alert path uses a persistence rule and idempotency so technicians are not spammed with duplicates.

Edge cases worth one sentence each: late data after an outage (event time + recompute), "no data" vs "zero", daylight saving (UTC storage, local-time KPIs).`,
      followUps: [
        { q: 'Where could this reading get lost?', a: 'Gateway disk full during a long outage, misconfigured point mapping (quarantined in silver), or a stream retention shorter than the outage. Monitor buffer size, quarantine counts and freshness per site.' },
        { q: 'How fast can the dashboard be?', a: 'With streaming to silver/gold and a fast serving path, under a minute; but 5–15 minutes is usually enough and much cheaper.' },
      ],
    },
    {
      id: 'scale-estimate-whiteboard',
      title: 'Back-of-envelope: how big is the data?',
      difficulty: 'easy',
      type: 'design',
      frequency: 'very common',
      relatedTopic: 'system-design-method',
      question: `Estimate events per second, rows per day and storage per year for: 450 sites, on average 800 points per site, one reading every 30 seconds per point, ~180 bytes per raw JSON event. What does the result tell you about the design?`,
      hints: [
        'Readings per minute per point = 2.',
        'Events/s = sites × points × readings per second.',
        'Assume roughly 10× compression from raw JSON to Delta/Parquet and state it.',
      ],
      solution: `**Idea:** state assumptions, multiply step by step, round, then interpret.

\`\`\`python
sites, points, per_min, size = 450, 800, 2, 180
per_sec = sites * points * per_min / 60          # 12,000 events/s
per_day = per_sec * 86_400                         # ~1.04 billion rows/day
raw_tb_year = per_day * size * 365 / 1e12          # ~68 TB/year raw
delta_tb_year = raw_tb_year / 10                   # ~7 TB/year in Delta (assumed 10x)
print(per_sec, per_day, round(raw_tb_year, 1), round(delta_tb_year, 1))
# 12000.0 1036800000.0 68.1 6.8
\`\`\`

**Interpretation:**
- **12k events/s average, plan for 5–10× peaks** after outages → a managed stream with enough partitions (e.g. dozens) handles this; not exotic.
- **~1 billion rows/day, ~380 billion/year** → the real issues are storage layout (liquid clustering by site/time), compaction of small files, **retention tiers** (raw 1–2 years, aggregates forever) and **pre-aggregated gold** so dashboards never scan raw.
- Consider **report-by-exception** (send only on change beyond a deadband) at the gateway — many building points barely change, which can cut volume a lot.
- Cost: storage is cheap (a few TB/year compressed); compute for scanning raw is what costs money.`,
      followUps: [
        { q: 'How would you reduce volume without losing value?', a: 'Deadband/change-of-value reporting at the edge, longer intervals for slow-changing points, and downsampling raw to 15-minute aggregates after a retention period.' },
        { q: 'How many Kafka partitions?', a: 'Size from throughput per partition and consumer parallelism — e.g. if one partition comfortably handles a few MB/s, 12k × 180 B ≈ 2.2 MB/s average needs only a few, but use more (e.g. 16–32) for peaks and parallel consumers. Partition by device or site ID to keep per-device order.' },
      ],
    },
    {
      id: 'explain-lakehouse-to-fm',
      title: 'Explain the platform to a store facility manager',
      difficulty: 'easy',
      type: 'scenario',
      frequency: 'common',
      relatedTopic: 'explaining-tech-to-business',
      question: `A facility manager asks: "Why should I give your team access to our BMS? What do I get, and what is this 'lakehouse' thing?" Answer in under one minute, without jargon.`,
      hints: [
        'Start with their pain: what do they struggle with today?',
        'One analogy for the lakehouse; one concrete benefit; one reassurance about risk.',
      ],
      solution: `**Idea:** goal → simple explanation → benefit → risk reassurance → ask.

\`\`\`text
"Today your energy and equipment data sits inside the BMS and a few vendor
portals, and comparing with other stores means spreadsheets.

We collect a copy of that data - read-only - into one organised central store.
Think of it as one well-labelled filing cabinet for all stores' building data.

What you get: a dashboard for your store showing energy use outside opening
hours, rooms that are too hot or cold, and early warnings like 'this filter
needs changing' that turn into work orders automatically.

On risk: our device only reads data and only sends it out; it can't change
your settings, and it sits on its own secured network.

All I need is a 30-minute walk-through of your BMS and one contact person."
\`\`\`

**Why it works:** it answers "what's in it for me" first, uses one analogy, makes the safety concern explicit (read-only, outbound-only), and ends with a small, concrete ask.`,
      followUps: [
        { q: 'They say "the BMS vendor says this voids our support contract".', a: 'Take it seriously: involve the vendor manager, check the contract, propose read-only BACnet access or vendor-provided export, and escalate via procurement if needed.' },
      ],
    },
    {
      id: 'mern-gap-question',
      title: '"You have no Databricks production experience. Why you?"',
      difficulty: 'easy',
      type: 'scenario',
      frequency: 'very common',
      relatedTopic: 'mern-bridge',
      question: `The interviewer says: "Your CV is mostly MERN. This role needs hands-on Databricks and IoT. Why should we take the risk?" Give a 60–90 second answer structure, with slots for your real experience.`,
      hints: [
        'Transfer → bridge → honest gap + evidence of learning → plan → motivation.',
        'Never invent projects; use [fill in your own example] slots.',
      ],
      solution: `**Idea:** confident, specific, honest — evidence over adjectives.

\`\`\`text
TRANSFER  "I've built production back ends for [fill in: years] years - APIs, event-driven
          flows with retries and idempotency, SQL on Postgres, and AWS deployments.
          For example [fill in your own example, one sentence with a number]."
BRIDGE    "That's directly the serving and integration layer here: APIs over gold tables,
          React dashboards, the Planon integration. Event-driven design carries over to
          Kafka and Structured Streaming."
GAP       "Databricks and building protocols are newer for me. I've [fill in: what you
          actually did - course, certification, a mini lakehouse project with Auto
          Loader and Delta]. I can explain medallion design, Delta MERGE and Unity
          Catalog permissions in depth."
PLAN      "In the first 30 days I'd onboard a test device end to end in your dev
          environment and own one pipeline plus its API by day 60."
WHY       "I want to work closer to data and physical systems - saving real energy
          across hundreds of buildings is the impact I'm after."
\`\`\`

**Why it works:** it reframes the risk (half the role is your strength), shows proof of learning rather than promises, and gives a concrete ramp-up plan. Then invite a test: "Happy to walk through how I'd design the ingestion if useful."`,
      followUps: [
        { q: 'What is the hardest part of the role for you?', a: 'Name a real one, e.g. Spark performance tuning at scale or OT networking, and say how you would close it (pairing, docs, a measured experiment).' },
        { q: 'What did you build to learn?', a: 'Only describe what you actually built; if nothing yet, describe the plan honestly and show depth through explanation.' },
      ],
    },
    {
      id: 'design-building-data-api',
      title: 'Design an API that exposes building data to apps and Planon',
      difficulty: 'medium',
      type: 'design',
      frequency: 'common',
      relatedTopic: 'platform-end-to-end',
      question: `Design a REST (or GraphQL) API over the gold layer for: (1) a React app showing the latest readings and today's energy for a site, (2) historical 15-minute energy for charts, (3) Planon pulling daily utilisation per space. Cover endpoints, data source, caching, auth and limits.`,
      hints: [
        'Different queries have different latency needs — maybe different data sources.',
        'Historical queries need pagination and limits on time range.',
        'Machine clients (Planon) and humans need different auth.',
      ],
      solution: `**Idea:** resource-oriented endpoints keyed by Planon IDs; hot data from a cache/serving store, history from Databricks SQL; strict limits.

\`\`\`text
GET /sites/{siteId}/latest                    -> latest value per point (cache, < 100 ms)
GET /sites/{siteId}/energy?date=2026-12-16    -> today's kWh, out-of-hours kWh, peak kW
GET /sites/{siteId}/energy/series?from=&to=&interval=15m&cursor=
                                              -> paginated 15-min series, max 31 days/request
GET /spaces/{spaceId}/utilisation?date=       -> daily occupancy rate, p80 utilisation
GET /utilisation/daily?date=&cursor=          -> bulk feed for Planon (all spaces, paginated)
\`\`\`

\`\`\`javascript
// Express handler: history from Databricks SQL (official Node connector @databricks/sql),
// parameterised to prevent SQL injection; latest values come from Redis instead.
app.get('/sites/:siteId/energy/series', authorize('energy:read'), async (req, res) => {
  const { siteId } = req.params;
  const { from, to } = req.query;
  if (daysBetween(from, to) > 31) return res.status(400).json({ error: 'max 31 days' });
  await assertSiteAccess(req.user, siteId);            // same rule as UC row filters

  const rows = await sql.query(
    \`SELECT slot_start, kwh FROM re_prod.gold.energy_15min
     WHERE site_id = :siteId AND slot_start >= :from AND slot_start < :to
     ORDER BY slot_start\`,
    { siteId, from, to },
  );
  res.set('Cache-Control', 'private, max-age=300').json({ siteId, interval: '15m', rows });
});
\`\`\`

**Design points:**
- **Data sources**: latest values in Redis (written by a streaming job), history from a Databricks SQL warehouse (serverless, auto-stop) or a synced Postgres table if latency/concurrency demands it.
- **Auth**: users via OIDC (company identity provider) with site-scoped permissions; Planon via client-credentials OAuth with read-only scope. Mirror Unity Catalog rules or query as the user.
- **Limits**: max time range, cursor pagination, rate limits per client, response compression.
- **Contracts**: versioned (\`/v1\`), OpenAPI spec, IDs are Planon IDs, timestamps ISO-8601 UTC, units in field names or metadata.
- **GraphQL?** Useful if the React app needs flexible nested views (site → spaces → latest readings); add query cost limits. REST is simpler for Planon bulk feeds.`,
      followUps: [
        { q: 'Why not query Databricks for the latest value on every page load?', a: 'A SQL warehouse is optimised for analytical scans, has startup time if stopped, and costs per running time; a cache or OLTP store is cheaper and faster for point lookups at high concurrency.' },
        { q: 'How do you keep API permissions consistent with Unity Catalog?', a: 'Either query on behalf of the user so UC row filters apply, or share one site-access mapping table used by both UC row filters and the API.' },
      ],
    },
    {
      id: 'design-planon-work-order-integration',
      title: 'Turn alerts into Planon work orders without duplicates',
      difficulty: 'medium',
      type: 'design',
      frequency: 'common',
      relatedTopic: 'iwms-planon-cafm',
      question: `Alerts are produced every 15 minutes by a Databricks job (e.g. "AHU-02 filter pressure high"). Design the integration that creates work orders in the IWMS. Requirements: no duplicates, no lost alerts, survive IWMS downtime, and technicians must not be flooded.`,
      hints: [
        'Think "outbox": write the intent durably first, deliver separately.',
        'What is the natural idempotency key of an alert?',
        'Flooding: persistence rules, cooldowns, grouping.',
      ],
      solution: `**Idea:** alerts table as an outbox + a delivery worker with idempotency keys, retries and state; suppression rules before delivery.

\`\`\`sql
-- Outbox written by the alert job (Delta). MERGE so re-runs don't duplicate.
MERGE INTO re_prod.gold.wo_outbox t
USING new_alerts s
ON t.alert_key = s.alert_key            -- asset_id || rule_id || episode_start
WHEN NOT MATCHED THEN INSERT (alert_key, asset_id, space_id, rule_id, severity,
                              message, status, attempts, created_ts)
VALUES (s.alert_key, s.asset_id, s.space_id, s.rule_id, s.severity,
        s.message, 'PENDING', 0, current_timestamp());
\`\`\`

\`\`\`text
Delivery worker (every few minutes, or a small service):
  for row in outbox where status in (PENDING, RETRY) and next_try <= now:
      if open work order exists for (asset_id, rule_id) -> status = SUPPRESSED
      else POST work order with Idempotency-Key = alert_key
           success -> status = SENT, store iwms_wo_id
           4xx     -> status = FAILED (needs a human; alert the integration owner)
           5xx/timeout -> attempts++, next_try = now + backoff(attempts), status = RETRY
Nightly: sync work order status back from IWMS (OPEN/CLOSED, no-fault-found)
\`\`\`

**Anti-flooding rules (before rows enter the outbox):**
- **Persistence**: condition must hold for N hours/days (e.g. 3 days for filters).
- **Episode key**: one alert per continuous episode, not per 15-minute run.
- **Cooldown**: no new work order for the same asset+rule within X days of closing one.
- **Caps** per site per week and severity thresholds agreed with facility management.

**Why it works:** the outbox makes every intended work order durable (no loss during IWMS downtime), the episode-based key makes retries and re-runs idempotent (no duplicates), and suppression rules keep the volume trustworthy. Status sync closes the loop and gives labels for predictive maintenance.`,
      followUps: [
        { q: 'What if the IWMS does not support idempotency keys?', a: 'Keep your own mapping (alert_key → iwms_wo_id) and before creating, search for an open work order with your alert_key stored in a reference field; accept a small race window or serialise per asset.' },
        { q: 'Why not call the IWMS directly from the Spark job?', a: 'Retries and partial failures inside a distributed job can duplicate calls; rate limits and downtime would fail the data job. Decoupling via an outbox keeps both reliable.' },
      ],
    },
    {
      id: 'stale-dashboards-incident',
      title: 'Incident: 30 stores show zero energy this morning',
      difficulty: 'medium',
      type: 'scenario',
      frequency: 'common',
      relatedTopic: 'handover-to-operations',
      question: `At 08:30 the energy team reports that 30 stores in one country show zero energy since 02:00, while the other 370 look fine. Walk through how you investigate, fix, and prevent it.`,
      hints: [
        'What do the 30 sites have in common? Country, gateway version, network provider, meter vendor?',
        'Is data missing in bronze, or present in bronze but lost in silver/gold?',
        'Zero vs no data: why does the dashboard show zero at all?',
      ],
      solution: `**Idea:** scope → locate the layer → mitigate → fix → backfill → prevent.

\`\`\`text
1. SCOPE (5 min)   Common factor? One country -> network/ISP change, a gateway
                   firmware rollout to that country, DST/time-zone config, or a
                   country-specific mapping change deployed last night.
2. LOCATE          Bronze has rows for those sites after 02:00?
                     NO  -> upstream: gateway heartbeats in IoT hub, stream metrics.
                     YES -> silver: quarantine table / DQ failures for those sites?
                            gold: job ran? join to site table dropped them?
3. MITIGATE        Tell the energy team what is known + next update time.
                   Show "no data" instead of 0 on dashboards (banner).
4. FIX             e.g. revert last night's mapping deploy, or roll back gateway firmware.
5. BACKFILL        Gateways buffered -> data arrives late; or reprocess bronze -> silver
                   for those sites and hours (idempotent MERGE), recompute gold.
6. PREVENT         Freshness alert per site (would have fired at 02:30, not 08:30),
                   canary rollouts for firmware/config (1 site, then 10%),
                   DQ check "site total = 0 for > 1h in opening hours".
                   Blameless post-mortem with timeline and actions.
\`\`\`

**Why zero instead of blank?** Probably the gold aggregate used \`coalesce(sum(kwh), 0)\` or a left join filling 0. Fix the model: missing data must be **NULL + completeness < 100 %**, never zero. That bug made the incident invisible to users for hours.

**Why it works:** narrowing by common factor and by layer finds the cause fast; communicating early protects trust; backfill from bronze is possible because raw data is kept; prevention targets the detection gap, not just the bug.`,
      followUps: [
        { q: 'What if bronze has no data and gateways are offline?', a: 'Check network/ISP status for the country, contact site IT via runbook template, verify gateways buffer locally; once back online they forward history and silver/gold catch up.' },
        { q: 'How do you avoid the next firmware rollout causing the same?', a: 'Staged rollout (canary site, then rings), automated health checks after each ring, and automatic rollback if freshness drops.' },
      ],
    },
    {
      id: 'gdpr-desk-level-request',
      title: 'A manager wants desk-level occupancy per employee',
      difficulty: 'medium',
      type: 'scenario',
      frequency: 'occasional',
      relatedTopic: 'security-governance-by-design',
      question: `A department head asks you to build a report showing which desks each employee used each day, "to check who is really coming to the office". Desk sensors and badge data exist. What do you do?`,
      hints: [
        'Is this personal data? What is the purpose, and is it lawful and proportionate?',
        'You are an engineer, not the legal decision maker — who must be involved?',
        'Offer an alternative that meets the legitimate need.',
      ],
      solution: `**Idea:** do not build it on request; escalate to privacy/legal, explain the risk calmly, and offer a privacy-preserving alternative.

\`\`\`text
1. Recognise: linking desk sensors + badges to named employees = personal data,
   and employee monitoring is heavily regulated (GDPR + national labour law,
   often works-council agreements in EU countries).
2. Respond to the manager: "I understand you want to know how the office is used.
   Tracking individuals needs a privacy and legal review first - I can't build it
   without that. Here is what I can provide quickly instead."
3. Alternative: floor/team-zone utilisation by day and hour, aggregated with a
   minimum group size (e.g. >= 5 people), no names.
4. Involve: privacy officer / DPO, legal, HR, works council where applicable.
   A DPIA decides whether any individual-level processing is acceptable.
5. Technical guardrails regardless: desk_id masked in Unity Catalog, badge joins
   not available in analytics, short retention for granular data, access audit.
\`\`\`

**Why it works:** it respects the law and employees' trust, doesn't make you the decision maker on a legal question, and still serves the business need (understanding office use) with aggregated data.`,
      followUps: [
        { q: 'The manager insists and is senior to you.', a: 'Stay polite and firm: document the request, escalate to your manager and the privacy officer. It is a compliance risk for the company, not a personal disagreement.' },
      ],
    },
    {
      id: 'pilot-rollout-plan',
      title: 'Plan the rollout of the energy platform to 400 stores',
      difficulty: 'medium',
      type: 'scenario',
      frequency: 'very common',
      relatedTopic: 'leading-multi-site-projects',
      question: `The platform works for 2 test stores. Leadership wants all 400 stores live within 12 months. As technical workstream lead, present your rollout plan: phases, pilot site selection, exit criteria, team, risks and how you will report progress.`,
      hints: [
        'Pilot → waves with go/no-go criteria; capacity grows as onboarding gets faster.',
        'What are the non-technical bottlenecks?',
        'Which 4–5 numbers would you put on the weekly status page?',
      ],
      solution: `**Idea:** a diverse pilot, then gated waves whose size grows as per-site effort drops; risks managed in a RAID log; progress shown with a few numbers.

\`\`\`text
MONTH  1-2   Discovery + pilot design: survey all 400 sites (BMS vendor, meters,
             network type, country). Group into "archetypes" (e.g. 6 vendor/size combos).
MONTH  2-4   Pilot: 5 sites covering the top archetypes + 2 countries.
             Exit: >=98% points reporting 7 days, kWh within +-3% of utility bill,
             FM sign-off, onboarding effort measured, runbook v1, ops shadowing.
MONTH  4-6   Wave 1: 40 sites (2 archetypes). Target <= 3 days effort/site.
MONTH  6-9   Wave 2: 150 sites, 2-3 parallel install teams. Target <= 1 day/site.
MONTH  9-12  Wave 3: remaining ~205 sites; ops runs L1/L2; project team on fixes.
Per wave:    network + vendor requests start 8 weeks ahead; gateways ordered 10 weeks ahead.

TEAM         Platform engineers (2-3), data engineers (2), integration/IoT engineers
             (2 + vendor installers), ops lead (from month 3), PM, FM champions per country.

TOP RISKS    Firewall approvals per country; BMS vendor access; gateway lead times;
             unknown archetypes; privacy approval (if occupancy included).

WEEKLY STATUS  sites live / planned | avg days per site | % data completeness |
               open blockers by type (network/vendor/data) | cost per site per month
\`\`\`

**Why it works:** archetypes make 400 different sites manageable; the pilot measures real effort so later estimates are data-driven; gates prevent scaling a broken process; ordering long-lead items ahead of each wave keeps the calendar realistic. If 12 months turns out impossible after the pilot, you say so with data and offer options (more install teams, start with energy only, phase occupancy later).`,
      followUps: [
        { q: 'Wave 1 is taking 5 days per site, not 3. What now?', a: 'Find which step takes longest (often mapping or network). Automate or parallelise that step, re-plan with the real number, and tell stakeholders early with options.' },
        { q: 'Why not let each country roll out on its own?', a: 'You lose standardisation and the learning curve. Better: one central playbook and platform, with country champions executing waves.' },
      ],
    },
    {
      id: 'estimate-new-integration',
      title: 'Estimate: integrate a new BMS vendor across 60 stores',
      difficulty: 'medium',
      type: 'scenario',
      frequency: 'common',
      relatedTopic: 'estimation-techniques',
      question: `Product asks: "How long to integrate BMS vendor Y, which runs in 60 of our stores? We need a date for the steering committee next week." You have never seen this vendor's system. What do you answer and how do you build the estimate?`,
      hints: [
        'You cannot give a precise date yet — but you can give a range and a way to narrow it.',
        'Separate one-off vendor integration from per-site work.',
      ],
      solution: `**Idea:** give a wide range now with the main uncertainty named, propose a time-boxed spike, and commit to a firm estimate after it.

\`\`\`text
ANSWER NOW
"Based on previous vendors, 10 to 20 weeks for all 60 stores. The biggest unknown is
whether vendor Y exposes standard BACnet/IP or needs a proprietary API. A 2-week spike
on one store will narrow this to +-20%; I'll bring a firm plan to the following
steering committee."

BREAKDOWN
One-off (vendor):  protocol access + gateway driver/config     O 3  M 10  P 25 days
                   point-name rule pack + mapping templates    O 3  M 5   P 10 days
                   test on 1 store end to end                  O 3  M 5   P 8 days
Per site (x60):    pre-checks, install, map, validate          first 5: ~3 d, then ~1 d
Calendar drivers:  vendor response time, firewall changes per country,
                   install team capacity (e.g. 5 sites/week)
\`\`\`

**Why it works:** it gives leadership something usable now (a range and a decision point), shows the reasoning, and avoids committing to a number built on unknowns. Per-site work and calendar constraints (vendor, firewalls, install capacity) usually dominate the date, so they are named explicitly.`,
      followUps: [
        { q: 'The committee insists on a single date.', a: 'Give the date at a stated confidence (e.g. "80 % confident by end of Q3") and the conditions it depends on, and agree a checkpoint to confirm after the spike.' },
      ],
    },
    {
      id: 'conflicting-stakeholders',
      title: 'Energy team vs real-estate team want different things first',
      difficulty: 'medium',
      type: 'scenario',
      frequency: 'common',
      relatedTopic: 'explaining-tech-to-business',
      question: `The energy team wants 1-minute HVAC data from all stores for optimisation. The real-estate team wants occupancy sensors in 50 offices for a lease decision in 4 months. Your team can only do one well this quarter. How do you handle it? (Answer as a STAR-style story or as a plan.)`,
      hints: [
        'You are not the one who should pick the winner alone — but you can make the decision easy.',
        'What criteria would a sponsor use? Value, deadline, risk, dependencies.',
        'Is there a smaller version of one that unblocks it?',
      ],
      solution: `**Idea:** make the trade-off explicit with shared criteria, look for a smaller scope that serves the hard deadline, and let the sponsor decide.

\`\`\`text
1. Understand each need: what decision does it support, by when, what value?
   - Real estate: lease decision in 4 months -> hard deadline, high value (rent).
   - Energy: optimisation -> ongoing value, no hard date; 15-min data may be enough
     to start.
2. Put both on one page: value, deadline, effort, risk, dependencies.
3. Find smaller scopes:
   - Real estate: 20 representative offices instead of 50, 8 weeks of data is
     enough for a utilisation picture.
   - Energy: start with existing 15-min main/sub-meter data (already flowing),
     1-minute HVAC data in next quarter's pilot sites.
4. Take it to the sponsor with a recommendation; record the decision.
5. Communicate back to both teams together, with what each gets and when.
\`\`\`

As a behavioural answer, use STAR with your own example [fill in your own example of competing priorities]: focus on how you **clarified the underlying decisions**, **made the trade-off visible**, and **kept both stakeholders on board**.

**Why it works:** it moves the conversation from "whose project is more important" to "which decision is time-critical", often reveals that both can get a useful smaller version, and leaves prioritisation with the accountable sponsor.`,
      followUps: [
        { q: 'What if the sponsor is unavailable and teams escalate to you?', a: 'Make a reversible interim decision based on the hard deadline, document why, inform both teams and the sponsor, and revisit when the sponsor is available.' },
      ],
    },
    {
      id: 'pragmatic-vs-perfect-mapping',
      title: 'Hard-code the mapping for the pilot, or build it properly?',
      difficulty: 'medium',
      type: 'scenario',
      frequency: 'common',
      relatedTopic: 'long-term-vs-pragmatic',
      question: `The pilot must go live in 3 weeks. A colleague proposes hard-coding the 5 pilot sites' point names in the PySpark silver job ("we'll clean it up later"). Building a mapping table with SCD2 and a review UI would take 6 weeks. What do you propose?`,
      hints: [
        'Which part is a one-way door and which is a two-way door?',
        'Is there a middle option that takes days, not weeks?',
      ],
      solution: `**Idea:** keep the long-term **contract** (a mapping table with stable IDs and validity dates) but use a cheap **editing tool** for now.

\`\`\`text
ONE-WAY DOOR (do properly now, ~2-3 days):
  - Mapping lives in a Delta table re_prod.silver.point_mapping (SCD2 columns)
  - Silver job joins to it; no point names in code
  - Stable point_id / asset_id aligned with Planon

TWO-WAY DOOR (shortcut, ~1 day):
  - Mappings edited as a CSV in Git; CI validates (known metrics/units, no
    duplicates, valid Planon IDs) and MERGEs into the table on merge to main
  - No UI yet

WRITTEN DOWN:
  - ADR with trigger: "build a mapping UI when onboarding > 2 sites/week"
\`\`\`

**Why it works:** hard-coding would make the silver job site-specific and every new site a code change — exactly what breaks at site 50 — and it loses history when a sensor moves. The table design costs only days, while the expensive part (a UI) is deferred safely. The pilot still ships in 3 weeks.`,
      followUps: [
        { q: 'Your colleague says the CSV + CI approach is over-engineering.', a: 'Show the cost: with hard-coding, each new site is a code deploy and a risk to all sites; with the table it is a reviewed data change. The extra effort is 2–3 days.' },
      ],
    },
    {
      id: 'design-energy-platform-400-sites',
      title: 'Full design round: energy monitoring for 400+ sites',
      difficulty: 'hard',
      type: 'design',
      frequency: 'very common',
      relatedTopic: 'design-energy-monitoring',
      question: `"Design a platform that collects electricity and gas data and HVAC operating data from 400+ stores in 20+ countries, shows energy KPIs to facility and energy managers, detects waste, and supports monthly CO2e reporting." 45 minutes. Cover requirements, scale, data model, ingestion, processing, serving, security, cost, monitoring and rollout.`,
      hints: [
        'Use the 8-step method; state assumptions out loud.',
        'Name the hard data problems: cumulative counters, units, time zones, late data, completeness, emission factor versions.',
        'Finish with pilot + bill reconciliation + waves.',
      ],
      solution: `**Idea:** method-driven answer; the interesting depth is in data correctness and operations, not in exotic tech.

\`\`\`text
1 REQUIREMENTS  Users: FM (my store, today), energy managers (compare, waste),
                ESG (monthly CO2e, audited). Latency: 15 min dashboards, 30 min
                waste alerts, monthly reports. Keep raw 2y, aggregates forever.
2 SCALE         400 sites x ~320 points x 1/min -> ~2.1k events/s, ~185M rows/day.
3 MODEL         Reference: site (tz, hours, area), meter (main/sub, system,
                cumulative?), point_mapping (SCD2), emission_factor (country, year,
                method, version). Facts: readings (long/narrow, UTC, quality).
                Gold: energy_15min, energy_daily, site_kpi_monthly, co2e_monthly.
4 INGEST        Modbus meters + BACnet BMS -> gateway (poll 1 min, buffer 7 d,
                certs, outbound TLS) -> IoT hub -> Kafka/Event Hubs (key=device).
                Utility/AMR feeds and Planon via batch (Auto Loader / API jobs).
5 PROCESS       Bronze: streaming, raw + offsets. Silver: parse, map, units,
                cumulative->interval with reset handling, dedupe, range checks,
                quarantine unmapped. Gold: 15-min/daily KPIs (local time),
                out-of-hours kWh, baseload, peak kW, kWh/m2, completeness,
                CO2e with factor version recorded. Daily recompute of last 7 days.
6 SERVE         Databricks SQL warehouse -> Power BI (Import for monthly, frequent
                refresh for 15-min); API + Redis for store app; waste rules ->
                outbox -> Planon work orders / notifications.
7 NON-FUNC      UC catalogs per env, row filters by country/site, private
                endpoints, secrets in vault, Terraform + Asset Bundles CI/CD,
                DQ expectations, freshness/completeness SLOs, cost: serverless
                or job compute, auto-stop warehouses, liquid clustering, retention.
8 ROLLOUT       Archetype survey -> 5-site pilot -> reconcile with bills (+-3%)
                -> waves 40 / 150 / rest with go/no-go gates.
\`\`\`

\`\`\`sql
-- Monthly CO2e with versioned factors (gold): which factor version was used is stored
SELECT d.site_id, date_trunc('MONTH', d.local_date) AS month, d.carrier,
       sum(d.kwh) AS kwh, f.factor_kg_per_kwh, f.version AS factor_version,
       sum(d.kwh) * f.factor_kg_per_kwh / 1000 AS t_co2e,
       avg(d.completeness) AS completeness
FROM re_prod.gold.energy_daily_by_carrier d
JOIN re_prod.silver.site s ON s.site_id = d.site_id
JOIN re_prod.silver.emission_factor f
  ON f.country = s.country AND f.carrier = d.carrier
 AND f.year = year(d.local_date) AND f.method = 'location' AND f.is_current
GROUP BY d.site_id, date_trunc('MONTH', d.local_date), d.carrier,
         f.factor_kg_per_kwh, f.version;
\`\`\`

**Why it works:** every number on a dashboard or report can be traced to meters (lineage), to the factor version used and to a completeness score — which is what "trustworthy data for business leaders" means. Throughput is moderate, so the design spends complexity on correctness, operations and rollout, where the real risk is.

**Trade-offs to volunteer:** 1-minute vs 15-minute storage cost; streaming gold vs scheduled micro-batch (cheaper); Power BI Import vs DirectQuery; building your own gateways vs a vendor IoT platform (speed vs lock-in).`,
      followUps: [
        { q: 'How do you prove savings from an energy project?', a: 'Measurement and verification: fit a baseline model on pre-project data (weather via degree days, opening hours), predict what consumption would have been, and compare with actual after the change.' },
        { q: 'A country\'s emission factor is updated for last year. What happens?', a: 'Insert a new factor version; recompute affected months into a new report version; keep the old one for audit; reports state which version they use.' },
        { q: 'How would you cut cost by 30 %?', a: 'Check where it goes: stop always-on clusters (use availableNow/serverless jobs), auto-stop SQL warehouses, avoid BI scans of silver, tune retention and compaction, reduce 1-minute data to where it is used.' },
      ],
    },
    {
      id: 'design-hvac-predictive-maintenance',
      title: 'Full design round: predictive maintenance for HVAC',
      difficulty: 'hard',
      type: 'design',
      frequency: 'common',
      relatedTopic: 'design-predictive-maintenance-hvac',
      question: `"We have about 3,000 AHUs and 600 chillers across our stores. Breakdowns cause comfort complaints and expensive emergency call-outs. Design a system that predicts failures early and gets technicians there in time." Cover data, labels, modelling approach, MLOps, integration with Planon and how you measure success.`,
      hints: [
        'Start with rules and anomaly detection; ML needs labels.',
        'Labels come from work orders — what is wrong with them?',
        'Success is measured in the business, not by AUC.',
      ],
      solution: `**Idea:** phased: rules → anomalies → supervised model; batch daily scoring; alerts through an outbox into Planon; feedback loop for labels and trust.

\`\`\`text
PHASE 0 (weeks)   Data: BMS points per asset (temps, setpoints, fan current/speed,
                  valve %, filter dP, compressor starts, alarms) mapped to Planon
                  asset IDs; Planon: asset age, model, PPM history, work orders.
PHASE 1 (value)   Expert rules with FM: "can't reach setpoint 3 h", "filter dP >
                  threshold 3 days", "compressor short-cycling". Measure hit rate.
PHASE 2           Unsupervised anomaly per asset vs its own history (rolling
                  z-score / isolation forest on daily features).
PHASE 3           Supervised: P(breakdown within 14 days) per asset-day.
                  Labels: BREAKDOWN work orders (clean free text with rules/LLM
                  classifier; validate sample with FM). Time-based split.
                  Imbalanced -> class weights; metric: precision@K per region,
                  recall of breakdowns; calibrated probabilities.
MLOPS             Features in gold (or a feature table in UC); MLflow tracking;
                  UC model registry with @champion/@challenger aliases; daily
                  batch scoring job; monitor feature drift, score distribution,
                  alert volume; retrain monthly or on drift; shadow-test challenger.
INTEGRATION       risk > threshold for 2 consecutive days -> outbox -> Planon WO
                  (priority by asset criticality), explanation text: top signals.
                  Technician closes with "fault confirmed / no fault found" ->
                  feedback labels.
SUCCESS           Fewer reactive/emergency WOs per 100 assets, fewer comfort hours
                  lost, technician acceptance (precision), cost per avoided failure.
                  Compare pilot region vs control region.
\`\`\`

**Why it works:** it delivers value before ML is possible, solves the label problem explicitly, chooses metrics that match rare events and limited technician capacity, and closes the loop with Planon so the model improves and the business can see impact. A control-region comparison avoids fooling yourself with seasonal effects.`,
      followUps: [
        { q: 'How do you avoid label leakage?', a: 'Only use features computed up to the prediction date; exclude anything caused by the failure response (technician visits, manual overrides after the WO); split by time.' },
        { q: 'One model or many?', a: 'Start per asset type (AHU vs chiller) — different physics and signals. Within a type, one model with asset metadata features usually beats thousands of per-asset models.' },
      ],
    },
    {
      id: 'design-occupancy-platform',
      title: 'Full design round: space utilisation for offices and co-worker areas',
      difficulty: 'hard',
      type: 'design',
      frequency: 'common',
      relatedTopic: 'design-occupancy-analytics',
      question: `"Design a system to measure utilisation of meeting rooms, desks and co-worker areas across 60 office buildings and the co-worker areas of 400 stores, to support space decisions and energy savings, in compliance with GDPR." Include sensors, edge, data model, KPIs, serving and privacy controls.`,
      hints: [
        'Privacy first: what is the minimum data needed for each use case?',
        'Planon is the master for spaces and capacities.',
        'Different users need different granularity and latency.',
      ],
      solution: `**Idea:** counts at the edge linked to Planon spaces; streaming for HVAC signals, batch for planning KPIs; privacy built in at every layer.

\`\`\`text
SENSORS     Rooms: presence/people-count sensors; floors: entrance counters;
            desks: presence sensors only where justified; CO2 as secondary.
            No cameras unless on-device counting with count-only output.
EDGE        Gateway aggregates to counts per space per 5 min; drops device-level
            data; clamps in/out drift; buffers offline.
MODEL       space (Planon: id, type, capacity, area, floor, building, site, tz)
            occupancy_5min (space_id, slot_start UTC, count, presence, quality)
            gold: space_util_hourly, space_util_daily, building_util_weekly
KPIs        occupancy rate, avg & p80 utilisation vs capacity, peak, no-show rate
            for booked rooms (if booking data joined), seat-hours per m2.
STREAM      zone occupied/unoccupied -> BMS/energy service within minutes
BATCH       hourly/daily gold; weekday x hour heatmaps; room-type comparison.
SERVE       Power BI for planners (building/floor/type level), API for workplace
            app (free rooms now, cached), utilisation feed back to Planon.
PRIVACY     DPIA + works council before deployment; purpose limitation documented;
            minimum aggregation (no desk-level in reports; teams >= 5);
            UC column masks for desk_id, row filters per country; retention:
            5-min data 90 days, aggregates long-term; no joins to HR or badge data.
\`\`\`

**Why it works:** each use case gets the minimum data it needs (planners need aggregates, HVAC needs a yes/no per zone), which keeps the privacy risk low and the system simpler. Linking to Planon spaces makes capacity and space type available for KPIs and feeds results back to where space decisions are made. Using p80 instead of averages avoids under-sizing space.`,
      followUps: [
        { q: 'How do you validate counter accuracy?', a: 'Manual counts or short video-free observation sessions during the pilot, compare with sensor counts, calibrate per sensor type, and monitor drift (counts not returning to zero at night).' },
        { q: 'How does this save energy?', a: 'Unoccupied zones get temperature setback and reduced ventilation; schedules adapt to real usage patterns; measure savings with a before/after baseline.' },
      ],
    },
    {
      id: 'onboarding-weeks-to-a-day',
      title: 'Onboarding a building takes 6 weeks. Get it to 1 day.',
      difficulty: 'hard',
      type: 'design',
      frequency: 'common',
      relatedTopic: 'design-onboard-building-in-a-day',
      question: `Today each new store takes ~6 weeks from "start" to "data on dashboards": network tickets, vendor emails, manual gateway config, an engineer mapping 2,000 BMS points by hand in a spreadsheet, and custom dashboard tweaks. Design the process and tooling to get the hands-on part to one day.`,
      hints: [
        'Separate lead time (waiting) from effort (working).',
        'What can be standardised once and reused for every site?',
        'How would you measure progress toward "1 day"?',
      ],
      solution: `**Idea:** pre-work removes waiting from the critical day; config-as-code + zero-touch gateways remove manual setup; auto-mapping + automated validation remove the spreadsheet; generic gold/dashboards remove custom work.

\`\`\`text
STANDARDISE ONCE
  - Pre-approved gateway network profile (outbound TLS only) per country
  - Gateway image + zero-touch provisioning (cert created by pipeline)
  - Vendor rule packs for point mapping; Modbus register profiles per meter model
  - Site-agnostic gold tables and dashboards (filter by site_id)

PRE-WORK (T-8 to T-1 weeks, tracked on a per-site checklist)
  - Site record from Planon; site.yaml in Git -> CI validation
  - Standard network change raised; gateway shipped pre-registered
  - Points list from vendor or remote discovery

DAY 1 (hands-on)
  - Install + power gateway -> config pulled -> BACnet/Modbus discovery
  - Auto-mapping job: high confidence auto-approved, rest reviewed in a small UI
  - Automated validation: expected points reporting, ranges, sub-meters ~ main
  - FM sign-off on generic dashboard -> site.is_live = true

MEASURE
  - Effort hours/site, lead time/site, % points auto-mapped, defects in hypercare
\`\`\`

**Why it works:** the 6 weeks are mostly queues; moving them earlier and in parallel shortens the critical path to the install day. The spreadsheet mapping is the biggest effort, and rules + learned suggestions reduce human work to the uncertain points. Generic dashboards mean no per-site development. Tracking % auto-mapped and effort per site shows whether you are actually converging on one day.`,
      followUps: [
        { q: 'What if a site has an unknown BMS vendor?', a: 'It falls back to the slower path (vendor engagement, manual mapping), and the result becomes a new rule pack so the next site with that vendor is fast.' },
        { q: 'How do you keep onboarding idempotent?', a: 'All steps are driven by site.yaml and MERGE-based writes; re-running onboarding updates rather than duplicates resources and mappings.' },
      ],
    },
  ],
};
