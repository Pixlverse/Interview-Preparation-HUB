// IoT & Smart Buildings — topics ordered basic -> intermediate -> advanced.
// Written for the IKEA/Ingka "System Engineer (Cloud, Data & IoT)" role.
// See CONTENT_GUIDE.md for the topic format.

export default {
  id: 'iot',
  title: 'IoT & Smart Buildings',
  icon: '🏢',
  section: 'ikea',
  description: 'IoT from zero, angled at smart buildings: sensors, BMS, HVAC, MQTT, BACnet, Modbus, OPC UA, gateways, edge, cloud IoT platforms, time-series data, Brick/Haystack, digital twins, Planon and security.',
  definitionTitle: 'What is IoT, and what is a smart building?',
  definition: `**IoT (Internet of Things)** means ordinary physical things — a thermostat, an electricity meter, a door counter, a fan — that have a small computer and a network connection, so they can **send data** (for example "the room is 23.4 °C") and sometimes **receive commands** (for example "set the fan to 60%").

A **smart building** is a building whose systems (heating, cooling, ventilation, lighting, energy meters, occupancy sensors) are connected and measured, so software can see what is happening and improve it: use less energy, keep people comfortable, fix equipment before it breaks, and know how the space is really used.

For a MERN developer: think of each device as a tiny client that keeps POSTing small JSON readings, a **broker** (MQTT) instead of an Express server in the middle, and a time-series store instead of a MongoDB collection of documents. Most of the hard work is not the web app — it is talking old building protocols (BACnet, Modbus), naming and modelling thousands of data points, and keeping data clean across hundreds of sites.

**One-line answer:** "IoT is connecting physical devices so they stream telemetry to software and accept commands; a smart building uses that data from its BMS, meters and sensors to cut energy, improve comfort, plan space and do predictive maintenance."`,
  topics: [
    {
      id: 'iot-fundamentals',
      title: 'IoT Fundamentals: Devices, Sensors, Actuators, Telemetry vs Commands',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'IoT = physical things with a small computer and a network: sensors send telemetry up, actuators receive commands down.',
      what: `**IoT (Internet of Things)** is the idea of putting a small computer and a network connection inside physical things, so software can **read** them and sometimes **control** them.

The basic words:
- **Device** — the physical thing with a chip and a network link (a thermostat, a meter, a people counter).
- **Sensor** — the part that **measures** something: temperature, humidity, CO2, power, motion.
- **Actuator** — the part that **does** something physical: opens a valve, turns on a light, changes fan speed.
- **Telemetry** — data flowing **up** from devices to the cloud, usually small, frequent readings ("22.8 °C at 10:15:00").
- **Command** (or control message) — a message flowing **down** from software to a device ("set setpoint to 21 °C").
- **Point** — in buildings, one single readable or writable value, like "AHU-1 supply air temperature". A building can have 10,000+ points.

So the two directions are: **device-to-cloud (D2C)** = telemetry and events; **cloud-to-device (C2D)** = commands and configuration.

#### Deeper version
Besides telemetry and commands there are two more message types an interviewer may expect:
- **Events / alarms** — something happened (filter dirty, door forced, value above limit). Rare but important; they must not be lost.
- **State / configuration** — the desired vs reported settings of a device (sample rate, firmware version). Cloud platforms model this as a **device twin** (Azure) or **device shadow** (AWS).

Devices are **constrained**: little memory, slow CPUs, sometimes battery powered, often on flaky networks. That is why IoT uses small binary-friendly protocols (MQTT, CoAP, LoRaWAN) instead of heavy HTTP calls for every reading. Telemetry is usually **high volume and loss-tolerant** (one missing temperature reading is fine); commands are **low volume and must be reliable and secure** (a wrong command can freeze a room or damage a chiller).

In a building, many "devices" are not new IoT gadgets at all but existing equipment (chillers, air handlers, meters) already wired to a **BMS** using older protocols like BACnet and Modbus. A big part of the job is reading data from those, not only from shiny new wireless sensors.`,
      why: `IoT turns the physical world into data you can query. Without it, you only know a building's energy use from the monthly bill and you learn a chiller broke when people complain. With it, you see consumption every 15 minutes, compare 400 stores, catch a stuck valve the same day, and automatically adjust heating to how many people are actually inside.`,
      analogy: `Think of your body. **Sensors** are your nerves (they feel heat and pain and send signals up). The **brain** is the cloud/analytics (it decides). **Actuators** are your muscles (they act on the decision). **Telemetry** is the constant stream of "I feel warm" signals; a **command** is "move your hand away from the stove".`,
      code: [
        {
          title: 'Telemetry vs command as plain Python dicts',
          lang: 'python',
          code: `import json
from datetime import datetime, timezone

# Telemetry: device -> cloud. Small, frequent, loss-tolerant.
telemetry = {
    "deviceId": "se-malmo-b1-f2-z07-env-01",
    "ts": datetime(2026, 3, 1, 10, 15, tzinfo=timezone.utc).isoformat(),
    "seq": 1042,                       # sequence number helps detect gaps/duplicates
    "metrics": {"temperature_c": 22.8, "humidity_pct": 41.0, "co2_ppm": 640},
}

# Command: cloud -> device. Rare, must be reliable, authorised and acknowledged.
command = {
    "commandId": "cmd-7f3a",           # unique id so the device can ignore duplicates
    "target": "se-malmo-b1-ahu-01",
    "action": "set_setpoint",
    "params": {"point": "zone_temp_sp", "value": 21.0, "unit": "degC"},
    "expiresAt": "2026-03-01T10:20:00+00:00",  # don't apply stale commands
}

print("UP  :", json.dumps(telemetry))
print("DOWN:", json.dumps(command))`,
        },
      ],
      output: `The script prints two JSON messages. The **telemetry** message goes up: it names the device, has a UTC timestamp, a sequence number, and several metric values with units in their names. The **command** goes down: it has its own id (so a device that receives it twice can ignore the duplicate), a target, an action, typed parameters with a unit, and an expiry time so a command delayed by a network problem is not applied an hour late.`,
      questions: [
        { q: 'What is the difference between a sensor and an actuator?', a: 'A sensor measures the world (temperature, power, motion) and produces data. An actuator changes the world (valve, damper, relay, light dimmer) based on a command.' },
        { q: 'What is the difference between telemetry and commands?', a: 'Telemetry is device-to-cloud data: frequent, small, usually loss-tolerant. Commands are cloud-to-device: rare, must be reliable, authorised, acknowledged and often time-limited.' },
        { q: 'Why not just use HTTP REST for every reading?', a: 'HTTP opens/uses a request-response per message with large headers, and the server cannot easily push to a device behind NAT. MQTT keeps one small persistent connection, has tiny headers, supports push both ways and delivery guarantees (QoS). HTTP is still fine for low-rate or batch uploads.' },
        { q: 'What is a "point" in building automation?', a: 'One single value in the building system, such as "Floor 2 zone 7 temperature" or "AHU-1 fan command". Points are the unit you read, write, name and tag.' },
      ],
      spoken: `"IoT is about putting a small computer and network on physical things so software can read and control them. Sensors measure — temperature, CO2, power — and send telemetry up to the cloud. Actuators act — valves, dampers, lights — when they get a command down. Telemetry is high volume and can tolerate a lost reading; commands are rare but must be reliable, authenticated and acknowledged. In buildings much of the 'IoT' is actually existing equipment on the BMS, so a lot of the work is reading points over BACnet or Modbus, not only new wireless sensors."`,
      mistakes: [
        'Treating commands like telemetry. A command needs an id, acknowledgement, authorisation and an expiry; fire-and-forget is not acceptable for "turn the chiller off".',
        'Forgetting units and timezones in payloads. "22.8" means nothing without °C and a UTC timestamp.',
        'Assuming all building data comes from new wireless sensors. Most comes from the BMS and meters over BACnet/Modbus.',
        'Follow-up trap: "Is a BMS an IoT system?" It is the older, on-site, closed version of the same idea. Modern projects connect the BMS to the cloud through a gateway rather than replace it.',
      ],
      takeaway: 'Sensors send telemetry up, actuators receive commands down — and commands deserve far more care than telemetry.',
    },
    {
      id: 'smart-buildings-why',
      title: 'Smart Buildings and Why IKEA Real Estate Cares',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Connected building data drives five outcomes: lower energy, right-sized space, comfort, predictive maintenance and ESG reporting.',
      what: `A **smart building** connects its technical systems (heating, ventilation, cooling, lighting, meters, sensors) and business systems (space, lease, maintenance) so the owner can **see** and **improve** how the building performs.

IKEA (through Ingka) owns and runs a large real-estate portfolio: big-box stores, shopping centres, distribution centres, offices. Every one of those uses energy, needs maintenance and has space that may be over- or under-used.

The five reasons real estate cares:
1. **Energy** — HVAC (heating, ventilation and air conditioning) and lighting are typically the largest energy users in commercial buildings. Better scheduling and control saves money and CO2.
2. **Occupancy / space** — how many people use which zones, desks and meeting rooms. Helps decide layouts, cleaning, and whether to keep or shrink space.
3. **Comfort and health** — temperature, humidity, CO2 and air quality affect customers and co-workers.
4. **Maintenance** — catch faults early (a stuck valve, a fan running at night) and create work orders automatically instead of waiting for complaints.
5. **ESG** (Environmental, Social, Governance) — sustainability reporting needs trustworthy, auditable energy and emissions data per site.

#### Deeper version
The value only appears when data from different worlds is **joined**: BMS points (how equipment behaves), meters (what it costs), occupancy (who is there), and the **IWMS** (Integrated Workplace Management System, e.g. Planon — which knows the floors, rooms, assets, leases and work orders). A temperature reading is useless until you know it belongs to "Store 445, Floor 1, Zone Restaurant, AHU-3".

Typical KPIs (key performance indicators) you will be asked about:
- **Energy Use Intensity (EUI)** = kWh per m² per year — compare sites of different sizes.
- **Base load** — energy used when the building is closed; high base load = equipment left running.
- **Occupancy rate / utilisation** = used time ÷ available time per space.
- **Comfort compliance** = % of occupied hours within the temperature/CO2 band.
- **Mean time to repair**, number of alarms per asset, reactive vs planned maintenance ratio.
- **Scope 2 emissions** (from purchased electricity) = kWh × grid emission factor.

The engineering challenge is **scale and heterogeneity**: hundreds of sites, different BMS vendors, different naming per site, partial sensor coverage, and data that must be consistent enough to compare sites fairly.`,
      why: `This is literally the job description: build the data foundation for insights on energy, occupancy, maintenance and building performance. If you can explain the business value in simple numbers (kWh saved, m² released, faults caught), you show you understand why the pipelines exist, not just how to build them.`,
      analogy: `A smart building is like a fitness watch for a building. The watch alone (sensors) only gives numbers. The value comes when it knows who you are, compares days, warns you when your heart rate is strange, and suggests what to change. Building data works the same way: readings plus context plus comparison plus action.`,
      code: [
        {
          title: 'Computing two building KPIs (runnable)',
          lang: 'python',
          code: `# Monthly energy (kWh) and floor area (m2) for three stores
sites = [
    {"site": "SE-445", "area_m2": 32000, "kwh_year": 4_160_000, "night_kw": [210, 205, 220]},
    {"site": "DE-112", "area_m2": 28000, "kwh_year": 4_900_000, "night_kw": [480, 470, 495]},
    {"site": "IN-801", "area_m2": 40000, "kwh_year": 6_400_000, "night_kw": [260, 250, 270]},
]

GRID_FACTOR = 0.25  # kg CO2e per kWh (illustrative; real factors differ per country/year)

for s in sites:
    eui = s["kwh_year"] / s["area_m2"]                 # Energy Use Intensity
    base = sum(s["night_kw"]) / len(s["night_kw"])     # base load when closed
    co2_t = s["kwh_year"] * GRID_FACTOR / 1000          # tonnes CO2e (scope 2, location-based)
    flag = "  <-- check night base load" if base / s["area_m2"] > 0.012 else ""
    print(f'{s["site"]}: EUI={eui:.0f} kWh/m2/yr, base={base:.0f} kW, CO2={co2_t:.0f} t{flag}')`,
        },
      ],
      output: `\`\`\`text
SE-445: EUI=130 kWh/m2/yr, base=212 kW, CO2=1040 t
DE-112: EUI=175 kWh/m2/yr, base=482 kW, CO2=1225 t  <-- check night base load
IN-801: EUI=160 kWh/m2/yr, base=260 kW, CO2=1600 t
\`\`\`

EUI normalises by size so stores can be compared. DE-112 is smaller than IN-801 but burns almost 0.5 MW at night — a classic sign that ventilation or lighting schedules are wrong. That is exactly the kind of insight a smart-building platform should surface automatically.`,
      questions: [
        { q: 'Why would a retailer invest in smart-building data?', a: 'Energy is a large operating cost and the main source of operational emissions; space is expensive; reactive maintenance is costly. Data lets you cut energy, right-size space, plan maintenance and produce reliable ESG reporting.' },
        { q: 'What is EUI and why use it?', a: 'Energy Use Intensity = annual kWh divided by floor area. It normalises for building size so you can benchmark sites.' },
        { q: 'What data sources would you combine?', a: 'BMS points (HVAC, lighting), utility and sub-meters, occupancy and environmental sensors, weather data, and the IWMS (Planon) for spaces, assets, leases and work orders.' },
        { q: 'What makes multi-site building analytics hard?', a: 'Every site has different vendors, protocols and point names, sensor coverage varies, and data quality issues hide in the noise. You need a common semantic model and strong data-quality checks to compare sites fairly.' },
      ],
      spoken: `"A smart building connects its technical systems — HVAC, lighting, meters, sensors — with business systems like the IWMS, so we can see and improve performance. For a portfolio like IKEA's, the value is in five areas: energy, because HVAC and lighting are typically the biggest loads; space utilisation; comfort and air quality; predictive maintenance; and trustworthy ESG reporting. The hard part is joining the data — a reading only becomes useful when you know which site, floor, zone and asset it belongs to — and doing that consistently across hundreds of sites from different vendors."`,
      mistakes: [
        'Talking only about technology. Interviewers for this role want to hear the business outcome: kWh, CO2, m², fewer breakdowns.',
        'Comparing raw kWh between sites of different sizes and climates. Normalise (EUI, degree days, opening hours).',
        'Forgetting the IWMS. Without the space and asset master data, sensor readings cannot be put into context.',
        'Follow-up trap: "What is Scope 2?" Emissions from purchased electricity, heat or cooling. Scope 1 is direct burning (gas boilers, generators); Scope 3 is the value chain.',
      ],
      takeaway: 'Smart-building data is worth it when it is joined with context and turned into energy, space, comfort, maintenance and ESG decisions.',
    },
    {
      id: 'bms-bas',
      title: 'BMS / BAS: Building Management and Automation Systems',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'The BMS is the on-site control system that runs HVAC and lighting; it is your richest (and messiest) source of building data.',
      what: `A **BMS (Building Management System)**, also called **BAS (Building Automation System)**, is the computer system inside a building that **monitors and controls** the technical equipment: heating, ventilation, air conditioning, pumps, lighting, sometimes fire and security interfaces.

It has three layers:
1. **Field level** — sensors (temperature, pressure) and actuators (valves, dampers, relays) wired to controllers.
2. **Automation level** — **controllers** (small industrial computers, often called **DDC** = Direct Digital Control, or **PLC** = Programmable Logic Controller) that run control loops, e.g. "keep supply air at 18 °C by opening the cooling valve".
3. **Management level** — a **BMS server and front-end** (a supervisory workstation) where operators see graphics, alarms, schedules and **trend logs** (stored history of points).

Common vendors: Siemens (Desigo), Honeywell, Johnson Controls (Metasys), Schneider Electric (EcoStruxure), Distech, Priva, Trend, and many local integrators. Controllers usually talk **BACnet**, **Modbus**, **KNX** or **LonWorks**.

#### Deeper version
Important facts for a data engineer:
- The BMS is designed for **control**, not analytics. Trend logs may be short (weeks), sampled irregularly, or only on change. Point names are free text chosen by the integrator ("AHU1_SAT", "L2.VAV-07.ZnT").
- The BMS is **OT** (operational technology): safety-critical, often old, often on a separate network. You **read** from it carefully and you **write** to it only with strong governance (owner approval, write priorities, rollback).
- Ways to get data out: (a) a **BACnet/IP gateway** that reads points directly; (b) the BMS vendor's **API** or export (some offer REST, MQTT, or OPC UA); (c) **CSV/trend exports** (last resort). Option (a) is vendor-neutral; (b) is easier but locks you to each vendor.
- **Polling load**: reading 5,000 points every 10 seconds can overload old controllers. Use COV (change of value) subscriptions, sensible intervals (1–15 min for most points), and coordinate with the BMS integrator.
- **Write priority**: BACnet has a 16-level priority array; your analytics should normally write (if at all) at a defined, agreed priority so operators and safety logic can override it.`,
      why: `Most of a building's operational data — temperatures, valve positions, fan status, setpoints, alarms — already exists in the BMS. Connecting the BMS to the cloud gives you far more insight than any new sensor rollout, at a fraction of the cost. Understanding its layers explains where to connect and why to be careful.`,
      analogy: `The BMS is the building's **autopilot**. It already flies the plane (keeps temperatures, runs fans). Your cloud platform is like the airline's **operations centre**: it reads the flight data from every plane, compares them and suggests improvements, but it does not grab the controls without a very good reason.`,
      code: [
        {
          title: 'Typical raw BMS point list (what you actually receive)',
          lang: 'text',
          code: `Device 1001  (AHU controller, BACnet/IP 10.20.1.15)
  AI:1   AHU1_SAT        Supply air temperature        18.2  degC
  AI:2   AHU1_RAT        Return air temperature        22.9  degC
  AO:1   AHU1_CLG_VLV    Cooling valve command         37.0  %
  BO:1   AHU1_SF_CMD     Supply fan start/stop         active
  BI:1   AHU1_SF_STS     Supply fan status (feedback)  active
  AV:5   AHU1_SAT_SP     Supply air setpoint           18.0  degC
Device 2007  (VAV controller, BACnet MS/TP via router)
  AI:1   L2.VAV-07.ZnT   Zone temperature              23.4  degC
  AV:1   L2.VAV-07.ZnSP  Zone setpoint                 22.0  degC
  AO:1   L2.VAV-07.Dmpr  Damper position               80.0  %`,
        },
        {
          title: 'Map raw names to a clean model (runnable)',
          lang: 'python',
          code: `import re

raw_points = ["AHU1_SAT", "AHU1_RAT", "AHU1_CLG_VLV", "L2.VAV-07.ZnT", "L2.VAV-07.ZnSP"]

# Site-specific rules written once with the integrator, then reused
RULES = [
    (r"^AHU(\\d+)_SAT$",       "ahu-{0}", "supply_air_temperature", "degC"),
    (r"^AHU(\\d+)_RAT$",       "ahu-{0}", "return_air_temperature", "degC"),
    (r"^AHU(\\d+)_CLG_VLV$",   "ahu-{0}", "cooling_valve_command",  "percent"),
    (r"^L(\\d+)\\.VAV-(\\d+)\\.ZnT$",  "vav-{0}-{1}", "zone_air_temperature", "degC"),
    (r"^L(\\d+)\\.VAV-(\\d+)\\.ZnSP$", "vav-{0}-{1}", "zone_air_temperature_setpoint", "degC"),
]

for name in raw_points:
    for pattern, equip, point_type, unit in RULES:
        m = re.match(pattern, name)
        if m:
            print(f"{name:16} -> equip={equip.format(*m.groups()):10} type={point_type} unit={unit}")
            break
    else:
        print(f"{name:16} -> UNMAPPED (send to review queue)")`,
        },
      ],
      output: `The first block is what a BMS export really looks like: BACnet object ids (AI = analog input, AO = analog output, BO/BI = binary output/input, AV = analog value), cryptic names and units.

The script maps each raw name to a clean equipment id, a standard point type and a unit:

\`\`\`text
AHU1_SAT         -> equip=ahu-1      type=supply_air_temperature unit=degC
AHU1_RAT         -> equip=ahu-1      type=return_air_temperature unit=degC
AHU1_CLG_VLV     -> equip=ahu-1      type=cooling_valve_command unit=percent
L2.VAV-07.ZnT    -> equip=vav-2-07   type=zone_air_temperature unit=degC
L2.VAV-07.ZnSP   -> equip=vav-2-07   type=zone_air_temperature_setpoint unit=degC
\`\`\`

Anything that does not match goes to a review queue instead of silently disappearing — in real projects that is often 10–30% of points at first.`,
      questions: [
        { q: 'What is a BMS?', a: 'The on-site control system that monitors and controls HVAC, lighting and other technical equipment through controllers, with a supervisory front-end for operators, alarms, schedules and trends.' },
        { q: 'How would you get data out of a BMS?', a: 'Preferably a gateway reading points over BACnet/IP (vendor-neutral, can use COV); or the vendor API/OPC UA/MQTT export if available; CSV trend exports as a last resort. Always agree polling rates and read-only access with the BMS owner.' },
        { q: 'Why is writing to a BMS risky?', a: 'It controls physical equipment; a bad write can cause discomfort, damage or safety issues and can fight with local control logic. Writes need approval, a defined BACnet priority, limits, audit and a way to release control.' },
        { q: 'What is the difference between a command point and a status point?', a: 'A command (e.g. fan start) is what the controller asks for; the status (feedback) is what the equipment actually does. Comparing them detects faults — commanded on but status off means the fan failed.' },
      ],
      spoken: `"A BMS is the building's on-site control system. Sensors and actuators are wired to controllers that run control loops, and a supervisory server gives operators graphics, alarms, schedules and trends. Controllers usually talk BACnet or Modbus. For a data platform, the BMS is the richest source of data, but it's built for control, not analytics, so names are inconsistent and trend history is short. I'd connect with a read-only BACnet/IP gateway, use change-of-value where possible, agree polling rates with the integrator, and map raw point names to a standard model like Brick or Haystack."`,
      mistakes: [
        'Polling thousands of points every second and overloading old controllers. Agree rates; use COV.',
        'Trusting point names. "SAT" may mean supply air temperature at one site and something else at another — verify units and values.',
        'Writing to the BMS from the cloud without governance or a priority level, then wondering why the operator\'s override "stopped working".',
        'Follow-up trap: "Should we replace the BMS with a cloud system?" Usually no — local control must keep working if the internet is down. The cloud supervises and analyses; the BMS controls.',
      ],
      takeaway: 'The BMS already controls the building; your job is to read it safely, standardise it, and add cross-site analytics on top.',
    },
    {
      id: 'hvac-basics',
      title: 'HVAC Basics: AHU, Chillers, Boilers, VAV and Setpoints',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'HVAC moves heat and air: plant (chillers, boilers) makes hot/cold water, AHUs condition air, VAVs deliver it to zones to meet setpoints.',
      what: `**HVAC** = Heating, Ventilation and Air Conditioning. It keeps the building at the right temperature and brings in fresh air. It is usually the **biggest energy user** in a commercial building.

The main pieces, from the "factory" to the room:
- **Chiller** — makes cold water (e.g. 6 °C) using a refrigeration cycle. Big electricity user.
- **Boiler / heat pump / district heating** — makes hot water for heating.
- **Pumps** — move that water around in pipes.
- **AHU (Air Handling Unit)** — a big box with fans, filters and coils. It mixes outside air with return air, filters it, heats or cools it (by opening hot/cold water **valves** on its coils), and blows it into ducts.
- **Dampers** — flaps that control how much air flows (e.g. outside-air damper).
- **VAV box (Variable Air Volume)** — a small unit per zone with a damper that lets more or less air into that zone to hit its temperature. **FCU (Fan Coil Unit)** is a smaller alternative.
- **Zone** — an area controlled as one unit (a part of the shop floor, a meeting room).

Key control words:
- **Setpoint (SP)** — the target value, e.g. zone temperature setpoint 21 °C.
- **Process value / present value (PV)** — the measured value, e.g. 22.4 °C.
- **Control loop (PID)** — logic that moves a valve or damper to bring PV towards SP.
- **Schedule** — when equipment runs (occupied 08:00–21:00, unoccupied otherwise).
- **Deadband** — a range around the setpoint where nothing happens, to avoid heating and cooling fighting.

#### Deeper version
Things an engineer should recognise in data:
- **Supply air temperature (SAT)** vs **return air temperature (RAT)**: SAT is what leaves the AHU, RAT what comes back from the rooms. ΔT tells you how much work is being done.
- **Economiser / free cooling** — when outside air is cool, open the outside-air damper instead of running the chiller.
- **Demand-controlled ventilation (DCV)** — vary fresh air with **CO2** (a proxy for people). Fewer people → less ventilation → less fan and heating energy.
- **Simultaneous heating and cooling** — a classic fault: heating valve and cooling valve both open. Detectable with a simple rule on BMS data.
- **Short cycling** — equipment turning on/off too often; wears it out.
- **Chiller COP** (Coefficient of Performance) = cooling output ÷ electricity input; falling COP means maintenance is needed.
- **Degree days** — a weather measure used to normalise heating/cooling energy between months and sites.

These rules are the basis of **FDD (Fault Detection and Diagnostics)**, a very common smart-building analytics use case.`,
      why: `You will model, clean and analyse HVAC data. If you know that a cooling valve at 100% with SAT above setpoint means "not enough cooling" and that heating and cooling open together means wasted energy, you can build useful rules, talk to facility managers in their language, and sanity-check data.`,
      analogy: `Think of a kitchen. The **chiller and boiler** are the stove and freezer making hot and cold ingredients. The **AHU** is the chef mixing them into the right dish (air at the right temperature). The **ducts** are waiters, the **VAV boxes** decide how big a portion each table (zone) gets, and the **setpoint** is what each table ordered.`,
      code: [
        {
          title: 'Simple FDD rules on AHU data (runnable)',
          lang: 'python',
          code: `# One row per 15-minute interval for AHU-1
rows = [
    {"ts": "10:00", "sat": 18.1, "sat_sp": 18.0, "htg_vlv": 0,  "clg_vlv": 35,  "fan": 1, "occupied": 1},
    {"ts": "10:15", "sat": 18.3, "sat_sp": 18.0, "htg_vlv": 30, "clg_vlv": 40,  "fan": 1, "occupied": 1},
    {"ts": "10:30", "sat": 21.5, "sat_sp": 18.0, "htg_vlv": 0,  "clg_vlv": 100, "fan": 1, "occupied": 1},
    {"ts": "23:00", "sat": 19.0, "sat_sp": 18.0, "htg_vlv": 0,  "clg_vlv": 20,  "fan": 1, "occupied": 0},
]

def faults(r):
    out = []
    if r["htg_vlv"] > 5 and r["clg_vlv"] > 5:
        out.append("simultaneous heating and cooling")
    if r["clg_vlv"] >= 95 and r["sat"] > r["sat_sp"] + 2:
        out.append("cooling valve saturated but SAT too high (check chiller / coil)")
    if r["fan"] == 1 and r["occupied"] == 0:
        out.append("fan running outside occupied hours (schedule?)")
    return out

for r in rows:
    for f in faults(r):
        print(r["ts"], "-", f)`,
        },
      ],
      output: `\`\`\`text
10:15 - simultaneous heating and cooling
10:30 - cooling valve saturated but SAT too high (check chiller / coil)
23:00 - fan running outside occupied hours (schedule?)
\`\`\`

Three classic rule-based faults. In production you would require the condition to persist (e.g. 3 intervals in a row) before raising an alarm, to avoid noise, and then create a work order in the IWMS.`,
      questions: [
        { q: 'What does an AHU do?', a: 'It takes outside and return air, filters it, heats or cools it with coils fed by hot/chilled water, and fans it into the ducts that serve the zones.' },
        { q: 'What is a setpoint?', a: 'The target value a control loop tries to reach, such as 21 °C zone temperature or 18 °C supply air. The measured value is the present/process value.' },
        { q: 'What is a VAV box?', a: 'A Variable Air Volume terminal unit serving one zone: a damper (sometimes with a reheat coil) that varies the airflow into the zone to meet its temperature setpoint.' },
        { q: 'Give an example of an energy-wasting HVAC fault you could detect from data.', a: 'Simultaneous heating and cooling; fans or chillers running outside occupied hours; outside-air damper stuck open in hot weather; setpoints overridden and never reset.' },
        { q: 'What is demand-controlled ventilation?', a: 'Adjusting fresh-air ventilation based on measured CO2 or occupancy instead of a fixed rate, saving fan and heating/cooling energy when spaces are empty.' },
      ],
      spoken: `"HVAC is heating, ventilation and air conditioning. Central plant — chillers and boilers or heat pumps — produce chilled and hot water. Air handling units filter the air and heat or cool it through coils, then fans push it through ducts to VAV boxes that control airflow per zone. Controllers run loops that move valves and dampers so the measured value meets the setpoint, following occupancy schedules. From a data point of view, this lets us write fault rules like simultaneous heating and cooling or fans running at night, which are some of the quickest energy wins."`,
      mistakes: [
        'Confusing setpoint and measured value in a dashboard, or plotting a valve command (%) on the same axis as temperature (°C).',
        'Raising an alarm on one bad interval. Faults should persist for a while and respect occupied/unoccupied mode.',
        'Ignoring weather. Higher cooling energy in July is not a fault; normalise with degree days or outside temperature.',
        'Follow-up trap: "Why is CO2 used for ventilation control?" People exhale CO2, so indoor CO2 above outdoor (~420 ppm) is a good proxy for occupancy and air freshness.',
      ],
      takeaway: 'Plant makes hot/cold water, AHUs make conditioned air, VAVs deliver it, and controllers chase setpoints — learn these words and you can read any BMS.',
    },
    {
      id: 'lighting-and-energy-metering',
      title: 'Lighting Control and Energy / Sub-Metering',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Main meters tell you what the building uses; sub-meters tell you where. Meter data is cumulative kWh you must turn into interval consumption.',
      what: `**Lighting control** means switching and dimming lights automatically: by schedule, by occupancy (motion sensors), and by daylight (dim lights near windows). Protocols you may meet: **DALI** (Digital Addressable Lighting Interface, per-fitting control), KNX, or lighting gateways exposing BACnet/MQTT.

**Energy metering** measures how much energy is used:
- **Main (fiscal/utility) meter** — the supplier's meter at the building entrance. Used for the bill.
- **Sub-meters** — extra meters on parts of the building: HVAC, lighting, refrigeration, restaurant, EV chargers, solar PV, tenant areas.
- Types: **electricity** (kWh), **gas** (m³ or kWh), **water** (m³), **heat/cooling** (kWh thermal).
- Meters usually expose data over **Modbus** (RTU or TCP), **M-Bus** (Meter-Bus, common in Europe for heat/water), or pulse outputs. Smart utility meters may provide data through the utility's portal/API.

Key idea: meters typically report a **cumulative register** (an ever-increasing total, like a car's odometer: 1,234,567 kWh). To get consumption per 15 minutes you take the **difference** between readings.

#### Deeper version
Engineering details that come up in interviews:
- **Energy vs power**: power (kW) is the rate at a moment; energy (kWh) is power over time. Meters give both; sum energy, average power.
- **Counter reset / rollover**: registers wrap at a maximum (e.g. 99,999,999) or reset when a meter is replaced. A negative delta must not become "negative consumption".
- **Gaps**: if a 15-minute reading is missing, the next delta covers 30 minutes. Either spread it (interpolate) or mark the interval as estimated — never silently double it in one slot.
- **CT ratio / multiplier**: many meters measure through current transformers; raw values must be multiplied by a factor. A wrong multiplier is a classic 10× or 100× error.
- **Virtual meters**: computed meters, e.g. "rest of building = main − sum(sub-meters)". Large negative values reveal wiring or mapping mistakes.
- **Interval alignment**: utility data is usually 15- or 30-minute intervals, aligned to the clock; align your own data the same way and store in UTC with the site timezone alongside.
- **Meter hierarchy** is needed so you don't double count (main meter = sum of children + unmetered).`,
      why: `Energy is the KPI everyone asks about first, and it feeds ESG reports and cost decisions. Sub-meter data tells you **where** to act (is it the chillers, the lights or the restaurant?). Getting cumulative-to-interval logic right is a typical interview coding task.`,
      analogy: `The main meter is your monthly bank statement total. Sub-meters are the categories — groceries, rent, travel. The total tells you that you spent too much; the categories tell you **where**. The cumulative register is the odometer in your car: you only learn the distance of today's trip by subtracting this morning's reading from tonight's.`,
      code: [
        {
          title: 'Cumulative meter readings to interval kWh with reset handling (runnable)',
          lang: 'python',
          code: `readings = [  # (timestamp, cumulative kWh register)
    ("2026-03-01T00:00Z", 99_999_950.0),
    ("2026-03-01T00:15Z", 99_999_990.0),
    ("2026-03-01T00:30Z", 30.0),          # register rolled over at 100,000,000
    ("2026-03-01T00:45Z", 70.0),
    ("2026-03-01T01:15Z", 150.0),         # 01:00 reading missing -> covers 2 intervals
]
ROLLOVER = 100_000_000.0
MAX_PLAUSIBLE_KWH_PER_15MIN = 500  # sanity limit for this meter

def to_intervals(rows):
    out = []
    for (t0, v0), (t1, v1) in zip(rows, rows[1:]):
        delta = v1 - v0
        if delta < 0:                      # rollover (or meter swap -> needs review)
            delta = (ROLLOVER - v0) + v1
        minutes = (int(t1[11:13]) * 60 + int(t1[14:16])) - (int(t0[11:13]) * 60 + int(t0[14:16]))
        slots = minutes // 15
        if delta > MAX_PLAUSIBLE_KWH_PER_15MIN * slots:
            out.append((t1, None, "rejected: implausible"))
            continue
        for i in range(slots):             # spread a gap evenly and mark it estimated
            out.append((t1, round(delta / slots, 2), "estimated" if slots > 1 else "measured"))
    return out

for row in to_intervals(readings):
    print(row)`,
        },
      ],
      output: `\`\`\`text
('2026-03-01T00:15Z', 40.0, 'measured')
('2026-03-01T00:30Z', 40.0, 'measured')
('2026-03-01T00:45Z', 40.0, 'measured')
('2026-03-01T01:15Z', 40.0, 'estimated')
('2026-03-01T01:15Z', 40.0, 'estimated')
\`\`\`

The rollover from 99,999,990 to 30 is correctly read as 40 kWh, not −99,999,960. The missing 01:00 reading means the last delta (80 kWh) covers 30 minutes, so it is spread into two 40 kWh intervals flagged as **estimated**. (In real code you would compute proper interval timestamps with \`datetime\`; the string slicing keeps the example short.)`,
      questions: [
        { q: 'What is the difference between kW and kWh?', a: 'kW is power — the rate of energy use at a moment. kWh is energy — power over time. 10 kW for 30 minutes = 5 kWh.' },
        { q: 'Why do we need sub-meters?', a: 'The main meter only shows the total. Sub-meters split consumption by system or area (HVAC, lighting, refrigeration, tenants), so you know where to act and can allocate costs.' },
        { q: 'How do you convert a cumulative register into interval consumption?', a: 'Take the difference between consecutive readings, handle rollovers/meter swaps (negative deltas), apply multipliers, spread or flag gaps, and reject implausible spikes.' },
        { q: 'What protocols do meters use?', a: 'Commonly Modbus RTU/TCP for electricity sub-meters, M-Bus for heat and water meters in Europe, pulse outputs, and utility portals/APIs for fiscal smart meters.' },
      ],
      spoken: `"Lighting control switches and dims lights by schedule, occupancy and daylight, often via DALI or KNX behind a gateway. For energy, the main meter gives the building total, and sub-meters show where it goes — HVAC, lighting, refrigeration, tenants. Most meters give a cumulative kWh register, so I compute interval consumption from deltas, handle rollovers and meter replacements, apply CT multipliers, and flag gaps as estimated rather than putting everything in one interval. I also keep a meter hierarchy so we never double count when summing."`,
      mistakes: [
        'Summing power (kW) readings as if they were energy, or averaging cumulative kWh registers.',
        'Not handling register rollover or meter replacement, producing huge negative or positive spikes.',
        'Double counting: adding the main meter and its sub-meters together.',
        'Follow-up trap: "Your site\'s consumption jumped 10× overnight — why?" Most likely a multiplier/CT ratio or unit change (Wh vs kWh) after a meter swap, not a real event.',
      ],
      takeaway: 'Meters give cumulative totals; good energy data means correct deltas, rollovers, multipliers, gaps and a hierarchy that avoids double counting.',
    },
    {
      id: 'occupancy-sensing',
      title: 'Occupancy Sensing: PIR, People Counters, Desk Sensors, Wi-Fi and Badge Data',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Different sensors answer different questions: is anyone there (presence), how many (count), and which desk (utilisation) — each with its own accuracy and privacy trade-offs.',
      what: `**Occupancy sensing** means measuring whether people are in a space, and how many.

Main technologies:
- **PIR (Passive Infrared) motion sensor** — detects movement of warm bodies. Cheap, common for lights. Weakness: a person sitting very still "disappears"; answers **presence**, not count.
- **People counters** — at entrances or zone boundaries; count **in** and **out**. Use thermal sensors, stereo/3D cameras (with on-device processing) or ToF (time of flight) sensors. Give **footfall** and **live occupancy** (ins − outs).
- **Desk / under-desk sensors** — small PIR or heat sensors per desk; answer "is this desk used?".
- **Meeting room sensors** — detect if a booked room is actually used (no-shows).
- **Wi-Fi analytics** — count devices connected to access points per area. Coarse, covers whole buildings cheaply, but phones ≠ people.
- **Badge / access control data** — who entered the building. Good for daily totals in offices; not useful for zones.
- **CO2** — a slow, indirect proxy for how many people are in a room.

Two key measures:
- **Occupancy** — how many people are in a space right now (or whether anyone is).
- **Utilisation** — the share of available time a space is actually used (e.g. a desk used 35% of working hours).

#### Deeper version
- **Drift in counters**: ins − outs accumulates errors through the day (missed counts). A standard fix is to **reset to zero at night** when the store is closed, and to clamp at zero.
- **Aggregation**: raw events (enter/exit, motion) are turned into time buckets (e.g. occupancy per 15 minutes) before analysis.
- **Privacy / GDPR**: occupancy data can become personal data (badge ids, device MAC addresses, camera images). Prefer sensors that process on the device and only send counts; aggregate early; hash or drop identifiers; set retention limits; involve the works council/privacy team. Wi-Fi MAC addresses are personal data under GDPR.
- **Accuracy**: always state it (e.g. counters ~95%, Wi-Fi rough estimates). Mixing sources requires calibration.
- **Use cases**: cleaning on demand, HVAC by occupancy (DCV), staffing, space planning (release unused floors), queue management.`,
      why: `Space is one of the biggest costs in real estate, and HVAC runs by schedule even when spaces are empty. Occupancy data enables space-utilisation reports, demand-based cleaning and ventilation, and better decisions on whether to keep, shrink or redesign space.`,
      analogy: `A PIR sensor is a guard who only notices you if you move. A people counter is a turnstile clicker at the door. A desk sensor is a little card on each desk saying "taken". Wi-Fi analytics is counting phones in a room to guess the number of people — useful, but some people carry two phones and some none.`,
      code: [
        {
          title: 'Live occupancy from in/out counter events with clamp and nightly reset (runnable)',
          lang: 'python',
          code: `events = [  # (time, zone, ins, outs) from a door counter, 15-min buckets
    ("09:00", "restaurant", 12, 0),
    ("09:15", "restaurant", 30, 8),
    ("09:30", "restaurant", 10, 25),
    ("09:45", "restaurant", 0, 22),   # more outs than tracked ins -> counter drift
    ("23:59", "restaurant", 0, 0),
]
CAPACITY = 150

occupancy = 0
for t, zone, ins, outs in events:
    occupancy = max(0, occupancy + ins - outs)  # never below zero
    if t == "23:59":
        occupancy = 0                           # store closed: reset accumulated drift
    pct = occupancy / CAPACITY * 100
    print(f"{t} {zone:10} occupancy={occupancy:3d} ({pct:4.1f}% of capacity)")`,
        },
      ],
      output: `\`\`\`text
09:00 restaurant occupancy= 12 ( 8.0% of capacity)
09:15 restaurant occupancy= 34 (22.7% of capacity)
09:30 restaurant occupancy= 19 (12.7% of capacity)
09:45 restaurant occupancy=  0 ( 0.0% of capacity)
23:59 restaurant occupancy=  0 ( 0.0% of capacity)
\`\`\`

At 09:45 the counter reports 22 outs when only 19 people were tracked inside; without the clamp occupancy would be −3. The nightly reset prevents errors from carrying into the next day.`,
      questions: [
        { q: 'What is the difference between presence, occupancy count and utilisation?', a: 'Presence = is anyone there (yes/no). Occupancy count = how many people. Utilisation = share of available time (or capacity) actually used over a period.' },
        { q: 'Why can a PIR sensor under-report occupancy?', a: 'It detects motion of warm bodies, so people sitting still (in meetings, at desks) may not trigger it. Use a hold time or a different sensor type for desks.' },
        { q: 'How do you handle drift in people counters?', a: 'Clamp occupancy at zero, reset it when the building is known to be empty (night), and periodically calibrate against manual counts.' },
        { q: 'What GDPR concerns exist with occupancy data?', a: 'Badge ids, Wi-Fi MAC addresses and images can identify people. Prefer on-device processing that only emits counts, aggregate early, pseudonymise or drop identifiers, limit retention, and document the purpose.' },
      ],
      spoken: `"Occupancy sensing answers three different questions: is anyone there, how many people, and how much a space is used over time. PIR sensors give presence but miss people sitting still. People counters at entrances give footfall and live counts, but drift, so I clamp at zero and reset at night. Desk and room sensors give utilisation, and Wi-Fi or badge data gives cheap, coarse building-level counts. Because some of these sources can identify people, I'd process on the device, only send counts, aggregate early and agree retention with the privacy team."`,
      mistakes: [
        'Treating Wi-Fi device counts as exact people counts.',
        'Letting in/out counters drift for days without a reset, producing negative or ever-growing occupancy.',
        'Storing MAC addresses or badge ids in the analytics lake without a GDPR basis.',
        'Follow-up trap: "Which sensor would you choose for desk utilisation?" An under-desk PIR or thermal sensor per desk, or ceiling sensors that count per area — not Wi-Fi, which is too coarse.',
      ],
      takeaway: 'Pick the occupancy sensor by the question (presence, count, utilisation) and design for drift and privacy from day one.',
    },
    {
      id: 'environmental-sensors',
      title: 'Environmental Sensors: Temperature, Humidity, CO2 and Air Quality',
      level: 'basic',
      priority: 'good',
      frequency: 'common',
      summary: 'Indoor environment sensors measure comfort and health (temp, RH, CO2, PM2.5, VOC); know typical ranges and their quirks.',
      what: `**Environmental (IEQ = Indoor Environmental Quality) sensors** measure the air people breathe and the comfort they feel.

Common measurements and normal ranges (rule-of-thumb values, check local standards):
- **Temperature** (°C) — comfort roughly 20–24 °C indoors.
- **Relative humidity (RH, %)** — comfort roughly 30–60%. Too low = dry eyes; too high = mould risk.
- **CO2** (ppm, parts per million) — outdoor air ≈ 420 ppm. Indoors below ~800–1000 ppm is generally considered good ventilation; higher means stuffy air and poorer concentration. CO2 is a proxy for occupancy and ventilation.
- **PM2.5 / PM10** (µg/m³) — fine particles (dust, smoke, pollution).
- **TVOC** (Total Volatile Organic Compounds) — gases from paints, furniture, cleaning products. Usually given as an index or ppb; values from different vendors are hard to compare.
- **Light (lux)** and **noise (dB)** — sometimes included.

Sensors are often **battery-powered wireless** devices using **LoRaWAN**, **Zigbee**, **BLE** or **Wi-Fi**, sending a reading every 5–15 minutes to save battery.

#### Deeper version
- **NDIR CO2 sensors** (Non-Dispersive Infrared) are the accurate type; cheap "eCO2" values are estimated from VOC sensors and are not real CO2.
- **ABC (Automatic Baseline Correction)**: many CO2 sensors assume they see ~400 ppm at least once a week (when empty) and recalibrate. In buildings occupied 24/7 this can drift the baseline.
- **Placement** matters: a sensor near a window, door, radiator or in direct sun reports nonsense. Metadata should record mounting location.
- **Battery devices** report less often and may send "heartbeats". Battery level is itself telemetry — alert before it dies.
- **Standards / certifications**: WELL and RESET set IEQ targets; EN 16798-1 defines indoor environment categories in Europe; ASHRAE 55 (thermal comfort) and ASHRAE 62.1 (ventilation) in the US. You don't need details, but naming one shows awareness.
- **Comfort compliance KPI**: % of occupied hours each zone stays within the band. Exclude unoccupied hours, otherwise night setbacks look like failures.`,
      why: `Comfort and air quality are part of the "building performance" story and often the first thing a facility manager wants on a dashboard. Knowing sensible ranges lets you build data-quality checks (a 4,000 ppm CO2 in an empty store at 3 am is a broken sensor, not a crisis).`,
      analogy: `Environmental sensors are the building's **thermometer, hygrometer and nose**. Like a home weather station, they only tell the truth if you don't hang them next to the oven.`,
      code: [
        {
          title: 'Comfort compliance per zone, occupied hours only (runnable)',
          lang: 'python',
          code: `samples = [  # zone, hour, occupied, temp_c, co2_ppm
    ("Z1", 9, True, 21.5, 650), ("Z1", 12, True, 24.8, 1150), ("Z1", 15, True, 23.0, 900),
    ("Z1", 3, False, 16.0, 420),                       # night setback: ignore
    ("Z2", 9, True, 22.0, 700), ("Z2", 12, True, 22.4, 780), ("Z2", 15, True, 22.1, 760),
]
TEMP_BAND = (20.0, 24.0)
CO2_MAX = 1000

from collections import defaultdict
ok, total = defaultdict(int), defaultdict(int)
for zone, hour, occ, t, co2 in samples:
    if not occ:
        continue
    total[zone] += 1
    if TEMP_BAND[0] <= t <= TEMP_BAND[1] and co2 <= CO2_MAX:
        ok[zone] += 1

for zone in sorted(total):
    print(f"{zone}: {ok[zone] / total[zone] * 100:.0f}% of occupied samples comfortable")`,
        },
      ],
      output: `\`\`\`text
Z1: 67% of occupied samples comfortable
Z2: 100% of occupied samples comfortable
\`\`\`

Z1 fails at noon (24.8 °C and 1,150 ppm — a busy, under-ventilated period). The 03:00 sample is skipped because the zone is unoccupied; including it would wrongly count the night setback (16 °C) as discomfort.`,
      questions: [
        { q: 'Why measure CO2 indoors?', a: 'People exhale CO2, so it indicates both occupancy and whether ventilation is sufficient. It is used for demand-controlled ventilation and air-quality dashboards.' },
        { q: 'What is a typical good indoor CO2 level?', a: 'Outdoor is about 420 ppm; indoors below roughly 800–1000 ppm is generally considered well ventilated. Exact targets depend on the standard used.' },
        { q: 'What is the difference between NDIR CO2 and eCO2?', a: 'NDIR measures CO2 directly with infrared absorption. eCO2 is an estimate derived from a VOC sensor and is not a real CO2 measurement.' },
        { q: 'How would you compute a comfort KPI?', a: 'Percent of occupied hours each zone is within the agreed temperature/humidity/CO2 band, excluding unoccupied periods and flagged bad data.' },
      ],
      spoken: `"Environmental sensors measure temperature, humidity, CO2 and sometimes particles and VOCs. I know rough comfort ranges — about 20 to 24 degrees, 30 to 60 percent humidity, CO2 under about a thousand ppm — which is useful both for KPIs and for data-quality checks. Many of these sensors are battery-powered on LoRaWAN or similar, reporting every few minutes, so battery level and heartbeats matter. For a comfort KPI I'd compute the share of occupied hours within the band per zone, excluding unoccupied periods so night setbacks don't look like failures."`,
      mistakes: [
        'Including unoccupied hours in comfort KPIs.',
        'Trusting eCO2 or uncalibrated cheap sensors as real CO2 values.',
        'Ignoring sensor placement metadata; a sensor in the sun reads hot all afternoon.',
        'Follow-up trap: "A CO2 sensor shows 380 ppm in a busy office — what\'s wrong?" Below outdoor level is physically implausible indoors: it needs calibration (possibly ABC drift).',
      ],
      takeaway: 'Know normal ranges for temp, RH and CO2 — they power both comfort KPIs and sensor sanity checks.',
    },
    {
      id: 'iot-architecture-stack',
      title: 'The IoT Architecture Stack: Device → Gateway → Edge → Cloud → Storage → Analytics → Apps',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Data flows through layers: devices, gateways (protocol translation), edge (local processing), cloud ingestion, storage, analytics and apps.',
      what: `Every IoT system, including a smart-building platform, follows the same layered path:

1. **Devices / field level** — sensors, meters, controllers, BMS. Speak many protocols: BACnet, Modbus, M-Bus, LoRaWAN, Zigbee.
2. **Gateway** — a small on-site computer that **talks the local protocols** and **translates** to one standard format (usually MQTT + JSON) for the cloud.
3. **Edge** — computing close to the devices (often the same box as the gateway): filtering, buffering when the internet is down, local rules.
4. **Cloud ingestion** — a scalable entry point that authenticates devices and accepts messages: Azure IoT Hub, AWS IoT Core, an MQTT broker (EMQX/HiveMQ), then a stream (Event Hubs, Kafka, Kinesis, Pub/Sub).
5. **Storage** — a hot store for recent data (time-series DB) and a lake/lakehouse for history (Delta tables on Databricks).
6. **Processing & analytics** — streaming and batch jobs (Spark/PySpark) that clean, enrich with metadata, aggregate, detect faults, run ML.
7. **Apps & integrations** — dashboards (Power BI), APIs (REST/GraphQL) for a React front-end, and integrations like creating Planon work orders.

Cross-cutting concerns at every layer: **security** (identity, TLS), **device management** (provisioning, OTA updates), **monitoring**, and **metadata** (which point belongs to which asset and space).

#### Deeper version
Design choices an interviewer will probe:
- **Where to compute**: at the edge for latency, bandwidth, offline resilience and privacy (e.g. count people on the camera); in the cloud for cross-site analytics and ML.
- **Push vs pull**: devices push via MQTT; BMS/Modbus are pulled (polled) by the gateway, which then pushes.
- **Hot / warm / cold paths**: hot = seconds (alarms, live dashboards), warm = minutes-hours (operational analytics), cold = history (ML training, ESG, audits).
- **Decoupling**: put a log/stream (Kafka/Event Hubs) between ingestion and processing so consumers can be added and replayed independently.
- **Medallion layers** in the lakehouse: **bronze** (raw messages as received), **silver** (parsed, cleaned, deduplicated, mapped to points), **gold** (aggregates and KPIs per site/zone/day).
- **Control path** is separate from the telemetry path: commands go cloud → IoT hub → gateway → BMS, with authorisation and audit.

For a MERN developer: the gateway is like a backend adapter service, the broker is like a message queue, the bronze table is like an append-only "raw_events" collection, and the gold tables are like pre-computed aggregation results your API serves.`,
      why: `Most system-design questions for this role are "design an IoT data platform for N buildings". A clear layered answer, with reasons for each layer, is the backbone of that answer.`,
      analogy: `It is a postal system. Devices write letters in many languages. The **gateway** is the local post office that translates every letter into English and puts it in a standard envelope. The **edge** stores letters if the trucks can't leave. **Ingestion** is the central sorting centre that checks the sender's ID. **Storage** is the archive, **analytics** are the people reading and summarising, and **apps** are the newspaper that publishes the results.`,
      code: [
        {
          title: 'The stack as a reference diagram',
          lang: 'text',
          code: `SITE (one per store)                                   CLOUD (shared)
+-------------------------------+        TLS         +------------------------------------------+
| Sensors, meters, BMS          |                    | IoT Hub / IoT Core / MQTT broker         |
|  BACnet/IP, Modbus, M-Bus,    |   MQTT (8883)      |   -> Event Hubs / Kafka / Pub/Sub        |
|  LoRaWAN network server       |  ----------------> |   -> Bronze Delta (raw JSON)             |
|        |                      |                    |   -> Silver Delta (clean, per point)     |
|  IoT gateway / edge box       |  <---------------- |   -> Gold Delta (KPIs per site/zone/day) |
|  - protocol translation       |   commands (rare)  |   -> TSDB / ADX for hot dashboards       |
|  - buffer when offline        |                    |   -> APIs (REST/GraphQL) -> React app    |
|  - local rules, filtering     |                    |   -> Power BI, ML (MLflow), Planon WOs   |
+-------------------------------+                    +------------------------------------------+
Cross-cutting: identity (X.509), device twins, OTA, monitoring, semantic model (Brick/Haystack)`,
        },
        {
          title: 'Bronze -> silver -> gold in miniature (runnable)',
          lang: 'python',
          code: `import json
from statistics import mean

bronze = [  # raw messages exactly as received
    '{"dev":"gw-445","pt":"AHU1_SAT","v":"18.2","t":"2026-03-01T10:00:00Z"}',
    '{"dev":"gw-445","pt":"AHU1_SAT","v":"18.6","t":"2026-03-01T10:05:00Z"}',
    '{"dev":"gw-445","pt":"AHU1_SAT","v":"18.6","t":"2026-03-01T10:05:00Z"}',  # duplicate
    '{"dev":"gw-445","pt":"AHU1_SAT","v":"bad","t":"2026-03-01T10:10:00Z"}',   # corrupt
]
point_map = {"AHU1_SAT": ("SE-445", "ahu-1", "supply_air_temperature", "degC")}

silver, seen = [], set()
for raw in bronze:
    m = json.loads(raw)
    key = (m["pt"], m["t"])
    if key in seen:
        continue                                  # dedupe
    seen.add(key)
    try:
        value = float(m["v"])
    except ValueError:
        continue                                  # in real life: send to quarantine table
    site, equip, ptype, unit = point_map[m["pt"]]
    silver.append({"site": site, "equip": equip, "type": ptype, "unit": unit, "ts": m["t"], "value": value})

gold = {"site": "SE-445", "equip": "ahu-1", "hour": "2026-03-01T10", "avg_sat": round(mean(r["value"] for r in silver), 2), "n": len(silver)}
print(len(bronze), "bronze ->", len(silver), "silver")
print(gold)`,
        },
      ],
      output: `\`\`\`text
4 bronze -> 2 silver
{'site': 'SE-445', 'equip': 'ahu-1', 'hour': '2026-03-01T10', 'avg_sat': 18.4, 'n': 2}
\`\`\`

Bronze keeps all 4 raw messages (so you can always reprocess). Silver drops the duplicate and the corrupt value, casts types and adds context (site, equipment, standard point type, unit). Gold is the aggregated KPI a dashboard or API reads. On Databricks each of these would be a Delta table, built with Structured Streaming or Lakeflow Declarative Pipelines.`,
      questions: [
        { q: 'Walk me through an IoT architecture for a smart building.', a: 'Devices and BMS on site → gateway translating BACnet/Modbus to MQTT/JSON with an edge buffer → cloud IoT hub with device identity → stream (Event Hubs/Kafka) → bronze/silver/gold Delta tables plus a hot time-series store → dashboards, APIs, ML and IWMS integration. Security, device management and a semantic model run across all layers.' },
        { q: 'Why have a gateway at all? Why not connect each device to the cloud?', a: 'Most building devices speak local protocols (BACnet, Modbus) and cannot do TLS/MQTT. The gateway translates, buffers when offline, reduces connections and keeps the OT network closed to the internet.' },
        { q: 'What are hot, warm and cold paths?', a: 'Hot = low-latency stream for alarms and live dashboards; warm = recent data for operational analytics; cold = cheap long-term history in the lake for ML, ESG and audits.' },
        { q: 'Why keep raw (bronze) data?', a: 'So you can reprocess when mapping rules, units or bugs are fixed, and for audit. Raw data is the source of truth.' },
      ],
      spoken: `"I think of it as layers. On site, sensors, meters and the BMS speak BACnet, Modbus or LoRaWAN. A gateway translates those into MQTT with JSON, and as an edge device it buffers when the internet is down and can filter or run local rules. In the cloud, an IoT hub authenticates devices and pushes messages into a stream like Event Hubs or Kafka. From there I land raw data in a bronze Delta table, clean and map it to points and assets in silver, and build KPIs in gold, with a hot time-series store for live dashboards. Apps, Power BI, ML and Planon integrations sit on top, and security, device management and a semantic model cut across everything."`,
      mistakes: [
        'Drawing devices connecting straight to a database. There is always an ingestion layer with identity and buffering.',
        'Forgetting the offline case: sites lose internet; gateways must store and forward.',
        'Throwing away raw data after parsing; you can never reprocess.',
        'Follow-up trap: "Where would you put the semantic model?" As shared metadata (e.g. Brick/Haystack tags in a catalog table or graph) used by silver enrichment, APIs and dashboards — not hard-coded in each pipeline.',
      ],
      takeaway: 'Device → gateway → edge → ingestion → storage → analytics → apps, with security, device management and metadata across every layer.',
    },
    {
      id: 'mqtt-basics',
      title: 'MQTT Basics: Broker, Publish/Subscribe and Topics',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'MQTT is a tiny publish/subscribe protocol: clients publish messages to topics on a broker, and the broker delivers them to every subscriber of matching topics.',
      what: `**MQTT** (originally "MQ Telemetry Transport") is a lightweight messaging protocol made for IoT. It runs over **TCP** (normally port **1883**, or **8883** with TLS).

The three key ideas:
- **Broker** — a central server that receives every message and forwards it. Clients never talk to each other directly. Examples: Mosquitto, EMQX, HiveMQ, VerneMQ, and the brokers inside Azure IoT Hub / AWS IoT Core.
- **Publish / subscribe (pub/sub)** — a client **publishes** a message to a **topic**; any client that **subscribed** to that topic gets a copy. Publishers don't know who the subscribers are.
- **Topic** — a text address with levels separated by \`/\`, e.g. \`ikea/v1/se-445/b1/f2/z07/telemetry\`. Topics are not created in advance; they exist as soon as someone publishes to them.

Every client keeps **one long-lived TCP connection** to the broker and can both publish and subscribe on it. The message **payload** is just bytes — MQTT does not care if it is JSON, Protobuf or text.

Compared with what you know: it is like Socket.IO rooms or Redis pub/sub, but designed for unreliable networks and tiny devices, with delivery guarantees (QoS), "last will" messages and retained values built in.

#### Deeper version
- **Packets**: CONNECT/CONNACK, PUBLISH, PUBACK (QoS 1), PUBREC/PUBREL/PUBCOMP (QoS 2), SUBSCRIBE/SUBACK, UNSUBSCRIBE, PINGREQ/PINGRESP (keep-alive), DISCONNECT. The fixed header is only 2 bytes, so overhead is tiny compared to HTTP.
- **Client id**: every connection has a client id; it must be **unique** per broker. If a second client connects with the same id, the broker kicks the first one off — a classic bug that looks like "random disconnects".
- **Decoupling**: in space (publisher and subscriber don't know each other), in time (with persistent sessions the broker queues messages for offline subscribers), and in synchronisation (async on both sides).
- **Versions**: MQTT 3.1.1 (2014, OASIS standard) and **MQTT 5** (2019) are both widely used. Azure IoT Hub supports MQTT 3.1.1 on its device endpoint; Azure Event Grid's MQTT broker feature supports MQTT 5 and 3.1.1. Check the docs for the current status before promising features.
- **Not a database or queue**: by default a broker does not store history. If no one is subscribed, a non-retained message is gone. For history you send messages onward to Kafka/Event Hubs and storage.
- **Bridging**: brokers can forward topics to other brokers, e.g. a site broker bridged to a cloud broker.`,
      why: `MQTT is the default protocol for IoT telemetry and is explicitly named in the job. It is light enough for small devices, works over flaky links, lets the cloud push commands to devices behind firewalls (the device opens the outgoing connection), and decouples devices from the many apps that consume their data.`,
      analogy: `The broker is a **radio station switchboard**. Publishers speak on channels (topics). Listeners tune their radios to channels they care about. The speaker doesn't know who is listening, and new listeners can tune in at any time without the speaker changing anything.`,
      code: [
        {
          title: 'Try it in a terminal with Mosquitto (Docker)',
          lang: 'bash',
          code: `# 1. Start a local broker (Mosquitto 2 needs a config to allow anonymous clients)
docker run -d --name mosq -p 1883:1883 eclipse-mosquitto:2 mosquitto -c /mosquitto-no-auth.conf

# 2. Terminal A: subscribe to every telemetry topic of store se-445
docker exec -it mosq mosquitto_sub -h localhost -t 'ikea/v1/se-445/+/+/+/telemetry' -v

# 3. Terminal B: publish one reading
docker exec mosq mosquitto_pub -h localhost -t 'ikea/v1/se-445/b1/f2/z07/telemetry' \\
  -m '{"ts":"2026-03-01T10:00:00Z","temperature_c":22.4}' -q 1`,
        },
        {
          title: 'Same idea in Python (paho-mqtt 2.x, tested against Mosquitto 2)',
          lang: 'python',
          code: `import json
import paho.mqtt.client as mqtt

def on_connect(client, userdata, flags, reason_code, properties):
    print("connected:", reason_code)
    client.subscribe("ikea/v1/se-445/+/+/+/telemetry", qos=1)  # subscribe AFTER connect

def on_message(client, userdata, msg):
    print(msg.topic, json.loads(msg.payload))

# paho-mqtt 2.x: the callback API version is now the FIRST argument
client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="demo-subscriber-01")
client.on_connect = on_connect
client.on_message = on_message
client.connect("localhost", 1883, keepalive=30)
client.loop_forever()   # network loop: handles reads, writes, pings and reconnects`,
        },
      ],
      output: `Terminal A prints \`ikea/v1/se-445/b1/f2/z07/telemetry {"ts":"2026-03-01T10:00:00Z","temperature_c":22.4}\` the moment terminal B publishes. The publisher never knew who was listening — the broker matched the topic against the subscription (the \`+\` wildcards match any single level) and forwarded it.

The Python version does the same. Note two details: subscriptions are made **inside on_connect**, so they are restored automatically after a reconnect, and \`loop_forever()\` runs the network loop that keeps the connection alive.`,
      questions: [
        { q: 'What is MQTT and why is it popular in IoT?', a: 'A lightweight publish/subscribe protocol over TCP with a 2-byte header, one persistent connection per client, QoS delivery guarantees, retained messages and last will. It suits constrained devices and unreliable networks.' },
        { q: 'What does the broker do?', a: 'It authenticates clients, receives every published message, matches its topic against subscriptions and forwards copies; it also manages sessions, retained messages, wills and QoS handshakes.' },
        { q: 'How is MQTT different from HTTP?', a: 'HTTP is request/response, client-initiated, with big headers per request. MQTT keeps one connection open, lets both sides push messages at any time, and decouples senders from receivers through topics.' },
        { q: 'What happens if two clients use the same client id?', a: 'The broker disconnects the older connection (session takeover). Two processes with the same id will keep kicking each other off — use unique ids.' },
        { q: 'Does an MQTT broker store messages?', a: 'Only temporarily: retained messages (last one per topic) and queued messages for persistent sessions. It is not a history store; forward data to Kafka/Event Hubs and a database.' },
      ],
      spoken: `"MQTT is a lightweight publish-subscribe protocol for IoT. Every client opens one long-lived TCP connection to a broker. Devices publish messages to hierarchical topics like site, building, floor, zone, telemetry, and any app that subscribes to a matching topic gets a copy — publishers and subscribers never know about each other. It has a tiny header, delivery guarantees through QoS, retained messages and last-will for offline detection. Because the device opens the connection outwards, the cloud can push commands back without opening firewall ports on site. The broker isn't a database, so I always forward data into a stream and storage."`,
      mistakes: [
        'Subscribing outside on_connect: after a reconnect with a clean session, subscriptions are lost.',
        'Reusing the same client id in two processes, causing endless disconnect/reconnect loops.',
        'Expecting the broker to keep history. Without retained messages or persistent sessions, a message with no subscriber is dropped.',
        'Follow-up trap: "Is MQTT a message queue?" Not exactly: it is pub/sub fan-out. Shared subscriptions (MQTT 5) add queue-like load balancing between consumers.',
      ],
      takeaway: 'MQTT = clients publish to topics on a broker, subscribers receive matching messages; light, push-both-ways and built for flaky networks.',
    },
    {
      id: 'mqtt-topic-design',
      title: 'MQTT Topic Design and Wildcards (+ and #)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Design topics as a stable hierarchy (org/version/site/.../type); + matches one level, # matches the rest; never put changing values in topics.',
      what: `A **topic** is a string of **levels** separated by \`/\`. Good topic design makes subscriptions, security rules and routing simple.

**Wildcards** (only allowed when subscribing, never when publishing):
- \`+\` — matches **exactly one** level. \`ikea/v1/+/b1/temperature\` matches any site.
- \`#\` — matches **zero or more** levels and must be **last**. \`ikea/v1/se-445/#\` matches everything for store se-445 (including \`ikea/v1/se-445\` itself).

A good building hierarchy:

\`\`\`text
ikea/v1/{site}/{building}/{floor}/{zone}/{deviceId}/{messageType}
ikea/v1/se-445/b1/f2/z07/env-01/telemetry
ikea/v1/se-445/b1/f2/z07/env-01/event
ikea/v1/se-445/gw-01/cmd/req          (commands down)
ikea/v1/se-445/status/gw-01           (online/offline, retained)
\`\`\`

Rules of thumb:
- Most general → most specific, left to right.
- Lowercase, no spaces, no special characters, no leading \`/\`.
- Include a **version** (\`v1\`) so you can change the format later.
- Put **identifiers** in the topic (site, device, message type), **values** in the payload.
- Keep commands, telemetry and status on separate branches so access rules are easy.

#### Deeper version
- **Topics starting with \`$\`** (e.g. \`$SYS/...\`) are reserved for brokers and are **not matched** by \`#\` or \`+\` at the first level.
- **ACLs** (access control lists) are written on topics: gateway \`gw-se-445-01\` may publish only \`ikea/v1/se-445/#\` and subscribe only \`ikea/v1/se-445/gw-01/cmd/req\`. A good hierarchy makes least privilege a one-line rule.
- **Cardinality**: putting a timestamp or reading value in the topic creates millions of unique topics and kills broker performance. Avoid it.
- **Device-centric vs space-centric**: should the topic follow the **space** (site/floor/zone) or the **device**? Space hierarchies change (zones get re-drawn) while device ids are stable. A common compromise: \`site/deviceId/type\` in the topic, and the full space mapping in a **metadata service** (Brick/Haystack model) applied downstream.
- **Cloud platform topics are fixed**: Azure IoT Hub uses \`devices/{deviceId}/messages/events/\` for telemetry and \`devices/{deviceId}/messages/devicebound/#\` for commands; AWS IoT Core lets you choose topics but reserves \`$aws/...\` for shadows and jobs. Your logical hierarchy then goes into **message properties** or the payload.
- **Sparkplug B** defines a fixed namespace: \`spBv1.0/{group_id}/{message_type}/{edge_node_id}/{device_id}\` with message types like NBIRTH, NDATA, NDEATH, DBIRTH, DDATA, DCMD.`,
      why: `Topic structure is hard to change after hundreds of sites go live: subscriptions, ACLs, routing rules and dashboards all depend on it. Interviewers like this question because it tests both MQTT knowledge and system-design thinking.`,
      analogy: `Topics are like **folder paths** on a shared drive: \`Company/Sweden/Store445/Floor2/\`. \`+\` is "any one folder at this level" and \`#\` is "this folder and everything inside it". You'd never put today's temperature in a folder name — you'd put it in a file.`,
      code: [
        {
          title: 'Topic matching rules implemented in plain Python (runnable)',
          lang: 'python',
          code: `def matches(sub: str, topic: str) -> bool:
    """Return True if an MQTT subscription filter matches a concrete topic."""
    s, t = sub.split("/"), topic.split("/")
    if topic.startswith("$") and s[0] in ("+", "#"):
        return False                      # wildcards never match $SYS-style topics at level 1
    for i, level in enumerate(s):
        if level == "#":
            return True                   # matches this level and everything below (even nothing)
        if i >= len(t):
            return False
        if level != "+" and level != t[i]:
            return False
    return len(s) == len(t)

tests = [
    ("ikea/v1/+/b1/f2/z07/env-01/telemetry", "ikea/v1/se-445/b1/f2/z07/env-01/telemetry"),
    ("ikea/v1/se-445/#",                     "ikea/v1/se-445/b1/f2/z07/env-01/telemetry"),
    ("ikea/v1/se-445/#",                     "ikea/v1/se-445"),
    ("ikea/v1/+/telemetry",                  "ikea/v1/se-445/b1/telemetry"),
    ("ikea/v1/se-445/+/+/+/+/telemetry",     "ikea/v1/se-445/b1/f2/z07/env-01/event"),
    ("#",                                    "$SYS/broker/clients/connected"),
]
for sub, topic in tests:
    print(f"{str(matches(sub, topic)):5}  {sub:38} vs {topic}")`,
        },
      ],
      output: `\`\`\`text
True   ikea/v1/+/b1/f2/z07/env-01/telemetry   vs ikea/v1/se-445/b1/f2/z07/env-01/telemetry
True   ikea/v1/se-445/#                       vs ikea/v1/se-445/b1/f2/z07/env-01/telemetry
True   ikea/v1/se-445/#                       vs ikea/v1/se-445
False  ikea/v1/+/telemetry                    vs ikea/v1/se-445/b1/telemetry
False  ikea/v1/se-445/+/+/+/+/telemetry       vs ikea/v1/se-445/b1/f2/z07/env-01/event
False  #                                      vs $SYS/broker/clients/connected
\`\`\`

\`+\` replaces exactly one level, so \`ikea/v1/+/telemetry\` does not match a topic with two levels in between. \`#\` also matches the parent itself. The last line shows that \`#\` does not match \`$SYS\` topics.`,
      questions: [
        { q: 'What is the difference between + and #?', a: '`+` matches exactly one topic level and can appear anywhere; `#` matches zero or more levels and must be the last character of the filter.' },
        { q: 'Can you publish to a topic with a wildcard?', a: 'No. Wildcards are only valid in subscription filters; a publish must use a concrete topic.' },
        { q: 'How would you design topics for 400 stores?', a: 'A versioned hierarchy like `ikea/v1/{site}/{deviceId}/{type}` (telemetry, event, status, cmd), lowercase, no values in topics, with full space context in a metadata service. ACLs per site/gateway follow the hierarchy.' },
        { q: 'Why not put the sensor value or timestamp in the topic?', a: 'It creates unbounded topic cardinality, which hurts broker memory and routing, and makes subscriptions and ACLs meaningless. Values belong in the payload.' },
      ],
      spoken: `"I design MQTT topics as a stable hierarchy from general to specific — something like org, version, site, device, then message type such as telemetry, event, status or command. Identifiers go in the topic, values go in the payload, and I include a version so I can evolve it. Subscribers use plus to match one level and hash to match everything below. The hierarchy also drives security: each gateway may only publish under its own site and subscribe to its own command topic. Because zones get re-drawn, I keep the detailed space mapping in a metadata model rather than baking every floor and zone into the topic."`,
      mistakes: [
        'Leading slash (`/ikea/...`) creates an empty first level and confuses wildcards.',
        'Putting changing data (timestamps, values, user names) in topics.',
        'Subscribing to `#` in production consumers — you get everything, including future message types you cannot parse.',
        'Follow-up trap: "Does `a/#` match `a`?" Yes — `#` matches zero or more levels, including the parent level itself.',
      ],
      takeaway: 'Topics are stable addresses, not data: versioned hierarchy, ids in the topic, values in the payload, wildcards only for subscribing.',
    },
    {
      id: 'mqtt-qos',
      title: 'MQTT QoS 0, 1 and 2',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'QoS 0 = at most once, QoS 1 = at least once (duplicates possible), QoS 2 = exactly once (slowest); QoS is per hop, so make consumers idempotent.',
      what: `**QoS (Quality of Service)** is the delivery guarantee for one message between a client and the broker.

- **QoS 0 — at most once.** Send and forget. No acknowledgement. The message may be lost. Fastest, cheapest.
- **QoS 1 — at least once.** The receiver replies with **PUBACK**. If the sender doesn't get it, it resends (with the DUP flag). The message arrives, but **maybe more than once**.
- **QoS 2 — exactly once.** A four-step handshake (PUBLISH → PUBREC → PUBREL → PUBCOMP) guarantees one delivery. Slowest and heaviest; not supported by every cloud platform.

Typical choices in buildings:
- Frequent sensor telemetry → **QoS 0 or 1** (a lost reading is usually fine; QoS 1 if the gateway buffers).
- Alarms, meter readings for billing, commands → **QoS 1** with **idempotent** handling (ignore duplicates by id).
- QoS 2 → rarely needed; duplicates are cheaper to handle in the application.

#### Deeper version
- **QoS is per hop**, not end-to-end. Publisher → broker uses the publisher's QoS; broker → subscriber uses the **lower** of the publish QoS and the subscription QoS. Publishing with QoS 2 and subscribing with QoS 0 gives QoS 0 delivery.
- "Exactly once" only covers the MQTT hop. Once the message goes into Kafka, Spark and a database, you need **idempotent writes** anyway (MERGE on a key such as deviceId + ts or deviceId + seq). That is why most architects choose QoS 1 + dedup.
- **Platform limits**: Azure IoT Hub supports QoS 0 and 1 (QoS 2 is not supported). AWS IoT Core supports QoS 0 and 1 (no QoS 2). Mosquitto, EMQX and HiveMQ support all three.
- **In-flight window**: clients limit the number of unacknowledged QoS 1/2 messages (in paho: \`max_inflight_messages_set\`, default 20). A slow network plus a small window limits throughput.
- QoS 1/2 messages for **offline persistent-session** subscribers are queued by the broker (bounded by broker limits); QoS 0 messages may be dropped.
- Ordering: MQTT guarantees order per topic per QoS level between one client and the broker under normal conditions, but retries and reconnects can reorder or duplicate from the application's point of view — use timestamps and sequence numbers.`,
      why: `Choosing QoS is a classic trade-off question: reliability vs latency, bandwidth and battery. Showing that you know QoS is per hop and that you still need idempotent consumers shows real-world experience.`,
      analogy: `- **QoS 0** is a normal postcard: you drop it in the box and hope.
- **QoS 1** is a letter where the receiver must text "got it". If you don't get the text, you send another copy — they may end up with two.
- **QoS 2** is registered mail with a two-step signature process: slow and costly, but exactly one copy is handed over.`,
      code: [
        {
          title: 'Idempotent consumer: QoS 1 duplicates handled by (device, seq) (runnable)',
          lang: 'python',
          code: `from collections import OrderedDict

class Deduper:
    """Remembers the last N message keys so redelivered QoS 1 messages are ignored."""
    def __init__(self, max_keys=100_000):
        self.seen = OrderedDict()
        self.max_keys = max_keys

    def is_new(self, key) -> bool:
        if key in self.seen:
            return False
        self.seen[key] = True
        if len(self.seen) > self.max_keys:
            self.seen.popitem(last=False)   # forget the oldest key
        return True

incoming = [  # what a QoS 1 subscriber might really receive after a reconnect
    {"device": "meter-01", "seq": 100, "kwh": 12.5},
    {"device": "meter-01", "seq": 101, "kwh": 12.7},
    {"device": "meter-01", "seq": 101, "kwh": 12.7},   # redelivery (DUP)
    {"device": "meter-02", "seq": 101, "kwh": 8.0},    # same seq, other device: new
]
d, total = Deduper(), 0.0
for m in incoming:
    if d.is_new((m["device"], m["seq"])):
        total += m["kwh"]
    else:
        print("duplicate ignored:", m)
print("total kWh:", total)`,
        },
        {
          title: 'Choosing QoS per message type in paho-mqtt 2.x (illustrative)',
          lang: 'python',
          code: `# client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="gw-se-445-01") ... connected
client.publish("ikea/v1/se-445/env-01/telemetry", payload, qos=0)   # frequent, loss-tolerant
client.publish("ikea/v1/se-445/meter-01/telemetry", payload, qos=1) # billing data: at least once
info = client.publish("ikea/v1/se-445/ahu-1/event", alarm_json, qos=1)
info.wait_for_publish(timeout=5)   # block until PUBACK received (or timeout)
print(info.is_published())`,
        },
      ],
      output: `\`\`\`text
duplicate ignored: {'device': 'meter-01', 'seq': 101, 'kwh': 12.7}
total kWh: 33.2
\`\`\`

Without deduplication the total would be 45.9 kWh — the redelivered message would be counted twice. Note that the key must include the **device**: \`seq\` 101 from meter-02 is a different message. In a lakehouse the same idea is a \`MERGE\` or \`dropDuplicates\` on \`(device_id, seq)\` or \`(device_id, ts)\`.`,
      questions: [
        { q: 'Explain QoS 0, 1 and 2.', a: 'QoS 0: at most once, no ack. QoS 1: at least once, PUBACK with retries, duplicates possible. QoS 2: exactly once via PUBLISH/PUBREC/PUBREL/PUBCOMP, slowest.' },
        { q: 'If I publish with QoS 2 and subscribe with QoS 0, what do I get?', a: 'QoS 0 delivery to the subscriber. The broker delivers at the minimum of the publish QoS and the subscription QoS.' },
        { q: 'Which QoS would you use for sensor telemetry and for commands?', a: 'Telemetry: QoS 0 or 1 depending on importance and buffering. Commands and alarms: QoS 1 with a unique id so the receiver can ignore duplicates, plus an application-level acknowledgement.' },
        { q: 'Why not always use QoS 2?', a: 'It doubles round-trips, uses more battery and bandwidth, is not supported by Azure IoT Hub or AWS IoT Core, and only covers the MQTT hop — you still need idempotency downstream.' },
      ],
      spoken: `"QoS 0 is at most once — fire and forget. QoS 1 is at least once — the receiver acks with PUBACK and the sender retries, so duplicates can happen. QoS 2 is exactly once using a four-step handshake, but it's slow and not supported on IoT Hub or AWS IoT Core. QoS is per hop, and the subscriber gets the lower of the publish and subscription QoS. In practice I use QoS 0 or 1 for telemetry and QoS 1 for alarms, meter data and commands, and I make consumers idempotent using a device id plus sequence number, because duplicates can also come from retries further down the pipeline."`,
      mistakes: [
        'Believing QoS 2 gives end-to-end exactly-once into the database. It only covers one MQTT hop.',
        'Using QoS 1 without deduplication, then double counting energy.',
        'Deduplicating on sequence number alone instead of (device, seq).',
        'Follow-up trap: "Does QoS guarantee the message is processed?" No — PUBACK means the broker (or client) received it, not that your app processed it successfully.',
      ],
      takeaway: 'Use QoS 1 for anything important and design idempotent consumers; QoS is per hop, not end to end.',
    },
    {
      id: 'mqtt-retained-lwt-sessions',
      title: 'MQTT Retained Messages, Last Will, Sessions and Keep-Alive',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Retained = broker keeps the last value per topic; Last Will = broker publishes "I died" for you; persistent sessions queue messages; keep-alive detects dead connections.',
      what: `Four MQTT features you must know:

**1. Retained message** — when you publish with \`retain=True\`, the broker **stores the last message** on that topic and immediately sends it to any **new** subscriber. Great for "current state" (is the gateway online? what is the current setpoint?). Only **one** retained message per topic; a new one replaces it; publishing an **empty payload** with retain deletes it.

**2. Last Will and Testament (LWT)** — when connecting, a client gives the broker a "will" message (topic + payload). If the client disappears **without** a clean DISCONNECT (power cut, network loss, crash), the broker publishes the will for it. Typical: will = \`{"online": false}\` on \`.../status/gw-01\`, retained.

**3. Sessions (clean vs persistent)**:
- **Clean session** (\`clean_session=True\` in MQTT 3.1.1 / \`clean_start=True\` in MQTT 5): the broker forgets subscriptions and queued messages when the client disconnects.
- **Persistent session** (\`clean_session=False\`): the broker remembers the client's subscriptions and **queues QoS 1/2 messages** while it is offline, delivering them on reconnect. Requires a **stable client id**.

**4. Keep-alive** — the maximum seconds between packets. If nothing else is sent, the client sends PINGREQ and the broker answers PINGRESP. If the broker hears nothing for about **1.5 × keep-alive**, it considers the client dead, closes the connection and publishes its will.

#### Deeper version
The standard **online/offline pattern** (sometimes called "birth and death"):
1. Connect with a will: topic \`.../status/gw-01\`, payload \`{"online": false}\`, QoS 1, **retain=True**.
2. Right after connecting, publish \`{"online": true}\` to the same topic, retained.
3. On a clean shutdown, publish \`{"online": false}\` yourself (the will is **not** sent on a normal DISCONNECT).
Any dashboard subscribing later instantly gets the current status thanks to retain.

More details:
- MQTT 5 adds **Will Delay Interval** (wait before publishing the will — avoids flapping on short reconnects) and **Session Expiry Interval** (how long the broker keeps a persistent session; in MQTT 3.1.1 it was "forever" or "never").
- Keep-alive trade-off: short = faster offline detection but more traffic and battery; long = cheaper but slower detection. 30–60 s is common for powered gateways; mobile/cellular networks with NAT timeouts may need shorter.
- Retained messages are **not history** — one value per topic. Don't use them as a data store.
- Avoid retaining **commands**: a device reconnecting later would receive and execute an old command.
- Persistent sessions + offline devices = broker memory growth; set queue limits and session expiry.`,
      why: `Knowing whether each gateway and device is online is the first thing operations needs across hundreds of sites. LWT + retained status gives it nearly for free. Persistent sessions mean a consumer restart doesn't lose alarms. Interviewers use these to check you have actually built something with MQTT.`,
      analogy: `- **Retained message** is the "current status" sign on a shop door: anyone who walks up sees the latest sign, not a history.
- **Last Will** is a letter you leave with a lawyer: "if I vanish, tell everyone I'm gone".
- **Persistent session** is a mailbox at the post office that collects your letters while you are on holiday.
- **Keep-alive** is a night-shift guard who must radio in every 30 minutes; if the radio is silent too long, the control room assumes something happened.`,
      code: [
        {
          title: 'Online/offline status with LWT + retained (paho-mqtt 2.x, tested against Mosquitto 2)',
          lang: 'python',
          code: `import json
import threading
import paho.mqtt.client as mqtt

GW = "gw-se-445-01"
STATUS = f"ikea/v1/se-445/status/{GW}"
connected = threading.Event()

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code.is_failure:
        print("connect failed:", reason_code)
        return
    # "birth" message: retained so late subscribers see the current state
    client.publish(STATUS, json.dumps({"online": True}), qos=1, retain=True)
    client.subscribe(f"ikea/v1/se-445/{GW}/cmd/req", qos=1)
    connected.set()

client = mqtt.Client(
    mqtt.CallbackAPIVersion.VERSION2,
    client_id=GW,              # stable id -> needed for a persistent session
    clean_session=False,       # MQTT 3.1.1: keep subscriptions + queue QoS1 msgs while offline
)
# "death" message: the BROKER publishes this if we vanish without DISCONNECT
client.will_set(STATUS, json.dumps({"online": False}), qos=1, retain=True)
client.on_connect = on_connect
client.reconnect_delay_set(min_delay=1, max_delay=120)   # exponential backoff
client.connect("localhost", 1883, keepalive=30)           # broker declares us dead after ~45 s silence
client.loop_start()
connected.wait(timeout=10)   # connect is asynchronous: wait for on_connect before publishing
# ... publish telemetry ...
# Clean shutdown: the will is NOT sent on a normal disconnect, so publish offline ourselves
client.publish(STATUS, json.dumps({"online": False}), qos=1, retain=True).wait_for_publish(5)
client.disconnect()
client.loop_stop()`,
        },
        {
          title: 'Check it from the command line',
          lang: 'bash',
          code: `# A brand-new subscriber immediately receives the retained status (-v prints the topic)
mosquitto_sub -h localhost -t 'ikea/v1/+/status/#' -v
# ikea/v1/se-445/status/gw-se-445-01 {"online": false}

# Delete a retained message: publish an empty payload with retain (-r) and -n (null message)
mosquitto_pub -h localhost -t 'ikea/v1/se-445/status/gw-old' -r -n`,
        },
      ],
      output: `When the gateway connects it publishes \`{"online": true}\` retained. If the power fails, the broker notices missing keep-alive pings after roughly 45 seconds and publishes the will \`{"online": false}\`, retained. A monitoring dashboard that starts later still gets the latest status immediately. I tested this exact pattern by killing a client process without DISCONNECT — a fresh subscriber then received \`{"online": false}\` with the retain flag set.

Because \`clean_session=False\` and the client id is stable, commands sent while the gateway was offline (QoS 1) are queued by the broker and delivered when it reconnects — which is why commands also need an expiry time.`,
      questions: [
        { q: 'What is a retained message?', a: 'The broker stores the last message published with retain=true on a topic and sends it immediately to new subscribers. Only one per topic; an empty retained payload deletes it.' },
        { q: 'What is Last Will and Testament?', a: 'A message the client registers at connect time; the broker publishes it if the client disconnects ungracefully (no DISCONNECT). Used for offline detection.' },
        { q: 'Is the will sent when a client disconnects normally?', a: 'No (in MQTT 3.1.1, and in MQTT 5 unless the client disconnects with reason code 0x04 "Disconnect with Will Message"). Publish an offline status yourself before a clean disconnect.' },
        { q: 'Clean vs persistent session?', a: 'Clean: broker forgets subscriptions and queued messages on disconnect. Persistent: broker keeps subscriptions and queues QoS 1/2 messages for the client id until it returns (bounded by session expiry in MQTT 5).' },
        { q: 'How does keep-alive work?', a: 'The client must send some packet within the keep-alive interval (PINGREQ if idle). If the broker hears nothing for 1.5× the interval, it drops the connection and publishes the will.' },
      ],
      spoken: `"Retained messages make the broker keep the last value on a topic and give it to new subscribers, which is perfect for current state like online status or a setpoint. Last Will is a message the broker publishes on the client's behalf if it disappears without a clean disconnect. I combine them: connect with a retained will saying offline, then publish a retained online message, and publish offline myself on clean shutdown. Persistent sessions with a stable client id let the broker queue QoS 1 messages while a consumer is offline, and keep-alive — usually 30 to 60 seconds — is how the broker detects dead connections."`,
      mistakes: [
        'Retaining commands — a device reconnecting days later executes an old command.',
        'Using retained messages as a history store (only the last value survives).',
        'Expecting the LWT on a clean disconnect.',
        'Persistent session with a random client id on every start — the session is never reused and the broker fills up with orphaned sessions.',
        'Follow-up trap: "A gateway flaps offline/online every few seconds on a bad link — how do you stop alert storms?" Use MQTT 5 Will Delay Interval and debounce status changes downstream (e.g. alert only if offline > 5 minutes).',
      ],
      takeaway: 'Retained = latest state, LWT = automatic offline notice, persistent session = queue while away, keep-alive = how death is detected.',
    },
    {
      id: 'mqtt-5-and-brokers',
      title: 'MQTT 5 Features, Brokers (Mosquitto, EMQX, HiveMQ) and MQTT over TLS / WebSockets',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'MQTT 5 adds reason codes, user properties, message/session expiry, shared subscriptions and request/response; choose a broker by scale, clustering and ops needs; always use TLS on 8883.',
      what: `**MQTT 5** (2019) keeps the same model as 3.1.1 but adds features that matter in real systems:
- **Reason codes** on every ack — you learn *why* something failed (not authorised, quota exceeded) instead of a silent disconnect.
- **User properties** — key/value headers on a message (like HTTP headers), e.g. \`schema=telemetry.v2\`.
- **Message expiry interval** — the broker drops a queued message after N seconds (great for commands).
- **Session expiry interval** — how long a persistent session lives after disconnect.
- **Shared subscriptions** — \`$share/{group}/topic\`: messages are load-balanced across consumers in a group (like Kafka consumer groups), instead of every subscriber getting a copy.
- **Request/response** — **Response Topic** and **Correlation Data** properties standardise "send a command and wait for the answer".
- **Topic aliases** (replace long topics with a number to save bytes), **flow control** (receive maximum), **content type**, **will delay**.

**Brokers:**
- **Mosquitto** — small, single-node, open source (Eclipse). Perfect for a site/edge broker or development.
- **EMQX** — clustered, very high scale, rules engine and data bridges (to Kafka, databases). Open-source and enterprise editions; check the current licence terms for the version you choose.
- **HiveMQ** — enterprise, clustered, strong Kafka extension and tooling; also a free Community Edition and a cloud service.
- **VerneMQ**, **NanoMQ** (edge), and **managed**: Azure IoT Hub (device-focused MQTT subset), Azure Event Grid MQTT broker, AWS IoT Core.

**Security on the wire:**
- **MQTT over TLS** — port **8883**. Encrypts traffic and lets the client verify the broker's certificate; with **mutual TLS** the broker also verifies the client's X.509 certificate.
- **MQTT over WebSockets** — MQTT inside a WebSocket connection (often port **443** with TLS, path like \`/mqtt\`). Used by browsers (a React dashboard can subscribe directly with MQTT.js) and to pass through corporate firewalls that only allow HTTPS.

#### Deeper version
- Managed platforms often implement **subsets**: Azure IoT Hub supports MQTT 3.1.1, QoS 0/1, fixed topic names, no retained messages in the normal sense, and no arbitrary pub/sub between devices — it is a device gateway, not a general broker. AWS IoT Core supports MQTT 3.1.1 and MQTT 5, QoS 0/1, retained messages (with limits). Always verify current limits in the docs.
- **Broker choice factors**: number of concurrent connections, messages/sec, clustering and HA, persistence, auth integrations (X.509, JWT, LDAP), ACL model, bridges to Kafka/Event Hubs, observability (Prometheus metrics), and who operates it (managed vs self-hosted on Kubernetes).
- **Edge + cloud pattern**: a Mosquitto/NanoMQ broker on each site's edge box (local apps keep working offline), bridged to a central cloud broker or IoT Hub.
- **Shared subscriptions** are the scaling answer for "one consumer can't keep up": run N consumers in \`$share/ingest/ikea/v1/+/+/telemetry\`.`,
      why: `You'll have to pick a broker/platform and justify it, and you'll use MQTT 5 features like message expiry for commands and shared subscriptions for scaling ingestion. TLS and WebSockets come up in every security and front-end conversation.`,
      analogy: `MQTT 3.1.1 is a basic post service. MQTT 5 adds **tracking codes** (reason codes), **labels on envelopes** (user properties), **"destroy if not delivered by Friday"** stamps (message expiry), and a **shared inbox for a team** where each letter goes to one free worker (shared subscriptions).`,
      code: [
        {
          title: 'MQTT 5 with paho-mqtt 2.x: session expiry, message expiry, request/response (tested against Mosquitto 2)',
          lang: 'python',
          code: `import json
import paho.mqtt.client as mqtt
from paho.mqtt.properties import Properties
from paho.mqtt.packettypes import PacketTypes

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="cloud-cmd-svc",
                     protocol=mqtt.MQTTv5)

connect_props = Properties(PacketTypes.CONNECT)
connect_props.SessionExpiryInterval = 3600          # keep my session 1 h after disconnect
# MQTT 5: clean_start replaces clean_session and is passed to connect()
client.connect("localhost", 1883, keepalive=30, clean_start=False, properties=connect_props)
client.loop_start()

cmd_props = Properties(PacketTypes.PUBLISH)
cmd_props.MessageExpiryInterval = 60                 # drop if not delivered within 60 s
cmd_props.ContentType = "application/json"
cmd_props.ResponseTopic = "ikea/v1/se-445/gw-01/cmd/res"
cmd_props.CorrelationData = b"cmd-7f3a"              # match the reply to this request
cmd_props.UserProperty = [("schema", "setpoint.v1")]

command = {"action": "set_setpoint", "point": "z07_temp_sp", "value": 21.0}
client.publish("ikea/v1/se-445/gw-01/cmd/req", json.dumps(command), qos=1,
               properties=cmd_props).wait_for_publish(5)
# The gateway replies on ResponseTopic and copies CorrelationData into its reply.`,
        },
        {
          title: 'Mosquitto config: TLS on 8883 with client certificates, WebSockets on 443',
          lang: 'ini',
          code: `# /mosquitto/config/mosquitto.conf
listener 8883
cafile   /mosquitto/certs/ca.crt
certfile /mosquitto/certs/server.crt
keyfile  /mosquitto/certs/server.key
require_certificate true          # mutual TLS: clients must present a cert signed by our CA
use_identity_as_username true     # the cert CN becomes the username used in ACLs
acl_file /mosquitto/config/acl

listener 443
protocol websockets
cafile   /mosquitto/certs/ca.crt
certfile /mosquitto/certs/server.crt
keyfile  /mosquitto/certs/server.key

# /mosquitto/config/acl  (%u = username, i.e. the cert CN like gw-se-445-01)
# pattern write ikea/v1/+/status/%u
# pattern read  ikea/v1/+/%u/cmd/req`,
        },
      ],
      output: `The Python client connects with MQTT 5, asks the broker to keep its session for an hour, and publishes a command that **expires after 60 seconds** if the gateway is offline — so it is never applied late. The Response Topic and Correlation Data let the command service match the gateway's reply to the original request (I verified the properties arrive intact at the subscriber).

The Mosquitto config enables TLS with **client certificates** on 8883, maps each certificate's common name to a username, and uses ACL patterns so each gateway can only write its own status and read its own command topic. A second listener serves MQTT over WebSockets on 443 for browsers.`,
      questions: [
        { q: 'Name some MQTT 5 features and why they matter.', a: 'Reason codes (debuggable failures), user properties (metadata headers), message expiry (no stale commands), session expiry (bounded persistent sessions), shared subscriptions (load-balanced consumers), request/response properties, topic aliases.' },
        { q: 'What is a shared subscription?', a: 'A subscription like `$share/group1/topic` where each message goes to only one member of the group, load-balancing work across consumers.' },
        { q: 'How would you choose between Mosquitto, EMQX, HiveMQ and IoT Hub?', a: 'Mosquitto for single-node edge/dev; EMQX or HiveMQ for clustered high-scale self-managed brokers with Kafka bridges; Azure IoT Hub / AWS IoT Core when you want managed device identity, provisioning, twins and integration with the cloud ecosystem and can live with their MQTT subset.' },
        { q: 'Why use MQTT over WebSockets?', a: 'Browsers cannot open raw TCP sockets, and many corporate networks only allow HTTPS on 443. WebSockets on 443 lets a React dashboard or a restricted site connect.' },
      ],
      spoken: `"MQTT 5 keeps the same pub/sub model but adds what we missed in production: reason codes, user properties like headers, message expiry so commands don't arrive stale, session expiry, shared subscriptions to load-balance consumers, and response-topic plus correlation data for request/response. For brokers, I'd use Mosquitto or NanoMQ at the edge, EMQX or HiveMQ for a self-managed clustered broker, or IoT Hub or AWS IoT Core when I want managed identity, provisioning and twins and can accept their MQTT subset. Always TLS on 8883, ideally mutual TLS with X.509 per gateway, and WebSockets on 443 for browsers or firewalls."`,
      mistakes: [
        'Assuming Azure IoT Hub is a full MQTT broker; it supports a device-oriented subset (fixed topics, QoS 0/1).',
        'Running MQTT on 1883 without TLS across the internet.',
        'Scaling consumers by adding normal subscribers — each gets every message (duplicates), not a share.',
        'Follow-up trap: "In paho 2.x where does clean_start go?" For MQTT 5 it is a `connect()` argument; `clean_session` is a constructor argument for MQTT 3.1.1 only.',
      ],
      takeaway: 'MQTT 5 adds production essentials (expiry, reason codes, shared subs); pick the broker by scale and ops, and always run TLS.',
    },
    {
      id: 'paho-mqtt-python',
      title: 'Writing an MQTT Client in Python with paho-mqtt 2.x',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'paho-mqtt 2.x requires CallbackAPIVersion, has new callback signatures with reason codes and properties, and needs a network loop; subscribe in on_connect and keep callbacks fast.',
      what: `**paho-mqtt** is the standard Python MQTT client (Eclipse project). Version **2.0** (released February 2024) changed the API, and many blog posts still show the old 1.x style — be careful.

What changed in 2.x:
- The constructor needs a **callback API version** first: \`mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="...")\`. (\`VERSION1\` still works but is deprecated.)
- **Callback signatures** now include \`reason_code\` and \`properties\` for both MQTT 3.1.1 and 5:
  - \`on_connect(client, userdata, flags, reason_code, properties)\`
  - \`on_disconnect(client, userdata, disconnect_flags, reason_code, properties)\`
  - \`on_subscribe(client, userdata, mid, reason_code_list, properties)\`
  - \`on_publish(client, userdata, mid, reason_code, properties)\`
  - \`on_message(client, userdata, msg)\` — unchanged.
- \`reason_code\` is a \`ReasonCode\` object; check \`reason_code.is_failure\` instead of comparing \`rc == 0\`.

The **network loop** must run, or nothing is sent or received:
- \`loop_forever()\` — blocks; good for a dedicated subscriber process; reconnects automatically.
- \`loop_start()\` / \`loop_stop()\` — runs the loop in a background thread; good when your main thread does other work (e.g. polling BACnet).

#### Deeper version
Production checklist for a gateway or consumer:
- **Subscribe in \`on_connect\`** so subscriptions are restored after reconnects.
- **Never block in callbacks** (no slow DB writes or HTTP calls in \`on_message\`): callbacks run on the network thread; blocking stops keep-alives and causes disconnects. Put messages on a \`queue.Queue\` and process them in worker threads.
- **Reconnect with backoff**: \`reconnect_delay_set(min_delay=1, max_delay=120)\`; loop_forever/loop_start handle reconnects. Add jitter at fleet level so 400 gateways don't reconnect at the same second after a broker restart.
- **TLS**: \`client.tls_set(ca_certs="ca.pem", certfile="gw.crt", keyfile="gw.key")\`, then connect to port 8883.
- **Auth**: \`client.username_pw_set(user, password)\` (or tokens/SAS for some platforms).
- \`publish()\` returns an \`MQTTMessageInfo\`; \`wait_for_publish(timeout)\` blocks until the QoS 1 PUBACK; \`is_published()\` checks.
- \`max_queued_messages_set()\` limits the client's outgoing queue while offline — but paho's queue is **in memory**, so a gateway restart loses it. For real store-and-forward, buffer to disk (SQLite) yourself.
- For async code, **aiomqtt** (formerly asyncio-mqtt) wraps paho with an asyncio API.`,
      why: `Python at intermediate level is required, and "write a small MQTT subscriber/publisher" is a realistic live-coding or take-home task. Using the old 1.x callback signatures in 2026 is a red flag to an interviewer who has upgraded recently.`,
      analogy: `paho's network loop is like a receptionist. If no receptionist is at the desk (no loop running), calls go unanswered. If the receptionist personally does every slow task a caller asks for (blocking in callbacks), nobody answers the phone in the meantime and callers hang up (keep-alive timeouts). The fix: the receptionist writes the task on a ticket (queue) and hands it to the back office (worker thread).`,
      code: [
        {
          title: 'Robust subscriber: callbacks enqueue, a worker processes (paho-mqtt 2.x, tested against Mosquitto 2)',
          lang: 'python',
          code: `import json
import queue
import threading
import paho.mqtt.client as mqtt

work = queue.Queue(maxsize=10_000)

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code.is_failure:
        print("connect failed:", reason_code)      # e.g. "Not authorized"
        return
    print("connected, session present:", flags.session_present)
    client.subscribe([("ikea/v1/+/+/telemetry", 1), ("ikea/v1/+/status/#", 1)])

def on_disconnect(client, userdata, disconnect_flags, reason_code, properties):
    print("disconnected:", reason_code)            # loop will reconnect with backoff

def on_message(client, userdata, msg):
    try:
        work.put_nowait((msg.topic, msg.payload))   # fast: no I/O on the network thread
    except queue.Full:
        print("backpressure: dropping", msg.topic)   # or pause/alert

def worker():
    while True:
        topic, payload = work.get()
        try:
            data = json.loads(payload)
            site = topic.split("/")[2]
            print(site, data)                          # real code: batch-insert into storage
        except (ValueError, IndexError) as e:
            print("bad message on", topic, e)          # real code: dead-letter it
        finally:
            work.task_done()

threading.Thread(target=worker, daemon=True).start()

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="ingest-worker-01",
                     clean_session=False)
client.on_connect, client.on_disconnect, client.on_message = on_connect, on_disconnect, on_message
# client.tls_set(ca_certs="ca.pem", certfile="ingest.crt", keyfile="ingest.key")  # port 8883 in prod
client.reconnect_delay_set(min_delay=1, max_delay=60)
client.connect("localhost", 1883, keepalive=30)
client.loop_forever()`,
        },
        {
          title: 'Old 1.x style you will see online — do NOT copy into 2.x code',
          lang: 'python',
          code: `# paho-mqtt 1.x (outdated):
client = mqtt.Client("my-id")                 # 2.x: first arg must be CallbackAPIVersion
def on_connect(client, userdata, flags, rc):  # 2.x VERSION2: (..., flags, reason_code, properties)
    if rc == 0: ...                            # 2.x: use reason_code.is_failure
def on_disconnect(client, userdata, rc): ...  # 2.x: (..., disconnect_flags, reason_code, properties)`,
        },
      ],
      output: `When a message arrives, \`on_message\` only puts it on a queue and returns immediately, so the network thread keeps sending keep-alive pings. The worker thread parses JSON, extracts the site from the topic (\`ikea/v1/se-445/...\` → \`se-445\`) and processes it; bad messages are logged instead of crashing the client. If the broker restarts, \`on_disconnect\` prints the reason, the loop reconnects with backoff, \`on_connect\` re-subscribes, and because \`clean_session=False\` with a stable id, QoS 1 messages sent meanwhile are delivered.`,
      questions: [
        { q: 'What changed in paho-mqtt 2.0?', a: 'The Client constructor requires a CallbackAPIVersion; with VERSION2 callbacks receive reason_code objects and properties for both MQTT versions (on_connect, on_disconnect, on_subscribe, on_publish signatures changed).' },
        { q: 'loop_forever vs loop_start?', a: 'loop_forever blocks the calling thread and handles reconnects — good for a pure subscriber. loop_start runs the loop in a background thread so the main thread can do other work; call loop_stop at shutdown.' },
        { q: 'Why should on_message not write to the database directly?', a: 'Callbacks run on the network thread. Slow I/O blocks keep-alives and message processing, causing disconnects and backlog. Enqueue and process in workers, ideally in batches.' },
        { q: 'Does paho buffer messages when offline?', a: 'Only in memory (configurable with max_queued_messages_set), which is lost on restart. For guaranteed store-and-forward on a gateway, persist to disk yourself.' },
      ],
      spoken: `"For Python I use paho-mqtt 2.x. The big change from 1.x is that you pass CallbackAPIVersion.VERSION2 to the constructor and callbacks receive reason codes and properties, so on_connect is client, userdata, flags, reason_code, properties. I subscribe inside on_connect so reconnects restore subscriptions, set reconnect backoff, use TLS on 8883, and keep callbacks tiny — on_message just puts the message on a queue and a worker thread parses and batches writes. On a gateway I don't rely on paho's in-memory queue for offline buffering; I persist to SQLite so nothing is lost on reboot."`,
      mistakes: [
        'Copying 1.x examples: `mqtt.Client("id")` and `on_connect(client, userdata, flags, rc)` — breaks or behaves differently in 2.x.',
        'Forgetting to start the loop, so publishes never leave and callbacks never fire.',
        'Doing blocking work in on_message, causing keep-alive timeouts.',
        'Follow-up trap: "Is paho thread-safe?" Publishing from another thread while loop_start runs is fine in practice and common; heavy multi-threaded designs often prefer one client per process or an asyncio wrapper like aiomqtt.',
      ],
      takeaway: 'paho 2.x = CallbackAPIVersion.VERSION2, reason-code callbacks, subscribe in on_connect, never block the loop, persist your own offline buffer.',
    },
    {
      id: 'bacnet',
      title: 'BACnet: Objects, Properties, Devices, Who-Is/I-Am, COV and Reading Present-Value',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'BACnet is the standard building-automation protocol: devices contain objects (AI, AO, BV...) with properties (present-value, units); you discover with Who-Is, read with ReadProperty and subscribe with COV.',
      what: `**BACnet** (Building Automation and Control networks) is the most common open protocol in building automation. It is a standard (ASHRAE 135, also ISO 16484-5). Most modern BMS controllers speak it.

The data model, in simple words:
- **Device** — one controller on the network, with a unique **device instance number** (e.g. 1001) across the whole BACnet network.
- **Object** — one thing inside a device, identified by **type + instance**:
  - **AI / AO / AV** — Analog Input / Output / Value (numbers: temperature, valve %, setpoint).
  - **BI / BO / BV** — Binary Input / Output / Value (on/off: fan status, pump command).
  - **MSI / MSO / MSV** — Multi-State (e.g. mode: off/heat/cool/auto).
  - Others: **Schedule**, **Calendar**, **Trend Log**, **Notification Class**, **Device**.
- **Property** — an attribute of an object: **present-value** (the current value, the one you usually want), **object-name**, **description**, **units**, **status-flags** (in alarm, fault, overridden, out of service), **priority-array**, **reliability**.

So "AHU-1 supply temperature" is something like: device 1001 → \`analog-input,1\` → \`present-value\` = 18.2, \`units\` = degrees-Celsius.

Two network types:
- **BACnet/IP** — over normal Ethernet/IP networks using **UDP port 47808** (0xBAC0). Easy to reach from a gateway.
- **BACnet MS/TP** (Master-Slave/Token-Passing) — over **RS-485** twisted-pair serial wires, slow (typically 38.4–115.2 kbit/s), used for small field controllers (VAV boxes). Reached through a **BACnet router** that connects MS/TP to IP.

#### Deeper version
Key services (operations):
- **Who-Is / I-Am** — discovery. A client broadcasts Who-Is (optionally for an instance range); devices answer I-Am with their instance, max message size and vendor id.
- **Who-Has / I-Have** — find an object by name.
- **ReadProperty / ReadPropertyMultiple (RPM)** — read one or many properties; RPM is far more efficient for polling hundreds of points.
- **WriteProperty** — write a value, **with a priority (1–16)**. Each commandable object (AO, BO, AV...) has a **priority-array**; the highest-priority non-null value wins. 1–2 are life safety, 8 is typically manual operator, 16 is the lowest default. Writing **null** at your priority **relinquishes** control. Forgetting to relinquish leaves your override in place forever.
- **SubscribeCOV** — **Change Of Value**: the device notifies you when a value changes by more than its **COV increment**, instead of you polling. Subscriptions have a lifetime and must be renewed. Not every device supports COV, and devices limit the number of subscriptions.
- **Trend Log** objects store history inside the controller; you can read them to backfill gaps.
- **BBMD** (BACnet Broadcast Management Device) — forwards broadcasts (Who-Is) between IP subnets; **Foreign Device Registration** lets a gateway on another subnet join.
- **BACnet/SC (Secure Connect)** — a newer addition (2019/2020 addenda) that runs BACnet over TLS WebSockets with certificates, addressing BACnet's historic lack of security. Adoption is growing but most installed bases are still plain BACnet/IP without authentication.
- Discovery output gives you **object-name** and **description**, which you map to your semantic model.

Python libraries: **BAC0** (high-level, built on bacpypes; recent versions moved to the asyncio-based bacpypes3), **bacpypes3**. Commercial gateways (e.g. from Siemens, Johnson Controls, Niagara-based JACE controllers, or IoT gateway vendors) do this out of the box.`,
      why: `Most BMS data you will ingest in IKEA buildings is reachable over BACnet. You must know how to discover devices, read present values efficiently, prefer COV, and above all how write priorities work so analytics never fights the operators.`,
      analogy: `A BACnet network is an **office building of filing cabinets**. Each cabinet is a **device** with a number. Each drawer is an **object** (AI 1, BO 3). Each drawer has labelled cards — **properties** — like "present value", "units", "name". **Who-Is** is shouting "who's here?" in the hallway and each cabinet answering "I am cabinet 1001". **COV** is asking a cabinet to phone you whenever a card changes instead of you walking over every minute.`,
      code: [
        {
          title: 'Reading BACnet with BAC0 (illustrative, not run here — needs a BACnet network)',
          lang: 'python',
          code: `# pip install BAC0
# NOTE: this is the classic synchronous BAC0 API ("lite"). BAC0 releases from 2024 onward
# are built on bacpypes3 and use asyncio:  async with BAC0.start(ip=...) as bacnet: await bacnet.read(...)
# Check the docs of the version you install.
import BAC0

bacnet = BAC0.lite(ip="10.20.1.50/24")          # the gateway's own IP and subnet mask

bacnet.whois()                                   # broadcast Who-Is; devices reply I-Am
print(bacnet.devices)                            # [(name, vendor, address, device_id), ...]

# ReadProperty: "<address> <objectType> <instance> <property>"
sat = bacnet.read("10.20.1.15 analogInput 1 presentValue")
units = bacnet.read("10.20.1.15 analogInput 1 units")
flags = bacnet.read("10.20.1.15 analogInput 1 statusFlags")   # [inAlarm, fault, overridden, outOfService]
print(sat, units, flags)

# ReadPropertyMultiple: many points in one request (much cheaper than one read each)
vals = bacnet.readMultiple(
    "10.20.1.15 analogInput 1 presentValue analogInput 2 presentValue analogOutput 1 presentValue"
)

# MS/TP devices behind a router are addressed as "<network>:<mac>", e.g. "2001:7"
zone_temp = bacnet.read("2001:7 analogInput 1 presentValue")

# Write a setpoint at priority 13 (agreed with the BMS owner), then relinquish later with null
bacnet.write("10.20.1.15 analogValue 5 presentValue 21.5 - 13")
bacnet.write("10.20.1.15 analogValue 5 presentValue null - 13")`,
        },
        {
          title: 'How the priority array decides the value (runnable)',
          lang: 'python',
          code: `def effective_value(priority_array, relinquish_default):
    """BACnet: the highest priority (lowest number) non-null slot wins."""
    for prio, value in enumerate(priority_array, start=1):
        if value is not None:
            return value, prio
    return relinquish_default, None

pa = [None] * 16                 # 16 slots, all empty
print(effective_value(pa, 22.0))  # nothing commanded -> relinquish default

pa[13 - 1] = 21.0                 # our analytics writes at priority 13
print(effective_value(pa, 22.0))

pa[8 - 1] = 23.0                  # operator manual override at priority 8 wins
print(effective_value(pa, 22.0))

pa[8 - 1] = None                  # operator releases; our value applies again
pa[13 - 1] = None                 # we relinquish too
print(effective_value(pa, 22.0))`,
        },
      ],
      output: `The BAC0 example discovers devices with Who-Is, reads the present-value, units and status flags of AI 1 on device 10.20.1.15, reads three points in one ReadPropertyMultiple request, reads a VAV on MS/TP network 2001 through a router, and writes then relinquishes a setpoint at priority 13.

The priority-array simulation prints:

\`\`\`text
(22.0, None)
(21.0, 13)
(23.0, 8)
(22.0, None)
\`\`\`

With nothing written, the relinquish default (22.0) applies. Our write at priority 13 takes effect, but the operator's manual override at priority 8 beats it. When both are released (null), the default returns. If we forgot to relinquish, our 21.0 would stay forever.`,
      questions: [
        { q: 'What are BACnet objects and properties?', a: 'A device contains objects identified by type and instance (e.g. analog-input 1, binary-output 3). Each object has properties such as present-value, object-name, units, status-flags and priority-array.' },
        { q: 'What is the difference between BACnet/IP and MS/TP?', a: 'BACnet/IP runs over Ethernet/IP using UDP 47808. MS/TP runs over RS-485 serial wiring with token passing, slower, used for field controllers; it is reached from IP through a BACnet router.' },
        { q: 'How do you discover devices?', a: 'Broadcast Who-Is; devices respond with I-Am (device instance, address, vendor). Then read the device object\'s object-list to enumerate its points. Across subnets you need a BBMD or foreign device registration.' },
        { q: 'Polling vs COV?', a: 'Polling (ReadPropertyMultiple) at a fixed interval is predictable but adds load and misses fast changes. COV subscriptions push only meaningful changes, reducing traffic, but must be renewed and are limited per device. Often you combine COV with a slow poll as a safety net.' },
        { q: 'What is the priority array?', a: '16 command slots on commandable objects. The highest-priority non-null slot sets the present-value. You write at an agreed priority and relinquish by writing null.' },
      ],
      spoken: `"BACnet is the main open protocol in building automation. A device has objects like analog inputs, analog outputs, binary values, schedules and trend logs, and each object has properties — present-value is the one we usually read, plus units, name and status flags. BACnet/IP runs over UDP 47808; MS/TP is RS-485 serial behind a router. I discover devices with Who-Is and I-Am, read points efficiently with ReadPropertyMultiple, and use COV subscriptions where devices support them. For writes, I'm careful with the 16-level priority array: write at an agreed priority and always relinquish with null, so operators and safety logic keep control."`,
      mistakes: [
        'Reading points one by one with ReadProperty at high frequency instead of ReadPropertyMultiple or COV — overloads MS/TP trunks.',
        'Writing without a priority (or at priority 1/8) and never relinquishing, permanently overriding the control sequence.',
        'Forgetting status-flags/reliability: a present-value from an out-of-service or faulted point is not real data.',
        'Duplicate device instance numbers across a network cause discovery chaos — check them during onboarding.',
        'Follow-up trap: "Is BACnet secure?" Classic BACnet/IP has no authentication or encryption. Protect it with network segmentation and firewalls; BACnet/SC adds TLS but is not widely deployed yet.',
      ],
      takeaway: 'BACnet = devices → objects → properties; discover with Who-Is, read with RPM or COV, and respect the priority array on every write.',
    },
    {
      id: 'modbus',
      title: 'Modbus: RTU vs TCP, Registers and Coils, Polling, Endianness and Scaling',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Modbus is a simple old master/slave protocol of numbered 16-bit registers and bits; the hard part is the vendor register map, word order and scaling.',
      what: `**Modbus** (1979) is a very simple industrial protocol. It is everywhere in **energy meters**, inverters, chillers, VFDs (variable frequency drives) and PLCs.

How it works:
- **Client/server** (older words: **master/slave**). The client (your gateway) **polls**: "give me registers 0–9 of device 5". The device only answers; it never pushes.
- **Modbus RTU** — over **RS-485** serial wires, binary frames with a CRC checksum. Many devices share one bus, each with a **unit id / slave id** (1–247).
- **Modbus TCP** — the same requests over Ethernet, **TCP port 502**. The unit id still exists (used when a TCP gateway fronts serial devices).

The data model is four tables of numbered values:
| Table | Size | Access | Function codes |
| --- | --- | --- | --- |
| **Coils** | 1 bit | read/write | 01 read, 05/15 write |
| **Discrete inputs** | 1 bit | read-only | 02 |
| **Input registers** | 16-bit | read-only | 04 |
| **Holding registers** | 16-bit | read/write | 03 read, 06/16 write |

There are **no names, no units, no data types** in the protocol. You need the device's **register map** (a PDF from the vendor) telling you "register 3000–3001 = total active energy, float32, kWh".

#### Deeper version
The classic traps:
- **Addressing off-by-one**: docs may say "40001" (Modicon notation: 4xxxx = holding register, 1-based) while the request uses **0-based address 0**. Many first integrations read the wrong register.
- **32-bit values** span **two 16-bit registers**. The **word order** (which register is the high half) varies by vendor: big-endian "ABCD" vs word-swapped "CDAB". Byte order inside the register is big-endian by the spec, but some devices swap that too ("BADC", "DCBA").
- **Scaling**: an integer register may hold \`2215\` meaning 22.15 °C (scale 0.01), or kWh × 10. Signed vs unsigned matters (int16 \`65535\` is \`-1\`).
- **Polling budget**: RS-485 at 9600–19200 baud is slow; read contiguous blocks (one request for 20 registers, not 20 requests), respect the device's max registers per request (125 for function 03), set timeouts and retries, and poll each unit sequentially.
- **No security**: anyone on the network can read and write. Keep Modbus inside the OT network; the gateway is the only bridge.
- **Exception responses** (e.g. illegal data address) tell you the map is wrong.

In Python: **pymodbus** (3.x). Its API changed across 3.x versions — for example the unit keyword was \`unit=\` in 2.x, \`slave=\` in early 3.x, and newer 3.x releases renamed it to \`device_id=\`. Check the installed version.`,
      why: `Energy sub-meters — the core of energy analytics — very often speak Modbus. Getting word order or scaling wrong produces data that looks plausible but is off by 1000× or garbage, so interviewers like to test this.`,
      analogy: `Modbus is like a **row of numbered lockers with no labels**. You can ask "what is in lockers 3000 and 3001?" and you get two numbers back. Only the vendor's manual tells you those two lockers together hold "total energy in kWh as a decimal number" — and in which order to read the two halves.`,
      code: [
        {
          title: 'Decode two 16-bit registers into float32 / uint32 with word order and scaling (runnable)',
          lang: 'python',
          code: `import struct

def regs_to_float32(hi_first: int, lo_second: int, word_order="ABCD") -> float:
    """Combine two 16-bit registers into an IEEE-754 float32."""
    if word_order == "CDAB":                 # word-swapped devices
        hi_first, lo_second = lo_second, hi_first
    return struct.unpack(">f", struct.pack(">HH", hi_first, lo_second))[0]

def regs_to_uint32(r0: int, r1: int, word_order="ABCD") -> int:
    if word_order == "CDAB":
        r0, r1 = r1, r0
    return (r0 << 16) | r1

def int16(raw: int) -> int:                  # registers are unsigned 0..65535 on the wire
    return raw - 65536 if raw >= 32768 else raw

# Registers as received from a meter (what pymodbus gives you in .registers)
regs = [17254, 32768, 1883, 52501, 65531]

print("voltage V      :", regs_to_float32(regs[0], regs[1]))                    # ABCD
print("same, if CDAB  :", regs_to_float32(regs[0], regs[1], "CDAB"))           # wrong order!
print("energy kWh     :", round(regs_to_uint32(regs[2], regs[3]) * 0.01, 2))   # scale 0.01
print("temp degC      :", int16(regs[4]) * 0.1)                                # signed, scale 0.1`,
        },
        {
          title: 'Polling a meter with pymodbus 3.x (tested with pymodbus 3.8 against its own TCP server)',
          lang: 'python',
          code: `import struct
from pymodbus.client import ModbusTcpClient

client = ModbusTcpClient("10.20.5.30", port=502, timeout=3)
if not client.connect():
    raise SystemExit("cannot reach meter")

# One request for a contiguous block: holding registers 0..4 (0-based address!)
# pymodbus 3.8 uses slave=; newer 3.x releases renamed it to device_id=
rr = client.read_holding_registers(0, count=5, slave=1)
if rr.isError():
    raise SystemExit(f"modbus error: {rr}")

r = rr.registers
voltage = struct.unpack(">f", struct.pack(">HH", r[0], r[1]))[0]
energy_kwh = ((r[2] << 16) | r[3]) * 0.01
# pymodbus also has a helper (3.8+):
# client.convert_from_registers(r[0:2], data_type=client.DATATYPE.FLOAT32)
print({"voltage_v": voltage, "energy_kwh": round(energy_kwh, 2)})
client.close()`,
        },
      ],
      output: `\`\`\`text
voltage V      : 230.5
same, if CDAB  : -2.4178003703460394e-41
energy kWh     : 1234567.89
temp degC      : -0.5
\`\`\`

The same two registers decode to 230.5 V with the right word order and to a tiny meaningless number with the wrong one — a sanity check (voltage should be ~230) catches this immediately. Register pair 1883/52501 is the uint32 123456789, which with a 0.01 scale is 1,234,567.89 kWh. 65531 as a signed int16 is −5, i.e. −0.5 °C. The pymodbus example reads the same block in one request and printed \`{'voltage_v': 230.5, 'energy_kwh': 1234567.89}\` against a local test server.`,
      questions: [
        { q: 'What is the difference between Modbus RTU and Modbus TCP?', a: 'RTU runs over RS-485 serial with binary frames and CRC, many devices on one bus addressed by unit id. TCP carries the same PDU over Ethernet on port 502 with an MBAP header instead of CRC.' },
        { q: 'Coils vs holding registers vs input registers?', a: 'Coils are read/write bits, discrete inputs read-only bits, input registers read-only 16-bit words, holding registers read/write 16-bit words.' },
        { q: 'How do you read a 32-bit float from Modbus?', a: 'Read two consecutive registers and combine them according to the device\'s word/byte order (ABCD, CDAB, etc.), then apply scaling. Validate with a known value like mains voltage.' },
        { q: 'Why is Modbus considered insecure?', a: 'It has no authentication, authorisation or encryption; anyone who can reach the device can read and write. Keep it on segmented OT networks behind a gateway.' },
      ],
      spoken: `"Modbus is a very simple polling protocol, common in energy meters and drives. The gateway is the client and asks a device — by unit id — for a block of registers. RTU runs over RS-485 serial, TCP over Ethernet on port 502. The data model is coils and discrete inputs for bits, and input and holding registers for 16-bit words. The protocol has no names, types or units, so everything depends on the vendor's register map. The classic pitfalls are off-by-one addressing, 32-bit values split over two registers with vendor-specific word order, signed values and scaling factors. I validate against known values like mains voltage, and I keep Modbus inside the OT network because it has no security."`,
      mistakes: [
        'Using the documented "40001" as the request address instead of 0.',
        'Assuming one word order for all meters; validate each model and store the decoding config per device model.',
        'Reading each register in a separate request over a slow RS-485 bus.',
        'Forgetting signed int16 handling or the scale factor (10×/100× errors).',
        'Follow-up trap: "A Modbus meter suddenly returns exception code 2 — what is it?" Illegal data address: the register map or firmware changed, or you exceeded the allowed block.',
      ],
      takeaway: 'Modbus is easy to talk and easy to get wrong: register map, 0-based addresses, word order and scaling decide whether your data is real.',
    },
    {
      id: 'opc-ua',
      title: 'OPC UA: Address Space, Nodes, Subscriptions and Security',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'OPC UA is a modern, secure, self-describing industrial protocol: a browsable address space of typed nodes, subscriptions for changes, and built-in certificates.',
      what: `**OPC UA** (Open Platform Communications Unified Architecture) is a modern industrial communication standard (IEC 62541). It is common in factories and increasingly in buildings (some BMS platforms, chillers, energy systems expose OPC UA).

Main ideas:
- **Client/server**: a client connects to a server at an endpoint like \`opc.tcp://10.20.1.40:4840\` (4840 is the default port).
- **Address space**: the server exposes a **tree/graph of nodes** you can **browse**, like a file explorer. Unlike Modbus, the data **describes itself** (names, types, units, hierarchy).
- **Node**: everything is a node, identified by a **NodeId** like \`ns=2;s=AHU1.SupplyAirTemp\` (namespace index 2, string id) or \`ns=3;i=1042\` (numeric id).
  - **Object** nodes (an AHU), **Variable** nodes (a value like supply temperature), **Method** nodes (callable functions), plus types and references.
- **Read / Write / Browse / Call** services.
- **Subscriptions**: the client creates a subscription with a **publishing interval**, adds **monitored items** (nodes) with a **sampling interval** and optional deadband, and the server sends **data change notifications**. Each value comes with a **status code** (Good/Bad/Uncertain) and **source timestamp**.

#### Deeper version
- **Security is built in**: each application has an **X.509 application instance certificate**; endpoints offer **security policies** (e.g. Basic256Sha256, Aes128_Sha256_RsaOaep) and **message security modes** (None, Sign, SignAndEncrypt). Plus user authentication (anonymous, username/password, certificate). Production should use SignAndEncrypt and trust lists — and never "None" across networks.
- **Information models / companion specifications** define standard types for domains (e.g. machines, energy). This is OPC UA's semantic strength.
- **OPC UA PubSub** (Part 14) adds publish/subscribe, including over **MQTT** with JSON or UADP encoding — a bridge between the OPC UA and MQTT worlds.
- **Namespace index** can change between server restarts; resolve it from the **namespace URI** (\`get_namespace_index("urn:...")\`) instead of hard-coding \`ns=2\`.
- **Historical Access (HA)** lets you read history from servers that store it — useful for backfilling after outages.
- Python: **asyncua** (the maintained async library; the older \`python-opcua\` is deprecated). Azure's **OPC Publisher** module runs on IoT Edge and forwards OPC UA nodes to IoT Hub as JSON.`,
      why: `The job lists OPC UA alongside MQTT and BACnet. You'll meet it on newer equipment and at the IT/OT boundary in industrial-style sites (distribution centres). Its subscriptions, status codes and certificate model come up in design and security questions.`,
      analogy: `If Modbus is a row of unlabelled lockers, **OPC UA is a well-organised library with a catalogue**. You can browse shelves (folders), each book has a title, type and unit on the spine (self-describing nodes), the librarian can call you when a book you care about changes (subscriptions), and you need a library card to enter (certificates).`,
      code: [
        {
          title: 'Read and subscribe with asyncua (tested against a local asyncua server)',
          lang: 'python',
          code: `# pip install asyncua
import asyncio
from asyncua import Client

URL = "opc.tcp://10.20.1.40:4840/"

class Handler:
    """asyncua calls this for every data change notification."""
    def datachange_notification(self, node, val, data):
        ts = data.monitored_item.Value.SourceTimestamp
        print(f"change: {node} = {val} at {ts}")

async def main():
    async with Client(url=URL) as client:
        # Production: await client.set_security_string(
        #   "Basic256Sha256,SignAndEncrypt,gw-cert.der,gw-key.pem")  before connecting
        ns = await client.get_namespace_index("urn:ikea:se-445")   # don't hard-code ns=2
        node = client.get_node(f"ns={ns};s=AHU1.SupplyAirTemp")

        dv = await node.read_data_value()             # value + status + timestamps
        print("read once:", dv.Value.Value, dv.StatusCode_, dv.SourceTimestamp)

        sub = await client.create_subscription(1000, Handler())   # publishing interval 1000 ms
        await sub.subscribe_data_change(node)
        await asyncio.sleep(10)                       # notifications arrive in the handler
        await sub.delete()

asyncio.run(main())`,
        },
      ],
      output: `The client connects, resolves the namespace index from its URI, reads the node once with status code and source timestamp, then subscribes. Against a local test server whose value rose by 0.1 every half second, the handler printed lines like:

\`\`\`text
read once: 18.5 StatusCode(value=0) 2026-12-16 12:34:03.397782+00:00
change: ns=2;s=AHU1.SupplyAirTemp = 18.6 at 2026-12-16 12:34:03.898008+00:00
change: ns=2;s=AHU1.SupplyAirTemp = 18.7 at 2026-12-16 12:34:04.400636+00:00
\`\`\`

StatusCode 0 means Good. A gateway would turn each notification into an MQTT message, keeping the source timestamp and status.`,
      questions: [
        { q: 'What is OPC UA?', a: 'A platform-independent industrial protocol (IEC 62541) with a browsable, self-describing address space of typed nodes, read/write/call services, subscriptions for data changes and built-in certificate-based security.' },
        { q: 'What is a NodeId?', a: 'The unique id of a node in the address space: namespace index plus identifier, e.g. `ns=2;s=AHU1.SupplyAirTemp` or `ns=3;i=1042`.' },
        { q: 'How do OPC UA subscriptions work?', a: 'The client creates a subscription with a publishing interval and adds monitored items with sampling intervals and optional deadbands; the server sends data change notifications with value, status code and timestamps.' },
        { q: 'How is OPC UA security configured?', a: 'Applications exchange X.509 certificates and trust each other via trust lists; endpoints choose a security policy and mode (Sign or SignAndEncrypt); users authenticate with username/password or certificates.' },
        { q: 'OPC UA vs MQTT?', a: 'OPC UA is rich client/server with semantics and security, mostly used inside sites; MQTT is lightweight pub/sub ideal for device-to-cloud. They are often combined: a gateway subscribes to OPC UA and publishes to MQTT, or OPC UA PubSub over MQTT.' },
      ],
      spoken: `"OPC UA is a modern industrial protocol. A server exposes an address space of nodes — objects, variables, methods — that you can browse, and every value is typed and comes with a status code and timestamp, so the data is self-describing unlike Modbus. Clients can read, write, call methods, or create subscriptions with monitored items to get change notifications. Security is built in with X.509 application certificates and Sign-and-Encrypt modes. In Python I use asyncua, and in Azure the OPC Publisher module on IoT Edge does this out of the box. Typically the edge gateway subscribes over OPC UA and forwards to the cloud over MQTT."`,
      mistakes: [
        'Hard-coding namespace indexes (`ns=2`) instead of resolving them from the namespace URI.',
        'Running with security mode None or auto-accepting all certificates in production.',
        'Ignoring status codes: a Bad or Uncertain value should not be stored as a normal reading.',
        'Follow-up trap: "Polling read vs subscription?" Subscriptions are more efficient and capture changes with source timestamps; polling reads are fine for slow, low-volume values.',
      ],
      takeaway: 'OPC UA = browsable, typed, secure industrial data with subscriptions; bridge it to MQTT at the edge.',
    },
    {
      id: 'protocol-comparison',
      title: 'Protocol Comparison: MQTT vs BACnet vs Modbus vs OPC UA vs HTTP vs CoAP vs LoRaWAN',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Field protocols (BACnet, Modbus, OPC UA) talk to equipment on site; transport protocols (MQTT, HTTP, CoAP) move data to the cloud; LoRaWAN is a long-range radio network for battery sensors.',
      what: `Protocols live at **different layers** and solve different problems. A common interview mistake is to compare them as if they were alternatives.

- **Field / OT protocols** — talk to building equipment on site: **BACnet** (BMS/HVAC), **Modbus** (meters, drives), **OPC UA** (industrial/newer systems), **KNX/DALI** (lighting, rooms), **M-Bus** (heat and water meters).
- **Transport-to-cloud protocols** — move data from a gateway or device to the cloud: **MQTT** (default), **HTTP/HTTPS** (REST APIs, batch uploads), **AMQP** (enterprise messaging; Azure IoT Hub supports it), **CoAP** (Constrained Application Protocol — like a tiny HTTP over UDP for very small devices).
- **Radio / network technologies** — how battery sensors connect: **LoRaWAN** (long range, very low power, tiny payloads, a few messages per hour), **Zigbee/Thread** (short-range mesh), **BLE**, **Wi-Fi**, **NB-IoT/LTE-M** (cellular IoT).

So a typical building is: sensors on **LoRaWAN** → LoRaWAN network server → **MQTT** to cloud; BMS on **BACnet** and meters on **Modbus** → gateway → **MQTT** to cloud.

#### Deeper version
LoRaWAN specifics worth knowing: devices send to **gateways** (radio receivers) which forward to a **network server** (e.g. The Things Stack, ChirpStack, Actility); the network server dedupes uplinks, handles security keys and exposes data via **MQTT or webhooks**. Payloads are tiny binary (a few to ~50 bytes depending on data rate and region), so you need a **payload decoder** per device model. Duty-cycle limits (EU868) restrict how often devices transmit. Join methods: **OTAA** (Over-The-Air Activation, preferred) vs ABP.

CoAP: REST-like (GET/POST/PUT/DELETE) over UDP, with "observe" for subscriptions and DTLS for security. Used by some constrained devices and in LwM2M device management; rarer in buildings.

HTTP is still great for **low-frequency or batch** data (upload a CSV of 15-minute meter data each hour), for calling vendor cloud APIs (many modern sensor vendors only offer a REST API or webhooks), and for commands via REST APIs on gateways.`,
      why: `"Why MQTT and not HTTP?" or "BACnet vs Modbus?" are near-certain questions. A crisp table showing layers and trade-offs is the best answer.`,
      analogy: `Field protocols are the **local languages** spoken inside each building (Swedish, Hindi, German). MQTT/HTTP are the **international postal services** that carry translated letters to headquarters. LoRaWAN is a **long-distance walkie-talkie** network for devices with tiny batteries that only say a few words per hour.`,
      code: [
        {
          title: 'Comparison table',
          lang: 'text',
          code: `Protocol  | Layer / role             | Model            | Transport        | Data model / semantics           | Security                     | Typical use in buildings
----------|--------------------------|------------------|------------------|----------------------------------|------------------------------|--------------------------------------
BACnet    | Field (BMS/HVAC)         | client/server+COV| UDP 47808, RS485 | Objects + properties, units      | None (classic); BACnet/SC=TLS| AHUs, VAVs, chillers, BMS points
Modbus    | Field (meters, drives)   | poll (master/slv)| TCP 502, RS485   | Numbered registers, no semantics | None                         | Energy meters, inverters, VFDs
OPC UA    | Field/industrial, IT/OT  | client/server+sub| TCP 4840 (+PubSub)| Rich typed address space        | X.509, Sign/SignAndEncrypt   | Newer BMS/plant, DCs, industrial kit
MQTT      | Device/gateway -> cloud  | pub/sub broker   | TCP 1883 / 8883  | Payload is opaque bytes          | TLS, mTLS, ACLs on topics    | Gateway telemetry, commands, status
HTTP/REST | App/API, batch upload    | request/response | TCP 80 / 443     | Whatever the API defines         | TLS, OAuth2, API keys        | Vendor cloud APIs, webhooks, IWMS
CoAP      | Constrained device->cloud| REST over UDP    | UDP 5683 / 5684  | Like HTTP, tiny                  | DTLS                         | Rare; LwM2M device management
LoRaWAN   | Radio network (LPWAN)    | uplink-heavy     | Sub-GHz radio    | Tiny binary, decoder per device  | AES-128 keys (OTAA)          | Battery sensors: temp, CO2, desks`,
        },
        {
          title: 'Decode a LoRaWAN sensor payload (runnable)',
          lang: 'python',
          code: `import base64
import struct

# Network servers deliver the uplink bytes base64-encoded in JSON (field names vary by server)
uplink = {"devEUI": "a84041000181c2f1", "fPort": 2, "data": base64.b64encode(bytes.fromhex("00e1019a02800e10")).decode()}

def decode_env_sensor(raw: bytes) -> dict:
    """Vendor format (example): int16 temp x0.1 degC, uint16 RH x0.1 %, uint16 CO2 ppm, uint16 battery mV."""
    if len(raw) != 8:
        raise ValueError(f"expected 8 bytes, got {len(raw)}")
    temp, rh, co2, batt = struct.unpack(">hHHH", raw)
    out = {"temperature_c": temp / 10, "humidity_pct": rh / 10, "co2_ppm": co2, "battery_mv": batt}
    # A wrong format string still "decodes" without error, so always range-check
    if not (0 <= out["humidity_pct"] <= 100 and 300 <= out["co2_ppm"] <= 10000):
        raise ValueError(f"implausible values: {out}")
    return out

raw = base64.b64decode(uplink["data"])
print(len(raw), "bytes:", raw.hex())
print(decode_env_sensor(raw))

# Same bytes with a WRONG layout (uint8 RH): no exception from struct, just nonsense
print(struct.unpack(">hBHH", raw[:7]))`,
        },
      ],
      output: `The table is the answer to most comparison questions. The decoder shows why LoRaWAN data needs a per-model decoder: 8 bytes become a readable reading.

\`\`\`text
8 bytes: 00e1019a02800e10
{'temperature_c': 22.5, 'humidity_pct': 41.0, 'co2_ppm': 640, 'battery_mv': 3600}
(225, 1, 39426, 32782)
\`\`\`

The last line is the most common payload bug: decoding the same bytes with the wrong layout (uint8 instead of uint16 humidity) raises **no error** — it just produces humidity 1 and CO2 39,426 ppm. That is why every decoder needs a length check and **range checks** (RH 0–100, CO2 300–10,000)`,
      questions: [
        { q: 'Why MQTT instead of HTTP for telemetry?', a: 'MQTT keeps one persistent, low-overhead connection, supports server-to-device push through NAT/firewalls, has QoS, retained messages and last will. HTTP adds per-request overhead and cannot push to devices easily. HTTP is fine for batch uploads and APIs.' },
        { q: 'BACnet vs Modbus?', a: 'BACnet has a rich object model (names, units, status, priorities, schedules, COV) and is the BMS standard. Modbus is simpler: numbered registers with no semantics, polling only, common in meters and drives. Both lack security in classic form.' },
        { q: 'Where does LoRaWAN fit?', a: 'It is a low-power wide-area radio network for battery sensors. Sensors send tiny payloads to LoRaWAN gateways, a network server decodes and forwards them to your cloud over MQTT or webhooks.' },
        { q: 'When would you choose OPC UA?', a: 'When equipment or a platform exposes it, when you need rich semantics and built-in security, or in industrial settings (distribution centres). At the cloud boundary you usually still forward over MQTT.' },
      ],
      spoken: `"I group them by layer. BACnet, Modbus and OPC UA are field protocols for talking to equipment on site — BACnet for BMS and HVAC with a rich object model, Modbus for meters with plain registers, OPC UA for newer and industrial systems with built-in security and semantics. MQTT, HTTP and CoAP move data to the cloud — MQTT for telemetry and commands, HTTP for APIs and batch uploads, CoAP for very constrained devices. LoRaWAN is a radio network for battery sensors that hands data to a network server, which then forwards it over MQTT. So the typical path is field protocol, gateway, MQTT, cloud."`,
      mistakes: [
        'Comparing MQTT with BACnet as if one replaces the other — they work at different layers and are usually combined.',
        'Believing LoRaWAN can stream high-frequency data; it is designed for a few small messages per hour.',
        'Trusting a binary decoder without range checks — wrong formats decode "successfully" into nonsense.',
        'Follow-up trap: "Is AMQP an option for IoT Hub?" Yes, IoT Hub supports MQTT, AMQP and HTTPS for devices; AMQP is common for SDK-based and service-side connections.',
      ],
      takeaway: 'Field protocols talk to equipment, MQTT/HTTP carry data to the cloud, LoRaWAN is radio for battery sensors — compare within a layer, not across.',
    },
    {
      id: 'iot-gateways',
      title: 'IoT Gateways and Protocol Translation (BACnet/Modbus → MQTT/JSON)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A gateway sits on the site network, polls or subscribes to local devices, normalises values (units, names, timestamps) and publishes them securely to the cloud over MQTT.',
      what: `An **IoT gateway** is a small on-site computer (an industrial PC, a DIN-rail box, or a VM in the store's server room) that connects the **local OT world** to the **cloud**.

Its jobs:
1. **Connect to local devices** in their protocols — BACnet/IP, Modbus TCP/RTU, OPC UA, M-Bus, LoRaWAN network server.
2. **Collect** — poll on a schedule or subscribe (COV, OPC UA subscriptions).
3. **Translate / normalise** — turn "device 1001, AI 1 = 18.2" into a clean JSON message with a stable point id, value, unit, quality and UTC timestamp.
4. **Publish** to the cloud over **MQTT with TLS** (or AMQP/HTTPS), with its own identity (certificate).
5. **Buffer** when the internet is down and **forward** later (store-and-forward).
6. **Receive commands / configuration** from the cloud (e.g. a new point list) and, if allowed, write to devices.
7. **Report its own health**: CPU, disk, buffer size, last successful poll per device, online status.

Options: commercial gateways (many BMS vendors and IoT companies sell them; Niagara-based controllers are very common in buildings), open-source stacks (Node-RED, Telegraf, custom Python containers), or cloud edge runtimes (Azure IoT Edge, AWS IoT Greengrass) running protocol modules.

#### Deeper version
Design principles:
- **Configuration-driven**: the gateway gets a **point list** (device, object, poll interval, point id, unit, scale) from the cloud — no code changes per site.
- **Normalise early, but keep the raw**: send the raw source address (\`bacnet://1001/analog-input/1\`) with the normalised point id, so mapping mistakes can be fixed later.
- **Quality flags**: pass through BACnet status-flags / OPC UA status codes; mark timeouts as missing, not as zero.
- **Timestamps**: use the source timestamp if the protocol provides one, otherwise the gateway's NTP-synchronised UTC time at read.
- **Batching**: publish one message per device or per poll cycle with many points, rather than one MQTT message per point, to reduce overhead (but keep messages below the platform's size limit — e.g. 256 KB for IoT Hub device-to-cloud messages).
- **Deadband / report-by-exception**: only publish when a value changes by more than X, plus a periodic heartbeat so "no change" is distinguishable from "dead".
- **Network position**: dual-homed — one interface on the OT/BMS VLAN, one on an IT/DMZ network with outbound-only internet. No inbound ports.
- **Fleet management**: hundreds of gateways need remote config, monitoring and OTA updates (see device management topics).`,
      why: `Gateways are where IKEA's buildings meet the cloud platform. Designing their behaviour (config-driven, buffering, quality, security) is the difference between a platform that scales to 400 sites and a collection of one-off scripts.`,
      analogy: `A gateway is a **translator and courier** at each site. It listens to local people speaking BACnet and Modbus, writes everything down in standard English with the correct time and units, keeps a notebook when the phone line is down, and sends the notes to headquarters when the line is back.`,
      code: [
        {
          title: 'Config-driven poll -> normalise -> batch publish loop (runnable, devices and MQTT faked)',
          lang: 'python',
          code: `import json
import random
from datetime import datetime, timezone

# Point list pushed from the cloud (would come from a device twin / config topic)
POINT_LIST = [
    {"point_id": "se-445.ahu-1.sat", "proto": "bacnet", "addr": "10.20.1.15", "obj": "analogInput:1", "unit": "degC", "scale": 1},
    {"point_id": "se-445.ahu-1.clg-vlv", "proto": "bacnet", "addr": "10.20.1.15", "obj": "analogOutput:1", "unit": "percent", "scale": 1},
    {"point_id": "se-445.meter-main.kwh", "proto": "modbus", "addr": "10.20.5.30", "reg": 2, "unit": "kWh", "scale": 0.01},
]

def read_point(p):
    """Fake driver: real code calls BAC0 / pymodbus here. Returns (raw_value, ok)."""
    if random.random() < 0.2:
        return None, False                       # timeout / device not responding
    return {"bacnet": 18.4, "modbus": 123456789}[p["proto"]], True

def poll_cycle():
    ts = datetime.now(timezone.utc).isoformat(timespec="seconds")
    points = []
    for p in POINT_LIST:
        raw, ok = read_point(p)
        points.append({
            "id": p["point_id"],
            "v": round(raw * p["scale"], 3) if ok else None,
            "u": p["unit"],
            "q": "good" if ok else "comm_fail",    # quality flag, never a fake 0
            "src": f'{p["proto"]}://{p["addr"]}/{p.get("obj", p.get("reg"))}',
        })
    return {"gw": "gw-se-445-01", "ts": ts, "schema": "points.v1", "points": points}

def publish(topic, payload):                     # real code: paho client.publish(..., qos=1)
    print(topic, json.dumps(payload, indent=1)[:400])

random.seed(7)
publish("ikea/v1/se-445/gw-se-445-01/telemetry", poll_cycle())`,
        },
      ],
      output: `One poll cycle produces **one batched message** for all points, published to the gateway's telemetry topic. Each point has a stable id (\`se-445.ahu-1.sat\`), a scaled value, a unit, a **quality flag** and the raw source address. When a read fails (the fake driver simulates a 20% timeout rate), the value is \`null\` with \`"q": "comm_fail"\` — never a fake 0 that would corrupt averages. In production \`publish\` is a paho \`client.publish(..., qos=1)\` with a disk buffer behind it, and \`POINT_LIST\` arrives from the cloud via a device twin or config topic.`,
      questions: [
        { q: 'What does an IoT gateway do?', a: 'Connects to local devices in their protocols, polls or subscribes, normalises values with ids, units, quality and timestamps, buffers when offline, publishes securely to the cloud, receives config/commands, and reports its own health.' },
        { q: 'Why make gateways configuration-driven?', a: 'So onboarding a new site or point is a data change (a point list from the cloud) rather than new code, which is the only way to scale to hundreds of sites with consistent behaviour.' },
        { q: 'How do you represent a failed read?', a: 'As a missing value with a quality flag (e.g. comm_fail), never as 0 or the last value, so downstream analytics can distinguish real data from gaps.' },
        { q: 'Where does the gateway sit on the network?', a: 'Between the OT/BMS network and an IT/DMZ network, with outbound-only connections to the cloud over TLS and no inbound ports open from the internet.' },
      ],
      spoken: `"A gateway is the bridge between a site's OT network and the cloud. It talks BACnet, Modbus or OPC UA locally, polls or subscribes based on a point list that the cloud pushes to it, and turns each reading into a normalised message with a stable point id, value, unit, quality flag and UTC timestamp. It batches points into one MQTT message, publishes over TLS with its own certificate, buffers to disk when the link is down, and reports its own health. I'd make it fully configuration-driven and containerised, so onboarding store number 400 is data, not code."`,
      mistakes: [
        'One MQTT message per point per second: huge overhead and cost; batch per device or cycle.',
        'Sending 0 or the last known value when a read fails.',
        'Hard-coding point lists in gateway code per site.',
        'Opening inbound ports on the site firewall so the cloud can reach the gateway — use outbound MQTT and commands over the same connection.',
        'Follow-up trap: "How do you know the gateway itself is healthy?" LWT/status topic, heartbeat metrics (buffer depth, last poll time per device, CPU/disk), and alerts when they go stale.',
      ],
      takeaway: 'A good gateway is config-driven, quality-aware, outbound-only, buffered and observable.',
    },
    {
      id: 'edge-computing',
      title: 'Edge Computing: Filtering, Store-and-Forward, Local Rules, Azure IoT Edge and AWS Greengrass',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Edge = compute on site: filter and aggregate to save bandwidth, keep working offline with store-and-forward, run local rules fast, and deploy it all as containers managed from the cloud.',
      what: `**Edge computing** means running software **close to the devices** (on the site gateway or a small server) instead of only in the cloud.

Why do work at the edge:
- **Offline resilience** — store internet links fail. The edge keeps collecting and **stores data locally**, then **forwards** it when the link returns (**store-and-forward**).
- **Bandwidth and cost** — send 1-minute averages instead of 1-second raw values, or only changes (deadband).
- **Latency** — local rules act in milliseconds (e.g. close a damper if CO2 sensor fails), without a cloud round trip.
- **Privacy** — process camera or Wi-Fi data on site and send only counts.
- **Protocol access** — BACnet/Modbus are only reachable on the local network anyway.

Typical edge platforms:
- **Azure IoT Edge** — a runtime on a Linux device that runs **modules** (Docker-compatible containers) deployed from **Azure IoT Hub** via deployment manifests. Has \`edgeHub\` (local message routing and offline storage) and \`edgeAgent\` (deploys and monitors modules). Ready-made modules exist, e.g. **OPC Publisher**.
- **AWS IoT Greengrass (V2)** — runtime that deploys **components** (Lambda functions, containers, native processes) from AWS IoT Core, with a **stream manager** for buffered export.
- **Kubernetes at the edge** — lightweight distributions like **K3s**, or **Azure Arc**-enabled Kubernetes, when sites have more compute.
- Plain **Docker Compose** + a fleet tool, or vendor gateways.

#### Deeper version
- **Store-and-forward details**: buffer on **disk** (SQLite, RocksDB, a local broker with persistence), not memory; size it for the longest expected outage (e.g. 7 days × points × rate); when full, drop oldest or downsample; send the backlog in batches with rate limits so 400 sites coming back after a cloud outage don't DDoS your ingestion; keep original timestamps; consumers must accept **late, out-of-order** data.
- **What to keep in the cloud**: cross-site analytics, ML training, long-term storage, dashboards. Edge ML **inference** is possible (model trained in the cloud, shipped as a container), but most building analytics doesn't need sub-second latency.
- **Edge management is the hard part**: deploying updates to hundreds of boxes, rolling back, monitoring disk/CPU, rotating certificates, remote access for debugging. Choose a platform that solves this rather than hand-rolled SSH scripts.
- **Desired state**: IoT Edge and Greengrass both use declarative deployments — you declare "these modules, these versions, this config" and the runtime converges, like Kubernetes.
- **Version honesty**: Azure IoT Edge's latest long-term version line is 1.5 (check current support dates); AWS Greengrass V1 is end-of-life and V2 is current.`,
      why: `The JD explicitly lists edge computing and gateways. A strong answer explains *what* to run at the edge versus the cloud, and treats offline operation and fleet management as first-class requirements.`,
      analogy: `The edge is a **local branch office**. Headquarters (the cloud) sets policy and sees the big picture. The branch handles day-to-day decisions immediately, keeps paper records when the network is down and sends them in when it's back, and only sends HQ summaries instead of every receipt.`,
      code: [
        {
          title: 'Store-and-forward buffer on disk with SQLite (runnable)',
          lang: 'python',
          code: `import json
import sqlite3

class StoreAndForward:
    """Durable FIFO buffer: survives gateway restarts, forwards in batches when online."""
    def __init__(self, path=":memory:", max_rows=1_000_000):
        self.db = sqlite3.connect(path)
        self.db.execute("CREATE TABLE IF NOT EXISTS outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, topic TEXT, payload TEXT)")
        self.max_rows = max_rows

    def put(self, topic, msg):
        self.db.execute("INSERT INTO outbox (topic, payload) VALUES (?, ?)", (topic, json.dumps(msg)))
        # if the buffer is full, drop the OLDEST rows (keep the most recent data)
        self.db.execute("DELETE FROM outbox WHERE id <= (SELECT MAX(id) FROM outbox) - ?", (self.max_rows,))
        self.db.commit()

    def flush(self, send, batch=2):
        """send(topic, payload) -> True if acknowledged (e.g. QoS 1 PUBACK). Stop on first failure."""
        sent = 0
        while True:
            rows = self.db.execute("SELECT id, topic, payload FROM outbox ORDER BY id LIMIT ?", (batch,)).fetchall()
            if not rows:
                return sent
            for row_id, topic, payload in rows:
                if not send(topic, payload):
                    return sent                         # still offline: keep the rest
                self.db.execute("DELETE FROM outbox WHERE id = ?", (row_id,))  # delete only after ack
                self.db.commit()
                sent += 1

buf = StoreAndForward(max_rows=4)
for i in range(6):                                      # internet down: 6 readings arrive
    buf.put("ikea/v1/se-445/gw-01/telemetry", {"seq": i, "kwh": 10 + i})

online = {"up": True, "calls": 0}
def fake_send(topic, payload):
    online["calls"] += 1
    if online["calls"] == 3:                            # link drops again mid-flush
        return False
    print("sent", payload)
    return True

print("first flush sent:", buf.flush(fake_send))
print("second flush sent:", buf.flush(fake_send))`,
        },
        {
          title: 'Azure IoT Edge deployment manifest (excerpt, illustrative)',
          lang: 'json',
          code: `{
  "modulesContent": {
    "$edgeAgent": {
      "properties.desired": {
        "modules": {
          "bacnetCollector": {
            "type": "docker", "status": "running", "restartPolicy": "always",
            "settings": { "image": "myacr.azurecr.io/bacnet-collector:1.4.2" }
          },
          "opcPublisher": {
            "type": "docker", "status": "running", "restartPolicy": "always",
            "settings": { "image": "mcr.microsoft.com/iotedge/opc-publisher:2.9" }
          }
        }
      }
    },
    "$edgeHub": {
      "properties.desired": {
        "routes": {
          "toCloud": "FROM /messages/modules/* INTO $upstream"
        },
        "storeAndForwardConfiguration": { "timeToLiveSecs": 604800 }
      }
    }
  }
}`,
        },
      ],
      output: `\`\`\`text
sent {"seq": 2, "kwh": 12}
sent {"seq": 3, "kwh": 13}
first flush sent: 2
sent {"seq": 4, "kwh": 14}
sent {"seq": 5, "kwh": 15}
second flush sent: 2
\`\`\`

The buffer holds at most 4 rows, so readings 0 and 1 (the oldest) were dropped while offline. The first flush sends 2 messages, then the link fails on the third attempt — that message stays in the buffer because rows are **deleted only after an acknowledgement**. The second flush sends the rest in order. Because the buffer is a SQLite file in real use, nothing is lost if the gateway reboots.

The manifest declares two modules (a custom BACnet collector and Microsoft's OPC Publisher — check the current image tag), routes all module output to IoT Hub (\`$upstream\`), and tells edgeHub to keep messages for up to 7 days when offline. The image tag shown is an example; pin the version you have tested.`,
      questions: [
        { q: 'Why use edge computing in a smart building?', a: 'Offline resilience (store-and-forward), lower bandwidth and cost (filter/aggregate), low-latency local rules, privacy (process on site), and access to local protocols.' },
        { q: 'How would you implement store-and-forward?', a: 'Persist outgoing messages to disk (SQLite/local broker), send in order in batches, delete only after acknowledgement, cap the buffer size with a drop-oldest or downsample policy, keep original timestamps, and rate-limit backlog replay.' },
        { q: 'What are Azure IoT Edge and AWS IoT Greengrass?', a: 'Edge runtimes that run containerised modules/components on site devices, deployed and monitored declaratively from Azure IoT Hub or AWS IoT Core, with local messaging and offline buffering.' },
        { q: 'What should stay in the cloud?', a: 'Cross-site analytics, long-term storage, ML training, dashboards and integrations. The edge handles collection, buffering, filtering and time-critical local logic.' },
      ],
      spoken: `"Edge computing means running logic on site, usually on the gateway. I use it for four things: store-and-forward so sites keep collecting during internet outages, filtering and aggregation to cut bandwidth, low-latency local rules, and privacy — for example counting people on the device and sending only numbers. On Azure that's IoT Edge with modules deployed from IoT Hub; on AWS it's Greengrass V2 components. For store-and-forward I persist to disk, delete only after an ack, cap the buffer, and replay with rate limits. The real challenge is fleet management — updates, monitoring and rollbacks across hundreds of boxes."`,
      mistakes: [
        'Buffering in memory only — a reboot loses everything.',
        'Deleting from the buffer before the cloud acknowledged the message.',
        'Replaying a week of backlog from 400 sites at full speed after an outage.',
        'Putting heavy analytics on the edge that really needs cross-site data.',
        'Follow-up trap: "After an outage, data arrives 3 days late — what breaks?" Streaming jobs with short watermarks drop it, and daily aggregates are already computed. Use watermarks sized for backfill or a separate late-data path that re-computes affected partitions.',
      ],
      takeaway: 'Edge = collect, buffer, filter and act locally; cloud = compare, learn and store — and manage the edge fleet declaratively.',
    },
  ],
  rapidFire: [],
};
