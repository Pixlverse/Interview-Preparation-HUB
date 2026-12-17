// IKEA interview prep (System Engineer: Cloud, Data & IoT, JD 363793) — the short, 2-day version.
// Shown at /ikea. Each tab is a list of { id, q, a } cards; `a` uses the RichText mini-markdown.
// [square brackets] = fill in your own real detail. Never say a number you can't back up.

export const IKEA_PREP = {
  title: 'IKEA Interview Prep',
  role: 'System Engineer (Cloud, Data & IoT) · Ingka Group · Bengaluru',
  intro: `The short, 2-day version. Start with your **Self intro**, then **Behavioural & values** (that is where most of the interview will be), then **My story vs the JD**, **Learning with AI**, the **Tech basics** you must be able to explain in plain words, and a few **IKEA facts**.

Tick each card as "Practised" after you have said the answer **out loud** once. Bigger, deeper stacks for every technology are in the sidebar under "IKEA · Cloud, Data & IoT" for later.`,
  tabs: [
    {
      id: 'intro',
      label: 'Self intro',
      icon: '👋',
      lead: `Your opening answer sets the tone for the whole interview. Learn the **60-second version** by heart, keep the **90-second version** ready if they say "tell me more", and be ready for the follow-ups below. Check every date and name against your resume.`,
      cards: [
        {
          id: 'intro-60',
          q: 'Tell me about yourself (60 seconds)',
          a: `"Hi, I'm Adarsh. I'm a back-end-focused full-stack engineer with about three and a half years of experience.

Right now I'm at **Zysk Technologies**, working as a subject-matter expert for their client **HackerRank**. For the last month I've been designing back-end engineering assessments that frontier AI models can't solve in one attempt: problems like rate limiting, write batching, live table migration and shard rebalancing. I build simulators of production systems to score candidates' code, and an evaluation pipeline that tests every question against leading AI models before it's approved.

Before that, I spent over three years at **Haspaces**, where I built two products end to end: **SkillKeepr**, a multi-tenant hiring platform on AWS Lambda, and **OCTAGNT**, an AI voice interview agent on ECS with Twilio, speech-to-text and Claude. I've also worked on a Python FastAPI product for CNC machining estimates.

What ties it together is building reliable back-end systems on the cloud, and learning new technology quickly, often with AI. That's why this role excites me: it takes those skills into data platforms and IoT for real buildings, with a clear sustainability purpose."`,
        },
        {
          id: 'intro-90',
          q: 'Tell me about yourself (longer, about 90 seconds)',
          a: `"I'm Adarsh, a back-end-focused full-stack engineer with about three and a half years of experience across Node.js, TypeScript, Python, React and AWS.

**Currently**, I'm at Zysk Technologies as a subject-matter expert for HackerRank. My job is to design 'build from scratch' back-end engineering assessments that are realistic, fair to a skilled engineer, and **hard for AI to solve in one go**: things like rate limiting, write batching, live table migrations, shard rebalancing and adaptive video quality. To score them properly, I build **deterministic, seeded simulators** of production systems, like database fleets, video players and warehouse integrations, with hidden conditions per run, so candidates are judged on real trade-offs, not on memorised answers. Every question goes through an **evaluation pipeline** I built that runs it against leading AI models, and it's approved only if AI scores below 'Good' while a strong engineer can still reach it. I also run several AI agent sessions in parallel as an ideation team, and write the design documents and interviewer guides reviewers use. [Only if allowed: some of this work is being considered by large enterprise clients.]

**Before that**, at Haspaces, I built SkillKeepr, a multi-tenant hiring platform with Stripe subscriptions, RBAC and Jitsi live interviews on AWS Lambda, and OCTAGNT, an AI voice interview agent. I also worked with Vinayak, who referred me, on a Python FastAPI product for CNC machining quotes.

So I bring strong back-end and cloud fundamentals, hands-on AI experience, and a habit of learning new domains fast. This role is the next step I want: data platforms, IoT and cloud, applied to a purpose I care about."`,
        },
        {
          id: 'zysk-explain',
          q: 'What exactly do you do at Zysk / HackerRank? (follow-up)',
          a: `**One-line:** "I design and validate AI-resistant back-end engineering assessments, combining system simulation, LLM agent evaluation and reviewer-ready documentation."

**If they want detail, pick two or three:**
- **The assessments:** "build from scratch" back-end problems based on real production trade-offs: rate limiting, write batching, live table migration, shard rebalancing, adaptive video quality.
- **Simulators:** deterministic, seeded simulations of production systems (database fleets, video players, warehouse integrations) with hidden per-run conditions, so candidate code is scored on how it handles real trade-offs.
- **AI evaluation pipeline:** every question is tested against leading AI models with plain and guided prompts on unseen test runs. It's approved only when AI lands below "Good" and a skilled candidate can still reach it.
- **AI agents as a team:** I run several AI agent sessions in parallel for ideation, with shared rules, claim tracking and a running lessons log, to screen and kill weak ideas quickly.
- **Documentation and standards:** reviewer design documents and interviewer guides (business context, decision points, solution tiers, measured AI results). I also turned reviewer feedback into a written screening standard (realism, clarity, a well-known component, a short story) that cut time spent on ideas that would be rejected.

**Careful:** don't name end clients (like Meta or McKinsey) unless you're sure it's allowed. Say "large enterprise clients" instead.`,
        },
        {
          id: 'zysk-relevance',
          q: 'How is your HackerRank work relevant to this IKEA role?',
          a: `"More than it first looks:
- **Systems thinking:** every assessment is a real back-end trade-off: batching writes, migrating a live table without downtime, rebalancing shards. Those are the same problems a data platform faces with millions of sensor readings.
- **Simulation:** I build deterministic simulators of production systems with hidden conditions. A building digital twin is the same idea: a model of a real system you can test against.
- **Data and evaluation pipelines:** my evaluation pipeline runs many models, many prompts and many test runs, and collects the scores to make a decision. That's a small data pipeline with quality gates.
- **AI, used seriously:** I measure where AI fails, and I use AI agents in parallel as a working team. The JD asks for agentic AI and curiosity about new technology. That's my daily work.
- **Communication:** I write design docs and interviewer guides for reviewers, which is the same skill as explaining technology to business stakeholders."`,
        },
        {
          id: 'why-move',
          q: 'You joined Zysk only a month ago. Why are you looking already?',
          a: `**Be honest and positive; never criticise Zysk.** Choose the version that's true for you:

- **If it's a contract or engagement role:** "My role there is a subject-matter-expert engagement for a specific client project, so it's [project-based / time-bound by nature]. I'm enjoying it, but I'm looking for a long-term engineering role where I build and own systems, and this one fits that exactly."
- **If it's about the work itself:** "The work is interesting and I'm learning a lot about evaluating AI. But it's assessment design rather than building production systems. I want to build real platforms, and this role, with cloud, data and IoT for IKEA's buildings, is the kind of long-term work I'm aiming for."

**Then bridge:** "Vinayak, who I've worked with before, told me about this team, and the role matched what I want to grow into, so I didn't want to miss it."`,
        },
        {
          id: 'intro-tips',
          q: 'Delivery tips for the intro',
          a: `- **Structure:** now (Zysk/HackerRank) → before (Haspaces: SkillKeepr, OCTAGNT; plus CNC) → why this role. Present, past, future.
- **Pace:** slow down on the two lines you most want them to ask about: the AI-resistant assessments, and building SkillKeepr and OCTAGNT end to end.
- **Leave hooks:** mention "simulators" and "AI evaluation pipeline" briefly. They will likely ask, and you have the follow-up card ready.
- **End on IKEA:** finish with the purpose (better buildings, less energy), not your resume.
- **Practise out loud** two or three times and time yourself: under 70 seconds for the short version.`,
        },
      ],
    },
    {
      id: 'values',
      label: 'Behavioural & IKEA values',
      icon: '💛',
      lead: `IKEA hires for **values first, skills second**. Answer with a short story (STAR: Situation, Task, Action, Result), keep it to about 1 to 2 minutes, and end with what you learned. Use "I" for what you did, "we" for the team.

**The vision to remember:** "To create a better everyday life for the many people."

**The IKEA values** (as published on IKEA's careers and about pages; read them once more on the official site before the interview): **Togetherness · Caring for people and planet · Cost-consciousness · Simplicity · Renew and improve · Different with a meaning · Give and take responsibility · Lead by example.**`,
      cards: [
        {
          id: 'python-gap',
          q: 'The role needs Python and Databricks. You are mainly a MERN developer. How will you manage?',
          a: `**What they are really asking:** "Will you be productive, and will you be honest about what you don't know?"

**Strong answer:**
"That's a fair question. My strongest language is JavaScript and TypeScript, but I'm not new to Python. I've used it on real work: [pytest test suites at Haspaces / the Python services around OCTAGNT's voice pipeline — say exactly what you did], and on the CNC estimation product, whose whole backend is Python and FastAPI. I worked inside that codebase on authentication, multi-tenant scoping and security fixes.

What I've learned is that the language is the smaller part. The concepts carry over: APIs, async processing, queues, databases, testing, Docker, CI. Python for data engineering is mostly PySpark DataFrames and SQL, which map well onto the MongoDB aggregations and SQL I already write every day.

The way I learn a new stack is very practical. I read the official docs for the core idea, then I build something small and real, and I use AI tools to speed up the gaps: to explain unfamiliar code, generate a first version I then read and test line by line, and compare approaches. I don't ship code I can't explain. For this role, I'd expect to be writing useful PySpark within the first few weeks, and I've already started with [what you've done this week: e.g. the Databricks free edition, a small bronze-silver-gold pipeline on sample sensor data]."

**Why it works:** honest, gives evidence, shows a method, ends with action already taken.`,
        },
        {
          id: 'jd-mismatch',
          q: 'Most of the JD (Databricks, IoT, BACnet, Terraform…) is not on your resume. Why should we hire you?',
          a: `**Strong answer:**
"You're right that IoT protocols and Databricks aren't on my resume, and I won't pretend otherwise. But if you look at what the role actually does, a lot of it is what I've done for three years, just with a different source of data.

- **Back-end and APIs:** I've designed and built REST APIs and services in Node.js and Python: [SkillKeepr / OCTAGNT examples].
- **Event-driven and async work:** queues and background workers, for example SQS on AWS and a Redis job queue on the CNC product. Streaming sensor data is the same idea at a bigger scale.
- **Cloud and DevOps:** Docker, AWS (ECS, Lambda, S3, SQS), CI/CD, and the CNC product's deployment on GCP and a VPS.
- **Multi-tenant, many-customer systems:** tenant isolation in SkillKeepr. That maps to many IKEA sites, each with its own buildings and data.
- **Security:** RBAC, scoping data per organisation, fixing vulnerabilities.

What's new for me is the data platform side, like Databricks, Delta Lake and the building protocols. That's exactly the kind of gap I've closed before. I picked up [Twilio voice streaming / Claude APIs / Stripe] from zero and shipped them to production. I learn fast because I build while I learn, and I use AI to shorten the ramp-up. I'd rather be honest about the gap and show you how I close gaps than claim experience I don't have."

**Tip:** say it calmly and confidently. A gap answered honestly reads as maturity.`,
        },
        {
          id: 'referral-cnc',
          q: 'You were referred by Vinayak. What did you work on together, and how is it related to this role?',
          a: `**Short brief (what the CNC project is):** CNC Plan & Process Pro is a SaaS quoting tool for machine shops. A user uploads a 3D CAD file (STEP), a **Python FastAPI** backend analyses the geometry, plans the machining, estimates cycle time and cost, and produces a quote and draft G-code. Stack: **Python/FastAPI, PostgreSQL, Redis job queue with background workers, React + three.js 3D viewer, Next.js portal, Docker Compose, CI on GitHub Actions** (regression tests, pip-audit, npm audit), deployment kits for **GCP**, Azure and a VPS behind Caddy/Nginx.

**What I worked on (from the git history; confirm each line from memory):**
- Integrated the **admin portal, authentication and the job queue** into the main product.
- **Multi-tenant scoping:** estimates and jobs visible only to the user's own organisation.
- **Security hardening:** fixed vulnerabilities found in a review.
- **TLS behind corporate proxies:** served an RSA-2048 certificate (Caddy) so customers behind TLS-inspection proxies could connect.
- **Product features:** trial-period management for admins, profile and subscription screens, international phone numbers on signup.

**How to say it (about 45 seconds):**
"Vinayak and I worked together on a CNC estimation product he founded. It's a Python FastAPI back-end that analyses 3D CAD files and turns them into machining plans and quotes, with a Redis-backed worker queue, Postgres, a React 3D front-end and Docker-based deployments, including GCP. I worked on the platform side: integrating authentication, the admin portal and the job queue, making data tenant-safe per organisation, security hardening, and production issues like TLS behind corporate proxies.

It's relevant here in three ways. It's a **Python back-end**. It's an **industrial domain**: physical machines, technical data, engineers as users, similar in spirit to buildings and equipment. And it's **cloud deployment with CI and security** built in from day one. I think that's why Vinayak felt I'd fit this role."

**Careful:** don't oversell. Say "I contributed to" for parts Vinayak built. Only claim what you did.`,
        },
        {
          id: 'learning-cloud',
          q: 'How do you keep learning? What new technology have you explored recently, especially in cloud?',
          a: `**Strong answer:**
"I learn by building. When something new comes up, I read enough of the official docs to understand the core idea, then I build a small working version end to end, and then I go back to the docs for the details that matter in production: security, limits, cost.

Cloud is where I've grown most. At Haspaces I moved from just deploying code to owning infrastructure decisions: [Lambda for SkillKeepr, ECS containers for OCTAGNT's voice service, S3 and SQS, and leading the Node.js runtime upgrade on Lambda]. On the CNC product I worked with Docker Compose deployments, GCP and VPS hosting, TLS and CI pipelines.

For this role, I've started on the data side of cloud: what a lakehouse is, how Databricks uses Delta Lake on cloud storage, and how IoT data flows from sensors through a message broker into bronze, silver and gold tables. [Say what you actually did, e.g. 'I built a small pipeline on the Databricks free edition with sample sensor readings.'] I also want to do [Azure Fundamentals / a Databricks Data Engineer Associate course] next."

**Follow-up they may ask:** "How do you stay up to date?" Answer: official docs and release notes, building small side projects, using AI tools to explore, and learning from code reviews with colleagues.`,
        },
        {
          id: 'ai-to-learn',
          q: 'Tell me about a time you had to deliver in a technology you did not know.',
          a: `**STAR template:**
- **Situation:** "At Haspaces we needed [an AI voice interview agent: phone calls through Twilio, speech-to-text, Claude, text-to-speech] and nobody on the team had built real-time voice before."
- **Task:** "I owned [the voice pipeline / the integration] and we had [timeline]."
- **Action:** "I broke it into pieces I could test alone: stream audio in, transcribe, reply, speak back. I read the provider docs, built a tiny prototype for each piece, and used AI tools to explain the audio formats and to draft code I then tested and rewrote. I kept a short notes doc of decisions so the team could follow."
- **Result:** "[It went to production / handled X interviews / cut Y]. And I came out able to own that part of the system."
- **Lesson:** "Unknown tech is manageable if you slice it small and prove each slice works."`,
        },
        {
          id: 'value-togetherness',
          q: 'Togetherness: tell me about a time you helped a teammate or worked across teams.',
          a: `**What the value means:** we are stronger together. Help others, share knowledge, and make the team win, not just yourself.

**Answer shape:** "When [a teammate / the QA / the frontend team] was blocked on [problem], I [paired with them / wrote a guide / reviewed their PR in depth]. I didn't just fix it; I explained it so they could handle it next time. [Result: the feature shipped on time / fewer repeat questions]. For me, a team only works if knowledge is shared, which is why I write [architecture docs / README runbooks]."

**Engineering link:** code reviews that teach, documentation, pairing, onboarding new joiners.`,
        },
        {
          id: 'value-caring',
          q: 'Caring for people and planet: how does this value connect to your work or to this role?',
          a: `**Strong answer:**
"For this role it's very direct. The platform exists to help IKEA run buildings using less energy and to make spaces better for co-workers and customers. A data pipeline that spots a heating system running at night in an empty store saves real energy and money.

On the people side, I care about the users of what I build. On SkillKeepr I [made the candidate experience simpler / fixed an issue that blocked users quickly]. I also care about the people on my team: honest feedback, and not leaving problems for the next person.

And in day-to-day engineering, caring for the planet also means not wasting compute: right-sizing clusters, auto-stopping resources, not running jobs nobody uses."`,
        },
        {
          id: 'value-cost',
          q: 'Cost-consciousness: tell me about a time you saved cost or did more with less.',
          a: `**What the value means:** low price for the many starts with not wasting anything, including time, money and cloud resources.

**Answer shape:** "On [SkillKeepr / OCTAGNT] I chose [Lambda over always-on servers for spiky traffic / a queue so we didn't need bigger servers / caching to cut repeated LLM calls]. It meant we only paid for what we used. [Result: lower monthly bill / same performance on smaller instances — only give a number if you know it.]

In a data platform I'd apply the same thinking: job clusters that shut down after a run, sensible data retention, partitioning so queries scan less, and tagging resources so every site's cost is visible."`,
        },
        {
          id: 'value-simplicity',
          q: 'Simplicity: tell me about a time you made something simpler.',
          a: `**What the value means:** be down to earth and straightforward; simple solutions over clever ones.

**Answer shape:** "In [project] the first design had [too many services / complex logic]. I proposed [a simpler approach: one queue instead of three, a shared module, removing an unused feature]. It was easier to test, easier for new people to understand, and had fewer failure points. [Result.]

My rule: if I can't explain the design on one whiteboard to someone non-technical, it's probably too complex."`,
        },
        {
          id: 'value-renew',
          q: 'Renew and improve: tell me about something you improved without being asked.',
          a: `**What the value means:** always look for a better way; small steady improvements.

**Answer shape:** "I noticed [slow API / flaky deploys / repeated production issues]. Nobody had asked, but I [added tests and CI checks / profiled and fixed a slow query / led the Node.js runtime upgrade on Lambda before the old version went out of support]. [Result.] I like leaving code better than I found it, and I'd rather fix a root cause than patch the same bug twice."`,
        },
        {
          id: 'value-different',
          q: 'Different with a meaning: tell me about a time you challenged the usual way of doing something.',
          a: `**What the value means:** question old solutions, try new ideas, but for a purpose, not just to be different.

**Answer shape:** "The usual approach was [manual process / old tool]. I suggested [using an LLM to analyse job descriptions / automating CRM workspace provisioning with Zoho / a new architecture]. I built a small proof first so the team could judge it on results, not opinion. [Result.] I try new technology when it clearly helps the user or the business, not because it's new."`,
        },
        {
          id: 'value-responsibility',
          q: 'Give and take responsibility: tell me about a mistake you made, or a time you owned a problem end to end.',
          a: `**Strong answer shape:**
"At Haspaces we had a critical production issue: [what broke]. Even though [it wasn't only my code], I took ownership: I communicated to the team and stakeholders, found the root cause, shipped a fix [within 24 hours], and then added [a test / monitoring / a runbook] so it wouldn't happen again.

When the mistake is mine, I say so early. Hiding it only makes it worse. Then I fix it, and share what I learned so others don't repeat it."

**Tip:** pick a real but recoverable mistake, and spend most of the time on what you did and learned.`,
        },
        {
          id: 'value-lead',
          q: 'Lead by example: tell me about a time you led without having the title.',
          a: `**Answer shape:** "I wasn't the team lead, but on [the Node runtime upgrade / the voice agent / the CNC security fixes] I [wrote the plan, split the work, set up the checklist, reviewed others' changes, documented the approach]. People followed because I did the hard parts myself and kept everyone informed. [Result.]

For this role, which leads technical workstreams on multi-site projects, I'd lead the same way: clear plan, small steps, show progress, and do the unglamorous work too."`,
        },
        {
          id: 'why-ikea',
          q: 'Why IKEA? Why this role?',
          a: `**Strong answer:**
"Three reasons. First, the purpose. 'A better everyday life for the many people' isn't just a slogan; this role makes it concrete, using data to make thousands of buildings use less energy and work better for the people inside them.

Second, the work itself. I've spent three years building back-end systems, APIs and cloud services. This role takes those skills into data platforms, IoT and real-world physical systems, which is exactly where I want to grow.

Third, the culture. Values like simplicity, cost-consciousness and togetherness match how I like to work: practical, honest, and team-first. And the role explicitly asks for curiosity about new technology and AI, which is how I already work."`,
        },
        {
          id: 'conflict',
          q: 'Tell me about a disagreement with a colleague or stakeholder.',
          a: `**Answer shape:** "[Colleague] wanted [approach A], I thought [approach B] was better because [reason]. Instead of arguing opinions, I suggested we list the trade-offs: cost, time, risk. [We tried a quick spike / asked the user / checked the data.] We went with [result], and even where my idea wasn't chosen, I fully supported the decision. What I learned: disagree openly, decide with data, then commit together."

**IKEA angle:** togetherness and humbleness. Show respect for the other person.`,
        },
        {
          id: 'stakeholder',
          q: 'How do you explain a technical topic to a non-technical stakeholder?',
          a: `"I start from their goal, not the technology. If a facility manager asks why we need a data platform, I don't say 'lakehouse'; I say 'today each building's data is in a different system, so you can't compare energy use across stores. We'll put it in one place, clean it, and give you one dashboard that shows which stores waste energy at night.'

Then I use an analogy, give one concrete example, and check they understood by asking what they'd do with it. At Haspaces I did this with [the sales team / founders] when explaining [the AI voice agent's cost per interview / a production incident]."`,
        },
        {
          id: 'pragmatic',
          q: 'How do you balance long-term design with fast delivery?',
          a: `"I ship the simplest version that solves the real problem, but I keep the doors open. Clear boundaries between components, data stored in a form we can reprocess later, and no shortcuts on security or data quality. Then I improve in small steps based on what users actually need.

Example: [on SkillKeepr we launched search with a simple regex-based approach on MongoDB instead of a full search engine, and planned the upgrade path for when data grew]. For a building data platform, I'd start with one pilot site and one use case, like energy, prove value, then template it for many sites."`,
        },
        {
          id: 'questions-to-ask',
          q: 'Questions to ask the interviewer at the end',
          a: `Pick 2 or 3:
- "What does success look like in the first six months for this role?"
- "Which cloud and IoT platform is the team using today, and what is still being decided?"
- "How far along is the IWMS / Planon transformation, and where does this role fit in it?"
- "How big is the team, and how do engineers, data people and facility teams work together?"
- "How do you see AI, including agentic AI, being used on building data in the next year or two?"
- "How do IKEA's values show up in day-to-day engineering decisions here?"`,
        },
      ],
    },
    {
      id: 'resume',
      label: 'My story vs the JD',
      icon: '🧭',
      lead: `How your real experience maps to what the JD asks. Use the **"How to say it"** lines in answers. The last column is the honest gap and your one-line bridge. Check every detail against your resume.`,
      cards: [
        {
          id: 'map-backend',
          q: 'JD: "Back-end & full-stack: APIs, microservices, web front-ends" → strong match',
          a: `**Your evidence:** REST APIs in Node/Express and TypeScript for SkillKeepr and OCTAGNT; a separate voice service on ECS (a microservice); React front-ends (Redux-Saga, Mantine); a Python FastAPI back-end on the CNC product.

**How to say it:** "Building APIs and services is my core. I've designed REST APIs, split a real-time voice service out as its own microservice, and built the React apps on top."`,
        },
        {
          id: 'map-python',
          q: 'JD: "Python (intermediate) for data engineering and back-end" → partial match',
          a: `**Your evidence:** [pytest testing at Haspaces]; Python services around OCTAGNT [confirm]; the CNC product's FastAPI back-end (auth, multi-tenant scoping, security fixes).

**Gap and bridge:** "PySpark is new to me, but it's DataFrames and SQL over Python, and I'm already comfortable with Python and with data transformations in MongoDB aggregations and SQL."`,
        },
        {
          id: 'map-cloud',
          q: 'JD: "Cloud architecture on GCP / Azure / AWS" → good match (AWS), growing (GCP/Azure)',
          a: `**Your evidence:** AWS Lambda, ECS, S3, SQS, API Gateway, CloudWatch [check]; the Node.js runtime upgrade on Lambda; Docker; the CNC product's GCP and VPS deployment kits (Caddy TLS, Compose).

**How to say it:** "I've built and run production systems on AWS and deployed to GCP. The concepts (compute, storage, queues, IAM, networking) carry across clouds; only the service names change."`,
        },
        {
          id: 'map-events',
          q: 'JD: "Event-driven architecture, Kafka / Pub/Sub, streaming" → concept match',
          a: `**Your evidence:** SQS queues and async workers on AWS; a Redis job queue with workers on CNC; WebSockets and real-time audio streaming in OCTAGNT; webhooks (Stripe, Zoho, Twilio).

**Bridge:** "I've built producer-consumer systems with retries and idempotency. Kafka adds partitions and replay at much larger scale, and I understand why that matters for sensor data."`,
        },
        {
          id: 'map-multitenant',
          q: 'JD: "Large multi-site projects" → mapped through multi-tenancy',
          a: `**Your evidence:** SkillKeepr's database-per-tenant design and tenant isolation; org-scoped data on CNC.

**How to say it:** "Many IKEA sites is a lot like many tenants: same platform, separate data, onboarding new ones repeatably. I've designed that isolation and onboarding before."`,
        },
        {
          id: 'map-devops',
          q: 'JD: "CI/CD, Docker, Kubernetes, Terraform, monitoring, testing" → partial match',
          a: `**Your evidence:** Docker and CI/CD pipelines; GitHub Actions on CNC (regression tests, pip-audit, npm audit); Jest, pytest and Playwright testing; CloudWatch logs.

**Gap and bridge:** "I haven't written Terraform or run Kubernetes in production. I understand what they solve: infrastructure as reviewable code, and orchestrating containers. I'd pick them up the same way I picked up ECS."`,
        },
        {
          id: 'map-security',
          q: 'JD: "Security & governance: IAM, secrets, GDPR" → good match',
          a: `**Your evidence:** RBAC across modules; tenant isolation; JWT auth; secrets kept out of code; security hardening and entitlement checks on CNC.

**How to say it:** "I treat security as part of design: least privilege, data scoped per tenant, secrets in managed stores, and fixing findings quickly."`,
        },
        {
          id: 'map-ai',
          q: 'JD: "Analytics & AI enablement, agentic AI" → strong match',
          a: `**Your evidence:** at Zysk/HackerRank, an evaluation pipeline that tests every assessment against leading AI models, and parallel AI agent sessions used as an ideation team; at Haspaces, Claude-based JD analysis and the AI voice interview agent (STT → LLM → TTS) in production.

**How to say it:** "I've shipped LLM features to production, so I know the practical side: prompts, tool calling, cost and guardrails. Agentic AI on building data, like 'which stores used the most energy last night and why?', is a natural next step."`,
        },
        {
          id: 'map-gaps',
          q: 'Honest gaps: Databricks, IoT protocols (MQTT, BACnet, OPC UA), Terraform',
          a: `**Say this once, confidently:** "These are new to me hands-on, and I've already started: [what you did, e.g. Databricks free edition, MQTT with a local broker]. I understand where each fits: MQTT moves sensor messages, BACnet and Modbus are how building systems talk, and Databricks is where the data is cleaned and modelled. My track record is picking up new tech fast and shipping it, and I use AI tools to make that ramp-up shorter."`,
        },
      ],
    },
    {
      id: 'ai',
      label: 'Learning with AI',
      icon: '🤖',
      lead: `A key point to land: you use AI to **learn faster and build faster, while still understanding and owning every line**. Interviewers want "AI-accelerated", not "AI-dependent".`,
      cards: [
        {
          id: 'ai-method',
          q: 'How do you use AI tools to learn a new language or technology?',
          a: `"I use it like a patient senior colleague, in a loop:
1. **Understand:** I ask it to explain the concept in simple terms, then compare it to something I know. For example, 'explain a Spark DataFrame compared to a MongoDB aggregation'.
2. **Build:** I ask for a minimal working example, run it myself, and change it until I understand each line.
3. **Verify:** I check against the official docs, because AI can be confidently wrong, especially about versions.
4. **Apply:** I build a small real thing, like a pipeline on sample sensor data, and ask the AI to review it for mistakes and edge cases.

That's how I picked up [Twilio voice streaming / the Python side of the CNC product / Claude APIs] quickly. And in my current work at HackerRank I go a step further: I systematically measure **where AI models fail** on back-end problems, so I know when to trust them and when not to."`,
        },
        {
          id: 'ai-tools',
          q: 'Which AI tools do you use, and how?',
          a: `"Mainly **Claude** (and Claude Code) and **GitHub Copilot**. Copilot is good for small completions while typing. Claude is better for understanding a codebase, explaining unfamiliar code, planning a change, writing tests and reviewing my own code.

I've also built with LLMs, not just used them: the JD analysis and the voice interview agent at Haspaces used the Claude API. So I understand their limits: hallucinations, cost and context limits."`,
        },
        {
          id: 'ai-responsible',
          q: 'How do you make sure AI-generated code is safe and correct?',
          a: `"Three rules. One: **I never ship code I can't explain**; if I don't understand a line, I ask or rewrite it. Two: **tests and review**: AI code goes through the same tests, linting and PR review as anything else, often with extra tests. Three: **no secrets or private data** go into prompts, and I follow the company's AI policy.

AI makes me faster at the first draft and at learning; the responsibility for correctness stays with me."`,
        },
        {
          id: 'ai-example',
          q: 'Give an example where AI helped you deliver something new.',
          a: `**Template:** "On [CNC / OCTAGNT / this prep], I needed to [work in a Python FastAPI codebase / understand audio codecs / add tenant scoping across many endpoints]. I used Claude to map the codebase and explain the parts I didn't know, drafted the change with it, then tested it and checked the risky parts by hand. That cut my ramp-up from [weeks] to [days]. And because I verified everything, the change [passed review / went to production without issues]."

**Even this prep counts:** "To prepare for this interview I used AI to learn the JD's stack, Databricks, lakehouse and IoT protocols, as structured notes and small examples I could test."`,
        },
        {
          id: 'ai-future',
          q: 'How could AI or agentic AI help in this role?',
          a: `"A few practical ideas:
- A **natural-language assistant over building data**: a facility manager asks 'which stores used the most energy outside opening hours last week?', and an agent turns that into SQL on the gold tables and explains the answer.
- **Maintenance help:** reading equipment manuals and past work orders (RAG) to suggest a likely cause when an alarm fires, and drafting the work order in Planon for a human to approve.
- **Engineering productivity:** generating data-quality tests, documentation and pipeline boilerplate.

All with guardrails: read-only access by default, a human approving actions, and respect for privacy (occupancy data can be personal data under GDPR)."`,
        },
      ],
    },
    {
      id: 'tech',
      label: 'Tech basics (JD)',
      icon: '☁️',
      lead: `Short, interview-ready explanations of every technology in the JD and how they connect. Learn the **big picture** card first; the rest are 2–4 sentences each. For depth, the full stacks are in the sidebar.`,
      cards: [
        {
          id: 'big-picture',
          q: 'Big picture: explain the whole platform in 60 seconds',
          a: `"Sensors in each building, like energy meters, temperature, CO2 and occupancy, plus the building management system, produce readings. An **IoT gateway** in the building collects them over building protocols like **BACnet, Modbus or OPC UA**, and sends them securely to the cloud, usually over **MQTT**, into an IoT hub or a streaming service like **Kafka or Pub/Sub**.

From there, pipelines in **Databricks** land the raw data in a **bronze** Delta table, clean and standardise it into **silver**, and aggregate it into **gold** tables like energy per store per day. **Unity Catalog** governs who can see what. Business data from **Planon**, the IWMS, adds the official list of sites, spaces and assets.

On top, **APIs** and **dashboards** (Power BI or a React app) show energy, occupancy and maintenance insights, and ML models can predict failures or optimise energy. Everything is deployed with **CI/CD** and **Terraform**, and secured with IAM and secrets management."

\`\`\`text
Sensors/BMS -> Gateway (BACnet/Modbus/OPC UA -> MQTT) -> IoT Hub / Kafka
   -> Databricks: Bronze (raw) -> Silver (clean) -> Gold (KPIs)   [Delta Lake + Unity Catalog]
   -> APIs / Power BI / React dashboards / ML      <-> Planon (sites, spaces, work orders)
\`\`\``,
        },
        {
          id: 'cloud-basics',
          q: 'What is cloud architecture, and what are the core building blocks?',
          a: `Designing how a system runs on a cloud (AWS, Azure or GCP) so it is **secure, scalable, reliable and cost-efficient**. The building blocks are the same on every cloud: **compute** (VMs, containers, serverless), **storage** (object storage like S3, Azure Data Lake Storage or Google Cloud Storage; databases), **networking** (virtual networks, subnets, firewalls, private endpoints), **identity** (IAM) and **managed services** (queues, streaming, databases, Databricks).

**Quick mapping:** S3 ↔ Azure Blob / ADLS Gen2 ↔ GCS · Lambda ↔ Azure Functions ↔ Cloud Functions / Cloud Run · SQS/SNS ↔ Service Bus ↔ Pub/Sub · Kinesis/MSK ↔ Event Hubs ↔ Pub/Sub · IoT Core ↔ IoT Hub · Secrets Manager ↔ Key Vault ↔ Secret Manager.`,
        },
        {
          id: 'serverless-managed',
          q: 'Serverless vs containers vs VMs: when would you use each?',
          a: `**Serverless** (Lambda, Cloud Functions, Cloud Run): no servers to manage, pay per use; best for spiky, event-driven work like handling an alarm event. **Containers** (Docker on ECS, AKS, GKE or Cloud Run): you package the app; best for long-running APIs and services. **VMs**: full control; needed for special software or lift-and-shift. **Managed data services** (Databricks, BigQuery, Event Hubs) mean the cloud runs the hard parts so the team focuses on data.`,
        },
        {
          id: 'data-lake-warehouse',
          q: 'Data warehouse vs data lake vs lakehouse',
          a: `- **Data warehouse:** structured, cleaned tables for SQL reporting. Fast and reliable, but rigid and costly for raw or huge data.
- **Data lake:** cheap cloud storage holding any raw file (JSON, CSV, Parquet). Flexible, but can become a messy "data swamp" with no transactions or quality.
- **Lakehouse:** the best of both. Data stays in cheap lake storage, but a table format (**Delta Lake**) adds warehouse features: ACID transactions, schemas, updates and deletes, and time travel. One copy of the data serves BI, SQL and ML.

**One line:** "A lakehouse is a data lake with warehouse reliability on top, and Databricks with Delta Lake is the best-known example."`,
        },
        {
          id: 'databricks',
          q: 'What is Databricks, and how is it connected to the lakehouse?',
          a: `**Databricks** is a cloud platform (on AWS, Azure and GCP) for data engineering, analytics and ML, built by the creators of **Apache Spark**. It gives you notebooks, managed Spark clusters, SQL warehouses, job scheduling (Workflows/Jobs), ML tools (MLflow) and governance (**Unity Catalog**).

**Connection to the lakehouse:** Databricks *coined and popularised* the lakehouse. Your data sits in your own cloud storage as **Delta Lake** tables; Databricks provides the compute (Spark/SQL) to process it, and Unity Catalog to govern it.

**One line:** "Databricks is the platform; Delta Lake is the storage format; together they make the lakehouse."`,
        },
        {
          id: 'delta-lake',
          q: 'What is Delta Lake?',
          a: `An open-source table format on top of **Parquet** files. A **transaction log** (the _delta_log folder) records every change, which gives you:
- **ACID transactions:** safe concurrent writes, with no half-written data.
- **Schema enforcement:** bad columns are rejected.
- **MERGE / UPDATE / DELETE:** upserts, and deleting a person's data for GDPR.
- **Time travel:** query an older version of a table.
- **OPTIMIZE / Z-ORDER / liquid clustering:** compaction and data layout for faster queries.

**Like:** "Parquet files with a Git history and database-style transactions."`,
        },
        {
          id: 'unity-catalog',
          q: 'What is Unity Catalog?',
          a: `Databricks' **governance layer**: one place to manage **who can access which data**, across all workspaces. Data is organised as **catalog → schema → table**, for example \`prod.energy.daily_site_kwh\`. It provides **permissions** (GRANT SELECT to a group), **row filters and column masks** for sensitive data, **lineage** (which table came from which), **auditing**, and **volumes** for files.

**Why it matters here:** occupancy and badge data can be personal data, so access must be controlled and audited (GDPR).`,
        },
        {
          id: 'medallion',
          q: 'What is the medallion architecture (bronze, silver, gold)?',
          a: `A way to organise lakehouse tables by quality:
- **Bronze:** raw data exactly as received, such as sensor JSON messages, kept for replay and audit.
- **Silver:** cleaned and standardised: fixed timestamps (UTC), units converted, duplicates removed, bad readings filtered, joined with site and asset info from Planon.
- **Gold:** business-ready aggregates and KPIs, like kWh per store per day or occupancy per floor per hour, used by dashboards, APIs and ML.

**Like:** raw ingredients → prepared ingredients → the finished dish.`,
        },
        {
          id: 'etl-pipelines',
          q: 'ETL vs ELT, and batch vs streaming pipelines',
          a: `**ETL** (Extract, Transform, Load): clean the data before loading it. **ELT**: load the raw data first, then transform it inside the platform. The lakehouse usually does ELT (bronze first).

**Batch:** process data in chunks on a schedule, for example nightly Planon exports or daily energy reports. **Streaming:** process continuously as data arrives, within seconds, for example live sensor readings and alarms. Databricks handles both with **Spark Structured Streaming**, often as small micro-batches.

**Good pipeline habits:** idempotent (safe to re-run), incremental, monitored, with data quality checks.`,
        },
        {
          id: 'pyspark',
          q: 'What are Spark and PySpark?',
          a: `**Apache Spark** is an engine that processes huge data by splitting it across many machines (a cluster) in parallel. **PySpark** is its Python API. You work with **DataFrames** (tables), with operations like filter, groupBy and join, and Spark plans and runs them in parallel. Work is **lazy**: nothing runs until an action like write or count.

\`\`\`python
# average temperature per building per hour (PySpark)
from pyspark.sql import functions as F
(readings
  .filter(F.col("metric") == "temperature")
  .groupBy("building_id", F.window("ts", "1 hour"))
  .agg(F.avg("value").alias("avg_temp")))
\`\`\`

**MERN bridge:** like a MongoDB aggregation pipeline, but distributed over a cluster.`,
        },
        {
          id: 'streaming-kafka',
          q: 'What are Kafka and Pub/Sub, and why use them for sensor data?',
          a: `They are **streaming platforms**: producers publish events (sensor readings) to a **topic**; many consumers read them independently. **Kafka** splits a topic into **partitions** (ordered, scalable), keeps data for a retention period so you can **replay**, and tracks each consumer group's **offset** (position). **Pub/Sub** (GCP) and **Event Hubs** (Azure, Kafka-compatible) are managed alternatives.

**Why:** they decouple devices from processing, absorb bursts, let many systems use the same data, and allow replay after a bug. **Partition key** choice, for example device_id, keeps each device's readings in order.`,
        },
        {
          id: 'event-driven',
          q: 'Event-driven architecture and microservices in this platform',
          a: `**Event-driven:** services react to events instead of calling each other directly. For example, "temperature too high in AHU-02" triggers an alert service, which triggers a work order in Planon. **Microservices:** small, independently deployable services with clear responsibilities (ingestion, alerting, an API for building data).

**Key ideas to mention:** idempotency (the same event processed twice must not create two work orders), retries with dead-letter queues, and asynchronous over synchronous where possible. You've done this with SQS, webhooks and job queues.`,
        },
        {
          id: 'apis',
          q: 'REST vs GraphQL for exposing building data',
          a: `**REST:** resources by URL, for example GET /sites/{id}/energy?from=…&to=…. Simple, cacheable, widely understood. **GraphQL:** one endpoint where the client asks for exactly the fields it needs. Good for dashboards that combine site, space and sensor data in one request.

**For time-series data:** always paginate or aggregate (don't return a million raw readings), filter by time range, serve from gold tables, and cache. Secure with OAuth/JWT and per-site permissions.`,
        },
        {
          id: 'iot-basics',
          q: 'IoT basics: devices, gateways and edge computing',
          a: `**IoT device/sensor:** measures something (temperature, kWh, CO2, presence). **Actuator:** does something (opens a valve). **Gateway:** a small computer in the building that talks to local devices in their protocol and forwards the data to the cloud securely. **Edge computing:** doing some processing in the building, such as filtering, buffering when the internet drops (store-and-forward), or simple local rules, before or instead of the cloud.

**Cloud IoT services:** Azure IoT Hub, AWS IoT Core. (Google retired Cloud IoT Core in 2023; on GCP people use partner platforms plus Pub/Sub.)`,
        },
        {
          id: 'mqtt',
          q: 'What is MQTT?',
          a: `A lightweight **publish/subscribe** messaging protocol for IoT. Devices publish to **topics** on a **broker** (Mosquitto, EMQX, IoT Hub); subscribers receive them. Topics are hierarchical, for example \`ikea/in-blr/bldg1/floor2/temp\`, with wildcards (+ for one level, # for many).

**QoS levels:** 0 = at most once (fire and forget), 1 = at least once (may duplicate), 2 = exactly once (slowest). Other features: **retained messages** (last value kept), **Last Will** (a message sent if a device dies), keep-alive. Secure it with TLS and per-device credentials.

**MERN bridge:** like Socket.IO rooms and events, but designed for tiny devices on bad networks.`,
        },
        {
          id: 'building-protocols',
          q: 'BACnet, Modbus and OPC UA: what are they?',
          a: `Protocols that **building and industrial equipment** speak:
- **BACnet:** the standard for building automation (HVAC, lighting, BMS). Devices expose **objects** (like "Analog Input: zone temp") with properties (like present-value). It runs over IP (BACnet/IP) or serial (MS/TP).
- **Modbus:** an old, simple protocol (RTU over serial, TCP over network). You **poll registers** (numbers) from meters and drives; you need a register map to know what each number means.
- **OPC UA:** a modern, secure, structured industrial protocol with a rich data model and subscriptions; common in industrial and newer equipment.

**Role of the gateway:** translate these into MQTT/JSON for the cloud.`,
        },
        {
          id: 'bms-iwms',
          q: 'What are a BMS, IWMS and Planon?',
          a: `**BMS (Building Management System):** the control system for a building's HVAC, lighting, alarms and so on. It's the main source of equipment data. **IWMS (Integrated Workplace Management System):** business software for real estate: properties, leases, space, maintenance and work orders. **CAFM** is a similar, narrower term. **Planon** is the IWMS named in the JD.

**How they meet:** Planon holds the master data (sites, buildings, floors, spaces, assets); IoT data is linked to it; alerts or predictions can create **work orders** in Planon automatically.`,
        },
        {
          id: 'digital-twin',
          q: 'What is a digital twin? (and BIM)',
          a: `A **digital twin** is a live digital model of a physical thing, such as a building, floor or chiller: its structure (assets and spaces and how they relate) plus live sensor data. It lets you see the current state, simulate changes and predict problems. Examples are Azure Digital Twins and models built on the lakehouse.

**BIM (Building Information Modelling):** the detailed 3D/data model of a building from design and construction (IFC files). It can seed the twin's structure.`,
        },
        {
          id: 'time-series',
          q: 'Time-series sensor data: what is special about it?',
          a: `Each reading is (device, metric, value, **timestamp**). The challenges: **huge volume**; **late or out-of-order** data (handled with watermarks); **time zones** (store everything in UTC); **missing data, spikes and frozen sensors** (quality checks); **units** (°C vs °F, Wh vs kWh); and **downsampling** (raw → 15-min → hourly → daily). Usually stored partitioned by date in Delta, with aggregated gold tables for fast queries.`,
        },
        {
          id: 'data-quality-governance',
          q: 'Data quality, governance and GDPR',
          a: `**Data quality:** automatic checks (not null, value in range, no duplicates, data arriving on time), with bad rows quarantined, not silently dropped. In Databricks: pipeline **expectations**. **Governance:** knowing what data exists, who owns it, who can access it, and lineage (Unity Catalog). **GDPR:** occupancy, badge or Wi-Fi data can identify people, so collect the minimum, aggregate (people per floor, not per person), control access, keep it only as long as needed, and be able to delete a person's data on request (Delta DELETE + VACUUM).`,
        },
        {
          id: 'devops-cicd',
          q: 'CI/CD, Docker, Kubernetes and Terraform: one line each',
          a: `- **CI/CD:** every change is automatically tested (CI) and deployed through dev → test → prod (CD). Tools: GitHub Actions, Azure DevOps, GitLab CI.
- **Docker:** packages an app and its dependencies into an image that runs the same everywhere.
- **Kubernetes:** runs and scales many containers across machines: restarts failed ones, rolls out updates (AKS, GKE, EKS).
- **Terraform:** **infrastructure as code**. You describe cloud resources in files, review them in PRs, and \`terraform plan\` / \`apply\` creates them repeatably. Very useful for setting up the same platform per site or environment.
- **Databricks Asset Bundles:** CI/CD for Databricks jobs and pipelines.`,
        },
        {
          id: 'security',
          q: 'Cloud security basics: IAM, network, secrets',
          a: `- **IAM:** give each person and service only the permissions it needs (**least privilege**); use roles, managed identities and service accounts instead of shared keys.
- **Network security:** private networks, private endpoints to storage and Databricks, firewalls, and separating building/OT networks from IT.
- **Secrets:** never in code; use Key Vault, Secret Manager or Secrets Manager, and Databricks secret scopes.
- **Encryption:** in transit (TLS) and at rest. Devices authenticate with certificates.`,
        },
        {
          id: 'monitoring',
          q: 'Monitoring and reliability for pipelines',
          a: `Watch **freshness** (is today's data in?), **volume** (sudden drop = devices offline), **failures and retries**, **streaming lag**, and **cost**. Alert on what needs action, and keep runbooks for common issues. Make pipelines **idempotent** so a re-run after a failure is safe, and keep raw bronze data so you can replay.`,
        },
        {
          id: 'ml-use-cases',
          q: 'Analytics and ML use cases in the JD',
          a: `- **Energy optimisation:** compare consumption to a forecast baseline (weather, opening hours); flag waste such as HVAC running at night; tune schedules and setpoints.
- **Predictive maintenance:** learn the signs of an equipment failure (vibration, temperature drift, run hours) and raise a work order before it breaks.
- **Space utilisation:** occupancy per area and time, so spaces can be right-sized.
- **Tools:** dashboards and KPIs in **Power BI** on gold tables; **MLflow** tracks experiments and versions models in Databricks.`,
        },
      ],
    },
    {
      id: 'company',
      label: 'IKEA facts',
      icon: '🏠',
      lead: `A few facts to show you've done your homework. Company figures change every year, so check the latest on about.ikea.com and ingka.com the night before, and don't quote a number you're unsure of.`,
      cards: [
        {
          id: 'ikea-origin',
          q: 'IKEA in one minute',
          a: `- Founded in **1943 in Sweden by Ingvar Kamprad**. The name comes from his initials plus **E**lmtaryd (the farm) and **A**gunnaryd (the village).
- Known for **flat-pack, self-assembly furniture** at low prices; the "Democratic Design" idea balances form, function, quality, sustainability and low price.
- **Vision:** "To create a better everyday life for the many people."`,
        },
        {
          id: 'ikea-structure',
          q: 'Inter IKEA vs Ingka Group: who is who?',
          a: `IKEA is a **franchise system**. **Inter IKEA Systems** owns the IKEA concept and brand (the franchisor). **Ingka Group** is the **largest IKEA franchisee**, running most IKEA stores worldwide. Its businesses are **IKEA Retail, Ingka Investments and Ingka Centres**.

**This role sits in Ingka**, in the Group Function Digital area, serving Group Real Estate. Knowing this difference shows real preparation.`,
        },
        {
          id: 'ikea-india',
          q: 'IKEA in India and Bengaluru',
          a: `- IKEA opened its **first Indian store in Hyderabad in 2018**, followed by Navi Mumbai and **Bengaluru (Nagasandra)**, plus online and smaller-format stores. Check the current list.
- Ingka has a large **technology presence in Bengaluru**, building digital products for the global business. That is the team you'd join.
- IKEA also sources many products from India.`,
        },
        {
          id: 'ikea-sustainability',
          q: 'Sustainability and why it matters for this role',
          a: `IKEA's sustainability strategy (**"People & Planet Positive"**) sets ambitious climate goals, including large cuts in greenhouse-gas emissions, more renewable energy and circular products. Read the current goals on the official site.

**Link it to the role:** stores, warehouses and offices use a lot of energy. A building data platform that measures and reduces energy use, and feeds reliable numbers into ESG reporting, directly supports those goals. That's a strong "why this role" point.`,
        },
        {
          id: 'ikea-culture',
          q: 'IKEA culture words to use naturally',
          a: `- Employees are called **co-workers**.
- A **flat, informal, down-to-earth** culture: humbleness, togetherness, giving people responsibility early.
- **Cost-consciousness** is a real habit, not a slogan ("waste of resources is a mortal sin" is a famous line from Kamprad's *Testament of a Furniture Dealer*).
- Use these words where they fit, not in every sentence.`,
        },
      ],
    },
  ],
};
