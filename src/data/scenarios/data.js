// Real-World Scenarios: data and databases.
export default {
  id: 'data',
  icon: '🗄️',
  title: 'Data & Database',
  note: 'Slow queries, big tables, caches that go stale, counters, exports and changing the schema safely.',
  items: [
    {
      q: 'The "orders" list page was fast when we launched. Now we have 5 million orders and it takes 8 seconds. How do you fix it?',
      a: `**Short answer:** find the slow query with \`explain()\`, add the right **index**, use **pagination** (preferably cursor-based), and return only the fields the page needs.

#### What actually goes wrong
With little data, everything is fast. As the table grows, a query without a suitable index does a **full scan**: it reads all 5 million rows to find one user's 20 orders. Loading every order at once, or using big \`skip\` values, makes it worse.

#### How to fix it
- **Measure.** Run the query with \`.explain('executionStats')\` in MongoDB or \`EXPLAIN ANALYZE\` in PostgreSQL. If you see \`COLLSCAN\` or "Seq Scan" and "documents examined: 5,000,000", it's missing an index.
- **Index.** An index is like the index at the back of a book: the database jumps straight to the matching rows instead of reading every page. For "this user's orders, newest first": \`db.orders.createIndex({ userId: 1, createdAt: -1 })\`. Order matters in a **compound index**: put equality fields first, then sort fields.
- **Pagination.** Never return everything; return 20 at a time.
- **Offset pagination** (\`skip(100000).limit(20)\`) still reads and throws away 100,000 rows, so deep pages are slow.
- **Cursor pagination** ("give me 20 orders older than the last one I saw": \`find({ userId, createdAt: { $lt: lastSeen } }).limit(20)\`) uses the index and is fast on any page. Best for infinite scroll.
- **Projection.** Select only the needed fields, not huge nested arrays the page doesn't show.
- **Caching** for results that are read often and change rarely.
- **Bigger scale:** **archive** old orders to a separate table or cold storage, and use **read replicas** for read-heavy pages.

#### What if…
- **Too many indexes?** Every index slows down writes and uses memory. Add indexes for real, frequent queries only, and remove unused ones.

#### Say it in the interview
"It's slow because the data grew and the query is probably scanning everything. I'd confirm with explain, add a compound index matching the filter and sort, switch to cursor-based pagination, return only the needed fields, and cache or archive if it's still heavy."`,
    },
    {
      q: 'We added Redis caching. Now users sometimes see old data after they update something (an old price, an old profile photo). How do you fix it?',
      a: `**Short answer:** the cache wasn't updated when the data changed. **Delete (invalidate) the cache key when you write**, keep a sensible **TTL** as a safety net, and decide where slightly stale data is acceptable and where it isn't.

#### What actually goes wrong
We cache \`product:42\` for 1 hour. The admin changes the price in the database, but the cache still holds the old one, so users see the old price for up to an hour. There's a famous saying: there are only two hard things in computer science, cache invalidation and naming things.

#### How to fix it
- **Cache-aside pattern (the common one).** Read: check the cache, and on a miss read the database and store the result. **Write: update the database, then delete the cache key.** The next read loads fresh data.
- **Delete, don't update, the cache on write.** Deleting avoids races where two writes update the cache in the wrong order.
- **TTL (time to live).** Every key expires automatically after some time, so even if invalidation is missed, stale data doesn't live forever.
- **Don't cache what must be exact.** Show prices, stock and balances from the database (or a very short TTL) at checkout. A product list can be a few minutes old; the payment amount cannot.
- **Several servers with in-memory caches?** Use Redis **pub/sub** to tell all servers to clear the key, or use only Redis.
- **Browser and CDN cache** (the old profile photo case): use **versioned URLs** like \`avatar.jpg?v=3\` or a new file name, so the browser fetches the new file.

#### Say it in the interview
"The cache isn't invalidated on writes. I'd use cache-aside: on update, write to the database and then delete the cache key, keep a TTL as a safety net, avoid caching data that must be exact like the checkout price, and use versioned URLs for files cached by the browser or CDN."`,
    },
    {
      q: 'Search on our product list (or candidate list) is very slow and doesn\'t handle typos. How do you improve it?',
      a: `**Short answer:** a \`LIKE '%word%'\` or regex search can't use normal indexes. Use a **text index** for simple needs, and a **search engine** (Elasticsearch, OpenSearch, MongoDB Atlas Search) for typos, ranking and filters. On the frontend, **debounce** the input.

#### What actually goes wrong
\`{ name: { $regex: 'iphone', $options: 'i' } }\` or \`LIKE '%iphone%'\` must check every row, because the word could be anywhere. With lots of data, and a request on every keystroke, it gets slow fast. It also can't match "iphnoe" to "iPhone".

#### How to fix it
- **Debounce on the frontend.** Wait about 300 ms after the user stops typing before calling the API, and cancel older requests (\`AbortController\`). This cuts requests from one per keystroke to one per pause.
- **Text index.** MongoDB \`createIndex({ name: 'text', description: 'text' })\` with \`$text\` search, or PostgreSQL full-text search (\`tsvector\`). They're fast for word matches but weak on typos.
- **Prefix search** ("starts with") can use a normal index: \`^iph\`.
- **Search engine.** Elasticsearch, OpenSearch or Atlas Search build an **inverted index** (word → list of documents) and support **fuzzy matching** for typos, ranking by relevance, autocomplete and filters together. Keep it in sync with the main database through events or change streams.
- **Cache popular searches.**
- **For meaning, not just words** ("cheap phone for my mom"), use **vector search with embeddings**, as in AI-powered search.

#### Say it in the interview
"Regex or LIKE searches scan everything. I'd debounce on the client, use a text index for simple word search, and move to a search engine like Elasticsearch or Atlas Search when we need typo tolerance, ranking and autocomplete, kept in sync from the main database."`,
    },
    {
      q: 'We need to add a new required column (or rename a field) on a table with 50 million rows, without downtime. How?',
      a: `**Short answer:** don't do it in one big step. Use the **expand → migrate → contract** approach: add the new field in a backward-compatible way, backfill in batches, switch the code, then remove the old one later.

#### What actually goes wrong
\`ALTER TABLE\` with a default on a huge table, or a script that updates 50 million documents at once, can **lock the table** for minutes or hours. And if new code expects the new field while old code is still running during the deploy, one of them breaks.

#### How to do it safely
1. **Expand.** Add the new column as **nullable** (no lock-heavy rewrite). Deploy code that **writes to both** old and new fields, and reads the old one.
2. **Backfill in batches.** A background script updates, say, 1,000 rows at a time with short pauses, so the database stays responsive. It can be resumed if it stops.
3. **Switch reads.** Deploy code that reads the new field. Check everything works.
4. **Contract.** Once nothing uses the old field, stop writing it and drop it in a later release. Then add the NOT NULL constraint if needed.

Every step can be rolled back on its own, and old and new code work at the same time, which matters because during a deploy both versions run together.

#### Extra points
- Test the migration on a **copy of production data** first to see how long it takes.
- In PostgreSQL, create indexes with \`CREATE INDEX CONCURRENTLY\` so they don't block writes.
- **Take a backup** before starting.

#### Say it in the interview
"I'd use expand-and-contract: add the field as nullable, write to both, backfill in small batches, switch reads, and only then remove the old field. Each step is backward compatible and reversible, so there's no downtime and no big table lock."`,
    },
    {
      q: 'A viral post gets thousands of likes or views per second, and updating the counter in the database is slowing everything down. What do you do?',
      a: `**Short answer:** every like updates the **same row** (a "hot row"), so they queue behind each other. Count in **Redis** (very fast atomic increments) and write the total to the database **in batches**, or store each like separately and count asynchronously.

#### What actually goes wrong
\`UPDATE posts SET likes = likes + 1 WHERE id = 42\` thousands of times per second: each update locks that row briefly, so they wait in line. The database CPU rises and other queries slow down too.

#### How to fix it
- **Redis counter.** \`INCR post:42:likes\` is atomic and handles a huge number of operations per second in memory. A background job copies the count to the database every few seconds.
- **Batch writes.** Collect increments in memory or a queue and write \`likes = likes + 250\` once instead of 250 separate updates.
- **Store likes as separate records** (\`userId, postId\` with a unique index, so each user likes once) and update the visible count asynchronously.
- **Sharded counters** at very large scale: split one counter into 10 sub-counters and sum them when reading.
- **It's OK to be approximate.** Showing "12.4K likes" a few seconds late is fine. This is an **eventual consistency** decision: the number becomes correct shortly, not instantly. That's a trade-off you should say out loud.

#### Say it in the interview
"It's a hot-row problem. Exact real-time counts aren't needed for likes, so I'd count in Redis with atomic increments and flush to the database in batches, keep each like as its own record with a unique index to stop double likes, and accept a few seconds of delay."`,
    },
    {
      q: 'An admin wants to export 2 million records to CSV/Excel, and the request times out or crashes the server. How do you build it?',
      a: `**Short answer:** make it an **async background job** that **streams** data in chunks into a file on **S3**, then notifies the user with a download link.

#### What actually goes wrong
The API loads 2 million records into memory, builds a huge file, and only then responds. It runs out of memory, or the request hits the load balancer timeout (often 30–60 seconds), and the admin clicks again, starting a second export.

#### How to build it
- **Start a job.** \`POST /exports\` creates an export record (\`status: pending\`), puts a job on a queue and immediately returns the export ID.
- **Stream, don't load.** The worker reads with a **database cursor** (\`Model.find().cursor()\`), converts each row to CSV and **streams** it to S3 (multipart upload). Memory stays small no matter how many rows there are.
- **Progress and notification.** Update progress, and when done set \`status: ready\` with a **pre-signed S3 URL** (a temporary, secure download link). Notify by email, an in-app notification or a "your export is ready" message.
- **Prevent duplicates.** If the same export is already running, return the existing one.
- **Use a read replica** so the export doesn't slow the main database.
- **Limits and permissions.** Check the admin may see this data, and log who exported what (it's sensitive).

#### Say it in the interview
"Large exports shouldn't run inside a request. I'd queue a background job that streams rows with a database cursor into S3, track its status, and give the user a pre-signed download link when it's ready, reading from a replica so the app isn't affected."`,
    },
  ],
};
