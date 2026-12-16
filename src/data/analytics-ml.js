// Analytics, ML & AI for buildings — KPIs, gold/semantic layers, BI, serving, ML fundamentals,
// forecasting, anomaly detection, predictive maintenance, MLflow/MLOps, energy optimisation,
// ESG pipelines, LLMs/agents over building data and responsible AI.

export default {
  id: 'analytics-ml',
  title: 'Analytics, ML & AI for Buildings',
  icon: '📈',
  section: 'ikea',
  description: 'From zero: building KPIs (energy, occupancy, comfort, maintenance, CO2e), gold layers and Power BI, serving data to apps, ML fundamentals, forecasting, anomaly detection, predictive maintenance, MLflow and MLOps, energy optimisation, ESG pipelines, LLMs and agents over building data, and responsible AI.',
  definitionTitle: 'What is analytics and ML for buildings?',
  definition: `**Analytics** means turning clean data into numbers people use to decide: KPIs (Key Performance Indicators) like "kWh per m² per year" or "meeting room utilisation", shown in dashboards (Power BI, Looker, Tableau) or apps.

**Machine learning (ML)** means letting a program learn patterns from historical data instead of writing every rule by hand — for example forecasting tomorrow's energy use, spotting a sensor behaving strangely, or predicting that a fan will fail within two weeks. **MLOps** is the engineering around it: tracking experiments (MLflow), versioning models, deploying them and watching them drift.

**AI / LLMs** (Large Language Models) add a natural-language layer: "Which stores used the most energy last weekend?" answered by an assistant that writes SQL or calls tools over the lakehouse, or searches maintenance manuals.

In this role, the platform engineer **enables** these: building the gold tables, features, pipelines and serving paths that analysts and data scientists use.

**One-line answer:** "It's turning governed building data into KPIs, dashboards and ML — forecasting, anomaly detection, predictive maintenance — and running those models reliably with MLflow and good data practices."`,
  topics: [
    {
      id: 'building-kpis-energy',
      title: 'Energy KPIs: kWh, Energy Intensity, Baseload and Peak Demand',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'kWh total, kWh/m² (energy intensity), baseload (minimum always-on load), peak demand (max kW) and out-of-hours share.',
      what: `A **KPI** is a number that tells you whether things are going well. For building energy, the core ones are:

- **Total consumption (kWh)** — energy used in a day, month or year.
- **Energy intensity / EUI (Energy Use Intensity)** — kWh per m² per year. Lets you compare a big store with a small one. Like "fuel per 100 km" for cars.
- **Baseload** — the minimum power the building draws when "nothing" is happening (e.g. at 3 a.m.): fridges, servers, emergency lights, HVAC left on by mistake. High baseload = waste that runs 24/7.
- **Peak demand (kW)** — the highest power used in any 15-minute interval in a period. Grid operators often charge extra for high peaks.
- **Out-of-hours share** — energy used when the store is closed, divided by total.
- **Load factor** — average kW ÷ peak kW. Low load factor = spiky usage.

**kW vs kWh:** kW is the rate right now (speed); kWh is the amount over time (distance).

#### Deeper version
- **Normalisation** makes comparisons fair: per m², per opening hour, per visitor, and **weather-normalised** (using degree days) so a cold winter does not look like waste.
- **Baseload estimation**: a robust method is a low percentile (e.g. 5th–10th) of night-time 15-minute kW, not the absolute minimum (one bad reading would distort it).
- **Peak demand**: for 15-minute interval data, kW = kWh in the interval × 4.
- **Sub-metering KPIs**: HVAC share, lighting share, refrigeration share — tell you where to act.
- **Data quality is part of the KPI**: always publish completeness next to the number; a KPI built on 70 % of data is misleading.
- **Benchmarking**: compare sites within the same archetype (store format, climate zone), not across everything.`,
      why: `Energy is the first use case named in the job ad. These KPIs are what energy managers ask for, and they drive which stores to fix first. An engineer who knows how they are calculated builds the right gold tables and spots wrong numbers immediately.`,
      analogy: `Think of a car: total kWh is the total fuel used, kWh/m² is fuel per 100 km (fair comparison between cars), baseload is the fuel burned while idling at red lights, and peak demand is how hard you floored the accelerator.`,
      code: [
        {
          title: 'Compute energy KPIs from one day of 15-minute data (plain Python)',
          lang: 'python',
          code: `import random
random.seed(1)

AREA_M2 = 12_000
OPEN, CLOSE = 10, 22            # local opening hours

# 96 fifteen-minute kWh values for one day (synthetic: ~40 kWh at night, ~150 open)
kwh = []
for slot in range(96):
    hour = slot // 4
    base = 150 if OPEN <= hour < CLOSE else 40
    kwh.append(base + random.uniform(-10, 10))

kw = [v * 4 for v in kwh]                        # 15-min kWh -> average kW
night_kw = sorted(kw[0:24])                     # 00:00-06:00
baseload_kw = night_kw[int(0.1 * len(night_kw))]  # 10th percentile, robust
total = sum(kwh)
out_of_hours = sum(v for i, v in enumerate(kwh) if not (OPEN <= i // 4 < CLOSE))

print(f"Total:            {total:,.0f} kWh")
print(f"Intensity:        {total / AREA_M2 * 1000:.1f} Wh/m2 (today)")
print(f"Baseload:         {baseload_kw:.0f} kW")
print(f"Peak demand:      {max(kw):.0f} kW")
print(f"Load factor:      {(sum(kw) / len(kw)) / max(kw):.2f}")
print(f"Out-of-hours:     {out_of_hours / total:.0%}")`,
        },
      ],
      output: `\`\`\`text
Total:            9,212 kWh
Intensity:        767.7 Wh/m2 (today)
Baseload:         128 kW
Peak demand:      638 kW
Load factor:      0.60
Out-of-hours:     19%
\`\`\`

(Exact digits depend on the random seed.) A baseload of ~130 kW running all night is about 1,500 kWh every closed period — the first place an energy manager looks. Annual EUI would sum a year of data and divide by area (kWh/m²/year). Peak demand uses kWh × 4 because each value covers 15 minutes.`,
      questions: [
        { q: 'What is energy use intensity (EUI)?', a: 'Energy consumption per floor area per year (kWh/m²/year). It lets you compare buildings of different sizes.' },
        { q: 'What is baseload and why does it matter?', a: 'The minimum constant load when the building is idle. Waste in baseload runs 24/7, so small reductions add up to large savings.' },
        { q: 'How do you get kW from 15-minute kWh data?', a: 'Multiply by 4 (kWh per quarter hour × 4 = average kW over that quarter hour).' },
        { q: 'Why weather-normalise energy KPIs?', a: 'Heating and cooling depend on outdoor temperature; without normalisation a cold month looks like a performance drop.' },
      ],
      spoken: `"The core energy KPIs are total kWh, intensity in kWh per square metre per year so you can compare buildings of different sizes, baseload — the always-on load at night, often found with a low percentile of night-time kW — peak demand in kW, and the out-of-hours share. I'd always weather-normalise for comparisons, benchmark within similar store types, and publish completeness next to every KPI so nobody decides on partial data."`,
      mistakes: [
        'Confusing kW and kWh, or summing kW values as if they were energy.',
        'Using the absolute minimum as baseload — one faulty reading breaks it. Use a low percentile.',
        'Comparing raw kWh across stores of different sizes or climates.',
        'Follow-up trap: "Is lower EUI always better?" Not if comfort or operations suffer; pair energy KPIs with comfort compliance.',
      ],
      takeaway: 'Total kWh, kWh/m², baseload, peak kW and out-of-hours share — normalised and with completeness shown.',
    },
    {
      id: 'building-kpis-occupancy-comfort-maintenance',
      title: 'Occupancy, Comfort and Maintenance KPIs (incl. MTBF/MTTR)',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Occupancy rate, utilisation, comfort compliance, and maintenance KPIs like MTBF, MTTR, reactive vs planned ratio.',
      what: `Beyond energy, buildings are measured on how well space is used, how comfortable people are, and how well equipment is maintained.

**Space**
- **Occupancy rate** — share of time a space is used at all.
- **Utilisation** — count ÷ capacity (how full it is).
- **Peak / p80 utilisation** — for planning (size for busy days, not averages).

**Comfort**
- **Comfort compliance** — share of occupied hours a zone stays inside a comfort band (e.g. 20–24 °C, CO2 < 1,000 ppm). Also "degree-hours outside band".

**Maintenance**
- **MTBF (Mean Time Between Failures)** — average running time between breakdowns. Higher = more reliable.
- **MTTR (Mean Time To Repair)** — average time from failure to fixed. Lower = faster recovery.
- **Availability** ≈ MTBF ÷ (MTBF + MTTR).
- **Reactive vs planned ratio** — share of work orders that are breakdowns vs planned maintenance. Mature sites have more planned work.
- **SLA compliance** — share of work orders closed within the agreed time.

#### Deeper version
- Comfort KPIs should be measured only in **occupied hours** (no one cares about 16 °C at 3 a.m.) and paired with energy — saving energy by making people cold is not a win.
- MTBF/MTTR need clean **failure definitions** from work orders (type = breakdown) and consistent timestamps (reported, started, finished). Data in IWMS is often messy: duplicates, missing close dates.
- **Mean vs median**: a few very long repairs distort MTTR; report the median and p90 too.
- These KPIs become **labels and targets** for ML: failures for predictive maintenance, comfort violations for control optimisation.`,
      why: `Energy is only one side of building performance. Interviewers expect you to know the vocabulary of facility management, and these KPIs define the gold tables you will build from Planon work orders and sensor data.`,
      analogy: `For a car: MTBF is how many km you drive between breakdowns, MTTR is how many days it sits in the garage each time, and comfort compliance is how often the air-conditioning kept the cabin pleasant while someone was actually in the car.`,
      code: [
        {
          title: 'MTBF, MTTR, availability and comfort compliance (plain Python)',
          lang: 'python',
          code: `from datetime import datetime as dt

# Breakdown work orders for one AHU over a year (failure time, repaired time)
failures = [
    (dt(2026, 2, 3, 9), dt(2026, 2, 3, 17)),
    (dt(2026, 6, 20, 14), dt(2026, 6, 22, 10)),
    (dt(2026, 10, 8, 8), dt(2026, 10, 8, 12)),
]
period_hours = 365 * 24
repair_hours = [(end - start).total_seconds() / 3600 for start, end in failures]
uptime = period_hours - sum(repair_hours)

mtbf = uptime / len(failures)
mttr = sum(repair_hours) / len(failures)
print(f"MTBF: {mtbf:,.0f} h   MTTR: {mttr:.1f} h   availability: {mtbf / (mtbf + mttr):.3%}")

# Comfort: hourly zone temps during occupied hours, band 20-24 C
temps = [19.5, 20.4, 21.0, 22.3, 23.1, 24.6, 25.2, 23.9, 22.0, 21.5]
in_band = sum(1 for t in temps if 20 <= t <= 24)
print(f"Comfort compliance: {in_band / len(temps):.0%}")`,
        },
      ],
      output: `\`\`\`text
MTBF: 2,906 h   MTTR: 17.3 h   availability: 99.408%
Comfort compliance: 70%
\`\`\`

The AHU fails about every 2,900 running hours and takes ~17 hours on average to fix — but that average is dominated by one 44-hour repair, which is why you also show the median. The zone stayed in the comfort band 7 of 10 occupied hours; the 3 misses (one cold, two hot) are what a facility manager would investigate.`,
      questions: [
        { q: 'What are MTBF and MTTR?', a: 'MTBF: average operating time between failures (reliability). MTTR: average time to repair after a failure (maintainability). Availability ≈ MTBF/(MTBF+MTTR).' },
        { q: 'How do you measure comfort?', a: 'Share of occupied hours inside a defined band for temperature (and CO2/humidity), or degree-hours outside the band.' },
        { q: 'Why look at reactive vs planned work orders?', a: 'A high share of reactive (breakdown) work means poor maintenance maturity; predictive maintenance aims to shift work from reactive to planned.' },
      ],
      spoken: `"For space I use occupancy rate, utilisation against capacity and a high percentile for planning. For comfort, the share of occupied hours inside the agreed temperature and CO2 band. For maintenance, MTBF for reliability, MTTR for how fast we repair, availability from both, and the ratio of reactive to planned work orders. These come from sensor data plus Planon work orders, so clean failure definitions and timestamps matter, and I'd show medians alongside means because a few long repairs skew MTTR."`,
      mistakes: [
        'Measuring comfort 24/7 instead of only in occupied hours.',
        'Computing MTBF from calendar time including downtime without saying so — be explicit about the definition.',
        'Trusting work order data blindly; duplicates and missing close dates are common.',
        'Follow-up trap: "Energy went down 10 % — success?" Check comfort compliance didn\'t drop at the same time.',
      ],
      takeaway: 'Pair energy with space (utilisation), comfort (in-band hours) and maintenance (MTBF, MTTR, reactive ratio).',
    },
    {
      id: 'carbon-emissions-scopes',
      title: 'CO2e Emissions and Scope 1/2/3 Basics',
      level: 'basic',
      priority: 'good',
      frequency: 'common',
      summary: 'Activity data × emission factor = CO2e; scope 1 direct, scope 2 purchased energy, scope 3 value chain; factors are versioned data.',
      what: `**Greenhouse gases** (CO2, methane, refrigerants…) are reported as **CO2e (CO2-equivalent)** — each gas converted to the CO2 amount with the same warming effect.

The basic formula: **emissions = activity data × emission factor**
- **Activity data**: kWh of electricity, kWh or m³ of gas, kg of refrigerant leaked.
- **Emission factor**: kg CO2e per unit (e.g. per kWh), published by governments/agencies per country and year.

The **GHG Protocol** (the common standard) splits emissions into **scopes**:
- **Scope 1** — direct: fuel burned on site (gas boilers, generators), company vehicles, **refrigerant leaks** (important for stores with food refrigeration and heat pumps).
- **Scope 2** — indirect from purchased electricity, heat, steam and cooling.
- **Scope 3** — all other value-chain emissions (purchased goods, transport, use of sold products, employee commuting…). Usually the biggest share for a retailer.

#### Deeper version
- **Scope 2 dual reporting**: **location-based** (grid-average factor for where you are) and **market-based** (reflects contracts like renewable electricity certificates or power purchase agreements; uses supplier-specific or residual-mix factors).
- **Refrigerants**: leaked kg × the gas's GWP (Global Warming Potential) — some refrigerants have GWP in the thousands, so small leaks matter. Data comes from maintenance logs (top-ups).
- **Data engineering view**: factors are **reference data with versions and validity periods**; every result row stores which factor version was used; recalculations create new report versions rather than overwriting.
- **Estimates**: missing meter data is estimated and flagged; reports show the share of estimated activity data.`,
      why: `Building energy data feeds scope 1 and 2 reporting directly. ESG/sustainability reporting is a nice-to-have in the ad, and engineers who understand how emissions are calculated design pipelines that auditors can trust.`,
      analogy: `It is like converting foreign currencies into euros: the activity data is the amount in each currency, the emission factor is the exchange rate (which changes by country and year), and CO2e is the total in one common currency. An auditor will ask which exchange rate you used on which date.`,
      code: [
        {
          title: 'Emissions with versioned factors and refrigerant leaks (plain Python)',
          lang: 'python',
          code: `# Versioned emission factors (illustrative values, not official)
factors = [
    {"country": "SE", "carrier": "electricity", "year": 2026, "version": 1, "kg_per_unit": 0.040},
    {"country": "SE", "carrier": "electricity", "year": 2026, "version": 2, "kg_per_unit": 0.038},
    {"country": "SE", "carrier": "gas",         "year": 2026, "version": 1, "kg_per_unit": 0.183},
]
GWP = {"R404A": 3922, "R744": 1}           # refrigerant GWP (R744 = CO2)

def latest(country, carrier, year):
    rows = [f for f in factors if (f["country"], f["carrier"], f["year"]) == (country, carrier, year)]
    return max(rows, key=lambda f: f["version"])

activity = {"electricity": 900_000, "gas": 200_000}   # kWh in one year, one store
leaks_kg = {"R404A": 3.0}

for carrier, amount in activity.items():
    f = latest("SE", carrier, 2026)
    scope = 1 if carrier == "gas" else 2
    print(f"scope {scope} {carrier:<11} {amount * f['kg_per_unit'] / 1000:6.1f} t CO2e (factor v{f['version']})")

for gas, kg in leaks_kg.items():
    print(f"scope 1 refrigerant {gas}: {kg * GWP[gas] / 1000:6.1f} t CO2e")`,
        },
      ],
      output: `\`\`\`text
scope 2 electricity   34.2 t CO2e (factor v2)
scope 1 gas           36.6 t CO2e (factor v1)
scope 1 refrigerant R404A:   11.8 t CO2e
\`\`\`

Notice that **3 kg of leaked refrigerant** creates about a third as much CO2e as 900 MWh of (low-carbon) electricity — refrigerant data matters for stores. Each line records the factor version, so a later factor update can be traced and the report re-run as a new version.`,
      questions: [
        { q: 'How are emissions calculated?', a: 'Activity data (kWh, litres, kg) × emission factor (kg CO2e per unit), summed per scope.' },
        { q: 'Location-based vs market-based scope 2?', a: 'Location-based uses the average grid factor where you consume; market-based reflects the electricity you contractually bought (e.g. renewable certificates, PPAs), with residual-mix factors otherwise.' },
        { q: 'Why are refrigerants important for retail buildings?', a: 'Many refrigerants have very high GWP; small leaks from food refrigeration or HVAC can be a large share of scope 1.' },
      ],
      spoken: `"Emissions are activity data times an emission factor, expressed as CO2-equivalent. Scope 1 is direct — gas burned on site and refrigerant leaks, which matter a lot in stores. Scope 2 is purchased electricity and heat, reported both location-based and market-based. Scope 3 is the rest of the value chain. From an engineering view, emission factors are versioned reference data, every result stores the factor version used, and estimates for missing data are flagged so the numbers are auditable."`,
      mistakes: [
        'Hard-coding factors in code instead of versioned reference tables.',
        'Overwriting last year\'s numbers when a factor changes, losing the audit trail.',
        'Forgetting refrigerants in scope 1.',
        'Follow-up trap: "Can renewable contracts make scope 2 zero?" Market-based scope 2 can approach zero; location-based will not. Report both.',
      ],
      takeaway: 'Activity × versioned factor = CO2e; know scopes 1/2/3, dual scope 2, and keep it auditable.',
    },
    {
      id: 'ml-fundamentals',
      title: 'ML Fundamentals for a Non-ML Engineer',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Supervised (features → label) vs unsupervised (find structure), regression vs classification, training vs inference.',
      what: `**Machine learning** = instead of writing rules, you show a program many examples and it learns a function that maps inputs to outputs.

Key words:
- **Feature** — an input column (outdoor temperature, hour of day, weekday).
- **Label / target** — the answer you want to predict (energy kWh tomorrow, "will fail within 14 days").
- **Model** — the learned function.
- **Training** — fitting the model on historical examples. **Inference / scoring** — using it on new data.

Types:
- **Supervised learning** — you have labels.
  - **Regression**: predict a number (kWh next hour).
  - **Classification**: predict a category (fail / not fail).
- **Unsupervised learning** — no labels; find structure.
  - **Clustering**: group similar stores by load profile.
  - **Anomaly detection**: find unusual readings.
- **Time-series forecasting** — supervised regression where time order matters.

#### Deeper version
- Common models: **linear/logistic regression** (simple, explainable baselines), **decision trees**, **random forests** and **gradient-boosted trees** (XGBoost/LightGBM — usually best on tabular data), **isolation forest** (anomalies), neural networks (rarely needed for tabular building data).
- **The data matters more than the algorithm**: good features (lags, rolling averages, weather, calendar) beat fancy models.
- **Baselines first**: "same as last week" or "average for this hour and weekday" — if ML can't beat it, don't ship ML.
- The **bias–variance trade-off**: too simple → underfits (misses patterns); too complex → overfits (memorises noise).
- **Batch vs online inference**: score a table daily (cheap, typical for buildings) vs an API per request (needed for interactive use).`,
      why: `The ad asks you to "enable" ML use cases and mentions MLflow. You need the vocabulary to design feature tables, talk to data scientists, choose metrics, and avoid classic mistakes like training on the future. You do not need to derive algorithms.`,
      analogy: `Teaching a new technician: you could write a 500-page rulebook (traditional programming), or show them 1,000 past cases of "these readings → this fault" until they recognise patterns (supervised learning). Asking them to sort 1,000 unexplained readings into groups that look alike is unsupervised learning.`,
      code: [
        {
          title: 'Supervised regression: energy from temperature (scikit-learn, illustrative)',
          lang: 'python',
          code: `# Needs: pip install scikit-learn  (illustrative; run in a venv or on Databricks)
from sklearn.linear_model import LinearRegression

# Features: [outdoor_temp_c, is_open]   Label: kWh in that hour
X = [[-5, 1], [0, 1], [5, 1], [10, 1], [-5, 0], [0, 0], [5, 0], [10, 0]]
y = [620, 560, 500, 440, 260, 230, 200, 170]

model = LinearRegression().fit(X, y)           # training
print("coef:", [round(c, 1) for c in model.coef_], "intercept:", round(model.intercept_, 1))
print("pred, 2 C, open:", round(model.predict([[2, 1]])[0]))   # inference`,
        },
      ],
      output: `\`\`\`text
coef: [-9.0, 317.5] intercept: 207.5
pred, 2 C, open: 507
\`\`\`

The model learned: every +1 °C outdoors lowers hourly kWh by about 9 (less heating), and being open adds about 318 kWh. For 2 °C and open it predicts ~507 kWh. That is the whole idea of supervised learning: features in, label out, learned from examples. Real models use many more features and rows.`,
      questions: [
        { q: 'Supervised vs unsupervised learning?', a: 'Supervised learns from labelled examples to predict a target (regression/classification). Unsupervised finds structure without labels (clustering, anomaly detection).' },
        { q: 'Regression vs classification?', a: 'Regression predicts a number (kWh); classification predicts a category (fault/no fault).' },
        { q: 'Which ML use case would you start with for buildings?', a: 'Energy forecasting or anomaly detection — data is plentiful, labels are free (actual kWh) or not needed, and value is clear.' },
        { q: 'Why start with a baseline?', a: 'To know if ML adds value. A seasonal naive baseline (same hour last week) is often surprisingly strong.' },
      ],
      spoken: `"Supervised learning learns from labelled examples — features like outdoor temperature and opening hours, and a label like hourly kWh — to predict that label for new data. That's regression for numbers and classification for categories like 'will fail in two weeks'. Unsupervised learning has no labels and finds structure, like clustering stores by load profile or detecting anomalies. In practice I'd always start with a simple baseline, invest in features, and use gradient-boosted trees for tabular building data before anything fancier."`,
      mistakes: [
        'Jumping to deep learning for small tabular problems.',
        'No baseline, so nobody knows if the model is actually useful.',
        'Using features that are not available at prediction time (leakage).',
        'Follow-up trap: "Is anomaly detection supervised?" Usually unsupervised (no labels of what is abnormal), sometimes semi-supervised.',
      ],
      takeaway: 'Features → label = supervised; no labels = unsupervised; always beat a simple baseline first.',
    },
    {
      id: 'train-test-overfitting',
      title: 'Train/Test Split, Overfitting and Time-Based Validation',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Evaluate on data the model never saw; for time series split by time, never randomly; overfitting = memorising noise.',
      what: `To know if a model works, test it on data it **did not train on**.
- **Training set** — the model learns from it.
- **Validation set** — used to tune settings (hyperparameters) and pick a model.
- **Test set** — touched once at the end to report honest performance.

**Overfitting** — the model memorises the training data (including noise) and performs badly on new data. Signs: great training score, poor test score.
**Underfitting** — too simple, bad on both.

**For time series, split by time**: train on January–September, test on October–December. A **random** split leaks the future: the model sees Tuesday 10:00 and Tuesday 10:30 and "predicts" Tuesday 10:15 trivially.

#### Deeper version
- **Walk-forward (rolling-origin) validation**: train up to month k, test month k+1, move forward, repeat — mirrors real deployment. scikit-learn's \`TimeSeriesSplit\` does a simple version.
- **Group leakage**: for many sites, decide whether you test on future time, unseen sites, or both. A model for "new stores" must be tested on stores it never saw (group split by site_id).
- **Leakage sources**: features computed with future data (centered rolling windows, full-dataset scaling, label-derived columns), duplicates across splits.
- **Fighting overfitting**: more data, simpler models, regularisation, fewer/better features, early stopping, cross-validation.
- **Hyperparameter tuning** on validation only; the test set is your "exam" — if you peek repeatedly, it stops being honest.`,
      why: `Most failed ML projects look great in a notebook and fail in production because of leakage or random splits on time series. Interviewers love this question because it separates people who have run ML for real from people who followed a tutorial.`,
      analogy: `A student who memorises last year's exam answers scores 100 % on that exam (training set) but fails the new exam (test set). That is overfitting. And if you let them see tomorrow's newspaper before "predicting" tomorrow's headline, of course they are right — that is leakage.`,
      code: [
        {
          title: 'Random split vs time split on a time series (plain Python)',
          lang: 'python',
          code: `import random
random.seed(0)

# Hourly kWh with a slow upward drift + daily pattern (synthetic)
series = [100 + t * 0.05 + 30 * (8 <= t % 24 < 20) + random.gauss(0, 3) for t in range(24 * 60)]

def nearest_neighbour_mae(train_idx, test_idx):
    """'Model': predict a test hour using the closest training hour in time."""
    train_sorted = sorted(train_idx)
    errs = []
    for i in test_idx:
        j = min(train_sorted, key=lambda k: abs(k - i))
        errs.append(abs(series[i] - series[j]))
    return sum(errs) / len(errs)

idx = list(range(len(series)))
rnd = idx[:]; random.shuffle(rnd)
cut = int(0.8 * len(idx))

print(f"random split MAE: {nearest_neighbour_mae(rnd[:cut], rnd[cut:]):.1f}  (looks great, leaks future)")
print(f"time split MAE:   {nearest_neighbour_mae(idx[:cut], idx[cut:]):.1f}  (honest)")`,
        },
        {
          title: 'Walk-forward splits with scikit-learn (illustrative)',
          lang: 'python',
          code: `from sklearn.model_selection import TimeSeriesSplit

hours = list(range(12))
for fold, (train, test) in enumerate(TimeSeriesSplit(n_splits=3).split(hours)):
    print(f"fold {fold}: train {train.min()}-{train.max()}  test {test.min()}-{test.max()}")`,
        },
      ],
      output: `The first script prints something like:

\`\`\`text
random split MAE: 4.3  (looks great, leaks future)
time split MAE:   34.0  (honest)
\`\`\`

With a random split, each test hour has a neighbour one hour away in the training data, so even a silly "copy the nearest hour" model looks excellent. With a time split, the model must predict the future it never saw, and the true difficulty shows.

The second prints growing training windows, each followed by the next block as test:

\`\`\`text
fold 0: train 0-2  test 3-5
fold 1: train 0-5  test 6-8
fold 2: train 0-8  test 9-11
\`\`\``,
      questions: [
        { q: 'What is overfitting and how do you detect it?', a: 'The model memorises training noise; training error is low but validation/test error is much higher. Detect by comparing them; fix with simpler models, regularisation, more data, better features.' },
        { q: 'Why not split time series randomly?', a: 'It leaks future information: neighbouring timestamps are nearly identical, so test scores are unrealistically good. Split by time (walk-forward).' },
        { q: 'What is data leakage?', a: 'Training uses information that will not be available at prediction time — future data, label-derived features, or statistics computed on the whole dataset.' },
        { q: 'Validation vs test set?', a: 'Validation is for tuning and model selection; test is a final, untouched check of real performance.' },
      ],
      spoken: `"I always evaluate on data the model hasn't seen, and for time series I split by time — train on the past, test on the future, ideally with walk-forward validation that mimics production. Random splits leak the future because neighbouring readings are almost identical, so scores look amazing and then collapse in production. Overfitting shows up as a big gap between training and test error; I fix it with simpler models, regularisation and better features. And if the model must work for new stores, I also hold out whole sites."`,
      mistakes: [
        'Random split on time series.',
        'Scaling or computing rolling features over the full dataset before splitting.',
        'Tuning repeatedly on the test set until it looks good.',
        'Follow-up trap: "Your model is 98 % accurate in testing but useless in production. Why?" Likely leakage, a random split, or a different data distribution in production (drift).',
      ],
      takeaway: 'Test on unseen data, split time series by time, and treat suspiciously good scores as leakage until proven otherwise.',
    },
    {
      id: 'ml-metrics',
      title: 'ML Metrics: MAE, RMSE, MAPE, Precision, Recall, F1',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Regression: MAE/RMSE/MAPE. Classification: precision (alerts that were right), recall (failures caught), F1; never accuracy on rare events.',
      what: `**Regression metrics** (predicting numbers like kWh):
- **MAE (Mean Absolute Error)** — average size of the error, in the same unit (kWh). Easy to explain.
- **RMSE (Root Mean Squared Error)** — like MAE but punishes big errors more.
- **MAPE (Mean Absolute Percentage Error)** — error as a percentage; breaks when actual values are near zero.

**Classification metrics** (predicting yes/no like "fault"):
- **Confusion matrix**: TP (predicted fault, was fault), FP (false alarm), FN (missed fault), TN.
- **Precision** = TP / (TP + FP) — of the alerts we raised, how many were real? (technician trust)
- **Recall** = TP / (TP + FN) — of the real faults, how many did we catch? (safety/coverage)
- **F1** — harmonic mean of precision and recall.
- **Accuracy** = correct / all — **misleading for rare events**: if 1 % of asset-days fail, predicting "never" is 99 % accurate and useless.

#### Deeper version
- **Threshold choice**: models output a probability; you pick the threshold. Higher threshold → higher precision, lower recall. Choose with the business: "technicians can handle 5 alerts per region per week".
- **PR curve / PR-AUC** is more informative than ROC-AUC for imbalanced problems.
- **Precision@K**: of the top K riskiest assets, how many failed — matches limited technician capacity.
- **Forecasting** often uses **MAE relative to a baseline** ("30 % better than same-hour-last-week"), or **CV(RMSE)** and **NMBE** — the measurement & verification guideline ASHRAE Guideline 14 uses these for energy baseline models (often-quoted hourly thresholds are CV(RMSE) ≤ 30 % and NMBE within ±10 %; check the current guideline).
- **Business metrics** over model metrics: kWh saved, breakdowns avoided, false call-outs.`,
      why: `Choosing the wrong metric makes a bad model look good. For buildings, failures and anomalies are rare, so precision/recall thinking is essential, and energy forecasts must be compared to simple baselines.`,
      analogy: `A smoke alarm: precision is "when it beeps, is there really a fire?" (too many false beeps and people remove the battery). Recall is "when there is a fire, does it beep?" (missing one is dangerous). You tune the sensitivity to balance the two.`,
      code: [
        {
          title: 'Regression and classification metrics by hand (plain Python)',
          lang: 'python',
          code: `import math

# Energy forecast vs actual (kWh)
actual   = [500, 520, 480, 610, 450]
forecast = [510, 500, 470, 560, 455]
errors = [f - a for f, a in zip(forecast, actual)]
mae  = sum(abs(e) for e in errors) / len(errors)
rmse = math.sqrt(sum(e * e for e in errors) / len(errors))
mape = sum(abs(e) / a for e, a in zip(errors, actual)) / len(actual)
print(f"MAE {mae:.1f} kWh  RMSE {rmse:.1f} kWh  MAPE {mape:.1%}")

# Failure prediction: 1000 asset-days, 10 real failures
tp, fp, fn = 6, 9, 4
tn = 1000 - tp - fp - fn
precision = tp / (tp + fp)
recall = tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)
accuracy = (tp + tn) / 1000
print(f"precision {precision:.0%}  recall {recall:.0%}  F1 {f1:.2f}  accuracy {accuracy:.1%}")
print(f"'always no' model accuracy: {(1000 - 10) / 1000:.1%}  recall: 0%")`,
        },
      ],
      output: `\`\`\`text
MAE 17.0 kWh  RMSE 24.7 kWh  MAPE 3.2%
precision 40%  recall 60%  F1 0.48
'always no' model accuracy: 99.0%  recall: 0%
\`\`\`

RMSE > MAE because one big miss (610 vs 560) is punished more. In the failure model, 40 % of alerts were real and 60 % of failures were caught — the accuracy of 98.7 % hides all of that, and a model that never predicts failure scores 99 % accuracy while being useless.`,
      questions: [
        { q: 'MAE vs RMSE?', a: 'Both measure error size in the target unit; RMSE squares errors, so it punishes large misses more. Use RMSE when big errors are especially bad.' },
        { q: 'Precision vs recall?', a: 'Precision: share of predicted positives that are correct (false-alarm control). Recall: share of real positives found (missed-case control).' },
        { q: 'Why is accuracy bad for predictive maintenance?', a: 'Failures are rare; a model that always says "no failure" has very high accuracy but zero recall.' },
        { q: 'How do you choose a classification threshold?', a: 'With the business: based on alert capacity and the cost of false alarms vs missed failures, using the PR curve on validation data.' },
      ],
      spoken: `"For forecasts I use MAE because it's in kWh and easy to explain, RMSE when big misses matter more, and I always compare against a naive baseline. For rare events like equipment failures I never use accuracy — predicting 'never fails' is 99 percent accurate and useless. I look at precision, which is technician trust, and recall, which is how many failures we catch, and choose the threshold with facility managers based on how many alerts they can handle."`,
      mistakes: [
        'Reporting accuracy on imbalanced data.',
        'Using MAPE when actual values can be near zero (night-time sub-meters).',
        'Choosing the threshold as 0.5 by default without business input.',
        'Follow-up trap: "Precision went up after retraining but recall dropped — good?" Depends on the cost of missed failures vs false alarms; agree that trade-off before comparing models.',
      ],
      takeaway: 'MAE/RMSE vs a baseline for forecasts; precision/recall at an agreed threshold for rare events — never plain accuracy.',
    },
    {
      id: 'bi-tools-overview',
      title: 'BI Tools: Power BI, Looker and Tableau in Brief',
      level: 'basic',
      priority: 'good',
      frequency: 'common',
      summary: 'All three turn tables into dashboards; Power BI uses semantic models + DAX, Looker uses LookML in Git, Tableau focuses on visual exploration.',
      what: `**BI (Business Intelligence) tools** connect to data, define measures (like "total kWh") and let people build dashboards without writing code.

- **Power BI (Microsoft)** — very common in large enterprises using Microsoft 365/Azure. You build a **semantic model** (formerly called a "dataset"): tables, relationships and **measures** written in **DAX** (Data Analysis Expressions). Reports sit on the model. Publishing happens to the Power BI service (now part of Microsoft Fabric).
- **Looker (Google Cloud)** — defines the semantic layer in **LookML**, a code language stored in **Git**: dimensions, measures, joins. Always queries the database live (no import). Strong for governed, reusable metrics. (Not to be confused with "Looker Studio", the free reporting tool formerly called Data Studio.)
- **Tableau (Salesforce)** — strong visual exploration and drag-and-drop analytics; uses live connections or **extracts** (cached snapshots).

All three connect to **Databricks** via the Databricks SQL warehouse (ODBC/JDBC or native connectors).

#### Deeper version
- **Semantic layer** = one agreed definition of each metric ("energy intensity = kWh / area_m2 over a calendar year") so every report says the same thing. It can live in the BI tool (Power BI model, LookML) or upstream (gold views, Databricks metric views — a newer Unity Catalog feature; check current status).
- **Live vs cached**: live queries always show fresh data but depend on warehouse speed/cost; cached (Import/extracts) are fast but refresh on a schedule.
- **Governance**: certified datasets, row-level security, workspace/app distribution, lineage back to Unity Catalog.
- **Choosing**: usually the company has already chosen. The ad names all three as nice-to-haves; Power BI is a reasonable guess in a Microsoft-heavy enterprise, but don't assume — ask.`,
      why: `Dashboards are how most business users meet your platform. Knowing how BI tools consume gold tables helps you design tables at the right grain, avoid slow DirectQuery dashboards, and keep metric definitions consistent.`,
      analogy: `The gold tables are the ingredients, the semantic model is the recipe book (exact definitions of each dish), and the BI tool is the restaurant's menu and plates. If every chef had their own recipe for "energy intensity", customers would get a different dish at every table.`,
      code: [
        {
          title: 'The same metric defined in DAX and LookML',
          lang: 'text',
          code: `-- Power BI (DAX measure in the semantic model)
Energy Intensity (kWh/m2) =
DIVIDE ( SUM ( energy_daily[kwh] ), SUM ( site[area_m2] ) )

-- Looker (LookML, in Git)
measure: total_kwh {
  type: sum
  sql: \${TABLE}.kwh ;;
}
measure: energy_intensity {
  type: number
  sql: \${total_kwh} / NULLIF(\${site.total_area_m2}, 0) ;;
  value_format_name: decimal_1
}`,
        },
      ],
      output: `Both define **one reusable metric** that every report can use. DAX \`DIVIDE\` safely handles division by zero; LookML uses \`NULLIF\`. In LookML, \`\${TABLE}\` and \`\${total_kwh}\` are Looker's own references (not JavaScript). The real-world subtlety: area must be summed once per site, not once per daily row — getting the grain right is exactly the gold-layer design topic.`,
      questions: [
        { q: 'What is a semantic model in Power BI?', a: 'The modelled layer (tables, relationships, measures, security) that reports query — formerly called a dataset.' },
        { q: 'What is LookML?', a: 'Looker\'s modelling language for dimensions, measures and joins, stored in Git so metrics are versioned and reviewed like code.' },
        { q: 'How do BI tools connect to Databricks?', a: 'Through a Databricks SQL warehouse using native connectors or ODBC/JDBC, ideally with Unity Catalog permissions applied.' },
      ],
      spoken: `"All three tools turn modelled data into dashboards. Power BI uses a semantic model with measures in DAX and is very common in Microsoft-heavy enterprises. Looker defines metrics in LookML in Git and always queries live. Tableau is strong for visual exploration with live or extract connections. All connect to a Databricks SQL warehouse. The important part for me as a platform engineer is a single definition of each metric and gold tables at the right grain, so every dashboard agrees."`,
      mistakes: [
        'Each report defining its own version of a KPI.',
        'Pointing BI tools at raw or silver tables with billions of rows.',
        'Confusing Looker with Looker Studio.',
        'Follow-up trap: "Where should metric logic live — BI tool or lakehouse?" Shared, reusable logic in gold/semantic views upstream; presentation-specific logic in the BI tool.',
      ],
      takeaway: 'BI tools sit on gold tables via a SQL warehouse; define each metric once in a semantic layer.',
    },
  ],
  rapidFire: [
    { q: 'What is a KPI?', a: 'Key Performance Indicator — a number that shows whether a goal is being met.' },
  ],
};
