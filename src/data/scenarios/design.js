// Real-World Scenarios: designing features for real products (SaaS, AI, mobile).
export default {
  id: 'design',
  icon: '🏗️',
  title: 'Feature Design & AI Apps',
  note: 'Common "how would you build this" scenarios: scheduled reminders, LLM features, multi-tenant SaaS, leaderboards, API changes.',
  items: [
    {
      q: 'Send every candidate a reminder exactly 30 minutes before their interview. There are thousands of interviews a day. How do you build it?',
      a: `**Short answer:** when the interview is booked, schedule a **delayed job** in a queue for "start time − 30 minutes". Handle **reschedules and cancellations**, **timezones**, and **retries**, with a periodic check as a safety net.

#### Options
- **Cron every minute** that queries "interviews starting in 30 minutes and not yet reminded". Simple and fine at moderate scale. Needs an index on start time and a \`reminderSent\` flag so it doesn't send twice, and must run on only one server.
- **Delayed jobs (better).** BullMQ's \`delay\` option, or AWS **EventBridge Scheduler**, which can create one-off schedules for an exact time. Each interview gets its own job with a known ID (\`reminder-<interviewId>\`).

#### Details that matter
- **Rescheduled?** Remove the old job by its ID and create a new one. **Cancelled?** Remove it. Or have the job re-check the interview when it runs, and skip if the time changed or it was cancelled. That check is the safest.
- **Timezones.** Store all times in **UTC** and convert only for display, so "10 AM" in the user's timezone is correct, including daylight saving changes.
- **Idempotency:** mark \`reminderSent\` so retries don't double-send.
- **Retries** with backoff if SMS or email fails, with a fallback channel.
- **Safety net:** a cron every few minutes catches anything missed (for example, if Redis lost the job).
- **Booked less than 30 minutes before?** Send immediately, or skip by a rule.

#### Say it in the interview
"I'd schedule a delayed job per interview, at start time minus 30 minutes, with a job ID based on the interview, so reschedules and cancellations can remove it. Times are stored in UTC, the job re-checks the interview before sending, sending is idempotent with retries, and a periodic sweep catches anything missed."`,
    },
    {
      q: 'Our AI feature (an LLM API call like Claude) is slow, sometimes fails with rate-limit errors, and the bill is growing fast. How do you fix it?',
      a: `**Short answer:** **stream** responses so it feels fast, **queue and retry** on 429 errors with backoff, **cache** repeated results, use **prompt caching**, use **smaller models** for simple tasks, and **track cost** per feature and per user.

#### Slow
- **Streaming.** Show tokens as they arrive (SSE), so the user sees text in under a second instead of waiting 15 seconds for the full answer.
- **Shorter prompts and outputs:** remove unnecessary context and set a sensible \`max_tokens\`.
- **Smaller, faster model** (like Haiku) for simple tasks such as classification, extraction and scoring.
- **Background processing** for non-interactive work (scoring a recorded interview): queue it and notify when done.

#### Rate limits (429) and failures
- Providers limit **requests and tokens per minute**. Use **retries with exponential backoff**, respecting the \`retry-after\` header.
- A **queue with concurrency control**, so we never send more than the limit allows at once.
- **Timeouts** and a **fallback model or provider**, plus a friendly error for the user.
- **Validate the output** (JSON schema), because LLMs sometimes return badly formed output; retry once if invalid.

#### Cost
- **Pick the model per task:** the strongest model only where quality really matters.
- **Prompt caching:** long, repeated prompt parts (system prompt, instructions, documents) are cached by the provider and billed much cheaper on reuse.
- **Cache results** for identical inputs.
- **Batch APIs** for non-urgent bulk work, often about half the price.
- **Per-user limits and quotas,** so one user or a bug can't run up the bill.
- **Track tokens and cost** per feature, with budget alerts.

#### In OCTAGNT terms
We used Claude Haiku at temperature 0 for scoring, which keeps it cheap and consistent: a real example of choosing the model for the task.

#### Say it in the interview
"For speed I'd stream responses and use smaller models where possible. For rate limits, a queue with concurrency control and exponential backoff on 429s, plus a fallback. For cost, choose the model per task, use prompt caching and result caching, batch non-urgent work, set per-user quotas and track tokens per feature."`,
    },
    {
      q: 'In our multi-tenant SaaS, one big customer runs heavy reports and the app becomes slow for every other customer. How do you fix it?',
      a: `**Short answer:** it's the **noisy neighbour** problem. Give each tenant **limits** (rate limits, quotas, concurrency), move heavy work to **queues** with fair scheduling, and for very big customers **isolate** their resources.

#### What actually goes wrong
All customers share the same servers and database. One customer's huge reports or bulk imports use most of the CPU, database and connections, so everyone else slows down, even though they did nothing wrong.

#### How to fix it
- **Per-tenant rate limits and quotas,** for example API calls per minute per company, based on their plan.
- **Heavy work goes to queues,** never inside API requests, with **fair scheduling**: limit how many jobs one tenant can run at the same time, so a 10,000-job import doesn't block others.
- **Read replicas** for reports and analytics, so they don't hit the main database.
- **Optimize the heavy queries** themselves (indexes, pre-computed summaries).
- **Monitor per tenant:** requests, errors and database time by \`tenantId\`, so you can see who is causing load.
- **Isolation for large customers:** separate worker pools, a separate database, or even a dedicated deployment, often as a premium "enterprise" plan.

#### Data isolation (always asked with multi-tenancy)
Every query must filter by \`tenantId\`. Enforce it centrally (middleware, a base repository, or PostgreSQL **row-level security**) so a developer can't forget it.

#### Say it in the interview
"That's the noisy neighbour problem. I'd add per-tenant rate limits and quotas, move heavy work to queues with per-tenant concurrency limits, run reports on a read replica, monitor load per tenant, and isolate the biggest customers on their own resources. And every query is scoped by tenant ID, enforced centrally."`,
    },
    {
      q: 'Build a live leaderboard for a contest with 1 million participants, showing the top 100 and each user\'s own rank. How?',
      a: `**Short answer:** use a **Redis sorted set**. It keeps members ordered by score, so updating a score, getting the top 100 and getting one user's rank are all fast, even with millions of users.

#### Why not just the database?
"\`ORDER BY score DESC\`" across 1 million rows on every page view, and "count how many users have a higher score" for each user's rank, is expensive when scores change all the time.

#### How a sorted set works
- \`ZINCRBY contest:42 50 user:7\` adds 50 points to user 7 (or \`ZADD\` sets a score).
- \`ZREVRANGE contest:42 0 99 WITHSCORES\` returns the top 100.
- \`ZREVRANK contest:42 user:7\` returns user 7's rank.

Each operation takes about **O(log N)** time, so it's fast at 1 million users.

#### Other details
- **The database stays the source of truth:** save every score there too, and rebuild Redis from it if needed.
- **Real-time updates:** push top-100 changes to clients with WebSockets or SSE, or poll every few seconds. Refresh at most every second or two, not on every score change.
- **Ties:** decide the rule (for example, whoever reached the score first ranks higher) by adding a small time-based part to the score.
- **Cache the top 100** response for a second or two, since everyone sees the same list.

#### Say it in the interview
"I'd use a Redis sorted set: ZINCRBY to update scores, ZREVRANGE for the top 100 and ZREVRANK for each user's rank, all fast at a million users. The database stays the source of truth, and clients get updates via SSE or short polling every couple of seconds."`,
    },
    {
      q: 'We need to change an API response format, but older versions of our mobile app (which users haven\'t updated) still use the old format. How do you handle it?',
      a: `**Short answer:** **don't break existing clients.** Make **backward-compatible** changes (add fields, don't remove or rename them), and when a breaking change is unavoidable, use **API versioning** and phase out the old version gradually, with a **forced update** as a last resort.

#### Why it's a problem
Websites update instantly when you deploy. Mobile apps don't: many users stay on old versions for months. If the API removes or renames a field, those apps crash or show broken screens.

#### How to handle it
- **Backward-compatible changes first:** add new fields and keep old ones; make new request fields optional with defaults; never change the meaning or type of an existing field.
- **Versioning for breaking changes:** \`/api/v1/orders\` and \`/api/v2/orders\` (or a version header). Both run together; v1 can be a thin adapter that converts v2 data to the old format.
- **Track usage:** log the app version per request, so you know when v1 traffic is low enough to retire.
- **Deprecation plan:** announce, show an in-app "please update" message, then a **minimum supported version**. The app checks it on startup and forces an update if it's too old.
- **Feature flags or remote config** to switch behaviour without a new app release.
- **Contract tests** in CI to catch accidental breaking changes to the API.

#### Say it in the interview
"Mobile users don't update right away, so I'd keep changes backward compatible by adding fields and never removing or renaming them. For an unavoidable breaking change I'd add a v2 endpoint, keep v1 running, track which app versions still call it, and retire it with deprecation notices and a minimum-version forced update."`,
    },
  ],
};
