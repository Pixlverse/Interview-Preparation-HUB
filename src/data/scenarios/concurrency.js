// Real-World Scenarios: concurrency and race conditions.
export default {
  id: 'concurrency',
  icon: '⚔️',
  title: 'Race Conditions & Concurrency',
  note: 'Two or more requests touching the same data at the same moment: stock, money, seats, coupons.',
  items: [
    {
      q: 'Big Billion Day sale: only one phone is left and two users click "Buy" at the same moment. How do you make sure only one gets it?',
      a: `**Short answer:** make "check stock and reduce stock" **one atomic step in the database**, so only one request can win. The other user gets a clear "sold out" message.

#### What actually goes wrong
The naive code reads the stock, checks it, then writes it back:
\`\`\`javascript
const product = await Product.findById(id);   // both users read stock = 1
if (product.stock > 0) {                        // both pass the check
  product.stock -= 1;                           // both set stock = 0
  await product.save();                         // two orders, one phone
}
\`\`\`
Both requests read \`stock = 1\` before either one writes. This is a **race condition**: the result depends on timing. It's called **overselling**.

#### How to fix it
- **Atomic conditional update (best first answer).** Put the check inside the update, so the database does both in one step. Only one request can match the condition:
\`\`\`javascript
const updated = await Product.findOneAndUpdate(
  { _id: id, stock: { $gt: 0 } },   // only if stock is still > 0
  { $inc: { stock: -1 } },
  { new: true }
);
if (!updated) return res.status(409).json({ message: 'Sold out' });
\`\`\`
In SQL it's \`UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0\`, then check that 1 row was affected.
- **Row lock (SQL).** \`SELECT ... FOR UPDATE\` inside a **transaction** locks that row, so the second request waits until the first finishes, then sees stock 0. Good when you must do several steps together (reduce stock, create order, apply coupon).
- **Transaction.** A group of database operations that all succeed or all fail. If creating the order fails after stock is reduced, the stock change is rolled back.
- **Reservation with expiry.** Flipkart-style: when you click Buy, the item is **reserved** for 10 minutes while you pay. If payment doesn't finish, a job releases it back to stock. This stops people holding stock forever.

#### What if…
- **The payment fails after we reduced stock?** Release the reservation (add stock back) in the failure handler, plus a scheduled job that frees expired reservations in case the server crashed.
- **Millions of users hit the same product (a "hot row")?** The single row becomes a bottleneck. Put the stock counter in **Redis** and use \`DECR\` (atomic, very fast); if the result is below 0, put it back and say sold out. Or push buy requests into a **queue** and process them one by one, which also gives a fair first-come order.
- **The user double-clicks Buy?** That's a different problem: use an **idempotency key** (see the payment question).

#### Say it in the interview
"The bug is a read-then-write race. I'd make the stock check and decrement one atomic database operation, a conditional update with \`stock > 0\`, so only one request can succeed, and return 'sold out' to the other. For a real flash sale I'd reserve stock with an expiry during payment, and for very high traffic I'd move the counter to Redis or a queue."`,
    },
    {
      q: 'A user double-clicks "Pay" (or the network retries) and gets charged twice. How do you prevent duplicate orders and payments?',
      a: `**Short answer:** use an **idempotency key**, so the same request sent twice is processed only once. Also disable the button on the frontend, but never rely on that alone.

#### What actually goes wrong
The same "create order" request reaches the server twice: a double click, a slow network where the browser or a mobile app retries, or the user pressing back and submitting again. The server treats them as two separate orders.

#### How to fix it
- **Idempotency key.** The client creates a unique ID (a UUID) when the checkout starts and sends it with the request, for example in an \`Idempotency-Key\` header. The server stores it with a **unique index**. If the same key arrives again, the server returns the **first result** instead of creating a new order. "Idempotent" means doing it twice has the same effect as doing it once.
- **Unique constraint in the database.** For example, unique on \`(userId, cartId)\` or on the idempotency key. Even if two requests arrive at exactly the same time, the database rejects the second insert, so it's safe against races too.
- **Frontend guard.** Disable the button and show a spinner after the first click. This fixes most double-clicks, but a determined user, a retry or a script can still send twice, so the server must protect itself.
- **Payment gateways support this too.** Stripe and Razorpay accept an idempotency key or an order ID, so a retried charge doesn't charge the card twice.

#### Example: the double click
Frontend: create the key **once per checkout** (not per click), and disable the button:
\`\`\`javascript
const [key] = useState(() => crypto.randomUUID());   // same key for every click on this checkout
const [paying, setPaying] = useState(false);

async function pay() {
  if (paying) return;
  setPaying(true);
  try {
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ cartId }),
    });
  } finally {
    setPaying(false);
  }
}
// <button disabled={paying} onClick={pay}>{paying ? 'Paying…' : 'Pay'}</button>
\`\`\`
Backend: the key has a **unique index**, so only the first request can create the order:
\`\`\`javascript
// IdempotencyKey schema: { key: { type: String, unique: true }, status, response }
app.post('/api/orders', async (req, res) => {
  const key = req.get('Idempotency-Key');
  try {
    await IdempotencyKey.create({ key, status: 'processing' });   // 2nd click fails here
  } catch (e) {
    if (e.code !== 11000) throw e;                              // 11000 = duplicate key
    const prev = await IdempotencyKey.findOne({ key });
    if (prev.status === 'done') return res.status(200).json(prev.response);  // same result again
    return res.status(409).json({ message: 'Already processing' });
  }
  const order = await createOrderAndCharge(req.body);
  await IdempotencyKey.updateOne({ key }, { status: 'done', response: order });
  res.status(201).json(order);
});
\`\`\`
Click once or five times: **one order, one charge**, and every click gets the same answer.

#### What if…
- **The first request is still running when the second arrives?** Store the key with status \`processing\` first. The second request sees "processing" and returns 409 or waits, instead of starting again.
- **The key store grows forever?** Expire keys after 24 hours, which is longer than any realistic retry window.

#### Say it in the interview
"I'd make the endpoint idempotent: the client sends a unique key per checkout, the server saves it with a unique index and returns the original result for repeats. The button gets disabled too, but the server-side key is the real protection, because retries can come from the network, not just the user."`,
    },
    {
      q: 'Two users edit the same record (a document, a product price, a profile) at the same time, and one person\'s changes silently disappear. How do you fix it?',
      a: `**Short answer:** use **optimistic locking** with a version number, so the second save is rejected instead of overwriting, and the user is told to reload.

#### What actually goes wrong
User A and User B both open the product at version 5. A saves a new price. B, still looking at the old data, saves a new description, and the whole document is overwritten with B's stale copy, so A's price change is lost. This is called a **lost update**.

#### How to fix it
- **Optimistic locking (most common).** Every record has a \`version\` field. When saving, update only if the version is still the one you loaded, and increase it:
\`\`\`javascript
const r = await Product.updateOne(
  { _id: id, version: 5 },
  { $set: { price: 999 }, $inc: { version: 1 } }
);
if (r.modifiedCount === 0) // someone saved first: 409 Conflict, ask user to reload
\`\`\`
It's called "optimistic" because it assumes conflicts are rare and only checks at save time. Mongoose has this built in with \`optimisticConcurrency: true\`.
- **Update only the changed fields.** Sending \`$set: { price }\` instead of the whole document avoids many lost updates when people edit different fields.
- **Pessimistic locking.** Lock the record while one person is editing ("being edited by Rahul"). Safer but worse experience, and you need a timeout in case they close the tab.
- **Real-time collaboration (Google Docs style).** Send small changes over WebSockets and merge them with algorithms like **CRDTs** or operational transforms. That's only needed for true live co-editing.

#### What if…
- **The user gets a conflict?** Show what changed ("someone updated this 2 minutes ago"), let them reload or merge, and never lose what they typed.

#### Say it in the interview
"This is a lost-update problem. I'd add a version field and do optimistic locking: the save only succeeds if the version hasn't changed, otherwise return 409 and ask the user to reload. I'd also update only changed fields. For real-time co-editing I'd look at WebSockets with CRDTs."`,
    },
    {
      q: 'A wallet app: a user with ₹100 sends two ₹100 transfers at the same time and both succeed. How do you stop double spending?',
      a: `**Short answer:** do the balance check and the deduction **atomically in a transaction**, and keep a **ledger** of every transaction instead of only a balance number.

#### What actually goes wrong
Both requests read balance = ₹100, both check "100 ≥ 100", both deduct. The balance becomes -₹100, or ₹0 with ₹200 sent. Money bugs are the most serious kind of race condition.

#### How to fix it
- **Conditional atomic update.** \`UPDATE wallets SET balance = balance - 100 WHERE user_id = 1 AND balance >= 100\`. If 0 rows are updated, reject with "insufficient balance". In MongoDB: \`findOneAndUpdate({ userId, balance: { $gte: 100 } }, { $inc: { balance: -100 } })\`.
- **Transaction across both wallets.** A transfer debits one wallet and credits another. Both must succeed or both fail, so wrap them in one **ACID transaction** (PostgreSQL, or MongoDB with a replica set). ACID means: all-or-nothing, valid data, transactions don't see each other's half-done work, and it survives crashes.
- **Ledger (double-entry).** Store every movement as a row: "-100 from A, +100 to B, transfer #123". The balance is the sum of the ledger, or a cached copy of it. This gives an audit trail and lets you find and fix mistakes. Real fintech systems always do this.
- **Idempotency key** on each transfer, so a retry doesn't send the money twice.
- **Lock order.** When locking two wallets, always lock in the same order (for example, lower ID first) to avoid a **deadlock**, where two transactions wait for each other forever.

#### What if…
- **The server crashes in the middle?** The transaction is rolled back automatically, so no money is lost or created.
- **Something still goes wrong?** A nightly **reconciliation** job checks that each balance equals the sum of its ledger and alerts if not.

#### Say it in the interview
"I'd make the debit a conditional atomic update, so the balance can never go negative, and wrap debit and credit in one transaction. For money I'd always keep a ledger of every movement, use idempotency keys for retries, and run reconciliation to catch any mismatch."`,
    },
    {
      q: 'A coupon is "one use per user" (or "first 100 users only"), but some users manage to use it twice. How do you fix it?',
      a: `**Short answer:** let the **database enforce the rule** with a unique index or an atomic counter, instead of checking in code first and saving later.

#### What actually goes wrong
The code checks "has this user used the coupon?" then creates the order. Two orders placed at the same moment both pass the check before either is saved. Checking first and writing later is always open to a race.

#### How to fix it
- **Unique index.** Create a \`coupon_redemptions\` collection or table with a unique index on \`(couponId, userId)\`. Insert the redemption as part of placing the order. The second insert fails with a duplicate-key error, and you return "coupon already used". This is race-proof, because the database guarantees uniqueness.
- **Global limit ("first 100 users").** Use an atomic conditional counter: \`findOneAndUpdate({ code, used: { $lt: 100 } }, { $inc: { used: 1 } })\`. If nothing matched, the coupon is finished. Redis \`INCR\` also works at high traffic.
- **Transaction.** Redeeming the coupon and creating the order should succeed or fail together, so a failed order frees the coupon again.

#### What if…
- **People create many accounts to reuse it?** That's abuse, not a race. Limit by phone number, card or device, and add verification.

#### Say it in the interview
"Check-then-insert is a race, so I'd let the database enforce it: a unique index on coupon and user, inserted in the same transaction as the order, and for a global limit an atomic conditional increment."`,
    },
    {
      q: 'Two people book the same movie seat (or doctor slot, or hotel room) at the same time. How do you design the booking?',
      a: `**Short answer:** **hold** the seat for a few minutes with an atomic update, confirm it after payment, and release it automatically if payment doesn't happen.

#### What actually goes wrong
Both users see the seat as free and both pay. Now two tickets exist for one seat, which is the same race as the last phone, but the user also needs time to pay.

#### How to fix it
- **Seat states:** \`available → held → booked\`. Clicking the seat runs an atomic update: \`updateOne({ seatId, status: 'available' }, { status: 'held', heldBy: userId, holdExpiresAt: now + 10 min })\`. Only one user's update can match. The other sees "just taken".
- **Confirm after payment:** \`held → booked\`, but only if it's still held by this user.
- **Automatic release:** if payment doesn't finish, the hold expires. Use a scheduled job, a **TTL** (time-to-live) in Redis, or simply treat expired holds as available in the query.
- **Redis lock option:** \`SET seat:42 userId NX EX 600\`. \`NX\` means "only set if it doesn't exist" and \`EX 600\` means "expire in 10 minutes". It's very fast for high-traffic events like a concert sale.
- **Unique constraint** on \`(showId, seatId)\` in the bookings table, as a last safety net.

#### What if…
- **Payment succeeds just after the hold expired and someone else took the seat?** Refund automatically and tell the user clearly. Make the hold a bit longer than the payment timeout to make this rare.

#### Say it in the interview
"I'd use a hold-then-confirm flow: an atomic update moves the seat from available to held with an expiry, payment confirms it, and expired holds go back automatically. A unique constraint on show and seat is the final safety net."`,
    },
  ],
};
