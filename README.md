Linkly
Linkly turns a long URL into a short link you can share as text or a QR code. You can see how often people open it, where they came from, and when the link was last used. You don't need an account.

Say you're putting a workshop sign-up form on a poster. Pick an alias like workshop, set the link to expire when registration closes, and download the QR code as a PNG. Later, open Recent Links → Analytics in the same browser to see which days brought in the most clicks.

The client uses React and Vite. The API runs on Node.js and Express, with PostgreSQL for links, clicks, and abuse reports.
How guest links work
Each link has two parts. The short URL is public. A separate management token lets the creator read analytics or delete the link. Share the URL and keep the token private.

The browser saves the latest 20 links and their tokens in local storage. The server stores only a hash of each token. Clearing site data, switching browsers, or creating enough links to push an older one out of the list can leave you without access to its controls. Removing a link from browser storage doesn't delete it from PostgreSQL.
Run Linkly locally
You'll need Node.js 24 with npm, a running PostgreSQL instance, and a Google Web Risk API key for creating links. You can start both services and check the API without a key.
1. Set up the database and API
git clone https://github.com/Gurdeep-1/Linkly.git
cd Linkly/server
npm ci
createdb linkly_db
cp .env.example .env
If you already have an empty PostgreSQL database, skip createdb. Edit server/.env and replace the sample database credentials with your own.
Variable	What to set
DATABASE_URL	PostgreSQL connection string for the database you created
WEB_RISK_API_KEY	Google API key with access to Web Risk. Link creation returns 503 if the check can't run.
PORT	API port, usually 5001
BASE_URL	Public address for short links, such as http://localhost:5001. Leave off the trailing slash and /api.
CLIENT_URL	Allowed frontend origin, usually http://localhost:5173. Separate multiple origins with commas.
ADMIN_API_KEY	A private key of your choice, needed only for the moderation endpoints


Keep both API keys in the server environment. Linkly sends the destination URL to Google Web Risk to check for malware and social engineering, so avoid submitting private URLs that contain credentials or access tokens.

From server/, apply the migrations and start Express.
npm run migrate
npm run dev
The [migration runner](server/src/db/migrate.js) records applied SQL files in schema_migrations. You can run it again after pulling new migrations.
2. Start the client
In a second terminal, start from the repository root.
cd client
npm ci
npm run dev
Open localhost:5173. The client calls http://localhost:5001/api by default. To point it elsewhere, set VITE_API_BASE_URL in client/.env including the /api suffix, then restart Vite.
3. Try a link
Paste https://example.com/, choose an available alias, and select Shorten URL. Open the short link in a new tab. Back in Linkly, open Analytics for that link. You should see the visit in the click count.

To test the API separately, run these commands in another terminal.
curl -sS http://localhost:5001/api/health

curl -sS -X POST http://localhost:5001/api/urls \
  -H 'Content-Type: application/json' \
  -d '{"originalUrl":"https://example.com/","customAlias":"workshop"}'
A successful creation returns 201. Open data.shortUrl to try the redirect. Save data.managementToken privately if you want to manage the link later. A link created with curl won't appear in the browser's recent links.

Omit customAlias to generate a six-character code. Custom aliases accept 3–32 letters, digits, hyphens, or underscores and are stored in lowercase. To set an expiration, pass expiresAt as a future ISO 8601 timestamp with a time zone.
API reference
Method and path	Purpose	Access
GET /api/health	Check that Express is responding	Public
GET /api/urls/check/:alias	Check alias availability	Public
POST /api/urls	Create a short link	Public
GET /:shortCode	Redirect to the destination with HTTP 302	Public
GET /api/urls/:code/analytics	Read click totals, daily counts, and referrers	x-management-token
DELETE /api/urls/:code	Delete a link and its click history	x-management-token
POST /api/reports	Report a link with shortCode, reason, and an optional description	Public
GET /api/admin/reports	List pending reports	x-admin-api-key
PATCH /api/admin/reports/:id/dismiss	Dismiss a report	x-admin-api-key
PATCH /api/admin/reports/:id/takedown	Disable the reported link	x-admin-api-key


Report reasons are phishing, malware, spam, scam, and other. The admin routes use the report ID.
How clicks are counted
The [redirect service](server/src/services/redirect.service.js) locks the matching URL row, inserts a click, and updates the running total in one PostgreSQL transaction. The [analytics service](server/src/services/analytics.service.js) reads that total, groups clicks by day for the last 30 days, and lists the top 10 referrers across the link's history.

Only the referring site's origin is recorded. For example, https://news.example.org/posts/42?source=email becomes https://news.example.org. Missing referrers appear as Direct / Unknown. Counts represent requests, so repeat visits and automated previews can add clicks.
Troubleshooting
Symptom	What to check
Health check works but link creation fails	The health route only checks Express. Verify DATABASE_URL, run the migrations, and check the Web Risk key if you get 503.
The browser can't reach the API	Compare Vite's actual origin with CLIENT_URL. If Vite chose another port, update the allowed origin and restart the server.
An alias returns 409	Choose another alias. The names api, login, signup, and admin are reserved.
A short link returns 410	The link expired or an administrator disabled it.
A request returns 429	Wait for the [rate limit](server/src/middleware/rateLimit.middleware.js) to reset. Link creation allows 10 requests per IP per 15 minutes.