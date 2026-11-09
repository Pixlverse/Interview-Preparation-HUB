// Real-World Scenarios: security and abuse.
export default {
  id: 'security',
  icon: '🔐',
  title: 'Security & Abuse',
  note: 'Attacks and misuse that happen to every real app: brute force, OTP abuse, data leaks, stolen tokens and keys.',
  items: [
    {
      q: 'Someone is trying thousands of passwords on our login page. How do you stop it?',
      a: `**Short answer:** **rate limit** login attempts per account and per IP, add **increasing delays or a temporary lock**, show a **CAPTCHA** after a few failures, and encourage **2FA**. Also keep error messages vague and hash passwords properly.

#### What's happening
A **brute-force** attack tries many passwords on one account. **Credential stuffing** tries email/password pairs leaked from other websites, because people reuse passwords. Both send huge numbers of login requests.

#### How to stop it
- **Rate limiting** on \`/login\`: for example 5 attempts per minute per account **and** per IP, stored in Redis so all servers share it.
- **Progressive delay or temporary lock.** After 5 failures, wait 1 minute; after 10, 15 minutes. Avoid locking accounts permanently, because attackers could then lock out real users on purpose.
- **CAPTCHA** (reCAPTCHA, hCaptcha, Cloudflare Turnstile) after a few failures, to stop bots.
- **Same error message** for "wrong email" and "wrong password" ("Invalid email or password"), so attackers can't find which emails exist.
- **Strong password hashing** with **bcrypt or argon2** (slow by design), so even a leaked database is hard to crack.
- **2FA / OTP** and alerts like "new login from a new device".
- **Monitoring:** alert on spikes in failed logins. A **WAF** (web application firewall) or Cloudflare can block known bad IPs.

#### Say it in the interview
"I'd rate limit login per account and per IP in Redis, add increasing delays and a CAPTCHA after a few failures, return the same generic error message, hash passwords with bcrypt, offer 2FA, and alert on spikes in failed logins."`,
    },
    {
      q: 'Our SMS OTP bill suddenly went up 20× in one day, with OTPs going to random numbers in other countries. What\'s happening and how do you stop it?',
      a: `**Short answer:** it's **SMS pumping (toll fraud)**: bots trigger OTPs to premium numbers and the attackers earn a share of the SMS cost. Stop it with **rate limits**, **country restrictions**, **CAPTCHA**, and **spending alerts**.

#### What's happening
The "send OTP" endpoint is public and costs money every time. Attackers script it to send thousands of OTPs to numbers they control in expensive countries. Nobody ever enters the OTP, but you pay for every SMS.

#### How to stop it
- **Rate limit** per phone number (3 per 10 minutes), per IP and per device, plus a global hourly cap.
- **Allow only the countries you serve.** An Indian app may only need +91.
- **CAPTCHA or bot detection** before sending an OTP.
- **Watch the conversion rate.** Real users enter most OTPs. If many OTPs are sent but almost none verified, block and alert.
- **Budget alerts** with the SMS provider (Twilio has fraud protection features like Verify Fraud Guard) and in your own monitoring.
- **Cheaper channels:** WhatsApp, email OTP or an authenticator app where possible.
- **OTP basics:** short expiry (5 minutes), a limited number of wrong tries, stored hashed, single use.

#### Say it in the interview
"That pattern is SMS pumping fraud. I'd rate limit OTP sends per number, IP and device, restrict to the countries we serve, add a CAPTCHA, alert when the send-to-verify ratio drops, and set spending alerts with the provider."`,
    },
    {
      q: 'A user changed the order ID in the URL from /orders/1001 to /orders/1002 and saw someone else\'s order. What is this bug and how do you fix it?',
      a: `**Short answer:** it's **IDOR** (Insecure Direct Object Reference), a type of **broken access control**, which is #1 on the OWASP Top 10. The API checks that the user is **logged in** but not that the order **belongs to them**. Every query must check ownership.

#### What actually goes wrong
\`\`\`javascript
// Bad: any logged-in user can read any order
const order = await Order.findById(req.params.id);
\`\`\`
**Authentication** (who are you?) passed, but **authorization** (are you allowed to see this?) was never checked.

#### How to fix it
- **Scope every query to the user:**
\`\`\`javascript
const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
if (!order) return res.status(404).end();   // 404, so we don't confirm it exists
\`\`\`
- **Role checks** for admins and staff, done in **middleware**, so they aren't forgotten route by route.
- **Never trust IDs from the client** for ownership, such as a \`userId\` in the request body. Take the user from the verified token.
- **Random IDs (UUIDs)** make guessing harder, but they **don't replace** the ownership check.
- **Tests** for "user A cannot read, edit or delete user B's data" on every resource.
- **Multi-tenant apps** (one database, many companies): always filter by \`tenantId\` as well. In OCTAGNT-style systems, a recruiter from company A must never see company B's candidates.

#### Say it in the interview
"That's IDOR, broken access control. The fix is to check ownership on every request: query by both the ID and the logged-in user's ID, put role and tenant checks in middleware, never trust a user ID from the client, and add tests that one user can't access another's data."`,
    },
    {
      q: 'A user\'s JWT was stolen (or they clicked "log out from all devices"). JWTs are valid until they expire, so how do you stop the stolen token from working?',
      a: `**Short answer:** use **short-lived access tokens** (5–15 minutes) plus **refresh tokens** stored in the database, so you can **revoke** them. For instant blocking, keep a **denylist** in Redis or a **token version** on the user.

#### The problem
A JWT is checked using its signature alone; the server doesn't look anything up. That's what makes it fast and stateless, but it also means the server can't "cancel" a token. A stolen token with a 7-day expiry works for 7 days.

#### How to fix it
- **Short access token + refresh token.** The access token lives 15 minutes. The **refresh token** (long-lived, stored in the database, sent in an **httpOnly, secure cookie** so JavaScript can't read it) gets new access tokens. Logging out or revoking deletes the refresh token, so the attacker has at most 15 minutes.
- **Refresh token rotation.** Every refresh gives a new refresh token and invalidates the old one. If an old one is used again, it was stolen, so revoke the whole session.
- **Denylist for instant revoke.** Store the token's ID (\`jti\`) in Redis until it would expire, and check it on each request. That's one fast lookup.
- **Token version.** Store \`tokenVersion\` on the user and put it in the JWT. "Log out of all devices" or a password change increments it, and older tokens are rejected.
- **Reduce theft in the first place:** HTTPS only, httpOnly cookies instead of localStorage (protects against XSS stealing tokens), and a strong CSP.

#### Say it in the interview
"JWTs can't be cancelled by themselves, so I'd keep access tokens short-lived with refresh tokens in an httpOnly cookie stored server-side, rotate refresh tokens, and for instant revocation use a Redis denylist or a token version on the user that 'log out everywhere' increments."`,
    },
    {
      q: 'A developer accidentally pushed an AWS key (or API key) to a public GitHub repo. What do you do, step by step?',
      a: `**Short answer:** **revoke and rotate the key immediately**, because deleting the commit is not enough. Then check the logs for misuse, clean the history, and add tools to stop it happening again.

#### Why deleting the commit isn't enough
Bots scan GitHub for keys **within minutes** of a push. The key is also still in the git history, forks and caches. Assume it's already stolen.

#### Step by step
1. **Revoke/rotate now.** Deactivate the key in AWS or the provider, create a new one, and update it in the secrets manager and deployed services.
2. **Check for misuse.** Look at AWS **CloudTrail** and billing for unknown activity (crypto-mining servers are common) in all regions. Remove anything created by the attacker.
3. **Remove it from git history** (\`git filter-repo\` or BFG) and force-push, knowing copies may already exist.
4. **Tell the team or security lead** and write a short, blameless incident note: what happened, the impact, and the fixes.
5. **Prevent it next time:**
- Keep secrets in **environment variables** or a **secrets manager** (AWS Secrets Manager, SSM Parameter Store), never in code. Keep \`.env\` in \`.gitignore\`.
- **Secret scanning:** GitHub push protection, \`gitleaks\` or \`git-secrets\` in a pre-commit hook and in CI.
- **Least privilege:** each key gets only the permissions it needs, so a leak does less damage. Prefer **IAM roles** (temporary credentials) over long-lived keys.

#### Say it in the interview
"First rotate the key immediately, since bots find leaked keys within minutes and history keeps it anyway. Then check CloudTrail and billing for misuse, scrub the history, and prevent it with a secrets manager, .gitignore, secret scanning in pre-commit and CI, and least-privilege IAM roles."`,
    },
  ],
};
