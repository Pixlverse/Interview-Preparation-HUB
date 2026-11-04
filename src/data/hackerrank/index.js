// HackerRank Assessment: prep for the face-to-face round of the HackerRank
// "Full Stack Development Subject Matter Expert (SME)" process (via Zysk Technologies).
// Same shape as the Revise MERN groups: { id, icon, title, note, items: [{ q, a }] }.
// Facts about HackerRank come from the sources in HR_SOURCES (researched 1 Nov 2026);
// anything that is my own guess is labelled as such in the text.

export const HR_UPDATED = '1 November 2026';

export const HR_GROUPS = [
  {
    id: 'final-round',
    icon: '🏁',
    title: 'Final Round: AI-Assisted Coding Task',
    note: 'A 90-minute face-to-face round. The coding task matters most, but they judge HOW you understand, debug and use AI, not how fast you type.',
    items: [
      {
        q: 'What is this round, in one minute?',
        a: `- **Format:** 1.5 hours, face to face, with a panel of three. Mostly a **hands-on task** in the HackerRank portal, plus some simple conversation.
- **The task:** an **unfamiliar codebase with bugs**, a **problem statement**, and often a **technical spec or README**. An **AI assistant** is built into the portal, so you never need to leave it.
- **What they judge:** not the final code. They watch how you **understand** the problem, **navigate** the code, **find** the bug, **plan** the fix, **use AI**, and whether your **core concepts** are strong.

The one sentence to remember: **"Understand first, then use AI. Don't jump into the code."**`,
      },
      {
        q: 'Who is on the panel, and what will each person look for?',
        a: `My guess from their titles:
- **Siddhant D., Technical Product Manager II:** do you understand **the problem and the user's need**, read the spec carefully, ask good questions, and explain trade-offs simply?
- **Sahil Phulwani, Product Developer II:** the engineer. Can you **read unfamiliar code, debug systematically, use AI well**, and do you know the core concepts (React, Node, APIs, databases)?
- **Adhiraj Cheema, Project Manager:** do you **plan before acting, manage your time**, communicate progress clearly, and finish with a clear summary?

So **talk while you work**. All three can only judge what they can see and hear.`,
      },
      {
        q: 'Guarded vs unguarded AI: how do I tell, and what changes?',
        a: `**Guarded AI**: the task **has test cases**.
- The AI **guides** you but won't hand over the answer.
- The task is **easier** to navigate.
- Your job: understand it, find the bug, fix it, **make the tests pass**.
- Ask the AI to **explain and point**, not to solve: "Which file handles X?", "Why would this test fail?"

**Unguarded AI**: the task has **no test cases**.
- The AI has **no limits** and will give full answers.
- The task is **more complex**.
- Your job: **design the solution yourself and write your own tests**, using the AI as a fast helper.
- The risk is letting the AI do everything. They want to see **your** plan and judgment, so plan first, use AI for drafts, **review every line**, and prove it with **tests you wrote**.`,
      },
      {
        q: 'The 6-step approach (memorise this)',
        a: `**Understand → Map → Find → Plan → Fix → Prove**

1. **Understand:** read the problem statement, the tech spec and the README. Say it back in your own words: what should happen, and what happens instead?
2. **Map:** look at the folder structure, find the entry point, and follow the flow of the feature involved. Use AI to explain.
3. **Find:** run the app or the tests, read the error, trace the data, and **locate the exact line** causing the bug.
4. **Plan:** say your fix plan **out loud before coding**: what you'll change, why, and which edge cases matter.
5. **Fix:** make the **smallest correct change**. AI can draft it; you review it.
6. **Prove:** run the tests (guarded), or **write your own tests** (unguarded). Then explain what you did.

The panel cares most about steps 1-4. A correct fix after a clear process beats a fast fix with no explanation.`,
      },
      {
        q: 'Step 1, Understand: what exactly do I do?',
        a: `- Read the **problem statement** slowly, then the **tech spec / README**.
- Write 3 short notes: **expected behaviour**, **actual behaviour**, **constraints** (don't change the API, use this library, and so on).
- **Say it back**: "So the requirement is X; right now Y happens; I'm not allowed to change Z. Is that correct?"
- Ask the panel **one or two clarifying questions** if anything is unclear. This is a strength, not a weakness.

Only now open the code. **Don't open files before you know what you're looking for.**`,
      },
      {
        q: 'Step 2, Map the codebase: how do I navigate unfamiliar code fast?',
        a: `- **Top-down:** folder structure → \`package.json\` (scripts, libraries) → entry point (\`index.js\`, \`app.js\`, \`main.jsx\`, routes).
- **Follow one path:** for a bug in "add to cart", follow it: UI button → handler → API call → route → controller/service → database → response → UI update.
- **Search** for keywords from the problem statement (a function name, an error message, a route).
- Use AI as a **guide**: "Explain the structure of this project and where [feature] is handled."

Say what you find: "The request starts in \`routes/orders.js\`, goes to \`orderService\`, and the price is calculated in \`utils/pricing.js\`."`,
      },
      {
        q: 'Step 3, Find the bug: how do I debug systematically?',
        a: `- **Reproduce it:** run the failing test or the app. Read the **exact error message and stack trace**; they usually point to the file and line.
- **Compare** expected with actual at each step of the flow; find **where the data first goes wrong**.
- **Add a quick log** (\`console.log\`) or ask the AI to explain a suspicious function.
- **Form a hypothesis and test it**: "I think the filter uses the wrong field. If so, the output will include inactive users." Then check.

Common bug types: wrong condition (\`<\` vs \`<=\`, \`==\` vs \`===\`), **missing \`await\`**, wrong field name, null/undefined not handled, wrong status code, **mutating React state**, wrong \`useEffect\` dependencies, missing \`key\`, an off-by-one in pagination, unhandled errors, a wrong database query filter.`,
      },
      {
        q: 'Steps 4-6, Plan, fix and prove: what does good look like?',
        a: `**Plan (out loud):** "The bug is in \`calculateTotal\`: it ignores the discount when quantity is above 10. I'll fix the condition, keep the function signature the same, and check the zero-quantity and no-discount cases."

**Fix:**
- Change **only what's needed**; don't refactor unrelated code.
- If AI drafts it, **read the diff** and say why it's correct.

**Prove:**
- Run the tests; all should pass, including ones that passed before.
- If there are **no tests (unguarded)**, write them: one normal case, two or three **edge cases** (empty, zero, maximum, invalid input), and one **error case**.
- Then give a **30-second summary**: the problem, the root cause, the fix, how you verified it, and what you'd improve with more time.`,
      },
      {
        q: 'The ideal prompts: short ones I can remember',
        a: `**The formula: Context + Goal + Limit.** "In [file/feature], help me [goal], without [limit]."

- **Understand:** "Summarise this problem statement and spec in simple points. What is the expected behaviour?"
- **Map:** "Explain this project's structure. Where is [feature] handled?"
- **Trace:** "Walk me through how a request to [route] flows through the code."
- **Find:** "This test fails with [error]. Don't fix it yet; explain why it fails."
- **Check a guess:** "I think the bug is [X] in [file]. Am I right? What else could cause it?"
- **Plan:** "Here's my fix plan: [plan]. What edge cases am I missing?"
- **Fix:** "Make only this change in [file]: [change]. Don't touch other files."
- **Test:** "Write tests for [function]: a normal case, edge cases and an error case."
- **Review:** "Review my change for bugs, edge cases and side effects."

With **guarded AI**, ask it to **explain and point**, not to solve.`,
      },
      {
        q: 'How do I show I use AI well (not just copy from it)?',
        a: `- **Think first, then ask.** Read the problem yourself before your first prompt.
- **Ask specific questions** with context (a file, an error, a goal), never "fix this" or pasting the whole task.
- **Verify every answer:** "The AI says the bug is in X. Let me check that file myself." Sometimes it's wrong; **catching that is a big plus**.
- **Stay in control:** you choose the plan; AI helps with explanations, drafts and tests.
- **Narrate it:** "I'm asking the AI to explain this function because the naming is unclear."

That is exactly HackerRank's idea of **AI fluency**: framing the task, judging the answer, and steering towards a good result.`,
      },
      {
        q: 'What should I say while working? (think-aloud phrases)',
        a: `- "First I want to understand the requirement before touching the code."
- "Let me restate it: the expected behaviour is…, but currently…"
- "I'll start from the entry point and follow the flow for this feature."
- "My hypothesis is…; let me verify it."
- "I'm asking the AI to explain this part, then I'll confirm it in the code."
- "I found the root cause: …"
- "Before changing anything, here's my plan…"
- "Let me run the tests to make sure nothing else broke."
- "If I had more time, I'd also…"

Silence is the biggest risk. **Keep a light, steady commentary.**`,
      },
      {
        q: 'How should I split the time?',
        a: `For a coding task of about **60 minutes** (adjust if it's shorter or longer):
- **Understand:** ~10 min
- **Map the code:** ~10 min
- **Find the bug:** ~15 min
- **Plan:** ~5 min
- **Fix:** ~10 min
- **Prove + summarise:** ~10 min

If you're stuck on finding the bug for more than ~10 minutes, **say so and change approach**: run a different test, add logs, or ask the AI a narrower question. Leave time to **explain**; an explained, partly finished solution scores better than a silent, rushed one.`,
      },
      {
        q: 'How do I write my own tests quickly (unguarded tasks)?',
        a: `Use whatever test setup the project already has (look at \`package.json\` scripts and existing test files). Cover:
- **Happy path:** normal input gives the right output.
- **Edge cases:** empty list, zero, very large values, duplicates, missing fields.
- **Error case:** invalid input returns the right error or status code.
- **The bug itself:** a test that **failed before your fix and passes after**. That's the strongest proof.

Typical tools: **Jest** for functions, **React Testing Library** for components (render, click, check the text), **Supertest** for Express APIs (call the route, check the status and body). You can ask the AI: "Write Jest tests for [function] covering these cases: …", then **read and adjust** them.`,
      },
      {
        q: 'What mistakes should I avoid?',
        a: `- **Jumping into the code** before understanding the problem.
- **Pasting the whole task into the AI** and accepting the answer.
- **Accepting AI code without reading it**, or not being able to explain it.
- **Changing or deleting tests** to make them pass.
- **Fixing many things at once**, so you can't tell what worked.
- **Working in silence** for long stretches.
- **Ignoring the spec**, e.g. changing a function signature or response format it fixes.
- **Leaving the portal** to search elsewhere. Everything you need, including the AI, is inside.`,
      },
      {
        q: 'What if I get stuck?',
        a: `Stay calm and **make your thinking visible**:
1. Say where you are: "I've confirmed the data is correct until the service; it goes wrong after this function."
2. **Narrow the question**: ask the AI about one function or one error, not the whole problem.
3. **Try a different angle**: run a single test, add a log, check the input data, re-read the spec.
4. If time is short, **explain your best hypothesis and the plan** you'd follow.

Panels often give a hint if you're communicating well. Being stuck is fine; **being stuck silently** is what hurts.`,
      },
      {
        q: 'Which core concepts should I refresh the night before?',
        a: `The panel said **core concepts matter**. Quick list (all on the 📝 Revise MERN page):
- **JavaScript:** async/await and promises, the event loop, closures, \`==\` vs \`===\`, array methods.
- **React:** state and props, \`useEffect\` dependencies, re-renders, keys, controlled inputs, not mutating state.
- **Node/Express:** middleware order, error handling, async errors, status codes, request validation.
- **MongoDB/SQL:** queries and filters, indexes, aggregation basics, N+1 queries.
- **APIs:** REST design, pagination, auth (JWT/cookies), CORS.
- **Testing:** Jest, React Testing Library, Supertest basics.

These are exactly the areas where a planted bug is likely to sit.`,
      },
      {
        q: 'How do I finish the task strongly?',
        a: `Give a **clear, short summary** (about 30-60 seconds):

"The problem was [symptom]. I read the spec and traced the flow from [entry] to [file]. The root cause was [cause]. I fixed it by [change], kept [constraint] intact, and verified it with [tests]. I used the AI to [explain X / draft tests], and checked its output myself. With more time, I'd add [extra test / refactor / edge case]."

Then ask: **"Would you like me to walk through any part in more detail?"** This shows confidence and opens a discussion on your terms.`,
      },
    ],
  },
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
        a: `My guess (no one has posted about this exact round): the earlier rounds already checked MERN basics and communication, so this one will check whether I can do the **SME job itself**. The title is **Full Stack Development SME**, and HackerRank's big focus right now is **Chakra**, whose rubrics are built with SMEs.

So expect: a deep dive into my real projects; **designing full-stack interview content** (questions, follow-ups, a rubric) and possibly **coding tasks with tests**; **judging answers and code**, including AI-written code; how I'd check an AI interviewer scores fairly; how I stay **consistent** across many items; how I take feedback; and my views on AI in development. They may also discuss my own Chakra interview.`,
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
        a: `**What a "dataset" means here:** AI companies need large numbers of good coding examples to **train** their coding models and to **test** how good those models are. HackerRank sells them that data through **Astra**. Each piece is one **coding task**: a problem, starter code, the correct answer and tests to check it.

**How HackerRank says it makes them** (from its public **Dataset Creation Methodology** document):
1. **Pick the experts:** for each customer project, a **panel of SMEs** with proven skill in the needed area (e.g. full-stack JavaScript).
2. **Write tasks to a fixed template:** every SME follows the same detailed instructions (how to describe the problem, what goes in and comes out, which edge cases to cover), so tasks stay consistent whoever writes them.
3. **Triple-check each task:** each task is **solved independently by at least three other SMEs**. If they get different answers or find it confusing, the task is unclear or wrong and gets fixed.
4. **Track everything:** tasks are kept in **version control** (like Git) and on **dashboards** that measure each SME's quality.

**What an SME could do in that process:**
- **Author:** write a realistic task with starter code and hidden tests. *"Here's an Express + MongoDB order API; make order creation safe when two requests arrive at once."*
- **Solver / reviewer:** solve someone else's task without seeing their answer, and report anything unclear or broken. *"It doesn't say what happens with a negative quantity, and a wrong answer still passes."*
- **Evaluator:** read an AI model's answer, score it against a rubric and explain why. *"It passes the tests but has a race condition, so it's marked down; here's the input that breaks it."*
- **Comparer:** given two AI answers, say which is better and why. *"B is better: A crashes on an empty list."* Many of these judgments are what the AI company uses to improve the model.

**What it means for the interview:** they'll care that you **follow instructions exactly**, **think of edge cases**, write **clear, checkable feedback**, and stay **consistent** (your 100th review as careful as your first). The Chakra side is similar: interview questions and rubrics instead of coding tasks, and checking the AI's interview scores instead of a model's code.`,
      },
      {
        q: 'What would a full-stack SME probably do day to day?',
        a: `My inference from the sources, covering both businesses:
- **For Chakra and assessments:** write full-stack **interview questions, applied scenarios, follow-up paths and rubrics**; review interview reports and **calibrate** the AI's scores against expert judgment.
- **For Astra and AI data:** write **original, realistic tasks** (e.g. "add pagination to this Express API", "fix the race condition in this booking service") with a starter repo, clear requirements and **hidden tests**; solve or review other SMEs' tasks; grade or compare AI model solutions and write short rationales.

Either way, **precision, consistency and honesty** matter more than speed. Ask them which side this role leans towards.`,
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
        a: `See the **💰 Salary: Asking 12 LPA** group below for the full answer and the pushback questions.`,
      },
    ],
  },
  {
    id: 'earlier-rounds',
    icon: '🔁',
    title: 'Asked in My First Two Rounds',
    note: 'These came up with Zysk and in the Chakra round. Expect the face-to-face panel to dig deeper into them.',
    items: [
      {
        q: 'How do you use AI in coding ideally and efficiently?',
        a: `"My workflow with Claude Code has five steps:
1. **Plan first.** For anything bigger than a small fix I start in **plan mode**: Claude reads the code and proposes a plan, and I correct it before any file is touched.
2. **Give real context.** The exact files, a similar feature to copy, the constraints, and how we'll know it's done ('tests pass, types clean'). A **CLAUDE.md** file holds the project's standing rules.
3. **Small steps.** One change at a time, each reviewed and tested, committed in small pieces so anything can be reverted.
4. **Verify everything.** I read every diff and run the tests, type checks and the app myself. AI output is a draft until I've checked it.
5. **Keep the context clean.** One task per session, \`/clear\` between unrelated tasks, and subagents for big searches.

Used like that, AI removes the typing and searching, and I keep the thinking and the responsibility."`,
      },
      {
        q: 'What would you give to AI, and what would you keep for humans?',
        a: `**Give to AI** (fast, low-risk, easy to verify):
- boilerplate, CRUD, glue code, refactors with tests already in place
- first drafts of tests, docs and migrations
- explaining unfamiliar code, searching a large codebase, summarising logs

**Keep with humans** (judgment, accountability, high cost of error):
- understanding the real requirement and talking to users
- architecture and trade-offs, data models, security and auth design
- reviewing and **approving** every change; production incidents
- anything involving payments, permissions or personal data, line by line

My rule: "**AI drafts, humans decide and verify.** The more expensive a mistake, the more human review it gets."`,
      },
      {
        q: 'Tell me about a bug that occurred and how you tackled it.',
        a: `Use a real one from OCTAGNT, told with STAR:

- **Situation:** "On OCTAGNT, Claude scored candidates and analysed job descriptions, and we expected clean JSON back. In production, scoring **sometimes failed**: the model occasionally wrapped the JSON in extra text, and under load some API calls failed."
- **Task:** "Scoring is the core of the product, so a failed score meant a recruiter saw an incomplete shortlist. I had to make it reliable."
- **Action:** "I first reproduced it from the logs and found two separate causes: **format drift** in the model's reply, and **rate-limit/overload errors**. For the format, I set **temperature 0**, tightened the prompt to 'return ONLY valid JSON' with the exact shape, and wrote a **tolerant parser** that extracts the JSON even if extra text slips in. For load, I added **retries with exponential backoff**. And as a safety net, **heuristic fallbacks**, so scoring never fully fails."
- **Result:** "Scoring became dependable instead of occasionally empty. Add your real outcome here if you have one. The lesson I took: never trust LLM output blindly; validate it, retry it, and always have a fallback."

My general method for any bug: **acknowledge, contain, diagnose from logs, fix with a test that reproduces it, then learn** (a short post-mortem).`,
      },
      {
        q: 'How do you choose between AI models?',
        a: `"I match the model to the job, on four things: **capability, speed, cost and context size**.

- **Hard thinking** (planning a feature, architecture, a tricky bug across many files): the strongest model, because a wrong plan costs more than the tokens.
- **Everyday coding** (implementing a planned step, writing tests): a balanced model.
- **High-volume, simple, repeatable work** (classification, extraction, scoring in production): the smallest fast model, with temperature 0 and strict output. That's why OCTAGNT used Haiku.

And I **measure, not guess**: run a few real examples through two models and compare quality, latency and cost before deciding."`,
      },
      {
        q: 'How do you create a skill in Claude Code (or the equivalent in other AI tools)?',
        a: `**Claude Code:** a skill is a folder with a **\`SKILL.md\`** file. The top has a short YAML header with a **\`name\`** and a **\`description\`**, then the instructions, plus optional scripts or templates in the same folder.
- **Project skill:** \`.claude/skills/<name>/SKILL.md\`, committed to git so the whole team shares it.
- **Personal skill:** \`~/.claude/skills/<name>/SKILL.md\`.
- Claude reads only the descriptions at first, and loads the full skill when a task matches, or when you call it with \`/name\`. So the **description must say clearly when to use it**.

Example: a "write-api-tests" skill describing our test layers, what to mock and the test cases to cover, so every generated test follows one style.

**Other tools:** GitHub Copilot reads repo-wide instructions from **\`.github/copilot-instructions.md\`**, and Cursor uses **rules files** in \`.cursor/rules/\`. Same idea: write the team's conventions down once so the AI follows them every time.`,
      },
      {
        q: 'What tricks do you use to get the best out of AI coding assistants?',
        a: `- **Plan before code:** "Don't write code yet; list the files you'd change and why."
- **Give an example to copy:** "Follow the pattern in \`ordersController.ts\`." That works better than describing the style.
- **Ask it to ask:** "Ask me questions before you start if anything is unclear."
- **Test first for bugs:** "Write a failing test that reproduces this, then fix it."
- **Set a done-check:** "Run the tests and the type checker and show me the result."
- **Paste real evidence:** the exact error, the stack trace, a screenshot of the UI.
- **Stop early:** press **Esc** and correct it the moment it goes the wrong way.
- **Start fresh when confused:** \`/clear\` and a better prompt beat a long, muddled session.
- **Save repeated corrections** to CLAUDE.md or a skill, so you only explain once.
- **Use the right model:** the strongest for planning and hard bugs, a faster one for routine work.`,
      },
    ],
  },
  {
    id: 'chakra-sme',
    icon: '🎛️',
    title: 'Full-Stack SME for Chakra',
    note: 'HackerRank says Chakra\'s rubrics are built with subject matter experts. A full-stack SME may design, score and calibrate full-stack interviews. Expect these.',
    items: [
      {
        q: 'How could a full-stack SME contribute to Chakra?',
        a: `HackerRank says Chakra interviews run against **rubrics built with experts and subject matter experts** for each role. For a Full Stack Developer role, my guess is that an SME would:
- define **which skills** a full-stack interview should measure, per seniority level;
- write **questions, applied scenarios and follow-up paths**;
- write the **rubric**: what a 1, 3 or 5 answer sounds like, with evidence;
- **review real interview reports** and check the AI's scores against expert judgment (calibration);
- keep questions fresh, fair and hard to answer by reading from another AI.

Saying this shows you understand how the product actually works.`,
      },
      {
        q: 'Design a Chakra interview for a mid-level full-stack developer.',
        a: `Structure it like the round I took (experience, applied scenarios, collaboration, questions), but for full-stack skills:
1. **Experience (10 min):** "Walk me through a feature you built end to end." Follow up on their own decisions: the data model, the API, how it was tested.
2. **Applied scenario (20 min):** "The API works in Postman but fails from the React app." Follow-ups: CORS and preflight, cookies, wrong env URL, how they'd debug.
3. **Code or design task (25 min):** in the shared IDE with the AI assistant allowed: fix a bug across two files, then "how would you make this scale?"
4. **Collaboration (10 min):** a disagreement in code review; working with product on unclear requirements.
5. **Their questions (5 min).**

Each block maps to rubric skills: problem-solving, technical depth, judgment, communication, **AI fluency**.`,
      },
      {
        q: 'Write a rubric for one skill, for example API design.',
        a: `Score on **observable evidence**, with levels:
- **1:** names REST basics only; no reasoning about status codes, errors or validation.
- **3:** sensible resources and methods, correct status codes, validation, pagination; explains a trade-off when asked.
- **5:** all of that, plus idempotency for retries, consistent error shape, auth per route, versioning, and **brings up edge cases unprompted** (concurrent updates, large result sets).
- **Not Assessed:** the interview never gave them a chance to show it. This is better than scoring zero, and it's reportedly how Chakra handles unshown skills.

Each score must quote **evidence from the transcript**, so a human can check it.`,
      },
      {
        q: 'How do you write follow-up questions that test real depth?',
        a: `Follow-ups should go **one level deeper on what the candidate just said**, so rehearsed answers run out: "You said you used Redis. What did you cache, and how did you invalidate it?" Then **change a constraint**: "Now there are 10 servers", "now the database is down", "now the user is on a slow phone."

Good follow-ups ask **why** and **what if**, not "define X". Plan a branch for a strong answer (go harder) and a weak one (give a hint and see if they recover), so each candidate is pushed to their real level.`,
      },
      {
        q: 'How do you stop candidates from reading answers from another AI during a voice interview?',
        a: `Design questions that a generic answer can't satisfy: ask about **their own projects and decisions**, follow up on specifics they mentioned, and change constraints mid-question. AI-read answers tend to be **generic, perfectly structured and detached from the follow-up**.

HackerRank's tooling also helps: interviews can run in the **proctored Desktop App**, and since October 2026 Chakra **flags answers whose language looks LLM-generated**. But question design is the first defence, and that's SME work.`,
      },
      {
        q: 'How would you check that an AI interviewer scores fairly?',
        a: `**Calibrate against experts.** Have experienced engineers score a set of real interviews independently, then compare with the AI's scores. Look at where they disagree, and fix the rubric or the questions, not just the model.

Then check **fairness**: are scores consistent across accents, non-native English speakers, and people who are nervous or speak slowly? Voice interviews must score **content, not fluency of speech**. Re-check regularly, keep a human review for borderline cases, and track whether high scores actually predict good hires.`,
      },
      {
        q: 'A report scores a candidate 4/5 on React, but the transcript is mostly buzzwords. What do you do?',
        a: `I'd treat it as a **calibration problem**. First check the evidence the score quotes: does it show real reasoning (trade-offs, a debugging approach, specifics from their work), or just correct terms?

If it's buzzwords, I'd flag it with the transcript lines and propose a fix: tighten the rubric (a 4 needs **an explained trade-off or a concrete example**, not only correct vocabulary) and add a follow-up that forces depth ("what broke, and how did you find it?"). Then re-score similar interviews to check the fix works.`,
      },
      {
        q: 'How do you test full-stack skills in a voice-only interview?',
        a: `Voice is great for **reasoning, debugging approach, design and experience**: "walk me through how you'd find why this page is slow", "how would you design the data model for X?". It's weak for exact code, so pair it with **a short task in the shared IDE**, or ask the candidate to talk through code they're shown.

Ask for **specific decisions and numbers** from their real work, and use scenarios that cross the stack (a front-end bug caused by an API contract change), because that's where full-stack depth shows.`,
      },
      {
        q: 'What separates junior, mid and senior full-stack answers?',
        a: `- **Junior:** knows how to make it work; describes steps; needs hints for edge cases.
- **Mid:** makes good choices on their own; handles errors, validation and tests; explains trade-offs when asked.
- **Senior:** **raises the trade-offs and risks unprompted** (scale, security, failure modes, cost), designs for change, thinks about the team and operations, and knows when not to build something.

A rubric should describe these levels with **examples of what each sounds like**, so the AI and human reviewers place candidates the same way.`,
      },
      {
        q: 'Which skills belong in a Full Stack Developer rubric?',
        a: `- **Front end:** components, state, rendering performance, accessibility.
- **Back end / APIs:** design, validation, auth, error handling.
- **Data:** modelling, indexing, queries, transactions.
- **Testing & quality:** what to test, how to debug.
- **Security & performance:** common vulnerabilities, finding bottlenecks.
- **Delivery:** deployment, monitoring, handling incidents.
- **AI fluency:** using AI tools well and verifying their output.
- **Communication & collaboration.**

Weight them by the role: a front-end-heavy job weights front end more. Not every interview needs every skill; unshown ones are "Not Assessed".`,
      },
      {
        q: 'A candidate uses a different stack (Vue and Django) in a React/Node interview. How do you keep it fair?',
        a: `Score **concepts, not syntax**. Most full-stack skills transfer: state management, API design, data modelling, testing, security and debugging. The rubric should describe the **skill** ("keeps UI state predictable and avoids unnecessary re-renders"), not the React-specific API.

Only require a specific framework when the job truly needs day-one expertise in it, and say so in the job description. Otherwise good candidates get rejected for vocabulary, not ability.`,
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
    id: 'ai-dev',
    icon: '🧠',
    title: 'AI-Assisted Development (Opinion Questions)',
    note: 'HackerRank\'s whole pitch is hiring for the "agentic era". Expect strong "what do you think" questions here; have a clear opinion.',
    items: [
      {
        q: 'Which AI model do you use for development, and what is the latest?',
        a: `"I mainly use **Claude Code**, Anthropic's coding agent in the terminal. The current generation is the **Claude 5 family**: **Opus 5.5** and **Fable 5.1** at the top end, **Sonnet 5.5** as the balanced everyday model, and **Haiku 5.5** as the fast, cheap one. I use [the model you actually use] for most development work."

Before the interview, run \`/model\` in Claude Code and say **exactly** what you use. A follow-up like "why that one?" is likely, so link it to the next question. In production on OCTAGNT we used **Claude Haiku** at temperature 0 for consistent, low-cost scoring.`,
      },
      {
        q: 'Developers used to write everything by hand. Why should AI write code at all?',
        a: `"Because a lot of coding is **typing out decisions that are already made**: boilerplate, CRUD endpoints, test scaffolding, migrations, converting code between languages. AI does that in seconds, and it never gets bored on the tenth similar file.

That frees engineers for the parts that actually need a human: understanding the problem, deciding the design, and checking the result is right. The goal isn't less engineering; it's **less typing and more thinking**. On OCTAGNT, AI-written tests followed our own templates, so we got consistent coverage faster, but a human still reviewed every change."`,
      },
      {
        q: 'If AI writes most of the code, what is a developer\'s job?',
        a: `"The job moves **up a level**: from writing every line to **specifying, reviewing and verifying**. A developer frames the problem clearly, breaks it into steps, gives the AI the right context, reads the output critically, and proves it works with tests.

That makes judgment more valuable, not less. Someone has to know that a solution which passes the tests still has a race condition. That's exactly why the SME role matters: the tasks and reviews we write are how AI models learn what 'correct' really means."`,
      },
      {
        q: 'Will AI replace developers?',
        a: `"It will replace **some tasks**, not the need for engineers. Every big jump in tools, from compilers to frameworks to cloud, made each developer able to do more, and the amount of software people wanted grew.

What changes is the skill mix: less memorising syntax, more problem framing, system design, verification and **AI fluency**. Developers who use AI well will replace developers who don't. And I'd rather help define what 'good code' means for AI than ignore it."`,
      },
      {
        q: 'What is "AI fluency", and how would you show it in an interview?',
        a: `HackerRank describes it as how well you **frame a task for AI, assess its response, and steer it** towards a good result.

To show it: give the AI clear context and constraints instead of a vague request; ask it to plan before coding; **read and test** what it produces instead of pasting it in; catch its mistakes and correct it with specific feedback; and know when to stop and do it yourself. In an AI-assisted interview, the interviewer sees your prompts, so **good prompts and visible verification** are part of your score.`,
      },
      {
        q: 'How should coding assessments change now that candidates can use AI?',
        a: `"Banning AI tests a world that no longer exists. Better assessments **allow AI and measure how well people use it**, like HackerRank's AI-assisted IDE and Chakra's AI-fluency scoring.

So the tasks need to change: **realistic, multi-file problems** where you must understand the codebase, hidden edge cases that a blind copy-paste misses, and follow-up questions about **why** you made each choice. Then integrity tools focus on outside help that isn't allowed, while the AI assistant is part of the test."`,
      },
      {
        q: 'What are the risks of relying too much on AI for coding?',
        a: `- **Subtle bugs and security holes** that look correct, because the output is confident.
- **Skill decay**: if juniors never debug on their own, they can't review AI output later.
- **Code nobody understands**: large AI changes merged without real review become hard to maintain.
- **Leaking secrets or customer data** into prompts.
- **Over-trusting tests the AI also wrote**, since they can share the same blind spot.

"My guardrails: small changes, human review, tests written or checked independently, and no secrets in prompts."`,
      },
      {
        q: 'How do you know AI is actually making you faster, not just feeling faster?',
        a: `"I look at **outcomes**, not lines of code: time from ticket to merged and working, how often changes get sent back in review, bugs found after release, and time spent fixing AI mistakes.

AI is clearly faster for repetitive work and exploring unfamiliar code. It can be **slower** for subtle logic, where you spend longer checking its answer than writing it yourself. Knowing that boundary is part of using it well."`,
      },
      {
        q: 'Agentic coding vs autocomplete: when do you use which?',
        a: `**Autocomplete** (inline suggestions) is great while I'm typing: small, local, I stay in control of every line.

An **agent** like Claude Code takes a whole task: reads many files, plans, edits across the project, runs the tests and fixes failures in a loop. I use it for features with a clear spec, refactors and investigations, usually starting in **plan mode** so I approve the plan before any edits. Agents need clearer instructions and more careful review, because they change more at once.`,
      },
    ],
  },
  {
    id: 'ai-deep',
    icon: '🔬',
    title: 'AI Deep-Dive (Face-to-Face)',
    note: 'HackerRank is all-in on AI. Expect them to test whether you really understand AI, not just use it.',
    items: [
      {
        q: 'How would you build an AI interviewer like Chakra?',
        a: `"I've built something close to it: the OCTAGNT voice interviewer. The building blocks:
1. **Interview plan and rubric:** the role's skills, questions and follow-up rules, written by experts.
2. **Conversation loop:** speech-to-text for the candidate's answer, an LLM that decides the next question or follow-up based on the plan and what was just said, and text-to-speech to reply, all **streamed** to keep latency low.
3. **Turn-taking:** detect when the candidate has really finished, and handle interruptions.
4. **Scoring after the call:** a separate pass scores each skill against the rubric and **quotes evidence** from the transcript.
5. **Integrity and fairness:** proctoring, flags for AI-generated answers, calibration against human experts, and a human review of borderline cases.

In OCTAGNT that was Twilio, Google Speech-to-Text, Claude and Google Text-to-Speech, with the transcript scored afterwards."`,
      },
      {
        q: 'How does an LLM work, in simple words?',
        a: `"An LLM is trained on huge amounts of text to **predict the next token** (a word piece), over and over. That simple goal, at a huge scale, gives it broad knowledge and the ability to follow instructions. It's then tuned with human feedback to be helpful and safe.

It doesn't look things up or 'know' facts like a database; it generates the most likely continuation. That's why it can be fluent and **confidently wrong**, and why we ground it with context, check its output, and use tests."`,
      },
      {
        q: 'What is hallucination, and how do you reduce it?',
        a: `A hallucination is when the model states something false as if it were true: an API that doesn't exist, a wrong fact, a made-up reference.

To reduce it: give the model the **real context** (the code, the docs, the transcript) and tell it to answer only from that; ask for **structured output** that you validate; use **low temperature** for factual tasks; let it say "I don't know"; and **verify** the output with tests or checks. In OCTAGNT, scoring was grounded in the job's extracted requirements and the actual transcript.`,
      },
      {
        q: 'Why did you use temperature 0 for scoring?',
        a: `"Temperature controls randomness. At **0** the model picks the most likely output, so the **same input gives (nearly) the same result**. For scoring candidates, consistency is essential: two identical answers must get the same score, and a re-run shouldn't change someone's result.

Higher temperature suits creative work, like writing varied interview questions. For evaluation, you want **repeatable, explainable** results."`,
      },
      {
        q: 'How do you evaluate whether an LLM feature is working well (evals)?',
        a: `"Build an **evaluation set**: real examples with the expected or expert-approved result, including hard and edge cases. Run the feature on it and measure agreement, accuracy and failure types. Do this **every time** the prompt or model changes, like regression tests.

For something like interview scoring, compare the AI's scores with **expert human scores** and check consistency across re-runs. Also monitor in production: failures, cost, latency, and a sample of outputs reviewed by people."`,
      },
      {
        q: 'How do you prevent bias in AI-based hiring?',
        a: `"Score only **job-relevant evidence** against a clear rubric, never names, accents, gender, age or background. Keep the rubric about **what was said**, not how fluently it was said, which matters a lot for non-native English speakers in voice interviews.

Then **test for it**: compare score distributions across groups, review disagreements with human experts, keep humans in the final decision, and give candidates transparency about how AI is used. Bias isn't fixed once; it needs regular checking."`,
      },
      {
        q: 'What is agentic AI, and why does HackerRank talk about the "agentic era"?',
        a: `"An **AI agent** doesn't just answer once; it takes a goal, plans steps, **uses tools** (reads files, runs code, calls APIs), checks results and keeps going until the task is done. Claude Code is an example for coding.

For hiring, that changes what matters: if agents write much of the code, engineers must be good at **framing tasks, guiding agents and verifying their work**. That's why HackerRank now assesses AI fluency and lets candidates use AI in interviews, and why tasks must test judgment, not typing."`,
      },
      {
        q: 'What is RAG? Have you used it?',
        a: `"RAG, retrieval-augmented generation, means **fetching relevant documents at question time** and putting them in the prompt, so the model answers from your data. Usually: split documents into chunks, store embeddings in a vector database, find the chunks most similar to the question, and send them with it.

Honestly, our projects didn't need it: in OCTAGNT the job description and resume were small enough to pass directly in the prompt. I'd use RAG when the knowledge is too large or changes often, for example a question bank of thousands of interview questions."`,
      },
      {
        q: 'Write a good prompt for an AI that reviews code.',
        a: `Say the structure out loud:
- **Role and goal:** "You are a senior full-stack reviewer. Review this pull request for correctness and security."
- **Context:** the requirement, the relevant files, the project's conventions.
- **What to check, in order:** correctness and edge cases, security, tests, then readability.
- **Output format:** JSON with \`severity\`, \`file\`, \`line\`, \`issue\`, \`suggestedFix\`; "say 'no issues' if none; don't invent problems."
- **Constraints:** "only comment on changed lines; quote the code you refer to."

Then **test the prompt** on PRs with known bugs and check it finds them without flooding false alarms.`,
      },
      {
        q: 'What are the biggest limitations of AI coding models today?',
        a: `- **Large, unfamiliar codebases:** they miss context spread across many files.
- **Subtle correctness:** concurrency, security and edge cases that tests don't cover.
- **Overconfidence:** wrong code with a convincing explanation.
- **Consistency:** the same task can pass once and fail the next time. That's why HackerRank's ASTRA benchmark runs each problem 32 times.
- **Knowing when to stop or ask:** they guess instead of asking about unclear requirements.

"These are exactly the gaps that good expert-written tasks and reviews help close."`,
      },
      {
        q: 'How should candidate data from AI interviews be handled?',
        a: `"As sensitive personal data: collect only what's needed, tell candidates clearly that AI is used and how, keep recordings and transcripts **secured and access-controlled**, delete them after a set retention period, and never reuse them for other purposes without consent.

HackerRank states that customer and candidate data isn't used for its AI data business, and I think that boundary is essential for trust."`,
      },
      {
        q: 'How do you keep up with AI changes?',
        a: `"I use the tools daily, Claude Code for development, so I notice changes in practice. I follow release notes from Anthropic and the tools I use, try new features on real tasks rather than demos, and read engineering write-ups like HackerRank's ASTRA report.

And I keep a simple rule: **try it on real work, measure it, then decide**. That stops me from chasing hype."`,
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
    id: 'salary',
    icon: '💰',
    title: 'Salary: Asking 12 LPA',
    note: 'Anchor on the value of this role, not on a percentage of your last salary. Stay calm, warm and firm.',
    items: [
      {
        q: 'What are your salary expectations?',
        a: `"I'm looking at **12 LPA**. That's based on the scope of this role and what I bring to it specifically.

I've spent the last three years building **exactly the kind of products HackerRank is focused on now**. SkillKeepr was a hiring platform with recruiter, candidate and admin modules, Boolean candidate search and live video interviews. OCTAGNT was an AI shortlisting platform where I worked on an **AI voice interviewer** that phones candidates, asks screening questions, follows up and scores the conversation with Claude. That's very close to what **Chakra** does.

So I'd be contributing from day one, not learning the domain. I'm also an **immediate joiner** and relocating to Bengaluru for this role. I'm open to discussing how the package is structured, but 12 is a fair number for what I'll deliver."`,
      },
      {
        q: '"That is almost a 100% hike on your last salary. Why should we pay that?"',
        a: `"I understand why it looks like a big jump, but I'd ask you to look at it as **the value of this role**, not as a percentage of my previous salary.

My last salary reflected the role I **joined** in 2023, not what I grew into. Over three years I went from building features to **owning them across two products**:
- multi-tenant SaaS on AWS with a database per company;
- Stripe subscriptions and an add-on marketplace;
- role-based access across the admin, recruiter and talent modules;
- leading the Node 16 to 18 runtime migration;
- fixing critical production issues within 24 hours;
- shipping **AI features in production** with Claude, including a voice interviewer.

This role needs exactly that combination: **deep MERN skills, hands-on AI experience, and hiring-domain knowledge**. That combination is rare, and it's what you'd otherwise have to train someone into. So 12 is not a hike for the same work; it's a fair price for a different, more specialised role."`,
      },
      {
        q: 'Short version of the "why 12 LPA" argument (if they want it in one breath)',
        a: `Four points, in this order:
1. **Domain match:** I've built hiring products, recruiter and candidate modules and an **AI interviewer**, which is HackerRank's core focus right now.
2. **AI in production:** Claude-based scoring and voice pipelines, plus daily AI-assisted development, so I can judge AI output, not just use it.
3. **Full-stack depth:** React, Node/TypeScript, MongoDB, PostgreSQL, AWS, Stripe; I can create and review tasks across the whole stack.
4. **Zero ramp-up and immediate joining:** no notice period, no domain learning curve, and I'm relocating to Bengaluru.

"So the 12 reflects what I'll deliver here, not what I was paid for a smaller role."`,
      },
      {
        q: '"Our budget for this role is lower, around 9-10 LPA."',
        a: `Don't accept or reject on the spot. Stay positive and ask questions:

"I really want this role, so I'd like to find something that works. Could you tell me how the package is structured: fixed, variable, any joining or performance component? And is there a **review after 3 or 6 months** based on performance?"

If they can't move much: "Could we close the gap with a **guaranteed review at 6 months**, or a joining amount? I'm confident the work will justify it quickly." Decide your **walk-away number before the interview** and don't go below it in the room. You can always say "Let me think about it and get back to you today."`,
      },
      {
        q: '"This is the maximum we can give." How do I handle it?',
        a: `Don't argue the base number again. **Accept that the base is fixed and move the gap somewhere else.** Say:

"Thank you, I appreciate you being clear. I'm genuinely keen on this role. Since the fixed amount can't move, could we look at other parts of the offer to bridge the gap?"

Then ask, in this order (strongest first):
1. **Joining bonus** (one-time): "A one-time joining bonus to cover the move to Bengaluru."
2. **Relocation support**: travel, the first month's stay, or the rental deposit.
3. **A written salary review at 3 or 6 months**, tied to clear goals: "If I meet these, my pay moves to 12."
4. **Performance or variable pay** on top of the fixed amount.
5. Smaller extras: hybrid or remote days, a learning budget, laptop or internet allowance.

Get whatever they agree to **in the offer letter**, not just verbally.`,
      },
      {
        q: 'How do I ask for a joining bonus or relocation support?',
        a: `Tie it to a **real cost**, not to wanting more money:

"Moving to Bengaluru has real upfront costs: travel, a **rental deposit** (deposits in Bengaluru are high), furniture and the first month's living costs before my first salary. Since the fixed pay is capped, would a **one-time joining bonus or relocation allowance** of around ₹50,000 to ₹1,00,000 be possible? That would let me focus fully on the work from day one."

Companies often find a **one-time** amount easier to approve than a higher salary, because it doesn't repeat every year. If they offer a clawback condition (repay it if you leave within a year), that's normal; just make sure the period is reasonable.`,
      },
      {
        q: 'How do I use Bengaluru\'s cost of living in the conversation?',
        a: `Use it as **supporting context, never as the main reason**. The main reason is always your value; Bengaluru explains why the number has to be realistic:

"Part of how I arrived at 12 is that the role is in **Bengaluru**, where rent, deposits and daily costs are significantly higher than where I've been working. I'm relocating for this role, so the offer needs to work in Bengaluru terms."

Don't list personal expenses, and don't make it sound like a complaint. One sentence is enough.`,
      },
      {
        q: 'They offer less than 12 and want an answer right now. What do I say?',
        a: `Never accept or reject under pressure. Say:

"Thank you, I'm really interested. I'd like to look at the full offer in writing, including the fixed and variable split and any joining or relocation support, and come back to you **by tomorrow**."

That's normal and professional. Use the time to compare the offer with your **walk-away number** (decide it before the interview), work out the **monthly in-hand** amount after tax and Bengaluru rent, and then reply with one clear counter or an acceptance.`,
      },
      {
        q: 'What should I check in the written offer?',
        a: `- **Employer:** Zysk or HackerRank, and **contract or full-time**.
- **CTC breakdown:** fixed, variable (and how it's decided), PF, insurance. Work out the **monthly in-hand** amount.
- **Joining bonus / relocation:** the amount, when it's paid, and any repayment (clawback) period.
- **Salary review:** the date and conditions, **in writing**.
- **Location and work mode:** Bengaluru office, hybrid or remote; the joining date.
- **Contract terms (if contract):** duration, notice period, payment date, TDS.
- **NDA / IP:** what you can and can't do outside work.`,
      },
      {
        q: '"You are not working right now. Why ask for a hike at all?"',
        a: `"My role at Haspaces ended in September 2026, but my skills and experience didn't. The salary should reflect **what I can do for you**, not my employment status that month.

And it's an advantage for you: I can **join immediately**, with no notice period and no counter-offer risk. You get someone productive on day one in exactly your domain." Say it calmly, without sounding defensive.`,
      },
      {
        q: '"What is your minimum?" or "Is 12 negotiable?"',
        a: `Don't name your minimum; it becomes the offer. Say:

"12 is what I believe is fair for this role, and I've thought about it carefully. I'm flexible on **how** it's structured. If you can share the best offer you can make, I'll consider the whole package seriously: the role, the learning, and the growth path."

Keep your real walk-away number private.`,
      },
      {
        q: '"This is a contract role. What hourly or monthly rate do you expect?"',
        a: `Convert 12 LPA so you can answer instantly:
- **12 LPA ≈ ₹1,00,000 a month.**
- At about 160 working hours a month, that's **≈ ₹625 an hour**.

For a **contract**, ask for a bit more than the full-time number, because contracts usually come without PF, insurance, paid leave or job security: "For a contract, I'd be looking at around ₹1,00,000 to ₹1,10,000 a month, or about ₹650-700 an hour, given there are no benefits." Confirm whether **TDS** will be deducted and whether payment is monthly.`,
      },
      {
        q: 'Rules for the salary conversation',
        a: `- **Let them raise it first.** If HR from Zysk already handles salary, keep it short with the HackerRank team.
- **Never apologise** for the number, and never justify it with personal needs. Justify it with **value**.
- **Don't lie about your last CTC.** It can be checked with payslips. The argument is the role's value, so the past number doesn't need hiding.
- **Be warm**: "I'm excited about this role" before and after the number.
- **Get it in writing** before you accept: CTC split, fixed vs variable, contract terms.
- If unsure, "Let me think about it and get back to you by tomorrow" is always fine.`,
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
        a: `- "Does this role lean more towards **Chakra** interview content (questions, rubrics, calibration) or **Astra** data (coding tasks and model evaluation)?"
- "What does a typical week look like for a full-stack SME? Mostly creating tasks, reviewing, or evaluating model output?"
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
