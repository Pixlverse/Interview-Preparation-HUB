// Real-World Scenarios: production incidents and debugging.
export default {
  id: 'incidents',
  icon: '🚨',
  title: 'Production Incidents',
  note: 'When something breaks in production: what to do first, how to find the cause, and how to stop it happening again.',
  items: [
    {
      q: 'The site goes down at 2 AM and you\'re on call. What do you do, step by step?',
      a: `**Short answer:** **restore service first, find the root cause later.** Check what changed, roll back or scale up if that fixes it, communicate clearly, and write a blameless post-mortem afterwards.

#### Step by step
1. **Confirm and measure.** Is it fully down or partly? All users or some? Check the health check, the dashboards (error rate, latency, CPU, memory, database) and the logs. Tools: CloudWatch, Grafana, Datadog, Sentry.
2. **Tell people.** Post in the incident channel: "Investigating checkout errors since 01:52." If it's serious, update the status page. Pull in help early; don't be a hero alone.
3. **Ask "what changed?"** Most outages come from a recent **deploy**, a config change, a traffic spike, an expired certificate, a full disk, or a failing dependency (database, payment API, AWS service).
4. **Mitigate fast.**
- Recent deploy → **roll back** to the last good version.
- Overloaded → **scale up** servers or the database, and rate limit.
- A broken feature → turn it off with a **feature flag**.
- A dependency is down → fallback or circuit breaker, plus a clear user message.
- A full disk or memory → restart, free space, then fix the cause.
5. **Verify recovery.** Watch error rates and latency come back to normal, and test the main user flow.
6. **Root cause and post-mortem.** The next day: a timeline, the cause, the impact, why we didn't catch it earlier, and action items (a test, an alert, a limit). It should be **blameless**: fix the process, not blame a person.

#### What helps before it happens
Health checks and **alerts** before users notice, **structured logs with request IDs**, dashboards, runbooks for common failures, quick one-click rollback, and backups that have been tested.

#### Say it in the interview
"My priority is restoring service, not debugging live. I'd confirm the scope from dashboards and logs, inform the team, check what changed, and mitigate by rolling back, scaling or turning off a feature flag. Once it's stable, I'd find the root cause and write a blameless post-mortem with action items like new alerts and tests."`,
    },
    {
      q: 'Our Node.js server\'s memory keeps growing and it crashes or restarts every few hours. How do you find and fix it?',
      a: `**Short answer:** it's most likely a **memory leak**: something keeps references to objects so they're never cleaned up. Confirm it with memory graphs, compare **heap snapshots** to find what's growing, and fix the reference. Restarting only hides it.

#### What a memory leak is
JavaScript frees memory automatically (**garbage collection**) once nothing references an object. A leak is when something still references objects you no longer need, so memory grows until the process runs out (\`JavaScript heap out of memory\`) or the container is killed.

#### Common causes in Node.js
- **Global caches or maps that only grow:** \`const cache = {}\` with no size limit or expiry.
- **Event listeners added again and again** but never removed (Node warns: \`MaxListenersExceededWarning\`).
- **\`setInterval\` or timers** never cleared.
- **Closures** keeping large objects alive.
- Storing per-request data in a module-level array.
- Unclosed database connections or streams.

#### How to find it
1. **Confirm the pattern:** memory goes up steadily, like a staircase, and never comes down, even when traffic drops.
2. **Reproduce** locally with a load test.
3. **Heap snapshots:** run with \`node --inspect\`, open Chrome DevTools → Memory, take a snapshot, send traffic, take another, and **compare**. The object type that keeps growing (and what holds it) points to the leak. \`clinic heapprofiler\` helps too.

#### How to fix it
- Remove the reference: add **limits and expiry** to caches (an LRU cache, or Redis), remove listeners and clear timers, close connections.
- **Short term:** PM2's \`max_memory_restart\` or container memory limits with auto-restart keep it alive while you fix it, but that's a bandage.
- **Monitor** memory and alert before it crashes.

#### Say it in the interview
"Memory growing steadily until a crash is a leak. I'd confirm it on the memory graph, reproduce it under load, and compare heap snapshots in Chrome DevTools to see which objects grow and what holds them. Usually it's an unbounded cache, listeners or timers that aren't cleaned up. Auto-restart buys time, but the fix is removing the reference."`,
    },
    {
      q: 'A deployment broke production for all users. How do you recover, and how do you make deployments safer?',
      a: `**Short answer:** **roll back immediately** to the last working version, then make deployments safer with **CI checks**, **staging**, **canary or blue-green deploys**, **feature flags** and **backward-compatible database changes**.

#### Recover
1. **Roll back first, investigate second.** Redeploy the previous image or build. This only works fast if it's one command or one click.
2. **Be careful with database changes.** If the deploy changed the database, rolling back the code may not be enough. That's why migrations should be backward compatible (see the expand-and-contract question).
3. Find out why it broke and why it wasn't caught, then add a test or check.

#### Make deploys safer
- **CI pipeline:** lint, type check, unit and integration tests and a build on every pull request. Nothing merges if they fail.
- **Staging environment** that mirrors production, with smoke tests after deploy.
- **Blue-green deployment:** run the new version (green) alongside the old (blue), switch traffic over, and switch back instantly if there's a problem.
- **Canary release:** send 5% of traffic to the new version, watch error rates, then increase gradually. A bad release only hurts a few users. Automatic rollback if errors spike.
- **Feature flags:** deploy code switched off, then turn the feature on for internal users, then 10%, then everyone. Turning off a flag is faster than a rollback.
- **Health checks:** the load balancer only sends traffic to new servers that pass \`/health\`, so a broken build never receives users.
- **Small, frequent deploys** are easier to check and roll back than big, rare ones.

#### Say it in the interview
"First roll back to restore service. Then make it hard to repeat: CI with tests on every PR, staging and smoke tests, canary or blue-green releases with automatic rollback, feature flags to switch features off without deploying, and backward-compatible migrations so rollbacks are safe."`,
    },
    {
      q: 'It works on my machine, but fails in production. How do you debug it?',
      a: `**Short answer:** something is **different** between the two environments. List the differences: **config/env variables, data, versions, network, scale and build**, and check them one by one using production logs.

#### Common differences
- **Environment variables:** missing or wrong API keys, a wrong database URL, \`NODE_ENV\`. A missing variable often shows up as \`undefined\` somewhere.
- **Data:** production has real, messy data (nulls, special characters, huge records, old formats) that local test data doesn't.
- **Versions:** a different Node version, or dependency versions that differ because the lock file wasn't used (use \`npm ci\`).
- **Build differences:** minified code, tree-shaking, environment variables baked in at build time (Vite's \`import.meta.env\`), file path letter case (macOS ignores case, Linux doesn't: \`./Header\` vs \`./header\`).
- **Network:** CORS, HTTPS vs HTTP, cookies with \`Secure\` and \`SameSite\`, a proxy or load balancer, firewall or security group rules, DNS.
- **Scale and timing:** many servers (in-memory state), more traffic (race conditions), timeouts.
- **Permissions:** the IAM role in production lacks a permission you have locally.

#### How to debug
1. **Read the production logs and error tracking** (Sentry) for the real error and stack trace. Use **source maps** to see readable code.
2. **Reproduce:** use the same Node version, production config (Docker helps a lot) and a copy of the problem data.
3. **Compare** the env variables and versions side by side.
4. Add logging around the failing part if needed.
5. **Prevent it:** Docker so all environments match, validate required env variables at startup (fail fast if one is missing), and a staging environment that mirrors production.

#### Say it in the interview
"Something differs between environments, so I'd list the usual suspects: env variables, data, versions, build, network settings like CORS and cookies, scale and permissions. I'd start from the production logs and error tracker, reproduce with the same config in Docker, and prevent it with matching environments and env validation at startup."`,
    },
    {
      q: 'A user reports a bug, but you can\'t reproduce it. What do you do?',
      a: `**Short answer:** collect **more context** from the user and from **logs**, find what's different about their situation, and add logging if needed, rather than closing it as "can't reproduce".

#### How to approach it
1. **Get the details:** the exact steps, time, browser and device, account, network, a screenshot or screen recording, and the error message.
2. **Find their request in the logs** with their user ID and time. **Request IDs** and error tracking (Sentry) show their exact error, stack trace and the steps before it (breadcrumbs).
3. **Look for what's different:** their **data** (a special character in their name, a very long list, an old record), their **permissions or role**, their **browser** (Safari quirks), slow network, timezone or language, a feature flag they have, or **timing** (a double click, two tabs).
4. **Try to reproduce in their conditions:** the same browser, throttled network in DevTools, a copy of their data, logging in as a test user with the same role.
5. **If still unknown, add targeted logging** or monitoring around that area and wait for it to happen again.
6. **Once found:** write a failing test, fix it, and check whether other users are affected.
7. **Keep the user updated.**

#### Say it in the interview
"I'd assume it's real and find what's different for that user. I'd get the steps, device and time, find their request in the logs and error tracker using the request ID, check their data, role, browser and timing, reproduce it in their conditions, and if needed add targeted logging until it happens again."`,
    },
    {
      q: 'Our main database server goes down. How should the system be designed so the app keeps working?',
      a: `**Short answer:** remove the **single point of failure**: run the database with **replicas and automatic failover**, keep **tested backups**, and make the app reconnect and degrade gracefully.

#### The tools
- **Replica set / Multi-AZ.** MongoDB replica sets (MongoDB Atlas does this by default) and AWS RDS **Multi-AZ** keep copies of the data on other servers in different data centres (**availability zones**). If the main server (**primary**) dies, a replica is automatically promoted (**failover**), usually within seconds to a minute.
- **Read replicas** take read traffic and spread the load (they can lag slightly behind the primary).
- **Backups and point-in-time recovery.** Replicas copy mistakes too (an accidental delete is replicated instantly), so you also need backups. And **test restoring them** regularly, because an untested backup may not work.
- **App side:** a database driver with automatic reconnect and retry for writes, timeouts, and a connection string that knows all replica members.
- **Graceful degradation.** While the database is down, serve cached data and show "some features are temporarily unavailable" instead of a crash. Queue writes that can wait.
- **Two numbers to know:** **RPO**, how much data you can afford to lose (for example 5 minutes), and **RTO**, how long you can afford to be down (for example 15 minutes). They decide how much redundancy is worth paying for.

#### Say it in the interview
"I'd avoid a single point of failure: a replica set or Multi-AZ database with automatic failover, read replicas for load, regular point-in-time backups that we actually test restoring, and an app that retries, reconnects and degrades gracefully with cached data while the database recovers."`,
    },
  ],
};
