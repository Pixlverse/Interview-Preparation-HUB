// Cloud Architecture (Azure · GCP · AWS) — angled at a data + IoT platform for smart buildings.
// Topics ordered basic -> intermediate -> advanced. See CONTENT_GUIDE.md for the format.

export default {
  id: 'cloud-architecture',
  title: 'Cloud Architecture (Azure · GCP · AWS)',
  icon: '☁️',
  section: 'ikea',
  description: 'How to design secure, reliable, cost-aware cloud platforms on Azure, Google Cloud and AWS — from regions, networking and identity to a full smart-building IoT + data platform reference architecture.',
  definitionTitle: 'What is cloud architecture?',
  definition: `**Cloud architecture** is the plan for how the pieces of a system are put together on a cloud provider (Azure, Google Cloud, AWS): which **compute** runs the code, where the **data** lives, how the **network** connects everything, who is **allowed** to do what (identity), and how the system stays **up, secure and affordable**.

As a MERN developer you have deployed an app. A cloud architect decides **where every part runs and how the parts talk safely** — for many apps, many teams, many countries. For a smart-building platform that means: sensors in hundreds of buildings send data → a secure ingestion service → a data lake / lakehouse (e.g. Databricks) → APIs and dashboards.

The three big clouds offer almost the same building blocks with different names. If you learn the **concepts** once (region, VPC, IAM role, object storage, managed Kubernetes, event stream), you can map them to any cloud.

**One-line answer:** "Cloud architecture is the design of how compute, storage, networking, identity and data services on a cloud provider fit together so a system meets its security, reliability, performance and cost goals."`,
  topics: [
    // ───────────────────────────── BASIC ─────────────────────────────
    {
      id: 'what-is-cloud-architecture',
      title: 'What Cloud Architecture Means (IaaS, PaaS, SaaS)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Choosing and connecting cloud building blocks (compute, storage, network, identity, data) so a system is secure, reliable, fast and affordable.',
      what: `**Cloud** = renting computers, storage and ready-made services from a provider (Microsoft Azure, Google Cloud Platform = GCP, Amazon Web Services = AWS) over the internet, paying only for what you use.

**Cloud architecture** = the design decisions about **which** of those services you use and **how they connect**. It answers questions like:
- Where does my code run? (a virtual machine, a container, a serverless function)
- Where does my data live? (object storage, a database, a data warehouse)
- How do the pieces talk? (networks, private links, message queues)
- Who can access what? (identity and permissions)
- What happens when something breaks? (backups, multiple zones)
- How much does it cost per month?

There are three "service models" — how much the provider manages for you:
- **IaaS (Infrastructure as a Service)** — you rent raw virtual machines (VMs), disks and networks. You install and patch the OS. Example: Azure Virtual Machines, Google Compute Engine, AWS EC2.
- **PaaS (Platform as a Service)** — you give your code or container, the provider runs it. Example: Azure App Service, Cloud Run, AWS Elastic Beanstalk, managed databases.
- **SaaS (Software as a Service)** — a finished product you just use. Example: Microsoft 365, Planon cloud, Power BI service.

#### Deeper version
A cloud architect works with **trade-offs**, not "best" services. Every decision balances the **Well-Architected pillars**: reliability, security, cost, performance, operational excellence and sustainability. Good architecture is also **documented** (diagrams, Architecture Decision Records = ADRs, short notes on "we chose X because Y"), **repeatable** (Infrastructure as Code with Terraform/Bicep), and **governed** (landing zones, policies, tagging).

For a data + IoT platform, the architecture has typical **layers**:
1. **Edge** — sensors, BMS (Building Management System), IoT gateways in each building.
2. **Ingestion** — an IoT/MQTT endpoint or event stream (Azure IoT Hub / Event Hubs, Pub/Sub, AWS IoT Core / Kinesis, Kafka).
3. **Storage + processing** — a data lake on object storage with Delta Lake tables, processed by Databricks (bronze → silver → gold).
4. **Serving** — SQL warehouse, APIs (REST/GraphQL), dashboards (Power BI / Looker).
5. **Cross-cutting** — identity, network security, secrets, monitoring, cost control, governance (Unity Catalog), GDPR.

Interviewers want to see that you think in these layers and can explain **why** each choice is made.`,
      why: `Without an architecture, teams pick services randomly: data is copied everywhere, storage accounts are public by mistake, costs explode, and nobody knows what happens when a region goes down. A clear architecture makes the platform **secure by default, cheaper, easier to operate, and easy to explain** to security, finance and business people. In a role like "System Engineer (Cloud, Data & IoT)" you are the person who makes these decisions for many buildings and sites.`,
      analogy: `Building a house. The cloud provider is a huge hardware store plus a team of contractors. **IaaS** = you buy bricks and build yourself. **PaaS** = you buy a pre-built room module and just furnish it. **SaaS** = you rent a fully furnished flat. The **architect** decides the floor plan: where the kitchen (compute) goes, where the storage room (data lake) is, which doors are locked (security), and where the fire exits are (disaster recovery).`,
      code: [
        {
          title: 'The layers of a smart-building data platform (one page view)',
          lang: 'text',
          code: `  BUILDINGS (edge)            CLOUD                                          USERS
 ┌─────────────────┐   ┌───────────────────────────────────────────────┐
 │ BMS / BACnet     │   │ Ingestion        Lakehouse          Serving    │
 │ Energy meters    │──►│ IoT Hub /   ──►  Databricks    ──►  APIs       │──► React app
 │ Occupancy sensor │   │ Pub/Sub /        Delta Lake         SQL WH     │──► Power BI /
 │ IoT gateway(edge)│   │ Kafka            bronze/silver/gold Dashboards │    Looker
 └─────────────────┘   └───────────────────────────────────────────────┘
          Cross-cutting: Identity (Entra ID / IAM) · Network (VNet/VPC, private links)
                         Secrets (Key Vault / Secret Manager) · Monitoring · Cost · GDPR`,
        },
        {
          title: 'Same idea on each cloud: list running compute from the CLI',
          lang: 'bash',
          code: `# Azure: list virtual machines in a resource group
az vm list --resource-group rg-iot-dev --output table

# Google Cloud: list Compute Engine VMs in the current project
gcloud compute instances list

# AWS: list EC2 instances (just the IDs and state)
aws ec2 describe-instances --query "Reservations[].Instances[].[InstanceId,State.Name]" --output table`,
        },
      ],
      output: `The diagram is the mental model you should draw on a whiteboard in almost every cloud interview: **edge → ingestion → storage/processing → serving**, with **security, identity, monitoring and cost** wrapping around everything.

The CLI commands show that the three clouds do the same job with different tools: \`az\` (Azure CLI), \`gcloud\` (Google Cloud CLI) and \`aws\` (AWS CLI). Each prints a table of running virtual machines. Learning one cloud deeply and **mapping** concepts to the others is the normal way engineers work.`,
      questions: [
        { q: 'What is the difference between IaaS, PaaS and SaaS?', a: 'IaaS gives you raw VMs, disks and networks (you manage the OS). PaaS runs your code or container and manages the platform for you. SaaS is a finished application you only configure and use. Going from IaaS to SaaS you manage less but control less.' },
        { q: 'What does a cloud architect actually decide?', a: 'Which services to use for compute, storage, data and messaging; how they are connected and isolated on the network; who can access what (IAM); how the system survives failures (zones, regions, backups); how it is monitored; and how much it costs. Then they document and automate it (IaC).' },
        { q: 'How would you describe a data + IoT platform architecture in one sentence?', a: 'Devices and building systems send data through secure gateways into a cloud ingestion service, it lands in a lakehouse where it is cleaned and modelled, and APIs and dashboards serve insights — all wrapped in identity, network security, monitoring and cost control.' },
        { q: 'Why prefer managed (PaaS) services over VMs?', a: 'Less undifferentiated work: no OS patching, built-in scaling, high availability and backups. The team spends time on data and features instead of servers. You choose VMs only when you need full control, special software or a lift-and-shift.' },
      ],
      spoken: `"For me cloud architecture is deciding which cloud building blocks we use and how they fit together so the system is secure, reliable, fast enough and affordable. I think in layers: the edge where sensors and gateways live, ingestion like IoT Hub or Pub/Sub, a lakehouse on Databricks with Delta tables, and a serving layer with APIs and dashboards. Around all of that I put identity, private networking, secrets, monitoring and cost control. I prefer managed PaaS services so the team focuses on data, not servers, and I document decisions and deploy everything with Terraform."`,
      mistakes: [
        'Listing services ("I would use Kafka, Databricks, Kubernetes") without saying **why**. Interviewers score the reasoning and the trade-offs, not the product names.',
        'Forgetting the cross-cutting parts — identity, network isolation, monitoring, cost. A design without them is incomplete.',
        'Thinking cloud = "someone else\'s computer, so it is automatically secure and reliable". You still own a lot (see the shared responsibility model).',
        'Follow-up trap: "Is Kubernetes IaaS or PaaS?" Managed Kubernetes (AKS/GKE/EKS) is usually called CaaS (Containers as a Service) — between IaaS and PaaS: the provider runs the control plane, you still manage workloads, node sizes and upgrades.',
      ],
      takeaway: 'Cloud architecture = choosing and connecting cloud building blocks with clear reasons, wrapped in security, reliability, monitoring and cost control.',
    },
    {
      id: 'shared-responsibility-model',
      title: 'The Shared Responsibility Model',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'The cloud provider secures the cloud itself; you secure what you put in it — data, identities, configuration, and (for VMs) the OS.',
      what: `The **shared responsibility model** says who is responsible for which part of security:
- **The provider** is responsible for **security OF the cloud**: physical data centres, power, hardware, the hypervisor (the software that splits one physical server into many VMs), and the global network.
- **You (the customer)** are responsible for **security IN the cloud**: your data, who has access (identities and permissions), network rules, encryption settings, and your code.

The split **moves** depending on the service type:
- **IaaS (VMs)**: you patch the operating system, configure the firewall, install antivirus, manage the runtime.
- **PaaS (managed database, Cloud Run, App Service)**: the provider patches the OS and runtime; you still own data, access and configuration.
- **SaaS**: the provider runs almost everything; you still own **your data and who can log in**.

**Always yours, on every model:** data, identities/accounts, access management, and endpoint devices.

#### Deeper version
Most real cloud breaches are on the **customer side**: a storage bucket made public, an over-privileged service account key leaked in GitHub, an open SSH port, missing MFA. So "the provider is ISO 27001 certified" does not make your system compliant — it only covers their half.

For an IoT platform, extend the model to the **edge**: the cloud provider does not secure your gateway in a building basement. Physical security of gateways, device certificates, firmware updates, and the OT network (operational technology — the building control network running BACnet/Modbus) are **your** responsibility (often shared with the facility management vendor).

Compliance reports (SOC 2, ISO 27001, C5) from Azure/GCP/AWS are available in their trust portals; auditors use them as evidence for the provider's half. You produce evidence for your half (policies, access reviews, logs).`,
      why: `It tells you **what you must design and operate yourself**. If you think the provider handles patching on your VMs, or backups of your data in a SaaS tool, you will have gaps. Interviewers ask it to check you understand that security is a shared job and most mistakes are configuration mistakes.`,
      analogy: `Renting a flat in a building with a security guard. The landlord (cloud provider) secures the building entrance, the walls, the lift and the fire alarm. **You** lock your own flat door, decide who gets a key, and don't leave the windows open. If you hand your key to a stranger, the landlord's guard can't help you.`,
      code: [
        {
          title: 'Who patches what? (cheat sheet)',
          lang: 'text',
          code: `Layer                      IaaS (VM)   PaaS (Cloud Run,   SaaS (Planon,
                                        managed DB)        Power BI)
-------------------------  ----------  -----------------  -------------
Physical DC, hardware      Provider    Provider           Provider
Hypervisor / host OS       Provider    Provider           Provider
Guest OS patching          YOU         Provider           Provider
Runtime (Python, JVM)      YOU         Provider*          Provider
Application code           YOU         YOU                Provider
Network rules / firewall   YOU         YOU (mostly)       Provider
Identity & access (IAM)    YOU         YOU                YOU
Data + classification      YOU         YOU                YOU
Edge gateways in buildings YOU         YOU                YOU
(* in containers YOU own the base image you build)`,
        },
        {
          title: 'Customer-side check: find storage that allows public access (Azure)',
          lang: 'bash',
          code: `# List storage accounts and whether public blob access is allowed.
# This is YOUR responsibility, not Microsoft's.
az storage account list \\
  --query "[].{name:name, publicBlob:allowBlobPublicAccess, minTls:minimumTlsVersion}" \\
  --output table

# Turn public blob access off for one account
az storage account update --name stiotrawdev --resource-group rg-iot-dev --allow-blob-public-access false`,
        },
      ],
      output: `The table shows the line moving up as you go from IaaS to SaaS — but **identity, access and data are always yours**. Note the footnote: in containers (Cloud Run, AKS) the provider patches the host, but **your container base image** is still your job (rebuild it when CVEs are found).

The CLI check prints each storage account with \`publicBlob\` and \`minTls\`. Any account with public access \`true\` is a customer-side risk; the second command closes it. In real life you enforce this with **Azure Policy / GCP Org Policy / AWS SCPs** so it can't be turned on at all.`,
      questions: [
        { q: 'Explain the shared responsibility model.', a: 'The provider secures the cloud infrastructure — data centres, hardware, hypervisor, network. The customer secures what they run in it — data, identities, access, configuration, and for VMs also the OS and runtime. The split shifts toward the provider as you move from IaaS to PaaS to SaaS.' },
        { q: 'On a managed database, who applies OS security patches?', a: 'The provider. You still choose network access (private endpoint vs public), users and roles, encryption keys if using CMK, backups retention and who can read the data.' },
        { q: 'What is always the customer\'s responsibility?', a: 'Data, identities and access management (who can do what), and the devices/accounts used to access the cloud. In IoT, also the edge gateways and device credentials.' },
        { q: 'Give an example of a breach caused by the customer side.', a: 'A storage bucket set to public, a service-account key committed to Git, an NSG rule opening SSH/RDP to 0.0.0.0/0, or admins without MFA. The provider\'s infrastructure was fine; the configuration was wrong.' },
      ],
      spoken: `"The shared responsibility model splits security between the provider and us. Azure, Google or AWS secure the cloud itself — the data centres, hardware, hypervisor and backbone network. We secure what we put in it: our data, identities, permissions, network rules and configuration. With VMs we also patch the OS; with PaaS the provider does that, but access and data are always ours. For an IoT platform I'd add that the gateways in the buildings and device certificates are fully our side. Most cloud incidents are customer misconfigurations, so I enforce guardrails with policy."`,
      mistakes: [
        'Believing the provider backs up your data automatically. Many services have defaults, but retention, geo-redundancy and restore testing are your decisions.',
        'Forgetting container images: on Cloud Run/AKS the host is patched by the provider, but vulnerable packages in your image are yours.',
        'Saying "Azure is GDPR compliant, so we are". The provider gives compliant infrastructure; how you collect, store and process personal data is your responsibility.',
        'Follow-up trap: "Who is responsible if a Databricks workspace is exposed to the internet?" You — workspace network settings (IP access lists, private link, no public IP) are customer configuration.',
      ],
      takeaway: 'Provider secures the cloud; you secure what is in it — and data, identity and access are always yours.',
    },
    {
      id: 'regions-zones-multi-region',
      title: 'Regions, Availability Zones and Multi-Region',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A region is a geographic area with several isolated data centres (zones); spread across zones for high availability and across regions for disaster recovery.',
      what: `- **Region** = a geographic area where the provider has data centres, e.g. Azure **West Europe** (Netherlands), GCP **europe-west1** (Belgium), AWS **eu-north-1** (Stockholm), and in India Azure **Central India** (Pune), GCP **asia-south1** (Mumbai), AWS **ap-south-1** (Mumbai).
- **Availability Zone (AZ / zone)** = one or more separate data centres **inside** a region, with their own power, cooling and network. Zones are a few km apart and connected with very fast links. Most regions have **3 zones**.
- **Zonal** resource = lives in one zone (a VM, a disk). **Zone-redundant** resource = copies across zones automatically (e.g. zone-redundant storage, a regional Cloud SQL HA instance). **Regional / global** services = the provider spreads them for you (e.g. Pub/Sub, BigQuery datasets in a multi-region, Entra ID).

Why this matters:
- **One zone fails** (power, fire, flood) → if you run in 2–3 zones, your app keeps working. This is **high availability (HA)**.
- **A whole region fails** (rare, but it happens) → you need a copy in **another region**. This is **disaster recovery (DR)**.

#### Deeper version
- **Region pairs**: Azure historically pairs regions (West Europe ↔ North Europe) for platform updates and geo-redundant storage (GRS) replication. Newer Azure regions may not have a pair — check before relying on GRS. GCP uses **dual-region** and **multi-region** locations for Cloud Storage and BigQuery (e.g. \`EU\`, \`US\`). AWS has no pairs; you choose replication targets yourself (S3 Cross-Region Replication).
- **Latency**: within a zone < 1 ms, across zones ~1–2 ms, across regions tens of ms. Synchronous replication across regions is usually too slow → cross-region replication is **asynchronous**, which means a small **RPO** (some data loss possible).
- **Choosing a region**: data residency (GDPR — keep EU personal data in the EU), latency to users/buildings, service availability (not every service/VM size exists in every region; Databricks features differ per region), price (differs per region), and **carbon intensity** (sustainability — Google and Microsoft publish carbon data per region).
- **Multi-region active-active** is expensive and complex (data conflicts, double cost). Most data platforms use **single region, multi-zone** + **backups/replication to a second region** for DR.
- Edge sites (stores, offices, warehouses) are far from regions; they connect over VPN/ExpressRoute/Interconnect and buffer data locally if the link fails.`,
      why: `Hardware fails all the time at cloud scale. Regions and zones let you design for failure: survive a data-centre outage without users noticing (zones) and recover from a regional disaster (second region). They are also how you meet legal rules about **where data is stored**.`,
      analogy: `A **region** is a city; **zones** are separate neighbourhoods with their own power stations. If one neighbourhood has a blackout, the shops in the other two neighbourhoods stay open. If the whole city floods (region outage), you need a branch shop in a **different city** (second region), and you must have copied your stock there in advance.`,
      code: [
        {
          title: 'List regions and zones on each cloud',
          lang: 'bash',
          code: `# Azure: regions (Azure calls them "locations")
az account list-locations --query "[].{name:name, display:displayName}" --output table

# Google Cloud: regions and the zones in one region
gcloud compute regions list
gcloud compute zones list --filter="region:europe-west1"

# AWS: zones in a region
aws ec2 describe-availability-zones --region eu-north-1 --output table`,
        },
        {
          title: 'Availability maths: why more zones help',
          lang: 'python',
          code: `# If one zone is up 99.5% of the time and zones fail independently,
# the service is down only when ALL zones are down at once.
zone_uptime = 0.995

for zones in (1, 2, 3):
    downtime_prob = (1 - zone_uptime) ** zones
    availability = 1 - downtime_prob
    minutes_down_per_year = downtime_prob * 365 * 24 * 60
    print(f"{zones} zone(s): {availability:.6%} available, ~{minutes_down_per_year:,.1f} min down/year")`,
        },
      ],
      output: `The CLI commands print the regions/zones you can deploy into — use them to check a service or VM size is available before designing around it.

The Python prints:

\`\`\`text
1 zone(s): 99.500000% available, ~2,628.0 min down/year
2 zone(s): 99.997500% available, ~13.1 min down/year
3 zone(s): 99.999988% available, ~0.1 min down/year
\`\`\`

This is the idea behind multi-zone deployments. Real life is not perfectly independent (a bad deploy or a regional control-plane bug hits all zones), so real SLAs are lower — but the direction is right: **spreading across zones removes single points of failure**.`,
      questions: [
        { q: 'What is the difference between a region and an availability zone?', a: 'A region is a geographic area (e.g. West Europe). A zone is an isolated data centre (or group) inside that region with its own power, cooling and network. You spread across zones for high availability and across regions for disaster recovery.' },
        { q: 'How do you choose a region?', a: 'Data residency/legal rules first (EU data in EU), then latency to users and sites, availability of the services and VM sizes you need, price, and sustainability (carbon intensity). Also check if the region has zones and a paired/secondary region for DR.' },
        { q: 'Why not run everything active-active in two regions?', a: 'It roughly doubles cost and adds hard problems: data replication, write conflicts, global routing and testing. Most platforms only need multi-zone HA plus async replication/backups to a second region, sized to the business RPO/RTO.' },
        { q: 'What is zone-redundant storage?', a: 'Storage that synchronously keeps copies in multiple zones of the same region (Azure ZRS, GCS regional buckets, S3 Standard). A zone failure does not lose data or availability.' },
      ],
      spoken: `"A region is a geographic area like West Europe or europe-west1, and inside it there are usually three availability zones — separate data centres with their own power and network. For high availability I deploy across zones, using zone-redundant storage and multi-zone Kubernetes node pools. For disaster recovery I replicate data or backups to a second region, usually asynchronously, which gives a small RPO. I pick the region by data residency first — EU data stays in the EU — then latency to sites, service availability, cost and carbon intensity."`,
      mistakes: [
        'Assuming every service and VM size exists in every region. Always check — new Databricks or AI features often reach some regions first.',
        'Deploying "HA" with two VMs in the **same** zone. That protects against a VM crash, not a zone outage.',
        'Forgetting that cross-region replication is asynchronous, so some recent data can be lost on failover (RPO > 0).',
        'Follow-up trap: "Does multi-zone protect you from a bad deployment?" No. A bad config rolls out to all zones. You need safe deployment (canary, rollback) — HA and safe change are different problems.',
      ],
      takeaway: 'Zones protect you from a data-centre failure (HA); regions protect you from a regional disaster (DR); pick regions by residency, latency, services and cost.',
    },
    {
      id: 'service-mapping-aws-azure-gcp',
      title: 'Service Mapping: AWS ↔ Azure ↔ GCP',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'The same building blocks exist on all three clouds with different names — learn the concept, then map the product.',
      what: `All three clouds offer the same **kinds** of services. Interviewers for multi-cloud roles often ask "what is the Azure equivalent of X?". Learn the **concept** first, then the names.

The big table is in the code section. A few to memorise first:
- **VMs**: EC2 / Azure Virtual Machines / Compute Engine.
- **Managed Kubernetes**: EKS / AKS / GKE.
- **Serverless containers**: App Runner or ECS Fargate / Azure Container Apps / Cloud Run.
- **Functions**: Lambda / Azure Functions / Cloud Run functions (renamed from Cloud Functions in 2024).
- **Object storage**: S3 / Azure Blob Storage (with **ADLS Gen2** for analytics) / Cloud Storage (GCS).
- **Data warehouse**: Redshift / Synapse Analytics → **Microsoft Fabric** / BigQuery.
- **Event streaming**: Kinesis or MSK (managed Kafka) / Event Hubs (Kafka-compatible) / Pub/Sub (or Managed Service for Apache Kafka).
- **IoT device hub**: AWS IoT Core / Azure IoT Hub / **no first-party service any more on GCP** (Cloud IoT Core was retired in August 2023 — use a partner or self-hosted MQTT broker that publishes to Pub/Sub).
- **Identity**: IAM (+ IAM Identity Center) / **Microsoft Entra ID** (renamed from Azure AD in 2023) / Cloud IAM + Cloud Identity.
- **Secrets**: Secrets Manager / Key Vault / Secret Manager.
- **Monitoring**: CloudWatch / Azure Monitor + Application Insights / Cloud Monitoring + Cloud Logging.
- **Databricks**: available on **all three** — Azure Databricks (a first-party Azure service, billed by Microsoft), Databricks on AWS, Databricks on Google Cloud.

#### Deeper version
The mapping is **not 1:1** in behaviour:
- **BigQuery** is serverless (no cluster sizing, pay per data scanned or per slot); **Redshift** started as a cluster product (now also Redshift Serverless); **Synapse dedicated SQL pools** are provisioned. Microsoft now positions **Fabric** (SaaS: OneLake, Lakehouse, Warehouse, Real-Time Intelligence, Power BI) as the main analytics platform; Synapse still exists but new investment goes to Fabric.
- **Event Hubs** speaks the Kafka protocol (Standard tier and above), so Kafka clients can connect without code changes. **Pub/Sub** is not Kafka — different semantics (no partitions you manage; ordering keys; acknowledgements per message).
- **IAM models differ**: AWS IAM policies are JSON documents attached to principals/resources; Azure uses role assignments (role + principal + scope); GCP binds roles to principals on a resource in a hierarchy.
- **Time-series / telemetry analytics**: Azure Data Explorer (ADX, query language KQL) and Fabric Real-Time Intelligence (Eventhouse, also KQL) are very strong for sensor data; on GCP, BigQuery or Bigtable; on AWS, Timestream. Azure Time Series Insights was retired (2025) — don't propose it.
- **Product names change** often (Azure AD → Entra ID, Cloud Functions → Cloud Run functions, Delta Live Tables → Lakeflow Declarative Pipelines in Databricks). Saying "it was renamed to…" shows you are current.`,
      why: `Many teams use more than one cloud (for example GCP for analytics and Azure for Microsoft-centric workloads and identity). You must be able to read a design in one cloud's vocabulary and translate it. It also shows you understand **concepts**, not just one console.`,
      analogy: `Same dishes, different restaurant menus. "Paneer tikka" at one place is "grilled cottage cheese" at another. If you know what the dish **is**, you can order in any restaurant — and you notice when one restaurant's version is spicier (behaves differently).`,
      code: [
        {
          title: 'The mapping table (memorise the left column concepts)',
          lang: 'text',
          code: `Concept                 AWS                         Azure                               Google Cloud
----------------------  --------------------------  ----------------------------------  ---------------------------------
Virtual machines        EC2                         Virtual Machines                    Compute Engine
Managed Kubernetes      EKS                         AKS                                 GKE (Standard / Autopilot)
Serverless containers   App Runner, ECS on Fargate  Container Apps                      Cloud Run
Functions (FaaS)        Lambda                      Azure Functions                     Cloud Run functions
Object storage          S3                          Blob Storage / ADLS Gen2            Cloud Storage (GCS)
Block disks             EBS                         Managed Disks                       Persistent Disk / Hyperdisk
File shares (NFS/SMB)   EFS, FSx                    Azure Files, NetApp Files           Filestore
Data warehouse          Redshift                    Synapse -> Microsoft Fabric         BigQuery
Relational (managed)    RDS, Aurora                 Azure SQL, Azure DB for PostgreSQL  Cloud SQL, AlloyDB, Spanner
NoSQL document/KV       DynamoDB                    Cosmos DB                           Firestore, Bigtable
Time-series analytics   Timestream                  Azure Data Explorer, Fabric RTI     BigQuery, Bigtable
Event streaming         Kinesis, MSK (Kafka)        Event Hubs (Kafka API)              Pub/Sub, Managed Kafka
Queues / messaging      SQS, SNS                    Service Bus, Storage Queues         Pub/Sub, Cloud Tasks
Event routing           EventBridge                 Event Grid                          Eventarc
IoT device hub (MQTT)   IoT Core, Greengrass(edge)  IoT Hub, Event Grid MQTT,           (Cloud IoT Core retired 2023)
                                                    IoT Operations (edge)               partner MQTT broker -> Pub/Sub
Digital twins           IoT TwinMaker               Azure Digital Twins                 (partners)
ETL / orchestration     Glue, Step Functions, MWAA  Data Factory, Fabric pipelines      Dataflow, Composer (Airflow)
Spark / lakehouse       Databricks on AWS, EMR      Azure Databricks, Fabric Spark      Databricks on GCP, Dataproc
Identity                IAM, IAM Identity Center    Microsoft Entra ID + Azure RBAC     Cloud IAM, Cloud Identity
Workload identity       IAM roles (instance/IRSA)   Managed identities                  Service accounts (+ WIF)
Secrets / keys          Secrets Manager, KMS        Key Vault (secrets + keys + certs)  Secret Manager, Cloud KMS
Monitoring / logs       CloudWatch, X-Ray           Azure Monitor, App Insights,        Cloud Monitoring, Cloud Logging,
                                                    Log Analytics                       Cloud Trace
Network                 VPC                         VNet                                VPC (global!)
Private service access  PrivateLink                 Private Endpoint / Private Link     Private Service Connect
Dedicated link to DC    Direct Connect              ExpressRoute                        Cloud Interconnect
Org structure           Organizations / OUs /       Management groups / subscriptions / Organization / folders / projects
                        accounts                    resource groups
Policy guardrails       SCPs, Config                Azure Policy                        Organization Policy
IaC (native)            CloudFormation, CDK         Bicep / ARM                         Infrastructure Manager
                        (Terraform works on all three)
BI                      QuickSight                  Power BI                            Looker, Looker Studio`,
        },
      ],
      output: `Read the table row by row: the **concept** is what you design with, the product is what you deploy. Rows worth saying out loud in an interview because they show you are current:
- **IoT**: GCP has no first-party IoT hub since Cloud IoT Core was shut down on 16 Aug 2023.
- **Warehouse**: on Azure, new analytics work is steered to **Microsoft Fabric**.
- **Network**: a **GCP VPC is global** (subnets are regional), while AWS VPCs and Azure VNets are regional.
- **Databricks** runs on all three, so a Databricks-centred lakehouse is a good portable core in multi-cloud companies.`,
      questions: [
        { q: 'What is the Azure equivalent of S3, and what is special about ADLS Gen2?', a: 'Azure Blob Storage. ADLS Gen2 is Blob Storage with the hierarchical namespace turned on — real directories, atomic renames and POSIX-like ACLs — which makes it fast and secure for Spark/Databricks data lakes.' },
        { q: 'What do you use on GCP now that Cloud IoT Core is retired?', a: 'Devices connect to an MQTT broker — a partner/marketplace broker (e.g. HiveMQ, EMQX, ClearBlade) or one self-hosted on GKE — which forwards messages to Pub/Sub. Device identity and certificates then live in that broker or your own registry.' },
        { q: 'Is Event Hubs the same as Kafka?', a: 'It is a managed event-streaming service that exposes a Kafka-compatible endpoint, so Kafka producers/consumers can connect by changing config. It is not Apache Kafka internally and some Kafka features (e.g. certain admin APIs, compacted topics depending on tier) differ — check the tier.' },
        { q: 'Is Databricks available on all clouds?', a: 'Yes — Azure Databricks (first-party, billed through Azure), Databricks on AWS and Databricks on Google Cloud. Feature rollout can differ slightly by cloud and region, so check the docs for things like serverless compute availability.' },
        { q: 'Name one important difference between a GCP VPC and an Azure VNet.', a: 'A GCP VPC is a global resource with regional subnets, so VMs in different regions can talk inside one VPC. An Azure VNet (and an AWS VPC) is regional — cross-region needs peering.' },
      ],
      spoken: `"I learn the concepts and then map the names. Compute is EC2, Azure VMs or Compute Engine; managed Kubernetes is EKS, AKS or GKE; serverless containers are Cloud Run or Azure Container Apps. Object storage is S3, Blob with ADLS Gen2, or GCS. Streaming is Kinesis or MSK, Event Hubs with its Kafka endpoint, or Pub/Sub. For IoT, AWS and Azure have IoT Core and IoT Hub, while Google retired IoT Core in 2023, so there you run an MQTT broker that forwards to Pub/Sub. Databricks runs on all three, which makes it a good portable lakehouse core."`,
      mistakes: [
        'Proposing **Google Cloud IoT Core** or **Azure Time Series Insights** — both are retired. It signals out-of-date knowledge.',
        'Saying "Azure Active Directory" in 2026 without noting it is now **Microsoft Entra ID**. Small, but interviewers notice.',
        'Assuming equivalent services behave the same (Pub/Sub vs Kafka ordering and replay; BigQuery serverless vs Redshift clusters).',
        'Follow-up trap: "Synapse or Fabric for a new project?" Microsoft is investing in Fabric; for a new Azure analytics stack evaluate Fabric (or Databricks) first, and keep Synapse mainly for existing workloads.',
      ],
      takeaway: 'Know the concept, map the product, and mention what is retired or renamed — that is what multi-cloud interviewers check.',
    },
    {
      id: 'compute-choices',
      title: 'Compute Choices: VMs, Containers, Kubernetes, Serverless',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Pick the most managed option that still meets your needs: functions → serverless containers → Kubernetes → VMs.',
      what: `"Compute" = where your code runs. Options from **most control** to **least work**:

1. **Virtual Machines (VMs)** — a full computer in the cloud. You install the OS packages, runtime, monitoring agent and patch it. (EC2, Azure VMs, Compute Engine.)
2. **Kubernetes (K8s)** — a system that runs many containers across a group of VMs (a **cluster**), restarts them when they crash, and scales them. Managed versions: **AKS, GKE, EKS** — the provider runs the "brain" (control plane); you run your apps.
3. **Serverless containers** — you give a container image, the platform runs it, scales it (even to zero), gives you HTTPS. No cluster to manage. (**Cloud Run**, **Azure Container Apps**, AWS App Runner / ECS on Fargate.)
4. **Functions (FaaS)** — you give a single function; it runs when an event happens (HTTP call, new file, message). (Lambda, Azure Functions, Cloud Run functions.)
5. **Managed data compute** — for data work you often don't pick generic compute at all: **Databricks** clusters/serverless, BigQuery, Dataflow.

A **container** is your app plus everything it needs (Node/Python, libraries) packed into one image that runs the same everywhere — like the Docker images you already build.

#### Deeper version
How to pick — ask these questions:
- **Is it a long-running, always-on, stateful or special workload** (an MQTT broker, a legacy Windows BMS connector, licensed software)? → VM or Kubernetes StatefulSet.
- **Is it a stateless HTTP API or worker in a container?** → serverless containers first (Cloud Run / Container Apps). Scale to zero saves money for low traffic.
- **Do you have many microservices, need service mesh, custom networking, GPUs, sidecars, or a platform team?** → Kubernetes (AKS/GKE). GKE **Autopilot** removes node management.
- **Is it small glue code reacting to events** (new file landed → trigger a job; alert → send Teams message)? → Functions.
- **Is it heavy data processing (Spark)?** → Databricks jobs (or Dataflow/Dataproc) — don't run Spark yourself on VMs.

Other factors: **cold starts** (scale-to-zero platforms take time to start the first request), **max request duration** (functions have time limits), **cost model** (per-request vs per-node-hour), **team skills**, **portability** (containers move between clouds; functions are more provider-specific), and **edge**: in buildings you might run containers on gateways with **Azure IoT Edge / IoT Operations** (on Arc-enabled Kubernetes), **AWS IoT Greengrass**, or plain Docker/K3s.`,
      why: `Compute is often the biggest cost and operations burden. Choosing too low-level (VMs for everything) means patching and scaling work forever; choosing too high-level (functions for a long-running stream processor) hits time limits and cold starts. Interviewers ask "how do you pick?" to see your decision process.`,
      analogy: `Getting from A to B. **VM** = buying a car (full control, you maintain it). **Kubernetes** = running your own taxi fleet with a dispatcher (great at scale, needs a team). **Serverless containers** = calling an Uber (the car appears when needed, you pay per trip). **Functions** = a bike-share for short hops. **Databricks** = hiring a moving company for heavy loads instead of carrying boxes yourself.`,
      code: [
        {
          title: 'Decision helper for compute (run it)',
          lang: 'python',
          code: `def pick_compute(workload: dict) -> str:
    """Very simplified version of the questions an architect asks."""
    if workload.get("spark") or workload.get("big_data"):
        return "Databricks job / serverless (managed Spark)"
    if workload.get("needs_os_control") or workload.get("stateful_broker"):
        return "VM or Kubernetes StatefulSet"
    if workload.get("event_glue") and workload.get("runtime_seconds", 0) < 300:
        return "Function (Lambda / Azure Functions / Cloud Run functions)"
    if workload.get("services", 1) > 15 or workload.get("needs_gpu_or_mesh"):
        return "Managed Kubernetes (AKS / GKE / EKS)"
    return "Serverless containers (Cloud Run / Azure Container Apps)"

examples = {
    "Building-data REST API": {"services": 1},
    "Nightly bronze->silver job": {"spark": True},
    "MQTT broker for 300 sites": {"stateful_broker": True},
    "On new CSV from Planon, trigger ingest": {"event_glue": True, "runtime_seconds": 20},
    "40 microservices + GPU ML serving": {"services": 40, "needs_gpu_or_mesh": True},
}
for name, w in examples.items():
    print(f"{name:42} -> {pick_compute(w)}")`,
        },
        {
          title: 'Deploy the same container to Cloud Run and Azure Container Apps',
          lang: 'bash',
          code: `# Google Cloud Run (scales to zero, HTTPS URL out of the box)
gcloud run deploy building-api --image europe-west1-docker.pkg.dev/my-proj/apps/building-api:1.4.0 --region europe-west1 --no-allow-unauthenticated --min-instances 0 --max-instances 20

# Azure Container Apps (similar model, built on Kubernetes + KEDA under the hood)
az containerapp create --name building-api --resource-group rg-iot-prod --environment cae-iot-prod --image acriotprod.azurecr.io/building-api:1.4.0 --ingress external --target-port 8080 --min-replicas 0 --max-replicas 20`,
        },
      ],
      output: `The Python prints one line per workload:

\`\`\`text
Building-data REST API                     -> Serverless containers (Cloud Run / Azure Container Apps)
Nightly bronze->silver job                 -> Databricks job / serverless (managed Spark)
MQTT broker for 300 sites                  -> VM or Kubernetes StatefulSet
On new CSV from Planon, trigger ingest     -> Function (Lambda / Azure Functions / Cloud Run functions)
40 microservices + GPU ML serving          -> Managed Kubernetes (AKS / GKE / EKS)
\`\`\`

The CLI commands show that moving one container between Cloud Run and Container Apps is mostly configuration — containers keep you portable. \`--no-allow-unauthenticated\` on Cloud Run means callers need an identity token (don't expose internal APIs publicly).`,
      questions: [
        { q: 'When would you choose Kubernetes over Cloud Run / Container Apps?', a: 'When you have many services that need fine-grained networking, sidecars or a service mesh, GPUs, stateful workloads, custom operators, or a platform team that standardises on K8s. For a few stateless APIs, serverless containers are cheaper to operate.' },
        { q: 'What is a cold start?', a: 'The delay when a scale-to-zero platform has to start a new instance (pull image, start runtime) before handling a request. Fix with min instances > 0, smaller images, and lazy initialisation.' },
        { q: 'Would you run Spark on your own VMs?', a: 'Almost never today. Use Databricks (or Dataproc/EMR) so cluster creation, autoscaling, runtime versions and governance are managed. Self-managed Spark is only for very special cases.' },
        { q: 'What compute would you use at the edge in a building?', a: 'A small industrial PC or gateway running containers — Azure IoT Edge/IoT Operations on Arc-enabled Kubernetes, AWS IoT Greengrass, or Docker/K3s — to read BACnet/Modbus/OPC UA, buffer data, and forward over MQTT.' },
      ],
      spoken: `"I pick the most managed option that meets the requirements. Heavy data processing goes to Databricks, not self-managed Spark. Stateless APIs and workers go to serverless containers like Cloud Run or Azure Container Apps — they scale to zero and need no cluster. Small event glue, like 'a new Planon export landed, start ingestion', is a function. I move to AKS or GKE when there are many services, stateful components like an MQTT broker, GPUs or a platform team. VMs are for special or legacy software. At the edge I'd run containers on gateways."`,
      mistakes: [
        'Choosing Kubernetes for two small APIs "because it is the standard". You inherit upgrades, node pools, ingress and security for no benefit.',
        'Using functions for long-running or streaming work and hitting timeout and concurrency limits.',
        'Forgetting cold starts on user-facing APIs; set min instances for latency-sensitive endpoints.',
        'Follow-up trap: "Isn\'t serverless always cheaper?" No — for steady high traffic, reserved/committed VMs or K8s nodes can be cheaper than per-request pricing. Compare with real numbers.',
      ],
      takeaway: 'Default to managed: Databricks for data, serverless containers for APIs, functions for glue, Kubernetes for complex platforms, VMs only when you must.',
    },
    {
      id: 'storage-block-file-object',
      title: 'Storage Types: Block vs File vs Object',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Block = a raw disk for one VM; file = a shared folder; object = unlimited files-with-metadata over HTTP — the base of every data lake.',
      what: `Clouds give you three kinds of storage:

- **Block storage** — a virtual **hard disk** attached to one VM (EBS, Azure Managed Disks, GCP Persistent Disk). The OS formats it (ext4, NTFS). Fast, low latency, used for OS disks and databases you run yourself. Usually attached to **one** machine at a time.
- **File storage** — a **shared network folder** many machines can mount at the same time using NFS or SMB (EFS, Azure Files, Filestore). Good for legacy apps that expect a file system path.
- **Object storage** — store **objects** (a file + metadata + a unique key) in **buckets/containers**, read and write over **HTTP APIs** (S3, Azure Blob Storage, Google Cloud Storage). Practically unlimited size, very cheap, very durable (designed for 11 nines = 99.999999999% durability). No "editing in place" — you replace whole objects.

A **data lake** is just object storage holding lots of raw and processed files (JSON, CSV, **Parquet**, **Delta Lake** tables). Databricks, BigQuery external tables and Synapse/Fabric all read from object storage.

#### Deeper version
- Object storage historically had a **flat namespace**: \`raw/site=BLR01/2026/12/16/file.json\` is one key with slashes in its name, not real folders. "Renaming a folder" = copying every object → slow and not atomic. **ADLS Gen2** (Blob with **hierarchical namespace, HNS**) adds real directories, atomic rename and POSIX-style ACLs; GCS has an optional **hierarchical namespace** for buckets too (newer feature — check availability). S3 has **S3 Express One Zone directory buckets** for low latency; normal S3 buckets stay flat.
- **Delta Lake** sits on top of object storage and adds a **transaction log** (\`_delta_log\`), giving ACID transactions, time travel and schema enforcement — that is why the "lakehouse" works on cheap object storage.
- Performance on object storage = **throughput, not latency**. Many small files (thousands of 2 KB sensor JSONs) are slow and expensive to list/read → compact them into larger Parquet/Delta files (128 MB–1 GB). This "small files problem" is very common in IoT.
- Block disk types: standard HDD, SSD, premium/ultra SSD, Hyperdisk — you pay for provisioned size (and sometimes IOPS), not for what you use.
- Consistency: S3, GCS and Azure Blob are now **strongly consistent** for read-after-write (S3 since Dec 2020).`,
      why: `Picking the wrong storage is expensive: putting 50 TB of historical sensor data on premium SSD disks instead of object storage can cost 10–20× more. Object storage is the foundation of the lakehouse; block and file storage are for VMs and legacy apps.`,
      analogy: `**Block** = your own laptop's hard drive — fast, only you use it. **File** = a shared office drive (S: drive) everyone can open at once. **Object** = a huge warehouse with numbered boxes: you hand over a box with a label, get it back by its number, and the warehouse never runs out of space — but you can't rearrange items inside a box; you swap the whole box.`,
      code: [
        {
          title: 'Upload sensor files to object storage on each cloud',
          lang: 'bash',
          code: `# Azure (ADLS Gen2 = storage account with hierarchical namespace enabled)
az storage account create --name stiotlakeprod --resource-group rg-iot-prod --location westeurope --sku Standard_ZRS --kind StorageV2 --hns true
az storage fs file upload --account-name stiotlakeprod --file-system raw --path "bms/site=BLR01/2026/12/16/readings.json" --source ./readings.json --auth-mode login

# Google Cloud Storage
gcloud storage buckets create gs://iot-lake-raw-prod --location=europe-west1 --uniform-bucket-level-access
gcloud storage cp ./readings.json gs://iot-lake-raw-prod/bms/site=BLR01/2026/12/16/readings.json

# AWS S3
aws s3 cp ./readings.json s3://iot-lake-raw-prod/bms/site=BLR01/2026/12/16/readings.json`,
        },
        {
          title: 'Why many tiny files hurt (run it)',
          lang: 'python',
          code: `# One building sends 1 reading per sensor per minute; each reading saved as its own file.
sensors_per_building = 400
buildings = 300
files_per_day = sensors_per_building * buildings * 60 * 24
print(f"Files per day if one file per reading: {files_per_day:,}")

# Object stores charge per request (illustrative price, check your cloud's price list).
price_per_10k_writes = 0.05
print(f"Write requests cost/day: ~{files_per_day / 10_000 * price_per_10k_writes:,.2f} (currency units)")

# Batch 1 minute of a whole building into one file instead:
batched = buildings * 60 * 24
print(f"Files per day if batched per building-minute: {batched:,} ({files_per_day // batched}x fewer)")`,
        },
      ],
      output: `The CLI uploads the same file to ADLS Gen2, GCS and S3 under a **partitioned path** (\`site=BLR01/2026/12/16\`) — a common layout so engines can skip folders they don't need. \`--hns true\` is the switch that makes a storage account ADLS Gen2.

The Python prints:

\`\`\`text
Files per day if one file per reading: 172,800,000
Write requests cost/day: ~864.00 (currency units)
Files per day if batched per building-minute: 432,000 (400x fewer)
\`\`\`

The lesson: **batch** sensor data at the edge or in the stream before landing it, then compact into Delta tables. Request counts and file counts matter as much as GBs.`,
      questions: [
        { q: 'What is the difference between block, file and object storage?', a: 'Block is a raw disk attached to one VM (fast, for OS/databases). File is a shared network file system mounted by many machines (NFS/SMB). Object storage keeps whole objects with metadata in buckets over HTTP — cheap, unlimited, durable — and is the base of data lakes.' },
        { q: 'What does the hierarchical namespace in ADLS Gen2 give you?', a: 'Real directories, atomic directory rename/delete and POSIX-like ACLs on folders and files. Spark jobs that write to temp folders and rename them become fast and safe, and you can secure folders per team.' },
        { q: 'Why is the "small files problem" common in IoT?', a: 'Devices send tiny messages often; writing each as a file creates millions of objects. Listing and opening them is slow and request costs grow. Fix: batch in the stream, write larger Parquet/Delta files, and run OPTIMIZE/compaction.' },
        { q: 'Where would you store Delta Lake tables?', a: 'On object storage — ADLS Gen2, GCS or S3 — usually as Unity Catalog managed tables in a storage location the platform team controls.' },
      ],
      spoken: `"There are three storage types. Block storage is a virtual disk for one VM, used for OS and self-run databases. File storage is a shared NFS or SMB folder for apps that need a file path. Object storage — S3, Blob or GCS — stores whole objects over HTTP, is very cheap and durable, and is the base of every data lake. On Azure I'd enable the hierarchical namespace to get ADLS Gen2, which gives real folders, atomic renames and ACLs for Spark. For IoT I watch out for the small-files problem and batch data into large Delta files."`,
      mistakes: [
        'Creating a "data lake" storage account on Azure without HNS. You cannot simply flip it later on an existing account without an upgrade process — decide at creation.',
        'Writing one object per sensor reading. Request costs and listing time explode; batch and compact.',
        'Using file shares as a data lake because "it looks like folders". Spark and Databricks are built for object storage APIs.',
        'Follow-up trap: "Can two VMs write to the same block disk?" Normally no; some clouds support shared/multi-attach disks for clustered software, but it needs a cluster-aware file system. Use file or object storage for sharing.',
      ],
      takeaway: 'Block for one VM, file for shared folders, object storage (ADLS Gen2/GCS/S3) for data lakes — and avoid millions of tiny files.',
    },
    {
      id: 'object-storage-tiers-lifecycle',
      title: 'Object Storage Tiers and Lifecycle Rules',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Move data automatically from hot to cool to archive as it ages; pay less per GB but more to read it back.',
      what: `Object storage has **tiers** (also called **storage classes**). The idea: data you read often lives in an expensive-to-store but cheap-to-read tier; old data moves to a cheap-to-store but expensive-to-read tier.

- **Azure Blob**: **Hot** → **Cool** (30-day minimum) → **Cold** (90-day minimum) → **Archive** (180-day minimum, offline: must be "rehydrated", which takes hours).
- **Google Cloud Storage**: **Standard** → **Nearline** (30 days) → **Coldline** (90 days) → **Archive** (365 days). All GCS classes are online (millisecond access), just pricier to read.
- **AWS S3**: **Standard** → **Standard-IA** (infrequent access) → **Glacier Instant Retrieval** → **Glacier Flexible Retrieval** → **Glacier Deep Archive**. Also **Intelligent-Tiering** moves objects automatically based on access.

The "minimum" means you pay for at least that many days even if you delete early.

A **lifecycle rule (policy)** is a rule like "after 30 days move to cool; after 365 days move to archive; after 7 years delete". The cloud applies it automatically every day.

#### Deeper version
- **Design the lake around tiers**: raw/bronze data (replayable source of truth) is often kept long but rarely read → cool/cold after a month. Silver/gold Delta tables queried daily stay **hot**.
- **Careful with Delta tables**: do NOT put lifecycle "archive" rules on folders that hold **active Delta tables** — Delta reads old data files and the \`_delta_log\`; an archived file breaks queries. Instead: use \`VACUUM\` to delete unreferenced files, and archive whole **exported** partitions or raw landing zones.
- **Retrieval & early-deletion fees** can surprise you: reading 10 TB from Archive for a one-off reprocessing can cost more than a year of hot storage. Model the cost before you tier.
- **Redundancy options** are separate from tiers: Azure LRS/ZRS/GRS/GZRS; GCS region/dual-region/multi-region; S3 is multi-AZ by default (except One Zone classes).
- **Retention & immutability**: for audit/ESG data you can use **immutable storage** (Azure immutability policies, GCS Bucket Lock / retention policy, S3 Object Lock) so nobody — not even admins — can delete data before a date.
- **Soft delete and versioning** protect against accidental deletes and ransomware — turn them on for the lake.`,
      why: `IoT platforms grow forever: 300 buildings × 400 sensors × every minute is terabytes per year. Without tiering, storage cost grows linearly and nobody notices until the bill is huge. Lifecycle rules are a cheap, automatic FinOps win and help meet data-retention rules (delete after N years under GDPR).`,
      analogy: `Your clothes. This season's clothes are in the wardrobe (hot — quick to grab). Last season's are in a box under the bed (cool). Old memories are in a storage unit across town (archive) — cheap per month, but a trip and a fee every time you want something back. A lifecycle rule is a helper who moves things for you on a schedule.`,
      code: [
        {
          title: 'Azure Blob lifecycle policy for the raw zone (JSON)',
          lang: 'json',
          code: `{
  "rules": [
    {
      "name": "raw-landing-tiering",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": { "blobTypes": ["blockBlob"], "prefixMatch": ["raw/bms/", "raw/meters/"] },
        "actions": {
          "baseBlob": {
            "tierToCool":    { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 365 },
            "delete":        { "daysAfterModificationGreaterThan": 2555 }
          }
        }
      }
    }
  ]
}`,
        },
        {
          title: 'Same idea on GCS and S3',
          lang: 'bash',
          code: `# GCS: lifecycle.json contains rules like
# {"rule":[{"action":{"type":"SetStorageClass","storageClass":"NEARLINE"},"condition":{"age":30,"matchesPrefix":["raw/"]}}]}
gcloud storage buckets update gs://iot-lake-raw-prod --lifecycle-file=lifecycle.json

# S3: lifecycle.json contains Transitions to STANDARD_IA (30d) and GLACIER (365d), Expiration 2555d
aws s3api put-bucket-lifecycle-configuration --bucket iot-lake-raw-prod --lifecycle-configuration file://lifecycle.json`,
        },
        {
          title: 'Estimate yearly savings from tiering (run it, illustrative prices)',
          lang: 'python',
          code: `# Illustrative prices per GB-month — always check your region's price list.
PRICE = {"hot": 0.020, "cool": 0.010, "archive": 0.002}
new_gb_per_month = 2_000          # 2 TB of raw sensor data lands every month
months = 36

all_hot = 0.0
tiered = 0.0
for m in range(1, months + 1):
    for age in range(m):          # one batch per past month, "age" months old
        all_hot += new_gb_per_month * PRICE["hot"]
        tier = "hot" if age < 1 else "cool" if age < 12 else "archive"
        tiered += new_gb_per_month * PRICE[tier]

print(f"3 years, everything hot : {all_hot:>10,.0f}")
print(f"3 years, with lifecycle : {tiered:>10,.0f}")
print(f"Saving                  : {1 - tiered / all_hot:.0%}")`,
        },
      ],
      output: `The Azure policy moves raw BMS and meter files to **Cool** after 30 days, **Archive** after a year and deletes them after ~7 years (2555 days) — a typical retention for audit data. Note the **prefix filter**: it only touches the raw landing zone, not the Delta tables.

The Python prints roughly:

\`\`\`text
3 years, everything hot :     26,640
3 years, with lifecycle :      9,240
Saving                  : 65%
\`\`\`

So tiering cuts storage cost by roughly two-thirds in this example — before counting retrieval fees, which is why you only archive data you rarely read.`,
      questions: [
        { q: 'What are storage tiers and why use them?', a: 'Price classes for object storage: hot/standard for frequent access, cool/nearline and cold/coldline for infrequent, archive for rarely read data. Storage gets cheaper and reads get more expensive/slower. They cut cost for data that ages, like sensor history.' },
        { q: 'What is a lifecycle policy?', a: 'An automatic rule on a bucket/container that changes the tier or deletes objects based on age, prefix or other conditions — e.g. cool after 30 days, archive after 1 year, delete after 7 years.' },
        { q: 'Can you put Delta tables in the archive tier?', a: 'Not active ones — queries would hit offline files and fail. Keep active Delta tables hot, use VACUUM to remove unreferenced files, and only archive raw landing files or exported snapshots.' },
        { q: 'What is the catch with archive storage?', a: 'Minimum storage duration, early-deletion fees, retrieval fees per GB, and on Azure/S3 Glacier Flexible/Deep Archive a rehydration delay of hours. Reprocessing archived data needs planning.' },
      ],
      spoken: `"Object storage has tiers — hot, cool, cold and archive on Azure; Standard, Nearline, Coldline and Archive on GCS; and the Glacier family on S3. Storage gets cheaper as you go down, but reading gets slower and more expensive, and there are minimum durations. I use lifecycle policies on the raw landing zone: cool after 30 days, archive after a year, delete after the retention period. I keep active Delta tables hot and clean them with VACUUM, because archiving files a Delta table still references would break queries."`,
      mistakes: [
        'Applying a lifecycle rule to the whole container, including active Delta tables — queries start failing months later.',
        'Ignoring early-deletion and retrieval fees; moving data to archive and then reprocessing it monthly costs more than leaving it hot.',
        'Confusing **tier** (access pattern, price) with **redundancy** (LRS/ZRS/GRS). They are separate settings.',
        'Follow-up trap: "How do you make sure ESG audit data can\'t be deleted?" Use immutability (Azure immutable blob policies, GCS Bucket Lock, S3 Object Lock) plus restricted IAM — not just a lifecycle rule.',
      ],
      takeaway: 'Tier raw data down as it ages with lifecycle rules, keep active Delta tables hot, and always count retrieval fees.',
    },
    {
      id: 'networking-vpc-subnets-cidr',
      title: 'Cloud Networking from Zero: VPC/VNet, Subnets, CIDR',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A VPC/VNet is your private network in the cloud, split into subnets using CIDR IP ranges you must plan so they never overlap.',
      what: `- **IP address** — a number that identifies a machine on a network, like \`10.20.1.15\`. Private ranges (not reachable from the internet) are \`10.0.0.0/8\`, \`172.16.0.0/12\`, \`192.168.0.0/16\`.
- **CIDR notation** — a way to write a range of IPs: \`10.20.0.0/16\` means "the first 16 bits are fixed" → 2^(32-16) = **65,536 addresses**. \`/24\` = 256 addresses, \`/28\` = 16. Bigger number after the slash = **smaller** range.
- **VPC / VNet** — **Virtual Private Cloud** (AWS, GCP) or **Virtual Network** (Azure): your own isolated private network inside the cloud. Resources inside can talk privately.
- **Subnet** — a slice of the VPC range, e.g. \`10.20.1.0/24\` for APIs, \`10.20.2.0/24\` for databases. You put security rules and routes per subnet.
- **Public vs private subnet** — public subnets have a route to the internet; private ones don't (they reach out via NAT, see next topic).

Differences:
- AWS VPC and Azure VNet are **regional**; subnets are per zone on AWS and region-wide on Azure.
- A GCP VPC is **global**; subnets are **regional**.
- Clouds **reserve** some IPs in every subnet (Azure 5, AWS 5, GCP 4), so a \`/28\` gives you 11 usable on Azure.

#### Deeper version
**IP planning (IPAM)** is a real architecture task:
- Every VPC/VNet that will ever be **peered** or connected to **on-premises / building networks** must have **non-overlapping** ranges. Overlap = you cannot route between them, and fixing it later means rebuilding networks.
- Building/OT networks often use \`192.168.x.x\` or \`10.x\` ranges chosen by vendors years ago — collect them **before** picking cloud ranges.
- Kubernetes eats IPs: AKS with Azure CNI (flat mode) gives every pod a VNet IP; GKE VPC-native clusters need secondary ranges for pods and services. Plan big ranges (e.g. /16 for pods) or use overlay modes (Azure CNI Overlay).
- Some PaaS services need a **dedicated / delegated subnet** (Azure Databricks VNet injection needs two subnets — host/public and container/private; Container Apps environments, App Service VNet integration, etc.).
- Use an address plan like: \`10.0.0.0/8\` for cloud → \`/16\` per region per environment → \`/24\` per subnet. Write it down in a central IPAM sheet or tool (Azure Virtual Network Manager IPAM, AWS VPC IPAM).`,
      why: `Every secure cloud design keeps data services **off the public internet** and inside private networks. Bad IP planning is one of the most painful mistakes to fix: if your cloud VNet overlaps with a store or building network, you can't connect them over VPN later. Interviewers expect you to read and calculate CIDRs.`,
      analogy: `A VPC is a gated housing society. Subnets are the blocks inside it (Block A for apartments = APIs, Block B for the generator room = databases). The CIDR is the range of flat numbers each block may use. If two societies use the same flat numbers and you join them with a bridge, the postman can't tell which "Flat 101" you mean — that's overlapping CIDRs.`,
      code: [
        {
          title: 'CIDR calculator with Python\'s standard library (run it)',
          lang: 'python',
          code: `import ipaddress

vnet = ipaddress.ip_network("10.20.0.0/16")
print(f"VNet {vnet}: {vnet.num_addresses:,} addresses")

# Carve /24 subnets for the IoT platform
subnets = list(vnet.subnets(new_prefix=24))
plan = {
    "snet-ingestion": subnets[0],
    "snet-apis": subnets[1],
    "snet-private-endpoints": subnets[2],
    "snet-dbx-host": subnets[4],
    "snet-dbx-container": subnets[5],
}
for name, net in plan.items():
    usable_azure = net.num_addresses - 5          # Azure reserves 5 IPs per subnet
    print(f"{name:24} {str(net):15} usable on Azure: {usable_azure}")

# Overlap check against a building network we must reach over VPN
building_lan = ipaddress.ip_network("10.20.4.0/22")
clashes = [n for n, net in plan.items() if net.overlaps(building_lan)]
print("Overlaps with building LAN:", clashes or "none")`,
        },
        {
          title: 'Create a VNet/VPC with a subnet',
          lang: 'bash',
          code: `# Azure: regional VNet + subnet
az network vnet create --name vnet-iot-prod-weu --resource-group rg-net-prod --location westeurope --address-prefixes 10.20.0.0/16 --subnet-name snet-apis --subnet-prefixes 10.20.1.0/24

# Google Cloud: global VPC in custom mode + one regional subnet
gcloud compute networks create vpc-iot-prod --subnet-mode=custom
gcloud compute networks subnets create snet-apis-euw1 --network=vpc-iot-prod --region=europe-west1 --range=10.30.1.0/24 --enable-private-ip-google-access

# AWS: VPC + subnet in one AZ
aws ec2 create-vpc --cidr-block 10.40.0.0/16
aws ec2 create-subnet --vpc-id vpc-0abc123 --cidr-block 10.40.1.0/24 --availability-zone eu-north-1a`,
        },
      ],
      output: `The Python prints the VNet size (65,536), each /24 subnet with 251 usable addresses on Azure, and then:

\`\`\`text
Overlaps with building LAN: ['snet-dbx-host', 'snet-dbx-container']
\`\`\`

The building LAN \`10.20.4.0/22\` covers \`10.20.4.0\` – \`10.20.7.255\`, which collides with the Databricks subnets. You would catch this **before** deploying and pick another cloud range. That is exactly the conversation interviewers want to hear.

The CLI shows the regional VNet on Azure, the global VPC + regional subnet on GCP (with Private Google Access so private VMs can reach Google APIs), and the per-AZ subnet on AWS.`,
      questions: [
        { q: 'How many addresses are in a /24, and how many can you use on Azure?', a: '256 addresses; Azure reserves 5 per subnet (network, gateway, 2 for DNS, broadcast), so 251 usable. AWS also reserves 5, GCP 4.' },
        { q: 'Why must CIDR ranges not overlap?', a: 'Routing needs each destination IP to be unique. If a cloud VNet and a building network (or two peered VNets) share a range, traffic can\'t be routed between them; peering and VPN setups will be rejected or break.' },
        { q: 'What is the difference between a GCP VPC and an Azure VNet?', a: 'A GCP VPC is global with regional subnets; one VPC can span regions. An Azure VNet is regional; to connect regions you peer VNets (often in a hub-and-spoke design).' },
        { q: 'How would you plan IP ranges for a multi-region platform?', a: 'Collect existing on-prem/building ranges first, reserve a big private block (e.g. 10.0.0.0/8 slice) for cloud, give each region/environment a non-overlapping /16, and allocate /24s per subnet, leaving room for Kubernetes pods and delegated subnets. Track it in IPAM.' },
      ],
      spoken: `"A VPC on AWS or GCP, or a VNet on Azure, is my private network in the cloud. I split it into subnets using CIDR ranges — a /16 is 65 thousand addresses, a /24 is 256 — and I put different tiers in different subnets with their own security rules. GCP VPCs are global, Azure VNets are regional. The most important thing is IP planning: ranges must never overlap with other VNets or with building and store networks, otherwise we can't route over VPN later. Kubernetes and Databricks VNet injection need extra address space, so I plan for that upfront."`,
      mistakes: [
        'Using the default \`10.0.0.0/16\` everywhere. The day you peer two such networks or connect a site using it, routing fails.',
        'Making subnets too small for Kubernetes pods or Databricks clusters; autoscaling stops when IPs run out.',
        'Forgetting reserved IPs per subnet when sizing small subnets.',
        'Follow-up trap: "Is a private IP enough to be secure?" No — private addressing stops direct internet access, but you still need NSGs/firewall rules, identity-based access and private endpoints for PaaS.',
      ],
      takeaway: 'Plan non-overlapping CIDR ranges up front (including building networks and Kubernetes), then carve subnets per tier.',
    },
    {
      id: 'iam-basics-each-cloud',
      title: 'Identity & Access Management on Azure, GCP and AWS',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'IAM answers "who can do what on which resource": a principal gets a role at a scope — always with least privilege.',
      what: `**IAM (Identity and Access Management)** decides **who** (a person or a program) can do **what** (read, write, delete) on **which resource**.

Three words to learn:
- **Principal / identity** — who is asking: a user, a group, or a **workload identity** (a program's identity: managed identity on Azure, service account on GCP, IAM role on AWS).
- **Role / permission** — what they can do. A **role** is a named bundle of permissions, e.g. "Storage Blob Data Reader" or "roles/bigquery.dataViewer".
- **Scope / resource** — where it applies: one storage account, a resource group, a project, a whole subscription.

How each cloud does it:
- **Azure**: people and apps live in **Microsoft Entra ID** (formerly Azure AD). Access to resources = **Azure RBAC role assignments**: (principal, role, scope). Scope can be management group → subscription → resource group → resource; assignments **inherit** downward.
- **GCP**: identities are Google accounts / Cloud Identity / Workspace groups and **service accounts**. You **bind** a role to a principal on a resource (organization, folder, project, or a single bucket/dataset) in an **IAM policy**; it inherits down the hierarchy.
- **AWS**: **IAM users, groups and roles**; permissions are **JSON policy documents** (Allow/Deny, Action, Resource, Condition). People usually sign in via **IAM Identity Center** (SSO) and **assume roles**.

**Least privilege** = give only the permissions needed, on the smallest scope, for the shortest time.

#### Deeper version
- **Control plane vs data plane**: on Azure, "Contributor" on a storage account lets you manage the account (control plane) but **not** read blobs with Entra auth — that needs a **data** role like "Storage Blob Data Reader". Many people get confused here.
- **Groups, not individuals**: assign roles to Entra/Google groups; join/leave is handled by HR processes. Review access regularly (access reviews).
- **Just-in-time (JIT) admin**: Azure **PIM** (Privileged Identity Management), GCP Privileged Access Manager, AWS temporary elevated access — admins activate a role for 1–8 hours with approval and audit.
- **Deny & guardrails**: AWS has explicit Deny and SCPs; Azure has deny assignments (limited) and Azure Policy; GCP has IAM deny policies and Organization Policies.
- **Conditions**: GCP IAM conditions and Azure ABAC conditions (e.g. only blobs with tag \`site=BLR01\`); AWS policy Conditions (e.g. only from a VPC endpoint).
- **Data platform layer**: inside Databricks, **Unity Catalog** grants (\`GRANT SELECT ON TABLE ...\`) control table/row/column access — cloud IAM controls the **storage underneath**, which only the platform's identity should touch.`,
      why: `Most cloud security incidents are identity incidents: leaked keys, over-privileged accounts, admins without MFA. A clean IAM design (groups, least privilege, workload identities, no long-lived keys) is the single biggest security win and something every interviewer for a platform role will probe.`,
      analogy: `An office building with key cards. **Identity** = your employee card. **Role** = the access profile printed on it ("cleaner", "IT admin"). **Scope** = which floors and rooms the card opens. Least privilege = the cleaner's card opens the corridors, not the server room — and the visiting technician's card expires at 6 pm.`,
      code: [
        {
          title: 'Give a group read access to sensor data — three clouds',
          lang: 'bash',
          code: `# Azure: role assignment = principal + role + scope (data-plane role on one container)
az role assignment create --assignee-object-id <group-object-id> --assignee-principal-type Group --role "Storage Blob Data Reader" --scope "/subscriptions/<sub-id>/resourceGroups/rg-iot-prod/providers/Microsoft.Storage/storageAccounts/stiotlakeprod/blobServices/default/containers/gold"

# Google Cloud: bind a role to a group on ONE dataset-level resource (bucket here)
gcloud storage buckets add-iam-policy-binding gs://iot-lake-gold-prod --member="group:energy-analysts@example.com" --role="roles/storage.objectViewer"

# AWS: attach a managed policy to a role that analysts assume via IAM Identity Center
aws iam attach-role-policy --role-name EnergyAnalysts --policy-arn arn:aws:iam::123456789012:policy/GoldBucketReadOnly`,
        },
        {
          title: 'AWS least-privilege policy: read only one prefix, only via a VPC endpoint',
          lang: 'json',
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadGoldEnergyOnly",
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::iot-lake-gold-prod/energy/*",
      "Condition": { "StringEquals": { "aws:SourceVpce": "vpce-0a1b2c3d4e5f" } }
    },
    {
      "Sid": "ListOnlyThatPrefix",
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::iot-lake-gold-prod",
      "Condition": { "StringLike": { "s3:prefix": ["energy/*"] } }
    }
  ]
}`,
        },
      ],
      output: `All three commands give the **energy analysts group** read-only access to gold data — not individuals, not write, not the whole subscription/project. The Azure one uses a **data-plane** role scoped to a single container; GCP binds a role on one bucket; AWS attaches a policy to a role people assume.

The JSON policy allows reading objects only under \`energy/\` and only when the request comes through a specific **VPC endpoint** — so even with valid credentials, a request from the internet is denied. Conditions like this are how you layer identity and network security.`,
      questions: [
        { q: 'What is least privilege and how do you apply it?', a: 'Grant only the permissions needed, at the smallest scope, for the shortest time. Use built-in narrow roles, assign to groups, scope to a resource or resource group instead of a subscription, use JIT elevation for admins, and review access regularly.' },
        { q: 'On Azure, why can a Contributor not read blobs?', a: 'Contributor is a control-plane role (manage the resource). Reading data with Entra auth needs a data-plane role such as Storage Blob Data Reader. (Contributor could list account keys if key access is enabled — which is why you disable shared-key access.)' },
        { q: 'How does IAM inheritance work on GCP?', a: 'Policies set on the organization or a folder are inherited by all projects and resources below. The effective permission is the union of all bindings along the path (minus any deny policies).' },
        { q: 'What is the difference between an Entra ID role and an Azure RBAC role?', a: 'Entra roles (e.g. Global Administrator, User Administrator) manage the directory — users, groups, apps. Azure RBAC roles (Owner, Contributor, Reader, data roles) manage Azure resources in subscriptions. They are separate systems.' },
      ],
      spoken: `"IAM is who can do what on which resource. On Azure, identities live in Entra ID and access is an RBAC role assignment — principal, role and scope — inherited down from management group to resource. GCP binds roles to principals on the org, folder, project or a single resource. AWS uses JSON policies attached to roles that people assume through Identity Center. My rules are: assign to groups, least privilege at the smallest scope, separate control-plane from data-plane roles, just-in-time admin with PIM, and workload identities instead of keys. Table-level access inside Databricks I'd handle with Unity Catalog grants."`,
      mistakes: [
        'Giving "Owner" or "Editor" on the whole subscription/project to developers "to unblock them". It becomes permanent and dangerous.',
        'Assigning roles to individual users instead of groups — impossible to audit at scale.',
        'Using the GCP basic roles (Owner/Editor/Viewer) in production instead of predefined fine-grained roles.',
        'Follow-up trap: "A user has Reader on the subscription but still can\'t open a blob. Why?" Reader is control-plane; they need a Storage Blob Data role (and network access to the account).',
      ],
      takeaway: 'Principal + role + scope, assigned to groups, least privilege, JIT for admins, and workload identities instead of keys.',
    },
    {
      id: 'resource-hierarchy',
      title: 'Resource Hierarchy: Management Groups, Projects, Accounts',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Azure: management groups → subscriptions → resource groups; GCP: organization → folders → projects; AWS: organization → OUs → accounts. Policies and access inherit downward.',
      what: `Every cloud organises resources in a **tree**. Access rules, policies and billing attached high up **flow down** to everything below.

- **Azure**: **Tenant** (your Entra ID directory) → **Management groups** (folders for subscriptions, up to 6 levels) → **Subscriptions** (billing + isolation boundary) → **Resource groups** (a folder of related resources with the same lifecycle) → **Resources**.
- **GCP**: **Organization** (tied to your company domain) → **Folders** (departments, environments) → **Projects** (billing + isolation + API enablement boundary) → **Resources**.
- **AWS**: **Organization** (management account) → **Organizational Units (OUs)** → **Accounts** (the isolation + billing boundary) → resources (grouped by tags, since AWS has no resource groups in the same sense).

So the **"unit of isolation"** is: Azure **subscription**, GCP **project**, AWS **account**. You usually create **one per workload per environment** (e.g. \`iot-platform-dev\`, \`iot-platform-prod\`).

#### Deeper version
A typical layout for a real-estate data platform:

- Separate **platform** (shared networking hub, identity, logging) from **workloads** (IoT ingestion, lakehouse, APIs).
- Separate **prod** from **non-prod** at the subscription/project/account level, so a mistake in dev can't touch prod and costs are clearly separated.
- Put **guardrails** at the management-group/folder/OU level: allowed regions (EU only), deny public IPs on storage, require tags, require encryption.
- **Limits** guide the design: subscriptions/projects have quotas (vCPUs, IPs, API calls); splitting workloads avoids hitting them.
- **Billing**: Azure subscriptions roll up to a billing account/EA; GCP projects link to a **billing account**; AWS consolidated billing at the organization.
- **Resource groups (Azure)** should group things that are **deployed and deleted together** (e.g. one Databricks workspace + its storage + access connector), not "all storage accounts".
- Databricks itself adds a hierarchy **inside**: account → workspaces; and Unity Catalog → metastore (one per region) → catalogs → schemas → tables. A common pattern: catalogs per environment or per domain (\`prod_energy\`, \`dev_energy\`).`,
      why: `The hierarchy is how you scale governance: instead of setting rules on 2,000 resources, you set them once on a management group/folder. It also gives clean cost reporting and a blast-radius boundary — a compromised dev project can't reach prod.`,
      analogy: `A company org chart. The CEO's rules (no data outside the EU) apply to every department. Each department (folder/management group) adds its own rules. Each team (subscription/project/account) has its own budget. Each project folder on a shared drive (resource group) holds files that belong together.`,
      code: [
        {
          title: 'One layout drawn for all three clouds',
          lang: 'text',
          code: `AZURE                                GOOGLE CLOUD                       AWS
Tenant (Entra ID)                    Organization (example.com)         Organization (mgmt account)
└─ MG: Contoso-Root                  ├─ Folder: platform                ├─ OU: Security
   ├─ MG: Platform                   │  ├─ Project: net-hub-prod        │  ├─ Account: log-archive
   │  ├─ Sub: connectivity (hub)     │  └─ Project: logging-prod        │  └─ Account: audit
   │  ├─ Sub: identity               └─ Folder: real-estate-data        ├─ OU: Infrastructure
   │  └─ Sub: management (logs)         ├─ Folder: prod                 │  └─ Account: network-hub
   └─ MG: Landing Zones                 │  ├─ Project: iot-ingest-prod  └─ OU: Workloads
      ├─ MG: Corp (private only)        │  └─ Project: lakehouse-prod      ├─ OU: Prod
      │  ├─ Sub: iot-platform-prod      └─ Folder: nonprod                 │  └─ Account: iot-prod
      │  └─ Sub: iot-platform-dev          └─ Project: lakehouse-dev       └─ OU: NonProd
      └─ MG: Online (internet-facing)                                         └─ Account: iot-dev
         └─ Sub: building-portal-prod
Policies at MG level                 Org Policies at org/folder         SCPs at OU level
RBAC inherited down                  IAM inherited down                 IAM per account (+ Identity Center)`,
        },
        {
          title: 'Create the containers from the CLI',
          lang: 'bash',
          code: `# Azure: management group, move a subscription into it, create a resource group
az account management-group create --name mg-realestate-prod --display-name "Real Estate Prod"
az account management-group subscription add --name mg-realestate-prod --subscription <sub-id>
az group create --name rg-lakehouse-prod-weu --location westeurope --tags env=prod owner=data-platform costcenter=RE-1234

# Google Cloud: folder + project under it, link billing
gcloud resource-manager folders create --display-name="real-estate-data" --organization=123456789012
gcloud projects create lakehouse-prod-7f3a --folder=987654321 --labels=env=prod,owner=data-platform
gcloud billing projects link lakehouse-prod-7f3a --billing-account=000000-AAAAAA-BBBBBB

# AWS: create an account inside the organization
aws organizations create-account --email iot-prod@example.com --account-name "iot-prod"`,
        },
      ],
      output: `The diagram shows the same design idea on each cloud: a **platform** branch (network hub, identity, logs), a **workloads** branch split by **prod / non-prod**, and guardrails attached high up. On Azure the "Corp vs Online" split comes from the Azure landing zone reference (Corp = private only, Online = internet-facing).

The CLI creates the containers. Notice the **tags/labels** (\`env\`, \`owner\`, \`costcenter\`) added at creation — they power cost reports and policy later.`,
      questions: [
        { q: 'What is the equivalent of an Azure subscription on GCP and AWS?', a: 'A GCP project and an AWS account — each is the main isolation, quota and billing boundary for workloads.' },
        { q: 'What goes in a resource group?', a: 'Resources that share a lifecycle — created, updated and deleted together — like a Databricks workspace, its access connector and its managed storage. RBAC and tags can be applied at RG level too.' },
        { q: 'Why separate prod and non-prod into different subscriptions/projects?', a: 'Blast radius (a dev mistake can\'t delete prod), different access (developers have more rights in dev), different policies, and clean cost reporting.' },
        { q: 'Where do you apply a "EU regions only" rule?', a: 'High in the tree: an Azure Policy on the management group, a GCP Organization Policy (resource locations constraint) on the org/folder, or an AWS SCP on the OU — so every new subscription/project/account inherits it.' },
      ],
      spoken: `"Each cloud has a resource tree. Azure goes tenant, management groups, subscriptions, resource groups, resources. GCP goes organization, folders, projects. AWS goes organization, OUs, accounts. The subscription, project or account is the isolation and billing boundary, so I create one per workload and environment — for example iot-platform-prod and iot-platform-dev. I put guardrails like 'EU regions only' and 'no public storage' high up so they inherit, and I separate a platform branch for the network hub and logging from the workload branch."`,
      mistakes: [
        'Putting dev and prod in the same subscription/project, separated only by resource group names.',
        'Creating resource groups by resource type ("all-storage-rg") instead of by lifecycle/workload.',
        'Granting roles at the root management group / organization because it is "easier" — it inherits to everything.',
        'Follow-up trap: "Can you move a project or subscription later?" Yes (move between folders/management groups, with permissions), but moving resources between subscriptions is limited for some services — design the tree early.',
      ],
      takeaway: 'Subscription / project / account is the isolation unit; organise them in a tree and attach guardrails high so they inherit.',
    },
    {
      id: 'certifications-overview',
      title: 'Cloud Certifications Overview (AZ-305, GCP PCA, AWS SA Pro)',
      level: 'basic',
      priority: 'rare',
      frequency: 'occasional',
      summary: 'The architect-level certs test design judgement across identity, networking, data, reliability and cost — useful structure for learning, not a substitute for experience.',
      what: `Certifications are exams from the cloud providers. Interviewers sometimes ask "do you have any certs?" or "which would you take?". The architect-level ones:

- **Microsoft AZ-305 — Designing Microsoft Azure Infrastructure Solutions**. Passing it **plus AZ-104 (Azure Administrator)** gives the **Azure Solutions Architect Expert** certification. Covers identity/governance/monitoring design, data storage design, business continuity, infrastructure (compute, network, migration).
- **Google Cloud Professional Cloud Architect (PCA)**. Scenario-based with published **case studies** (fictional companies) you design for. Covers designing and planning, managing infrastructure, security and compliance, analysing and optimising processes, managing implementation, reliability.
- **AWS Certified Solutions Architect – Professional** (exam code SAP-C02 at the time of writing). Long, scenario-heavy; covers multi-account organisations, hybrid networking, migration, cost and reliability. The **Associate** (SAA) is the usual first step.

Data/IoT-adjacent certs relevant to this kind of role:
- **Databricks Certified Data Engineer Associate / Professional**.
- Microsoft **DP-700 (Fabric Data Engineer)** — Microsoft retired **DP-203** (Azure Data Engineer) in 2025 and points data engineers to Fabric.
- Google **Professional Data Engineer**.
- **AZ-220 (Azure IoT Developer) was retired** (2023), so there is no current first-party IoT-specific cert on Azure — check the Microsoft Learn site for the latest list.

#### Deeper version
Exam codes and syllabi change often (Microsoft updates skills outlines several times a year; AWS bumps exam versions). Always say "at the time I looked" and check the official page. Certifications are valued in consulting and multi-cloud teams because they prove breadth; hiring managers still weigh **real designs you have built** more. A good interview answer: "I am preparing for AZ-305 and the Databricks Data Engineer Professional because they match this platform; here is a design I built…"

How to use them for learning: the **exam skills outline** is a great checklist of topics (this stack follows a similar structure: identity, governance, network, storage, data, BC/DR, cost).`,
      why: `They give a structured syllabus for cloud architecture and a credible signal of breadth — especially useful for someone coming from app development (MERN) who needs to show cloud depth quickly.`,
      analogy: `A driving licence. It proves you know the rules and passed a test; it doesn't prove you can drive a truck through Bengaluru traffic at rush hour. Employers like seeing the licence, but they really want to hear about your driving.`,
      code: [
        {
          title: 'A realistic 10-week study plan for this role (text)',
          lang: 'text',
          code: `Week 1-2  Azure fundamentals refresh + AZ-104 core: identity, RBAC, VNets, storage
Week 3-4  AZ-305 design areas: governance, landing zones, BC/DR, data storage, networking
Week 5    GCP mapping: projects/folders, VPC (global), IAM bindings, Pub/Sub, BigQuery, GKE
Week 6-7  Databricks Data Engineer Associate: Delta Lake, Auto Loader, Lakeflow (DLT), Unity Catalog
Week 8    Build: IoT simulator -> Event Hubs/Pub/Sub -> Databricks bronze/silver/gold -> API -> dashboard
Week 9    Write ADRs + diagram for the build; practise "design X on cloud" out loud
Week 10   Mock exams (official practice tests), fix weak areas, book the exam`,
        },
      ],
      output: `The plan mixes **exam prep** with a **hands-on build** that matches the job (IoT → lakehouse → API → dashboard). In the interview, the build and the diagram are worth more than the certificate itself, but the certificate syllabus makes sure you don't miss areas like DR or governance.`,
      questions: [
        { q: 'Which certification would you take for an Azure architect role?', a: 'AZ-305 (with AZ-104) for Azure Solutions Architect Expert. For a data-heavy role I would pair it with the Databricks Data Engineer Associate/Professional.' },
        { q: 'What does the GCP Professional Cloud Architect exam focus on?', a: 'Designing solutions for business and technical requirements, often through published case studies: resource hierarchy, networking, security/compliance, reliability, cost and migration.' },
        { q: 'Do certifications matter?', a: 'They prove breadth and give structure, and some partners/consultancies require them. Hiring managers still care most about real systems you built and the trade-offs you can explain.' },
      ],
      spoken: `"For architecture the main certs are Microsoft AZ-305, which together with AZ-104 gives Azure Solutions Architect Expert, Google's Professional Cloud Architect, and AWS Solutions Architect Professional. For this role I'd pair AZ-305 with the Databricks Data Engineer certification, because the platform is a cloud landing zone plus a Databricks lakehouse. I use the exam outlines as a checklist, but I back them with a hands-on build — an IoT simulator into Event Hubs, Databricks medallion layers, an API and a dashboard."`,
      mistakes: [
        'Quoting retired exams (DP-203, AZ-220) as current. Check Microsoft Learn — codes change.',
        'Leading with certificates instead of experience; use them as support for real examples.',
        'Follow-up trap: "What did you learn from preparing that you use at work?" Have a concrete answer, e.g. "designing DR with RPO/RTO" or "management-group policy design".',
      ],
      takeaway: 'AZ-305, GCP PCA and AWS SA Pro are the architect certs; pair one with a Databricks cert and a real hands-on build.',
    },
    // ────────────────────────── INTERMEDIATE ──────────────────────────
    {
      id: 'managed-kubernetes-aks-gke-eks',
      title: 'Managed Kubernetes: AKS, GKE, EKS',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'The provider runs the Kubernetes control plane; you choose node pools, networking, identity and upgrades — pick it when you need a container platform, not for one API.',
      what: `**Kubernetes (K8s)** runs containers on a group of machines (a **cluster**). You describe what you want ("3 copies of building-api, each 0.5 CPU") in YAML, and Kubernetes keeps reality matching that description — restarting crashed containers, spreading them across machines, scaling them.

Key words:
- **Pod** — one or more containers running together (usually one).
- **Deployment** — keeps N identical pods running and does rolling updates.
- **Service** — a stable internal address for a set of pods.
- **Ingress / Gateway** — routes outside HTTP traffic to services.
- **Node** — a VM in the cluster. **Node pool** — a group of identical nodes.
- **Control plane** — the "brain" (API server, scheduler, etcd database).

**Managed Kubernetes** = the cloud runs the control plane for you:
- **AKS** (Azure Kubernetes Service) — control plane free on the Free tier (paid Standard tier adds an SLA); you pay for nodes.
- **GKE** (Google Kubernetes Engine) — **Standard** mode (you manage node pools) or **Autopilot** (Google manages nodes; you pay per pod resources). GKE is often seen as the most polished because Kubernetes came from Google.
- **EKS** (Amazon Elastic Kubernetes Service) — hourly fee for the control plane; nodes via managed node groups, Fargate or Karpenter.

#### Deeper version
What you still own: node sizes and pools, **upgrades** (K8s minor versions are supported ~14 months; you must upgrade regularly), networking mode, ingress, autoscaling, workload identity, secrets, policies, monitoring and cost.

Architect-level decisions:
- **Networking**: AKS Azure CNI (pods get VNet IPs — plan big subnets) vs **Azure CNI Overlay** (pods get a private overlay range — saves VNet IPs). GKE **VPC-native** clusters use secondary ranges. **Private clusters** keep the API server off the internet.
- **Identity**: pods should use **workload identity** (AKS Microsoft Entra Workload ID, GKE Workload Identity Federation for GKE, EKS Pod Identity / IRSA) to call cloud APIs — no keys in secrets.
- **Scaling**: Horizontal Pod Autoscaler (pods), Cluster Autoscaler / Karpenter / node auto-provisioning (nodes), **KEDA** (scale on queue length, e.g. Event Hubs lag).
- **Multi-zone node pools** for HA; **PodDisruptionBudgets** so upgrades don't kill all replicas.
- **Stateful workloads** (e.g. an MQTT broker cluster like EMQX/HiveMQ, or Kafka via Strimzi) need StatefulSets + persistent volumes + careful zone design.
- **Edge**: lightweight K8s (K3s, AKS Edge Essentials, Azure Arc-enabled Kubernetes for Azure IoT Operations) runs on building gateways and is managed centrally.
- **When not to use it**: 1–5 stateless services → Cloud Run / Container Apps is cheaper to operate.`,
      why: `Kubernetes is the standard platform for running many containerised services with consistent deployment, scaling and security. For an IoT platform it often hosts the MQTT broker, protocol adapters, stream processors and APIs. The interviewer wants to know you understand what "managed" does and doesn't cover.`,
      analogy: `A shipping port. Containers are the shipping containers, nodes are the ships, and Kubernetes is the port authority that decides which container goes on which ship and replaces any that fall overboard. "Managed" Kubernetes means the government runs the port authority office; you still own the ships, the cargo and the schedule.`,
      code: [
        {
          title: 'A multi-zone, autoscaled API deployment with workload identity (AKS flavour)',
          lang: 'yaml',
          code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: building-api
  namespace: iot
  annotations:
    azure.workload.identity/client-id: "<managed-identity-client-id>"   # GKE: iam.gke.io/gcp-service-account
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: building-api
  namespace: iot
spec:
  replicas: 3
  selector:
    matchLabels: { app: building-api }
  template:
    metadata:
      labels:
        app: building-api
        azure.workload.identity/use: "true"
    spec:
      serviceAccountName: building-api
      topologySpreadConstraints:              # spread pods across zones
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: building-api }
      containers:
        - name: api
          image: acriotprod.azurecr.io/building-api:1.4.0
          ports: [{ containerPort: 8080 }]
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits:   { memory: 512Mi }
          readinessProbe:
            httpGet: { path: /health/ready, port: 8080 }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: building-api
  namespace: iot
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: building-api }
  minReplicas: 3
  maxReplicas: 15
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }`,
        },
        {
          title: 'Create a private, multi-zone cluster',
          lang: 'bash',
          code: `# AKS: private API server, 3 zones, workload identity, CNI overlay
az aks create --resource-group rg-iot-prod --name aks-iot-prod --zones 1 2 3 --node-count 3 --enable-private-cluster --network-plugin azure --network-plugin-mode overlay --enable-oidc-issuer --enable-workload-identity --tier standard

# GKE Autopilot: Google manages nodes; private nodes; regional (multi-zone) by default
gcloud container clusters create-auto gke-iot-prod --region europe-west1 --enable-private-nodes`,
        },
      ],
      output: `The YAML gives the API its own **ServiceAccount** linked to a cloud identity (so it can read Key Vault or storage without secrets), runs 3 replicas **spread across zones**, sets resource requests (needed for scheduling and autoscaling) and a readiness probe, and scales between 3 and 15 pods at 70% CPU.

The CLI creates clusters whose **API server is not public**, with nodes in 3 zones. On GKE Autopilot you never see node pools — you pay for pod requests, which is a good default for small platform teams.`,
      questions: [
        { q: 'What does "managed" mean in AKS/GKE/EKS?', a: 'The provider runs, patches and scales the control plane (API server, etcd, scheduler). You still manage node pools (except Autopilot/Fargate), upgrades scheduling, networking, identity, ingress, policies and your workloads.' },
        { q: 'How should a pod access Azure Storage or GCS?', a: 'With workload identity: the Kubernetes service account is federated to a managed identity (Azure) or Google service account, so the pod gets short-lived tokens. No keys stored in Kubernetes secrets.' },
        { q: 'GKE Standard vs Autopilot?', a: 'Standard: you manage node pools, machine types and get full flexibility. Autopilot: Google manages nodes, applies hardening, and bills per pod resource request; fewer knobs (e.g. no privileged pods) but much less ops.' },
        { q: 'How would you autoscale a consumer reading from Event Hubs or Kafka?', a: 'Use KEDA with the Event Hubs/Kafka scaler to scale pods on consumer lag, up to the number of partitions (more consumers than partitions sit idle).' },
      ],
      spoken: `"With AKS, GKE or EKS the provider runs the control plane, but I still own node pools, upgrades, networking, identity and security. My defaults are a private API server, multi-zone node pools, workload identity so pods get cloud tokens without keys, resource requests with HPA, and KEDA when scaling on queue lag. On GKE I'd start with Autopilot to reduce ops. I only reach for Kubernetes when there are many services or stateful pieces like an MQTT broker — a couple of stateless APIs go to Cloud Run or Container Apps."`,
      mistakes: [
        'Not planning upgrades — clusters fall out of support and forced upgrades break workloads.',
        'Storing cloud credentials in Kubernetes Secrets instead of using workload identity.',
        'No resource requests: the scheduler over-packs nodes and the autoscaler can\'t make good decisions.',
        'Follow-up trap: "Are Kubernetes Secrets encrypted?" They are only base64-encoded by default; enable etcd encryption with KMS and prefer the Secrets Store CSI driver to mount from Key Vault/Secret Manager.',
      ],
      takeaway: 'Managed K8s removes the control plane, not the operations — use workload identity, private clusters, multi-zone pools and plan upgrades.',
    },
    {
      id: 'managed-data-services',
      title: 'Managed Data Services: Warehouses, Databases, Time-Series',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Pick the store by access pattern: lakehouse/warehouse for analytics, relational for transactions, NoSQL for key lookups, time-series engines for fast sensor queries.',
      what: `"Managed data service" = a database or analytics engine the cloud runs for you (backups, patching, scaling, HA). The main families:

- **Data warehouse** — SQL engine for big analytical queries ("average energy per building per month for 3 years").
  - **BigQuery** (GCP): serverless; you just load/query; pay per TB scanned or per slot capacity.
  - **Microsoft Fabric Warehouse / Synapse** (Azure): Fabric is the newer SaaS platform with OneLake storage; Synapse dedicated SQL pools are the older provisioned option.
  - **Redshift** (AWS): cluster-based or Redshift Serverless.
  - **Databricks SQL warehouses**: run on your Delta tables in the lake — the "lakehouse" option, same on all three clouds.
- **Relational OLTP** (transactions, small rows, many writes): Azure SQL / Azure Database for PostgreSQL, **Cloud SQL** / AlloyDB (GCP), RDS / Aurora (AWS). Good for app data like building metadata, work orders, user settings.
- **NoSQL**: **Cosmos DB** (Azure, multi-API, global distribution), Firestore and **Bigtable** (GCP — Bigtable is great for huge time-series key lookups), DynamoDB (AWS). Like MongoDB: flexible documents, fast lookup by key.
- **Time-series / telemetry analytics**: **Azure Data Explorer (ADX)** and **Fabric Real-Time Intelligence (Eventhouse)** — both use **KQL** (Kusto Query Language), ingest streams directly and query billions of rows in seconds; AWS Timestream; on GCP usually BigQuery or Bigtable.
- **Caches**: Azure Cache for Redis / Azure Managed Redis, Memorystore, ElastiCache.

#### Deeper version
**OLTP vs OLAP**: OLTP = many small reads/writes (row-oriented, indexes, transactions). OLAP = few huge scans and aggregations (column-oriented, compressed, scale-out). Don't run dashboards on the OLTP database; don't run your app's writes on the warehouse.

Choosing for a smart-building platform:
- **Raw + history + ML features** → Delta tables in the lakehouse (Databricks) on ADLS/GCS/S3.
- **BI dashboards** → Databricks SQL warehouse or BigQuery / Fabric on gold tables; Power BI/Looker on top.
- **"Last value per sensor" for a live UI** → a fast key-value store (Cosmos DB, Bigtable, Redis) or ADX, updated from the stream. A warehouse is too slow/expensive for thousands of tiny UI queries per second.
- **Building/asset metadata from Planon** (sites, floors, rooms, assets) → relational DB or Delta dimension tables.
- **Hot-path operational analytics** ("show the last 24 h at 1-second resolution, alert on anomalies") → ADX/Eventhouse is very strong; Databricks Structured Streaming also works.

Cost models differ a lot: BigQuery on-demand charges per bytes scanned → partition and cluster tables by date/site; Cosmos DB charges per **Request Unit (RU)** → model partition keys well; Databricks charges per **DBU** + VM cost (or serverless DBUs).`,
      why: `Picking one database for everything is the most common design mistake. Sensor data needs cheap long-term storage and fast aggregates; apps need transactions; UIs need millisecond lookups. Interviewers want to hear you match the store to the **access pattern**.`,
      analogy: `Kitchen storage. The **fridge** (cache / key-value) holds what you need right now. The **pantry** (relational DB) is organised shelves for daily cooking. The **warehouse/cold store** (data warehouse / lakehouse) holds years of stock for big planning. You wouldn't cook from the cold store or keep 3 years of rice in the fridge.`,
      code: [
        {
          title: 'Same question on BigQuery (partitioned) and on Databricks SQL',
          lang: 'sql',
          code: `-- BigQuery: table partitioned by day and clustered by site -> scans only what it needs
CREATE TABLE iot.readings (
  site_id STRING, building_id STRING, device_id STRING,
  metric STRING, value FLOAT64, ts TIMESTAMP
)
PARTITION BY DATE(ts)
CLUSTER BY site_id, metric;

SELECT site_id, DATE_TRUNC(DATE(ts), MONTH) AS month, SUM(value) AS kwh
FROM iot.readings
WHERE metric = 'energy_kwh' AND ts >= TIMESTAMP('2026-01-01')
GROUP BY site_id, month;

-- Databricks SQL on a Delta table in Unity Catalog (liquid clustering instead of partitions)
CREATE TABLE prod_energy.silver.readings (
  site_id STRING, building_id STRING, device_id STRING,
  metric STRING, value DOUBLE, ts TIMESTAMP
) CLUSTER BY (site_id, ts);

SELECT site_id, date_trunc('MONTH', ts) AS month, SUM(value) AS kwh
FROM prod_energy.silver.readings
WHERE metric = 'energy_kwh' AND ts >= '2026-01-01'
GROUP BY site_id, month;`,
        },
        {
          title: 'KQL on Azure Data Explorer / Fabric Eventhouse: 15-minute averages, last 24 h',
          lang: 'text',
          code: `Readings
| where ts > ago(24h) and metric == "temperature_c" and building_id == "BLR01-B1"
| summarize avg_temp = avg(value) by device_id, bin(ts, 15m)
| order by device_id asc, ts asc`,
        },
      ],
      output: `The BigQuery table is **partitioned by day** and **clustered** by site and metric, so the query for 2026 energy reads only 2026 partitions — directly cutting cost on per-TB pricing. The Databricks version uses **liquid clustering** (\`CLUSTER BY\`), the newer Delta layout feature that replaces most manual partitioning and Z-ordering.

The KQL query shows why ADX/Eventhouse is loved for telemetry: \`bin(ts, 15m)\` buckets time natively and it returns in seconds over billions of rows. All three return the same kind of answer; the difference is cost model, latency and where the data lives.`,
      questions: [
        { q: 'OLTP vs OLAP — which services for which?', a: 'OLTP (transactions, small reads/writes): Azure SQL/PostgreSQL, Cloud SQL/AlloyDB, RDS/Aurora, Cosmos DB/DynamoDB. OLAP (big scans/aggregations): BigQuery, Fabric/Synapse, Redshift, Databricks SQL on Delta.' },
        { q: 'Where would you store "latest reading per sensor" for a live dashboard?', a: 'In a low-latency store updated by the stream — Cosmos DB, Bigtable, Redis, or ADX with a materialized view (arg_max). The warehouse/lakehouse keeps history but isn\'t built for thousands of tiny lookups per second.' },
        { q: 'How do you control BigQuery cost?', a: 'Partition by date, cluster by common filters, select only needed columns, set maximum bytes billed per query, use reservations/editions for predictable workloads, and materialise aggregates for dashboards.' },
        { q: 'Why Azure Data Explorer for IoT?', a: 'It ingests streaming telemetry directly (from Event Hubs/IoT Hub), stores it compressed and columnar, and KQL has native time-series functions (bin, make-series, anomaly detection). Great for hot-path exploration and operational dashboards.' },
      ],
      spoken: `"I choose the store by access pattern. Sensor history and ML features live as Delta tables in the lakehouse. Dashboards query gold tables through a Databricks SQL warehouse, BigQuery or Fabric. App data like Planon building metadata fits a relational database. A live 'current value' UI needs a low-latency store such as Cosmos DB, Bigtable or Redis, fed from the stream. For hot telemetry analytics on Azure, Azure Data Explorer or Fabric Eventhouse with KQL is very strong. And I design for the cost model — partitions for BigQuery, partition keys for Cosmos, DBUs for Databricks."`,
      mistakes: [
        'Running Power BI DirectQuery dashboards against the OLTP database or against raw bronze tables.',
        'Choosing Cosmos DB with a bad partition key (e.g. \`metric\`) causing hot partitions and huge RU bills; use something like \`device_id\` or \`building_id\` + time bucket.',
        'Unpartitioned BigQuery tables scanned in full by every dashboard refresh.',
        'Follow-up trap: "Synapse, Fabric or Databricks?" Depends on the org: Databricks is multi-cloud and strong for engineering/ML with Unity Catalog; Fabric is SaaS and tightly integrated with Power BI. Many companies use Databricks for engineering and Power BI/Fabric for BI — they can share Delta data.',
      ],
      takeaway: 'Match the store to the access pattern — lakehouse for history, warehouse for BI, OLTP for apps, key-value/ADX for live telemetry.',
    },
    {
      id: 'databricks-on-each-cloud',
      title: 'Databricks on Azure, GCP and AWS: How It Plugs Into the Cloud',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Databricks has a control plane (run by Databricks) and compute + storage in or near your cloud account; Unity Catalog reaches storage through a cloud identity.',
      what: `**Databricks** is a managed platform for Spark, SQL, Delta Lake, ML (MLflow) and governance (Unity Catalog). It runs on all three clouds:
- **Azure Databricks** — a first-party Azure service; you create it in the Azure portal, it uses Entra ID and is billed on your Azure bill.
- **Databricks on AWS** — set up via the Databricks account console or AWS Marketplace.
- **Databricks on Google Cloud** — set up via Google Cloud Marketplace, billed through Google.

Architecture in simple words:
- **Control plane** — the web UI, notebooks, job scheduler, cluster manager, Unity Catalog metadata. Run **by Databricks** in their cloud account.
- **Compute plane** — the VMs (clusters, SQL warehouses) that actually process data.
  - **Classic compute** runs **in your own cloud subscription/account/project** (inside your VNet/VPC if you use VNet injection / customer-managed VPC).
  - **Serverless compute** runs in a Databricks-managed account in the same region — starts in seconds, no VM management.
- **Storage** — your data stays in **your** object storage (ADLS Gen2, GCS, S3) as Delta tables.

#### Deeper version
How Unity Catalog reaches your storage (important interview detail):
- **Azure**: create an **Access Connector for Azure Databricks** (it has a **managed identity**), grant it "Storage Blob Data Contributor" on the ADLS account, then create a **storage credential** in Unity Catalog using that connector and **external locations** pointing to \`abfss://container@account.dfs.core.windows.net/path\`.
- **AWS**: an **IAM role** with a trust policy that lets Databricks assume it, used as the storage credential.
- **GCP**: Databricks creates a **Google service account** for the storage credential; you grant it access on the GCS bucket.
Users never get direct storage keys; they get **Unity Catalog grants** on catalogs/schemas/tables/volumes.

Networking options to mention:
- **VNet injection** (Azure) / **customer-managed VPC** (AWS, GCP): classic compute lands in your network so you control routes, firewalls, egress.
- **Secure cluster connectivity** (no public IPs on cluster nodes) — default now.
- **Private Link / Private Service Connect**: private connectivity for users → workspace (front-end) and compute → control plane (back-end).
- **Serverless egress control** and **network connectivity configurations (NCC)** to let serverless reach your storage privately — check current docs; this area changes quickly.

Naming changes to know: **Delta Live Tables (DLT)** is now **Lakeflow Declarative Pipelines**; ingestion connectors are **Lakeflow Connect**; jobs are **Lakeflow Jobs**. **Liquid clustering** is the recommended table layout for new tables. **Auto Loader** (\`cloudFiles\`) incrementally ingests new files from object storage.`,
      why: `The job says Databricks hands-on is a must and the platform must run securely on the company's clouds. Knowing the control-plane/compute-plane split and how Unity Catalog accesses storage lets you design network isolation, identity and cost correctly — and explain it to security reviewers.`,
      analogy: `A franchise restaurant. Databricks HQ (control plane) writes the menu, the recipes and the order system. The kitchen (compute) runs in **your** building (classic) or in a shared kitchen next door (serverless). The ingredients (data) always stay in **your** fridge (storage). Unity Catalog is the head chef who has the only fridge key and decides who can take what.`,
      code: [
        {
          title: 'Wire Unity Catalog to ADLS Gen2 via an access connector (Azure)',
          lang: 'bash',
          code: `# 1. Access connector with a system-assigned managed identity
az databricks access-connector create --resource-group rg-lakehouse-prod --name ac-dbx-prod --location westeurope --identity-type SystemAssigned

# 2. Give that identity data access on the lake storage account
PRINCIPAL_ID=$(az databricks access-connector show -g rg-lakehouse-prod -n ac-dbx-prod --query identity.principalId -o tsv)
az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal --role "Storage Blob Data Contributor" --scope "/subscriptions/<sub-id>/resourceGroups/rg-lakehouse-prod/providers/Microsoft.Storage/storageAccounts/stiotlakeprod"`,
        },
        {
          title: 'Then in Databricks SQL: credential, external location, grants',
          lang: 'sql',
          code: `-- (The storage credential is usually created in Catalog Explorer or via Terraform,
--  referencing the access connector resource ID.)
CREATE EXTERNAL LOCATION IF NOT EXISTS lake_raw
  URL 'abfss://raw@stiotlakeprod.dfs.core.windows.net/'
  WITH (STORAGE CREDENTIAL sc_dbx_prod);

CREATE CATALOG IF NOT EXISTS prod_energy
  MANAGED LOCATION 'abfss://managed@stiotlakeprod.dfs.core.windows.net/prod_energy';

-- Engineers can read raw files; analysts only read gold tables
GRANT READ FILES ON EXTERNAL LOCATION lake_raw TO \`data-engineers\`;
GRANT USE CATALOG ON CATALOG prod_energy TO \`energy-analysts\`;
GRANT USE SCHEMA, SELECT ON SCHEMA prod_energy.gold TO \`energy-analysts\`;`,
        },
        {
          title: 'Control plane vs compute plane (diagram)',
          lang: 'text',
          code: `   Databricks account (control plane)            YOUR cloud subscription / project / account
 ┌──────────────────────────────────┐          ┌───────────────────────────────────────────┐
 │ Web UI, notebooks, Jobs, Unity   │◄────────►│ Classic compute (VNet-injected clusters)  │
 │ Catalog metadata, cluster mgr    │  secure  │        │ reads/writes via storage credential│
 └──────────────────────────────────┘  cluster │        ▼                                   │
                 ▲                     connect │  ADLS Gen2 / GCS / S3  (Delta tables)      │
                 │ Private Link / PSC          └───────────────────────────────────────────┘
   Users (SSO via Entra ID / Google)     Serverless compute: runs in Databricks' account,
                                         same region, reaches your storage via NCC/private endpoints`,
        },
      ],
      output: `The bash part creates the **access connector** (an Azure resource whose only job is to hold a managed identity for Databricks) and gives it data access on the lake. No storage keys are created or shared.

The SQL part registers the storage path as an **external location** behind a storage credential, creates a catalog with a **managed location**, and gives **groups** different rights: engineers can read raw files, analysts can only \`SELECT\` from gold. The diagram shows why this is secure: data stays in your storage, compute is in your network (classic) or a governed serverless plane, and users authenticate with SSO.`,
      questions: [
        { q: 'Explain the Databricks control plane and compute plane.', a: 'The control plane (UI, jobs, cluster manager, Unity Catalog metadata) is hosted by Databricks. The compute plane runs the clusters: classic compute in your own cloud account/VNet, or serverless compute in a Databricks-managed account in the same region. Data stays in your object storage.' },
        { q: 'How does Unity Catalog access ADLS Gen2 without keys?', a: 'Through a storage credential backed by an Access Connector for Azure Databricks, whose managed identity has Storage Blob Data Contributor on the account. External locations and managed locations use that credential; users only get UC grants.' },
        { q: 'How do you keep Databricks traffic private?', a: 'VNet injection/customer-managed VPC, secure cluster connectivity (no public IPs), Private Link/PSC for front-end and back-end, private endpoints on storage, IP access lists, and network connectivity configs for serverless.' },
        { q: 'What is Lakeflow Declarative Pipelines?', a: 'The new name (2025) for Delta Live Tables: declarative pipelines where you define streaming tables and materialized views with expectations (data-quality rules), and Databricks manages orchestration, retries and infrastructure.' },
      ],
      spoken: `"Databricks runs on all three clouds — Azure Databricks is first-party, and there's Databricks on AWS and on Google Cloud. The control plane with the UI, jobs and Unity Catalog metadata is run by Databricks; classic compute runs in our own subscription and VNet, and serverless runs in a Databricks-managed plane in the same region. Data always stays in our storage. On Azure, Unity Catalog reaches ADLS through an access connector's managed identity, and users only get catalog grants. For network security I'd use VNet injection, no public IPs, Private Link and private endpoints on storage."`,
      mistakes: [
        'Mounting storage with account keys or SAS tokens in notebooks (old DBFS mounts). Use Unity Catalog external locations and storage credentials.',
        'Granting users direct Storage Blob roles on the lake, bypassing Unity Catalog governance and audit.',
        'Forgetting that serverless compute does not run in your VNet — storage firewalls must allow it via NCC/private endpoints.',
        'Follow-up trap: "Is Azure Databricks a Microsoft product?" It is a first-party Azure service jointly developed and supported by Microsoft and Databricks, sold and billed through Azure.',
      ],
      takeaway: 'Databricks control plane is theirs, compute is yours (or serverless), data is always yours — Unity Catalog reaches it through a cloud identity, never keys.',
    },
    {
      id: 'iot-ingestion-services',
      title: 'IoT Ingestion Services on Each Cloud',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Devices and gateways connect over MQTT to IoT Hub / Event Grid MQTT (Azure), AWS IoT Core, or a broker → Pub/Sub on GCP; then data flows into a stream and the lakehouse.',
      what: `Buildings speak **OT protocols**: **BACnet** (HVAC/BMS), **Modbus** (meters), **OPC UA** (industrial equipment). These don't go to the cloud directly. Instead an **IoT gateway** (a small computer in the building) reads them and sends data to the cloud, usually over **MQTT** (a lightweight publish/subscribe protocol over TLS) or HTTPS/AMQP.

Cloud "device hubs" give each device an **identity** (certificate or key), a secure endpoint, and route messages onward:

- **Azure**:
  - **IoT Hub** — device registry, per-device auth (X.509 certs / SAS), device-to-cloud telemetry, cloud-to-device commands, **device twins** (desired/reported settings), message routing to Event Hubs, storage, Service Bus. Has a built-in Event Hubs-compatible endpoint.
  - **Event Grid namespace MQTT broker** — a full MQTT v3.1.1/v5 broker with topic spaces and publish/subscribe between devices.
  - **Azure IoT Operations** — edge platform (on Azure Arc-enabled Kubernetes) with an MQTT broker, connectors (OPC UA etc.) and data flows at the site.
  - **Device Provisioning Service (DPS)** — zero-touch onboarding of thousands of devices.
- **AWS**: **IoT Core** (MQTT broker, device registry, rules engine → Kinesis, S3, Lambda), **IoT Greengrass** (edge runtime), **IoT SiteWise** (industrial asset data), **IoT TwinMaker** (digital twins).
- **GCP**: **Cloud IoT Core was retired on 16 August 2023.** Use a partner/marketplace MQTT platform (e.g. ClearBlade, HiveMQ, EMQX) or self-host a broker on GKE, then bridge to **Pub/Sub**. Many teams on GCP send from gateways straight to Pub/Sub over HTTPS/gRPC using a service-account identity per site.

#### Deeper version
Typical flow:

\`\`\`text
Sensors -BACnet/Modbus/OPC UA-> Gateway (edge: buffer, normalise, batch)
  -MQTT over TLS (X.509)-> IoT Hub / IoT Core / MQTT broker
  -> Event Hubs / Kinesis / Pub/Sub / Kafka (stream, retention, replay)
  -> Databricks (Structured Streaming / Lakeflow) -> Delta bronze/silver/gold
\`\`\`

Design points:
- **Per-device or per-gateway identity** with X.509 certificates; rotate them; revoke compromised devices.
- **Store-and-forward** at the edge: if the site link drops, the gateway buffers (hours/days) and replays — so ingestion must be **idempotent** (deduplicate on device_id + ts).
- **Message size and rate limits**: IoT Hub units (S1/S2/S3) have daily message quotas and per-second throttles; batch readings into one message per gateway per N seconds.
- **Cloud-to-device**: setpoint changes or config pushes need commands/twins — treat with care (safety, approvals), since BMS control affects people's comfort and safety.
- **Kafka** (Confluent Cloud or self-managed) is a cloud-neutral alternative for the stream layer; Event Hubs exposes a Kafka endpoint.
- **AWS service changes**: AWS has announced end-of-support for some older IoT analytics services (e.g. IoT Analytics, IoT Events) — check the current AWS IoT docs before proposing them.`,
      why: `The job is to connect BMS, meters and sensors across many buildings securely and at scale. The ingestion layer is where device identity, security, throttling and data loss are decided. Knowing that GCP no longer has IoT Core is an easy way to show current knowledge.`,
      analogy: `A post office for buildings. The gateway is the building's mailroom: it collects letters from every floor (sensors in different languages), puts them in standard envelopes (MQTT/JSON), and posts them. The IoT hub is the central sorting office that checks the sender's ID card (certificate) and routes the mail to the right department (stream, storage). If the road is closed, the mailroom keeps the letters and sends them later.`,
      code: [
        {
          title: 'Gateway publishing batched readings over MQTT/TLS (Python, paho-mqtt 2.x)',
          lang: 'python',
          code: `# pip install paho-mqtt   (needs a broker + certs to actually connect)
import json, ssl, time
import paho.mqtt.client as mqtt

SITE, GATEWAY = "BLR01", "gw-blr01-b1"

def build_batch(readings):
    # One message per gateway per interval, not one per sensor reading
    return json.dumps({"site_id": SITE, "gateway_id": GATEWAY, "sent_at": time.time(), "readings": readings})

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=GATEWAY)
client.tls_set(ca_certs="root-ca.pem", certfile=f"{GATEWAY}.crt", keyfile=f"{GATEWAY}.key",
               tls_version=ssl.PROTOCOL_TLS_CLIENT)          # X.509 device identity
client.connect("mqtt.example-broker.net", 8883)
client.loop_start()

readings = [
    {"device_id": "ahu-01", "metric": "supply_temp_c", "value": 17.8, "ts": "2026-12-16T09:00:00Z"},
    {"device_id": "meter-main", "metric": "energy_kwh", "value": 1523.4, "ts": "2026-12-16T09:00:00Z"},
]
info = client.publish(f"sites/{SITE}/gateways/{GATEWAY}/telemetry", build_batch(readings), qos=1)
info.wait_for_publish()
client.loop_stop()`,
        },
        {
          title: 'Azure: IoT Hub + route telemetry to Event Hubs',
          lang: 'bash',
          code: `az iot hub create --name iothub-re-prod --resource-group rg-iot-prod --location westeurope --sku S1 --unit 2
az iot hub device-identity create --hub-name iothub-re-prod --device-id gw-blr01-b1 --auth-method x509_ca

# Route all telemetry to an Event Hub (endpoint created beforehand with identity-based auth)
az iot hub message-route create --hub-name iothub-re-prod --route-name telemetry-to-eh --source DeviceMessages --endpoint-name eh-telemetry --condition "true" --enabled true`,
        },
      ],
      output: `The Python gateway connects with **mutual TLS** (the broker checks the gateway's certificate), batches readings into **one message**, and publishes with **QoS 1** (at-least-once delivery — the broker acknowledges; duplicates are possible, so downstream must deduplicate). Topic names carry site and gateway, so a broker can authorise "gateway X may only publish to its own topic".

The Azure CLI creates an IoT Hub, registers the gateway with **X.509 CA** authentication, and routes all device messages to Event Hubs, where Databricks reads them as a stream.`,
      questions: [
        { q: 'Why use a gateway instead of connecting every sensor directly to the cloud?', a: 'Most building devices speak BACnet/Modbus/OPC UA on a local OT network and can\'t do TLS/MQTT. A gateway translates protocols, batches, buffers during outages, filters noise and is the only device that needs internet access — much smaller attack surface.' },
        { q: 'What replaced Google Cloud IoT Core?', a: 'Nothing first-party. Google retired it in August 2023 and points to partners. You use a partner or self-hosted MQTT broker that forwards to Pub/Sub, or gateways publish directly to Pub/Sub with a service identity.' },
        { q: 'IoT Hub vs Event Hubs?', a: 'IoT Hub manages devices: per-device identity, two-way communication, device twins, commands, provisioning. Event Hubs is a high-throughput event stream with no device concept. Often both: devices → IoT Hub → route → Event Hubs → consumers.' },
        { q: 'What QoS would you use for telemetry and why?', a: 'QoS 1 (at least once) — reliable without the overhead of QoS 2. Make the pipeline idempotent by deduplicating on device_id + timestamp (+ metric).' },
      ],
      spoken: `"Building systems speak BACnet, Modbus or OPC UA, so a gateway in each building reads them, batches the data, buffers during outages and publishes over MQTT with TLS and an X.509 certificate. On Azure it connects to IoT Hub or the Event Grid MQTT broker, with Azure IoT Operations as an edge option; on AWS to IoT Core with Greengrass at the edge. On GCP, IoT Core was retired in 2023, so I'd use a partner or self-hosted MQTT broker bridged to Pub/Sub. From there data goes into a stream and Databricks. I use QoS 1 and deduplicate downstream."`,
      mistakes: [
        'Proposing Google Cloud IoT Core in a new design — retired in 2023.',
        'Sending one MQTT message per reading from thousands of sensors and hitting hub quotas and cost limits.',
        'Shared credentials for all gateways; one leaked key compromises every building. Use per-gateway certificates.',
        'Follow-up trap: "What happens when a building loses internet for 6 hours?" The gateway buffers to local disk and replays in order when back online; pipelines must handle late data (watermarks) and duplicates.',
      ],
      takeaway: 'Gateways translate OT protocols and buffer; device hubs authenticate and route; GCP needs a partner/self-hosted broker since IoT Core was retired.',
    },
    {
      id: 'routing-nat-firewalls',
      title: 'Routing, NAT, Firewalls and NSGs',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Route tables decide where packets go, NAT lets private machines reach out without being reachable, and NSGs/firewall rules decide what is allowed.',
      what: `- **Route table** — rules like "traffic to \`0.0.0.0/0\` (anywhere) goes to the internet gateway" or "traffic to \`10.0.0.0/8\` goes to the VPN gateway". Each subnet uses a route table. Clouds add **system routes** automatically (e.g. within the VNet).
- **Internet gateway** — lets a subnet talk to and from the internet (AWS concept; Azure and GCP have default internet routes).
- **NAT (Network Address Translation) gateway** — lets machines in a **private** subnet make **outbound** calls (download packages, call an API) using a shared public IP, while nobody on the internet can start a connection **in**. Azure NAT Gateway, **Cloud NAT** (GCP), AWS NAT Gateway.
- **Firewall rules at subnet/NIC level**:
  - **Azure NSG (Network Security Group)** — allow/deny rules by source, destination, port, protocol, with priorities. Attach to subnets or NICs.
  - **GCP VPC firewall rules / firewall policies** — defined on the VPC, applied using **network tags** or **service accounts**.
  - **AWS Security Groups** (stateful, attached to instances) and **NACLs** (stateless, per subnet).
- **Central firewall** — a managed firewall appliance for inspecting and filtering traffic between networks and to the internet: **Azure Firewall**, **Cloud NGFW** (GCP), **AWS Network Firewall**.

**Stateful** = if you allow a request out, the reply is automatically allowed back in.

#### Deeper version
- **Default deny inbound**. Only open what is needed, from specific sources. Never open SSH (22) / RDP (3389) to \`0.0.0.0/0\` — use Azure Bastion, IAP TCP forwarding (GCP), or SSM Session Manager (AWS).
- **Egress control** matters for data platforms: force all outbound traffic through a central firewall (Azure: a **UDR — user-defined route** \`0.0.0.0/0\` → Azure Firewall private IP) with an allow-list of FQDNs (package repos, Databricks control plane, Microsoft/Google endpoints). This prevents data exfiltration to random internet hosts.
- **Service tags** (Azure) / **Google API ranges via Private Google Access** let rules refer to "Storage in West Europe" instead of IP lists.
- **Application Security Groups (Azure)** / GCP **secure tags** group VMs by role so rules read like "web → api on 443".
- NAT gateways have **port exhaustion** limits (SNAT ports) when thousands of connections go to the same destination — size them or use private endpoints instead.
- **Inspect east-west** traffic between spokes through the hub firewall if compliance requires it.
- Building sites: the **OT network** must be segmented from IT and from the internet; only the gateway talks outbound, ideally through the site firewall to specific cloud endpoints.`,
      why: `This is how you keep data services unreachable from the internet and control exactly what can talk to what. Every security review asks "what is exposed?" and "how is egress controlled?". Interviewers test that you know the difference between NAT (outbound) and inbound exposure.`,
      analogy: `An office building. The **route table** is the signboard telling the mail where to go. **NAT** is the reception desk: staff can call out from the front desk number, but outsiders can't dial an employee's desk directly. **NSGs** are the locks on each floor's door; the **central firewall** is the security checkpoint at the main gate that inspects every bag going in or out.`,
      code: [
        {
          title: 'Azure: NSG rule + forced egress through Azure Firewall',
          lang: 'bash',
          code: `# Allow only the API subnet to reach the database subnet on PostgreSQL port
az network nsg rule create --resource-group rg-net-prod --nsg-name nsg-snet-db --name allow-api-to-pg --priority 100 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes 10.20.1.0/24 --destination-port-ranges 5432

# Route ALL outbound traffic from the workload subnet to the hub firewall
az network route-table create --resource-group rg-net-prod --name rt-spoke-egress
az network route-table route create --resource-group rg-net-prod --route-table-name rt-spoke-egress --name default-to-fw --address-prefix 0.0.0.0/0 --next-hop-type VirtualAppliance --next-hop-ip-address 10.0.1.4
az network vnet subnet update --resource-group rg-net-prod --vnet-name vnet-iot-prod-weu --name snet-apis --route-table rt-spoke-egress`,
        },
        {
          title: 'GCP: Cloud NAT for private VMs + a tag-based firewall rule',
          lang: 'bash',
          code: `gcloud compute routers create rtr-euw1 --network=vpc-iot-prod --region=europe-west1
gcloud compute routers nats create nat-euw1 --router=rtr-euw1 --region=europe-west1 --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges

# Allow MQTT over TLS only from the corporate site range to brokers tagged "mqtt-broker"
gcloud compute firewall-rules create allow-mqtts-from-sites --network=vpc-iot-prod --direction=INGRESS --action=ALLOW --rules=tcp:8883 --source-ranges=172.16.0.0/12 --target-tags=mqtt-broker`,
        },
      ],
      output: `On Azure, the NSG rule allows only the API subnet to reach PostgreSQL on 5432 — everything else is denied by the default rules. The route table sends all outbound traffic (\`0.0.0.0/0\`) to the **firewall's private IP** (\`10.0.1.4\` in the hub), where FQDN allow-lists decide what may leave.

On GCP, Cloud NAT gives private VMs outbound internet without public IPs, and the firewall rule allows MQTT over TLS (8883) only from the private site range to instances tagged \`mqtt-broker\`.`,
      questions: [
        { q: 'What does a NAT gateway do?', a: 'It lets resources in private subnets start outbound connections to the internet using a shared public IP, while blocking unsolicited inbound connections. It is for egress only.' },
        { q: 'NSG vs Azure Firewall?', a: 'NSGs are free, distributed L3/L4 allow/deny rules on subnets/NICs. Azure Firewall is a managed, stateful central firewall with FQDN filtering, threat intelligence, TLS inspection (Premium) and logging — used in the hub for egress and east-west control.' },
        { q: 'How do admins reach private VMs without opening SSH to the internet?', a: 'Azure Bastion, GCP Identity-Aware Proxy TCP forwarding, or AWS Systems Manager Session Manager — identity-based access with audit, no public IP.' },
        { q: 'Security Group vs NACL on AWS?', a: 'Security groups are stateful and attached to instances/ENIs (allow rules only). NACLs are stateless, per subnet, ordered allow/deny rules — replies must be explicitly allowed.' },
      ],
      spoken: `"Route tables decide where traffic goes, NAT gives private resources outbound internet without exposing them, and NSGs or firewall rules decide what's allowed. My defaults: no public IPs on workloads, deny inbound by default, admin access through Bastion or IAP instead of open SSH, and NSGs between tiers so only the API subnet can reach the database. For a data platform I also force egress through a central firewall in the hub with an FQDN allow-list, so data can't be sent to random internet hosts."`,
      mistakes: [
        'Opening SSH/RDP to 0.0.0.0/0 "temporarily".',
        'Thinking NAT gives inbound access — it doesn\'t; inbound needs a load balancer or public IP.',
        'Forcing egress through a firewall but forgetting to allow required platform endpoints (Databricks control plane, Entra ID, package mirrors) — clusters fail to start.',
        'Follow-up trap: "Is an NSG enough to protect a storage account?" NSGs filter traffic in your VNet; PaaS endpoints are protected with their own firewall, private endpoints and disabled public access.',
      ],
      takeaway: 'Routes steer, NAT is outbound only, NSGs/firewall rules allow the minimum — and control egress centrally.',
    },
    {
      id: 'private-endpoints-private-link',
      title: 'Private Endpoints, Private Link and Private Service Connect',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Give a PaaS service (storage, Key Vault, Databricks, SQL) a private IP inside your network and turn off its public endpoint.',
      what: `PaaS services like Azure Storage, Key Vault, Cosmos DB, BigQuery or S3 normally have a **public endpoint** (a URL on the internet, e.g. \`stiotlakeprod.blob.core.windows.net\`). Even with authentication, many companies don't want data services reachable from the internet at all.

**Private connectivity** puts the service **inside your private network**:
- **Azure Private Endpoint** (part of **Azure Private Link**) — creates a network interface with a **private IP** in your subnet for one specific resource (e.g. your storage account's \`dfs\` endpoint). Then you set the resource's **public network access = Disabled**.
- **GCP Private Service Connect (PSC)** — private endpoints in your VPC for Google APIs (all of them via one endpoint) or for published services (e.g. Cloud SQL, Databricks, partner services). Older option: **Private Google Access** lets private VMs reach Google APIs without public IPs.
- **AWS PrivateLink / VPC endpoints** — **Interface endpoints** (private IPs for services like Secrets Manager, Kinesis) and **Gateway endpoints** (route-table based, free, for S3 and DynamoDB).

**DNS is the tricky part**: the service name must resolve to the **private IP** inside your network. On Azure you use **Private DNS zones** like \`privatelink.blob.core.windows.net\` linked to your VNets.

#### Deeper version
- **Service endpoints (Azure)** are an older, simpler option: traffic from a subnet to a service goes over the Microsoft backbone and the service firewall can allow that subnet — but the service still has a public IP. Private endpoints are preferred for strict isolation and on-premises access.
- **One private endpoint per sub-resource**: ADLS Gen2 used by Databricks needs both \`dfs\` and \`blob\` endpoints.
- **Centralise DNS**: in hub-and-spoke, keep private DNS zones in the hub (connectivity subscription), link them to all spokes, and set up DNS forwarding (Azure **DNS Private Resolver**) so on-premises/building networks can resolve private endpoints too. A common Azure landing-zone pattern: Azure Policy auto-creates DNS records when a private endpoint is created.
- **Databricks**: front-end Private Link (users → workspace), back-end Private Link (cluster → control plane), and private endpoints on the storage; for serverless compute, Databricks creates private endpoints into your storage from its side (NCC).
- **Data exfiltration**: AWS VPC endpoint policies, Azure private endpoint + storage firewall, GCP **VPC Service Controls** (a perimeter around projects so BigQuery/GCS data can't be copied to projects outside the perimeter) — VPC-SC is a GCP-specific, very strong control worth mentioning.
- Costs: private endpoints are billed per hour + per GB; with hundreds of them it adds up — still usually worth it.`,
      why: `"No public endpoints on data services" is a standard enterprise security requirement. It reduces attack surface (stolen credentials alone are not enough — the attacker must also be inside the network) and lets building sites reach cloud services over private links (VPN/ExpressRoute). Interviewers for this role will expect it in any design.`,
      analogy: `Instead of meeting your bank's advisor at the public branch on the main road, the bank opens a private door **inside your office building** that leads straight to their vault. You then lock the public branch entrance for your account. The address book (DNS) must be updated so everyone in the office uses the private door.`,
      code: [
        {
          title: 'Azure: private endpoint for ADLS (dfs) + DNS + disable public access',
          lang: 'bash',
          code: `STG_ID=$(az storage account show -n stiotlakeprod -g rg-lakehouse-prod --query id -o tsv)

az network private-endpoint create --name pe-stiotlakeprod-dfs --resource-group rg-lakehouse-prod --vnet-name vnet-iot-prod-weu --subnet snet-private-endpoints --private-connection-resource-id "$STG_ID" --group-id dfs --connection-name stiotlakeprod-dfs

# Private DNS zone so stiotlakeprod.dfs.core.windows.net resolves to the private IP
az network private-dns zone create --resource-group rg-net-hub --name privatelink.dfs.core.windows.net
az network private-endpoint dns-zone-group create --resource-group rg-lakehouse-prod --endpoint-name pe-stiotlakeprod-dfs --name default --private-dns-zone "/subscriptions/<hub-sub>/resourceGroups/rg-net-hub/providers/Microsoft.Network/privateDnsZones/privatelink.dfs.core.windows.net" --zone-name dfs

# Finally: close the public door
az storage account update --name stiotlakeprod --resource-group rg-lakehouse-prod --public-network-access Disabled`,
        },
        {
          title: 'Check what a name resolves to (from inside vs outside the network)',
          lang: 'bash',
          code: `# From a VM inside the VNet (or via VPN with DNS forwarding): expect a 10.x private IP
nslookup stiotlakeprod.dfs.core.windows.net
#   stiotlakeprod.dfs.core.windows.net -> stiotlakeprod.privatelink.dfs.core.windows.net -> 10.20.2.7

# From a laptop on the internet: resolves to a public IP, but access is denied (public access disabled)
# GCP equivalent idea: a PSC endpoint for all Google APIs
gcloud compute addresses create psc-googleapis --global --purpose=PRIVATE_SERVICE_CONNECT --addresses=10.30.255.10 --network=vpc-iot-prod
gcloud compute forwarding-rules create pscgoogleapis --global --network=vpc-iot-prod --address=psc-googleapis --target-google-apis-bundle=all-apis`,
        },
      ],
      output: `After the Azure commands, the storage account's \`dfs\` endpoint has a private IP (e.g. \`10.20.2.7\`) in the private-endpoint subnet; the DNS zone group writes the A record so the normal hostname resolves privately inside the network; and **public network access is disabled**, so requests from the internet are rejected even with valid credentials.

\`nslookup\` is your number-one debugging tool: if a name resolves to a **public** IP from inside the VNet, the private DNS zone isn't linked and traffic will fail (or go the wrong way). The GCP commands create one PSC endpoint for **all Google APIs** at a private IP.`,
      questions: [
        { q: 'Private endpoint vs service endpoint on Azure?', a: 'A private endpoint gives the specific resource a private IP in your subnet (reachable from peered VNets and on-prem) and lets you disable public access. A service endpoint keeps the public IP but lets the service firewall trust traffic from a subnet over the backbone. Private endpoints are the stronger, preferred option.' },
        { q: 'Why does DNS matter for private endpoints?', a: 'Clients use the normal hostname; it must resolve to the private IP inside your network. You need private DNS zones (privatelink.*) linked to VNets and DNS forwarding for on-premises. Most private endpoint "outages" are DNS issues.' },
        { q: 'What is VPC Service Controls?', a: 'A GCP feature that draws a security perimeter around projects and Google services (BigQuery, GCS...). Data can\'t be read or copied across the perimeter even by someone with valid IAM permissions — a strong anti-exfiltration control.' },
        { q: 'Which private endpoints does Databricks on Azure need?', a: 'Typically front-end (browser/API → workspace), back-end (classic compute → control plane), browser authentication for SSO, plus storage private endpoints (dfs and blob) for the lake and workspace storage, and Key Vault if used.' },
      ],
      spoken: `"For data services I want no public endpoints. On Azure I create private endpoints — a private IP in our VNet for the storage account, Key Vault or Databricks — then disable public network access. On GCP the equivalent is Private Service Connect, plus VPC Service Controls as a perimeter against data exfiltration; on AWS it's PrivateLink interface endpoints and gateway endpoints for S3. The part that usually breaks is DNS, so I centralise privatelink DNS zones in the hub, link them to all spokes, and use a DNS resolver so building sites over VPN resolve the private IPs too."`,
      mistakes: [
        'Creating the private endpoint but leaving public access enabled — the attack surface is unchanged.',
        'Forgetting the DNS zone link: apps still resolve the public IP and break once public access is disabled.',
        'Creating only the \`blob\` endpoint for ADLS; Spark/Databricks uses \`dfs\` too.',
        'Follow-up trap: "Can serverless Databricks reach a storage account with public access disabled?" Only if you configure private connectivity from the serverless plane (network connectivity configuration with private endpoints approved on your storage).',
      ],
      takeaway: 'Private endpoint + public access disabled + correct private DNS = PaaS that is unreachable from the internet.',
    },
    {
      id: 'peering-hub-and-spoke',
      title: 'VNet/VPC Peering and Hub-and-Spoke Networks',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Peering links two networks privately; hub-and-spoke puts shared services (firewall, VPN, DNS) in one hub and workloads in spokes.',
      what: `- **Peering** — connects two VNets/VPCs so resources talk over private IPs on the provider backbone, as if one network. (Azure VNet peering, GCP VPC Network Peering, AWS VPC peering.)
- Peering is **not transitive**: if A↔B and B↔C are peered, A **cannot** reach C through B (without extra routing through a firewall/router).
- **Hub-and-spoke** — a network design:
  - **Hub** VNet/VPC: shared things everyone needs — central **firewall**, **VPN / ExpressRoute / Interconnect gateway** to on-premises and buildings, **DNS resolver**, Bastion.
  - **Spokes**: one per workload/environment (IoT ingestion prod, lakehouse prod, lakehouse dev...). Each spoke peers with the hub. Spoke-to-spoke traffic goes **through the hub firewall** (with user-defined routes).

#### Deeper version
- **Azure**: classic hub-and-spoke with VNet peering + UDRs, or **Azure Virtual WAN** (Microsoft-managed hub with routing, VPN, ExpressRoute, firewall — good for many branches/sites). **Azure Virtual Network Manager** can create peering meshes and security admin rules at scale.
- **GCP**: options are **Shared VPC** (one host project owns the VPC; service projects deploy into its subnets — central network team control; very common), **VPC peering**, and **Network Connectivity Center** (hub for VPC spokes and hybrid). Because GCP VPCs are global, one Shared VPC can serve all regions.
- **AWS**: **Transit Gateway** is the regional hub router for many VPCs and VPNs; peering is for small numbers of VPCs.
- **Gateway transit** (Azure "use remote gateways"): spokes use the hub's VPN/ExpressRoute gateway to reach on-premises.
- **Why spokes**: blast radius, separate ownership, separate subscriptions/projects, while sharing expensive central services (one firewall, one ExpressRoute).
- **Overlapping CIDRs** break peering — another reason for central IPAM.
- **Costs**: peering traffic is billed per GB (esp. cross-region); central firewalls have a fixed hourly cost + per-GB processing — big data flows (e.g. Databricks ↔ storage) should use private endpoints **in the same spoke** to avoid hairpinning through the hub firewall.`,
      why: `With dozens of workloads and hundreds of building sites, you can't connect every network to every other one (that's n² links). Hub-and-spoke centralises security and connectivity, is the default in Azure landing zones and Google's reference designs, and is what interviewers expect for "how do sites connect to the platform".`,
      analogy: `An airline hub. Instead of direct flights between every pair of small cities (spokes), everything flies via a central hub airport where security, customs and connections are handled once. Two small cities can still reach each other — via the hub.`,
      code: [
        {
          title: 'Hub-and-spoke for a smart-building platform (Azure flavour)',
          lang: 'text',
          code: `                      Buildings / stores / offices (OT + IT networks)
                         │ IPsec VPN / SD-WAN          │ ExpressRoute (big sites, DCs)
                 ┌───────▼─────────────────────────────▼────────┐
                 │ HUB VNet 10.0.0.0/22  (connectivity sub)       │
                 │  VPN GW · ExpressRoute GW · Azure Firewall     │
                 │  DNS Private Resolver · Bastion · privatelink  │
                 │  DNS zones                                     │
                 └───────┬───────────────┬───────────────┬───────┘
                peering  │ + UDR via FW  │               │
          ┌──────────────▼───┐  ┌────────▼──────────┐  ┌─▼─────────────────┐
          │ Spoke: IoT ingest │  │ Spoke: Lakehouse   │  │ Spoke: APIs/portal │
          │ 10.20.0.0/16      │  │ 10.21.0.0/16       │  │ 10.22.0.0/16       │
          │ IoT Hub PE, Event │  │ Databricks (VNet   │  │ Container Apps,    │
          │ Hubs PE, functions│  │ injected), ADLS PE │  │ APIM, App Gateway  │
          └───────────────────┘  └────────────────────┘  └────────────────────┘
  GCP equivalent: Shared VPC host project (hub) + service projects (spokes), Cloud VPN/Interconnect, Cloud NGFW
  AWS equivalent: Transit Gateway + inspection VPC + workload VPCs`,
        },
        {
          title: 'Peer a spoke to the hub using the hub gateway (Azure)',
          lang: 'bash',
          code: `# Spoke -> hub (use the hub's VPN/ExpressRoute gateway)
az network vnet peering create --name spoke-lakehouse-to-hub --resource-group rg-net-lakehouse --vnet-name vnet-lakehouse-prod --remote-vnet "/subscriptions/<hub-sub>/resourceGroups/rg-net-hub/providers/Microsoft.Network/virtualNetworks/vnet-hub-weu" --allow-vnet-access --allow-forwarded-traffic --use-remote-gateways

# Hub -> spoke (offer the gateway to the spoke)
az network vnet peering create --name hub-to-spoke-lakehouse --resource-group rg-net-hub --vnet-name vnet-hub-weu --remote-vnet "/subscriptions/<spoke-sub>/resourceGroups/rg-net-lakehouse/providers/Microsoft.Network/virtualNetworks/vnet-lakehouse-prod" --allow-vnet-access --allow-forwarded-traffic --allow-gateway-transit`,
        },
      ],
      output: `The diagram is the picture to draw when asked "how do buildings reach the data platform securely?": sites connect **once** to the hub (VPN for small sites, ExpressRoute/Interconnect for big ones), the hub firewall inspects traffic, DNS is central, and each workload sits in its own spoke with private endpoints.

Peering is created **in both directions**. The spoke side sets \`--use-remote-gateways\` and the hub side \`--allow-gateway-transit\`, so the spoke can reach building networks through the hub's gateway without its own.`,
      questions: [
        { q: 'Is VNet peering transitive?', a: 'No. If spoke A and spoke B both peer with the hub, A cannot reach B directly. You route spoke-to-spoke via a firewall/NVA in the hub using UDRs, or use Virtual WAN/Transit Gateway/NCC which provide transitive routing.' },
        { q: 'What goes in the hub?', a: 'Shared connectivity and security: firewall, VPN/ExpressRoute/Interconnect gateways, DNS resolver and private DNS zones, Bastion, sometimes shared monitoring agents. No business workloads.' },
        { q: 'What is a Shared VPC on GCP?', a: 'A host project owns the VPC and subnets; service projects deploy resources into those subnets. The network team controls routes/firewalls centrally while app teams own their projects — GCP\'s common equivalent of hub-and-spoke.' },
        { q: 'When would you use Azure Virtual WAN instead of a self-built hub?', a: 'When you have many branches/sites and regions: Virtual WAN gives managed, transitive routing, large-scale site-to-site VPN and SD-WAN integration, with less manual UDR work. A self-built hub gives more control for smaller setups.' },
      ],
      spoken: `"I use hub-and-spoke. The hub holds shared connectivity and security — the firewall, VPN and ExpressRoute gateways to buildings and data centres, the DNS resolver and private DNS zones. Each workload, like IoT ingestion or the lakehouse, gets its own spoke VNet in its own subscription, peered to the hub. Peering isn't transitive, so spoke-to-spoke goes through the hub firewall. On GCP the common equivalent is a Shared VPC with service projects; on AWS a Transit Gateway. For many sites I'd consider Azure Virtual WAN."`,
      mistakes: [
        'Assuming peering is transitive and wondering why spoke A can\'t reach spoke B.',
        'Sending heavy Databricks ↔ storage traffic through the hub firewall (cost and throughput) instead of private endpoints in the same spoke.',
        'Every team creating its own VPN to buildings — unmanageable and insecure. Connectivity belongs in the hub.',
        'Follow-up trap: "Can you peer VNets in different regions or tenants?" Yes — global VNet peering and cross-tenant peering exist (with permissions on both sides); cross-region traffic costs more.',
      ],
      takeaway: 'Hub for shared connectivity and security, spokes for workloads, and remember peering is not transitive.',
    },
    {
      id: 'hybrid-connectivity-sites',
      title: 'Connecting Sites to Cloud: VPN, ExpressRoute, Interconnect',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Site-to-site VPN over the internet for most buildings; dedicated private circuits (ExpressRoute, Interconnect, Direct Connect) for data centres and big hubs.',
      what: `Buildings, stores and offices need to send data to the cloud. Options:

1. **Over the internet with TLS only** — the gateway calls the cloud's public IoT/MQTT endpoint over TLS with a certificate. Simple and common for IoT telemetry: no VPN needed, but the cloud endpoint is public (protected by mutual TLS).
2. **Site-to-site VPN (IPsec)** — an encrypted tunnel over the internet between the site's router/firewall and a cloud **VPN gateway** (Azure VPN Gateway, Cloud VPN (HA VPN), AWS Site-to-Site VPN). Lets private IPs talk to private IPs. Bandwidth typically up to ~1 Gbps per tunnel, latency depends on the internet.
3. **Dedicated private connection** — a physical circuit from your data centre or a colocation facility to the cloud, **not** over the public internet: **Azure ExpressRoute**, **Google Cloud Interconnect** (Dedicated or Partner), **AWS Direct Connect**. 50 Mbps – 100 Gbps, predictable latency, SLA, higher cost, weeks to provision.
4. **SD-WAN** — many retailers already have an SD-WAN connecting all stores; it can integrate with the cloud (Azure Virtual WAN, GCP Network Connectivity Center, AWS Cloud WAN / Transit Gateway Connect).

#### Deeper version
A realistic multi-site design:
- **Small/medium buildings**: gateway → MQTT over TLS directly to the cloud ingestion endpoint (or via the existing SD-WAN/VPN). Store-and-forward buffer on the gateway.
- **Large campuses / data centres / regional hubs**: ExpressRoute/Interconnect into the hub, with VPN as **backup** path.
- **BGP (Border Gateway Protocol)** — the routing protocol that exchanges routes between site routers and cloud gateways automatically. You need to know it exists and that route advertisements must not overlap.
- **Redundancy**: two tunnels / two circuits in different locations; HA VPN on GCP gives a 99.99% SLA only with the right 2-tunnel/2-interface config.
- **Encryption on private circuits**: ExpressRoute is private but **not encrypted by default** — use MACsec (ExpressRoute Direct) or IPsec over it if required; Interconnect similarly (MACsec available).
- **OT security**: never route the building's BMS network flat into the cloud. Put the gateway in a **DMZ** between OT and IT (the Purdue model idea), allow only outbound connections to specific cloud endpoints, and never allow inbound from cloud into OT except tightly controlled command paths.
- **Bandwidth sizing**: 400 sensors × 1 reading/min × ~200 bytes ≈ tiny (~1.3 KB/s) — telemetry rarely needs ExpressRoute; video/CCTV or bulk BIM files might.
- **Lead time & cost**: circuits take weeks and involve carriers — a project-planning item for multi-site rollouts.`,
      why: `The job is literally to connect hundreds of buildings to a cloud data platform. Choosing between "direct TLS", VPN, and dedicated circuits — and securing the OT side — is a core architecture decision with cost and timeline impact.`,
      analogy: `Getting goods from many shops to a central warehouse. **TLS over internet** = sending sealed, signed parcels with a public courier. **VPN** = an armoured van that uses public roads. **ExpressRoute/Interconnect** = your own private railway line — fast and predictable, but expensive and it takes months to build. Small shops use couriers; the big distribution centre gets the railway.`,
      code: [
        {
          title: 'Azure: site-to-site VPN for one building',
          lang: 'bash',
          code: `# The building's firewall public IP and its private LAN range
az network local-network-gateway create --resource-group rg-net-hub --name lng-blr01 --gateway-ip-address 203.0.113.10 --local-address-prefixes 172.18.10.0/24

# Connect the hub VPN gateway to the building with a pre-shared key (or certificates)
az network vpn-connection create --resource-group rg-net-hub --name cn-hub-to-blr01 --vnet-gateway1 vpngw-hub-weu --local-gateway2 lng-blr01 --shared-key "$(az keyvault secret show --vault-name kv-net-prod --name vpn-blr01-psk --query value -o tsv)"`,
        },
        {
          title: 'Do we need a private circuit? Bandwidth sizing (run it)',
          lang: 'python',
          code: `sites = 300
sensors_per_site = 400
readings_per_min = 1
bytes_per_reading = 200          # JSON incl. ids, metric name, timestamp

per_site_bps = sensors_per_site * readings_per_min * bytes_per_reading * 8 / 60
total_mbps = per_site_bps * sites / 1_000_000
print(f"Per site : {per_site_bps / 1000:.1f} kbit/s")
print(f"All sites: {total_mbps:.2f} Mbit/s into the cloud")

# Add one CCTV-like video feed per site to see the difference
video_mbps_per_site = 4
print(f"With video: {total_mbps + video_mbps_per_site * sites:,.0f} Mbit/s")`,
        },
      ],
      output: `The VPN commands describe the building (its public IP and LAN range \`172.18.10.0/24\` — note it must not overlap with cloud ranges) and create an IPsec connection; the pre-shared key is read from Key Vault, not typed in a script.

The Python prints:

\`\`\`text
Per site : 10.7 kbit/s
All sites: 3.20 Mbit/s into the cloud
With video: 1,203 Mbit/s
\`\`\`

So **sensor telemetry is tiny**: internet + TLS or VPN is plenty; ExpressRoute/Interconnect is justified by data centres, latency-sensitive business systems or heavy data like video — not by temperature readings.`,
      questions: [
        { q: 'VPN vs ExpressRoute/Interconnect?', a: 'VPN is an encrypted IPsec tunnel over the internet — cheap, quick to set up, variable latency, ~1 Gbps per tunnel. ExpressRoute/Interconnect is a dedicated private circuit — high bandwidth, predictable latency, SLA, but costly and weeks to provision. Use VPN for most sites and as backup; circuits for DCs and big hubs.' },
        { q: 'Is ExpressRoute encrypted?', a: 'It is private (not over the internet) but not encrypted by default. Add MACsec on ExpressRoute Direct or run IPsec over it; application traffic should use TLS anyway.' },
        { q: 'How do you connect 300 buildings?', a: 'Reuse the existing corporate WAN/SD-WAN where possible and integrate it with the cloud hub (Virtual WAN/NCC/Transit Gateway). For telemetry, gateways can also publish directly over mutual-TLS MQTT. Standardise the gateway build, automate provisioning, and monitor connectivity per site.' },
        { q: 'How do you protect the building OT network?', a: 'Segment OT from IT, put the IoT gateway in a DMZ, allow only outbound connections to specific cloud endpoints, no inbound from internet, strict control of any command path back to the BMS, and patch/monitor gateways.' },
      ],
      spoken: `"For most buildings, sensor telemetry is small — a few kilobits per second — so the gateway can publish over mutual-TLS MQTT to the cloud, or go through the existing site-to-site VPN or SD-WAN into the hub. Dedicated circuits like ExpressRoute or Cloud Interconnect are for data centres and big hubs where we need high bandwidth, predictable latency and an SLA, with VPN as a backup path. On the building side I keep the OT network segmented, with the gateway in a DMZ that only makes outbound connections."`,
      mistakes: [
        'Proposing ExpressRoute for every store for kilobytes of telemetry — expensive and slow to roll out.',
        'Building VPNs with site ranges that overlap the cloud — routing fails.',
        'Single tunnel / single circuit with no backup path.',
        'Follow-up trap: "What if the corporate WAN goes down?" Gateways buffer locally (store-and-forward) and replay; optionally a 4G/LTE backup link for critical sites.',
      ],
      takeaway: 'Telemetry rarely needs private circuits: TLS or VPN for most sites, ExpressRoute/Interconnect for DCs and hubs, and always segment OT.',
    },
    {
      id: 'cloud-dns',
      title: 'DNS in the Cloud (Public, Private, Hybrid)',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Public DNS zones publish your APIs; private DNS zones resolve internal names and private endpoints; resolvers/forwarders connect cloud and on-premises DNS.',
      what: `**DNS (Domain Name System)** turns names like \`api.buildings.example.com\` into IP addresses. In the cloud there are three kinds:

- **Public DNS zones** — records visible on the internet: Azure DNS, Cloud DNS (GCP), Route 53 (AWS). E.g. your portal \`buildings.example.com\` → load balancer IP.
- **Private DNS zones** — records visible **only inside your VNets/VPCs**: e.g. \`pg-iot.internal\` → \`10.20.3.4\`, and the special **privatelink** zones that make PaaS names resolve to private endpoint IPs.
- **Hybrid DNS** — making cloud and on-premises/building networks resolve each other's names:
  - **Azure DNS Private Resolver** (inbound and outbound endpoints), GCP **Cloud DNS forwarding zones / inbound server policies**, AWS **Route 53 Resolver endpoints**.

Every VNet/VPC has a built-in resolver (Azure: \`168.63.129.16\`; GCP: metadata server \`169.254.169.254\`; AWS: VPC base +2).

#### Deeper version
- **Split-horizon DNS**: the same name resolves to a private IP inside and a public IP outside. Private endpoints rely on this (\`*.privatelink.blob.core.windows.net\`).
- **Hub DNS pattern (Azure)**: private DNS zones in the connectivity subscription, linked to all spokes; DNS Private Resolver inbound endpoint receives queries from on-prem DNS servers (conditional forwarders for \`blob.core.windows.net\` → resolver); outbound endpoint + forwarding rulesets send \`corp.example.com\` queries to on-prem DNS.
- **GCP**: Cloud DNS private zones attached to VPCs (or Shared VPC), **DNS peering** to share zones across VPCs, forwarding zones for on-prem.
- **TTL** (time to live) controls caching; lower it before migrations/failovers.
- **DNS-based failover / global routing**: Azure Traffic Manager, Route 53 health-checked routing, or global load balancers (Azure Front Door, GCP global external Application Load Balancer) for multi-region APIs.
- Certificate management goes with public DNS: managed certificates (Front Door, Google-managed certs, ACM) validate domains via DNS records.`,
      why: `Most "the private endpoint doesn't work" and "the site can't reach the cloud service" incidents are DNS. A clean DNS design makes private networking actually work across spokes and buildings, and enables failover between regions.`,
      analogy: `A phone book. The **public** phone book lists shop numbers for everyone. The **private** internal directory lists extension numbers only staff can see. **Hybrid DNS** is the receptionist who, when you ask for someone in another office, knows which directory to look in and forwards the question.`,
      code: [
        {
          title: 'Private zone + record on Azure and GCP',
          lang: 'bash',
          code: `# Azure: private zone linked to a VNet, plus an A record
az network private-dns zone create --resource-group rg-net-hub --name iot.internal
az network private-dns link vnet create --resource-group rg-net-hub --zone-name iot.internal --name link-lakehouse --virtual-network "/subscriptions/<spoke-sub>/resourceGroups/rg-net-lakehouse/providers/Microsoft.Network/virtualNetworks/vnet-lakehouse-prod" --registration-enabled false
az network private-dns record-set a add-record --resource-group rg-net-hub --zone-name iot.internal --record-set-name mqtt --ipv4-address 10.20.0.10

# GCP: private zone visible only to one VPC + a forwarding zone to on-prem DNS
gcloud dns managed-zones create iot-internal --dns-name="iot.internal." --visibility=private --networks=vpc-iot-prod --description="internal names"
gcloud dns record-sets create mqtt.iot.internal. --zone=iot-internal --type=A --ttl=300 --rrdatas=10.30.0.10
gcloud dns managed-zones create corp-forward --dns-name="corp.example.com." --visibility=private --networks=vpc-iot-prod --forwarding-targets=172.16.0.53 --description="forward to on-prem"`,
        },
      ],
      output: `After this, any VM or container in the linked network can reach \`mqtt.iot.internal\` at a private IP, and names in \`corp.example.com\` are forwarded to the on-premises DNS server at \`172.16.0.53\`. Nothing here is visible on the public internet. When debugging, run \`nslookup\` from **inside** the network and compare with what you expect.`,
      questions: [
        { q: 'Why do private endpoints need private DNS zones?', a: 'Clients use the normal service hostname. A privatelink private DNS zone (linked to the VNet) makes that hostname resolve to the private endpoint IP inside the network; without it the client resolves the public IP.' },
        { q: 'How do on-premises machines resolve Azure private endpoints?', a: 'Configure conditional forwarders on on-prem DNS for the relevant zones (e.g. blob.core.windows.net) pointing to an Azure DNS Private Resolver inbound endpoint (or DNS forwarder VMs) in the hub.' },
        { q: 'What is split-horizon DNS?', a: 'The same name returns different answers depending on where the query comes from — a private IP inside the network, a public IP outside.' },
      ],
      spoken: `"I treat DNS as part of the network design. Public zones in Azure DNS, Cloud DNS or Route 53 publish the portal and APIs. Private zones resolve internal names and the privatelink names for private endpoints — I keep those central in the hub and link them to every spoke. For buildings and data centres I set up hybrid resolution with Azure DNS Private Resolver or Cloud DNS forwarding, so both sides can resolve each other. When something private doesn't connect, nslookup from inside the network is my first check."`,
      mistakes: [
        'Creating a privatelink zone per spoke — duplicates conflict and records drift. Centralise in the hub.',
        'Pointing VMs to custom DNS servers that don\'t forward Azure/Google private zones — private endpoints stop resolving.',
        'Long TTLs before a planned failover/migration.',
        'Follow-up trap: "Health-checked DNS failover vs global load balancer?" DNS failover depends on client caching (TTL); a global anycast load balancer (Front Door, GCP global LB) fails over faster and adds WAF/TLS.',
      ],
      takeaway: 'Public zones for the internet, private zones for internal and privatelink names, resolvers for hybrid — and test from inside the network.',
    },
    {
      id: 'workload-identity',
      title: 'Workload Identity: Managed Identities, Service Accounts, Federation',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Programs should prove who they are with platform-issued, short-lived tokens — managed identities, attached service accounts, IAM roles, or federation — never stored keys.',
      what: `Your code (an API, a Databricks job, a GitHub Actions pipeline) needs an **identity** to call cloud services. The old way: put a **key or password** in a config file or environment variable. Keys leak (Git commits, logs, laptops) and never expire.

The modern way: the **platform gives the program an identity** and short-lived tokens automatically.
- **Azure — managed identities**: an identity in Entra ID tied to a resource (VM, Function, Container App, AKS pod via Workload ID, Databricks access connector). **System-assigned** (lives and dies with the resource) or **user-assigned** (standalone, can be shared by several resources). Code uses \`DefaultAzureCredential\` and gets tokens — no secret anywhere.
- **GCP — service accounts**: identities for workloads. Attach a service account to a VM / Cloud Run service / GKE pod (via Workload Identity Federation for GKE); code uses **Application Default Credentials (ADC)**. **Avoid service-account key files** (JSON keys) — many orgs block creating them with an org policy.
- **AWS — IAM roles**: attach a role to EC2 (instance profile), Lambda, ECS tasks, EKS pods (Pod Identity / IRSA); the SDK fetches temporary credentials automatically.

**Workload identity federation** — for workloads **outside** the cloud (GitHub Actions, GitLab, Azure DevOps, another cloud, an on-prem gateway with its own identity provider). The outside system issues an **OIDC token** ("I am the GitHub workflow for repo X on branch main"); the cloud trusts that issuer and exchanges the token for short-lived cloud credentials. **No stored secrets.**

#### Deeper version
- **Federation configs**: Azure — *federated identity credential* on an app registration or user-assigned managed identity (issuer + subject + audience). GCP — *workload identity pool + provider* with attribute conditions (e.g. \`assertion.repository == "org/iot-platform"\`). AWS — *IAM OIDC identity provider* + role trust policy with conditions on \`sub\`.
- **Restrict the subject tightly**: only a specific repo + branch/environment, otherwise any fork or branch could deploy to prod.
- **Cross-cloud**: a GCP workload can access Azure using federation (Google-issued token trusted by Entra), and vice versa — useful in multi-cloud data platforms.
- **Service principals (Azure)** with client secrets are still common for legacy tools — prefer certificates or federation, and rotate.
- **One identity per workload** (not one shared "platform" identity) → least privilege and clear audit logs.
- **Edge devices** are different: they use X.509 certificates (IoT Hub/IoT Core) or per-site credentials; Azure Arc gives on-prem servers a managed identity.`,
      why: `Leaked long-lived credentials are the #1 cause of cloud breaches. Workload identities remove the secret entirely, rotate automatically, and are scoped per workload. For CI/CD (GitHub Actions, Azure DevOps, GitLab) federation means pipelines can deploy Terraform without storing cloud keys.`,
      analogy: `Instead of giving a delivery robot a copy of the master key (which can be copied or lost), the building's security system **recognises the robot's badge** each time and opens only the doors it needs, for a few minutes. Federation is when a trusted partner company vouches for their robot ("this is our robot #42") and your building accepts that badge.`,
      code: [
        {
          title: 'Code with no secrets: managed identity / ADC (Python)',
          lang: 'python',
          code: `# pip install azure-identity azure-storage-blob google-cloud-storage
# Azure: DefaultAzureCredential uses the managed identity in Azure,
#        and your "az login" session on a laptop. No keys in code or env vars.
from azure.identity import DefaultAzureCredential
from azure.storage.blob import BlobServiceClient

cred = DefaultAzureCredential()
blobs = BlobServiceClient("https://stiotlakeprod.blob.core.windows.net", credential=cred)
for b in blobs.get_container_client("gold").list_blobs(name_starts_with="energy/"):
    print(b.name)

# Google Cloud: Application Default Credentials use the attached service account
# on Cloud Run / GKE, and "gcloud auth application-default login" locally.
from google.cloud import storage
client = storage.Client()  # no key file
for blob in client.list_blobs("iot-lake-gold-prod", prefix="energy/"):
    print(blob.name)`,
        },
        {
          title: 'GitHub Actions → Azure and GCP with OIDC federation (no stored keys)',
          lang: 'yaml',
          code: `name: deploy-infra
on:
  push:
    branches: [main]
permissions:
  id-token: write      # allow the job to request an OIDC token
  contents: read
jobs:
  terraform:
    runs-on: ubuntu-latest
    environment: prod  # subject becomes repo:org/iot-platform:environment:prod
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}        # IDs are not secrets
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/123456/locations/global/workloadIdentityPools/github/providers/github-oidc
          service_account: terraform-deployer@lakehouse-prod-7f3a.iam.gserviceaccount.com
      - run: terraform init && terraform apply -auto-approve`,
        },
      ],
      output: `The Python code contains **no connection strings or keys**. In Azure the managed identity of the Container App/Function provides the token; on a developer laptop the same code uses their \`az login\`. On GCP the attached service account is used. Permission comes from an RBAC/IAM role on the storage, so revoking access is a role change, not a key rotation.

In the workflow, \`id-token: write\` lets the job get an OIDC token from GitHub. Azure (federated credential) and GCP (workload identity pool) trust that token **only for this repo and the prod environment**, and hand back short-lived credentials. The repository stores **no cloud secrets** at all.`,
      questions: [
        { q: 'System-assigned vs user-assigned managed identity?', a: 'System-assigned is created with one resource and deleted with it — simple, 1:1. User-assigned is a standalone resource you can attach to several resources and pre-authorise before deployment (useful for blue/green or many replicas).' },
        { q: 'Why avoid GCP service-account keys?', a: 'They are long-lived JSON files that can leak and are hard to track and rotate. Attach service accounts to workloads or use workload identity federation instead; block key creation with the iam.disableServiceAccountKeyCreation org policy.' },
        { q: 'How does a GitHub Actions workflow deploy to Azure without secrets?', a: 'Configure a federated identity credential on an Entra app or user-assigned managed identity that trusts GitHub\'s OIDC issuer for a specific repo/branch/environment. The workflow requests an OIDC token and azure/login exchanges it for an Azure access token.' },
        { q: 'How does a Databricks job get access to storage?', a: 'Through Unity Catalog storage credentials backed by a cloud identity (Azure access connector managed identity, AWS IAM role, GCP service account) — users and jobs never see storage keys.' },
      ],
      spoken: `"Workloads should never hold long-lived keys. On Azure I use managed identities — the code uses DefaultAzureCredential and gets tokens automatically. On GCP I attach a service account and use Application Default Credentials, and block key creation by org policy. On AWS it's IAM roles. For anything outside the cloud, like GitHub Actions or Azure DevOps, I use workload identity federation: the pipeline's OIDC token is trusted only for a specific repo and environment and exchanged for short-lived credentials. One identity per workload keeps least privilege and clear audit logs."`,
      mistakes: [
        'Creating a GCP service-account JSON key "just for CI" — it ends up in a repo or a laptop forever.',
        'Federation trust with a wildcard subject (any branch, any repo in the org) — a pull request from a branch could deploy to prod.',
        'One shared identity for every service, so a compromise of one gives access to everything and logs can\'t tell who did what.',
        'Follow-up trap: "Is a client ID a secret?" No — client, tenant and subscription IDs are identifiers. Secrets are client secrets, certificates\' private keys and tokens.',
      ],
      takeaway: 'Managed identities, attached service accounts, IAM roles and OIDC federation replace stored keys — scope each to one workload.',
    },
    {
      id: 'secrets-management',
      title: 'Secrets Management: Key Vault, Secret Manager, Secrets Manager',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Store unavoidable secrets (API keys, passwords, certificates) in a managed vault, access them with workload identity, rotate them, and never commit them.',
      what: `A **secret** = anything that grants access: a database password, a Planon API key, a third-party weather API token, a VPN pre-shared key, a TLS certificate's private key.

Even with workload identity, some secrets remain (third-party APIs, legacy systems). Store them in a **secrets manager**:
- **Azure Key Vault** — secrets, **keys** (encryption keys, HSM-backed in Premium/Managed HSM) and **certificates** in one service. Access via Azure RBAC ("Key Vault Secrets User").
- **Google Secret Manager** — versioned secrets with IAM per secret, replication policies (automatic or user-managed regions), rotation notifications via Pub/Sub. Encryption keys live separately in **Cloud KMS**.
- **AWS Secrets Manager** — secrets with built-in **automatic rotation** (Lambda-based) for RDS and others. Simple config can also go in **SSM Parameter Store**. Keys in **AWS KMS**.

The flow: app starts → uses its **managed identity / service account** → reads the secret from the vault → uses it. The vault logs every access.

#### Deeper version
- **Never** put secrets in Git, Docker images, Terraform state (it stores values in plain text — protect the state backend!), notebooks, or pipeline logs.
- **Databricks**: **secret scopes** (Databricks-backed, or **Azure Key Vault-backed**); in notebooks \`dbutils.secrets.get(scope, key)\` and values are redacted in output. Better still: Unity Catalog **connections/service credentials** where available.
- **Kubernetes**: Secrets Store CSI Driver mounts vault secrets into pods (AKS Key Vault provider, GKE Secret Manager add-on); External Secrets Operator syncs them.
- **App platforms**: Container Apps and App Service support **Key Vault references** (config value points to the vault); Cloud Run can mount Secret Manager secrets as env vars or files.
- **Rotation**: versioned secrets + apps that re-read periodically or on restart; two-key rotation (keep old valid while new rolls out).
- **Network**: vaults behind **private endpoints**, public access disabled; enable **soft delete + purge protection** (Azure) so a deleted vault/key can be recovered — critical if it holds CMKs.
- **Separate vaults** per app/environment (blast radius, clearer RBAC); don't share one vault across prod and dev.
- **Secret scanning**: GitHub secret scanning / push protection, Gitleaks in CI.`,
      why: `Hard-coded credentials are one of the most common and most damaging mistakes. A vault centralises secrets, controls and audits access, supports rotation, and keeps secrets out of code and images. The JD explicitly lists secrets management.`,
      analogy: `A hotel safe deposit at reception. You don't leave your passport on the bed (code/config). The safe gives it only to the guest whose room key card matches (identity), logs every opening, and if you lose the card, they cancel it and issue a new one (rotation).`,
      code: [
        {
          title: 'Create, grant and read a secret on each cloud',
          lang: 'bash',
          code: `# Azure Key Vault (RBAC mode), give the API's managed identity read access to secrets
az keyvault create --name kv-iot-prod-weu --resource-group rg-iot-prod --location westeurope --enable-rbac-authorization true --enable-purge-protection true --public-network-access Disabled
az keyvault secret set --vault-name kv-iot-prod-weu --name planon-api-key --value "<from-planon-admin>"
az role assignment create --assignee-object-id <api-mi-principal-id> --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope "$(az keyvault show -n kv-iot-prod-weu --query id -o tsv)/secrets/planon-api-key"

# Google Secret Manager: create, add a version, grant one service account
printf '%s' "<from-planon-admin>" | gcloud secrets create planon-api-key --replication-policy=user-managed --locations=europe-west1 --data-file=-
gcloud secrets add-iam-policy-binding planon-api-key --member="serviceAccount:planon-sync@lakehouse-prod-7f3a.iam.gserviceaccount.com" --role="roles/secretmanager.secretAccessor"

# AWS Secrets Manager
aws secretsmanager create-secret --name prod/planon-api-key --secret-string "<from-planon-admin>"`,
        },
        {
          title: 'Read it at runtime (Python) and in Databricks',
          lang: 'python',
          code: `# Azure: managed identity -> Key Vault (pip install azure-identity azure-keyvault-secrets)
from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

kv = SecretClient("https://kv-iot-prod-weu.vault.azure.net", DefaultAzureCredential())
planon_key = kv.get_secret("planon-api-key").value

# Google: attached service account -> Secret Manager (pip install google-cloud-secret-manager)
from google.cloud import secretmanager
sm = secretmanager.SecretManagerServiceClient()
name = "projects/lakehouse-prod-7f3a/secrets/planon-api-key/versions/latest"
planon_key_gcp = sm.access_secret_version(name=name).payload.data.decode()

# Databricks notebook / job (Key Vault-backed scope); printed value is shown as [REDACTED]
# planon_key_dbx = dbutils.secrets.get(scope="kv-iot-prod", key="planon-api-key")`,
        },
      ],
      output: `The bash creates a Key Vault with **RBAC**, **purge protection** and **no public access**, stores the Planon key, and grants the API's managed identity read access to **that one secret** only. The GCP version pins replication to \`europe-west1\` (residency) and grants a single service account. In each case, people and pipelines don't need to know the value.

The Python reads the secret at runtime using the workload identity — no credential is needed to get the credential. In Databricks, \`dbutils.secrets.get\` returns the value but notebooks show \`[REDACTED]\` if you try to print it.`,
      questions: [
        { q: 'Where would you store a third-party API key used by a Databricks job?', a: 'In Key Vault / Secret Manager / Secrets Manager, exposed to Databricks through a secret scope (Key Vault-backed on Azure), with read access only for the job\'s service principal. The job reads it with dbutils.secrets.get.' },
        { q: 'Key Vault vs Secret Manager vs KMS?', a: 'Key Vault holds secrets, keys and certificates together. On GCP, Secret Manager holds secrets and Cloud KMS holds encryption keys; on AWS, Secrets Manager/Parameter Store hold secrets and KMS holds keys.' },
        { q: 'How do you rotate a database password without downtime?', a: 'Use versioned secrets and dual credentials: create the new password/user, store it as a new secret version, roll apps to read the latest version (restart or periodic refresh), then disable the old one. AWS Secrets Manager can automate this for RDS.' },
        { q: 'Why is Terraform state sensitive?', a: 'It stores resource attributes, including generated passwords and keys, in plain text. Keep it in a locked-down remote backend (Azure Storage with RBAC, GCS, S3 + encryption), never in Git.' },
      ],
      spoken: `"First I try to avoid secrets with managed identities and federation. For what's left — a Planon API key, a third-party token, a VPN key — I use Key Vault, Secret Manager or Secrets Manager. The vault is private, purge-protected, one per app and environment, and the workload reads the secret at runtime with its own identity, scoped to that one secret. In Databricks I use Key Vault-backed secret scopes so values are redacted. I add rotation, secret scanning in CI, and I protect Terraform state because it stores secrets in plain text."`,
      mistakes: [
        'Putting secrets in environment variables in the pipeline YAML or in a Dockerfile.',
        'One shared vault for all environments and teams — anyone with dev access can read prod secrets.',
        'Granting "Key Vault Administrator" to the app when it only needs "Secrets User" on one secret.',
        'Follow-up trap: "A secret was committed to GitHub and the commit was deleted. Are we safe?" No — rotate it immediately; Git history, forks, caches and scanners may already have it.',
      ],
      takeaway: 'Avoid secrets with identity first; store the rest in a private vault, read at runtime with workload identity, rotate, and scan for leaks.',
    },
    {
      id: 'encryption-at-rest-in-transit-cmk',
      title: 'Encryption at Rest, in Transit, and Customer-Managed Keys',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Clouds encrypt data at rest by default; you enforce TLS in transit and choose provider-managed or customer-managed keys (CMK) based on compliance needs.',
      what: `- **Encryption at rest** = data on disks/storage is encrypted, so a stolen disk is useless. **All three clouds encrypt storage at rest by default** (AES-256) with **provider-managed keys**.
- **Encryption in transit** = data moving over the network is encrypted with **TLS** (HTTPS, MQTTS on port 8883, TLS to databases). You enforce minimum **TLS 1.2** (TLS 1.3 where supported).
- **Customer-managed keys (CMK)** = instead of the provider's key, the data is encrypted with a key **you** control in Key Vault / Cloud KMS / AWS KMS. You can rotate it, audit its use, and **revoke** it (making the data unreadable). Also called **CMEK** on GCP.

How CMK works (envelope encryption): the service encrypts data with a **data encryption key (DEK)**; the DEK itself is encrypted ("wrapped") with your **key encryption key (KEK)** in the vault. Revoking the KEK means DEKs can't be unwrapped.

#### Deeper version
- **When CMK?** Regulatory or contractual requirement, internal policy for sensitive data (personal data, HR data), or a need for a "kill switch". Otherwise provider-managed keys are fine and simpler — CMK adds operational risk (lose/disable the key → lose the data) and cost.
- **Where CMK applies in a data platform**: storage accounts/buckets, managed disks, Databricks (managed services encryption for notebooks/queries in the control plane, and workspace storage + managed disks of compute), Event Hubs, Cosmos DB, BigQuery datasets, Pub/Sub topics.
- **Key management hygiene**: key vault purge protection, separate key vault for CMKs, automatic rotation, RBAC "Key Vault Crypto Service Encryption User" only for the service identities.
- **BYOK / HYOK / EKM**: Bring Your Own Key (import key material), Hold Your Own Key, and GCP **Cloud External Key Manager** (key stays in an external HSM) — for very strict sovereignty requirements.
- **Double encryption** (infrastructure + service level) is available on some Azure services.
- **In use**: confidential computing (Azure confidential VMs, GCP Confidential VMs, AWS Nitro Enclaves) encrypts data in memory — rarely needed for building telemetry.
- **Field-level**: for personal data you may also pseudonymise or encrypt columns (e.g. employee IDs from badge data) before landing in the lake — that's application-level and survives copies.`,
      why: `Encryption is a baseline control for security and GDPR (Article 32 mentions encryption as an appropriate measure). Interviewers want to know you understand the defaults, how to enforce TLS, and when CMK is worth its operational cost.`,
      analogy: `Your house safe. **At rest** = valuables are in the safe even when you're not home. **In transit** = you move them in a locked box, not in your pocket. **Provider-managed key** = the bank keeps the spare key for you. **CMK** = you keep the only key in your own safe — full control, but if you lose it, nobody can open the box.`,
      code: [
        {
          title: 'Enforce TLS 1.2+ and HTTPS-only, and use a CMK (Azure + GCP)',
          lang: 'bash',
          code: `# Azure: storage accepts only HTTPS with TLS >= 1.2, and no shared keys
az storage account update -n stiotlakeprod -g rg-lakehouse-prod --https-only true --min-tls-version TLS1_2 --allow-shared-key-access false

# Azure: CMK for the storage account from Key Vault (via a user-assigned identity)
az storage account update -n stiotlakeprod -g rg-lakehouse-prod --encryption-key-source Microsoft.Keyvault --encryption-key-vault https://kv-cmk-prod-weu.vault.azure.net --encryption-key-name cmk-lake --key-vault-user-identity-id <uami-resource-id> --identity-type UserAssigned --user-identity-id <uami-resource-id>

# GCP: KMS key ring + key with 90-day rotation, then a bucket that uses it by default (CMEK)
gcloud kms keyrings create kr-lake --location=europe-west1
gcloud kms keys create cmek-lake --keyring=kr-lake --location=europe-west1 --purpose=encryption --rotation-period=90d --next-rotation-time=2027-03-16T00:00:00Z
gcloud storage buckets update gs://iot-lake-raw-prod --default-encryption-key=projects/lakehouse-prod-7f3a/locations/europe-west1/keyRings/kr-lake/cryptoKeys/cmek-lake`,
        },
        {
          title: 'Envelope encryption in miniature (run it; pip install cryptography)',
          lang: 'python',
          code: `# Shows the idea only: a data key (DEK) encrypts data; a key-encryption key (KEK) wraps the DEK.
from cryptography.fernet import Fernet

kek = Fernet(Fernet.generate_key())          # lives in Key Vault / KMS, never leaves it
dek_bytes = Fernet.generate_key()            # per-object/per-file data key
dek = Fernet(dek_bytes)

ciphertext = dek.encrypt(b'{"device_id":"meter-main","energy_kwh":1523.4}')
wrapped_dek = kek.encrypt(dek_bytes)         # stored next to the data

# Read path: unwrap DEK with KEK, then decrypt data
plain = Fernet(kek.decrypt(wrapped_dek)).decrypt(ciphertext)
print(plain.decode())
print("Data stored as:", ciphertext[:20], "...")`,
        },
      ],
      output: `The Azure commands make the lake accept only **HTTPS with TLS 1.2+**, turn off **shared-key** access (forcing Entra ID auth), and switch encryption to a **customer-managed key**. The GCP commands create a KMS key that rotates every 90 days and make it the bucket's default key.

The Python prints the original JSON and a scrambled prefix: data is encrypted by a **data key**, and only the wrapped data key is stored. Revoke or disable the KEK in the vault and nobody — including the cloud service — can unwrap the DEK. That is the "kill switch" CMK gives you, and also why losing the key loses the data.`,
      questions: [
        { q: 'Is data in Azure Storage / GCS / S3 encrypted by default?', a: 'Yes, at rest with AES-256 and provider-managed keys. You choose CMK if policy requires control over the key. In-transit encryption depends on clients using TLS — enforce HTTPS-only and a minimum TLS version.' },
        { q: 'What is envelope encryption?', a: 'Data is encrypted with a data encryption key; that DEK is encrypted (wrapped) with a key encryption key held in a KMS/vault. It\'s fast (bulk data uses local symmetric keys) and secure (master key never leaves the KMS).' },
        { q: 'What are the risks of CMK?', a: 'If the key is deleted, disabled or the service loses access to the vault, data becomes unavailable. You need purge protection, monitoring of key access, rotation processes and clear ownership.' },
        { q: 'How do you encrypt MQTT telemetry in transit?', a: 'MQTT over TLS (port 8883), ideally with mutual TLS using X.509 device certificates; minimum TLS 1.2 on the broker.' },
      ],
      spoken: `"At rest, all three clouds encrypt by default with AES-256 and provider-managed keys. In transit, I enforce HTTPS-only and TLS 1.2 or higher everywhere, including MQTT on 8883 with mutual TLS. I use customer-managed keys in Key Vault or Cloud KMS when policy or contracts require control and a revoke switch — for example for personal data — and I protect those keys with purge protection, rotation and tight RBAC, because losing the key means losing the data. For sensitive personal fields I'd also pseudonymise at ingestion."`,
      mistakes: [
        'Saying "we must enable encryption at rest" as if it were off — it is on by default; the real question is key ownership.',
        'Enabling CMK without purge protection on the vault; one accidental delete makes the lake unreadable.',
        'Allowing shared-key/SAS access, which bypasses identity-based audit even if encryption is on.',
        'Follow-up trap: "Does encryption at rest protect against a user with read permission?" No — the service decrypts transparently for authorised callers. Access control protects against users; encryption at rest protects against physical/media theft.',
      ],
      takeaway: 'Encryption at rest is default; enforce TLS in transit; use CMK only when you need key control — and protect the key like the data itself.',
    },
    {
      id: 'landing-zones-policy-tagging',
      title: 'Landing Zones, Policy as Guardrails, and Tagging',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'A landing zone is a pre-built, governed cloud environment (hierarchy, network, identity, policies, logging) that new workloads plug into safely.',
      what: `A **landing zone** is a ready-made, secure "plot of land" in the cloud for a team to build on. Before any workload is deployed, the platform team sets up:
- the **resource hierarchy** (management groups / folders / OUs; subscriptions / projects / accounts),
- **networking** (hub, spokes, DNS, connectivity to sites),
- **identity** (SSO, groups, PIM/JIT),
- **policies** (guardrails),
- **central logging and security monitoring**,
- **cost management** (budgets, tags),
- a **vending process** to create new subscriptions/projects automatically.

Each cloud has a reference:
- **Azure Landing Zones** (Cloud Adoption Framework) — platform management groups (identity, management, connectivity) + landing-zone groups (Corp, Online). Deployed with Bicep/Terraform accelerators.
- **Google Cloud landing zone / Enterprise foundations blueprint** — org, folders, Shared VPC, org policies, logging; Terraform-based.
- **AWS Control Tower** (with Landing Zone Accelerator) — multi-account setup with guardrails (SCPs, Config rules).

**Policy** = rules the cloud enforces automatically: **Azure Policy**, **GCP Organization Policy**, **AWS SCPs / Config rules**. Examples: "only EU regions", "storage must not be public", "every resource needs an \`owner\` tag".

**Tags / labels** = key-value metadata on resources (\`env=prod\`, \`owner=data-platform\`, \`costcenter=RE-1234\`, \`data-classification=confidential\`). Used for cost reports, automation and policy.

#### Deeper version
- **Policy effects (Azure)**: \`Deny\` (block), \`Audit\` (report), \`Modify\` (add/fix tags), \`DeployIfNotExists\` (e.g. auto-add diagnostic settings or private DNS records), \`Append\`. Start with Audit, then move to Deny after fixing existing resources.
- **GCP org policy constraints**: \`constraints/gcp.resourceLocations\`, \`iam.disableServiceAccountKeyCreation\`, \`storage.publicAccessPrevention\`, \`compute.vmExternalIpAccess\`, \`iam.allowedPolicyMemberDomains\` (no outside identities).
- **Subscription/project vending**: a pipeline (Terraform module) creates a new spoke subscription/project with network, budgets, RBAC and tags from a request form — teams get a compliant environment in minutes.
- **Tag inheritance**: Azure tags don't inherit automatically — use Modify policies to copy RG/subscription tags onto resources. GCP labels don't inherit either; billing exports include project labels.
- **Policy as code**: store policies in Git, deploy with Terraform/Bicep, test in a sandbox management group.
- For a data platform add **data guardrails**: Unity Catalog metastore per region, catalogs per environment/domain, mandatory table owners and classification tags (Unity Catalog supports tags on catalogs/tables/columns).`,
      why: `Without a landing zone, every team invents its own network and security, and you end up with public storage, overlapping IPs and untagged costs across hundreds of subscriptions. A landing zone lets many teams move fast **safely**, which is exactly what a multi-site platform role needs.`,
      analogy: `A new housing development. Before families move in, the developer builds the roads, water, electricity, gates and rules ("no building over 3 floors, every house has a smoke alarm"). Each family gets a plot with utilities already connected and can build their house quickly — but within the rules.`,
      code: [
        {
          title: 'Azure Policy: deny resources outside EU regions (definition)',
          lang: 'json',
          code: `{
  "properties": {
    "displayName": "Allowed locations: EU only",
    "mode": "Indexed",
    "policyRule": {
      "if": {
        "allOf": [
          { "field": "location", "notIn": ["westeurope", "northeurope", "swedencentral", "germanywestcentral", "global"] }
        ]
      },
      "then": { "effect": "deny" }
    }
  }
}`,
        },
        {
          title: 'Assign guardrails high in the tree (Azure + GCP)',
          lang: 'bash',
          code: `# Azure: assign the built-in "Require a tag on resources" policy at the management group
az policy assignment create --name require-owner-tag --scope /providers/Microsoft.Management/managementGroups/mg-realestate-prod --policy 871b6d14-10aa-478d-b590-94f262ecfa99 --params '{"tagName":{"value":"owner"}}'

# GCP: restrict resource locations for the whole folder to EU
gcloud resource-manager org-policies allow gcp.resourceLocations in:eu-locations --folder=987654321

# GCP: block service-account key creation organisation-wide
gcloud resource-manager org-policies enable-enforce iam.disableServiceAccountKeyCreation --organization=123456789012`,
        },
      ],
      output: `The JSON policy denies creating resources outside the listed EU regions (\`global\` is allowed for global services like DNS and Front Door). Assigned at a management group, it applies to every subscription below — including ones created next year.

The CLI assigns a built-in "require tag" policy on Azure (the GUID is the built-in policy's ID), restricts a GCP folder to EU locations using the \`in:eu-locations\` value group, and blocks service-account key creation for the whole organisation. New teams inherit all of this without doing anything.`,
      questions: [
        { q: 'What is a landing zone?', a: 'A pre-configured, governed cloud environment — hierarchy, networking, identity, policies, logging, cost controls — into which workloads are deployed. Azure Landing Zones, Google\'s enterprise foundations blueprint and AWS Control Tower are the reference implementations.' },
        { q: 'Give examples of guardrail policies for a data platform.', a: 'EU-only regions, no public IPs/public storage, required tags (owner, env, costcenter, data-classification), private endpoints required for PaaS, diagnostic logs to central workspace, no service-account keys, allowed VM SKUs, TLS 1.2 minimum.' },
        { q: 'Why are tags important?', a: 'Cost allocation (showback/chargeback by team or building portfolio), ownership (who to call), automation (shutdown dev at night), and policy/security (data classification). Enforce them with policy.' },
        { q: 'How do you roll out a Deny policy safely?', a: 'Assign in Audit mode first, review compliance, fix or exempt existing resources, communicate, then switch to Deny. Keep policies as code and test in a sandbox management group/folder.' },
      ],
      spoken: `"A landing zone is the governed foundation teams build on — the management group or folder hierarchy, hub networking, identity with PIM, central logging, budgets and guardrail policies, plus a vending pipeline that creates a compliant subscription or project in minutes. I'd follow the Azure Landing Zone or Google enterprise foundations reference rather than invent one. Guardrails like EU-only regions, no public storage, no service-account keys and required tags go high in the tree. Tags like owner, env, cost centre and data classification drive cost reports and security."`,
      mistakes: [
        'Building the first workload before the landing zone and "fixing governance later" — later never comes.',
        'Going straight to Deny policies and breaking existing deployments.',
        'Tags that are optional and inconsistent ("Env", "environment", "ENV") — useless for reporting. Enforce a small, fixed set.',
        'Follow-up trap: "Who owns the landing zone?" A central platform/cloud team owns it as a product; workload teams own what\'s inside their subscriptions/projects within the guardrails.',
      ],
      takeaway: 'Landing zone first: hierarchy, network, identity, logging, budgets and guardrail policies — then let teams build fast inside it.',
    },
    {
      id: 'well-architected-pillars',
      title: 'Well-Architected Frameworks and Their Pillars',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Reliability, security, cost optimisation, performance efficiency, operational excellence (and sustainability) — a checklist for judging any cloud design.',
      what: `Each cloud publishes a **Well-Architected Framework**: best-practice guidance and review questions for designs.

- **AWS Well-Architected Framework** — **6 pillars**: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability.
- **Azure Well-Architected Framework** — **5 pillars**: Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency (sustainability guidance exists as a separate workload guide).
- **Google Cloud Well-Architected Framework** (formerly Architecture Framework) — similar pillars: operational excellence, security/privacy/compliance, reliability, cost optimization, performance optimization, and sustainability.

What each pillar means, in plain words:
- **Reliability** — keeps working when things fail; recovers quickly.
- **Security** — only the right people/programs access the right data; protected, detected, recoverable.
- **Cost optimisation** — pay for value, not waste.
- **Performance efficiency** — fast enough, scales with load, uses the right resource types.
- **Operational excellence** — easy to deploy, monitor, change and fix (automation, IaC, observability, runbooks).
- **Sustainability** — minimise energy and carbon (efficient code, right-sized resources, low-carbon regions).

#### Deeper version
The pillars **trade off** against each other — that's the point:
- Multi-region active-active ↑ reliability but ↑ cost and ↓ simplicity.
- CMK and private endpoints ↑ security but ↑ cost and ops effort.
- Scale-to-zero ↓ cost but ↑ latency (cold starts).
- Keeping all raw data hot ↑ performance for reprocessing but ↑ cost and ↓ sustainability.

Use them in an interview as a **structured review** of your own design: "Let me check my design against the pillars…". There are review tools: **Azure Well-Architected Review / Advisor**, **AWS Well-Architected Tool**, Google's framework checklists. Microsoft also publishes **workload-specific guides** (e.g. for IoT, mission-critical, AI) and **service guides** per Azure service.

For a smart-building platform, sustainability is not just a pillar — it's the **business purpose** (energy optimisation, ESG reporting). Mentioning that the platform both **is** efficient and **enables** efficiency is a strong point.`,
      why: `Interviewers love "how would you evaluate / improve this architecture?". The pillars give a complete, structured answer and show you think about trade-offs, not just features.`,
      analogy: `A car inspection checklist: brakes (reliability), locks and airbags (security), fuel economy (cost), engine power (performance), ease of servicing (operational excellence), emissions (sustainability). A sports car and a family car both pass, but they score differently — you choose based on the driver's needs.`,
      code: [
        {
          title: 'Pillar review of a smart-building platform (what to say)',
          lang: 'text',
          code: `Pillar                  Decision in our design                         Trade-off accepted
----------------------  ---------------------------------------------  ------------------------------------
Reliability             Multi-zone ingestion + Event Hubs/Pub/Sub      Single region; DR by geo-replicated
                        7-day retention; gateways buffer 72 h           raw data + IaC redeploy (RTO 8 h)
Security                Private endpoints, managed identities, UC      Extra cost for PEs and firewall;
                        grants, CMK for personal data, EU-only policy   more complex DNS
Cost optimisation       Serverless containers, job clusters/serverless  Cold start on rarely used APIs
                        lifecycle tiers on raw, budgets + tags
Performance efficiency  Liquid clustering on silver, gold aggregates,   Gold tables are slightly stale
                        cached "latest value" store for the live UI     (refreshed every 5 min)
Operational excellence  Terraform + GitHub Actions, OpenTelemetry,      Upfront effort to build pipelines
                        runbooks, SLOs per data product                 and alerts
Sustainability          Right-sized/auto-terminating compute, low-       Region choice limited by residency
                        carbon region where allowed, the platform       and service availability
                        itself drives building energy savings`,
        },
        {
          title: 'Pull Azure Advisor recommendations grouped by pillar',
          lang: 'bash',
          code: `# Advisor categories map to the WAF pillars: Cost, Security, HighAvailability (reliability),
# Performance, OperationalExcellence
az advisor recommendation list --category Cost --query "[].{impact:impact, problem:shortDescription.problem}" --output table
az advisor recommendation list --category HighAvailability --output table`,
        },
      ],
      output: `The table is a ready-made way to **close any design answer**: walk through each pillar, say the decision, and name the trade-off you accepted. Interviewers rarely expect perfection; they expect you to know what you gave up.

Azure Advisor lists concrete recommendations (unused resources, missing zone redundancy, security findings) per category — a quick way to run a lightweight well-architected review on an existing environment.`,
      questions: [
        { q: 'Name the Well-Architected pillars.', a: 'Reliability, security, cost optimisation, performance efficiency, operational excellence — plus sustainability (a pillar in AWS and Google\'s frameworks; a separate guide in Azure\'s).' },
        { q: 'Give an example of a trade-off between pillars.', a: 'Active-active multi-region improves reliability but doubles cost and complexity; scale-to-zero saves cost but adds cold-start latency; private endpoints add security but cost money and complicate DNS.' },
        { q: 'How would you review an existing architecture?', a: 'Run a well-architected review: go pillar by pillar with the framework questions, collect evidence (Advisor/Security Center findings, cost reports, incident history), prioritise risks by impact and effort, and create a remediation backlog.' },
        { q: 'How does sustainability apply to a data platform?', a: 'Right-size and auto-terminate compute, avoid re-processing everything, tier/delete old data, choose lower-carbon regions where allowed, efficient formats (Parquet/Delta), and — for buildings — the platform enables energy savings, which is the larger impact.' },
      ],
      spoken: `"I use the Well-Architected pillars as a checklist: reliability, security, cost, performance, operational excellence and sustainability. AWS has six pillars, Azure five with separate sustainability guidance, and Google's framework is similar. The key is trade-offs — multi-region raises reliability but doubles cost; private endpoints raise security but add DNS complexity. In a design interview I finish by walking the pillars and naming what I traded. For a smart-building platform, sustainability is also the business goal: the platform should be efficient and help buildings use less energy."`,
      mistakes: [
        'Listing the pillars without connecting them to concrete decisions in your design.',
        'Claiming a design is best on every pillar — that signals you don\'t see trade-offs.',
        'Saying "Azure has six pillars" — Azure WAF has five; sustainability is separate guidance there.',
        'Follow-up trap: "Which pillar would you sacrifice first for an MVP?" Usually some reliability (single region, simpler DR) and some performance tuning — never security basics.',
      ],
      takeaway: 'Use the pillars to review any design and always state the trade-offs you accepted.',
    },
    {
      id: 'high-availability-dr-rpo-rto',
      title: 'High Availability, Disaster Recovery, RPO and RTO',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'HA keeps the service running through small failures; DR restores it after big ones. RPO = how much data you can lose, RTO = how long you can be down.',
      what: `- **High availability (HA)** — the system **keeps running** when a component fails (a VM, a zone). Achieved with redundancy: multiple instances, multiple zones, load balancers, health checks, automatic failover.
- **Disaster recovery (DR)** — how you **get back** after a major failure (region outage, data corruption, ransomware, accidental deletion). Achieved with backups, replication to another region, and a tested recovery plan.
- **RPO (Recovery Point Objective)** — the maximum **data loss** you accept, measured in time. RPO 15 min = after a disaster you may lose the last 15 minutes of data.
- **RTO (Recovery Time Objective)** — the maximum **downtime** you accept. RTO 4 h = the service must be back within 4 hours.
- **SLA / SLO** — SLA is the provider's promise (e.g. 99.9%); SLO is your own target for your service.

DR strategies, cheapest to most expensive:
1. **Backup & restore** — back up data to another region; rebuild everything with IaC when needed. RTO hours–days.
2. **Pilot light** — data replicated continuously; minimal core infra running in the second region; scale up on failover. RTO ~hours.
3. **Warm standby** — a scaled-down full copy running in region 2. RTO minutes–1 h.
4. **Active-active (multi-site)** — both regions serve traffic. RTO ~0, highest cost and complexity.

#### Deeper version
For an IoT data platform the trick is that **different parts need different RPO/RTO**:
- **Telemetry ingestion**: buffering in gateways (hours/days) + stream retention (Event Hubs/Pub/Sub/Kafka, 1–7 days) means a short cloud outage loses **no data** — devices replay. The RTO of ingestion is what matters.
- **Raw/bronze data**: geo-redundant storage (Azure GZRS/RA-GZRS, GCS dual-region with turbo replication, S3 CRR) gives low RPO. Bronze is the **replayable source of truth** → silver/gold can be **rebuilt**.
- **Delta tables**: replicate with **Delta DEEP CLONE** jobs to a second region or rely on storage geo-replication (be careful: async replication of files + \`_delta_log\` can be inconsistent at failover — test). Delta **time travel** and storage **soft delete/versioning** protect against bad writes and deletes (logical corruption), which are far more common than region outages.
- **Databricks workspace**: notebooks/jobs/config in **Git + Terraform** so a workspace in region 2 can be recreated; Unity Catalog metastore is regional — plan catalog/permission recreation (Terraform).
- **APIs/dashboards**: stateless containers redeploy fast; front with a global load balancer (Front Door / GCP global LB) for failover.
- **Test DR** with game days. An untested DR plan is a hope, not a plan.
- **Ransomware**: immutable backups (locked retention), separate backup account/subscription, soft delete.

Composite SLA: services in series multiply: 99.95% × 99.9% × 99.99% ≈ 99.84%.`,
      why: `Business owners care about two numbers: how much data can we lose and how long can we be down. Mapping RPO/RTO to concrete design choices — and their cost — is a classic architect interview question.`,
      analogy: `Your phone. **HA** = having a power bank, so the phone keeps working when the battery dies. **DR** = having a cloud backup so if the phone is stolen, you restore on a new one. **RPO** = how old your last backup is (lose a day of photos?). **RTO** = how long until you're back up and running on the new phone.`,
      code: [
        {
          title: 'Composite SLA and RPO/RTO sanity check (run it)',
          lang: 'python',
          code: `from math import prod

# Components in series: the request needs ALL of them
chain = {"Front Door": 0.9999, "Container Apps": 0.9995, "Databricks SQL": 0.9995, "ADLS (ZRS)": 0.999}
composite = prod(chain.values())
minutes_year = 365 * 24 * 60
print(f"Composite SLA: {composite:.4%}  (~{(1 - composite) * minutes_year:,.0f} min/year allowed downtime)")

# Does our DR choice meet the business targets?
targets = {"rpo_min": 15, "rto_min": 240}
strategies = {
    "backup & restore": {"rpo_min": 24 * 60, "rto_min": 24 * 60},
    "pilot light":      {"rpo_min": 15,      "rto_min": 180},
    "warm standby":     {"rpo_min": 5,       "rto_min": 30},
}
for name, s in strategies.items():
    ok = s["rpo_min"] <= targets["rpo_min"] and s["rto_min"] <= targets["rto_min"]
    print(f"{name:17} RPO {s['rpo_min']:>5} min  RTO {s['rto_min']:>5} min  -> {'meets' if ok else 'misses'} target")`,
        },
        {
          title: 'Replicate a gold Delta table to the DR region (Databricks SQL)',
          lang: 'sql',
          code: `-- Run on a schedule in the DR workspace/region; DEEP CLONE copies data + metadata incrementally
CREATE OR REPLACE TABLE dr_energy.gold.daily_site_energy
  DEEP CLONE prod_energy.gold.daily_site_energy;

-- Logical recovery (bad job overwrote data): look back and restore
DESCRIBE HISTORY prod_energy.gold.daily_site_energy;
RESTORE TABLE prod_energy.gold.daily_site_energy TO VERSION AS OF 412;`,
        },
      ],
      output: `The Python prints a composite SLA of about **99.79%** (~1,100 minutes of allowed downtime per year) — lower than any single component, which is why you add redundancy for the weakest links. Then it checks DR strategies against RPO 15 min / RTO 4 h: **backup & restore misses**, **pilot light** and **warm standby meet** the target. You'd pick pilot light as the cheapest option that meets it.

The SQL shows two different tools: **DEEP CLONE** to keep a copy in another region (regional disaster), and **time travel + RESTORE** to undo a bad write (logical disaster) — the one you'll actually use most.`,
      questions: [
        { q: 'What is the difference between RPO and RTO?', a: 'RPO is the maximum acceptable data loss measured in time (how far back is the last good copy). RTO is the maximum acceptable downtime (how fast you must be running again).' },
        { q: 'HA vs DR?', a: 'HA keeps the service running through component or zone failures automatically (redundancy within a region). DR restores service after a major event like a region outage or data corruption, usually from another region or backups.' },
        { q: 'How do you make sensor ingestion lose no data during a cloud outage?', a: 'Gateways store-and-forward with local buffers, the stream keeps several days of retention, ingestion is idempotent (dedupe on device_id + ts), and bronze is written to zone/geo-redundant storage.' },
        { q: 'How do you do DR for Databricks?', a: 'Infrastructure and jobs as code (Terraform, Git, Asset Bundles), data replicated to the secondary region (storage geo-replication or DEEP CLONE jobs), Unity Catalog objects and grants recreated by code, and regular failover tests. Time travel covers logical errors.' },
      ],
      spoken: `"HA keeps us running through small failures — multiple instances across zones with health checks. DR brings us back after big ones — a region outage, corruption or ransomware. I ask the business for RPO, how much data they can lose, and RTO, how long they can be down, per data product, then choose backup-restore, pilot light, warm standby or active-active. For IoT, gateways buffer and the stream keeps days of retention, so ingestion loses nothing. Bronze is geo-redundant and replayable, gold can be rebuilt, Delta time travel handles bad writes, and everything is in Terraform. And we test it."`,
      mistakes: [
        'Designing active-active for everything without asking the business for RPO/RTO — expensive overkill.',
        'Relying only on replication: replication copies corruption and deletes too. You also need point-in-time recovery (time travel, versioning, backups).',
        'Never testing failover — DNS, secrets, IAM and quotas in region 2 are usually broken.',
        'Follow-up trap: "Your RPO is 0. How?" Only with synchronous replication (within a region/zones) or by making sources replayable (buffers + retention). Cross-region sync replication is rarely practical.',
      ],
      takeaway: 'Ask for RPO/RTO per data product, choose the cheapest DR strategy that meets them, protect against logical errors, and test it.',
    },
    {
      id: 'scalability-patterns',
      title: 'Scalability Patterns for Data and IoT Workloads',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Scale out with stateless services, partitioned streams, queues as buffers, autoscaling, caching and pre-aggregation — and know the limit of every component.',
      what: `**Scalability** = the system handles more load (more buildings, more sensors, more users) by adding resources, without a redesign.

- **Vertical scaling (scale up)** — a bigger machine. Simple, but has a ceiling and usually needs a restart.
- **Horizontal scaling (scale out)** — more machines/instances. Needs **stateless** services (no user session or data kept in memory of one instance).
- **Autoscaling** — the platform adds/removes instances based on metrics (CPU, requests, queue length).

Core patterns for an IoT data platform:
1. **Partitioned streams** — Event Hubs, Kafka and Kinesis split a stream into **partitions**; each partition is read by one consumer in a group. Throughput scales with partitions. Use a **partition key** like \`device_id\` or \`building_id\` so one device's events stay in order.
2. **Queue / stream as a buffer (load levelling)** — if 300 buildings reconnect after an outage and replay data, the stream absorbs the spike and consumers catch up at their own pace.
3. **Competing consumers** — many workers read from the same queue/subscription to process in parallel.
4. **Caching** — keep hot answers (latest value per sensor, building metadata) in Redis or a CDN.
5. **Pre-aggregation** — compute 15-minute/hourly/daily gold tables once, instead of every dashboard scanning raw data.
6. **Sharding / partitioning data** — split tables by time and site (or liquid clustering), Cosmos DB partition keys.
7. **Backpressure & throttling** — protect downstream systems; rate-limit APIs (API Management, Apigee).

#### Deeper version
- **Know the units of scale**: Event Hubs **throughput units / processing units** (Standard: 1 TU ≈ 1 MB/s or 1,000 events/s ingress); partitions are fixed at creation on Standard (more flexible on Premium/Dedicated); Pub/Sub scales automatically but has per-topic/subscription quotas; IoT Hub has units with daily message quotas; Databricks streaming scales with cluster size and \`maxOffsetsPerTrigger\`/\`maxFilesPerTrigger\`.
- **Hot partitions**: a bad key (e.g. \`metric\`, with "temperature" being 80% of traffic) overloads one partition. Choose keys with many, evenly loaded values.
- **Ordering vs parallelism**: global ordering kills parallelism; you usually need ordering **per device** only.
- **Idempotency** lets you retry and scale consumers safely (at-least-once delivery + dedup by key).
- **Autoscaling signals**: for consumers use **lag** (KEDA on AKS, Container Apps scale rules) rather than CPU.
- **Cell-based / per-region stamps**: for very large multi-site platforms, deploy identical "stamps" (e.g. one per geography) to limit blast radius and stay under service limits.
- **Databricks**: autoscaling clusters, serverless jobs, **Photon** engine, liquid clustering, \`OPTIMIZE\`; for streaming use Structured Streaming with checkpoints and right-sized triggers.`,
      why: `IoT platforms grow site by site: a pilot with 5 buildings works on anything; 500 buildings with millions of readings per minute breaks naive designs. Interviewers ask "what happens at 10× load?" to see if you know where the bottlenecks are.`,
      analogy: `A supermarket at rush hour. Scale up = one super-fast cashier (has a limit). Scale out = open more checkout lanes (needs customers to be able to use any lane — stateless). A queue line in front is the buffer. Express lanes for "≤ 10 items" are partitions. Pre-packed meal boxes are pre-aggregation: you don't cook each meal from scratch per customer.`,
      code: [
        {
          title: 'How many partitions / throughput units? (run it)',
          lang: 'python',
          code: `import math

sites, sensors_per_site = 500, 400
msgs_per_sensor_per_min = 1
batch_size = 50                    # gateway batches 50 readings per message
msg_bytes = 6_000                  # ~6 KB per batched message

readings_per_s = sites * sensors_per_site * msgs_per_sensor_per_min / 60
events_per_s = readings_per_s / batch_size
mb_per_s = events_per_s * msg_bytes / 1_000_000

# Event Hubs Standard: ~1 MB/s or 1,000 events/s ingress per throughput unit
tus = max(math.ceil(mb_per_s / 1.0), math.ceil(events_per_s / 1000))
peak_factor = 5                    # all sites reconnect and replay after a WAN outage
print(f"Readings/s: {readings_per_s:,.0f} | events/s: {events_per_s:,.0f} | {mb_per_s:.2f} MB/s")
print(f"Steady-state TUs: {tus}, with replay peak x{peak_factor}: {tus * peak_factor} (or enable auto-inflate)")
print(f"Partitions: choose >= max consumers you want in parallel, e.g. {max(8, tus * peak_factor)}")`,
        },
        {
          title: 'Scale a consumer on lag, not CPU (Azure Container Apps)',
          lang: 'bash',
          code: `az containerapp create --name telemetry-enricher --resource-group rg-iot-prod --environment cae-iot-prod --image acriotprod.azurecr.io/enricher:2.1.0 --min-replicas 1 --max-replicas 16 --scale-rule-name eh-lag --scale-rule-type azure-eventhub --scale-rule-metadata "consumerGroup=enricher" "unprocessedEventThreshold=500" "eventHubName=telemetry" --scale-rule-auth "connection=eh-connection"`,
        },
      ],
      output: `The Python prints for 500 sites × 400 sensors:

\`\`\`text
Readings/s: 3,333 | events/s: 67 | 0.40 MB/s
Steady-state TUs: 1, with replay peak x5: 5 (or enable auto-inflate)
Partitions: choose >= max consumers you want in parallel, e.g. 8
\`\`\`

Batching at the gateway turns 3,333 readings/s into just 67 events/s. The real sizing driver is the **replay peak** after outages, so you enable **auto-inflate** (Event Hubs) and pick enough partitions up front.

The Container Apps rule scales the enricher between 1 and 16 replicas based on **unprocessed events** in the consumer group (KEDA under the hood). Max replicas should not exceed partitions — extra consumers would sit idle.`,
      questions: [
        { q: 'Vertical vs horizontal scaling?', a: 'Vertical = bigger machine (simple, limited, often needs restart). Horizontal = more instances behind a load balancer or reading partitions (near-unlimited, needs stateless services and partitioned data).' },
        { q: 'How do you choose a partition key for sensor events?', a: 'A high-cardinality key that keeps needed ordering and spreads load evenly — usually device_id (or gateway/building_id). Avoid low-cardinality keys like metric or site type that create hot partitions.' },
        { q: 'What scales a stream consumer best?', a: 'Consumer lag (unprocessed events), up to the partition count. CPU is a poor signal for I/O-bound consumers.' },
        { q: 'How do you keep dashboards fast at 10× data?', a: 'Pre-aggregate into gold tables (hourly/daily per building), cluster tables by site and time, cache hot results, use a SQL warehouse with autoscaling, and never query bronze from dashboards.' },
      ],
      spoken: `"I design for scale-out: stateless services behind autoscaling, partitioned streams with device or building ID as the key so per-device ordering is kept and load is even, and the stream as a buffer that absorbs replay spikes after site outages. Consumers scale on lag, up to the partition count. Gateways batch readings, which cuts event rates by an order of magnitude. On the data side I pre-aggregate gold tables and use liquid clustering so dashboards don't scan raw data. And I always know the scale units and limits of each service."`,
      mistakes: [
        'Too few partitions on Event Hubs Standard — the count is fixed at creation, so you are capped later.',
        'Stateful API instances (in-memory sessions/caches as source of truth) that break when scaled out.',
        'Sizing for average load and forgetting the reconnect/replay storm after a WAN outage.',
        'Follow-up trap: "Can you have more consumers than partitions?" In one consumer group, extra consumers sit idle; scale partitions or use multiple consumer groups for different purposes.',
      ],
      takeaway: 'Scale out with stateless services and partitioned streams, buffer spikes, scale on lag, pre-aggregate — and know each service\'s limits.',
    },
    {
      id: 'event-driven-serverless-cloud',
      title: 'Serverless and Event-Driven Architecture on Cloud',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Services react to events (a file landed, a reading crossed a threshold) through event routers, streams and queues — loosely coupled, scalable and pay-per-use.',
      what: `**Event-driven** = components don't call each other directly; they **publish events** ("file uploaded", "temperature too high", "work order closed") and other components **subscribe** and react. Like Node's \`EventEmitter\`, but across services and clouds.

Three kinds of messaging services:
- **Event routers / notifications** — small "something happened" events, push to many subscribers, with filtering: **Azure Event Grid**, **GCP Eventarc**, **AWS EventBridge**. E.g. "a blob was created in \`raw/planon/\`".
- **Event streams** — high-volume ordered logs with retention and replay: **Event Hubs**, **Pub/Sub** (also acts as a queue), **Kinesis / MSK**, **Kafka**. E.g. sensor telemetry.
- **Message queues** — commands/jobs that one worker must process exactly once-ish, with retries and dead-lettering: **Azure Service Bus**, **Pub/Sub subscriptions / Cloud Tasks**, **SQS**. E.g. "create a maintenance work order in Planon".

**Serverless** compute (Functions, Cloud Run, Container Apps, Lambda) is the natural consumer: it scales with the number of events and costs nothing when idle.

#### Deeper version
- **Delivery guarantees**: almost everything is **at-least-once** → consumers must be **idempotent** (dedupe by event ID, upsert/MERGE). Exactly-once is only within certain systems (Kafka transactions, Pub/Sub exactly-once delivery for pull subscriptions, Databricks streaming + Delta sinks with checkpoints).
- **Dead-letter queues (DLQ)**: events that keep failing go aside for inspection instead of blocking the pipeline. Monitor DLQ size.
- **Schemas & contracts**: use **CloudEvents** (a CNCF standard envelope supported by Event Grid/Eventarc), schema registries (Event Hubs Schema Registry, Confluent, Pub/Sub schemas) with Avro/Protobuf/JSON Schema; version events.
- **Choreography vs orchestration**: services react to each other's events (choreography) vs a workflow engine drives steps (Durable Functions, Logic Apps, Cloud Workflows, Step Functions, Databricks Lakeflow Jobs). Use orchestration for multi-step business processes that need visibility.
- **Outbox pattern**: write the DB change and the event in one transaction, then publish — avoids "saved but event lost".
- **Smart-building examples**:
  - Planon nightly export lands in storage → Event Grid → triggers a Databricks job.
  - Streaming anomaly (chiller temperature) → Event Hubs → Databricks/ADX detects → publishes \`maintenance.alert\` to Service Bus → a function creates a work order in Planon via API → notifies Teams.
  - Occupancy events from sensors → Pub/Sub → Cloud Run updates a "room available" API for a React app.`,
      why: `Building platforms are naturally event-based: sensors emit events, files arrive, alarms fire, work orders change. Event-driven design decouples producers from consumers, absorbs spikes, lets new consumers (an ML model, an ESG report) plug in without changing producers, and with serverless you pay only when events happen.`,
      analogy: `A newsroom. Reporters (producers) file stories to the wire service (event stream). Each newspaper (consumer) subscribes to the topics it cares about and prints in its own time. A new newspaper can subscribe tomorrow without the reporters changing anything. The editor's to-do tray (queue) holds tasks that exactly one editor must handle.`,
      code: [
        {
          title: 'Event Grid → Function when a Planon export lands, starts a Databricks job',
          lang: 'python',
          code: `# function_app.py — Azure Functions Python v2 model (pip install azure-functions requests azure-identity)
import os, logging, requests
import azure.functions as func
from azure.identity import DefaultAzureCredential

app = func.FunctionApp()
DATABRICKS_HOST = os.environ["DATABRICKS_HOST"]        # https://adb-<id>.azuredatabricks.net
JOB_ID = int(os.environ["PLANON_INGEST_JOB_ID"])
DBX_SCOPE = "2ff814a6-3304-4ab8-85cb-cd0e6f879c1d/.default"  # Azure Databricks resource ID

@app.event_grid_trigger(arg_name="event")
def planon_export_landed(event: func.EventGridEvent):
    data = event.get_json()
    url = data.get("url", "")
    if "/raw/planon/" not in url or not url.endswith(".csv"):
        return                                            # filter: only Planon CSVs
    token = DefaultAzureCredential().get_token(DBX_SCOPE).token   # managed identity, no PAT
    resp = requests.post(
        f"{DATABRICKS_HOST}/api/2.1/jobs/run-now",
        headers={"Authorization": f"Bearer {token}"},
        json={"job_id": JOB_ID, "job_parameters": {"source_file": url},
              "idempotency_token": event.id},             # same event twice -> one run
        timeout=30,
    )
    resp.raise_for_status()
    logging.info("Started run %s for %s", resp.json()["run_id"], url)`,
        },
        {
          title: 'GCP: Pub/Sub topic with a dead-letter topic and a push subscription to Cloud Run',
          lang: 'bash',
          code: `gcloud pubsub topics create maintenance-alerts
gcloud pubsub topics create maintenance-alerts-dlq
gcloud pubsub subscriptions create workorder-creator --topic=maintenance-alerts --push-endpoint=https://workorder-svc-abc123-ew.a.run.app/alerts --push-auth-service-account=pubsub-invoker@lakehouse-prod-7f3a.iam.gserviceaccount.com --ack-deadline=60 --dead-letter-topic=maintenance-alerts-dlq --max-delivery-attempts=5 --min-retry-delay=10s --max-retry-delay=600s`,
        },
      ],
      output: `The Azure Function runs only when Event Grid reports a new blob; it filters for Planon CSVs, gets a token with its **managed identity** (no personal access token), and starts the Databricks job. The \`idempotency_token\` set to the event ID means if Event Grid delivers the same event twice (at-least-once), Databricks starts **only one** run.

The GCP commands create an alerts topic, a dead-letter topic, and a **push** subscription that calls a private Cloud Run service with an authenticated identity, retries with backoff, and after 5 failed attempts moves the message to the DLQ instead of retrying forever.`,
      questions: [
        { q: 'Event Grid vs Event Hubs vs Service Bus?', a: 'Event Grid routes discrete notifications (e.g. blob created) to subscribers with filtering. Event Hubs is a high-throughput stream with partitions, retention and replay (telemetry). Service Bus is an enterprise message broker with queues/topics, sessions, transactions and DLQ for commands and business workflows.' },
        { q: 'How do you handle duplicate events?', a: 'Assume at-least-once delivery and make consumers idempotent: dedupe on a unique event ID, use upserts/MERGE, idempotency tokens on APIs, and keep processing side-effect free until committed.' },
        { q: 'What is a dead-letter queue?', a: 'A place where messages go after exceeding retry attempts or failing validation, so they don\'t block the pipeline. You alert on DLQ depth, inspect, fix and replay.' },
        { q: 'When would you use orchestration instead of pure events?', a: 'For multi-step business processes that need ordering, compensation and visibility (ingest → validate → model → publish), use a workflow engine like Databricks Lakeflow Jobs, Durable Functions, Cloud Workflows or Step Functions.' },
      ],
      spoken: `"In event-driven design, producers publish events and consumers subscribe, so they're decoupled. I separate three tools: an event router like Event Grid or Eventarc for 'a file landed', a stream like Event Hubs, Pub/Sub or Kafka for telemetry with replay, and a queue like Service Bus for commands such as 'create a work order in Planon'. Serverless consumers scale with events and cost nothing idle. Delivery is at-least-once, so consumers are idempotent, failures go to a dead-letter queue, and I use orchestration like Lakeflow Jobs where a process needs clear steps."`,
      mistakes: [
        'Using Event Grid for high-volume telemetry or Event Hubs for business commands that need per-message retries and DLQ.',
        'Non-idempotent consumers that create duplicate work orders when an event is redelivered.',
        'No dead-letter queue, so one poison message blocks or loops forever.',
        'Follow-up trap: "Do events guarantee order?" Only within a partition/ordering key; design so ordering per device is enough, and handle late events with timestamps and watermarks.',
      ],
      takeaway: 'Router for notifications, stream for telemetry, queue for commands; serverless consumers that are idempotent with DLQs.',
    },
    {
      id: 'observability-cloud',
      title: 'Observability on Cloud: Logs, Metrics, Traces and Data Health',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Collect logs, metrics and traces (ideally via OpenTelemetry) into Azure Monitor, Cloud Logging/Monitoring or CloudWatch — and also monitor data freshness and silent sensors.',
      what: `**Observability** = being able to understand what the system is doing from the outside, using three signals:
- **Logs** — text/JSON records of events ("job failed: schema mismatch").
- **Metrics** — numbers over time (requests/s, error rate, CPU, consumer lag, rows ingested per minute).
- **Traces** — the path of one request across services (API → database → cache), with timings.

Cloud services:
- **Azure**: **Azure Monitor** (platform), **Log Analytics workspace** (logs, queried with KQL), **Application Insights** (app performance + traces), **diagnostic settings** to send resource logs to Log Analytics.
- **GCP**: **Cloud Logging** (logs, Log Analytics with SQL), **Cloud Monitoring** (metrics, dashboards, uptime checks, alerting), **Cloud Trace**.
- **AWS**: **CloudWatch** (logs, metrics, alarms), **X-Ray** / CloudWatch Application Signals for traces.

**OpenTelemetry (OTel)** = an open standard and SDKs for producing logs/metrics/traces once and sending them to **any** backend (Azure Monitor, Google Cloud, AWS, Grafana, Datadog). Great for multi-cloud.

#### Deeper version
For a data + IoT platform, infrastructure monitoring is not enough. Add **data observability**:
- **Freshness** — when did each site/building last send data? Alert if a building is silent for > 15 min (gateway down, VPN down, BMS export broken).
- **Volume** — rows per site per hour vs normal; a sudden drop means lost sensors.
- **Quality** — nulls, out-of-range values (temperature 900 °C), stuck sensors (same value for 6 hours), schema changes. Lakeflow Declarative Pipelines **expectations** and Databricks **Lakehouse Monitoring / data quality monitoring** help.
- **Pipeline health** — job failures, duration, streaming lag, DLQ size.

Good practice:
- **SLIs/SLOs**: e.g. "99% of readings available in silver within 10 minutes"; alert on SLO burn, not every blip.
- **Structured logs** (JSON with \`site_id\`, \`job_id\`, \`correlation_id\`); avoid logging personal data.
- **Central workspace** per environment (landing zone "management" subscription/project), with retention tiers (Basic/Auxiliary logs on Azure are cheaper for verbose logs).
- **Alert routing**: action groups → Teams / PagerDuty / ServiceNow; include runbook links.
- **Cost**: log ingestion is often a top-5 cost line — sample traces, drop debug logs, set retention.
- **Audit logs**: Entra sign-in logs, Azure Activity Log, GCP Cloud Audit Logs, AWS CloudTrail → security team / SIEM (Microsoft Sentinel, Google Security Operations).`,
      why: `With hundreds of buildings, something is always broken somewhere: a gateway offline, a BMS export changed format, a job slowed down. Without observability, users discover problems in dashboards days later ("why is Bengaluru showing zero energy?"). The JD mentions monitoring and reliability explicitly.`,
      analogy: `A hospital patient monitor. **Metrics** are the heart-rate and blood-pressure numbers on screen, **logs** are the nurse's notes, **traces** are the record of which departments the patient visited and how long each took. **Data observability** is checking that each sensor clipped to the patient is still attached — a flat line might be a disconnected sensor, not a problem with the heart.`,
      code: [
        {
          title: 'KQL (Log Analytics / ADX): buildings that went silent',
          lang: 'text',
          code: `// Last reading per building; alert if older than 15 minutes
Readings
| where ts > ago(1d)
| summarize last_seen = max(ts), readings_24h = count() by site_id, building_id
| extend minutes_silent = datetime_diff('minute', now(), last_seen)
| where minutes_silent > 15
| order by minutes_silent desc`,
        },
        {
          title: 'Instrument an API with OpenTelemetry → Azure Monitor (Python)',
          lang: 'python',
          code: `# pip install azure-monitor-opentelemetry fastapi uvicorn
# APPLICATIONINSIGHTS_CONNECTION_STRING is set from Key Vault / app settings (it's not a credential
# for data, but keep it out of code anyway).
from azure.monitor.opentelemetry import configure_azure_monitor
configure_azure_monitor()          # traces, metrics, logs exported via OpenTelemetry

import logging
from fastapi import FastAPI
from opentelemetry import trace

app = FastAPI()
tracer = trace.get_tracer(__name__)
log = logging.getLogger("building-api")

@app.get("/buildings/{building_id}/energy")
def energy(building_id: str):
    with tracer.start_as_current_span("query-gold-energy") as span:
        span.set_attribute("building_id", building_id)
        # ... query Databricks SQL warehouse here ...
        log.info("energy served", extra={"building_id": building_id})
        return {"building_id": building_id, "kwh_today": 812.4}`,
        },
        {
          title: 'Send a resource\'s logs to the central workspace (Azure)',
          lang: 'bash',
          code: `az monitor diagnostic-settings create --name to-central-law --resource "$(az eventhubs namespace show -g rg-iot-prod -n evhns-iot-prod --query id -o tsv)" --workspace "/subscriptions/<mgmt-sub>/resourceGroups/rg-monitoring/providers/Microsoft.OperationalInsights/workspaces/law-platform-prod" --logs '[{"categoryGroup":"allLogs","enabled":true}]' --metrics '[{"category":"AllMetrics","enabled":true}]'`,
        },
      ],
      output: `The KQL query lists every building whose newest reading is older than 15 minutes — the single most useful alert for an IoT platform, because it catches gateway, network and source-system problems in one rule.

The Python API exports traces, metrics and logs through **OpenTelemetry**; each request becomes a trace with a custom span \`query-gold-energy\` tagged with \`building_id\`, so you can see slow buildings in Application Insights. Switching to Google Cloud would mean changing the exporter, not the instrumentation.

The diagnostic setting streams Event Hubs logs and metrics to the **central Log Analytics workspace** — in a landing zone this is usually enforced automatically with a DeployIfNotExists policy.`,
      questions: [
        { q: 'What are the three pillars of observability?', a: 'Logs (discrete events), metrics (numeric time series) and traces (the path and timing of a request through services). For data platforms, add data-quality and freshness signals.' },
        { q: 'Why OpenTelemetry?', a: 'Vendor-neutral instrumentation: instrument once, export to Azure Monitor, Google Cloud, AWS or any backend. Useful in multi-cloud and avoids lock-in to one agent/SDK.' },
        { q: 'How would you detect that a building stopped sending data?', a: 'Track last_seen per site/building/device in the stream or silver table, and alert when it exceeds a threshold (e.g. 15 min) — plus volume anomaly checks vs the usual rows per hour.' },
        { q: 'How do you control monitoring cost?', a: 'Collect only useful logs, use cheaper log tiers for verbose data, sample traces, set retention per table, avoid duplicate collection, and review the top ingesting sources monthly.' },
      ],
      spoken: `"I instrument services with OpenTelemetry and send logs, metrics and traces to the cloud's backend — Azure Monitor and Application Insights, Cloud Logging and Monitoring, or CloudWatch — with a central workspace per environment and diagnostic settings enforced by policy. For a building platform I add data observability: freshness per building, volumes versus normal, quality checks for out-of-range or stuck sensors, and pipeline lag. Alerts follow SLOs like 'readings in silver within ten minutes', go to Teams or the on-call tool with a runbook, and I watch log ingestion cost."`,
      mistakes: [
        'Only monitoring CPU/memory — the pipeline can be "green" while half the buildings send nothing.',
        'Alerting on every error instead of on SLOs and symptoms → alert fatigue and ignored pages.',
        'Logging full payloads with personal data (badge IDs, names) into logs that have broad access and long retention.',
        'Follow-up trap: "Who watches the watcher?" Use heartbeat/uptime checks and alert on missing telemetry (absence alerts), so a broken pipeline doesn\'t look like "no errors".',
      ],
      takeaway: 'Logs, metrics and traces via OpenTelemetry into a central workspace — plus freshness, volume and quality checks for every building.',
    },
    {
      id: 'finops-cost-management',
      title: 'Cost Management and FinOps on Cloud',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Make cost visible (tags, budgets, showback), optimise (right-size, autoscale, commitments, storage tiers, auto-terminate), and make teams accountable — continuously.',
      what: `**FinOps** = "financial operations": engineering, finance and business working together so cloud spend creates value. Three phases (FinOps Foundation): **Inform → Optimise → Operate**.

**Inform** (see the cost):
- **Tags/labels** on everything (\`costcenter\`, \`owner\`, \`env\`, \`product\`).
- Cost tools: **Azure Cost Management + Billing**, **GCP Billing reports + BigQuery billing export**, **AWS Cost Explorer + CUR (Cost and Usage Report)**. **FOCUS** is a new open standard format for billing data across clouds.
- **Budgets and alerts** per subscription/project/team (alert at 50/80/100%).
- **Showback / chargeback** — show (or charge) each team/business unit its cost.

**Optimise** (spend less for the same value):
- **Right-size** (smaller VMs/clusters), **autoscale**, **scale to zero**, **shut down dev at night**.
- **Commitments**: Azure Reservations / Savings Plans, GCP Committed Use Discounts (CUDs) and automatic Sustained Use Discounts, AWS Savings Plans/Reserved Instances — 20–60%+ off for 1–3 year commitments on steady usage.
- **Spot / preemptible VMs** for fault-tolerant batch (Databricks workers can use spot).
- **Storage**: lifecycle tiers, delete unused snapshots/disks, compact small files.
- **Data**: partition/cluster to scan less (BigQuery bytes), pre-aggregate, avoid unnecessary cross-region egress.

**Operate**: monthly reviews, unit metrics, anomaly alerts, policies (allowed SKUs, mandatory auto-termination).

#### Deeper version
- **Unit economics**: track **cost per building per month** or **cost per million readings** — this tells the business whether growth is healthy, not just "total cost went up".
- **Databricks cost levers**: job clusters (not all-purpose) for scheduled work; **auto-termination** on interactive clusters (e.g. 30 min); **cluster policies** to cap size and force tags; serverless for spiky SQL/jobs; Photon where it pays off; right-size streaming triggers (a 24/7 stream that could be a 15-minute \`availableNow\` batch is a big saving); **system tables** (\`system.billing.usage\`) to analyse DBU spend by tag/job.
- **Network egress**: data leaving a region/cloud costs money — keep compute next to storage; beware of multi-cloud designs that copy large datasets between clouds.
- **Hidden costs**: log ingestion, private endpoints and firewalls (hourly), NAT gateway data processing, idle IPs, premium disks on stopped VMs, BigQuery on-demand scans by dashboards.
- **Anomaly detection**: Azure cost anomaly alerts, GCP budget alerts to Pub/Sub for automation, AWS Cost Anomaly Detection.`,
      why: `Cloud bills grow quietly: a forgotten cluster, a dashboard scanning terabytes every 5 minutes, logs at debug level. The JD mentions cost; a platform serving hundreds of buildings must prove it costs less than the energy it helps save.`,
      analogy: `A household electricity bill — fittingly. **Inform** = a smart meter per room so you see that the old fridge uses 30%. **Optimise** = LED bulbs (right-size), switching off lights in empty rooms (auto-terminate), a cheaper night tariff (spot / commitments). **Operate** = the family checks the bill every month and agrees who pays for the gaming PC.`,
      code: [
        {
          title: 'Databricks: who is spending DBUs? (system tables)',
          lang: 'sql',
          code: `-- Requires Unity Catalog system tables enabled
SELECT
  usage_date,
  custom_tags['costcenter']      AS costcenter,
  usage_metadata.job_id          AS job_id,
  sku_name,
  SUM(usage_quantity)            AS dbus
FROM system.billing.usage
WHERE usage_date >= current_date() - INTERVAL 30 DAYS
GROUP BY ALL
ORDER BY dbus DESC
LIMIT 20;`,
        },
        {
          title: 'Budgets with alerts (Azure + GCP)',
          lang: 'bash',
          code: `# Azure: monthly budget on the lakehouse resource group
az consumption budget create --budget-name lakehouse-prod-monthly --amount 15000 --category cost --time-grain monthly --start-date 2026-12-01 --end-date 2027-12-31 --resource-group rg-lakehouse-prod

# GCP: budget on one project with 50/90/100% thresholds
gcloud billing budgets create --billing-account=000000-AAAAAA-BBBBBB --display-name="lakehouse-prod" --budget-amount=15000EUR --filter-projects=projects/lakehouse-prod-7f3a --threshold-rule=percent=0.5 --threshold-rule=percent=0.9 --threshold-rule=percent=1.0`,
        },
        {
          title: 'Unit cost and the streaming-vs-batch decision (run it)',
          lang: 'python',
          code: `monthly_cost = 42_000          # whole platform, currency units
buildings = 350
readings_per_month = 350 * 400 * 60 * 24 * 30
print(f"Cost per building/month : {monthly_cost / buildings:,.0f}")
print(f"Cost per million readings: {monthly_cost / (readings_per_month / 1e6):,.2f}")

# A small always-on streaming cluster vs a triggered job every 15 minutes
cluster_cost_per_hour = 6.0
always_on = cluster_cost_per_hour * 24 * 30
run_minutes, runs_per_day = 4, 96            # 4-minute availableNow run, 96 times a day
triggered = cluster_cost_per_hour * (run_minutes / 60) * runs_per_day * 30
print(f"24/7 stream: {always_on:,.0f}/month  vs  15-min batch: {triggered:,.0f}/month")`,
        },
      ],
      output: `The SQL ranks the top DBU consumers in the last 30 days by cost centre and job — usually a handful of jobs or forgotten clusters make up most of the spend.

The budgets alert at thresholds before the money is gone (budgets **alert**; they don't stop spending unless you automate actions).

The Python prints roughly: cost per building/month **120**, cost per million readings **~2.08**, and **24/7 stream: 4,320/month vs 15-min batch: 1,152/month**. If dashboards only need 15-minute freshness, a triggered \`availableNow\` job is ~4× cheaper — a classic FinOps question to ask the business: "How fresh does this really need to be?"`,
      questions: [
        { q: 'What is FinOps?', a: 'A practice where engineering, finance and business share responsibility for cloud spend: make costs visible (inform), reduce waste and get better rates (optimise), and run regular governance with accountability (operate).' },
        { q: 'Name quick wins to reduce a Databricks bill.', a: 'Auto-termination on all-purpose clusters, job clusters or serverless for scheduled work, cluster policies limiting size, spot workers for batch, right-size streaming (triggered vs continuous), OPTIMIZE/compaction to cut scan time, and tag-based reporting via system tables.' },
        { q: 'When do commitments (reservations/CUDs/savings plans) make sense?', a: 'For steady baseline usage you are confident will last 1–3 years (e.g. always-on AKS nodes, SQL databases). Don\'t commit for spiky or experimental workloads.' },
        { q: 'What is a good unit metric for a smart-building platform?', a: 'Cost per building per month, or cost per million readings ingested — tracked alongside value metrics like kWh saved.' },
      ],
      spoken: `"I approach cost with FinOps: inform, optimise, operate. First visibility — mandatory tags, budgets with alerts per subscription or project, showback per team, and Databricks system tables for DBU spend. Then optimisation — right-sizing, autoscaling and scale-to-zero, auto-termination and cluster policies in Databricks, spot for batch, lifecycle tiers on storage, and commitments only for the steady baseline. I also ask how fresh data really needs to be, because a 15-minute batch can be much cheaper than a 24/7 stream. And I track unit cost, like cost per building per month."`,
      mistakes: [
        'All-purpose Databricks clusters with no auto-termination running all weekend.',
        'Buying 3-year reservations for a platform still in pilot.',
        'Dashboards on BigQuery on-demand or Databricks SQL refreshing every minute against unaggregated tables.',
        'Follow-up trap: "Does a budget stop spending?" No — budgets alert. To enforce, automate actions (e.g. disable billing on a sandbox project via Pub/Sub function, or scale down) — and be careful doing that in production.',
      ],
      takeaway: 'Visibility first (tags, budgets, unit cost), then right-size, auto-terminate, tier storage and commit only on steady load — every month.',
    },
    {
      id: 'data-residency-gdpr-cloud',
      title: 'Data Residency, GDPR and Privacy on Cloud',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Keep personal data in allowed regions, minimise and pseudonymise it, control and log access, honour retention and deletion — the cloud gives tools, you own compliance.',
      what: `- **Data residency** = data is stored (and processed) in a specific geography, e.g. "EU data stays in EU regions".
- **GDPR (General Data Protection Regulation)** = EU law for **personal data** — any information about an identifiable person (name, email, employee ID, badge swipes, sometimes even a desk-booking record or Wi-Fi device ID tied to a person). India has its own law too: the **DPDP Act 2023** (Digital Personal Data Protection).

Is building data personal? **Mostly no** — temperature, energy, CO₂ are about the building. But **occupancy** can become personal: badge access logs, desk bookings, Wi-Fi connections, camera-based people counting at small rooms (a 1-person office's "occupied" flag = that person's presence). Treat these carefully.

Key GDPR ideas an engineer must apply:
- **Lawful basis & purpose limitation** — collect only for a defined purpose (space utilisation), not "just in case".
- **Data minimisation** — aggregate occupancy (count per floor per 15 min) instead of individual tracking.
- **Pseudonymisation / anonymisation** — replace IDs with tokens (salted hash, kept separately); aggregate so individuals can't be singled out.
- **Storage limitation** — retention periods and automatic deletion.
- **Rights** — access, erasure ("right to be forgotten") → you must be able to find and delete a person's data, including in Delta history.
- **Security** (Art. 32) — encryption, access control, logging.
- **DPIA** (Data Protection Impact Assessment) for high-risk processing; involve the **DPO** (Data Protection Officer).
- **International transfers** — moving EU personal data outside the EU (including support access from other countries) needs a legal mechanism (e.g. EU–US Data Privacy Framework, Standard Contractual Clauses).

#### Deeper version
Cloud tools:
- **Region restriction policies** (Azure Policy allowed locations, GCP \`gcp.resourceLocations\`, AWS SCPs) — and check **where each service processes data** (some global services, AI services or support tooling may process outside the region). Microsoft's **EU Data Boundary**, Google's **Assured Workloads / sovereign cloud** offerings, and AWS's **European Sovereign Cloud** (announced for launch in 2025) address stricter sovereignty needs — check current status.
- **Classification & governance**: Microsoft Purview, Google Dataplex / Sensitive Data Protection (DLP), Amazon Macie; **Unity Catalog tags** on PII columns + **column masks and row filters**; attribute-based access control (ABAC) policies in Unity Catalog (newer feature — check availability).
- **Deletion in Delta**: \`DELETE\` removes rows logically; old files stay until \`VACUUM\` (retention default 7 days). For erasure requests: delete → wait/ensure VACUUM runs → also handle clones, exports, backups. **Deletion vectors** speed up deletes. Consider keeping PII in a separate small table (join by token) so erasure is easy.
- **Audit**: who queried PII — Unity Catalog audit logs (\`system.access.audit\`), cloud audit logs.
- **Multi-country platform**: India sites' data might be allowed in EU regions or might need local storage depending on policy/contract — design per-region catalogs/storage if needed (data stays in region; only aggregates are centralised).`,
      why: `Smart-building platforms touch occupancy and workplace data, which can identify employees. A privacy failure means legal fines (up to 4% of global turnover under GDPR), works-council problems and loss of trust. Interviewers want to hear "privacy by design", not "we'll anonymise later".`,
      analogy: `A hotel. Knowing "floor 3 is 80% occupied" is fine. Knowing "Mr Sharma entered room 312 at 23:40" is personal. A good hotel only records what it needs, keeps the guest register locked, deletes it after the legal period, and when a guest asks "what do you know about me?", can actually answer.`,
      code: [
        {
          title: 'Pseudonymise badge events and aggregate occupancy (run it)',
          lang: 'python',
          code: `import hashlib, hmac
from collections import Counter

SECRET_SALT = b"load-me-from-key-vault"   # kept in a vault, never with the data

def pseudonymise(badge_id: str) -> str:
    return hmac.new(SECRET_SALT, badge_id.encode(), hashlib.sha256).hexdigest()[:16]

events = [
    {"badge": "E10234", "floor": "B1-F3", "ts": "2026-12-16T09:05"},
    {"badge": "E10871", "floor": "B1-F3", "ts": "2026-12-16T09:07"},
    {"badge": "E10234", "floor": "B1-F3", "ts": "2026-12-16T09:12"},
    {"badge": "E20001", "floor": "B1-F5", "ts": "2026-12-16T09:14"},
]

# Silver (restricted): pseudonymised, needed for de-duplicating people per slot
silver = [{**e, "badge": pseudonymise(e["badge"])} for e in events]
print(silver[0])

# Gold (wide access): unique people per floor per 15-minute slot, small counts suppressed
def slot(ts):  # "2026-12-16T09:05" -> "09:00"
    hh, mm = ts[11:13], int(ts[14:16]) // 15 * 15
    return f"{hh}:{mm:02d}"

unique = {(e["floor"], slot(e["ts"]), e["badge"]) for e in silver}
counts = Counter((f, s) for f, s, _ in unique)
K = 3  # k-anonymity style threshold
for (floor, s), n in sorted(counts.items()):
    print(floor, s, n if n >= K else "<3")`,
        },
        {
          title: 'Unity Catalog: tag PII, mask a column, honour an erasure request',
          lang: 'sql',
          code: `ALTER TABLE prod_workplace.silver.badge_events
  ALTER COLUMN badge_token SET TAGS ('pii' = 'pseudonymised');

-- Only the privacy-approved group sees the token; others see NULL
CREATE OR REPLACE FUNCTION prod_workplace.security.mask_token(t STRING)
  RETURNS STRING
  RETURN CASE WHEN is_account_group_member('workplace-privacy-approved') THEN t ELSE NULL END;
ALTER TABLE prod_workplace.silver.badge_events
  ALTER COLUMN badge_token SET MASK prod_workplace.security.mask_token;

-- Right to erasure: delete, then make sure old files are physically removed after retention
DELETE FROM prod_workplace.silver.badge_events WHERE badge_token = '3f9a1c0b7d2e4a61';
VACUUM prod_workplace.silver.badge_events;  -- removes unreferenced files older than the retention (default 7 days)`,
        },
      ],
      output: `The Python replaces badge IDs with an **HMAC token** (a keyed hash — without the key you can't reverse or recompute it), then builds a gold table of **unique people per floor per 15 minutes**, showing \`<3\` for very small counts so a single person can't be identified:

A raw count such as \`B1-F3 09:00 2\` would become \`<3\`; the output is \`B1-F3 09:00 <3\` and \`B1-F5 09:00 <3\` for this tiny sample — with real data most floors show real counts.

The SQL tags the PII column, applies a **column mask** so only an approved group sees tokens, and shows the erasure flow: \`DELETE\` + \`VACUUM\` (time travel keeps old files until vacuumed, so a delete alone is not erasure).`,
      questions: [
        { q: 'Is sensor data personal data under GDPR?', a: 'Environmental and energy data usually isn\'t. Occupancy can be if it can be linked to a person — badge logs, desk bookings, Wi-Fi device IDs, or presence in single-person rooms. Then GDPR applies: purpose, minimisation, security, retention, rights.' },
        { q: 'How do you enforce EU data residency on cloud?', a: 'Allowed-location policies at the management group/folder/OU, EU regions for storage, compute and backups, checking where each service processes data (including support and AI services), private connectivity, and governance tooling to find PII copies.' },
        { q: 'How do you delete a person\'s data from a Delta lake?', a: 'DELETE the rows (deletion vectors make it cheap), then VACUUM after the retention window so old files are physically removed; also cover clones, exports, backups and downstream tables. Keeping PII in a separate tokenised table simplifies this.' },
        { q: 'Pseudonymisation vs anonymisation?', a: 'Pseudonymised data can be re-identified with extra information (the key/lookup), so it is still personal data under GDPR. Anonymised data can\'t reasonably be linked to a person and is out of GDPR scope — aggregation with small-count suppression is a common technique.' },
      ],
      spoken: `"Most building data — energy, temperature, CO2 — isn't personal, but occupancy can be: badge logs, desk bookings or presence in single offices. So I design for privacy from the start: collect only for a defined purpose, aggregate to counts per floor and time slot, pseudonymise IDs with a keyed hash whose key sits in Key Vault, and suppress small counts. Residency is enforced with allowed-region policies. In Unity Catalog I tag PII columns, apply masks and row filters, audit access, and for erasure I run DELETE plus VACUUM and cover clones and backups. I involve the DPO for a DPIA."`,
      mistakes: [
        'Assuming hashing an ID makes data anonymous — unsalted hashes of badge numbers can be reversed by brute force, and pseudonymised data is still personal.',
        'Thinking DELETE on a Delta table erases the data — time travel files remain until VACUUM.',
        'Restricting regions for storage but letting logs, backups or AI services process data elsewhere.',
        'Follow-up trap: "Can engineers in Bengaluru work on EU personal data?" Possibly, but remote access from outside the EU can count as a transfer — it needs a legal basis, access controls and logging. Ask the privacy team; prefer working on pseudonymised/aggregated data.',
      ],
      takeaway: 'Minimise and aggregate occupancy data, pseudonymise with a vault-held key, enforce regions by policy, and make erasure real (DELETE + VACUUM).',
    },
    {
      id: 'multi-cloud-strategy',
      title: 'Multi-Cloud and Hybrid Strategy',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Use more than one cloud for a reason (best service, existing estate, regulation), standardise on portable layers (Databricks, Kubernetes, Terraform, OpenTelemetry), and avoid moving big data between clouds.',
      what: `- **Multi-cloud** = using two or more public clouds (e.g. GCP and Azure). Many large companies end up there through acquisitions, different teams' choices, or using each cloud's strengths (e.g. Microsoft 365 + Entra ID + Power BI on Azure, BigQuery/Looker on GCP).
- **Hybrid cloud** = cloud + on-premises/edge (data centres, buildings, stores) working together.

Good reasons for multi-cloud:
- Best-of-breed services per workload.
- Existing contracts, skills and data gravity in each cloud.
- Regulation/sovereignty or customer requirements.

Bad reasons:
- "To avoid lock-in" without a concrete plan — you pay the cost of the lowest common denominator and double the skills, tools and security effort.
- "Active-active across clouds for reliability" — enormously complex; multi-region within one cloud is usually enough.

**Portable layers** that make multi-cloud manageable:
- **Databricks + Delta Lake + Unity Catalog** (runs on all three).
- **Kubernetes** and containers.
- **Terraform** for infrastructure.
- **OpenTelemetry** for observability.
- **Kafka / Confluent** for streaming (or a cloud-native stream per cloud with a common schema).
- **Central identity** (one IdP — e.g. Entra ID — federated into GCP and AWS).

#### Deeper version
- **Data gravity & egress**: moving data between clouds is slow and costs per GB. Design so **each cloud processes data where it lands** and only **shares results** (gold tables, aggregates).
- **Delta Sharing** (open protocol) lets a Databricks workspace on Azure share tables with consumers on GCP (or Power BI, pandas, Spark) without copying everything manually; Unity Catalog can share across clouds/regions.
- **Identity federation**: Entra ID as the IdP for Google Cloud (Cloud Identity SAML/SCIM provisioning) and AWS IAM Identity Center; workload identity federation between clouds for service-to-service access.
- **Network**: cross-cloud private connectivity via Interconnect ↔ ExpressRoute partners (Megaport/Equinix), **Cross-Cloud Interconnect** (GCP), or VPN between clouds. Keep it for control-plane and moderate data, not bulk lake copies.
- **Governance**: one tagging standard, one policy set expressed per cloud (Azure Policy, Org Policy, SCPs), one security monitoring (SIEM).
- **Hybrid tools**: **Azure Arc** (manage on-prem servers/Kubernetes as Azure resources; runs Azure IoT Operations at the edge), **Google Distributed Cloud** / GKE Enterprise (formerly Anthos), **AWS Outposts / EKS Anywhere**.`,
      why: `Many enterprise teams use both GCP and Azure. A system engineer must design data flows that cross clouds without exploding cost and complexity, and explain when multi-cloud is a benefit and when it's a burden.`,
      analogy: `Shopping at two supermarkets. One has the best vegetables, the other the best bakery — fine, buy each there. But driving every item back and forth between them (moving data between clouds) wastes fuel and time. Cook where the ingredients are, and only carry the finished dish.`,
      code: [
        {
          title: 'A sensible multi-cloud data flow (text diagram)',
          lang: 'text',
          code: `  AZURE (Microsoft-centric estate)                    GOOGLE CLOUD (analytics/marketing estate)
 ┌──────────────────────────────────────┐           ┌──────────────────────────────────────┐
 │ IoT Hub / Event Hubs ← buildings EU   │           │ Pub/Sub ← other source systems        │
 │ Azure Databricks (UC metastore WEU)   │ Delta     │ Databricks on GCP (UC metastore EUW1) │
 │ bronze → silver → gold (ADLS Gen2)    │ Sharing   │ or BigQuery reads shared gold tables  │
 │ Power BI on gold                      │ ───────►  │ Looker on BigQuery                    │
 └──────────────────────────────────────┘ (gold only)└──────────────────────────────────────┘
 Shared: Entra ID as IdP (SAML/SCIM to Cloud Identity) · Terraform · OpenTelemetry · one tag standard
 Rule:   process where data lands; share small, curated gold data; never sync raw bronze across clouds`,
        },
        {
          title: 'Share a gold table across clouds with Delta Sharing (Databricks SQL)',
          lang: 'sql',
          code: `-- On the provider (Azure Databricks)
CREATE SHARE IF NOT EXISTS energy_kpis COMMENT 'Curated building energy KPIs';
ALTER SHARE energy_kpis ADD TABLE prod_energy.gold.daily_site_energy;
-- The recipient is identified by its Unity Catalog metastore sharing identifier (Databricks-to-Databricks)
CREATE RECIPIENT IF NOT EXISTS gcp_analytics USING ID 'gcp:europe-west1:<metastore-uuid>';
GRANT SELECT ON SHARE energy_kpis TO RECIPIENT gcp_analytics;

-- On the recipient (Databricks on GCP): mount the share as a catalog
-- CREATE CATALOG energy_from_azure USING SHARE <provider_name>.energy_kpis;`,
        },
      ],
      output: `The diagram shows the key rule: **process where data lands, share curated gold data, never sync raw bronze between clouds**. Identity, IaC, observability and tags are standardised across both.

The SQL creates a **share** containing one gold table and grants it to a recipient metastore on GCP. The recipient sees it as a read-only catalog and queries it live; only the data actually read crosses clouds — no nightly copy jobs to maintain.`,
      questions: [
        { q: 'Why might a company use both Azure and GCP?', a: 'Different strengths and existing estates: Microsoft 365, Entra ID and Power BI on Azure; BigQuery, Looker or specific AI services on GCP; acquisitions; team skills and contracts. The key is having a reason per workload.' },
        { q: 'How do you avoid high costs in multi-cloud data platforms?', a: 'Keep compute next to data, process in the cloud where data lands, share only curated results (Delta Sharing, aggregates), avoid bulk cross-cloud copies, and use committed/partner interconnects only where needed.' },
        { q: 'What makes a platform portable across clouds?', a: 'Open formats (Delta/Parquet), Databricks/Spark, containers and Kubernetes, Terraform, OpenTelemetry, Kafka-compatible streaming, and a single IdP federated everywhere.' },
        { q: 'What is Azure Arc used for in IoT?', a: 'It projects on-prem/edge servers and Kubernetes clusters into Azure for central management, policy and monitoring; Azure IoT Operations runs on Arc-enabled Kubernetes at sites.' },
      ],
      spoken: `"Multi-cloud should have a reason per workload — for example Entra ID and Power BI on Azure, BigQuery or Looker on GCP. I standardise on portable layers: Databricks with Delta and Unity Catalog, containers, Terraform, OpenTelemetry and one identity provider federated into each cloud. The most important rule is data gravity: process data in the cloud where it lands and share only curated gold data, for example with Delta Sharing, because cross-cloud egress is slow and expensive. I wouldn't do active-active across clouds for reliability; multi-region inside one cloud is usually enough."`,
      mistakes: [
        'Copying entire raw lakes between clouds nightly "so both sides have everything".',
        'Choosing lowest-common-denominator services everywhere to stay "portable", losing the benefits of managed services.',
        'Separate identity providers per cloud — offboarding a leaver in one but not the other.',
        'Follow-up trap: "Isn\'t Databricks itself lock-in?" Less than most: data stays in open Delta/Parquet in your storage, readable by other engines; the lock-in is mostly in jobs/workflows and governance config, which you keep in code.',
      ],
      takeaway: 'Multi-cloud needs a per-workload reason, portable layers, one identity — and you process where data lands, sharing only curated results.',
    },
    // __BATCH6__
  ],
  rapidFire: [
    // __RAPID__
  ],
};
