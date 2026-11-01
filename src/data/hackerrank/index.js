// HackerRank Assessment: prep for the face-to-face round of the HackerRank
// "Full Stack Development Subject Matter Expert (SME)" process (via Zysk Technologies).
// Same shape as the Revise MERN groups: { id, icon, title, note, items: [{ q, a }] }.
// Facts about HackerRank come from the sources in HR_SOURCES (researched 1 Nov 2026);
// anything that is my own guess is labelled as such in the text.

export const HR_UPDATED = '1 November 2026';

export const HR_GROUPS = [
  {
    id: 'process',
    icon: '🗺️',
    title: 'My Process So Far',
    note: 'Where I am, what the next round probably looks like, and what to confirm with HR.',
    items: [
      {
        q: 'Where am I in the process?',
        a: `- **Round 1 (done):** a basic MERN knowledge round with Zysk Technologies, the staffing company running the hiring.
- **Round 2 (passed):** an 85-minute, voice-to-voice, take-home interview with **Chakra**, HackerRank's AI interviewer, in the proctored **HackerRank Desktop App**. It covered my experience, applied scenarios, collaboration and decision-making, and my questions.
- **Round 3 (next):** a **face-to-face round**, probably with the HackerRank team, who are the client.
- **Then:** the offer and the contract terms.`,
      },
      {
        q: 'What will the face-to-face round most likely test?',
        a: `My guess (no one has posted about this exact round): the earlier rounds already checked MERN basics and communication, so this one will check whether I can do the **SME job itself**.

Expect: a deep dive into my real projects; **designing a realistic full-stack task** with tests; **judging code quality**, including AI-written code; how I stay **consistent and careful** across many tasks; how I take feedback; and why I want this work. A live discussion of one of my answers from the Chakra round is also possible.`,
      },
      {
        q: 'What should I confirm with HR before or after this round?',
        a: `- Is it **contract or full-time**, and who is the **employer of record**: Zysk or HackerRank?
- **Pay**: hourly, monthly or per task; currency; payment timing.
- **Hours and location**: the title says Bengaluru. Is it work-from-office, hybrid or remote? Minimum hours per week?
- **Duration** of the engagement and notice/termination terms.
- **NDA, exclusivity and IP** ownership of the tasks I create.
- Who exactly I'll meet in the face-to-face round, and how long it is.`,
      },
      {
        q: 'Is the invite genuine? How do I check?',
        a: `Usually yes, since Zysk has run two rounds already. Still: check that every link goes to a real **hackerrank.com** or **zysk** domain, and reply through the same recruiter thread rather than a new address.

A real employer **never asks for money** (training fees, equipment, "background check" payments). Don't share bank or ID documents until there is a written offer from a verified company address.`,
      },
    ],
  },
  {
    id: 'company',
    icon: '🏢',
    title: 'About HackerRank',
    note: 'What the company does today, in the words you can say in the interview.',
    items: [
      {
        q: 'What is HackerRank, in one breath?',
        a: `HackerRank is a **technical hiring and developer-skills platform**. Companies use it to assess developers with coding tests and live interviews, and developers use the free community side to practise, take certifications and prepare for interviews. Its community is reported at **26 million+ developers**.

In 2026 it repositioned itself around hiring for the **"agentic era"**: judging how well engineers work **with AI**, not only whether they can code without it. Its two big new bets are **Chakra** (an AI interviewer) and **Astra** (data and benchmarks for AI coding labs).`,
      },
      {
        q: 'What is the company background?',
        a: `It started as **InterviewStreet** and launched as **HackerRank** around 2012. Company profiles name **Vivek Ravisankar** (CEO) and **Hari Karunanidhi** as founders. It went through **Y Combinator**, and its last widely reported round was a **$60M Series D** in 2022. It has a large engineering presence in **Bengaluru**.

Revenue, headcount and customer counts vary a lot between third-party sites, so don't quote those numbers in the interview.`,
      },
      {
        q: 'What are the main products?',
        a: `- **Screen**: take-home coding assessments for candidates.
- **Interview**: live technical interviews in a shared coding environment (CodePair).
- **AI-assisted IDE**: in assessments and interviews, companies can switch on an **AI Assistant**. The interviewer sees the candidate's prompts and the AI's replies, so they judge how the candidate uses AI.
- **Chakra**: the AI interviewer (generally available since October 2026).
- **Astra**: RL environments, benchmarks and expert data for frontier AI labs.
- **Community**: free practice, certifications, contests and an AI mock interviewer.`,
      },
      {
        q: 'Why does an "AI-assisted" interview matter to the SME role?',
        a: `Because the questions themselves must change. If candidates (or AI models) have an AI assistant, a simple algorithm puzzle is solved in seconds. Good tasks now need **realistic, multi-file work** where the person must understand the codebase, check the AI's output, and make judgment calls.

That is exactly the kind of task an SME has to design: hard to shortcut, fair, and testable. Saying this shows you understand where the company is heading.`,
      },
      {
        q: 'What does HackerRank say about using customer data for AI?',
        a: `Its AI Data Services FAQ says the AI data business **does not sell or use HackerRank company data, personal data, or activity data from its business customers**. Datasets are built separately, from specially curated data, generated data and **expert annotations** (that's SME work).

Be ready to show you respect this boundary: original tasks only, nothing copied from real customer tests, and confidentiality about the labs and clients.`,
      },
    ],
  },
  {
    id: 'chakra',
    icon: '🎙️',
    title: 'Chakra AI Interviewer',
    note: 'The product I was interviewed by in Round 2. Know what it is, how it scores, and the criticisms.',
    items: [
      {
        q: 'What is Chakra?',
        a: `Chakra is HackerRank's **agentic AI interviewer**. It runs structured **voice or video** interviews against a company's rubric and produces an **evidence-backed report**. Co-founder Vivek Ravisankar describes it as combining three steps (the **recruiter screen, the take-home and the engineer follow-up**) into one session.

It became **generally available on 5 October 2026**, after a roughly six-month beta with **500,000+ interviews**. Snowflake, Snorkel and Capgemini were among the beta users.`,
      },
      {
        q: 'What does Chakra evaluate, and how does it score?',
        a: `Coverage of the launch says it evaluates **problem-solving, judgment, communication and "AI fluency"**: how well a candidate frames a task for AI, assesses the AI's answer, and steers it towards a good result. In coding sessions candidates work in a shared environment with optional AI help, and Chakra asks follow-up questions.

One write-up describes the scoring: each skill is scored **0-5 with concrete evidence from the transcript**, and skills the candidate had no chance to show are marked **"Not Assessed"** instead of penalised. HackerRank says its rubrics are built with **experts and subject matter experts**, and that humans make the final hiring decision.`,
      },
      {
        q: 'What integrity features does it have?',
        a: `Interviews can run in the **proctored HackerRank Desktop App** (that's how my round ran). HackerRank's candidate notice says its AI features may analyse coding, behavioural signals, webcam images and screen activity for assessment and integrity.

The **October 2026 release notes** add that Chakra now analyses the **linguistic patterns and structure of answers to flag responses that may be generated by an LLM**. So reading out AI-written answers is detectable.`,
      },
      {
        q: 'What are the criticisms of Chakra? (useful if they ask for my honest opinion)',
        a: `- The fairness and human-alignment claims come from the company; the launch coverage notes there is **no independent validation** of the scores against real hiring outcomes yet.
- A critical review points out that the **rubrics are proprietary**, so candidates can't see how "AI fluency" is graded.
- Candidates can feel uneasy talking to an AI with no human reaction.

A balanced answer: "It's a big efficiency gain and more consistent than tired human interviewers, but it needs ongoing calibration against real outcomes, transparent rubrics, and human review of borderline cases. That's where good SME-written rubrics matter."`,
      },
      {
        q: '"You took our Chakra interview. What was your experience?"',
        a: `Sample answer: "It felt closer to a real conversation than I expected. The follow-up questions built on what I said, so I couldn't rely on rehearsed answers, and thinking out loud was clearly encouraged. The 85-minute take-home format was convenient.

One thing I'd suggest: a short warm-up question before the scored part, because the first answer is when people are most nervous. As an SME, I'd be interested in how rubrics are calibrated so different roles are scored fairly." Keep it positive, specific and constructive.`,
      },
    ],
  },
  {
    id: 'astra',
    icon: '🧬',
    title: 'Astra & AI Data (Where SME Work Likely Goes)',
    note: 'HackerRank sells expert-made coding data and benchmarks to AI labs. This is very likely what a full-stack SME feeds.',
    items: [
      {
        q: 'What is Astra?',
        a: `Astra is HackerRank's unit for **frontier AI labs**. Its page describes **RL environments and expert data**: realistic engineering tasks, **reproducible environments**, **verifiers** (automatic checks of whether a solution is right) and **expert-reviewed rollout data** for training and evaluating coding models. It can also recruit experts from HackerRank's developer community for specific programs.

Job listings add: curated datasets, automated benchmarks, **human-in-the-loop evaluation**, annotation tooling, data APIs, experimental **RL "gyms"** built on real developer workflows, and **Astra Arena**, a DPO-style evaluation platform.`,
      },
      {
        q: 'What is the HackerRank-ASTRA benchmark?',
        a: `A benchmark (paper on arXiv, 2502.00226) that tests LLMs on **multi-file, project-based** software tasks instead of small isolated puzzles. Version 1 has **65 problems** across **10 skill categories and 34 sub-skills**, with about **6.7 test cases per problem**. Each problem is run **32 times** to measure **consistency**, not just one lucky pass.

v1 mainly covers **front-end** work, and the authors list limits: no interactive feedback and no agentic solving. The dataset is public on Hugging Face (\`hackerrank/astra-benchmark\`). Mentioning it shows you did your homework.`,
      },
      {
        q: 'How does HackerRank say it creates datasets?',
        a: `From its **Dataset Creation Methodology** document:
- A global network of **vetted SMEs**; each engagement starts with a **dedicated panel** with verified expertise.
- Authors follow **detailed, standard instructions**: problem framing, input/output specs and edge cases.
- Quality: **each task is solved independently by at least three different SMEs**.
- Work is tracked with **version control and performance dashboards**.

So expect questions about following a spec precisely, edge cases, and how you'd check someone else's task.`,
      },
      {
        q: 'What would a full-stack SME probably do day to day?',
        a: `My inference from the sources: **write original, realistic tasks** (e.g. "add pagination to this Express API", "fix the race condition in this booking service", "refactor this React component"), with a starter repo, clear requirements and **hidden tests**; **solve or review other SMEs' tasks**; **grade or compare AI model solutions** against a rubric; and **write short rationales** explaining why one solution is better.

The goal is data that teaches or measures AI coding models, so **precision, consistency and honesty** matter more than speed.`,
      },
      {
        q: 'Key AI-training terms I should be able to explain',
        a: `- **SFT** (supervised fine-tuning): train a model on examples of an input and the ideal answer.
- **RLHF**: humans rank outputs, a reward model learns those preferences, and the model is tuned towards them.
- **DPO** (direct preference optimisation): learn directly from "better vs worse" answer pairs.
- **RL environment / gym**: a sandbox with tasks and a **verifier**; the model tries, gets a reward, improves.
- **Rollout**: one full attempt by a model at a task.
- **pass@k**: chance that at least one of k attempts passes. **Contamination**: test tasks leaked into training data, which inflates scores.`,
      },
    ],
  },
  {
    id: 'web',
    icon: '🌐',
    title: 'What People Have Posted',
    note: 'What I could find online about this role and these interviews (searched 1 Nov 2026).',
    items: [
      {
        q: 'Has anyone posted about this exact SME interview?',
        a: `**No.** I found no tweet, LinkedIn post, Reddit thread or Glassdoor review about the HackerRank full-stack SME process or its face-to-face round. So treat everything about Round 3 as an educated guess.

The closest public signal is a **2024 Codeforces post, "Join Us as a Subject Matter Expert at HackerRank"**, inviting people strong in data structures, algorithms, C++, Java and Python to work **part-time** creating content and designing problems, with competitive pay.`,
      },
      {
        q: 'What have candidates said about Chakra interviews?',
        a: `- A **Glassdoor** review for a HackerRank Customer Experience Engineer role describes a Chakra round covering **debugging, SQL, applied scenarios, a coding question with follow-ups, and collaboration**.
- Candidates for **Snowflake** internships reported getting a HackerRank test and/or a Chakra AI interview link (candidate-reported, not official).
- A **Medium** post about a HackerRank AI interview for a front-end role describes a **debugging task** with a time window, and says it tested debugging under pressure rather than memorisation.
- HackerRank's own Chakra page reports a **4.8/5** average candidate rating (a company figure).`,
      },
      {
        q: 'What do people say about Zysk Technologies interviews?',
        a: `Glassdoor has only a handful of reviews. They mention an average process of about **12 days**, mostly one-on-one and phone interviews, with questions on **Node.js and general backend work** and a simple DSA question. That matches my Round 1 (basic MERN).`,
      },
      {
        q: 'Where else should I look before the interview?',
        a: `- **LinkedIn**: search "HackerRank SME" and "HackerRank subject matter expert", and look at people with that title; their posts show the real day-to-day.
- **X/Twitter**: search "HackerRank Astra" and "Chakra interview".
- **hackerrank.com/chakra** and **hackerrank.com/astra**: re-read both the morning of the interview, since product names change fast.
- HackerRank's **October 2026 release notes** for the newest Chakra features.`,
      },
    ],
  },
  {
    id: 'background',
    icon: '🧑‍💼',
    title: 'Background & Motivation Questions',
    note: 'They will test whether my experience is real and deep, and whether I genuinely want SME work.',
    items: [
      {
        q: 'Tell me about yourself.',
        a: `"I'm Adarsh, a full-stack engineer with over three years of experience in React, Node.js with TypeScript, and more recently Python services. From June 2023 to September 2026 I was at Haspaces, where I built two products: **SkillKeepr**, a multi-tenant HR and recruitment SaaS on AWS Lambda with a separate MongoDB database per company, Stripe billing and live video interviews; and **OCTAGNT**, an AI candidate-shortlisting platform with a FastAPI and Postgres backend and an AI voice interviewer built on Twilio, Google speech and Claude.

Interestingly, both products were in hiring tech, so I've seen assessments from the builder's side. That's why this SME role at HackerRank really interests me."`,
      },
      {
        q: 'Why do you want to be an SME instead of a regular developer?',
        a: `"Because the parts of my job I've been best at are exactly what this role is about: **judging code, testing it properly, and evaluating AI output**.

In code reviews I follow a fixed order: the goal, then correctness and edge cases, then security, and, since SkillKeepr was multi-tenant, whether every query was scoped by tenant with the right permission check. On testing, I've worked with Jest and SonarQube on SkillKeepr, and on OCTAGNT with pytest, strict mypy, integration tests against a real Postgres, and Playwright end-to-end tests.

And I've worked with AI in production. On OCTAGNT, Claude analysed job descriptions and scored candidates, and I learned how unreliable model output can be, so we used temperature 0, strict JSON, retries and fallbacks. We also wrote testing guides and prompt templates so AI-generated tests followed our style, and ran an advisory Claude Code review on pull requests, with a human always approving.

Both products were hiring tools, so I've already designed evaluations: probe questions, scoring against a job's requirements, rubrics a recruiter can trust. Doing that for AI coding models is a natural next step for me."`,
      },
      {
        q: 'Why HackerRank?',
        a: `"Three reasons. First, HackerRank has **real-world skills data** at a scale few companies have, and with **Astra** it's turning that into benchmarks and expert data for AI labs. The ASTRA benchmark's focus on **multi-file, project-based tasks and consistency** is exactly how real engineering looks.

Second, **Chakra** shows the company is rethinking hiring for engineers who work with AI. I experienced it as a candidate, and I'd like to help build the content behind products like that. Third, I've built hiring tools myself (SkillKeepr and OCTAGNT), so I understand both the candidate and the recruiter side."`,
      },
      {
        q: 'Walk me through your most complex feature, end to end.',
        a: `Use the **OCTAGNT AI voice interviewer** (STAR):

- **Situation:** "Recruiters couldn't personally phone every candidate for a first screening."
- **Task:** "Build a phone agent that calls the candidate, asks the screening questions, follows up naturally, and sends back a scored result."
- **Action:** "A separate voice service. Twilio places the call and streams live audio over a WebSocket; Google Speech-to-Text transcribes it in streaming mode; voice-activity detection decides when the candidate has finished; Claude writes the next reply, streamed sentence by sentence into Google Text-to-Speech. After the call the recording goes to S3, Claude analyses the transcript, and a webhook sends the result to the main API."
- **The hard parts:** **latency** (we stopped waiting for the full reply and spoke each phrase as soon as Claude wrote it); **turn-taking** (adaptive waits plus barge-in, so when the candidate interrupts we stop and clear Twilio's queued audio); **voicemail** (Twilio answering-machine detection to skip those calls and save AI cost); **unreliable AI output** (temperature 0, JSON-only prompts, a tolerant parser, retries with backoff and heuristic fallbacks); and **speech-stream time limits** (restart the stream before the limit).
- **Result:** add your real outcome here, such as calls per day or recruiter time saved. Don't invent a number.

Likely follow-ups: "Why a separate service?" (long-lived WebSocket calls don't fit the request/response API) and "Why not a ready-made voice platform?" (control of the question flow, cost per call, owning the scoring, though a managed platform is faster to start with). SME bonus: "Turn-taking would make a great evaluation task: the visible tests pass on clean audio, and hidden tests add pauses and interruptions."`,
      },
      {
        q: 'Tell me about the hardest bug you fixed.',
        a: `Use STAR, and focus on the **method**: the symptom, how I reproduced it, how I narrowed it down (logs, a failing test, bisecting), the root cause, the fix, and **what I added so it can't come back** (a test or an alert).

Interviewers for this role care that you debug systematically and verify the fix, because that's the same skill as writing and checking tasks.`,
      },
      {
        q: 'How did you use AI (LLMs) in your work?',
        a: `"On OCTAGNT we used **Claude** in production: Claude Haiku at **temperature 0** with structured JSON output for job analysis and candidate scoring, and in a voice pipeline (Twilio → Google Speech-to-Text → Claude → Google Text-to-Speech) for the AI interviewer.

Day to day I use **Claude Code** as a pair programmer, but I review every diff and run the tests. I've seen its typical failures: invented APIs, missed edge cases, confident but wrong fixes. That's useful experience for evaluating model output as an SME."`,
      },
      {
        q: 'Your last role ended in September 2026. What have you been doing since?',
        a: `"My role at Haspaces ended in September 2026. Since then I've been preparing deliberately for my next role: revising core full-stack topics, practising system design, and going deeper on AI-assisted development with Claude Code. I'm available to start immediately."

Keep it short, positive and forward-looking. Never criticise the previous employer.`,
      },
      {
        q: 'What is your availability, and are you okay with contract work?',
        a: `Answer honestly once you know the terms: "I'm available immediately. I can commit to [X] hours a week, and I'm comfortable working from the Bengaluru office if needed." If it's a contract: "I'm open to a contract engagement; I'd like to understand the duration, the expected volume and whether there's a path to a longer-term role."

Don't commit to a number of hours you can't keep: consistency matters more in this role than a big promise.`,
      },
      {
        q: 'What are your rate or salary expectations?',
        a: `Let them give the structure first (hourly, per task or monthly). Then give a **researched range**, not a single number, and tie it to value: "Based on my 3+ years of full-stack experience and production AI work, I'm looking at [range]. I'm flexible depending on the hours and the engagement length."

If you haven't researched SME rates, say you'd like to understand the scope first and get back to them the same day.`,
      },
    ],
  },
  {
    id: 'task-design',
    icon: '🧩',
    title: 'Task Design & Quality Questions',
    note: 'The core of the SME job: creating tasks that are realistic, fair, testable and hard to shortcut.',
    items: [
      {
        q: 'Design a mid-level full-stack task for us, right now.',
        a: `Structure it out loud:
1. **Scenario:** "An order-management API in Express + MongoDB with a React list page. Users report duplicate orders when they double-click 'Place order'."
2. **Starter repo:** routes, a service layer, a model, a small React page, existing passing tests.
3. **The work:** make order creation **idempotent** (idempotency key + unique index) and disable the button while submitting.
4. **Hidden tests:** parallel requests with the same key create exactly one order; different keys create two; the UI blocks double submit.
5. **Calibration:** about 60-90 minutes; a shallow fix (only disabling the button) fails the API tests.`,
      },
      {
        q: 'What makes a coding task "good"?',
        a: `- **Realistic:** looks like real work in a real codebase, not a puzzle.
- **Unambiguous:** inputs, outputs, errors and edge cases are specified; two good engineers would build the same behaviour.
- **Testable:** automatic tests decide correctness, including hidden edge cases.
- **Hard to shortcut:** can't be passed by hard-coding or by fixing only the visible symptom.
- **Calibrated:** the difficulty and time estimate are checked by actually solving it.
- **Original:** not copied from public sites, so it isn't already in AI training data.`,
      },
      {
        q: 'How do you make sure a task has exactly one correct outcome?',
        a: `Write the requirements as **observable behaviour** ("returns 409 when the email exists"), not vague goals. List the edge cases explicitly: empty input, duplicates, limits, invalid data, concurrency. Tests check **behaviour, not implementation**, so different valid approaches all pass.

Then I try to break my own task: solve it the lazy way, hard-code outputs, ignore an edge case, and confirm the tests fail. Finally someone else solves it from the statement alone. HackerRank's methodology has **three SMEs solve each task independently** for exactly this reason.`,
      },
      {
        q: 'How do you write tests for a multi-file project so they are reliable, not flaky?',
        a: `- **Deterministic:** fixed seeds, fake timers, no real network calls; mock external services.
- **Isolated:** each test sets up and cleans its own data; no dependence on test order.
- **Same environment every time:** pinned versions inside **Docker**.
- **One requirement per test**, so partial credit is fair and failures are easy to explain.
- **Prove stability:** run the suite many times (like ASTRA's 32 runs) before publishing; any test that ever flickers gets fixed or removed.`,
      },
      {
        q: 'How do you stop solvers (or AI models) from gaming the tests?',
        a: `Keep **hidden tests** separate from the visible examples, and use **varied or randomised inputs** so hard-coding fails. Test the real behaviour end to end (e.g. call the API, check the database), not just a function's return value.

Watch for common tricks: special-casing the test inputs, deleting or skipping tests, catching every error and returning a default, or changing the test files. The grading should run against a **fresh copy of the tests**, never the solver's edited copy.`,
      },
      {
        q: 'How do you calibrate difficulty?',
        a: `Define what easy, medium and hard mean in **skills**, not feelings: e.g. medium = change spans 2-3 files and needs one non-obvious edge case. Then **solve it myself with a timer**, have another SME solve it, and optionally see how a current AI model does.

If a strong model solves it instantly, it's probably not a useful "hard" task. If good engineers misunderstand it, the statement needs fixing, not the difficulty label.`,
      },
      {
        q: 'What is the difference between a good and a bad rubric?',
        a: `A **good rubric** has specific, observable criteria with clear levels, so two reviewers give the same score: "Returns 400 with a field-level message for invalid email (0/1)", "No N+1 queries when loading 100 orders (0/1)".

A **bad rubric** uses vague words like "clean code" or "good performance", which each reviewer reads differently. Good rubrics also say what to do when something is **not shown** (Chakra marks it "Not Assessed" rather than scoring zero).`,
      },
      {
        q: 'You are reviewing another SME\'s task and find a problem. What do you do?',
        a: `Be specific and constructive: say **exactly what is wrong**, show it (an input that breaks it, or a lazy solution that passes), and suggest a fix. For example: "The statement doesn't say what happens with a negative quantity; a solution that accepts it passes all tests. Suggest adding the rule and a hidden test."

Separate must-fix issues (wrong or ambiguous) from suggestions (style). The goal is a better task, not proving someone wrong.`,
      },
      {
        q: 'How do you keep tasks original and avoid leakage?',
        a: `Write from **real-world experience**, not from public problem sites, because those are almost certainly in AI training data already. Change the domain, the data shapes and the bug, and never reuse anything from a customer's real assessment.

Keep tasks confidential, don't post them anywhere, and check new tasks for near-duplicates of existing ones. A leaked or memorised task makes the benchmark measure memory, not skill (**contamination**).`,
      },
    ],
  },
  {
    id: 'ai-eval',
    icon: '🤖',
    title: 'Evaluating AI-Written Code',
    note: 'If the role feeds Astra, I may grade, compare and explain AI model solutions.',
    items: [
      {
        q: 'A model\'s solution passes all the tests but has a security or concurrency flaw. How do you grade it?',
        a: `Passing tests is **not** the same as correct. I grade against the **rubric and the requirements**, and I mark it down for the flaw, because a real reviewer would reject it.

My feedback names the problem precisely: **where** it is, **how to trigger** it (e.g. "two parallel requests both pass the stock check"), the **impact**, and the **fix direction** (an atomic update or a transaction). And I flag the task itself: it needs a test that catches this, so the next solution can't pass with the same flaw.`,
      },
      {
        q: 'What are the most common mistakes in AI-generated code?',
        a: `- **Invented APIs** or wrong library versions.
- **Missing edge cases**: empty input, errors, limits, concurrency.
- **Fixing the symptom, not the cause**, or changing tests to make them pass.
- **Security gaps**: no input validation, injection, secrets in code, missing auth checks.
- **Over-complicated** code, or code that ignores the project's existing patterns.
- **Confident explanations** that don't match what the code does.`,
      },
      {
        q: 'You are shown two model answers. How do you decide which is better?',
        a: `First **correctness**: does each actually meet the requirements, including edge cases? I run them if I can. Then **safety and security**, then **code quality** (readability, follows the codebase's patterns, no unneeded complexity), then the **explanation** (is it accurate and honest?).

I write a short, specific **rationale**: "B is better: A fails when the list is empty and swallows errors; both are readable." This kind of side-by-side judgment is what preference data (like DPO) is built from, so consistency between reviewers matters.`,
      },
      {
        q: 'How do you write useful feedback (a rationale) on a model\'s answer?',
        a: `Make it **specific, verifiable and short**: point to the exact line or behaviour, explain why it's wrong with an example input, and say what correct looks like. Avoid vague comments like "could be better".

Stay consistent: apply the same standard to every answer, judge against the rubric not my personal style, and be honest when an answer is good. Feedback that another reviewer could check and agree with is the most valuable.`,
      },
      {
        q: 'How do you stay consistent across hundreds of reviews?',
        a: `Follow the **guidelines and rubric exactly**, and keep my own checklist of common failure points (edge cases, errors, security, tests). Re-read the guidelines when they change. When something is unclear, **ask** and write down the decision, rather than guessing differently each time.

Take short breaks, because judgment drops when tired, and occasionally re-grade an old item to check I'd still give the same score.`,
      },
    ],
  },
  {
    id: 'technical',
    icon: '💻',
    title: 'Full-Stack Depth (SME Level)',
    note: 'Short answers; the 📝 Revise MERN page has more. An SME is expected to explain the "why", not only the "what".',
    items: [
      {
        q: 'Explain a race condition and how you would turn it into a task.',
        a: `A race condition happens when the result depends on the timing of parallel operations. Classic case: two users book the **last seat** at the same time; both read "available", both write "booked" (**check-then-act**). Fix it with an **atomic conditional update** (\`findOneAndUpdate\` with \`status: 'available'\` in the filter) or a transaction with a row lock.

As a task: the starter code has the read-then-write bug, all visible tests pass, and a **hidden test fires 20 parallel requests** and expects exactly one success.`,
      },
      {
        q: 'How would you design a REST API properly?',
        a: `Resources as nouns (\`/orders/:id\`), correct methods and **status codes** (201 created, 400 bad input, 401/403 auth, 404, 409 conflict), validation at the edge, a **consistent error shape**, **cursor or offset pagination**, filtering through query params, versioning, idempotency for retries, and auth on every route.

For a task I'd test each of these as behaviour: "creating a duplicate email returns 409 with this error body".`,
      },
      {
        q: 'How do you refactor legacy code safely, and how is that a task?',
        a: `First add **characterisation tests** that lock the current behaviour, then refactor in **small steps**, keeping the tests green after each one, and commit often. Never mix a refactor with a behaviour change in the same step.

As a task: give messy but working code plus a new requirement. Tests check that **old behaviour is unchanged** and the new requirement works. A solver who rewrites everything and breaks an edge case fails.`,
      },
      {
        q: 'How do you test a React feature and a Node API?',
        a: `**React:** React Testing Library, testing what the user sees and does (render, click, type, assert on text and roles), with the network mocked (e.g. MSW). Avoid testing internal state.

**Node API:** integration tests with **Supertest** against the Express app and a real test database (in Docker or in-memory), checking status codes, response bodies and database changes. Unit tests for pure logic. For tasks, these become the hidden tests.`,
      },
      {
        q: 'Why use Docker for task environments?',
        a: `So every solver and every grading run uses the **same environment**: the same Node version, database version and dependencies. That removes "works on my machine" and makes test results **reproducible**, which matters when a task is solved by many people or a model is run many times (ASTRA runs tests in Docker).

Pin image tags and dependency versions, and seed the database the same way every time.`,
      },
      {
        q: 'What would you check in a security review of a full-stack app?',
        a: `Authentication and **authorization on every endpoint** (including "can user A read user B's data?"), input validation, **injection** (SQL/NoSQL), **XSS** (escaping output, no unsafe HTML), CSRF for cookie auth, secrets out of code, rate limiting, safe file uploads, secure cookies (HttpOnly, Secure, SameSite), and logs without sensitive data.

Each of these can be a hidden trap in an assessment task: e.g. a route that forgets to check the tenant in a multi-tenant app.`,
      },
      {
        q: 'How do you find and fix a slow endpoint?',
        a: `**Measure first**: logs or APM to see where time goes. Common causes: a missing **index** (check with \`explain\`), **N+1 queries**, too much data returned (paginate, select only needed fields), slow external calls in sequence (run them in parallel, add timeouts), or CPU work blocking Node's event loop.

Fix the biggest cause, verify with the same measurement, and add **caching** only when the data allows it.`,
      },
    ],
  },
  {
    id: 'working-style',
    icon: '🤝',
    title: 'Working Style Questions',
    note: 'Managers will check reliability, how I take feedback, and how I handle volume and deadlines.',
    items: [
      {
        q: 'How do you balance speed and quality with tight deadlines?',
        a: `"The quality bar isn't negotiable, but the scope and the order of work are. I agree on what 'done' means first, use templates and checklists to keep the repetitive parts fast, and self-review against the checklist before submitting.

If the deadline and the quality bar really conflict, I say so early with a proposal, for example delivering fewer tasks at full quality, rather than quietly lowering the standard."`,
      },
      {
        q: 'Your work gets rejected by a reviewer. What do you do?',
        a: `"First I make sure I understand the reason; I ask if it isn't clear. Then I fix it, and I check whether the same mistake exists in my other work. Finally I add it to my personal checklist so it doesn't happen again.

If I genuinely disagree, I explain my reasoning once, with evidence (a test or the guideline text), and accept the final decision. In this kind of work, consistent standards matter more than winning an argument."`,
      },
      {
        q: 'Tell me about a disagreement with a teammate about quality.',
        a: `Use **STAR** and keep it about the **work, not the person**. Show that you backed your view with **evidence** (a failing test, data, documentation), listened to their reasons, and agreed on a decision. End with the **result** and what you learned.

Avoid stories where you were simply right and the other person was wrong; show judgment and collaboration.`,
      },
      {
        q: 'How do you handle unclear instructions?',
        a: `"I don't guess silently. I write down my assumption and ask a **specific question**: 'Should an empty cart return 200 with an empty list, or 404?' rather than 'what should I do?'. If I have to continue while waiting, I choose the most reasonable option, document it, and make it easy to change.

Once it's answered, I make sure the answer gets into the guidelines, so the next person doesn't hit the same question."`,
      },
      {
        q: 'How do you stay productive working independently?',
        a: `"I plan the week in small, concrete tasks, track what's done, and give short updates without being asked, especially when something is blocked. I keep a personal checklist for quality, and I timebox: if I'm stuck for more than about 30 minutes, I ask for help or move to another task and come back."`,
      },
    ],
  },
  {
    id: 'ask-them',
    icon: '🙋',
    title: 'Questions to Ask Them',
    note: 'Pick 3-4. They show you are thinking about doing the job well.',
    items: [
      {
        q: 'About the work',
        a: `- "What does a typical week look like for a full-stack SME? Mostly creating tasks, reviewing, or evaluating model output?"
- "Which stacks or areas are you expanding into next?"
- "How is a task reviewed before it's accepted? Is it still three independent solves?"
- "How is SME work measured: volume, quality scores, or both?"`,
      },
      {
        q: 'About growth and the team',
        a: `- "What does onboarding look like, and how long until an SME works independently?"
- "Is there a path from SME to reviewer or lead?"
- "How do feedback loops work, and how often do the guidelines change?"
- "What's the team called internally now: Astra or something else?"`,
      },
      {
        q: 'About the engagement (if HR hasn\'t answered)',
        a: `- "Is this a contract or full-time role, and through Zysk or directly with HackerRank?"
- "What are the expected hours per week, and is it office-based in Bengaluru?"
- "What's the expected duration, and is there a possibility of extension or conversion?"`,
      },
    ],
  },
  {
    id: 'checklist',
    icon: '✅',
    title: 'Before the Interview',
    note: 'A last read the morning of the face-to-face round.',
    items: [
      {
        q: 'The day before',
        a: `- Re-read **hackerrank.com/chakra** and **hackerrank.com/astra** (names and features change).
- Prepare **two project stories** in depth (SkillKeepr multi-tenancy, OCTAGNT voice interviewer) with numbers.
- Practise **designing one task out loud** in 5 minutes (scenario → repo → work → hidden tests → calibration).
- Write down your **3-4 questions** and your availability and rate range.
- Confirm the **time, address or link**, and who you're meeting.`,
      },
      {
        q: 'On the day',
        a: `- Arrive 10-15 minutes early (or join early if online), with ID, a printed resume, a notebook and a pen.
- Laptop charged in case they ask you to show or write code.
- Think out loud, structure answers (**STAR** for stories; scenario → steps → trade-offs for design).
- When you don't know: say so, then reason through it. They value **honesty and judgment** over bluffing.
- End with your questions and a short thank-you; follow up with Zysk the same day.`,
      },
    ],
  },
];

export const HR_COUNT = HR_GROUPS.reduce((n, g) => n + g.items.length, 0);

export const HR_SOURCES = [
  { label: 'HackerRank: Chakra product page', url: 'https://www.hackerrank.com/chakra' },
  { label: 'HackerRank: Astra (RL environments and expert data for frontier AI labs)', url: 'https://www.hackerrank.com/astra' },
  { label: 'HackerRank Dataset Creation Methodology', url: 'https://hackerrank-knowledge-base.help.usepylon.com/articles/4425890244-hackerrank-dataset-creation-methodology' },
  { label: 'HackerRank AI Data Services FAQ', url: 'https://hackerrank-knowledge-base.help.usepylon.com/articles/2212135172-hackerrank-ai-data-services-faq' },
  { label: 'HackerRank October 2026 release notes', url: 'https://support.hackerrank.com/articles/9093711123-october-2026-release-notes' },
  { label: 'HackerRank July 2026 release notes', url: 'https://support.hackerrank.com/articles/8142080826-july-2026-release-notes' },
  { label: 'HackerRank support: AI-assisted interviews', url: 'https://support.hackerrank.com/articles/5821380141-ai-assisted-interviews' },
  { label: 'HackerRank candidate support: AI Assistant in interviews', url: 'https://candidatesupport.hackerrank.com/articles/6665907643-ai-assistant-in-interviews' },
  { label: 'TechCrunch: Chakra launch', url: 'https://techcrunch.com/?p=3173686' },
  { label: 'RuntimeWire: HackerRank launches an AI interviewer to score how engineers work with AI', url: 'https://runtimewire.com/article/hackerrank-chakra-ai-interviewer-launch' },
  { label: 'Dealroom: HackerRank launches Chakra after 500K beta tests', url: 'https://app.dealroom.co/news/feed/hackerrank-launches-chakra-ai-interviewer-after-500k-beta-tests' },
  { label: 'Product Hunt: Chakra AI Interviewer by HackerRank', url: 'https://www.producthunt.com/products/chakra-ai-interviewer-by-hackerrank' },
  { label: 'HackerRank-ASTRA benchmark (arXiv 2502.00226)', url: 'https://arxiv.org/abs/2502.00226' },
  { label: 'HackerRank on Hugging Face (astra-benchmark)', url: 'https://huggingface.co/hackerrank' },
  { label: 'Codeforces: Join Us as a Subject Matter Expert at HackerRank (2024)', url: 'https://codeforces.com/blog/entry/131899' },
  { label: 'Glassdoor: HackerRank interview reviews', url: 'https://www.glassdoor.com/Interview/HackerRank-Interview-Questions-E811012.htm' },
  { label: 'Glassdoor: Zysk Technologies interview reviews', url: 'https://www.glassdoor.co.in/Interview/Zysk-Technologies-Interview-Questions-E1395447.htm' },
  { label: 'PracHub: Snowflake candidates on HackerRank and Chakra', url: 'https://prachub.com/resources/snowflake-swe-intern-oa-2027-hackerrank-chakra-ai-interview-and-what-comes-next' },
  { label: 'Medium: a candidate on HackerRank\'s AI interview for front-end developers', url: 'https://medium.com/@me4saurabh4u/why-hackerranks-ai-interview-for-frontend-developers-feels-like-the-future-of-hiring-my-ab968cf55a64' },
  { label: 'HackerRank AI Data Operations Manager job posting (Astra, SME network)', url: 'https://www.builtinsf.com/job/ai-data-operations-manager/6301430' },
];
