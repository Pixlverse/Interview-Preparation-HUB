// Real-World Scenarios: traffic, load and scaling.
export default {
  id: 'traffic',
  icon: '🌊',
  title: 'Traffic & Scaling',
  note: 'Lots of requests at once: concurrency in Node, rate limiting, spikes, caching, autoscaling.',
  items: [
    {
      q: '10,000 requests hit our Node.js app at the same time. What happens, and how do you handle it?',
      a: `**Short answer:** first find **where** it breaks: the server, the database or an external API. Then scale the app horizontally behind a **load balancer**, cache what you can, protect the database with **connection pooling**, and move slow work to a **queue**.

#### What actually happens
Node.js runs JavaScript on **one thread** with an **event loop**. While waiting for the database or network, it serves other requests, so one Node process can handle thousands of slow I/O requests at once. Problems start when:
- **CPU-heavy code** (big loops, image resizing, large JSON parsing) blocks the event loop, so every request waits.
- **The database** gets 10,000 queries at once and slows down. Usually the database is the real bottleneck, not Node.
- **Memory** fills up, or responses queue until requests time out.

#### How to handle it
- **Measure first.** Use a load test (k6, Artillery or autocannon) and monitoring to see which part is slow: CPU, memory, database time or an external call.
- **Use all CPU cores.** One Node process uses one core. Run one process per core with **PM2 cluster mode** or Node's \`cluster\` module, or several containers.
- **Horizontal scaling + load balancer.** Run many copies of the app. A **load balancer** (AWS ALB, Nginx) spreads requests across them. Keep the app **stateless** (sessions in Redis or a JWT, files in S3), so any copy can serve any user. **Autoscaling** adds copies when CPU or request count rises.
- **Caching.** Store frequent, rarely changing results (product lists, config) in **Redis** or memory, so most requests never reach the database. Use a **CDN** for images, JS and CSS.
- **Database protection.** A **connection pool** reuses a fixed number of connections instead of opening one per request. Add **indexes** for the slow queries, and **read replicas** for read-heavy traffic.
- **Queue slow work.** Emails, PDFs and notifications go to a **queue** (BullMQ, SQS) and are handled by background workers. The API replies immediately.
- **Rate limiting** to stop one client or bot from taking all the capacity.
- **Worker threads** for CPU-heavy work that must happen in Node.

#### What if…
- **It still can't keep up?** Fail gracefully: return 429 or 503 quickly with a "try again" message instead of letting everything hang, and use a waiting room for planned spikes.

#### Say it in the interview
"Node handles many concurrent I/O requests well, so I'd first find the real bottleneck with a load test, usually the database. Then: cluster mode and horizontal scaling behind a load balancer with a stateless app, Redis caching and a CDN, connection pooling and indexes, queues for slow work, and rate limiting to protect it all."`,
    },
    {
      q: 'One user or bot is spamming our API with thousands of requests. What is rate limiting and how would you add it?',
      a: `**Short answer:** **rate limiting** caps how many requests one client can make in a time window, for example 100 per minute per user. Extra requests get **429 Too Many Requests**. In a multi-server app, store the counts in **Redis**.

#### Why it matters
Without it, one bot, a buggy client in a retry loop or an attacker can use up all the server or database capacity, so real users get slow responses or errors. It also blocks **brute-force** login attempts and protects paid APIs (SMS, OpenAI) from running up a bill.

#### How to add it
- **Simple:** \`express-rate-limit\` middleware: \`rateLimit({ windowMs: 60_000, max: 100 })\`. It counts in memory.
- **Multiple servers:** in-memory counts don't work, because each server has its own count. Use a **Redis store**, so all servers share one counter per user.
- **Limit by the right key:** user ID or API key for logged-in users, IP address for anonymous ones. Use stricter limits on sensitive routes: login (5 per minute), OTP (3 per 10 minutes), signup.
- **Response:** status **429** with a \`Retry-After\` header, so well-behaved clients know when to try again.
- **At the edge:** API Gateway, Nginx or Cloudflare can rate limit before requests even reach Node, which is cheaper and also protects against bigger attacks (DDoS).

#### The common algorithms
- **Fixed window:** count per minute, reset at :00. Simple, but allows a burst at the boundary (100 at 0:59 + 100 at 1:00).
- **Sliding window:** looks at the last 60 seconds from now. Smoother and fairer.
- **Token bucket:** a bucket refills at, say, 10 tokens per second, and each request uses one. It allows short bursts but limits the average. API Gateway and Stripe use this idea.

#### What if…
- **Real users behind one office IP get blocked?** Prefer limiting by user ID after login, and give higher limits to authenticated users.
- **Redis goes down?** Decide: **fail open** (allow requests, so availability matters more) or **fail closed** (block, used for login or OTP).

#### Say it in the interview
"Rate limiting caps requests per client per time window and returns 429 after the limit. I'd use middleware backed by Redis so every server shares the counts, limit by user ID or IP with stricter limits on login and OTP, and also limit at the gateway or CDN for bigger attacks."`,
    },
    {
      q: 'A flash sale starts at 12:00 and traffic jumps 50× in one minute. Autoscaling is too slow. What do you do?',
      a: `**Short answer:** plan for it before 12:00: **pre-scale**, **cache** everything static, put a **waiting room or queue** in front of checkout, and turn off non-essential features. Autoscaling alone reacts too late.

#### What actually goes wrong
Autoscaling notices high CPU, then takes a few minutes to start new servers. By then the existing servers are overloaded, requests time out, users refresh (even more traffic), and the database collapses. It's a planned spike, so it should be handled with planning.

#### How to handle it
- **Pre-scale.** Increase server count and database capacity an hour before the sale (scheduled scaling), then scale down after.
- **Cache and CDN.** The product page, images and prices are the same for everyone, so serve them from a **CDN** and Redis. Most traffic never reaches your servers.
- **Virtual waiting room.** Let users in at a rate the system can handle ("You are #4,213 in line"). Ticketing sites and big sales use this. It's far better than everyone getting errors.
- **Queue the orders.** Accept the "buy" request quickly, put it into a **queue**, and process orders at a steady rate. The user sees "order being confirmed".
- **Stock in Redis.** Atomic \`DECR\` on a Redis counter handles the stock race much faster than the main database.
- **Graceful degradation.** Turn off heavy, non-critical features with **feature flags** during the sale: recommendations, reviews, "people also bought". Keep checkout working.
- **Rate limiting** per user and bot protection, because bots love flash sales.
- **Load test beforehand** at 2–3× the expected peak.

#### What if…
- **Something fails anyway?** Return a friendly "high demand, please retry in a moment" (429/503) quickly, rather than slow timeouts. Fast failures are better than a frozen site.

#### Say it in the interview
"For a planned spike I wouldn't rely on autoscaling. I'd pre-scale, serve product pages from a CDN and cache, use a waiting room and a queue for orders, keep stock in Redis, rate limit bots, and turn off non-critical features. And load test it beforehand."`,
    },
    {
      q: 'A popular cache key expires and suddenly thousands of requests hit the database at once. What is this and how do you prevent it?',
      a: `**Short answer:** it's a **cache stampede** (also called the "thundering herd"). Prevent it by letting **only one request rebuild** the cache while others wait or get the old value, and by **adding randomness to expiry times**.

#### What actually goes wrong
The homepage data is cached for 5 minutes. When it expires, every request in that moment sees a cache miss and runs the same heavy database query. Thousands of identical queries hit the database at once, and it slows down or crashes, sometimes taking the whole site with it.

#### How to fix it
- **Lock while rebuilding.** The first request that misses takes a short lock (\`SET lock:home 1 NX EX 10\` in Redis) and rebuilds the cache. Others wait briefly and read the new value, or get the old value.
- **Serve stale while refreshing.** Keep the old value a little longer and refresh it in the background. Users get slightly old data instantly instead of everyone waiting. This is also called **stale-while-revalidate**.
- **Random expiry (jitter).** If many keys are set at the same time with the same expiry, they all expire together. Use 5 minutes ± a random 30 seconds to spread it out.
- **Refresh early.** For very hot keys, a background job refreshes the cache before it expires, so it never misses.
- **Request coalescing.** Within one server, if 100 requests want the same key, run one query and share the result (a shared promise).

#### What if…
- **Redis itself goes down?** All traffic falls through to the database. Have a small in-memory cache too, and rate limit, so the database survives.

#### Say it in the interview
"That's a cache stampede. I'd make sure only one request rebuilds the value using a lock, serve the stale value meanwhile, add random jitter to expiry so keys don't expire together, and refresh the hottest keys in the background."`,
    },
    {
      q: 'One API endpoint is very slow and the whole Node.js app becomes slow for everyone. Why, and how do you fix it?',
      a: `**Short answer:** usually something is **blocking the event loop** (CPU-heavy code) or the endpoint is **using up a shared resource** (database connections). Move heavy work off the main thread or to a queue, and add timeouts and limits.

#### What actually goes wrong
- **Blocking the event loop.** Node runs your JavaScript on one thread. If one request does a 3-second CPU job (big loop, sorting a huge array, \`JSON.parse\` of a 50 MB file, sync functions like \`fs.readFileSync\`, heavy crypto), **no other request can run** during those 3 seconds. The whole app freezes.
- **Pool exhaustion.** The slow endpoint runs a slow query. If the pool has 10 connections and all 10 are busy with slow queries, every other request waits for a connection.
- **Waiting on a slow external API** with no timeout, so requests pile up and memory grows.

#### How to fix it
- **Find it:** check response times per route, measure event loop lag (\`perf_hooks.monitorEventLoopDelay\`), and use \`clinic.js\` or \`--prof\` to see which function uses the CPU.
- **CPU work:** move it to **worker threads**, or to a **background job queue** (BullMQ) that returns a job ID. The client polls for the result or gets notified. Use async versions of functions, and stream large files instead of loading them whole.
- **Slow queries:** add an **index**, use pagination, select only the needed fields. Keep slow reports in a separate pool or on a read replica.
- **Timeouts** on every external call and database query, so one slow dependency can't hold requests forever.
- **Bulkhead.** Give risky work its own resources (separate worker or pool), so it can't sink everything else, like the separate compartments in a ship.

#### Say it in the interview
"In Node one slow request can slow everyone if it blocks the event loop or uses up the connection pool. I'd measure event loop lag and slow queries to find which one it is, move CPU work to worker threads or a queue, fix the query with indexes and pagination, and add timeouts so one slow dependency can't hold the whole app."`,
    },
    {
      q: 'Our app works fine on one server, but when we add a second server behind a load balancer, users get logged out randomly. Why?',
      a: `**Short answer:** the app is **stateful**: sessions (or uploads, or cache) are stored in one server's memory. The load balancer sends the next request to the other server, which doesn't know the user. Make the app **stateless** by moving that state to Redis, the database or S3.

#### What actually goes wrong
Server A stores the session in its memory (the default for \`express-session\`). The next request goes to server B, which has no such session, so the user looks logged out. The same thing happens with files saved to local disk, in-memory caches and in-memory rate-limit counts.

#### How to fix it
- **Shared session store:** keep sessions in **Redis** (\`connect-redis\`), so every server sees the same sessions.
- **Or use JWTs:** the token carries the user info and is verified with a secret, so no server needs to remember anything.
- **Files:** upload to **S3** (or similar), not the local disk.
- **Cache and counters:** Redis, shared by all servers.
- **Sticky sessions** (the load balancer always sends a user to the same server) is a quick fix, but it spreads load unevenly, and users still lose sessions when that server restarts or scales down. Use it only as a temporary step.

#### Say it in the interview
"The app keeps state in one server's memory. To scale horizontally the servers must be stateless: sessions in Redis or a JWT, files in S3, caches and counters in Redis. Sticky sessions hide the problem but don't fix it."`,
    },
  ],
};
