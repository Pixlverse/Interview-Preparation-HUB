// Real-World Scenarios: reliability, queues, notifications and third-party services.
export default {
  id: 'reliability',
  icon: '🔔',
  title: 'Notifications, Queues & Reliability',
  note: 'Things that work "most of the time": notifications, background jobs, payments, external APIs, cron jobs.',
  items: [
    {
      q: 'The notification system in our app works most of the time, but sometimes users don\'t get notifications. How do you investigate and fix it?',
      a: `**Short answer:** first **find where in the chain it is lost** using logs and IDs, then make the system reliable: a **queue with retries**, **status tracking** for each notification, handling **expired device tokens**, and **monitoring**.

#### How a notification travels (every step can fail)
App event (order shipped) → our server creates the notification → **queue** → worker sends it to a provider (**FCM** for Android/web push, **APNs** for iPhone, an email or SMS provider) → the provider delivers it to the device → the phone shows it.

#### Investigate step by step
1. **Find a pattern.** Is it certain users, Android or iPhone, one notification type, certain times (peaks), or after a deploy? "Sometimes" usually means one specific cause.
2. **Trace one missing notification.** Log every step with a **notification ID**: created? queued? sent to the provider? What did the provider reply? This shows exactly where it disappeared.
3. **Common causes:**
- **Fire-and-forget code.** The send call isn't awaited, has no retry, or errors are swallowed in a \`catch\` that does nothing. If the provider has a hiccup, the notification is lost forever.
- **Server restarts.** Notifications waiting in an in-memory array or \`setTimeout\` are lost on every deploy or crash.
- **Expired or invalid device tokens.** The user reinstalled the app or logged in on a new phone. FCM returns "unregistered" and the old token never works again.
- **Provider rate limits.** Sending too fast during peaks gets requests rejected (429).
- **Phone side.** The user turned off notifications, battery saver blocks the app (common on some Android brands), or the app's notification permission was never granted.
- **Bugs.** Wrong user targeting, a timezone bug in scheduled notifications, or a race where the notification is created before the data is saved.

#### How to fix it
- **Durable queue.** Put each notification on a queue (BullMQ with Redis, AWS SQS, RabbitMQ) instead of sending inline. It survives restarts, and workers process it.
- **Retries with exponential backoff.** If sending fails, retry after 1s, 2s, 4s, 8s… with a little randomness. Don't retry permanent errors like an invalid token.
- **Dead-letter queue (DLQ).** After, say, 5 failed attempts, move the message to a separate queue for investigation instead of losing it or retrying forever.
- **Status tracking.** Store each notification with a status: \`pending → sent → delivered/failed\`, plus the error. Support can then answer "why didn't I get it?".
- **Token hygiene.** Save tokens per device, refresh them when the app opens, and delete tokens the provider says are invalid.
- **Idempotency.** Give each notification a unique ID, so a retry doesn't send it twice.
- **In-app notification list.** Save notifications in the database and show them inside the app too, so even if the push is missed, the user can still see it.
- **Fallback channel** for important ones: if push fails, send an email or SMS (an OTP, for example).
- **Monitoring and alerts:** track the success rate per provider and alert when failures go above, say, 2%.

#### Say it in the interview
"I'd first trace a missing notification through each step with a notification ID to find where it's lost. Usually it's fire-and-forget sending, lost in-memory jobs, expired device tokens or provider rate limits. The fix is a durable queue with retries and backoff, a dead-letter queue, status tracking per notification, cleaning invalid tokens, an in-app inbox as backup, and alerts on the failure rate."`,
    },
    {
      q: 'Users sometimes get the same email or notification two or three times. Why, and how do you fix it?',
      a: `**Short answer:** retries cause duplicates. Most queues deliver **"at least once"**, so make the sending **idempotent**: give each message a unique ID and skip it if it was already sent.

#### What actually goes wrong
- A worker sends the email, then crashes **before** marking the job done. The queue thinks it failed and runs it again.
- The provider call times out, but it actually worked. We retry and it's sent twice.
- The same event triggers the notification from two places, or a cron job runs on two servers.

Queues like SQS and Kafka promise **at-least-once** delivery: a message is never lost, but it may come twice. "Exactly once" is very hard in distributed systems, so we aim for "at least once + idempotent handling", which gives the same result.

#### How to fix it
- **Unique message ID** (for example \`order-123-shipped\`). Before sending, check a "sent" record; after sending, save it. A **unique index** on that ID makes the check race-proof.
- **Redis \`SET key NX EX\`** as a quick "already processing or sent" marker with an expiry.
- **Provider idempotency.** Many email and SMS APIs accept an idempotency key, so they deduplicate too.
- **Fix the source.** Make sure only one place creates each notification, and that cron jobs don't run on every server (see the cron question).

#### Say it in the interview
"Queues are at-least-once, so duplicates happen on retries and crashes. I'd make the consumer idempotent: each message has a unique ID, and we record it as sent with a unique index, so the second attempt is skipped."`,
    },
    {
      q: 'Our app calls a third-party API (payments, SMS, maps) that sometimes becomes very slow or goes down, and our app goes down with it. What do you do?',
      a: `**Short answer:** never trust an external service: add **timeouts**, **retries with backoff**, a **circuit breaker**, a **fallback**, and move non-urgent calls to a **queue**.

#### What actually goes wrong
Without a timeout, each request waits 30–60 seconds for the slow API. Requests pile up, connections and memory run out, and now **our** app is down too. This is a **cascading failure**. Blind retries make it worse by hitting a struggling service even harder.

#### The tools, explained
- **Timeout.** Give up after a sensible time (2–5 seconds). A fast failure is better than a frozen request.
- **Retry with exponential backoff and jitter.** Try again after 1s, then 2s, then 4s, with a bit of randomness so all clients don't retry at the same moment. Retry only **temporary** errors (timeouts, 502, 503, 429), never 400-type errors like a bad request. Only retry calls that are safe to repeat, or use an idempotency key.
- **Circuit breaker.** Like a fuse at home. If, say, 50% of calls fail, the circuit "opens" and we **stop calling** the service for 30 seconds and fail immediately (or use a fallback). Then it lets one test call through ("half-open"); if that works, it closes again. This protects both us and them. Node library: **opossum**.
- **Fallback.** Have a backup plan: a second SMS provider, cached map data, "payment is being processed, we'll confirm shortly", or simply hide the feature.
- **Queue.** If the result isn't needed immediately (sending SMS or email, syncing to a CRM), put it on a queue. The user isn't blocked, and the job retries later when the service is back.
- **Bulkhead.** Limit how many calls to that service can run at once, so it can't use up all our resources.

#### What if…
- **It's down for hours?** Show a clear message, keep queueing, alert the team, and check the provider's status page.

#### Say it in the interview
"I'd protect the app from the dependency: short timeouts, retries with exponential backoff only for temporary errors, a circuit breaker that stops calling it when it's failing, a fallback like a second provider or cached data, and a queue for anything that doesn't need an instant answer."`,
    },
    {
      q: 'The user\'s money was deducted, but no order was created in our system. How could this happen and how do you prevent it?',
      a: `**Short answer:** the payment succeeded at the gateway, but **our confirmation step was lost** (a closed browser, a crash, a network error). Don't depend on the browser: use the gateway's **webhook** as the source of truth, verify it, process it idempotently, and run **reconciliation**.

#### What actually goes wrong
The usual flow: our server creates a pending order → the user pays on Razorpay or Stripe → the browser is redirected back → we mark the order paid. If the user closes the tab, loses network, or our server crashes after the payment but before saving, **the money is taken but our order stays pending**, or was never saved at all.

#### How to fix it
- **Create the order first** with status \`pending_payment\`, and pass its ID to the gateway. Then every payment always has an order to attach to.
- **Webhooks.** The gateway calls our server directly (server to server) when payment succeeds, even if the user's browser is gone. Mark the order paid from the webhook, not only from the redirect.
- **Verify the webhook signature.** Check it really came from the gateway (an HMAC signature with a secret); otherwise anyone could fake "payment success".
- **Idempotent processing.** Webhooks can arrive more than once, so check "is this payment already processed?" before acting.
- **Reconciliation job.** Every few minutes, find orders stuck in \`pending_payment\` and ask the gateway's API for their real status. Fix them, or auto-refund payments with no valid order.
- **Outbox pattern** (for advanced setups): save the order change and an "event to publish" in the same database transaction, and a separate process sends the events. That way the database update and the follow-up message can't get out of sync.

#### Say it in the interview
"The browser redirect isn't reliable, so I'd create a pending order before payment, treat the gateway's signed webhook as the source of truth, process it idempotently, and run a reconciliation job that checks stuck orders against the gateway and fixes or refunds them."`,
    },
    {
      q: 'Background jobs (emails, report generation) get lost whenever we deploy or the server restarts. How do you fix it?',
      a: `**Short answer:** the jobs live in the server's memory. Move them to a **durable queue** (BullMQ with Redis, SQS, RabbitMQ) with acknowledgements and retries, and shut down **gracefully** on deploy.

#### What actually goes wrong
Work started with \`setTimeout\`, an in-memory array, or a promise that isn't awaited runs inside the Node process. When the process stops (deploy, crash, autoscaling removing a server), everything in memory is gone and nobody knows it never ran.

#### How to fix it
- **Durable queue.** Add jobs to a queue stored outside the app. Separate **worker** processes take jobs and **acknowledge** them only when finished. If a worker dies mid-job, the job becomes available again and another worker picks it up.
- **Retries and a dead-letter queue** for jobs that keep failing.
- **Graceful shutdown.** On \`SIGTERM\` (sent before a deploy stops a container), stop taking new requests and jobs, finish the current ones, then exit:
\`\`\`javascript
process.on('SIGTERM', async () => {
  server.close();          // stop accepting new HTTP requests
  await worker.close();    // let current jobs finish
  await mongoose.disconnect();
  process.exit(0);
});
\`\`\`
- **Idempotent jobs.** A job may run twice after a crash, so it must be safe to repeat.
- **Monitoring.** Watch queue length, failed jobs and job age (a dashboard like Bull Board), and alert when the queue keeps growing.

#### Say it in the interview
"In-memory jobs die with the process. I'd use a durable queue with workers that acknowledge jobs only when done, retries and a dead-letter queue, idempotent jobs, and graceful shutdown on SIGTERM so deploys don't cut jobs off halfway."`,
    },
    {
      q: 'We have a cron job that sends a daily report, but after scaling to 3 servers, users get the report 3 times. How do you fix it?',
      a: `**Short answer:** every server runs its own copy of the cron. Make sure only **one** runs it: a **distributed lock**, a single **scheduler** service, or a queue's built-in **repeatable jobs**.

#### What actually goes wrong
\`node-cron\` runs inside each app process. With 3 servers (or PM2 cluster mode with 4 processes), the same schedule fires 3 or 4 times.

#### How to fix it
- **Distributed lock.** Before running, try \`SET lock:daily-report 1 NX EX 300\` in Redis. Only the first server gets the lock and runs the job; the others skip. Libraries like **Redlock** do this. Make the expiry longer than the job takes.
- **Queue's repeatable jobs.** BullMQ can schedule a repeatable job; the queue makes sure it's added once, and any one worker processes it.
- **Separate scheduler.** Run cron in one dedicated place: an AWS **EventBridge** schedule that triggers a Lambda or an endpoint, or a single small worker service.
- **Idempotency as a safety net.** Record "report for 9 Nov sent to user X", so even a duplicate run skips users who already got it.

#### What if…
- **The one server running it dies mid-job?** The lock expires and the next run (or a retry) picks it up, and idempotency stops duplicates.

#### Say it in the interview
"Each server fires its own cron. I'd make sure only one instance runs it, using a Redis lock, BullMQ repeatable jobs or a separate scheduler like EventBridge, and keep the job idempotent so a duplicate run can't send twice."`,
    },
    {
      q: 'Marketing wants to send a notification or email to 1 million users at 6 PM. How do you build it so it doesn\'t crash the app?',
      a: `**Short answer:** never loop and send in one request. **Split it into batches** on a **queue**, process them with workers at a **controlled rate** that the provider allows, and track progress and failures.

#### What goes wrong with the naive way
A single API call that loads 1 million users and sends to each will time out, use huge memory, hit provider rate limits (and get blocked), and if it crashes halfway you don't know who got it.

#### How to build it
- **Create a campaign record** with status and counts.
- **Batch the users.** Read users in pages of, say, 1,000 (by ID cursor, not \`skip\`), and add one queue job per batch.
- **Workers send each batch** using the provider's **bulk APIs** (FCM multicast sends to 500 devices per call; email providers have batch sends).
- **Rate control.** Limit how fast workers send to stay under provider limits, using the queue's rate limiter.
- **Retries and a dead-letter queue** per batch; record which users succeeded, so a retry doesn't resend.
- **Progress tracking:** sent, failed and remaining counts on the campaign, and the ability to **pause or cancel**.
- **Respect user choices.** Skip unsubscribed users and those who turned the notification type off. Send in the user's timezone if "6 PM" means local time.
- **Protect the main app.** Workers run separately from the API servers, so users browsing the app aren't affected.

#### Say it in the interview
"I'd make it a background campaign: page through users by cursor, queue batches, send with bulk APIs at a rate the provider allows, retry failed batches idempotently, track progress with pause and cancel, and run the workers separately from the API."`,
    },
  ],
};
