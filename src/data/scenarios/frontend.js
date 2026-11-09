// Real-World Scenarios: real-time features and frontend.
export default {
  id: 'frontend',
  icon: '🖥️',
  title: 'Real-Time & Frontend',
  note: 'Chat, live updates, slow pages, big lists, uploads and UI race conditions.',
  items: [
    {
      q: 'We built a chat feature with WebSockets. It works on one server, but with 3 servers, some messages never reach the other person. Why?',
      a: `**Short answer:** each user's WebSocket is connected to **one specific server**. If the sender is on server A and the receiver is on server B, server A can't reach them. Connect the servers with **Redis pub/sub** (Socket.IO's Redis adapter) so a message published anywhere reaches every server.

#### What actually goes wrong
A WebSocket is a long-lived connection to one server. Server A only knows its own connected users. When A tries \`io.to(receiverId).emit(...)\`, the receiver isn't connected to A, so nothing happens.

#### How to fix it
- **Redis pub/sub adapter.** With \`@socket.io/redis-adapter\`, every server **publishes** messages to Redis and **subscribes** to it. Server B gets the message from Redis and delivers it to its connected user. Pub/sub means: senders publish to a channel, and everyone subscribed gets it.
- **Sticky sessions.** Socket.IO starts with HTTP polling before upgrading to WebSocket, so the load balancer must keep a client on the same server during the handshake.
- **Save messages to the database first,** then deliver. If the receiver is offline or the socket drops, they load missed messages when they reconnect ("give me messages after ID X").
- **Acknowledgements and message IDs.** The client confirms receipt; the server can resend if not, and the client ignores duplicates by ID. Show "sent ✓ / delivered ✓✓".
- **Offline users:** send a **push notification** instead.
- **Reconnection:** the client reconnects automatically with backoff and syncs missed messages.

#### Say it in the interview
"Sockets are tied to one server, so cross-server messages get lost. I'd add the Redis adapter so all servers share messages through pub/sub, use sticky sessions for the handshake, save every message before delivery, and have clients fetch missed messages on reconnect, with push notifications for offline users."`,
    },
    {
      q: 'We need a live dashboard (order status, scores, stock prices). Should we use polling, Server-Sent Events or WebSockets?',
      a: `**Short answer:** it depends on **how often** data changes and **which direction** it flows. Polling for simple or slow updates, **SSE** for server → client streams, **WebSockets** for two-way, frequent messages.

#### The options explained
- **Short polling.** The client asks "anything new?" every N seconds. Simplest and works everywhere, but wasteful (most answers are "no") and updates are delayed by up to N seconds. Fine for "refresh every 30 seconds" dashboards.
- **Long polling.** The client asks, and the server **holds the request open** until there's news or a timeout, then the client asks again. Feels nearly real-time, but it's an older technique.
- **Server-Sent Events (SSE).** One long HTTP connection where the **server pushes** events to the browser. Built-in auto-reconnect (\`EventSource\`), works over normal HTTP, simple to add. **One direction only** (server → client). Great for notifications, live order status, progress bars and streaming AI responses (ChatGPT-style token streaming uses this idea).
- **WebSockets.** A full **two-way** connection. Best for chat, multiplayer games, collaborative editing, and live calls. More work: scaling across servers (Redis pub/sub), reconnection and authentication are your job.

#### How I'd choose
- Updates every minute or so → **polling** (with React Query's \`refetchInterval\`, it's one line).
- Server pushes updates, client just watches → **SSE**.
- Both sides send often, low delay needed → **WebSockets**.

#### What if…
- **A big event, like a cricket score to millions of users?** Don't hold millions of sockets on your own servers. Use a managed service (AWS API Gateway WebSockets, Ably, Pusher), or SSE through a CDN.

#### Say it in the interview
"Polling is simplest and fine for slow-changing data. SSE is ideal when only the server pushes updates, like order status or AI streaming. WebSockets are for two-way, high-frequency data like chat. I'd pick the simplest one that meets the delay needed."`,
    },
    {
      q: 'A page showing 10,000 rows (or a long feed) freezes and lags, especially on low-end phones. How do you fix it?',
      a: `**Short answer:** don't render 10,000 DOM elements. **Paginate or use infinite scroll** from the API, and **virtualize** the list so only the visible rows are rendered. Then check for extra re-renders with the React Profiler.

#### What actually goes wrong
Each row creates several DOM nodes. 10,000 rows can mean 100,000+ nodes, so the first render is slow, scrolling janks, and every state change re-renders the whole list. Low-end phones have slow CPUs and little memory, so it's much worse there.

#### How to fix it
- **Fetch less.** Paginate on the server, or use infinite scroll that loads 20–50 at a time.
- **Virtualization (windowing).** Render only the ~20 rows on screen plus a few extra; as you scroll, rows are reused. Libraries: **react-window**, **TanStack Virtual**. 10,000 rows feel like 30.
- **Stop extra re-renders.** \`React.memo\` on the row component, stable \`key\`s (the item ID, not the array index), stable callbacks with \`useCallback\`, and keep state that changes often (like a hover or input) out of the list parent.
- **Expensive filtering or sorting** → \`useMemo\`, or do it on the server. Use \`useDeferredValue\` or \`useTransition\` so typing in a filter box stays smooth.
- **Images:** lazy loading (\`loading="lazy"\`), correctly sized and modern formats (WebP).
- **Measure on a real slow device** or Chrome DevTools CPU throttling (4–6× slower), not just your laptop.

#### Say it in the interview
"Rendering thousands of DOM nodes is the problem. I'd paginate or infinite-scroll from the API, virtualize the list with react-window so only visible rows render, memoize rows with stable keys, and test with CPU throttling to match low-end phones."`,
    },
    {
      q: 'Users upload large videos or files (1–2 GB) and uploads keep failing or slow down the server. How do you design it?',
      a: `**Short answer:** don't send big files through your Node server. Use **pre-signed URLs** so the browser uploads **directly to S3**, in **chunks** (multipart upload) that can **resume** after a failure.

#### What actually goes wrong
Sending a 2 GB file through the API ties up the server's memory, bandwidth and a connection for minutes. One network blip near 95% means starting again, and a few uploads at once can slow the whole app.

#### How to build it
- **Pre-signed URL.** The client asks our API "I want to upload video.mp4". The API checks permission and returns a **temporary, signed S3 URL** (valid for, say, 15 minutes). The browser uploads straight to S3. Our server never touches the file bytes.
- **Multipart upload.** Split the file into parts (for example 10 MB each), upload several in parallel, and **retry only failed parts**. If the connection drops, resume from the last finished part.
- **Progress bar** from the upload events.
- **Validate:** check type and size before issuing the URL, and scan for malware if needed.
- **After upload:** S3 triggers an event (or the client confirms), and a background job processes the file: thumbnails, video transcoding to smaller formats, virus scan. Mark it ready when done.
- **Serve through a CDN** (CloudFront), with private files via signed URLs.

#### Say it in the interview
"I'd keep large files off the API server: the API gives a pre-signed URL, the browser uploads directly to S3 using multipart upload so failed chunks retry and uploads resume, and an S3 event triggers background processing. Files are then served through a CDN."`,
    },
    {
      q: 'In a search box, results sometimes show for an older search term instead of what the user typed last. Why?',
      a: `**Short answer:** it's a **race condition on the frontend**: responses come back **out of order**. The slower response for "ph" arrives after the faster one for "phone" and overwrites it. **Cancel old requests** or ignore stale responses, and **debounce** typing.

#### What actually goes wrong
The user types "p", "ph", "phone", and a request goes out for each. The network doesn't guarantee order. If the "ph" request is slow, it comes back last and \`setResults\` shows "ph" results while the box says "phone".

#### How to fix it
- **Cancel the previous request** with \`AbortController\` when a new one starts:
\`\`\`javascript
useEffect(() => {
  const controller = new AbortController();
  fetch('/api/search?q=' + query, { signal: controller.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((e) => { if (e.name !== 'AbortError') setError(e); });
  return () => controller.abort();   // runs when query changes
}, [query]);
\`\`\`
- **Or ignore stale responses:** keep the latest query in a ref and only set results if the response matches it.
- **Debounce** (about 300 ms), so far fewer requests are sent at all.
- **Use React Query or SWR,** which key results by query and handle this for you.

#### Say it in the interview
"Responses can arrive out of order, so an old slow response overwrites the new one. I'd abort the previous request with AbortController in the effect cleanup, debounce input, or use React Query, which handles it by keying data by the query."`,
    },
    {
      q: 'After a user updates something, the UI still shows old data until they refresh the page. How do you fix it?',
      a: `**Short answer:** the frontend cache wasn't updated after the change. After a successful mutation, **invalidate or update the cached data** (React Query \`invalidateQueries\`, RTK Query tags), or use an **optimistic update**.

#### What actually goes wrong
The list was fetched and stored (in state, Redux or the React Query cache). The edit was saved on the server, but nothing told the list to refetch, so it keeps showing the old copy. Sometimes the cause is the API too: an HTTP or CDN cache returning an old response.

#### How to fix it
- **Invalidate after mutation.** In React Query: \`onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] })\` refetches anything showing orders. In RTK Query: \`providesTags\` and \`invalidatesTags\`.
- **Update the cache directly** with the response from the server (\`setQueryData\`), with no extra request.
- **Optimistic update.** Show the change **immediately**, before the server confirms, and roll back if it fails. It feels instant (like a "like" button).
- **Check HTTP caching:** API responses for user data should have \`Cache-Control: no-store\` or a short lifetime, so the browser or CDN doesn't serve old ones.
- **Other tabs or users changed it?** Refetch on window focus (React Query does this by default), or push updates with WebSockets or SSE.

#### Say it in the interview
"The client cache isn't refreshed after the mutation. I'd invalidate the related queries on success, or update the cache from the response, use optimistic updates where instant feedback matters, and make sure API responses aren't being cached by the browser or CDN."`,
    },
  ],
};
